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
            // Add OTP fields for email verification
            $table->string('email_otp', 6)->nullable()->after('email_verification_expires_at');
            $table->timestamp('email_otp_expires_at')->nullable()->after('email_otp');
            $table->integer('email_otp_attempts')->default(0)->after('email_otp_expires_at');
            
            // Add OTP fields for phone verification
            $table->string('phone_otp', 6)->nullable()->after('phone_verification_expires_at');
            $table->timestamp('phone_otp_expires_at')->nullable()->after('phone_otp');
            $table->integer('phone_otp_attempts')->default(0)->after('phone_otp_expires_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'email_otp',
                'email_otp_expires_at',
                'email_otp_attempts',
                'phone_otp',
                'phone_otp_expires_at',
                'phone_otp_attempts'
            ]);
        });
    }
};