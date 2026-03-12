<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            UniversitySeeder::class,
            ClubSeeder::class,
            BadgeSeeder::class,
        ]);

        User::firstOrCreate(
            ['email' => 'admin@student.app'],
            [
                'name' => 'System Admin',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
                'user_type' => 'super_admin',
            ]
        );

        User::firstOrCreate(
            ['email' => 'student@example.com'],
            [
                'name' => 'Demo Student',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
                'user_type' => 'student',
                'xp' => 150,
            ]
        );
    }
}
