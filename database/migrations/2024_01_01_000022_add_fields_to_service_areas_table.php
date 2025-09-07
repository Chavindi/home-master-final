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
        Schema::table('service_areas', function (Blueprint $table) {
            // Description column already exists in the original table
            // $table->text('description')->nullable()->after('name');
            // Radius column already exists in the original table
            // $table->decimal('radius', 8, 2)->default(5.0)->after('coordinates');
            // Hourly rate column already exists in the original table
            // $table->decimal('hourly_rate', 8, 2)->nullable()->after('radius');
            // Working hours column already exists in the original table
            // $table->json('working_hours')->nullable()->after('hourly_rate');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('service_areas', function (Blueprint $table) {
            $table->dropColumn(['description', 'radius', 'hourly_rate', 'working_hours']);
        });
    }
};
