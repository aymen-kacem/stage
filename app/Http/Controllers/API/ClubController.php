<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\ClubService;
use App\Repositories\ClubRepository;
use App\DTOs\ClubDTO;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ClubController extends Controller
{
    protected ClubService $clubService;
    protected ClubRepository $clubRepository;

    public function __construct(ClubService $clubService, ClubRepository $clubRepository)
    {
        $this->clubService = $clubService;
        $this->clubRepository = $clubRepository;
    }

    /**
     * Display a listing of the clubs.
     */
    public function index(Request $request)
    {
        $filters = $request->only(['university_id', 'category', 'search', 'sort']);
        $clubs = $this->clubRepository->getFilteredClubs($filters, 12);
        
        return response()->json($clubs);
    }

    /**
     * Store a newly created club in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:50',
            'university_id' => 'required|exists:universities,id',
            'description' => 'nullable|string',
            'bank_details' => 'nullable|string',
        ]);

        try {
            $dto = new ClubDTO($validated);
            $club = $this->clubService->createClub($dto->toArray(), Auth::user());
            
            return response()->json($club, 201);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to create club', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified club.
     */
    public function show($id)
    {
        $club = $this->clubRepository->getClubWithDetails((int)$id);
        $user = Auth::guard('sanctum')->user();
        
        $membership = null;
        $isManager = false;
        $attendingEventIds = [];
        
        if ($user) {
            $membership = $user->clubMemberships()->where('club_id', $club->id)->first();
            $isManager = $membership && in_array($membership->role, ['president', 'admin']);
            
            $attendingEventIds = \App\Models\EventAttendee::where('user_id', $user->id)
                ->whereIn('event_id', $club->events->pluck('id'))
                ->pluck('event_id')
                ->toArray();
        }

        return response()->json([
            'club' => $club,
            'membership' => $membership,
            'is_manager' => $isManager,
            'attending_event_ids' => $attendingEventIds
        ]);
    }

    /**
     * Request to join a club.
     */
    public function join($id)
    {
        try {
            $membership = $this->clubService->joinClub((int)$id, Auth::id());
            return response()->json(['message' => 'Join request sent successfully.', 'membership' => $membership]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 409);
        }
    }

    /**
     * Approve or Reject a member (Admin/President only).
     */
    public function handleMemberRequest(Request $request, $clubId, $memberId)
    {
        $validated = $request->validate([
            'status' => 'required|in:active,banned,rejected',
            'role' => 'nullable|in:member,admin,president'
        ]);

        try {
            $membership = $this->clubService->handleMembershipRequest(
                (int)$clubId, 
                (int)$memberId, 
                $validated['status'], 
                $validated['role'] ?? null, 
                Auth::user()
            );
            
            return response()->json(['message' => 'Member updated successfully.', 'member' => $membership]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 403);
        }
    }
}

