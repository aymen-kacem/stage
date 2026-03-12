<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\JobApplication;
use Illuminate\Support\Facades\Auth;

class JobApplicationController extends Controller
{
    public function store(Request $request)
    {
        if (Auth::user()->user_type !== 'student') {
            return response()->json(['message' => 'Only student profiles can apply for professional opportunities.'], 403);
        }

        $validated = $request->validate([
            'offer_id' => 'nullable|exists:offers,id',
            'club_role_opening_id' => 'nullable|exists:club_role_openings,id',
            'cv' => 'required|file|mimes:pdf,doc,docx|max:5120', // 5MB limit
            'motivation_letter' => 'nullable|string|max:5000',
        ]);

        if (!$request->offer_id && !$request->club_role_opening_id) {
            return response()->json(['message' => 'Please provide either an offer or a club role opening.'], 422);
        }

        // Check if user already applied
        $existing = JobApplication::where('user_id', Auth::id())
            ->where(function ($query) use ($request) {
                if ($request->offer_id) {
                    $query->where('offer_id', $request->offer_id);
                } else {
                    $query->where('club_role_opening_id', $request->club_role_opening_id);
                }
            })->first();

        if ($existing) {
            return response()->json(['message' => 'You have already applied for this position.'], 409);
        }

        $cvPath = $request->file('cv')->store('applications/cvs', 'public');

        $application = JobApplication::create([
            'user_id' => Auth::id(),
            'offer_id' => $request->offer_id,
            'club_role_opening_id' => $request->club_role_opening_id,
            'cv_path' => '/storage/' . $cvPath,
            'motivation_letter' => $request->motivation_letter,
            'status' => 'pending',
        ]);

        return response()->json($application, 201);
    }
    public function updateStatus(Request $request, $id)
    {
        $application = JobApplication::with(['offer', 'roleOpening.club'])->findOrFail($id);
        
        $request->validate([
            'status' => 'required|in:pending,reviewed,accepted,rejected',
            'feedback_message' => 'nullable|string|max:1000',
        ]);

        $canUpdate = false;
        $user = Auth::user();

        if ($application->club_role_opening_id) {
            // Check if user is manager of the club
            $membership = \App\Models\ClubMember::where('club_id', $application->roleOpening->club_id)
                ->where('user_id', $user->id)
                ->first();
            
            if ($membership && in_array($membership->role, ['president', 'admin'])) {
                $canUpdate = true;
            }
        } elseif ($application->offer_id) {
            // Check if user is owner of the offer
            if ($application->offer->user_id === $user->id) {
                $canUpdate = true;
            }
        }

        if (!$canUpdate) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $application->update([
            'status' => $request->status,
            'feedback_message' => $request->feedback_message ?? $application->feedback_message,
        ]);

        // If accepted for a club role, make them a member
        if ($application->status === 'accepted' && $application->club_role_opening_id) {
            $clubId = $application->roleOpening->club_id;
            \App\Models\ClubMember::updateOrCreate(
                ['club_id' => $clubId, 'user_id' => $application->user_id],
                ['role' => 'member', 'status' => 'active']
            );
        }

        return response()->json($application);
    }

    public function professionalApps()
    {
        $user = Auth::user();
        if (!$user->isFollowable()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $applications = JobApplication::with(['user', 'offer'])
            ->whereHas('offer', function($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->latest()
            ->get();

        return response()->json($applications);
    }

    public function myApplications()
    {
        $applications = JobApplication::with(['offer.user', 'roleOpening.club'])
            ->where('user_id', Auth::id())
            ->latest()
            ->get();

        return response()->json($applications);
    }
}
