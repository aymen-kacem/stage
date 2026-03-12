<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\ProfessionalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Exception;

class ProfessionalController extends Controller
{
    protected ProfessionalService $professionalService;

    public function __construct(ProfessionalService $professionalService)
    {
        $this->professionalService = $professionalService;
    }

    /**
     * Get tailored internship matches for the student.
     */
    public function getMatches()
    {
        $user = Auth::user();
        if (!$user->isStudent()) {
            return response()->json(['message' => 'Only students can get matches'], 403);
        }

        $matches = $this->professionalService->getMatches($user);
        return response()->json($matches);
    }

    /**
     * Handle swipe action.
     */
    public function swipe(Request $request)
    {
        $validated = $request->validate([
            'offer_id' => 'required|exists:offers,id',
            'direction' => 'required|in:left,right',
        ]);

        try {
            $swipe = $this->professionalService->swipe(
                Auth::id(),
                $validated['offer_id'],
                $validated['direction']
            );

            return response()->json($swipe, 201);
        } catch (Exception $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    /**
     * Update user skills and Video CV.
     */
    public function updateProfile(Request $request)
    {
        $validated = $request->validate([
            'skills' => 'nullable',
            'video_cv' => 'nullable|file|mimes:mp4,mov,avi|max:51200', // 50MB max
        ]);

        $user = $this->professionalService->updateStudentProfile(Auth::user(), $validated);

        return response()->json($user);
    }

    /**
     * Get talent pool for companies/sponsors based on their needs.
     */
    public function talentPool(Request $request)
    {
        $user = Auth::user();
        if ($user->user_type !== 'company' && $user->user_type !== 'sponsor') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $search = $request->input('search');
        $skillFilter = $request->input('skill');
        $requiredSkills = $request->input('skills', []);
        
        $talent = $this->professionalService->getTalentPool($requiredSkills, $search, $skillFilter);

        return response()->json($talent);
    }

    /**
     * Get sponsorship deals for the company.
     */
    public function getSponsorships()
    {
        $user = Auth::user();
        if ($user->user_type !== 'company' && $user->user_type !== 'sponsor') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $sponsorships = \App\Models\Sponsorship::where('sponsor_id', $user->id)
            ->with('club')
            ->latest()
            ->get();

        return response()->json($sponsorships);
    }

    /**
     * Send a sponsorship offer to a club.
     */
    public function sendSponsorship(Request $request)
    {
        $user = Auth::user();
        if ($user->user_type !== 'company' && $user->user_type !== 'sponsor') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'club_id' => 'required|exists:clubs,id',
            'amount' => 'required|numeric',
            'contract_details' => 'required|string'
        ]);

        $sponsorship = \App\Models\Sponsorship::create([
            'sponsor_id' => $user->id,
            'beneficiary_id' => $request->club_id,
            'amount' => $request->amount,
            'contract_details' => $request->contract_details,
            'status' => 'pending',
            'initiator' => 'sponsor'
        ]);

        return response()->json($sponsorship, 201);
    }

    /**
     * Update sponsorship status.
     */
    public function updateSponsorshipStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:accepted,rejected']);
        
        $sponsorship = \App\Models\Sponsorship::findOrFail($id);
        
        if ($sponsorship->sponsor_id !== Auth::id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $sponsorship->status = $request->status;
        $sponsorship->save();

        return response()->json($sponsorship);
    }

    /**
     * Get dashboard statistics for Company/Sponsor.
     */
    public function getDashboardStats()
    {
        $user = Auth::user();
        if ($user->user_type !== 'company' && $user->user_type !== 'sponsor') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $stats = [
            'talent_count' => \App\Models\User::where('user_type', 'student')->count(),
            'active_offers' => \App\Models\Offer::where('user_id', $user->id)->count(),
            'total_sponsorships' => \App\Models\Sponsorship::where('sponsor_id', $user->id)->count(),
            'active_sponsorships_count' => \App\Models\Sponsorship::where('sponsor_id', $user->id)->where('status', 'accepted')->count(),
            'pending_sponsorships_count' => \App\Models\Sponsorship::where('sponsor_id', $user->id)->where('status', 'pending')->count(),
        ];

        if ($user->user_type === 'company') {
            $offerIds = \App\Models\Offer::where('user_id', $user->id)->pluck('id');
            $stats['application_count'] = \App\Models\InternshipSwipe::whereIn('offer_id', $offerIds)
                ->where('direction', 'right')
                ->count();
        }

        return response()->json($stats);
    }
}

