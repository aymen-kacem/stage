<?php

namespace App\Repositories;

use App\Models\Club;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Builder;

class ClubRepository
{
    /**
     * Get a paginated list of clubs with various filters.
     *
     * @param array $filters
     * @param int $perPage
     * @return \Illuminate\Pagination\LengthAwarePaginator
     */
    public function getFilteredClubs(array $filters = [], int $perPage = 12)
    {
        $query = Club::with('university');

        if ($filters['university_id'] ?? null) {
            $query->where('university_id', $filters['university_id']);
        }

        if ($filters['category'] ?? null) {
            $query->where('category', $filters['category']);
        }

        if ($filters['search'] ?? null) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Sort by activity, recently created, etc.
        $sort = $filters['sort'] ?? 'newest';
        
        switch ($sort) {
            case 'active':
                $query->orderBy('xp', 'desc');
                break;
            case 'popular':
                $query->withCount('members')->orderBy('members_count', 'desc');
                break;
            case 'newest':
            default:
                $query->latest();
                break;
        }

        return $query->paginate($perPage);
    }

    /**
     * Get club details with relations.
     * @param int $id
     * @return Club
     */
    public function getClubWithDetails(int $id): Club
    {
        return Club::with(['university', 'events' => function ($query) {
            $query->withCount('attendees')->orderBy('start_time', 'asc');
        }, 'members' => function ($query) {
            $query->latest()->limit(10);
        }, 'roleOpenings' => function ($query) {
            $query->latest();
        }])->findOrFail($id);
    }
}
