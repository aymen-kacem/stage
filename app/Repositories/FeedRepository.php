<?php

namespace App\Repositories;

use App\Models\Post;
use App\Models\User;
use App\Models\Club;
use App\Models\FriendRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class FeedRepository
{
    /**
     * Get a campus-wide feed including posts from friends and followed clubs.
     * 
     * @param int $userId
     * @param int $perPage
     * @return \Illuminate\Pagination\LengthAwarePaginator
     */
    public function getCampusFeed(int $userId, int $perPage = 10)
    {
        // 1. Get IDs of friends
        $friendIds = FriendRequest::where(function($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('receiver_id', $userId);
            })
            ->where('status', 'accepted')
            ->get()
            ->map(function($req) use ($userId) {
                return $req->sender_id == $userId ? $req->receiver_id : $req->sender_id;
            })
            ->toArray();

        // 2. Get IDs of followed clubs
        $followedClubIds = DB::table('user_follows')
            ->where('user_id', $userId)
            ->where('followable_type', Club::class)
            ->pluck('followable_id')
            ->toArray();

        // 3. Get IDs of followed sponsors/companies
        $followedCorporateIds = DB::table('follows')
            ->where('student_id', $userId)
            ->pluck('sponsor_id')
            ->toArray();

        // 4. Return polymorphic feed with associations
        return Post::with(['author', 'offer', 'likes', 'comments.user'])
            ->where(function($q) use ($userId, $friendIds, $followedClubIds, $followedCorporateIds) {
                // Own posts
                $q->where(function($owns) use ($userId) {
                    $owns->where('author_type', User::class)
                         ->where('author_id', $userId);
                })
                // Friends posts
                ->orWhere(function($friends) use ($friendIds) {
                    $friends->where('author_type', User::class)
                            ->whereIn('author_id', $friendIds);
                })
                // Followed clubs posts
                ->orWhere(function($clubs) use ($followedClubIds) {
                    $clubs->where('author_type', Club::class)
                          ->whereIn('author_id', $followedClubIds);
                })
                // Followed corporate posts
                ->orWhere(function($corp) use ($followedCorporateIds) {
                    $corp->where('author_type', User::class)
                         ->whereIn('author_id', $followedCorporateIds);
                });
            })
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get posts for a specific author.
     */
    public function getPostsByAuthor(int $authorId, string $authorType, int $perPage = 10)
    {
        $authorClass = $authorType === 'club' ? Club::class : User::class;

        return Post::with(['author', 'offer', 'likes', 'comments.user'])
            ->where('author_id', $authorId)
            ->where('author_type', $authorClass)
            ->latest()
            ->paginate($perPage);
    }
}
