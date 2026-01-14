<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function showMe(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            return response()->json([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $user->bio,
            ]);
        } catch (\Exception $e) {
            Log::error('Show me profile exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while fetching profile'], 500);
        }
    }

    public function updateMe(Request $request)
    {
        try {
            $user = $request->user();
            if (!$user) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $validator = Validator::make($request->all(), [
                'name' => 'sometimes|required|string|max:255',
                'email' => [
                    'sometimes',
                    'required',
                    'string',
                    'email',
                    'max:255',
                    Rule::unique('users')->ignore($user->id),
                ],
                'bio' => 'nullable|string|max:1000',
            ]);

            if ($validator->fails()) {
                Log::warning('Profile update validation failed', ['errors' => $validator->errors()]);
                return response()->json($validator->errors(), 422);
            }

            $user->update($request->only('name', 'email', 'bio'));

            Log::info('Profile updated successfully', ['user_id' => $user->id]);

            return response()->json([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $user->bio,
            ]);
        } catch (\Exception $e) {
            Log::error('Profile update exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while updating profile'], 500);
        }
    }

    public function show(Request $request, $userId)
    {
        try {
            $currentUser = $request->user();
            if (!$currentUser) {
                return response()->json(['message' => 'User not authenticated'], 401);
            }

            $user = User::find($userId);
            if (!$user) {
                return response()->json(['message' => 'User not found'], 404);
            }

            $data = [
                'id' => $user->id,
                'name' => $user->name,
                'email' => null, // Hide email by default
                'bio' => null,   // Hide bio by default (consistent with previous logic logic usually)
                'created_at' => $user->created_at,
            ];

            // Show email and bio only if friends
            if ($currentUser->isFriendsWith($user)) {
                $data['email'] = $user->email;
                $data['bio'] = $user->bio;
            }

            return response()->json($data);
        } catch (\Exception $e) {
            Log::error('Show user profile exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while fetching user profile'], 500);
        }
    }
}
