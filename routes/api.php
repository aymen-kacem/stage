<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\FriendController;
use App\Http\Controllers\API\ProfileController;
use App\Http\Controllers\API\EventController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Broadcast;

// Broadcasting auth
Route::middleware('auth:sanctum')->group(function () {
    Broadcast::routes();
    require base_path('routes/channels.php');
});

// Authentication routes
Route::middleware('throttle:10,1')->post('/register', [AuthController::class, 'register']);
Route::middleware('throttle:6,1')->post('/login', [AuthController::class, 'login']);
Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');
Route::get('/universities', function() {
    return App\Models\University::all();
})->middleware('auth:sanctum');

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
    Route::post('/study-sessions/{session}/start', [\App\Http\Controllers\API\StudySessionController::class, 'start']);
    Route::post('/study-sessions/{session}/signal', [\App\Http\Controllers\API\StudySessionController::class, 'signal']);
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
    Route::get('/posts/author/{authorId}', [\App\Http\Controllers\API\FeedController::class, 'authorPosts']);
    Route::post('/posts', [\App\Http\Controllers\API\FeedController::class, 'store']);
    Route::post('/posts/{id}/like', [\App\Http\Controllers\API\FeedController::class, 'toggleLike']);
    Route::post('/posts/{id}/comment', [\App\Http\Controllers\API\FeedController::class, 'comment']);

    // Story Routes
    Route::get('/stories', [\App\Http\Controllers\API\StoryController::class, 'index']);
    Route::post('/stories', [\App\Http\Controllers\API\StoryController::class, 'store']);
    Route::post('/stories/{story}/comment', [\App\Http\Controllers\API\StoryController::class, 'comment']);

    // Study Rooms
    Route::get('/study-rooms', [\App\Http\Controllers\API\StudyRoomController::class, 'index']);
    Route::post('/study-rooms', [\App\Http\Controllers\API\StudyRoomController::class, 'store']);
    Route::post('/study-rooms/{roomId}/messages', [\App\Http\Controllers\API\StudyRoomController::class, 'sendMessage']);

    // Professional Module
    Route::get('/professional/matches', [\App\Http\Controllers\API\ProfessionalController::class, 'getMatches']);
    Route::post('/professional/swipe', [\App\Http\Controllers\API\ProfessionalController::class, 'swipe']);
    Route::post('/professional/profile', [\App\Http\Controllers\API\ProfessionalController::class, 'updateProfile']);
    Route::get('/professional/offers', [\App\Http\Controllers\API\OfferController::class, 'myOffers']);
    Route::get('/professional/talent', [\App\Http\Controllers\API\ProfessionalController::class, 'talentPool']);
    Route::get('/professional/sponsorships', [\App\Http\Controllers\API\ProfessionalController::class, 'getSponsorships']);
    Route::post('/professional/sponsorships', [\App\Http\Controllers\API\ProfessionalController::class, 'sendSponsorship']);
    Route::post('/professional/sponsorships/{id}/status', [\App\Http\Controllers\API\ProfessionalController::class, 'updateSponsorshipStatus']);
    Route::get('/professional/stats', [\App\Http\Controllers\API\ProfessionalController::class, 'getDashboardStats']);
    Route::get('/professional/applications', [\App\Http\Controllers\API\JobApplicationController::class, 'professionalApps']);

    // Gamification
    Route::get('/leaderboard', [\App\Http\Controllers\API\GamificationController::class, 'getLeaderboard']);
    Route::get('/my-badges', [\App\Http\Controllers\API\GamificationController::class, 'getMyBadges']);
    Route::post('/xp/add', [\App\Http\Controllers\API\GamificationController::class, 'addXp']);

    // Follow System
    Route::post('/follow/{target}', [\App\Http\Controllers\API\FollowController::class, 'follow']);
    Route::delete('/follow/{target}', [\App\Http\Controllers\API\FollowController::class, 'unfollow']);
    Route::get('/follow/{target}/followers-count', [\App\Http\Controllers\API\FollowController::class, 'followers']);

    // Clubs
    Route::post('/clubs', [\App\Http\Controllers\API\ClubController::class, 'store']);
    Route::post('/clubs/{id}/join', [\App\Http\Controllers\API\ClubController::class, 'join']);
    Route::post('/clubs/{clubId}/members/{memberId}', [\App\Http\Controllers\API\ClubController::class, 'handleMemberRequest']);

    // Club Dashboard
    Route::get('/clubs/{clubId}/dashboard', [\App\Http\Controllers\API\ClubDashboardController::class, 'index']);
    Route::get('/clubs/{clubId}/roles', [\App\Http\Controllers\API\ClubDashboardController::class, 'getRoleOpenings']);
    Route::post('/clubs/{clubId}/roles', [\App\Http\Controllers\API\ClubDashboardController::class, 'storeRoleOpening']);
    Route::delete('/clubs/{clubId}/roles/{roleId}', [\App\Http\Controllers\API\ClubDashboardController::class, 'destroyRoleOpening']);
    Route::get('/clubs/{clubId}/events', [\App\Http\Controllers\API\ClubDashboardController::class, 'getEvents']);
    Route::post('/clubs/{clubId}/events', [\App\Http\Controllers\API\ClubDashboardController::class, 'storeEvent']);
    Route::put('/clubs/{clubId}/events/{eventId}', [\App\Http\Controllers\API\ClubDashboardController::class, 'updateEvent']);
    Route::delete('/clubs/{clubId}/events/{eventId}', [\App\Http\Controllers\API\ClubDashboardController::class, 'destroyEvent']);
    Route::get('/clubs/{clubId}/sponsorships', [\App\Http\Controllers\API\ClubDashboardController::class, 'getSponsorships']);
    Route::post('/clubs/{clubId}/sponsorships/{sponsorshipId}/status', [\App\Http\Controllers\API\ClubDashboardController::class, 'updateSponsorshipStatus']);
    Route::get('/available-sponsors', [\App\Http\Controllers\API\ClubDashboardController::class, 'getAvailableSponsors']);
    Route::post('/clubs/{clubId}/pitch', [\App\Http\Controllers\API\ClubDashboardController::class, 'pitchSponsor']);
    Route::get('/clubs/{clubId}/events/{eventId}/attendees', [\App\Http\Controllers\API\ClubDashboardController::class, 'getEventAttendees']);
    Route::get('/clubs/{clubId}/applications', [\App\Http\Controllers\API\ClubDashboardController::class, 'getApplications']);
});

// Use a separate group for public routes if needed, or just define them here
Route::get('/clubs', [\App\Http\Controllers\API\ClubController::class, 'index']);
Route::get('/clubs/{id}', [\App\Http\Controllers\API\ClubController::class, 'show']);

Route::middleware('auth:sanctum')->get('/applications/me', [\App\Http\Controllers\API\JobApplicationController::class, 'myApplications']);
Route::middleware('auth:sanctum')->post('/applications', [\App\Http\Controllers\API\JobApplicationController::class, 'store']);
Route::middleware('auth:sanctum')->patch('/applications/{id}/status', [\App\Http\Controllers\API\JobApplicationController::class, 'updateStatus']);

// Events
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    Route::post('/events', [EventController::class, 'store']);
    Route::post('/events/{id}/attend', [EventController::class, 'attend']);
    Route::post('/events/{id}/check-in', [EventController::class, 'checkIn']);
    Route::get('/my-attendances', [EventController::class, 'myAttendances']);
    Route::get('/events/{id}/attendees', [EventController::class, 'attendees']);
});

Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{id}', [EventController::class, 'show']);

