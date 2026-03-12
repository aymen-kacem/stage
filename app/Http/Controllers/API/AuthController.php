<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
                'user_type' => 'required|string|in:student,company,sponsor,publisher,university',
                'company_name' => 'nullable|required_if:user_type,company,sponsor,university|string|max:255',
                'student_level' => 'nullable|required_if:user_type,student|string|max:255',
            ]);

            if ($validator->fails()) {
                Log::warning('Registration validation failed', ['errors' => $validator->errors()]);
                return response()->json($validator->errors(), 422);
            }

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => $request->password,
                'user_type' => $request->user_type,
                'company_name' => $request->company_name,
                'student_level' => $request->student_level,
            ]);

            if ($user) {
                $token = $user->createToken('API Token')->plainTextToken;

                Log::info('User registered successfully', ['user_id' => $user->id, 'email' => $user->email]);

                return response()->json([
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'bio' => $user->bio,
                        'user_type' => $user->user_type,
                    ],
                    'token' => $token,
                ], 201);
            }

            Log::error('Registration failed for user: ' . $request->email);
            return response()->json(['message' => 'Registration failed'], 500);
        } catch (\Exception $e) {
            Log::error('Registration exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred during registration: ' . $e->getMessage()], 500);
        }
    }

    public function login(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string',
            ]);

            if ($validator->fails()) {
                Log::warning('Login validation failed', ['errors' => $validator->errors()]);
                return response()->json($validator->errors(), 422);
            }

            $user = User::where('email', $request->email)->first();

            if (!$user || !Hash::check($request->password, $user->password)) {
                Log::warning('Failed login attempt', ['email' => $request->email]);
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            $token = $user->createToken('API Token')->plainTextToken;

            Log::info('User logged in successfully', ['user_id' => $user->id, 'email' => $user->email]);

            return response()->json([
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'bio' => $user->bio,
                    'user_type' => $user->user_type,
                ],
                'token' => $token,
            ]);
        } catch (\Exception $e) {
            Log::error('Login exception', ['message' => $e->getMessage()]);
            return response()->json(['message' => 'An error occurred during login: ' . $e->getMessage()], 500);
        }
    }

    public function me(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'bio' => $user->bio,
        ]);
    }
}
