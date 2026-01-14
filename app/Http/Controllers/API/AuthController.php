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
            ]);

            if ($validator->fails()) {
                Log::warning('Registration validation failed', ['errors' => $validator->errors()]);
                return response()->json($validator->errors(), 422);
            }

            $hashedPassword = Hash::make($request->password);

            // Verify password has been hashed
            if (Hash::info($hashedPassword)['algoName'] === 'unknown') {
                throw new \Exception('Password hashing failed');
            }

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => $hashedPassword,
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
