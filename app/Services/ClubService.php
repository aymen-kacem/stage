<?php

namespace App\Services;

use App\Models\Club;
use App\Models\ClubMember;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ClubService
{
    /**
     * Get a club by its ID.
     *
     * @param int $id
     * @return Club
     */
    public function getClubById(int $id): Club
    {
        return Club::with(['university', 'events'])->findOrFail($id);
    }

    /**
     * Create a new club.
     *
     * @param array $data
     * @param User $creator
     * @return Club
     */
    public function createClub(array $data, User $creator): Club
    {
        return DB::transaction(function () use ($data, $creator) {
            $club = Club::create([
                'name' => $data['name'],
                'category' => $data['category'],
                'university_id' => $data['university_id'],
                'description' => $data['description'] ?? null,
                'bank_details' => $data['bank_details'] ?? null,
            ]);

            // Add creator as President
            ClubMember::create([
                'user_id' => $creator->id,
                'club_id' => $club->id,
                'role' => 'president',
                'status' => 'active',
            ]);

            return $club;
        });
    }

    /**
     * Request to join a club.
     *
     * @param int $clubId
     * @param int $userId
     * @return ClubMember
     */
    public function joinClub(int $clubId, int $userId): ClubMember
    {
        $existing = ClubMember::where('club_id', $clubId)
            ->where('user_id', $userId)
            ->first();

        if ($existing) {
            throw new \Exception('Already a member or request pending.');
        }

        return ClubMember::create([
            'user_id' => $userId,
            'club_id' => $clubId,
            'role' => 'member',
            'status' => 'pending',
        ]);
    }

    /**
     * Handle membership request (approve/reject).
     *
     * @param int $clubId
     * @param int $userId
     * @param string $status
     * @param string|null $role
     * @param User $manager
     * @return ClubMember
     */
    public function handleMembershipRequest(int $clubId, int $userId, string $status, ?string $role, User $manager): ClubMember
    {
        // Permission check: manager must be president or admin of the club
        $managerMember = ClubMember::where('club_id', $clubId)
            ->where('user_id', $manager->id)
            ->whereIn('role', ['president', 'admin'])
            ->firstOrFail();

        $targetMember = ClubMember::where('club_id', $clubId)
            ->where('user_id', $userId)
            ->firstOrFail();

        if ($status === 'rejected') {
            $targetMember->delete();
            return $targetMember;
        }

        $targetMember->update([
            'status' => $status,
            'role' => $role ?? $targetMember->role,
        ]);

        return $targetMember;
    }

    /**
     * Get club analytics.
     *
     * @param int $clubId
     * @return array
     */
    public function getAnalytics(int $clubId): array
    {
        $club = Club::findOrFail($clubId);
        
        return [
            'total_members' => $club->members()->where('status', 'active')->count(),
            'pending_requests' => $club->members()->where('status', 'pending')->count(),
            'total_events' => $club->events()->count(),
            'total_sponsorships' => $club->sponsorships()->count(),
            'xp' => $club->xp,
        ];
    }
}
