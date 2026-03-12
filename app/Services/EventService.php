<?php

namespace App\Services;

use App\Models\Event;
use App\Models\EventAttendee;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EventService
{
    /**
     * Create a new event.
     *
     * @param array $data
     * @param mixed $host
     * @return Event
     */
    public function createEvent(array $data, $host): Event
    {
        return Event::create([
            'host_id' => $host->id,
            'host_type' => get_class($host),
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'start_time' => $data['start_time'],
            'location' => $data['location'] ?? null,
            'ticket_price' => $data['ticket_price'] ?? 0,
            'max_capacity' => $data['max_capacity'] ?? null,
        ]);
    }

    /**
     * Register a user for an event.
     *
     * @param int $eventId
     * @param int $userId
     * @return EventAttendee
     */
    public function attendEvent(int $eventId, int $userId): EventAttendee
    {
        $event = Event::findOrFail($eventId);

        // Check capacity
        if ($event->max_capacity && $event->attendees()->count() >= $event->max_capacity) {
            throw new \Exception('Event is at maximum capacity.');
        }

        // Check if already registered
        $existing = EventAttendee::where('event_id', $eventId)
            ->where('user_id', $userId)
            ->first();

        if ($existing) {
            throw new \Exception('You are already registered for this event.');
        }

        $uuid = Str::uuid();
        return EventAttendee::create([
            'event_id' => $eventId,
            'user_id' => $userId,
            'qr_code' => $uuid,
            'qr_code_data' => $uuid, // Fallback for original unique column
        ]);
    }

    /**
     * Check in an attendee using QR code.
     *
     * @param int $eventId
     * @param string $qrCode
     * @return EventAttendee
     */
    public function checkIn(int $eventId, string $qrCode): EventAttendee
    {
        $attendee = EventAttendee::where('event_id', $eventId)
            ->where('qr_code', $qrCode)
            ->firstOrFail();

        if ($attendee->checked_in_at) {
            throw new \Exception('Attendee already checked in.');
        }

        $attendee->update([
            'checked_in_at' => now(),
        ]);

        return $attendee;
    }
}
