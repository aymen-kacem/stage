<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Badge;

class BadgeSeeder extends Seeder
{
    public function run(): void
    {
        Badge::firstOrCreate(
            ['requirement_code' => 'xp_100'],
            [
                'name' => 'Rising Star',
                'description' => 'Reached 100 XP points.',
                'icon' => 'Star',
                'type' => 'student',
            ]
        );

        Badge::firstOrCreate(
            ['requirement_code' => 'event_host'],
            [
                'name' => 'Event Guru',
                'description' => 'Hosted your first club event.',
                'icon' => 'Calendar',
                'type' => 'club',
            ]
        );

        Badge::firstOrCreate(
            ['requirement_code' => 'first_pitch'],
            [
                'name' => 'Fundraiser',
                'description' => 'Sent your first sponsorship pitch.',
                'icon' => 'DollarSign',
                'type' => 'club',
            ]
        );
    }
}
