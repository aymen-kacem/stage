<?php

use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Log;

Log::info('Channel auth attempt', ['user' => auth()->user()?->id, 'ip' => request()->ip()]);

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    Log::info('User notification channel auth attempt', ['user_id' => $user->id, 'target_id' => $id]);
    return (int) $user->id === (int) $id;
});

Broadcast::channel('study-room.{sessionId}', function ($user, $sessionId) {
    Log::info('Study room channel auth attempt', ['user_id' => $user->id, 'session_id' => $sessionId]);
    $session = \App\Models\StudySession::where('meeting_id', $sessionId)->first();
    if (!$session) {
        Log::warning('Study room auth: Session model not found, falling back to open access.', ['session_id' => $sessionId]);
        return ['id' => $user->id, 'name' => $user->name];
    }
    
    // Check if user is host or friend of host
    $isAuthorized = $user->id === $session->user_id || $user->isFriendsWith($session->user);
    Log::info('Study room auth result', ['user_id' => $user->id, 'authorized' => $isAuthorized]);
    
    if ($isAuthorized) {
        return ['id' => $user->id, 'name' => $user->name];
    }
    
    return false;
});
