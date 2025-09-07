<?php

namespace App\Events;

use App\Models\Bid;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewBidReceived implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $bid;

    public function __construct(Bid $bid)
    {
        $this->bid = $bid;
    }

    public function broadcastOn()
    {
        return new PrivateChannel('user.' . $this->bid->job->customer_id);
    }

    public function broadcastAs()
    {
        return 'new-bid';
    }

    public function broadcastWith()
    {
        return [
            'bid_id' => $this->bid->id,
            'job_id' => $this->bid->job_id,
            'job_title' => $this->bid->job->title,
            'amount' => $this->bid->amount,
            'laborer_name' => $this->bid->laborer->name,
            'laborer_rating' => $this->bid->laborer->getAverageRating(),
            'created_at' => $this->bid->created_at->diffForHumans(),
        ];
    }
}
