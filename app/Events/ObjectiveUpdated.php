<?php

namespace App\Events;

use App\Models\Objective;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class ObjectiveUpdated
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Objective $objective;

    public function __construct(Objective $objective)
    {
        $this->objective = $objective;
    }

    public function broadcastOn()
    {
        return new PrivateChannel('objective-updates');
    }
}
