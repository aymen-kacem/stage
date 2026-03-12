<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Club;
use App\Models\ClubRoleOpening;
use App\Models\Event;
use App\Models\Sponsorship;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ClubDashboardController extends Controller
{
    /**
     * Get dashboard stats and data for a specific club.
     */
    public function index($clubId)
    {
        $club = Club::findOrFail($clubId);

        // Authorization: Ensure user is President or Admin
        $member = $club->members()->where('user_id', Auth::id())->first();
        if (!$member || !in_array($member->pivot->role, ['president', 'admin'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $stats = [
            'members_count' => $club->members()->count(),
            'events_count' => $club->events()->count(),
            'active_sponsorships' => $club->sponsorships()->where('status', 'accepted')->count(),
            'total_capital' => $club->sponsorships()->where('status', 'accepted')->sum('amount'),
            'pending_requests' => $club->members()->wherePivot('status', 'pending')->count(),
        ];

        return response()->json([
            'club' => $club,
            'stats' => $stats,
            'user_role' => $member->pivot->role,
            'recent_members' => $club->members()->orderByPivot('created_at', 'desc')->take(5)->get(),
            'upcoming_events' => $club->events()->where('start_time', '>', now())->orderBy('start_time')->take(3)->get(),
        ]);
    }

    /**
     * Get all role openings for the club.
     */
    public function getRoleOpenings($clubId)
    {
        $club = Club::findOrFail($clubId);
        return response()->json($club->roleOpenings);
    }

    /**
     * Create a new role opening.
     */
    public function storeRoleOpening(Request $request, $clubId)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
        ]);

        $opening = ClubRoleOpening::create([
            'club_id' => $clubId,
            'title' => $request->title,
            'description' => $request->description,
            'status' => 'open',
        ]);

        $club = Club::find($clubId);
        // Broadcast to campus feed
        \App\Models\Post::create([
            'author_id' => $club->id,
            'author_type' => Club::class,
            'content' => "🚀 NEW OPPORTUNITY: {$club->name} is recruiting for the role of '{$opening->title}'! \n\n{$opening->description}",
        ]);

        return response()->json($opening, 201);
    }

    /**
     * Delete a role opening.
     */
    public function destroyRoleOpening($clubId, $openingId)
    {
        $club = Club::findOrFail($clubId);
        $opening = $club->roleOpenings()->findOrFail($openingId);
        
        // Authorization
        $member = $club->members()->where('user_id', Auth::id())->first();
        if (!$member || !in_array($member->pivot->role, ['president', 'admin'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $opening->delete();

        return response()->json(['message' => 'Role opening deleted successfully']);
    }

    /**
     * Get all events for the club.
     */
    public function getEvents($clubId)
    {
        $club = Club::findOrFail($clubId);
        return response()->json($club->events()->orderBy('start_time', 'desc')->get());
    }

    /**
     * Create a new event for the club.
     */
    public function storeEvent(Request $request, $clubId)
    {
        $club = Club::findOrFail($clubId);
        
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_time' => 'required|date',
            'location' => 'nullable|string',
            'ticket_price' => 'required|numeric|min:0',
            'max_capacity' => 'nullable|integer|min:1',
            'banner_image' => 'nullable|string',
        ]);

        $event = $club->events()->create($validated);

        // Broadcast to campus feed
        \App\Models\Post::create([
            'author_id' => $club->id,
            'author_type' => Club::class,
            'content' => "🎉 NEW EVENT: {$club->name} is hosting '{$event->title}' on " . \Carbon\Carbon::parse($event->start_time)->format('M d, Y \a\t h:i A') . "! \n\n{$event->description}",
        ]);

        return response()->json($event, 201);
    }

    /**
     * Update an event.
     */
    public function updateEvent(Request $request, $clubId, $eventId)
    {
        $club = Club::findOrFail($clubId);
        $event = $club->events()->findOrFail($eventId);
        
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_time' => 'required|date',
            'location' => 'nullable|string',
            'ticket_price' => 'required|numeric|min:0',
            'max_capacity' => 'nullable|integer|min:1',
            'banner_image' => 'nullable|string',
        ]);

        $event->update($validated);

        return response()->json($event);
    }

    /**
     * Delete an event.
     */
    public function destroyEvent($clubId, $eventId)
    {
        $club = Club::findOrFail($clubId);
        $event = $club->events()->findOrFail($eventId);
        $event->delete();

        return response()->json(['message' => 'Event deleted successfully']);
    }

    /**
     * Get sponsorships for the club (as beneficiary).
     */
    public function getSponsorships($clubId)
    {
        $club = Club::findOrFail($clubId);
        return response()->json($club->sponsorships()->with('sponsor')->orderBy('created_at', 'desc')->get());
    }

    /**
     * Get list of available sponsors to pitch to.
     */
    public function getAvailableSponsors()
    {
        $sponsors = \App\Models\User::where('user_type', 'sponsor')->get(['id', 'name', 'company_name', 'company_logo']);
        return response()->json($sponsors);
    }

    /**
     * Send a sponsorship pitch.
     */
    public function pitchSponsor(Request $request, $clubId)
    {
        $request->validate([
            'sponsor_id' => 'required|exists:users,id',
            'amount' => 'required|numeric|min:0',
            'plan_details' => 'required|string', // Detailed plan for sponsorship
        ]);

        $sponsorship = Sponsorship::create([
            'beneficiary_id' => $clubId,
            'sponsor_id' => $request->sponsor_id,
            'amount' => $request->amount,
            'contract_details' => $request->plan_details,
            'status' => 'pending',
            'initiator' => 'club',
        ]);

        return response()->json($sponsorship, 201);
    }

    /**
     * Update sponsorship status (when receiving an offer from sponsor).
     */
    public function updateSponsorshipStatus(Request $request, $clubId, $sponsorshipId)
    {
        $club = Club::findOrFail($clubId);
        
        $member = $club->members()->where('user_id', Auth::id())->first();
        if (!$member || !in_array($member->pivot->role, ['president', 'admin'])) {
            return response()->json(['message' => 'Unauthorized: Only the Club Leader (President or Admin) can accept sponsorship offers.'], 403);
        }

        $sponsorship = Sponsorship::where('beneficiary_id', $clubId)->findOrFail($sponsorshipId);
        
        $request->validate(['status' => 'required|in:accepted,rejected']);
        $sponsorship->status = $request->status;
        $sponsorship->save();

        return response()->json($sponsorship);
    }
    public function getApplications($clubId)
    {
        $club = Club::findOrFail($clubId);
        
        // Authorization
        $member = $club->members()->where('user_id', Auth::id())->first();
        if (!$member || !in_array($member->pivot->role, ['president', 'admin'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $roleIds = $club->roleOpenings()->pluck('id');
        $applications = \App\Models\JobApplication::whereIn('club_role_opening_id', $roleIds)
            ->with(['user', 'roleOpening'])
            ->latest()
            ->get();

        return response()->json($applications);
    }

    public function getEventAttendees($clubId, $eventId)
    {
        $club = Club::findOrFail($clubId);
        $event = $club->events()->findOrFail($eventId);

        // Authorization
        $member = $club->members()->where('user_id', Auth::id())->first();
        if (!$member || !in_array($member->pivot->role, ['president', 'admin'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $attendees = $event->attendees()->with('user')->get();

        return response()->json($attendees);
    }
}
