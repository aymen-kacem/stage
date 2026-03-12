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
        if (!Schema::hasTable('badges')) {
            Schema::create('badges', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('description');
                $table->string('icon'); // Lucide icon name or URL
                $table->enum('type', ['student', 'club']);
                $table->string('requirement_code'); // Code used by logic to award badge
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('badge_assignments')) {
            Schema::create('badge_assignments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('badge_id')->constrained()->onDelete('cascade');
                $table->morphs('recipient'); // Student (User) or Club
                $table->timestamps();
            });
        }

        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'xp')) {
                $table->integer('xp')->default(0);
            }
        });

        Schema::table('clubs', function (Blueprint $table) {
            if (!Schema::hasColumn('clubs', 'xp')) {
                $table->integer('xp')->default(0);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('clubs', function (Blueprint $table) {
            $table->dropColumn('xp');
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('xp');
        });
        Schema::dropIfExists('badge_assignments');
        Schema::dropIfExists('badges');
    }
};
