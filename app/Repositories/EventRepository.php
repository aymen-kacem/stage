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
        $query = Event::with('host');

        if ($filters['university_id'] ?? null) {
            $query->whereHasMorph('host', '*', function (Builder $q) use ($filters) {
                $q->where('university_id', $filters['university_id']);
            });
        }

        if ($filters['type'] ?? null) {
            $query->where('host_type', 'App\Models\\' . ucfirst($filters['type']));
        }

        if ($filters['upcoming'] ?? true) {
            $query->where('start_time', '>=', now());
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
