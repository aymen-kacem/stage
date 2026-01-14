<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\FriendRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class FriendController extends Controller
{
    public function sendRequest(Request $request, $userId)
    {
        try {
            $sender = $request->user();
            if (!$sender) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $receiver = User::find($userId);
            if (!$receiver) {
                return response()->json(['message' => 'User not found'], 404);
            }

            if ($sender->id === $receiver->id) {
                Log::warning('Friend request self-send attempt', ['user_id' => $sender->id]);
                return response()->json(['message' => 'Cannot send friend request to yourself'], 400);
            }

            if ($sender->isFriendsWith($receiver)) {
                Log::warning('Friend request to existing friend', ['sender_id' => $sender->id, 'receiver_id' => $receiver->id]);
                return response()->json(['message' => 'Already friends'], 400);
            }

            $existingRequest = FriendRequest::where(function ($query) use ($sender, $receiver) {
                $query->where('sender_id', $sender->id)->where('receiver_id', $receiver->id);
            })->orWhere(function ($query) use ($sender, $receiver) {
                $query->where('sender_id', $receiver->id)->where('receiver_id', $sender->id);
            })->first();

            if ($existingRequest && $existingRequest->status === 'pending') {
                Log::warning('Duplicate friend request', ['sender_id' => $sender->id, 'receiver_id' => $receiver->id]);
                return response()->json(['message' => 'Friend request already exists'], 400);
            }

            $friendRequest = FriendRequest::create([
                'sender_id' => $sender->id,
                'receiver_id' => $receiver->id,
                'status' => 'pending',
            ]);

            Log::info('Friend request sent', ['sender_id' => $sender->id, 'receiver_id' => $receiver->id]);

            return response()->json($friendRequest, 201);
        } catch (\Exception $e) {
            Log::error('Send friend request exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while sending friend request'], 500);
        }
    }

    public function getRequests(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }
            $requests = $user->receivedFriendRequests()->with('sender')->where('status', 'pending')->get();

            // Sanitize sender data
            $sanitizedRequests = $requests->map(function ($req) {
                return [
                    'id' => $req->id,
                    'status' => $req->status,
                    'created_at' => $req->created_at,
                    'sender' => [
                        'id' => $req->sender->id,
                        'name' => $req->sender->name,
                        'email' => $req->sender->email,
                        'bio' => $req->sender->bio,
                    ]
                ];
            });

            return response()->json($sanitizedRequests);
        } catch (\Exception $e) {
            Log::error('Get friend requests exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while fetching friend requests'], 500);
        }
    }

    public function acceptRequest(Request $request, $requestId)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $friendRequest = FriendRequest::where('id', $requestId)
                ->where('receiver_id', $user->id)
                ->where('status', 'pending')
                ->first();

            if (!$friendRequest) {
                return response()->json(['message' => 'Friend request not found'], 404);
            }

            $friendRequest->update(['status' => 'accepted']);

            Log::info('Friend request accepted', ['user_id' => $user->id, 'request_id' => $requestId]);

            return response()->json($friendRequest);
        } catch (\Exception $e) {
            Log::error('Accept friend request exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while accepting friend request'], 500);
        }
    }

    public function rejectRequest(Request $request, $requestId)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $friendRequest = FriendRequest::where('id', $requestId)
                ->where('receiver_id', $user->id)
                ->where('status', 'pending')
                ->first();

            if (!$friendRequest) {
                return response()->json(['message' => 'Friend request not found'], 404);
            }

            $friendRequest->update(['status' => 'rejected']);

            Log::info('Friend request rejected', ['user_id' => $user->id, 'request_id' => $requestId]);

            return response()->json($friendRequest);
        } catch (\Exception $e) {
            Log::error('Reject friend request exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while rejecting friend request'], 500);
        }
    }

    public function getFriends(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $friends = $user->friends();

            // Sanitize friends data
            $sanitizedFriends = $friends->map(function ($friend) {
                return [
                    'id' => $friend->id,
                    'name' => $friend->name,
                    'email' => $friend->email,
                    'bio' => $friend->bio,
                ];
            });

            return response()->json($sanitizedFriends);
        } catch (\Exception $e) {
            Log::error('Get friends exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while fetching friends'], 500);
        }
    }
}
