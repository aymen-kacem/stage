<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\GamificationService;
use App\Repositories\GamificationRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Exception;

class GamificationController extends Controller
{
    protected GamificationService $gamificationService;
    protected GamificationRepository $gamificationRepository;

    public function __construct(GamificationService $gamificationService, GamificationRepository $gamificationRepository)
    {
        $this->gamificationService = $gamificationService;
        $this->gamificationRepository = $gamificationRepository;
    }

    /**
     * Get the global leaderboard.
     */
    public function getLeaderboard(Request $request)
    {
        $limit = (int)$request->get('limit', 10);
        $students = $this->gamificationRepository->getStudentLeaderboard($limit);
        $clubs = $this->gamificationRepository->getClubLeaderboard($limit);

        return response()->json([
            'students' => $students,
            'clubs' => $clubs
        ]);
    }

    /**
     * Get badges for the authenticated user/club.
     */
    public function getMyBadges()
    {
        $user = Auth::user();
        $badges = $this->gamificationRepository->getBadgesFor($user);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'xp' => $user->xp,
                'level' => $user->student_level,
            ],
            'badges' => $badges,
        ]);
    }

    /**
     * Award XP / Simple trigger (in a real app this would be in observers/listeners).
     */
    public function addXp(Request $request)
    {
        $validated = $request->validate([
            'amount' => 'required|integer|min:1',
            'reason' => 'required|string|max:255'
        ]);

        try {
            $user = $this->gamificationService->awardXp(Auth::user(), $validated['amount'], $validated['reason']);
            
            return response()->json([
                'xp' => $user->xp,
                'level' => $user->student_level,
                'message' => "Gained {$validated['amount']} XP for {$validated['reason']}."
            ]);
        } catch (Exception $e) {
            return response()->json(['message' => 'Failed to add XP.', 'error' => $e->getMessage()], 500);
        }
    }
}

