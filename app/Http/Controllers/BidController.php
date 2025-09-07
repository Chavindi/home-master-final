<?php

namespace App\Http\Controllers;

use App\Models\Bid;
use App\Models\Job;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BidController extends Controller
{
    public function store(Request $request, Job $job)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'amount_type' => 'required|in:fixed,hourly',
            'proposal' => 'nullable|string|max:1000',
            'available_from' => 'nullable|date|after:now',
            'available_until' => 'nullable|date|after:available_from',
        ]);

        // Check if job is still open
        if ($job->status !== 'open') {
            return back()->withErrors(['bid' => 'This job is no longer accepting bids.']);
        }

        // Check if laborer has already bid on this job
        $existingBid = Bid::where('job_id', $job->id)
            ->where('laborer_id', Auth::id())
            ->first();

        if ($existingBid) {
            return back()->withErrors(['bid' => 'You have already bid on this job.']);
        }

        // Check if laborer is within service area (only if job has coordinates)
        if ($job->latitude && $job->longitude) {
            $laborer = Auth::user();
            $isInServiceArea = $this->isLaborerInServiceArea($laborer, $job);
            
            if (!$isInServiceArea) {
                return back()->withErrors([
                    'bid' => 'This job is outside your service area. Please update your service areas to bid on this job.'
                ]);
            }
        }

        // Validate bid amount against job budget
        if ($job->budget_min && $request->amount < $job->budget_min) {
            return back()->withErrors(['amount' => "Your bid must be at least \${$job->budget_min}."]);
        }

        if ($job->budget_max && $request->amount > $job->budget_max) {
            return back()->withErrors(['amount' => "Your bid cannot exceed \${$job->budget_max}."]);
        }

        // Create the bid
        $bid = Bid::create([
            'job_id' => $job->id,
            'laborer_id' => Auth::id(),
            'amount' => $request->amount,
            'amount_type' => $request->amount_type,
            'proposal' => $request->proposal,
            'available_from' => $request->available_from,
            'available_until' => $request->available_until,
            'status' => 'pending',
        ]);

        return redirect()->route('jobs.show', $job)
            ->with('success', 'Your bid has been submitted successfully!');
    }

    /**
     * Check if laborer is within service area for a specific job
     */
    private function isLaborerInServiceArea($laborer, $job)
    {
        // Get laborer's active service areas
        $serviceAreas = $laborer->serviceAreas()->where('is_active', true)->get();
        
        if ($serviceAreas->isEmpty()) {
            \Log::info("Laborer {$laborer->id} has no active service areas defined");
            return false;
        }

        foreach ($serviceAreas as $area) {
            try {
                $geoJson = json_decode($area->coordinates, true);
                if (!$geoJson || !isset($geoJson['coordinates'][0])) {
                    continue;
                }
                
                $coordinates = $geoJson['coordinates'][0];
                
                // Use LocationService to check if job is within this service area
                $locationService = app(\App\Services\LocationService::class);
                if ($locationService->pointInPolygon(
                    $job->latitude,
                    $job->longitude,
                    $coordinates
                )) {
                    return true; // Job is within this service area
                }
            } catch (\Exception $e) {
                \Log::error("Error checking service area for job {$job->id}: " . $e->getMessage());
                continue;
            }
        }

        return false; // Job is not within any service area
    }

    public function accept(Bid $bid)
    {
        $job = $bid->job;

        // Check if user owns the job
        if ($job->customer_id !== Auth::id()) {
            abort(403);
        }

        // Check if bid is still pending
        if ($bid->status !== 'pending') {
            return back()->withErrors(['bid' => 'This bid is no longer available.']);
        }

        // Reject all other bids for this job
        Bid::where('job_id', $job->id)
            ->where('id', '!=', $bid->id)
            ->update(['status' => 'rejected']);

        // Accept the selected bid
        $bid->update(['status' => 'accepted']);

        // Create booking
        $booking = Booking::create([
            'job_id' => $job->id,
            'customer_id' => $job->customer_id,
            'laborer_id' => $bid->laborer_id,
            'bid_id' => $bid->id,
            'scheduled_at' => $bid->available_from ?? now()->addDay(),
            'agreed_amount' => $bid->amount,
            'payment_status' => 'pending',
            'status' => 'pending',
        ]);

        // Broadcast real-time notification
        event(new \App\Events\BookingStatusChanged($booking, 'pending'));

        // Update job status
        $job->update(['status' => 'in_progress']);

        // Notify laborer about accepted bid
        $bid->laborer->notifications()->create([
            'type' => 'bid_accepted',
            'title' => 'Bid Accepted',
            'message' => "Your bid for job '{$job->title}' has been accepted!",
            'data' => ['booking_id' => $booking->id, 'job_id' => $job->id],
        ]);

        return redirect()->route('bookings.show', $booking)->with('success', 'Bid accepted! Booking created.');
    }

    public function reject(Bid $bid)
    {
        $job = $bid->job;

        // Check if user owns the job
        if ($job->customer_id !== Auth::id()) {
            abort(403);
        }

        $bid->update(['status' => 'rejected']);

        // Notify laborer about rejected bid
        $bid->laborer->notifications()->create([
            'type' => 'bid_rejected',
            'title' => 'Bid Rejected',
            'message' => "Your bid for job '{$job->title}' was not selected.",
            'data' => ['job_id' => $job->id],
        ]);

        return back()->with('success', 'Bid rejected.');
    }

    public function withdraw(Bid $bid)
    {
        // Check if user owns the bid
        if ($bid->laborer_id !== Auth::id()) {
            abort(403);
        }

        // Check if bid is still pending
        if ($bid->status !== 'pending') {
            return back()->withErrors(['bid' => 'Cannot withdraw this bid.']);
        }

        $bid->update(['status' => 'withdrawn']);

        return back()->with('success', 'Bid withdrawn successfully.');
    }

    public function myBids()
    {
        $bids = Bid::with(['job.customer'])
            ->where('laborer_id', Auth::id())
            ->latest()
            ->paginate(20);

        return Inertia::render('bids/my-bids', [
            'bids' => $bids,
        ]);
    }

    public function jobBids(Job $job)
    {
        // Check if user owns the job
        if ($job->customer_id !== Auth::id()) {
            abort(403);
        }

        $bids = $job->bids()
            ->with(['laborer.laborerProfile'])
            ->latest()
            ->get();

        return Inertia::render('bids/job-bids', [
            'job' => $job,
            'bids' => $bids,
        ]);
    }
}



