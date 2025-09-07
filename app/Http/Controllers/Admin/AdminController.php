<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Job;
use App\Models\Booking;
use App\Models\Bid;
use App\Models\Payment;
use App\Models\Review;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function dashboard()
    {
        $stats = [
            'total_users' => User::count(),
            'total_customers' => User::whereHas('role', fn($q) => $q->where('name', 'customer'))->count(),
            'total_laborers' => User::whereHas('role', fn($q) => $q->where('name', 'laborer'))->count(),
            'pending_laborers' => User::whereHas('role', fn($q) => $q->where('name', 'laborer'))
                ->where('status', 'pending')->count(),
            'total_jobs' => Job::count(),
            'active_jobs' => Job::where('status', 'open')->count(),
            'total_bookings' => Booking::count(),
            'completed_bookings' => Booking::where('status', 'completed')->count(),
            'total_revenue' => Payment::where('status', 'completed')->sum('amount'),
            'total_reviews' => Review::count(),
        ];

        $recentBookings = Booking::with(['customer', 'laborer', 'job'])
            ->latest()
            ->take(10)
            ->get();

        // All pending approvals
        $pendingLaborers = User::with(['role', 'laborerProfile'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
            ->where('status', 'pending')
            ->latest()
            ->take(10)
            ->get();

        $pendingBookings = Booking::with(['customer', 'laborer', 'job'])
            ->where('status', 'pending')
            ->latest()
            ->take(10)
            ->get();

        $pendingBids = Bid::with(['laborer', 'job.customer'])
            ->where('status', 'pending')
            ->latest()
            ->take(10)
            ->get();

        $pendingPayments = Payment::with(['booking.customer', 'booking.laborer'])
            ->where('status', 'pending')
            ->latest()
            ->take(10)
            ->get();

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'recentBookings' => $recentBookings,
            'pendingLaborers' => $pendingLaborers,
            'pendingBookings' => $pendingBookings,
            'pendingBids' => $pendingBids,
            'pendingPayments' => $pendingPayments,
        ]);
    }

    public function laborers(Request $request)
    {
        $query = User::with(['role', 'laborerProfile'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'));

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%")
                  ->orWhere('phone', 'like', "%{$request->search}%");
            });
        }

        $laborers = $query->latest()->paginate(20);

        return Inertia::render('admin/laborers', [
            'laborers' => $laborers,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function approveLaborer(Request $request, User $laborer)
    {
        $laborer->update(['status' => 'active']);

        // Load the laborer profile relationship and verify the ID document
        $laborer->load('laborerProfile');
        if ($laborer->laborerProfile) {
            $laborer->laborerProfile->update(['id_verified' => true]);
        }

        // Send notification to laborer
        $laborer->notifications()->create([
            'type' => 'approval',
            'title' => 'Account Approved',
            'message' => 'Your laborer account has been approved. You can now start accepting jobs.',
        ]);

        return back()->with('success', 'Laborer approved successfully.');
    }

    public function rejectLaborer(Request $request, User $laborer)
    {
        $request->validate(['reason' => 'required|string']);

        $laborer->update(['status' => 'suspended']);

        // Load the laborer profile relationship and set ID verification to false
        $laborer->load('laborerProfile');
        if ($laborer->laborerProfile) {
            $laborer->laborerProfile->update(['id_verified' => false]);
        }

        // Send notification to laborer
        $laborer->notifications()->create([
            'type' => 'rejection',
            'title' => 'Account Rejected',
            'message' => "Your laborer account has been rejected. Reason: {$request->reason}",
        ]);

        return back()->with('success', 'Laborer rejected successfully.');
    }

    public function bookings(Request $request)
    {
        $query = Booking::with(['customer', 'laborer', 'job']);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->date_from) {
            $query->whereDate('scheduled_at', '>=', $request->date_from);
        }

        if ($request->date_to) {
            $query->whereDate('scheduled_at', '<=', $request->date_to);
        }

        $bookings = $query->latest()->paginate(20);

        return Inertia::render('admin/bookings', [
            'bookings' => $bookings,
            'filters' => $request->only(['status', 'date_from', 'date_to']),
        ]);
    }

    public function payments(Request $request)
    {
        $query = Payment::with(['booking.customer', 'booking.laborer']);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->method) {
            $query->where('payment_method', $request->method);
        }

        $payments = $query->latest()->paginate(20);

        return Inertia::render('admin/payments', [
            'payments' => $payments,
            'filters' => $request->only(['status', 'method']),
        ]);
    }

    public function jobs(Request $request)
    {
        $query = Job::with(['customer', 'bids']);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%")
                  ->orWhere('description', 'like', "%{$request->search}%")
                  ->orWhere('required_skills', 'like', "%{$request->search}%");
            });
        }

        if ($request->date_from) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->date_to) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $jobs = $query->latest()->paginate(20);

        return Inertia::render('admin/jobs', [
            'jobs' => $jobs,
            'filters' => $request->only(['status', 'search', 'date_from', 'date_to']),
        ]);
    }

    public function reports()
    {
        // Monthly revenue chart data
        $monthlyRevenue = Payment::where('status', 'completed')
            ->whereYear('created_at', date('Y'))
            ->selectRaw('MONTH(created_at) as month, SUM(amount) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Top performing laborers
        $topLaborers = User::with(['role', 'laborerProfile'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
            ->withCount(['laborerBookings as completed_jobs' => fn($q) => $q->where('status', 'completed')])
            ->withAvg('reviewsReceived', 'rating')
            ->orderByDesc('completed_jobs')
            ->take(10)
            ->get()
            ->map(function ($laborer) {
                $laborer->reviews_received_avg_rating = $laborer->reviews_received_avg_rating ?? 0.0;
                return $laborer;
            });

        // Job categories analysis
        $jobCategories = Job::selectRaw('required_skills, COUNT(*) as count')
            ->whereNotNull('required_skills')
            ->groupBy('required_skills')
            ->orderByDesc('count')
            ->take(10)
            ->get();

        return Inertia::render('admin/reports', [
            'monthlyRevenue' => $monthlyRevenue,
            'topLaborers' => $topLaborers,
            'jobCategories' => $jobCategories,
        ]);
    }
}



