<?php

namespace App\Services;

use App\Models\Badge;
use App\Models\BadgeAssignment;
use App\Models\User;
use App\Models\Club;
use Exception;
use Illuminate\Support\Facades\DB;

class GamificationService
{
    /**
     * Award XP to a recipient (User or Club) and trigger badge checks.
     * 
     * @param mixed $recipient
     * @param int $amount
     * @param string $reason
     * @return mixed
     */
    public function awardXp($recipient, int $amount, string $reason)
    {
        return DB::transaction(function () use ($recipient, $amount, $reason) {
            $recipient->xp += $amount;
            
            // Handle student level logic if recipient is a User and has a student_level
            if ($recipient instanceof User && $recipient->user_type === 'student') {
                $this->updateStudentLevel($recipient);
            }

            $recipient->save();

            // Track XP transaction (potential table: xp_transactions)
            // DB::table('xp_transactions')->insert([
            //     'recipient_id' => $recipient->id,
            //     'recipient_type' => get_class($recipient),
            //     'amount' => $amount,
            //     'reason' => $reason,
            //     'created_at' => now(),
            // ]);

            // Check for potential badge awards
            $this->checkAndAwardBadges($recipient);

            return $recipient;
        });
    }

    /**
     * Internal method to check and award badges based on triggers.
     * 
     * @param mixed $recipient
     */
    protected function checkAndAwardBadges($recipient)
    {
        $potentialBadges = Badge::all();

        foreach ($potentialBadges as $badge) {
            // Logic for checking requirements based on requirement_code
            $isEligible = $this->evaluateBadgeEligibility($recipient, $badge);

            if ($isEligible) {
                // Check if already awarded
                $alreadyAwarded = BadgeAssignment::where('badge_id', $badge->id)
                    ->where('recipient_id', $recipient->id)
                    ->where('recipient_type', get_class($recipient))
                    ->exists();

                if (!$alreadyAwarded) {
                    BadgeAssignment::create([
                        'badge_id' => $badge->id,
                        'recipient_id' => $recipient->id,
                        'recipient_type' => get_class($recipient),
                    ]);
                    
                    // Logic for real-time notification (e.g. Broadcast badge earned)
                }
            }
        }
    }

    /**
     * Evaluates if a recipient meets the criteria for a specific badge.
     * 
     * @param mixed $recipient
     * @param Badge $badge
     * @return bool
     */
    protected function evaluateBadgeEligibility($recipient, Badge $badge): bool
    {
        switch ($badge->requirement_code) {
            case 'student_xp_100':
                return ($recipient instanceof User && $recipient->user_type === 'student' && $recipient->xp >= 100);
            case 'student_xp_500':
                return ($recipient instanceof User && $recipient->user_type === 'student' && $recipient->xp >= 500);
            case 'club_xp_1000':
                return ($recipient instanceof Club && $recipient->xp >= 1000);
            // More criteria like: 'event_host_5', 'internship_hired', etc.
            default:
                return false;
        }
    }

    /**
     * Updates student level based on XP milestones.
     * 
     * @param User $student
     */
    protected function updateStudentLevel(User $student)
    {
        // Simple level logic: 0-100: Novice, 101-500: Intermediate, 501+: Advanced
        if ($student->xp > 500) {
            $student->student_level = 'Advanced';
        } elseif ($student->xp > 100) {
            $student->student_level = 'Intermediate';
        } else {
            $student->student_level = 'Novice';
        }
    }
}
