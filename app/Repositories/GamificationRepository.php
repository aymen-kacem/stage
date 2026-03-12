<?php

namespace App\Repositories;

use App\Models\User;
use App\Models\Club;
use App\Models\Badge;
use Illuminate\Support\Facades\DB;

class GamificationRepository
{
    /**
     * Get the student leaderboard.
     * 
     * @param int $limit
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getStudentLeaderboard(int $limit = 10)
    {
        return User::where('user_type', 'student')
            ->orderBy('xp', 'desc')
            ->limit($limit)
            ->get(['id', 'name', 'xp', 'student_level']);
    }

    /**
     * Get the club leaderboard.
     * 
     * @param int $limit
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getClubLeaderboard(int $limit = 10)
    {
        return Club::orderBy('xp', 'desc')
            ->limit($limit)
            ->get(['id', 'name', 'xp', 'category']);
    }

    /**
     * Get all badges available in the system.
     * 
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getAllBadges()
    {
        return Badge::all();
    }

    /**
     * Get badges for a specific recipient (User or Club).
     * 
     * @param mixed $recipient
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getBadgesFor($recipient)
    {
        return $recipient->badges;
    }
}
