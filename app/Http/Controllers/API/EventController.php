<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\EventService;
use App\Repositories\EventRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EventController extends Controller
{
    protected EventService $eventService;
    protected EventRepository $eventRepository;

    public function __construct(EventService $eventService, EventRepository $eventRepository)
    {
        $this->eventService = $eventService;
        $this->eventRepository = $eventRepository;
    }

    /**
     * Display a listing of upcoming events.
     */
    public function index(Request $request)
    {
        $filters = $request->only(['university_id', 'type', 'search', 'upcoming', 'host_id']);
        $events = $this->eventRepository->getFilteredEvents($filters, 12);
        
        return response()->json($events);
    }

    /**
     * Store a newly created event (Admin/Club only).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_time' => 'required|date|after:now',
            'location' => 'nullable|string',
            'ticket_price' => 'nullable|numeric|min:0',
            'max_capacity' => 'nullable|integer|min:1',
            'host_id' => 'required|integer', // Club ID or User ID
            'host_type' => 'required|in:club,company,university'
        ]);

        try {
            // Context resolution (simplified logic)
            $hostClass = $validated['host_type'] === 'club' ? \App\Models\Club::class : \App\Models\User::class;
            $host = $hostClass::findOrFail($validated['host_id']);
            
            // Authorization logic would go here (e.g., using a Policy)
            // if (Gate::denies('create-event', $host)) { return 403; }

            $event = $this->eventService->createEvent($validated, $host);
            
            return response()->json($event, 201);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to create event', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified event.
     */
    public function show($id)
    {
        $event = $this->eventRepository->getEventWithDetails((int)$id);
        $user = Auth::guard('sanctum')->user();
        
        $isRegistered = false;
        if ($user) {
            $isRegistered = $event->attendees()->where('user_id', $user->id)->exists();
        }

        return response()->json([
            'event' => $event,
            'is_registered' => $isRegistered
        ]);
    }

    /**
     * Register for an event.
     */
    public function attend($id)
    {
        try {
            $attendance = $this->eventService->attendEvent((int)$id, Auth::id());
            return response()->json(['message' => 'Registered successfully.', 'attendance' => $attendance]);
        } catch (\Exception $e) {
            $status = ($e->getMessage() === 'You are already registered for this event.' || 
                       $e->getMessage() === 'Event is at maximum capacity.') ? 409 : 500;
            return response()->json(['message' => $e->getMessage()], $status);
        }
    }

    public function myAttendances()
    {
        $attendingEventIds = \App\Models\EventAttendee::where('user_id', Auth::id())
            ->pluck('event_id')
            ->toArray();
            
        return response()->json($attendingEventIds);
    }

    /**
     * Check in an attendee (QR Scanner context).
     */
    public function checkIn(Request $request, $id)
    {
        $validated = $request->validate([
            'qr_code' => 'required|string',
        ]);

        try {
            $attendance = $this->eventService->checkIn((int)$id, $validated['qr_code']);
            return response()->json(['message' => 'Check-in successful.', 'attendance' => $attendance]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }

    public function attendees($id)
    {
        $attendees = \App\Models\EventAttendee::with('user:id,name,email,user_type,company_logo')
            ->where('event_id', $id)
            ->get();
            
        return response()->json($attendees);
    }
}
