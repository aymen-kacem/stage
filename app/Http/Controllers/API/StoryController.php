<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Story;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StoryController extends Controller
{
    /**
     * Get active stories from friends and followed clubs.
     */
    public function index()
    {
        $userId = Auth::id();

        // 1. Get friend IDs
        $friendIds = \App\Models\FriendRequest::where(function($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('receiver_id', $userId);
            })
            ->where('status', 'accepted')
            ->get()
            ->map(function($req) use ($userId) {
                return $req->sender_id == $userId ? $req->receiver_id : $req->sender_id;
            });

        // 2. Get followed club IDs
        $followedClubIds = \DB::table('user_follows')
            ->where('user_id', $userId)
            ->where('followable_type', \App\Models\Club::class)
            ->pluck('followable_id');

        // 3. Get stories
        $stories = Story::with(['author', 'comments.user'])
            ->active()
            ->where(function($q) use ($friendIds, $followedClubIds) {
                $q->where(function($sub) use ($friendIds) {
                    $sub->where('author_type', \App\Models\User::class)
                        ->whereIn('author_id', $friendIds);
                })
                ->orWhere(function($sub) use ($followedClubIds) {
                    $sub->where('author_type', \App\Models\Club::class)
                        ->whereIn('author_id', $followedClubIds);
                })
                ->orWhere(function($sub) {
                    $sub->where('author_type', \App\Models\User::class)
                        ->where('author_id', Auth::id());
                });
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($stories);
    }

    /**
     * Post a story.
     */
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpeg,png,jpg,gif,mp4|max:20480', // 20MB max
            'author_id' => 'required',
            'author_type' => 'required|string', // user or club
        ]);

        $authorType = $request->author_type === 'club' ? \App\Models\Club::class : \App\Models\User::class;

        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('stories', 'public');
            $mediaType = str_contains($request->file('file')->getMimeType(), 'video') ? 'video' : 'image';
        } else {
            return response()->json(['message' => 'File is required'], 400);
        }

        $story = Story::create([
            'author_id' => $request->author_id,
            'author_type' => $authorType,
            'media_path' => '/storage/' . $path,
            'media_type' => $mediaType,
            'expires_at' => now()->addHours(24),
        ]);

        return response()->json($story->load('author'), 201);
    }

    /**
     * Comment on a story.
     */
    public function comment(Request $request, Story $story)
    {
        $request->validate([
            'content' => 'required|string|max:500',
        ]);

        $comment = \App\Models\StoryComment::create([
            'story_id' => $story->id,
            'user_id' => Auth::id(),
            'content' => $request->content,
        ]);

        return response()->json($comment->load('user'), 201);
    }
}
