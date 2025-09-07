<?php

namespace App\Events;

use App\Models\Booking;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class BookingStatusChanged implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $booking;
    public $oldStatus;

    public function __construct(Booking $booking, $oldStatus = null)
    {
        $this->booking = $booking;
        $this->oldStatus = $oldStatus;
    }

    public function broadcastOn()
    {
        return [
            new PrivateChannel('user.' . $this->booking->customer_id),
            new PrivateChannel('user.' . $this->booking->laborer_id),
        ];
    }

    public function broadcastAs()
    {
        return 'booking-status-changed';
    }

    public function broadcastWith()
    {
        return [
            'booking_id' => $this->booking->id,
            'job_title' => $this->booking->job->title,
            'old_status' => $this->oldStatus,
            'new_status' => $this->booking->status,
            'scheduled_at' => $this->booking->scheduled_at->format('M d, Y H:i'),
            'amount' => $this->booking->agreed_amount,
            'updated_at' => $this->booking->updated_at->diffForHumans(),
        ];
    }
}
