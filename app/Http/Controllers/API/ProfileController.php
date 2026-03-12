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

            return response()->json($user);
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
                'user_type' => 'sometimes|string|in:student,club,company,sponsor,publisher,university',
                'student_level' => 'nullable|string|max:255',
                'company_name' => 'nullable|string|max:255',
                'company_description' => 'nullable|string|max:2000',
                'website' => 'nullable|url',
            ]);

            if ($validator->fails()) {
                Log::warning('Profile update validation failed', ['errors' => $validator->errors()]);
                return response()->json($validator->errors(), 422);
            }

            $user->update($request->only(
                'name', 'email', 'bio', 'user_type', 'student_level', 
                'company_name', 'company_description', 'website'
            ));

            Log::info('Profile updated successfully', ['user_id' => $user->id]);

            return response()->json($user);
        } catch (\Exception $e) {
            Log::error('Profile update exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while updating profile'], 500);
        }
    }

    public function show(Request $request, $userId)
    {
        try {
            $currentUser = $request->user();
            
            $user = User::withCount('followers')->find($userId);
            if (!$user) {
                return response()->json(['message' => 'User not found'], 404);
            }

            // Institutional & Professional profiles are PUBLIC
            if (in_array($user->user_type, ['sponsor', 'club', 'company', 'publisher', 'university'])) {
                $user['is_followed'] = $currentUser ? $user->followers()->where('student_id', $currentUser->id)->exists() : false;
                return response()->json($user);
            }

            // Students: Privacy rules
            $data = [
                'id' => $user->id,
                'name' => $user->name,
                'user_type' => $user->user_type,
                'student_level' => $user->student_level,
                'email' => null, 
                'bio' => null,   
                'skills' => null,
                'video_cv_path' => null,
                'created_at' => $user->created_at,
            ];

            if ($currentUser && ($currentUser->id === $user->id || $currentUser->isFriendsWith($user) || $currentUser->isFollowable())) {
                $data['email'] = $user->email;
                $data['bio'] = $user->bio;
                $data['skills'] = $user->skills;
                $data['video_cv_path'] = $user->video_cv_path;
            }

            return response()->json($data);
        } catch (\Exception $e) {
            Log::error('Show user profile exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred while fetching user profile'], 500);
        }
    }
}
