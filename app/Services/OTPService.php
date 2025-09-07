<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class OTPService
{
    const OTP_LENGTH = 6;
    const OTP_EXPIRY_MINUTES = 10;
    const MAX_ATTEMPTS = 3;
    const RESEND_COOLDOWN_MINUTES = 1;

    /**
     * Generate a 6-digit OTP code
     */
    public function generateOTP(): string
    {
        return str_pad(random_int(0, 999999), self::OTP_LENGTH, '0', STR_PAD_LEFT);
    }

    /**
     * Send email OTP to user
     */
    public function sendEmailOTP(User $user): array
    {
        try {
            // Check if user can request a new OTP (cooldown period)
            if ($this->isInCooldownPeriod($user, 'email')) {
                return [
                    'success' => false,
                    'error' => 'Please wait before requesting a new OTP. Try again in a few minutes.',
                    'cooldown_remaining' => $this->getCooldownRemaining($user, 'email')
                ];
            }

            // Generate new OTP
            $otp = $this->generateOTP();
            $expiresAt = now()->addMinutes(self::OTP_EXPIRY_MINUTES);

            // Update user with new OTP
            $user->update([
                'email_otp' => $otp,
                'email_otp_expires_at' => $expiresAt,
                'email_otp_attempts' => 0,
            ]);

            // Send email with OTP
            $this->sendOTPEmail($user, $otp);

            Log::info("Email OTP sent to {$user->email}");
            Log::info("DEVELOPMENT: Email OTP for {$user->email}: {$otp}");

            return [
                'success' => true,
                'message' => 'OTP sent to your email address',
                'expires_at' => $expiresAt->toISOString()
            ];

        } catch (\Exception $e) {
            Log::error("Failed to send email OTP to {$user->email}: " . $e->getMessage());
            return [
                'success' => false,
                'error' => 'Failed to send OTP. Please try again.'
            ];
        }
    }

    /**
     * Send phone OTP to user
     */
    public function sendPhoneOTP(User $user): array
    {
        try {
            // Check if user can request a new OTP (cooldown period)
            if ($this->isInCooldownPeriod($user, 'phone')) {
                return [
                    'success' => false,
                    'error' => 'Please wait before requesting a new OTP. Try again in a few minutes.',
                    'cooldown_remaining' => $this->getCooldownRemaining($user, 'phone')
                ];
            }

            // Generate new OTP
            $otp = $this->generateOTP();
            $expiresAt = now()->addMinutes(self::OTP_EXPIRY_MINUTES);

            // Update user with new OTP
            $user->update([
                'phone_otp' => $otp,
                'phone_otp_expires_at' => $expiresAt,
                'phone_otp_attempts' => 0,
            ]);

            // Send SMS with OTP
            $this->sendOTPSMS($user, $otp);

            Log::info("Phone OTP sent to {$user->phone}");
            Log::info("DEVELOPMENT: Phone OTP for {$user->phone}: {$otp}");

            return [
                'success' => true,
                'message' => 'OTP sent to your phone number',
                'expires_at' => $expiresAt->toISOString()
            ];

        } catch (\Exception $e) {
            Log::error("Failed to send phone OTP to {$user->phone}: " . $e->getMessage());
            return [
                'success' => false,
                'error' => 'Failed to send OTP. Please try again.'
            ];
        }
    }

    /**
     * Verify email OTP
     */
    public function verifyEmailOTP(User $user, string $otp): array
    {
        // Check if OTP exists and is not expired
        if (!$user->email_otp || !$user->email_otp_expires_at) {
            return [
                'success' => false,
                'error' => 'No OTP found. Please request a new one.'
            ];
        }

        if ($user->email_otp_expires_at->isPast()) {
            return [
                'success' => false,
                'error' => 'OTP has expired. Please request a new one.'
            ];
        }

        // Check attempt limit
        if ($user->email_otp_attempts >= self::MAX_ATTEMPTS) {
            return [
                'success' => false,
                'error' => 'Too many failed attempts. Please request a new OTP.'
            ];
        }

        // Verify OTP
        if ($user->email_otp !== $otp) {
            $user->increment('email_otp_attempts');
            
            $remainingAttempts = self::MAX_ATTEMPTS - $user->email_otp_attempts;
            
            return [
                'success' => false,
                'error' => "Invalid OTP. {$remainingAttempts} attempts remaining.",
                'attempts_remaining' => $remainingAttempts
            ];
        }

        // OTP is valid - mark email as verified
        $updateResult = $user->update([
            'email_verified_at' => now(),
            'email_otp' => null,
            'email_otp_expires_at' => null,
            'email_otp_attempts' => 0,
            'email_verification_token' => null,
            'email_verification_expires_at' => null,
        ]);

        Log::info("Email OTP verified successfully for {$user->email}");
        Log::info("Update result: " . ($updateResult ? 'SUCCESS' : 'FAILED'));
        Log::info("Email verified_at value: " . ($user->fresh()->email_verified_at ? $user->fresh()->email_verified_at : 'NULL'));

        return [
            'success' => true,
            'message' => 'Email verified successfully!'
        ];
    }

    /**
     * Verify phone OTP
     */
    public function verifyPhoneOTP(User $user, string $otp): array
    {
        // Check if OTP exists and is not expired
        if (!$user->phone_otp || !$user->phone_otp_expires_at) {
            return [
                'success' => false,
                'error' => 'No OTP found. Please request a new one.'
            ];
        }

        if ($user->phone_otp_expires_at->isPast()) {
            return [
                'success' => false,
                'error' => 'OTP has expired. Please request a new one.'
            ];
        }

        // Check attempt limit
        if ($user->phone_otp_attempts >= self::MAX_ATTEMPTS) {
            return [
                'success' => false,
                'error' => 'Too many failed attempts. Please request a new OTP.'
            ];
        }

        // Verify OTP
        if ($user->phone_otp !== $otp) {
            $user->increment('phone_otp_attempts');
            
            $remainingAttempts = self::MAX_ATTEMPTS - $user->phone_otp_attempts;
            
            return [
                'success' => false,
                'error' => "Invalid OTP. {$remainingAttempts} attempts remaining.",
                'attempts_remaining' => $remainingAttempts
            ];
        }

        // OTP is valid - mark phone as verified
        $user->update([
            'phone_verified' => true,
            'phone_otp' => null,
            'phone_otp_expires_at' => null,
            'phone_otp_attempts' => 0,
            'phone_verification_token' => null,
            'phone_verification_expires_at' => null,
        ]);

        Log::info("Phone OTP verified successfully for {$user->phone}");

        return [
            'success' => true,
            'message' => 'Phone verified successfully!'
        ];
    }

    /**
     * Check if user is in cooldown period for requesting new OTP
     */
    private function isInCooldownPeriod(User $user, string $type): bool
    {
        $otpExpiresAt = $type === 'email' ? $user->email_otp_expires_at : $user->phone_otp_expires_at;
        
        if (!$otpExpiresAt) {
            return false;
        }

        // If OTP is still valid, user is in cooldown
        return $otpExpiresAt->isFuture();
    }

    /**
     * Get remaining cooldown time in seconds
     */
    private function getCooldownRemaining(User $user, string $type): int
    {
        $otpExpiresAt = $type === 'email' ? $user->email_otp_expires_at : $user->phone_otp_expires_at;
        
        if (!$otpExpiresAt || $otpExpiresAt->isPast()) {
            return 0;
        }

        return $otpExpiresAt->diffInSeconds(now());
    }

    /**
     * Send OTP via email
     */
    private function sendOTPEmail(User $user, string $otp): void
    {
        try {
            \Mail::send('emails.verify-otp', [
                'user' => $user,
                'otp' => $otp,
                'expires_in' => self::OTP_EXPIRY_MINUTES
            ], function($message) use ($user) {
                $message->to($user->email)
                        ->subject('Your Verification Code - Home Master')
                        ->from('noreply@homemaster.com', 'Home Master');
            });
        } catch (\Exception $e) {
            Log::error("Failed to send OTP email to {$user->email}: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Send OTP via SMS
     */
    private function sendOTPSMS(User $user, string $otp): void
    {
        try {
            $smsService = app(\App\Services\SMSService::class);
            $result = $smsService->sendOTPSMS($user->phone, $otp);
            
            if (!$result['success']) {
                throw new \Exception($result['error'] ?? 'SMS sending failed');
            }
        } catch (\Exception $e) {
            Log::error("Failed to send OTP SMS to {$user->phone}: " . $e->getMessage());
            throw $e;
        }
    }
}
