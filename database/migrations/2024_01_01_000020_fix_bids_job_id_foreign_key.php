<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bids', function (Blueprint $table) {
            // Drop the existing foreign key constraint if it exists
            $table->dropForeign(['job_id']);
            
            // Recreate the foreign key constraint to point to marketplace_jobs
            $table->foreign('job_id')->references('id')->on('marketplace_jobs')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('bids', function (Blueprint $table) {
            // Drop the marketplace_jobs foreign key
            $table->dropForeign(['job_id']);
            
            // Recreate the original foreign key (if needed for rollback)
            $table->foreign('job_id')->references('id')->on('jobs')->onDelete('cascade');
        });
    }
};
