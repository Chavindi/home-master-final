<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Models\LaborerProfile;
use App\Services\OTPService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class RegisterController extends Controller
{
    public function showRegistrationForm()
    {
        return Inertia::render('auth/register');
    }

    public function register(Request $request)
    {
        // Base validation rules for all users
        $rules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'phone' => 'required|string|max:20|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|in:customer,laborer',
            'address' => 'required|string|max:500',
        ];

        // Add laborer-specific validation rules only if role is laborer
        if ($request->role === 'laborer') {
            $rules = array_merge($rules, [
                'skills' => 'required|array|min:1',
                'experience_years' => 'required|integer|min:0|max:50',
                'hourly_rate' => 'required|numeric|min:0',
                'experience_description' => 'nullable|string|max:1000',
                'id_document_type' => 'required|in:passport,national_id,drivers_license',
                'id_document_number' => 'required|string|max:100',
                'date_of_birth' => 'required|date|before:today',
                'gender' => 'required|in:male,female,other',
            ]);
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        // Get the role
        $role = Role::where('name', $request->role)->first();

        // Create user with verification tokens
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'address' => $request->address,
            'password' => Hash::make($request->password),
            'role_id' => $role->id,
            'status' => $request->role === 'laborer' ? 'pending' : 'active',
            'email_verification_token' => \Str::random(64),
            'email_verification_expires_at' => now()->addHours(24),
            'phone_verification_token' => \Str::random(64),
            'phone_verification_expires_at' => now()->addHours(24),
        ]);

        // Create laborer profile if needed
        if ($request->role === 'laborer') {
            LaborerProfile::create([
                'user_id' => $user->id,
                'skills' => $request->skills,
                'experience_years' => $request->experience_years,
                'experience_description' => $request->experience_description,
                'hourly_rate' => $request->hourly_rate,
                'id_document_type' => $request->id_document_type,
                'id_document' => $request->id_document_number,
                'date_of_birth' => $request->date_of_birth,
                'gender' => $request->gender,
                'available_for_work' => true,
                'id_verified' => false, // Will be verified by admin
            ]);
        }

        // Send verification OTP codes
        $otpService = app(OTPService::class);
        $otpService->sendEmailOTP($user);
        $otpService->sendPhoneOTP($user);

        // Store verification info in session
        $request->session()->put([
            'verification_user_id' => $user->id,
            'verification_email' => $user->email,
            'verification_phone' => $user->phone,
            'email_verified' => false,
            'phone_verified' => false,
        ]);

        return redirect()->route('verification.notice')->with([
            'status' => 'Registration successful! Please verify your email and phone number.',
        ]);
    }

    public function showVerificationNotice(Request $request)
    {
        \Log::info("Showing verification notice page");
        
        // Get user info from session or authenticated user
        $user_id = $request->session()->get('verification_user_id');
        $email = $request->session()->get('verification_email');
        $phone = $request->session()->get('verification_phone');
        $email_verified = $request->session()->get('email_verified', false);
        $phone_verified = $request->session()->get('phone_verified', false);
        
        \Log::info("Session data - User ID: {$user_id}, Email: {$email}, Email Verified: " . ($email_verified ? 'true' : 'false') . ", Phone Verified: " . ($phone_verified ? 'true' : 'false'));
        
        // If no session data, try to get from authenticated user
        if (!$user_id && Auth::check()) {
            $user = Auth::user();
            $user_id = $user->id;
            $email = $user->email;
            $phone = $user->phone;
            $email_verified = $user->email_verified_at !== null;
            $phone_verified = $user->phone_verified;
            \Log::info("Using authenticated user data - User ID: {$user_id}, Email: {$email}");
        }
        
        // If still no user, redirect to login
        if (!$user_id) {
            \Log::warning("No user found in session or authenticated, redirecting to login");
            return redirect()->route('login')->withErrors([
                'verification' => 'Please log in to continue with verification.'
            ]);
        }

        $user = User::find($user_id);
        if (!$user) {
            \Log::error("User not found in database for ID: {$user_id}");
            $request->session()->forget(['verification_user_id', 'verification_email', 'verification_phone', 'email_verified', 'phone_verified']);
            return redirect()->route('login')->withErrors([
                'verification' => 'User account not found. Please register again.'
            ]);
        }

        \Log::info("User found - Email: {$user->email}, Email Verified: " . ($user->email_verified_at ? 'true' : 'false') . ", Phone Verified: " . ($user->phone_verified ? 'true' : 'false'));
        \Log::info("Raw email_verified_at value: " . ($user->email_verified_at ? $user->email_verified_at->toDateTimeString() : 'NULL'));

        // Update session with current verification status
        $request->session()->put([
            'verification_user_id' => $user->id,
            'verification_email' => $user->email,
            'verification_phone' => $user->phone,
            'email_verified' => $user->email_verified_at !== null,
            'phone_verified' => $user->phone_verified,
        ]);

        \Log::info("Session updated - email_verified: " . ($user->email_verified_at !== null ? 'true' : 'false'));

        return Inertia::render('auth/verification-notice', [
            'user_id' => $user->id,
            'email' => $user->email,
            'phone' => $user->phone,
            'email_verified' => $user->email_verified_at !== null,
            'phone_verified' => $user->phone_verified,
            'is_authenticated' => Auth::check(),
            'verification_complete' => $user->isVerified(),
        ]);
    }

    public function verifyEmail($token)
    {
        \Log::info("Email verification attempt with token: " . $token);
        
        $user = User::where('email_verification_token', $token)
                   ->where('email_verification_expires_at', '>', now())
                   ->first();

        if (!$user) {
            \Log::warning("Email verification failed - invalid or expired token: " . $token);
            return redirect()->route('verification.notice')->withErrors([
                'email' => 'Invalid or expired email verification link. Please request a new one.'
            ]);
        }

        \Log::info("Email verification successful for user: " . $user->email);

        // Mark email as verified using direct database update
        \DB::table('users')->where('id', $user->id)->update([
            'email_verified_at' => now(),
            'email_verification_token' => null,
            'email_verification_expires_at' => null,
        ]);

        \Log::info("After direct DB update - user ID: " . $user->id);

        // Refresh user data
        $user->refresh();

        \Log::info("After refresh - email_verified_at: " . ($user->email_verified_at ? $user->email_verified_at : 'NULL'));

        // Update session
        request()->session()->put([
            'verification_user_id' => $user->id,
            'verification_email' => $user->email,
            'verification_phone' => $user->phone,
            'email_verified' => true,
            'phone_verified' => $user->phone_verified,
        ]);

        \Log::info("User verification status - Email: " . ($user->email_verified_at ? 'verified' : 'not verified') . ", Phone: " . ($user->phone_verified ? 'verified' : 'not verified'));

        // Check if both verifications are complete
        if ($user->phone_verified) {
            \Log::info("Both verifications complete, logging in user");
            // Auto-login the user if not already logged in
            if (!Auth::check()) {
                Auth::login($user);
            }
            
            // Clear verification session
            request()->session()->forget(['verification_user_id', 'verification_email', 'verification_phone', 'email_verified', 'phone_verified']);
            
            return redirect()->route('dashboard')->with('status', 'Account verified successfully! Welcome to Home Master.');
        }

        \Log::info("Email verified but phone not verified, redirecting to verification notice");
        // Return to verification notice to complete phone verification
        return redirect()->route('verification.notice')->with([
            'status' => 'Email verified successfully! Now verify your phone number.',
        ]);
    }

    public function verifyPhone($token)
    {
        $user = User::where('phone_verification_token', $token)
                   ->where('phone_verification_expires_at', '>', now())
                   ->first();

        if (!$user) {
            return redirect()->route('verification.notice')->withErrors([
                'phone' => 'Invalid or expired phone verification link. Please request a new one.'
            ]);
        }

        // Mark phone as verified
        $user->update([
            'phone_verified' => true,
            'phone_verification_token' => null,
            'phone_verification_expires_at' => null,
        ]);

        // Update session
        request()->session()->put([
            'verification_user_id' => $user->id,
            'verification_email' => $user->email,
            'verification_phone' => $user->phone,
            'email_verified' => $user->email_verified_at !== null,
            'phone_verified' => true,
        ]);

        // Check if both verifications are complete
        if ($user->email_verified_at) {
            // Auto-login the user if not already logged in
            if (!Auth::check()) {
            Auth::login($user);
            }
            
            // Clear verification session
            request()->session()->forget(['verification_user_id', 'verification_email', 'verification_phone', 'email_verified', 'phone_verified']);
            
            return redirect()->route('dashboard')->with('status', 'Account verified successfully! Welcome to Home Master.');
        }

        // Return to verification notice to complete email verification
        return redirect()->route('verification.notice')->with([
            'status' => 'Phone verified successfully! Now verify your email address.',
        ]);
    }

    public function resendVerificationEmail(Request $request)
    {
        \Log::info("=== RESEND EMAIL BACKEND DEBUG ===");
        \Log::info("Request method: " . $request->method());
        \Log::info("Request URL: " . $request->url());
        \Log::info("Request headers: " . json_encode($request->headers->all()));
        \Log::info("Request all data: " . json_encode($request->all()));
        \Log::info("Request input: " . json_encode($request->input()));
        \Log::info("Request has email: " . ($request->has('email') ? 'YES' : 'NO'));
        \Log::info("Email value: " . $request->input('email', 'NOT_FOUND'));
        
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            \Log::warning("Validation failed for resend email", $validator->errors()->toArray());
            return back()->withErrors($validator);
        }

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            \Log::warning("User not found for email: " . $request->email);
            return back()->withErrors(['email' => 'User not found with this email address.']);
        }

        \Log::info("Found user for resend email: " . $user->email);

        // Check if email is already verified
        if ($user->email_verified_at) {
            \Log::info("Email already verified for user: " . $user->email);
            return back()->withErrors(['email' => 'Email is already verified.']);
        }

        // Generate new verification token
        $user->update([
            'email_verification_token' => \Str::random(64),
            'email_verification_expires_at' => now()->addHours(24),
        ]);

        \Log::info("Generated new verification token for user: " . $user->email);

        // Send new verification email
        $this->sendVerificationEmail($user);

        return back()->with('status', 'Email verification link sent successfully! Check your inbox.');
    }

    public function resendVerificationSMS(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator);
        }

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            return back()->withErrors(['email' => 'User not found with this email address.']);
        }

        // Check if phone is already verified
        if ($user->phone_verified) {
            return back()->withErrors(['phone' => 'Phone is already verified.']);
        }

        // Generate new verification token
        $user->update([
            'phone_verification_token' => \Str::random(64),
            'phone_verification_expires_at' => now()->addHours(24),
        ]);

        // Send new verification SMS
        $this->sendVerificationSMS($user);

        return back()->with('status', 'Phone verification link sent successfully! Check your SMS.');
    }

    private function sendVerificationEmail($user)
    {
        try {
            $verificationUrl = route('verification.email', $user->email_verification_token);
            
            Mail::send('emails.verify-email', [
                'user' => $user,
                'verificationUrl' => $verificationUrl
            ], function($message) use ($user) {
                $message->to($user->email)
                        ->subject('Verify Your Email - Home Master')
                        ->from('noreply@homemaster.com', 'Home Master');
            });
            
            \Log::info("Email verification sent to {$user->email}");
            
        } catch (\Exception $e) {
            \Log::error("Failed to send email verification to {$user->email}: " . $e->getMessage());
        }
        
        // Always log the verification URL for development
        \Log::info("DEVELOPMENT: Email verification URL for {$user->email}: " . route('verification.email', $user->email_verification_token));
    }

    private function sendVerificationSMS($user)
    {
        try {
            $verificationUrl = route('verification.phone', $user->phone_verification_token);
            
            // Use Notify.lk SMS service
            $smsService = app(\App\Services\SMSService::class);
            $result = $smsService->sendVerificationSMS($user->phone, $verificationUrl);
            
            if (!$result['success']) {
                \Log::error("SMS verification failed for {$user->phone}: " . $result['error']);
            }
            
        } catch (\Exception $e) {
            \Log::error("Failed to send SMS verification to {$user->phone}: " . $e->getMessage());
        }
        
        // Always log the verification URL for development
        \Log::info("DEVELOPMENT: Phone verification URL for {$user->phone}: " . route('verification.phone', $user->phone_verification_token));
    }

    /**
     * Send email OTP
     */
    public function sendEmailOTP(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator);
        }

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            return back()->withErrors(['email' => 'User not found with this email address.']);
        }

        // Check if email is already verified
        if ($user->email_verified_at) {
            return back()->withErrors(['email' => 'Email is already verified.']);
        }

        $otpService = app(OTPService::class);
        $result = $otpService->sendEmailOTP($user);

        if ($result['success']) {
            return back()->with('status', $result['message']);
        } else {
            return back()->withErrors(['email' => $result['error']]);
        }
    }

    /**
     * Send phone OTP
     */
    public function sendPhoneOTP(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator);
        }

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            return back()->withErrors(['email' => 'User not found with this email address.']);
        }

        // Check if phone is already verified
        if ($user->phone_verified) {
            return back()->withErrors(['phone' => 'Phone is already verified.']);
        }

        $otpService = app(OTPService::class);
        $result = $otpService->sendPhoneOTP($user);

        if ($result['success']) {
            return back()->with('status', $result['message']);
        } else {
            return back()->withErrors(['phone' => $result['error']]);
        }
    }

    /**
     * Verify email OTP
     */
    public function verifyEmailOTP(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
            'otp' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator);
        }

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            return back()->withErrors(['email' => 'User not found with this email address.']);
        }

        $otpService = app(OTPService::class);
        $result = $otpService->verifyEmailOTP($user, $request->otp);

        if ($result['success']) {
            // Update session
            request()->session()->put([
                'verification_user_id' => $user->id,
                'verification_email' => $user->email,
                'verification_phone' => $user->phone,
                'email_verified' => true,
                'phone_verified' => $user->phone_verified,
            ]);

            // Check if both verifications are complete
            if ($user->phone_verified) {
                // Auto-login the user if not already logged in
                if (!Auth::check()) {
                    Auth::login($user);
                }
                
                // Clear verification session
                request()->session()->forget(['verification_user_id', 'verification_email', 'verification_phone', 'email_verified', 'phone_verified']);
                
                return redirect()->route('dashboard')->with('status', 'Account verified successfully! Welcome to Home Master.');
            }

            return redirect()->route('verification.notice')->with([
                'status' => 'Email verified successfully! Now verify your phone number.',
            ]);
        } else {
            return back()->withErrors(['otp' => $result['error']]);
        }
    }

    /**
     * Verify phone OTP
     */
    public function verifyPhoneOTP(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
            'otp' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator);
        }

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            return back()->withErrors(['email' => 'User not found with this email address.']);
        }

        $otpService = app(OTPService::class);
        $result = $otpService->verifyPhoneOTP($user, $request->otp);

        if ($result['success']) {
            // Update session
            request()->session()->put([
                'verification_user_id' => $user->id,
                'verification_email' => $user->email,
                'verification_phone' => $user->phone,
                'email_verified' => $user->email_verified_at !== null,
                'phone_verified' => true,
            ]);

            // Check if both verifications are complete
            if ($user->email_verified_at) {
                // Auto-login the user if not already logged in
                if (!Auth::check()) {
                    Auth::login($user);
                }
                
                // Clear verification session
                request()->session()->forget(['verification_user_id', 'verification_email', 'verification_phone', 'email_verified', 'phone_verified']);
                
                return redirect()->route('dashboard')->with('status', 'Account verified successfully! Welcome to Home Master.');
            }

            return redirect()->route('verification.notice')->with([
                'status' => 'Phone verified successfully! Now verify your email address.',
            ]);
        } else {
            return back()->withErrors(['otp' => $result['error']]);
        }
    }
}



