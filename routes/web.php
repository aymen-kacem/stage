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

Route::get('/profile/{id}', function ($id) {
    return Inertia::render('users/show', ['id' => $id]);
})->name('users.show');

Route::get('/users', function () {
    return Inertia::render('users');
})->name('users');

Route::get('/companies', function () {
    return Inertia::render('companies');
})->name('companies');

Route::get('/universities', function () {
    return Inertia::render('universities');
})->name('universities');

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

Route::get('/clubs', function () {
    return Inertia::render('clubs/index');
})->name('clubs.index');

Route::get('/clubs/create', function () {
    return Inertia::render('clubs/create');
})->name('clubs.create');

Route::get('/clubs/{id}', function ($id) {
    return Inertia::render('clubs/show', ['id' => $id]);
})->name('clubs.show');

Route::get('/clubs/{id}/dashboard', function ($id) {
    return Inertia::render('clubs/dashboard', ['id' => $id]);
})->name('clubs.dashboard');

Route::get('/dashboard', function () {
    return Inertia::render('dashboard');
})->name('dashboard');

Route::get('/company/dashboard', function () {
    return Inertia::render('company/dashboard');
})->name('company.dashboard');

Route::get('/company/talent-pool', function () {
    return Inertia::render('company/talent-pool');
})->name('company.talent-pool');

Route::get('/company/job-postings', function () {
    return Inertia::render('company/job-postings');
})->name('company.job-postings');

Route::get('/company/sponsorships', function () {
    return Inertia::render('company/sponsorships');
})->name('company.sponsorships');

Route::get('/university/dashboard', function () {
    return Inertia::render('university/dashboard');
})->name('university.dashboard');

Route::get('/university/talent-pool', function () {
    return Inertia::render('university/talent-pool');
})->name('university.talent-pool');

Route::get('/university/job-postings', function () {
    return Inertia::render('university/job-postings');
})->name('university.job-postings');

Route::get('/university/events', function () {
    return Inertia::render('university/events');
})->name('university.events');

Route::get('/publisher/dashboard', function () {
    return Inertia::render('university/dashboard');
})->name('publisher.dashboard');

Route::get('/sponsor/dashboard', function () {
    return Inertia::render('sponsor/dashboard');
})->name('sponsor.dashboard');

Route::get('/internships/match', function () {
    return Inertia::render('internships/match');
})->name('internships.match');

Route::get('/my-applications', function () {
    return Inertia::render('student/applications');
})->name('student.applications');

Route::get('/study-hall', function () {
    return Inertia::render('study/hall');
})->name('study-hall');

Route::get('/events', function () {
    return Inertia::render('events');
})->name('events');

require __DIR__.'/settings.php';
