<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->string('education_level')->nullable()->after('subject');
        });

        Schema::table('announcements', function (Blueprint $table) {
            $table->string('location')->nullable()->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('education_level');
        });

        Schema::table('announcements', function (Blueprint $table) {
            $table->dropColumn('location');
        });
    }
};
