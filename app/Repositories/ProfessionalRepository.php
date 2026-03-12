<?php

namespace App\Repositories;

use App\Models\Offer;
use App\Models\InternshipSwipe;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ProfessionalRepository
{
    /**
     * Get internship offers matched to student skills.
     * 
     * @param User $student
     * @param int $limit
     * @return \Illuminate\Support\Collection
     */
    public function getMatchedInternships(User $student, int $limit = 20)
    {
        $swipedOfferIds = InternshipSwipe::where('student_id', $student->id)->pluck('offer_id');

        $studentSkills = $student->skills ?? [];

        // Logic for matching:
        // We'll fetch internship offers that the student hasn't swiped on yet.
        // In a real app, this would be a more complex SQL query or a vector search.
        $offers = Offer::where('type', 'internship')
            ->whereNotIn('id', $swipedOfferIds)
            ->where('valid_until', '>', now())
            ->get();

        return $offers->map(function ($offer) use ($studentSkills) {
            // For now, we assume 'requirements' is a field or cast on the Offer model. 
            // If not, we'll need to add it or use decription parsing (not ideal).
            // Let's assume Offer has a json 'skills_required' field.
            $requiredSkills = $offer->skills_required ?? [];
            if (empty($studentSkills) || empty($requiredSkills)) {
                $score = 0;
            } else {
                $intersect = array_intersect(
                    array_map('strtolower', $studentSkills),
                    array_map('strtolower', $requiredSkills)
                );
                $score = count($intersect);
            }
            $offer->match_score = $score;
            return $offer;
        })->sortByDesc('match_score')->values()->take($limit);
    }

    /**
     * Get talent pool for a company (matched by skills).
     * 
     * @param array $requiredSkills
     * @return \Illuminate\Support\Collection
     */
    public function getTalentPool(array $requiredSkills, ?string $search = null, ?string $skillFilter = null)
    {
        $query = User::where('user_type', 'student');

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('bio', 'like', "%{$search}%");
            });
        }

        return $query->get()
            ->filter(function ($student) use ($skillFilter) {
                if (!$skillFilter) return true;
                
                $studentSkills = $student->skills ?? [];
                foreach ($studentSkills as $s) {
                    if (stripos($s, $skillFilter) !== false) {
                        return true;
                    }
                }
                return false;
            })
            ->map(function ($student) use ($requiredSkills) {
                $studentSkills = $student->skills ?? [];
                if (empty($requiredSkills)) {
                    $student->match_score = 0;
                } else {
                    $intersect = array_intersect(
                        array_map('strtolower', $studentSkills),
                        array_map('strtolower', $requiredSkills)
                    );
                    $student->match_score = count($intersect);
                }
                return $student;
            })
            ->sortByDesc('match_score')
            ->values();
    }
}
