<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class UserController extends Controller
{
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $type = $request->query('type'); // 'student' or 'corporate'

            // Get IDs of friends (both sent and received accepted requests)
            $sentFriendIds = $user->sentFriendRequests()
                ->where('status', 'accepted')
                ->pluck('receiver_id');

            $receivedFriendIds = $user->receivedFriendRequests()
                ->where('status', 'accepted')
                ->pluck('sender_id');

            // Get IDs of pending requests sent by current user
            $pendingSentIds = $user->sentFriendRequests()
                ->where('status', 'pending')
                ->pluck('receiver_id')
                ->toArray();

            // Get IDs of pending requests received by current user
            $pendingReceivedIds = $user->receivedFriendRequests()
                ->where('status', 'pending')
                ->pluck('sender_id')
                ->toArray();

            // Get IDs of followed entities
            $followedIds = $user->follows()->pluck('sponsor_id')->toArray();

            $query = User::where('id', '!=', $user->id);

            if ($type === 'student') {
                $query->where('user_type', 'student');
            } elseif ($type === 'corporate') {
                $query->whereIn('user_type', ['company', 'sponsor', 'university', 'publisher']);
            } elseif ($type === 'university' || $type === 'publisher') {
                $query->whereIn('user_type', ['university', 'publisher']);
            }

            $users = $query->get(['id', 'name', 'email', 'bio', 'user_type', 'company_logo', 'company_name', 'created_at'])
                ->map(function ($otherUser) use ($pendingSentIds, $pendingReceivedIds, $followedIds) {
                    return [
                        'id' => $otherUser->id,
                        'name' => $otherUser->company_name ?: $otherUser->name,
                        'email' => null, 
                        'bio' => $otherUser->bio,
                        'user_type' => $otherUser->user_type,
                        'company_logo' => $otherUser->company_logo,
                        'created_at' => $otherUser->created_at,
                        'has_pending_request' => in_array($otherUser->id, $pendingSentIds),
                        'has_received_request' => in_array($otherUser->id, $pendingReceivedIds),
                        'is_followed' => in_array($otherUser->id, $followedIds),
                    ];
                });

            return response()->json($users);
        } catch (\Exception $e) {
            Log::error('Fetch users exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while fetching users'], 500);
        }
    }
}
