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
        Schema::table('events', function (Blueprint $table) {
            $table->text('description')->nullable()->after('title');
            $table->string('location')->nullable()->after('start_time');
            $table->string('banner_image')->nullable()->after('max_capacity');
            $table->string('qr_code')->nullable()->after('banner_image'); // Polymorphic context
        });

        Schema::table('event_attendees', function (Blueprint $table) {
            if (!Schema::hasColumn('event_attendees', 'qr_code')) {
                $table->string('qr_code')->nullable()->after('user_id');
            }
            if (!Schema::hasColumn('event_attendees', 'checked_in_at')) {
                $table->timestamp('checked_in_at')->nullable()->after('qr_code');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['description', 'location', 'banner_image', 'qr_code']);
        });

        Schema::table('event_attendees', function (Blueprint $table) {
            $table->dropColumn(['qr_code', 'checked_in_at']);
        });
    }
};
