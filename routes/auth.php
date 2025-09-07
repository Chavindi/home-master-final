<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use Illuminate\Support\Facades\Route;

// Guest-only routes with rate limiting
Route::middleware(['guest', 'rate.limit:10,1'])->group(function () {
    Route::get('register', [App\Http\Controllers\Auth\RegisterController::class, 'showRegistrationForm'])
        ->name('register');

    Route::post('register', [App\Http\Controllers\Auth\RegisterController::class, 'register'])
        ->name('register.post');

    Route::get('login', [AuthenticatedSessionController::class, 'create'])
        ->name('login');

    Route::post('login', [AuthenticatedSessionController::class, 'store']);

    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])
        ->name('password.request');

    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
        ->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])
        ->name('password.reset');

    Route::post('reset-password', [NewPasswordController::class, 'store'])
        ->name('password.store');
});

// Verification routes - accessible to both guests and authenticated users with rate limiting
Route::middleware(['rate.limit:5,1'])->group(function () {
    Route::get('verification-notice', [App\Http\Controllers\Auth\RegisterController::class, 'showVerificationNotice'])
        ->name('verification.notice');

    Route::get('verify-email/{token}', [App\Http\Controllers\Auth\RegisterController::class, 'verifyEmail'])
        ->name('verification.email');

    Route::get('verify-phone/{token}', [App\Http\Controllers\Auth\RegisterController::class, 'verifyPhone'])
        ->name('verification.phone');

    Route::post('resend-email-verification', [App\Http\Controllers\Auth\RegisterController::class, 'resendVerificationEmail'])
        ->name('verification.resend.email');

    Route::post('resend-phone-verification', [App\Http\Controllers\Auth\RegisterController::class, 'resendVerificationSMS'])
        ->name('verification.resend.phone');

    // OTP verification routes
    Route::post('send-email-otp', [App\Http\Controllers\Auth\RegisterController::class, 'sendEmailOTP'])
        ->name('verification.send.email.otp');

    Route::post('send-phone-otp', [App\Http\Controllers\Auth\RegisterController::class, 'sendPhoneOTP'])
        ->name('verification.send.phone.otp');

    Route::post('verify-email-otp', [App\Http\Controllers\Auth\RegisterController::class, 'verifyEmailOTP'])
        ->name('verification.verify.email.otp');

    Route::post('verify-phone-otp', [App\Http\Controllers\Auth\RegisterController::class, 'verifyPhoneOTP'])
        ->name('verification.verify.phone.otp');
});

// Protected auth routes - Require authentication and active account
Route::middleware(['auth', 'require.active.account', 'rate.limit:20,1'])->group(function () {
    Route::get('confirm-password', [ConfirmablePasswordController::class, 'show'])
        ->name('password.confirm');

    Route::post('confirm-password', [ConfirmablePasswordController::class, 'store']);

    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
});
