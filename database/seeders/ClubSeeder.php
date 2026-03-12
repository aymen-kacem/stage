<?php

namespace Database\Seeders;

use App\Models\Club;
use App\Models\University;
use Illuminate\Database\Seeder;

class ClubSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $universities = University::all();
        if ($universities->isEmpty()) {
            return;
        }

        $clubs = [
            ['name' => 'Robotics Club', 'category' => 'Engineering', 'description' => 'Build robots and compete in international competitions.', 'xp' => 500],
            ['name' => 'Drama Society', 'category' => 'Art', 'description' => 'Experience the magic of theater and performing arts.', 'xp' => 350],
            ['name' => 'Entrepreneurship Club', 'category' => 'Business', 'description' => 'Incubate your startup ideas and network with experts.', 'xp' => 420],
            ['name' => 'Physics Circle', 'category' => 'Science', 'description' => 'Explore the mysteries of the universe and quantum mechanics.', 'xp' => 210],
            ['name' => 'Tennis Club', 'category' => 'Sports', 'description' => 'Improve your serve and join the inter-university tournaments.', 'xp' => 280],
        ];

        foreach ($clubs as $clubData) {
            Club::updateOrCreate(['name' => $clubData['name']], array_merge($clubData, [
                'university_id' => $universities->random()->id,
                'xp' => $clubData['xp'],
            ]));
        }
    }
}
