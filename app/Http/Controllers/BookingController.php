<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BookingController extends Controller
{
    public function myBookings()
    {
        $user = Auth::user();
        
        if ($user->isCustomer()) {
            // For customers, show bookings where they are the customer
            $bookings = Booking::with(['job', 'laborer.laborerProfile', 'bid'])
                ->where('customer_id', $user->id)
                ->latest()
                ->paginate(20);
        } else {
            // For laborers, show bookings where they are the laborer
            $bookings = Booking::with(['job.customer', 'bid'])
                ->where('laborer_id', $user->id)
                ->latest()
                ->paginate(20);
        }

        return Inertia::render('bookings/my-bookings', [
            'bookings' => $bookings,
        ]);
    }

    public function show(Booking $booking)
    {
        $user = Auth::user();
        
        // Check if user has access to this booking
        if ($booking->customer_id !== $user->id && $booking->laborer_id !== $user->id) {
            abort(403);
        }

        $booking->load(['job', 'customer', 'laborer.laborerProfile', 'bid', 'payment', 'reviews']);

        return Inertia::render('bookings/show', [
            'booking' => $booking,
        ]);
    }

    public function update(Request $request, Booking $booking)
    {
        $user = Auth::user();
        
        // Check if user has access to this booking
        if ($booking->customer_id !== $user->id && $booking->laborer_id !== $user->id) {
            abort(403);
        }

        $request->validate([
            'status' => 'sometimes|in:pending,in_progress,completed,cancelled',
            'notes' => 'nullable|string|max:1000',
        ]);

        $oldStatus = $booking->status;
        $booking->update($request->only(['status', 'notes']));

        // Broadcast real-time notification if status changed
        if ($oldStatus !== $booking->status) {
            event(new \App\Events\BookingStatusChanged($booking, $oldStatus));
        }

        return back()->with('success', 'Booking updated successfully.');
    }
}
