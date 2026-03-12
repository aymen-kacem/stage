<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\StudySession;
use Illuminate\Http\Request;

use Illuminate\Support\Str;
use App\Events\StudySessionStarted;
use App\Events\StudySessionSignaling;

class StudySessionController extends Controller
{
    /**
     * Handle WebRTC signaling for a session.
     */
    public function signal(Request $request, StudySession $session)
    {
        $request->validate([
            'signal' => 'required',
        ]);

        broadcast(new StudySessionSignaling($session->id, $request->user()->id, $request->signal));

        return response()->json(['status' => 'Signal broadcasted.']);
    }
    public function index(Request $request)
    {
        $user = $request->user();
        $friendIds = $user->friends()->pluck('id');

        $sessions = StudySession::whereIn('user_id', $friendIds->push($user->id))
            ->with('user:id,name')
            ->orderBy('scheduled_at', 'asc')
            ->get();

        return response()->json($sessions);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'scheduled_at' => 'required|date',
        ]);

        if ($request->user()->user_type !== 'student') {
            return response()->json(['message' => 'Only students can create study sessions.'], 403);
        }

        $session = StudySession::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'scheduled_at' => $request->scheduled_at,
            'status' => 'scheduled',
            'meeting_id' => Str::slug($request->title) . '-' . Str::random(6),
        ]);

        return response()->json($session, 201);
    }

    public function start(Request $request, StudySession $session)
    {
        if ($session->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $session->update(['status' => 'live']);

        broadcast(new StudySessionStarted($session))->toOthers();

        return response()->json($session);
    }

    public function show(StudySession $session)
    {
        $user = auth()->user();

        if ($session->user_id !== $user->id && !$user->isFriendsWith($session->user)) {
            return response()->json(['message' => 'This session is private to friends limited.'], 403);
        }

        return response()->json($session->load('user:id,name'));
    }

    public function update(Request $request, StudySession $session)
    {
        if ($session->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $request->validate([
            'status' => 'required|in:scheduled,live,ended',
        ]);

        $session->update($request->only('status', 'title', 'description', 'scheduled_at'));

        return response()->json($session);
    }
}
