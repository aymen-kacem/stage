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
        // 1. All announcements from sponsors (public)
        // 2. Announcements from friends (privacy)
        // 3. Own announcements
        $announcements = Announcement::whereHas('user', function ($query) use ($user, $friendIds) {
            $query->where('user_type', 'sponsor')
                  ->orWhereIn('id', $friendIds->push($user->id));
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
