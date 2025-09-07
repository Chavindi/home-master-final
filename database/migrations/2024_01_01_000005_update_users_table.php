<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('role_id')->after('id')->constrained('roles');
            $table->string('phone')->nullable()->after('email');
            $table->string('address')->nullable()->after('phone');
            $table->string('profile_photo')->nullable()->after('address');
            $table->boolean('phone_verified')->default(false)->after('email_verified_at');
            $table->string('phone_verification_code')->nullable()->after('phone_verified');
            $table->timestamp('phone_verification_expires_at')->nullable()->after('phone_verification_code');
            $table->enum('status', ['active', 'inactive', 'pending', 'suspended'])->default('pending')->after('phone_verification_expires_at');
            $table->json('settings')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);
            $table->dropColumn([
                'role_id', 'phone', 'address', 'profile_photo', 
                'phone_verified', 'phone_verification_code', 
                'phone_verification_expires_at', 'status', 'settings'
            ]);
        });
    }
};



