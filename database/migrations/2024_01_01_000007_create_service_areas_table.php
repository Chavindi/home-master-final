<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_areas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name'); // Area name like "Downtown", "North District"
            $table->text('description')->nullable(); // Area description
            $table->text('coordinates'); // JSON array of polygon coordinates
            $table->decimal('radius', 8, 2)->default(5.0); // Service radius in km
            $table->decimal('hourly_rate', 8, 2)->nullable(); // Hourly rate for this area
            $table->json('working_hours')->nullable(); // Working hours for this area
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_areas');
    }
};



