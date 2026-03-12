<?php

namespace Database\Seeders;

use App\Models\University;
use Illuminate\Database\Seeder;

class UniversitySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $universities = [
            ['name' => 'University of Engineering', 'location' => 'Tech City', 'domain' => 'tech.edu'],
            ['name' => 'Art Institute', 'location' => 'Creative Hub', 'domain' => 'art.edu'],
            ['name' => 'School of Management', 'location' => 'Business District', 'domain' => 'biz.edu'],
            ['name' => 'Campus of Science', 'location' => 'Lab Town', 'domain' => 'science.edu'],
        ];

        foreach ($universities as $university) {
            University::updateOrCreate(['name' => $university['name']], $university);
        }
    }
}
