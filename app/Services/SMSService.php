<?php

namespace App\Services;

use GuzzleHttp\Client as HttpClient;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Support\Facades\Log;

class SMSService
{
    protected $http;
    protected $userId;
    protected $apiKey;
    protected $senderId;

    public function __construct()
    {
        $this->http = new HttpClient([
            'base_uri' => 'https://app.notify.lk/api/v1/',
            'timeout' => 10,
            'verify' => config('app.env') === 'production' ? true : false, // Disable SSL verify in development
            'curl' => [
                CURLOPT_SSL_VERIFYPEER => config('app.env') === 'production',
                CURLOPT_SSL_VERIFYHOST => config('app.env') === 'production' ? 2 : 0,
            ],
        ]);
        $this->userId = config('services.notifylk.user_id');
        $this->apiKey = config('services.notifylk.api_key');
        $this->senderId = config('services.notifylk.sender_id');
    }

    public function sendVerificationSMS(string $phoneNumber, string $verificationUrl)
    {
        $message = "Your Home Master verification link: {$verificationUrl}. This link expires in 24 hours.";
        return $this->sendMessage($phoneNumber, $message, 'verification');
    }

    public function sendOTPSMS(string $phoneNumber, string $otp)
    {
        $message = "Your Home Master verification code: {$otp}. This code expires in 10 minutes. Do not share this code with anyone.";
        return $this->sendMessage($phoneNumber, $message, 'otp');
    }

    public function sendBookingConfirmation(string $phoneNumber, array $bookingDetails)
    {
        $message = "Your booking has been confirmed!\n\n" .
                  "Job: {$bookingDetails['job_title']}\n" .
                  "Date: {$bookingDetails['scheduled_date']}\n" .
                  "Amount: \${$bookingDetails['amount']}\n" .
                  "Laborer: {$bookingDetails['laborer_name']}\n" .
                  "Contact: {$bookingDetails['laborer_phone']}";

        return $this->sendMessage($phoneNumber, $message, 'booking_confirmation');
    }

    public function sendBidNotification(string $phoneNumber, array $bidDetails)
    {
        $message = "New bid received!\n\n" .
                  "Job: {$bidDetails['job_title']}\n" .
                  "Bid Amount: \${$bidDetails['amount']}\n" .
                  "Laborer: {$bidDetails['laborer_name']}\n" .
                  "Experience: {$bidDetails['experience']} years\n" .
                  "Login to review and accept.";

        return $this->sendMessage($phoneNumber, $message, 'bid_notification');
    }

    public function sendReminderSMS(string $phoneNumber, array $reminderDetails)
    {
        $message = "Reminder: You have a booking today!\n\n" .
                  "Job: {$reminderDetails['job_title']}\n" .
                  "Time: {$reminderDetails['scheduled_time']}\n" .
                  "Location: {$reminderDetails['location']}\n" .
                  "Please be on time.";

        return $this->sendMessage($phoneNumber, $message, 'reminder');
    }

    public function sendApprovalNotification(string $phoneNumber, string $status)
    {
        $message = $status === 'approved'
            ? "Congratulations! Your laborer account has been approved. You can now start accepting jobs."
            : "Your laborer account application has been reviewed. Please check your email for details.";

        return $this->sendMessage($phoneNumber, $message, 'approval');
    }

    protected function sendMessage(string $phoneNumber, string $message, string $context)
    {
        try {
            $to = $this->normalizeMsisdn($phoneNumber);

            // Check if credentials are configured
            if (empty($this->userId) || empty($this->apiKey)) {
                Log::warning("Notify.lk credentials not configured", [
                    'context' => $context,
                    'phone' => $phoneNumber,
                    'user_id_set' => !empty($this->userId),
                    'api_key_set' => !empty($this->apiKey),
                ]);
                
                return [
                    'success' => false,
                    'error' => 'Notify.lk credentials not configured. Please set NOTIFYLK_USER_ID and NOTIFYLK_API_KEY in your .env file.',
                ];
            }

            $response = $this->http->post('send', [
                'form_params' => [
                    'user_id' => $this->userId,
                    'api_key' => $this->apiKey,
                    'sender_id' => $this->senderId,
                    'to' => $to,
                    'message' => $message,
                ],
            ]);

            $statusCode = $response->getStatusCode();
            $body = (string) $response->getBody();
            $decoded = json_decode($body, true);

            if ($statusCode === 200 && is_array($decoded)) {
                $success = ($decoded['status'] ?? $decoded['data']['status'] ?? null) === 'success';
                if ($success) {
                    Log::info("{$context} SMS sent via Notify.lk to {$to}", [
                        'provider' => 'notifylk',
                        'response' => $decoded,
                    ]);

                    return [
                        'success' => true,
                        'provider' => 'notifylk',
                        'response' => $decoded,
                    ];
                }
            }

            Log::error("Notify.lk SMS send failed", [
                'context' => $context,
                'phone' => $phoneNumber,
                'status' => $statusCode,
                'body' => $body,
            ]);

            return [
                'success' => false,
                'error' => 'Notify.lk send failed',
                'status' => $statusCode,
                'response' => $decoded,
            ];
        } catch (GuzzleException $e) {
            Log::error("Notify.lk SMS exception: " . $e->getMessage(), [
                'context' => $context,
                'phone' => $phoneNumber,
            ]);
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        } catch (\Throwable $e) {
            Log::error("Unexpected error sending SMS via Notify.lk: " . $e->getMessage(), [
                'context' => $context,
                'phone' => $phoneNumber,
            ]);
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    protected function normalizeMsisdn(string $phoneNumber): string
    {
        // Notify.lk expects numbers like 9471XXXXXXX (11 digits, no +)
        $trimmed = trim($phoneNumber);
        
        // Remove + if present
        if (strpos($trimmed, '+') === 0) {
            $trimmed = substr($trimmed, 1);
        }
        
        // If it's a 10-digit Sri Lankan mobile number, add 94 prefix
        if (strlen($trimmed) === 10 && substr($trimmed, 0, 1) === '0') {
            $trimmed = '94' . substr($trimmed, 1);
        }
        
        // If it's already 11 digits and starts with 94, return as is
        if (strlen($trimmed) === 11 && substr($trimmed, 0, 2) === '94') {
            return $trimmed;
        }
        
        // If it's 9 digits and starts with 7, add 94 prefix
        if (strlen($trimmed) === 9 && substr($trimmed, 0, 1) === '7') {
            return '94' . $trimmed;
        }
        
        // Log the transformation for debugging
        \Log::info("Phone number normalized", [
            'original' => $phoneNumber,
            'normalized' => $trimmed,
            'length' => strlen($trimmed)
        ]);
        
        return $trimmed;
    }
}
