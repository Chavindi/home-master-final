<?php

namespace App\Http\Controllers;

use App\Models\ChatSession;
use App\Models\ChatMessage;
use App\Models\User;
use App\Models\Job;
use App\Models\ServiceArea;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ChatbotController extends Controller
{
    public function chat(Request $request)
    {
        $message = $request->input('message');
        $sessionId = $request->input('session_id');

        // Get or create chat session
        $session = $this->getOrCreateSession($sessionId);
        
        // Save user message
        $this->saveMessage($session, 'user', $message);

        try {
            // Use enhanced chatbot API
            $apiController = new \App\Http\Controllers\Api\ChatbotApiController();
            $apiResponse = $apiController->processMessage($request);
            
            if ($apiResponse->getStatusCode() === 200) {
                $data = $apiResponse->getData();
                $response = $data->data->reply ?? "I understand. How else can I help you?";
                
                // Save bot response
                $this->saveMessage($session, 'bot', $response);
                
                return response()->json([
                    'reply' => $response,
                    'session_id' => $session->session_id,
                    'intent' => $data->data->intent ?? 'general',
                    'entities' => $data->data->entities ?? [],
                ]);
            } else {
                // Fallback to old system
                $response = $this->processMessage($session, $message);
                $this->saveMessage($session, 'bot', $response);
                
                return response()->json([
                    'reply' => $response,
                    'session_id' => $session->session_id,
                ]);
            }
        } catch (\Exception $e) {
            \Log::error('Enhanced chatbot error: ' . $e->getMessage());
            
            // Fallback to old system
            $response = $this->processMessage($session, $message);
            $this->saveMessage($session, 'bot', $response);
            
            return response()->json([
                'reply' => $response,
                'session_id' => $session->session_id,
            ]);
        }
    }

    private function getOrCreateSession($sessionId = null)
    {
        if ($sessionId) {
            $session = ChatSession::where('session_id', $sessionId)->first();
            if ($session) {
                $session->update(['last_activity' => now()]);
                return $session;
            }
        }

        return ChatSession::create([
            'session_id' => Str::uuid(),
            'user_id' => Auth::id(),
            'user_ip' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'last_activity' => now(),
        ]);
    }

    private function saveMessage($session, $senderType, $message)
    {
        return ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender_type' => $senderType,
            'message' => $message,
        ]);
    }

    private function processMessage($session, $message)
    {
        $message = strtolower(trim($message));
        $context = $session->context ?? [];

        // Check for registration intent
        if ($this->isRegistrationIntent($message)) {
            return $this->handleRegistration($session, $message, $context);
        }

        // Check for laborer search intent
        if ($this->isLaborerSearchIntent($message)) {
            return $this->handleLaborerSearch($session, $message, $context);
        }

        // Check for job search intent
        if ($this->isJobSearchIntent($message)) {
            return $this->handleJobSearch($session, $message, $context);
        }

        // Check for job posting intent
        if ($this->isJobPostingIntent($message)) {
            return $this->handleJobPosting($session, $message, $context);
        }

        // Check for general help
        if ($this->isHelpIntent($message)) {
            return $this->handleHelp($session, $message, $context);
        }

        // Check for booking intent
        if ($this->isBookingIntent($message)) {
            return $this->handleBooking($session, $message, $context);
        }

        // Default response
        return $this->getDefaultResponse($session, $message, $context);
    }

    private function isRegistrationIntent($message)
    {
        $keywords = ['register', 'sign up', 'create account', 'join', 'new user'];
        return $this->containsKeywords($message, $keywords);
    }

    private function isLaborerSearchIntent($message)
    {
        $keywords = ['find laborer', 'search laborer', 'need help', 'looking for', 'hire', 'worker'];
        return $this->containsKeywords($message, $keywords);
    }

    private function isJobSearchIntent($message)
    {
        $keywords = ['find job', 'search job', 'looking for work', 'need work', 'available jobs', 'job opportunities'];
        return $this->containsKeywords($message, $keywords);
    }

    private function isJobPostingIntent($message)
    {
        $keywords = ['post job', 'create job', 'need work done', 'hire someone'];
        return $this->containsKeywords($message, $keywords);
    }

    private function isHelpIntent($message)
    {
        $keywords = ['help', 'support', 'how to', 'what can you do', 'assist'];
        return $this->containsKeywords($message, $keywords);
    }

    private function isBookingIntent($message)
    {
        $keywords = ['book', 'schedule', 'appointment', 'reserve'];
        return $this->containsKeywords($message, $keywords);
    }

    private function containsKeywords($message, $keywords)
    {
        foreach ($keywords as $keyword) {
            if (str_contains($message, $keyword)) {
                return true;
            }
        }
        return false;
    }

    private function handleRegistration($session, $message, $context)
    {
        if (!isset($context['registration_step'])) {
            $context['registration_step'] = 'role_selection';
            $session->update(['context' => $context]);
            
            return "I can help you register! Are you looking to:\n1. Hire laborers (Customer)\n2. Work as a laborer (Laborer)\n\nPlease reply with 1 or 2.";
        }

        switch ($context['registration_step']) {
            case 'role_selection':
                if (str_contains($message, '1') || str_contains($message, 'customer')) {
                    $context['registration_step'] = 'customer_details';
                    $context['role'] = 'customer';
                    $session->update(['context' => $context]);
                    return "Great! You're registering as a customer. Please provide your:\n- Full name\n- Email address\n- Phone number\n- Address\n\nFormat: Name, Email, Phone, Address";
                } elseif (str_contains($message, '2') || str_contains($message, 'laborer')) {
                    $context['registration_step'] = 'laborer_details';
                    $context['role'] = 'laborer';
                    $session->update(['context' => $context]);
                    return "Great! You're registering as a laborer. Please provide your:\n- Full name\n- Email address\n- Phone number\n- Address\n- Skills (comma separated)\n- Years of experience\n- Hourly rate\n\nFormat: Name, Email, Phone, Address, Skills, Experience, Rate";
                } else {
                    return "Please reply with 1 for Customer or 2 for Laborer.";
                }
                break;

            case 'customer_details':
                $details = $this->parseCustomerDetails($message);
                if ($details) {
                    $context['registration_data'] = $details;
                    $context['registration_step'] = 'password';
                    $session->update(['context' => $context]);
                    return "Perfect! Now please create a password (minimum 8 characters):";
                } else {
                    return "Please provide your details in the format: Name, Email, Phone, Address";
                }
                break;

            case 'laborer_details':
                $details = $this->parseLaborerDetails($message);
                if ($details) {
                    $context['registration_data'] = $details;
                    $context['registration_step'] = 'password';
                    $session->update(['context' => $context]);
                    return "Perfect! Now please create a password (minimum 8 characters):";
                } else {
                    return "Please provide your details in the format: Name, Email, Phone, Address, Skills, Experience, Rate";
                }
                break;

            case 'password':
                if (strlen($message) >= 8) {
                    $context['registration_data']['password'] = $message;
                    $context['registration_step'] = 'confirm';
                    $session->update(['context' => $context]);
                    
                    $data = $context['registration_data'];
                    return "Please confirm your details:\n\nName: {$data['name']}\nEmail: {$data['email']}\nPhone: {$data['phone']}\nAddress: {$data['address']}\n" . 
                           (isset($data['skills']) ? "Skills: {$data['skills']}\nExperience: {$data['experience']} years\nRate: \${$data['rate']}/hour\n" : "") .
                           "\nReply 'confirm' to proceed or 'cancel' to start over.";
                } else {
                    return "Password must be at least 8 characters long. Please try again:";
                }
                break;

            case 'confirm':
                if (str_contains($message, 'confirm')) {
                    // Create user account
                    $user = $this->createUserFromChat($context['registration_data']);
                    if ($user) {
                        $session->update(['user_id' => $user->id, 'context' => []]);
                        return "Registration successful! Your account has been created. You can now login with your email and password. An OTP will be sent to your phone for verification.";
                    } else {
                        return "Sorry, there was an error creating your account. Please try again or contact support.";
                    }
                } elseif (str_contains($message, 'cancel')) {
                    $session->update(['context' => []]);
                    return "Registration cancelled. How else can I help you?";
                } else {
                    return "Please reply 'confirm' to proceed or 'cancel' to start over.";
                }
                break;
        }
    }

    private function handleLaborerSearch($session, $message, $context)
    {
        if (!isset($context['search_step'])) {
            $context['search_step'] = 'location';
            $session->update(['context' => $context]);
            return "I can help you find laborers! First, please provide your location (city/area):";
        }

        switch ($context['search_step']) {
            case 'location':
                $context['location'] = $message;
                $context['search_step'] = 'skills';
                $session->update(['context' => $context]);
                return "Great! What skills do you need? (e.g., plumbing, electrical, cleaning, gardening)";
                break;

            case 'skills':
                $context['skills'] = $message;
                $context['search_step'] = 'budget';
                $session->update(['context' => $context]);
                return "What's your budget range? (e.g., $50-100, $100-200, or 'negotiable')";
                break;

            case 'budget':
                $context['budget'] = $message;
                $session->update(['context' => $context]);
                
                // Search for laborers
                $laborers = $this->searchLaborers($context);
                
                if ($laborers->count() > 0) {
                    $response = "I found " . $laborers->count() . " laborers matching your criteria:\n\n";
                    foreach ($laborers as $laborer) {
                        $response .= "👤 {$laborer->name}\n";
                        $response .= "⭐ Rating: " . number_format($laborer->getAverageRating(), 1) . " ({$laborer->getTotalReviews()} reviews)\n";
                        $response .= "💰 Rate: \${$laborer->laborerProfile->hourly_rate}/hour\n";
                        $response .= "🔧 Skills: " . implode(', ', $laborer->laborerProfile->skills) . "\n";
                        $response .= "📞 Contact: {$laborer->phone}\n\n";
                    }
                    $response .= "You can contact them directly or post a job to get bids from multiple laborers.";
                } else {
                    $response = "Sorry, I couldn't find any laborers matching your criteria. Try expanding your search area or skills.";
                }
                
                $session->update(['context' => []]);
                return $response;
                break;
        }
    }

    private function handleJobSearch($session, $message, $context)
    {
        if (!isset($context['job_search_step'])) {
            $context['job_search_step'] = 'location';
            $session->update(['context' => $context]);
            return "I can help you find jobs! First, please provide your location (city/area):";
        }

        switch ($context['job_search_step']) {
            case 'location':
                $context['location'] = $message;
                $context['job_search_step'] = 'skills';
                $session->update(['context' => $context]);
                return "What skills do you have? (e.g., plumbing, electrical, cleaning, gardening)";
                break;

            case 'skills':
                $context['skills'] = $message;
                $context['job_search_step'] = 'rate';
                $session->update(['context' => $context]);
                return "What's your hourly rate? (e.g., $20, $30, or 'negotiable')";
                break;

            case 'rate':
                $context['rate'] = $message;
                $session->update(['context' => $context]);
                
                // Search for jobs
                $jobs = $this->searchJobs($context);
                
                if ($jobs->count() > 0) {
                    $response = "I found " . $jobs->count() . " jobs matching your criteria:\n\n";
                    foreach ($jobs as $job) {
                        $response .= "📋 {$job->title}\n";
                        $response .= "📍 Location: {$job->location}\n";
                        $response .= "💰 Budget: " . $this->formatBudget($job) . "\n";
                        $response .= "🔧 Skills: " . implode(', ', $job->required_skills ?? []) . "\n";
                        $response .= "⏰ Urgency: " . ucfirst($job->urgency) . "\n";
                        $response .= "📅 Posted: " . $job->created_at->diffForHumans() . "\n\n";
                    }
                    $response .= "You can view these jobs on our website and submit bids.";
                } else {
                    $response = "Sorry, I couldn't find any jobs matching your criteria. Try expanding your search area or skills.";
                }
                
                $session->update(['context' => []]);
                return $response;
                break;
        }
    }

    private function searchJobs($context)
    {
        $query = Job::with(['customer'])
            ->where('status', 'open');

        // Location-based search (simplified)
        if (isset($context['location'])) {
            $query->where('location', 'like', '%' . $context['location'] . '%');
        }

        // Skill-based search
        if (isset($context['skills'])) {
            $skills = array_map('trim', explode(',', $context['skills']));
            foreach ($skills as $skill) {
                $query->whereJsonContains('required_skills', $skill);
            }
        }

        // Rate-based search
        if (isset($context['rate']) && is_numeric($context['rate'])) {
            $rate = (float) $context['rate'];
            $query->where(function($q) use ($rate) {
                $q->where('budget_max', '>=', $rate)
                  ->orWhere('budget_type', 'negotiable');
            });
        }

        return $query->latest()->take(5)->get();
    }

    private function formatBudget($job)
    {
        if ($job->budget_type === 'negotiable') {
            return 'Negotiable';
        }
        if ($job->budget_min && $job->budget_max) {
            return "\${$job->budget_min} - \${$job->budget_max}";
        }
        if ($job->budget_min) {
            return "From \${$job->budget_min}";
        }
        if ($job->budget_max) {
            return "Up to \${$job->budget_max}";
        }
        return 'Not specified';
    }

    private function handleJobPosting($session, $message, $context)
    {
        return "To post a job, please visit our website and use the job posting form. This will ensure all necessary details are captured properly. You can also search for available laborers here if you'd like to contact them directly.";
    }

    private function handleHelp($session, $message, $context)
    {
        return "I'm here to help! I can assist you with:\n\n" .
               "🔹 Registration (Customer or Laborer)\n" .
               "🔹 Finding laborers in your area\n" .
               "🔹 Finding jobs in your area\n" .
               "🔹 Job posting information\n" .
               "🔹 Booking and scheduling\n" .
               "🔹 General questions about our services\n\n" .
               "What would you like help with?";
    }

    private function handleBooking($session, $message, $context)
    {
        return "To make a booking, you'll need to:\n\n" .
               "1. Find a laborer you'd like to hire\n" .
               "2. Contact them directly to discuss details\n" .
               "3. Agree on terms and schedule\n" .
               "4. Complete the booking through our platform\n\n" .
               "Would you like me to help you find laborers in your area?";
    }

    private function getDefaultResponse($session, $message, $context)
    {
        return "I'm not sure I understood that. I can help you with:\n" .
               "• Registration\n" .
               "• Finding laborers\n" .
               "• Finding jobs\n" .
               "• Job posting\n" .
               "• Booking services\n" .
               "• General help\n\n" .
               "What would you like to do?";
    }

    private function parseCustomerDetails($message)
    {
        $parts = array_map('trim', explode(',', $message));
        if (count($parts) >= 4) {
            return [
                'name' => $parts[0],
                'email' => $parts[1],
                'phone' => $parts[2],
                'address' => $parts[3],
                'role' => 'customer'
            ];
        }
        return null;
    }

    private function parseLaborerDetails($message)
    {
        $parts = array_map('trim', explode(',', $message));
        if (count($parts) >= 7) {
            return [
                'name' => $parts[0],
                'email' => $parts[1],
                'phone' => $parts[2],
                'address' => $parts[3],
                'skills' => explode(',', $parts[4]),
                'experience' => $parts[5],
                'rate' => $parts[6],
                'role' => 'laborer'
            ];
        }
        return null;
    }

    private function createUserFromChat($data)
    {
        try {
            $role = \App\Models\Role::where('name', $data['role'])->first();
            
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'address' => $data['address'],
                'password' => bcrypt($data['password']),
                'role_id' => $role->id,
                'status' => $data['role'] === 'laborer' ? 'pending' : 'active',
            ]);

            if ($data['role'] === 'laborer') {
                \App\Models\LaborerProfile::create([
                    'user_id' => $user->id,
                    'skills' => $data['skills'],
                    'experience_years' => $data['experience'],
                    'hourly_rate' => $data['rate'],
                    'available_for_work' => true,
                ]);
            }

            return $user;
        } catch (\Exception $e) {
            \Log::error('Error creating user from chat: ' . $e->getMessage());
            return null;
        }
    }

    private function searchLaborers($context)
    {
        $query = User::with(['role', 'laborerProfile'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
            ->where('status', 'active');

        // Location-based search (simplified)
        if (isset($context['location'])) {
            // This would need to be enhanced with proper geocoding
            $query->where('address', 'like', '%' . $context['location'] . '%');
        }

        // Skill-based search
        if (isset($context['skills'])) {
            $skills = array_map('trim', explode(',', $context['skills']));
            $query->whereHas('laborerProfile', function($q) use ($skills) {
                foreach ($skills as $skill) {
                    $q->whereJsonContains('skills', $skill);
                }
            });
        }

        return $query->take(5)->get();
    }
}



