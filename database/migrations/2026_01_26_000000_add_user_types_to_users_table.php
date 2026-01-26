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
        Schema::table('users', function (Blueprint $table) {
            $table->enum('user_type', ['student', 'sponsor'])->default('student')->after('email');
            
            // Student specific
            $table->enum('student_level', ['university', 'high_school', 'lower'])->nullable()->after('user_type');
            
            // Sponsor specific
            $table->string('company_name')->nullable()->after('student_level');
            $table->string('company_logo')->nullable()->after('company_name');
            $table->text('company_description')->nullable()->after('company_logo');
            $table->string('website')->nullable()->after('company_description');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['user_type', 'student_level', 'company_name', 'company_logo', 'company_description', 'website']);
        });
    }
};
