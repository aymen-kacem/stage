<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class StudySessionSignaling implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $sessionId;
    public $senderId;
    public $signalData;

    /**
     * Create a new event instance.
     */
    public function __construct($sessionId, $senderId, $signalData)
    {
        $this->sessionId = $sessionId;
        $this->senderId = $senderId;
        $this->signalData = $signalData;
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('study-session.' . $this->sessionId),
        ];
    }

    public function broadcastAs()
    {
        return 'session.signaling';
    }
}
