<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Auth pages (no auth required since auth is handled by API/context)
Route::get('/register', function () {
    return Inertia::render('auth/register');
})->name('register');

Route::get('/login', function () {
    return Inertia::render('auth/login');
})->name('login');

// Protected pages (auth handled by frontend context)
Route::get('/profile', function () {
    return Inertia::render('profile');
})->name('profile');

Route::get('/users', function () {
    return Inertia::render('users');
})->name('users');

Route::get('/friends', function () {
    return Inertia::render('friends');
})->name('friends');

Route::get('/courses', function () {
    return Inertia::render('courses');
})->name('courses');
Route::get('/courses/upload', function () {
    return Inertia::render('courses/upload');
})->name('courses.upload');

Route::get('/offers', function () {
    return Inertia::render('offers');
})->name('offers');
Route::get('/offers/create', function () {
    return Inertia::render('offers/create');
})->name('offers.create');

Route::get('/study-sessions', function () {
    return Inertia::render('study-sessions');
})->name('study-sessions');
Route::get('/study-sessions/create', function () {
    return Inertia::render('study-sessions/create');
})->name('study-sessions.create');

Route::get('/announcements', function () {
    return Inertia::render('announcements');
})->name('announcements');
Route::get('/announcements/create', function () {
    return Inertia::render('announcements/create');
})->name('announcements.create');

Route::get('/sponsor-profile', function (Request $request) {
    return Inertia::render('sponsor-profile', ['id' => $request->query('id')]);
})->name('sponsor.profile');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
