<?php

namespace App\Services;

use App\Models\Offer;
use App\Models\InternshipSwipe;
use App\Models\User;
use App\Repositories\ProfessionalRepository;
use Exception;
use Illuminate\Support\Facades\Storage;

class ProfessionalService
{
    protected ProfessionalRepository $professionalRepository;

    public function __construct(ProfessionalRepository $professionalRepository)
    {
        $this->professionalRepository = $professionalRepository;
    }

    /**
     * Get tailored internship matches for a student.
     * 
     * @param User $student
     * @return \Illuminate\Support\Collection
     */
    public function getMatches(User $student)
    {
        return $this->professionalRepository->getMatchedInternships($student);
    }

    /**
     * Handle moving a student and an internship through the swipe-to-apply process.
     * 
     * @param int $studentId
     * @param int $offerId
     * @param string $direction
     * @return InternshipSwipe
     */
    public function swipe(int $studentId, int $offerId, string $direction): InternshipSwipe
    {
        // 1. Check if already swiped
        $existing = InternshipSwipe::where('student_id', $studentId)
            ->where('offer_id', $offerId)
            ->first();

        if ($existing) {
            throw new Exception('Already swiped on this internship.');
        }

        // 2. Persist swipe
        $swipe = InternshipSwipe::create([
            'student_id' => $studentId,
            'offer_id' => $offerId,
            'direction' => $direction,
            'status' => $direction === 'right' ? 'pending' : 'rejected',
        ]);

        // 3. Logic for "Match" notifications (if bidirectional) or direct response
        if ($direction === 'right') {
            // Potential event triggering: event(new InternshipApplied($swipe));
            // Or notification to company: $offer->user->notify(new NewApplication($swipe));
        }

        return $swipe;
    }

    /**
     * Update student professional profile data.
     * 
     * @param User $student
     * @param array $data
     * @return User
     */
    public function updateStudentProfile(User $student, array $data): User
    {
        if (isset($data['skills'])) {
            $student->skills = is_array($data['skills']) ? $data['skills'] : json_decode($data['skills'], true);
        }

        if (isset($data['video_cv'])) {
            $path = $data['video_cv']->store('video_cvs', 'public');
            $student->video_cv_path = '/storage/' . $path;
        }

        $student->save();

        return $student;
    }

    /**
     * Get talent pool matches for a company/sponsor based on required skills.
     * 
     * @param array $requiredSkills
     * @return \Illuminate\Support\Collection
     */
    public function getTalentPool(array $requiredSkills, ?string $search = null, ?string $skillFilter = null)
    {
        return $this->professionalRepository->getTalentPool($requiredSkills, $search, $skillFilter);
    }
}
