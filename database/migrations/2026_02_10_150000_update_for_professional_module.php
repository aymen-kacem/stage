<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Add requirements to offers (for matching algorithm)
        Schema::table('offers', function (Blueprint $table) {
            if (!Schema::hasColumn('offers', 'requirements')) {
                $table->json('requirements')->nullable()->after('description'); // e.g., ["React", "PHP", "Laravel"]
            }
        });

        // Add Video CV to users
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'video_cv_path')) {
                $table->string('video_cv_path')->nullable()->after('bio');
            }
            if (!Schema::hasColumn('users', 'skills')) {
                $table->json('skills')->nullable()->after('bio'); // e.g., ["React", "PHP"]
            }
        });

        // Swipe-to-Apply tracking
        Schema::create('internship_swipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('offer_id')->constrained()->onDelete('cascade');
            $table->enum('direction', ['left', 'right']); // left = reject, right = apply
            $table->enum('status', ['pending', 'accepted', 'rejected'])->default('pending');
            $table->unique(['student_id', 'offer_id']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('internship_swipes');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['video_cv_path', 'skills']);
        });
        Schema::table('offers', function (Blueprint $table) {
            $table->dropColumn('requirements');
        });
    }
};
