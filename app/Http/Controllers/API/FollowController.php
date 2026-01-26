<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    public function follow(Request $request, User $sponsor)
    {
        if ($sponsor->user_type !== 'sponsor') {
            return response()->json(['message' => 'You can only follow sponsors.'], 400);
        }

        $user = $request->user();
        
        if ($user->user_type !== 'student') {
             return response()->json(['message' => 'Only students can follow sponsors.'], 403);
        }

        $user->follows()->syncWithoutDetaching([$sponsor->id]);

        return response()->json(['message' => "Successfully followed {$sponsor->company_name}."]);
    }

    public function unfollow(Request $request, User $sponsor)
    {
        $request->user()->follows()->detach($sponsor->id);

        return response()->json(['message' => "Successfully unfollowed {$sponsor->company_name}."]);
    }

    public function followers(User $sponsor)
    {
        if ($sponsor->user_type !== 'sponsor') {
             return response()->json(['message' => 'Profile is not a sponsor.'], 400);
        }

        return response()->json([
            'count' => $sponsor->followers()->count(),
            // Optionally return a list of follower names if public
        ]);
    }
}
