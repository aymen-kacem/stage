<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    public function follow(Request $request, User $target)
    {
        $allowedTypes = ['sponsor', 'company'];
        if (!in_array($target->user_type, $allowedTypes)) {
            return response()->json(['message' => 'You can only follow companies or sponsors.'], 400);
        }

        $user = $request->user();
        
        if ($user->user_type !== 'student') {
             return response()->json(['message' => 'Only students can follow companies and sponsors.'], 403);
        }

        $user->follows()->syncWithoutDetaching([$target->id]);
        
        $name = $target->company_name ?: $target->name;

        return response()->json(['message' => "Successfully followed {$name}."]);
    }

    public function unfollow(Request $request, User $target)
    {
        $request->user()->follows()->detach($target->id);
        $name = $target->company_name ?: $target->name;

        return response()->json(['message' => "Successfully unfollowed {$name}."]);
    }

    public function followers(User $target)
    {
        $allowedTypes = ['sponsor', 'company'];
        if (!in_array($target->user_type, $allowedTypes)) {
             return response()->json(['message' => 'Profile is not a company or sponsor.'], 400);
        }

        return response()->json([
            'count' => $target->followers()->count(),
        ]);
    }
}
