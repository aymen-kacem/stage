<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\FriendController;
use App\Http\Controllers\API\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Authentication routes
Route::middleware('throttle:10,1')->post('/register', [AuthController::class, 'register']);
Route::middleware('throttle:6,1')->post('/login', [AuthController::class, 'login']);
Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');

// Profile routes
// Profile routes
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    Route::get('/profile/me', [ProfileController::class, 'showMe']);
    Route::put('/profile/me', [ProfileController::class, 'updateMe']);
    Route::get('/profile/{userId}', [ProfileController::class, 'show']);
});

// Users routes
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    Route::get('/users', [\App\Http\Controllers\API\UserController::class, 'index']);
});

// Friend routes
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    Route::post('/friends/request/{userId}', [FriendController::class, 'sendRequest']);
    Route::get('/friends/requests', [FriendController::class, 'getRequests']);
    Route::post('/friends/accept/{requestId}', [FriendController::class, 'acceptRequest']);
    Route::post('/friends/reject/{requestId}', [FriendController::class, 'rejectRequest']);
    Route::get('/friends', [FriendController::class, 'getFriends']);
});

// Advanced Features routes
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    // Courses
    Route::get('/courses', [\App\Http\Controllers\API\CourseController::class, 'index']);
    Route::post('/courses', [\App\Http\Controllers\API\CourseController::class, 'store']);
    Route::get('/courses/{course}/download', [\App\Http\Controllers\API\CourseController::class, 'download']);

    // Study Sessions
    Route::get('/study-sessions', [\App\Http\Controllers\API\StudySessionController::class, 'index']);
    Route::post('/study-sessions', [\App\Http\Controllers\API\StudySessionController::class, 'store']);
    Route::get('/study-sessions/{session}', [\App\Http\Controllers\API\StudySessionController::class, 'show']);
    Route::put('/study-sessions/{session}', [\App\Http\Controllers\API\StudySessionController::class, 'update']);

    // Offers
    Route::get('/offers', [\App\Http\Controllers\API\OfferController::class, 'index']);
    Route::post('/offers', [\App\Http\Controllers\API\OfferController::class, 'store']);
    Route::delete('/offers/{offer}', [\App\Http\Controllers\API\OfferController::class, 'destroy']);

    // Announcements
    Route::get('/announcements', [\App\Http\Controllers\API\AnnouncementController::class, 'index']);
    Route::post('/announcements', [\App\Http\Controllers\API\AnnouncementController::class, 'store']);

    // Feed
    Route::get('/feed', [\App\Http\Controllers\API\FeedController::class, 'index']);

    // Follow System
    Route::post('/sponsors/{sponsor}/follow', [\App\Http\Controllers\API\FollowController::class, 'follow']);
    Route::post('/sponsors/{sponsor}/unfollow', [\App\Http\Controllers\API\FollowController::class, 'unfollow']);
    Route::get('/sponsors/{sponsor}/followers-count', [\App\Http\Controllers\API\FollowController::class, 'followers']);
});
