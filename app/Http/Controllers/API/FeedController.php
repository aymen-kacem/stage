<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Offer;
use App\Models\Announcement;
use Illuminate\Http\Request;

class FeedController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->user_type !== 'student') {
            return response()->json(['message' => 'Feed is primarily for students.'], 403);
        }

        $friendIds = $user->friends()->pluck('id');
        $followedSponsorIds = $user->follows()->pluck('sponsor_id');

        // Get Recent Courses from Friends
        $courses = Course::whereIn('user_id', $friendIds)
            ->with('user:id,name')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function($item) {
                $item->feed_type = 'course';
                return $item;
            });

        // Get Recent Offers from Followed Sponsors
        $offers = Offer::whereIn('user_id', $followedSponsorIds)
            ->with('user:id,name,company_name')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function($item) {
                $item->feed_type = 'offer';
                return $item;
            });

        // Get Recent Announcements (Friends or Followed Sponsors)
        $announcements = Announcement::whereIn('user_id', $friendIds->merge($followedSponsorIds))
            ->with('user:id,name,user_type,company_name')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function($item) {
                $item->feed_type = 'announcement';
                return $item;
            });

        // Merge and sort by created_at
        $feed = $courses->concat($offers)->concat($announcements)->sortByDesc('created_at')->values();

        return response()->json($feed);
    }
}
