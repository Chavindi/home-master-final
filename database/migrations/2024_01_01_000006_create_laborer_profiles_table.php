<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('laborer_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->text('skills'); // JSON array of skills
            $table->integer('experience_years')->default(0);
            $table->text('experience_description')->nullable();
            $table->string('id_document')->nullable(); // Path to uploaded ID document
            $table->string('id_document_type')->nullable(); // passport, national_id, driving_license
            $table->boolean('id_verified')->default(false);
            $table->decimal('hourly_rate', 8, 2)->nullable();
            $table->text('bio')->nullable();
            $table->json('languages')->nullable(); // Array of languages spoken
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->date('date_of_birth')->nullable();
            $table->boolean('available_for_work')->default(true);
            $table->json('working_hours')->nullable(); // JSON object with working hours
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laborer_profiles');
    }
};



