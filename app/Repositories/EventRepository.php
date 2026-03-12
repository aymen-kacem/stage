<?php

namespace App\Repositories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Builder;

class EventRepository
{
    /**
     * Get filtered events.
     *
     * @param array $filters
     * @param int $perPage
     * @return \Illuminate\Pagination\LengthAwarePaginator
     */
    public function getFilteredEvents(array $filters = [], int $perPage = 12)
    {
        $query = Event::with('host')->withCount('attendees');

        if ($filters['university_id'] ?? null) {
            $query->whereHasMorph('host', '*', function (Builder $q) use ($filters) {
                $q->where('university_id', $filters['university_id']);
            });
        }

        if ($filters['type'] ?? null) {
            $type = $filters['type'];
            if ($type === 'club') {
                $query->where('host_type', \App\Models\Club::class);
            } else {
                $query->where('host_type', \App\Models\User::class)
                      ->whereHasMorph('host', [\App\Models\User::class], function (Builder $q) use ($type) {
                          if ($type === 'university' || $type === 'publisher') {
                              $q->whereIn('user_type', ['university', 'publisher']);
                          } else {
                              $q->where('user_type', $type);
                          }
                      });
            }
        }

        if ($filters['upcoming'] ?? true) {
            $query->where('start_time', '>=', now());
        } elseif (isset($filters['upcoming']) && $filters['upcoming'] === 'false') {
            // Include both upcoming and past if explicitly passed as 'false' string or boolean false
        }

        if ($filters['host_id'] ?? null) {
            $query->where('host_id', $filters['host_id']);
        }

        if ($filters['search'] ?? null) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('location', 'like', "%{$search}%");
            });
        }

        return $query->orderBy('start_time', 'asc')->paginate($perPage);
    }

    /**
     * Get event details avec relation.
     * @param int $id
     * @return Event
     */
    public function getEventWithDetails(int $id): Event
    {
        return Event::with(['host', 'attendees.user' => function ($query) {
            $query->limit(5);
        }])->findOrFail($id);
    }
}
