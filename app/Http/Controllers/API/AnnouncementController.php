<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\User;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $friendIds = $user->friends()->pluck('id');

        // Logic:
        // 1. All announcements from publishers, sponsors, and companies
        // 2. Announcements from friends (privacy)
        // 3. Own announcements
        $announcements = Announcement::whereHas('user', function ($query) use ($user, $friendIds) {
            $query->whereIn('user_type', ['sponsor', 'publisher', 'company'])
                  ->orWhereIn('id', $friendIds->push($user->id));
            
            // If user has a university, prioritize publisher news from that university
            if ($user->university_id) {
                $query->orWhere(function($q) use ($user) {
                    $q->where('user_type', 'publisher')
                      ->where('university_id', $user->university_id);
                });
            }
        })
        ->with('user:id,name,user_type,company_name')
        ->latest()
        ->get();

        return response()->json($announcements);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'event_at' => 'required|date',
            'price' => 'nullable|string',
            'location' => 'nullable|string',
        ]);

        $announcement = Announcement::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'event_at' => $request->event_at,
            'price' => $request->price,
            'location' => $request->location,
        ]);

        return response()->json($announcement, 201);
    }
}
