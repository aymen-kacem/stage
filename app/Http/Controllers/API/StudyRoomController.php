<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\StudyRoom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class StudyRoomController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $friendIds = $user->friends()->pluck('id');
        
        // Return rooms where the host is a friend, or it's the user's own room
        $rooms = StudyRoom::with('host')
            ->where('is_private', false)
            ->where(function($query) use ($user, $friendIds) {
                $query->whereIn('host_id', $friendIds->push($user->id));
            })
            ->latest()
            ->get();

        return response()->json($rooms);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'type' => 'required|in:audio,video',
            'is_private' => 'boolean',
        ]);

        $room = StudyRoom::create([
            'title' => $request->title,
            'description' => $request->description,
            'host_id' => Auth::id(),
            'host_type' => \App\Models\User::class,
            'type' => $request->type,
            'is_private' => $request->is_private ?? false,
            'room_id' => Str::slug($request->title) . '-' . Str::random(6),
        ]);

        // Broadcast for real-time list updates
        if (!$room->is_private) {
            broadcast(new \App\Events\StudyRoomCreated($room))->toOthers();
        }

        return response()->json($room, 201);
    }

    /**
     * Broadcast a message to the study room.
     */
    public function sendMessage(Request $request, $roomId)
    {
        $request->validate(['message' => 'required|string']);

        $user = Auth::user();
        
        // Broadcast the event
        broadcast(new \App\Events\StudyRoomMessageSent($user, $request->message, $roomId))->toOthers();

        return response()->json(['status' => 'Message sent!']);
    }
}
