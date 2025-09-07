<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Job;
use App\Models\LaborerProfile;
use App\Models\Role;
use App\Models\ChatSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Http\JsonResponse;

class ChatbotApiController extends Controller
{
    /**
     * Register a new user via chatbot future implements
     */
    public function register(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email',
                'phone' => 'required|string|max:20',
                'address' => 'required|string|max:500',
                'password' => 'required|string|min:8',
                'role' => 'required|in:customer,laborer',
                'skills' => 'required_if:role,laborer|array',
                'experience_years' => 'required_if:role,laborer|integer|min:0',
                'hourly_rate' => 'required_if:role,laborer|numeric|min:0',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $data = $validator->validated();

            // Get role
            $role = Role::where('name', $data['role'])->first();
            if (!$role) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid role specified'
                ], 400);
            }

            // Create user
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'address' => $data['address'],
                'password' => Hash::make($data['password']),
                'role_id' => $role->id,
                'status' => $data['role'] === 'laborer' ? 'pending' : 'active',
            ]);

            // Create laborer profile if applicable
            if ($data['role'] === 'laborer') {
                LaborerProfile::create([
                    'user_id' => $user->id,
                    'skills' => $data['skills'],
                    'experience_years' => $data['experience_years'],
                    'hourly_rate' => $data['hourly_rate'],
                    'available_for_work' => true,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'User registered successfully',
                'data' => [
                    'user_id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $data['role']
                ]
            ], 201);

        } catch (\Exception $e) {
            \Log::error('Chatbot registration error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Registration failed. Please try again.'
            ], 500);
        }
    }

    /**
     * Search for laborers based on criteria
     */
    public function searchLaborers(Request $request): JsonResponse
    {
        try {
            $query = User::with(['role', 'laborerProfile', 'reviewsReceived', 'serviceAreas'])
                ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
                ->where('status', 'active');

            // Location-based search with service area filtering
            if ($request->has('latitude') && $request->has('longitude')) {
                $latitude = (float) $request->get('latitude');
                $longitude = (float) $request->get('longitude');
                $radius = (float) ($request->get('radius') ?? 10);

                // Find laborers whose service areas include this location
                $laborersInServiceAreas = \App\Models\ServiceArea::where('is_active', true)
                    ->whereRaw("
                        ST_Contains(
                            ST_GeomFromGeoJSON(coordinates), 
                            POINT(?, ?)
                        )
                    ", [$longitude, $latitude])
                    ->pluck('user_id');

                // If no service areas found, fallback to radius-based search
                if ($laborersInServiceAreas->isEmpty()) {
                    $laborersInRadius = User::whereHas('role', fn($q) => $q->where('name', 'laborer'))
                        ->where('status', 'active')
                        ->whereNotNull('latitude')
                        ->whereNotNull('longitude')
                        ->whereRaw("
                            (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                            cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                            sin(radians(latitude)))) <= ?
                        ", [$latitude, $longitude, $latitude, $radius])
                        ->pluck('id');
                    
                    $laborersInServiceAreas = $laborersInRadius;
                }

                $query->whereIn('id', $laborersInServiceAreas);
            } elseif ($request->has('location')) {
                // If only location string provided, try to geocode it
                $location = $request->get('location');
                $locationService = app(\App\Services\LocationService::class);
                $geocoded = $locationService->geocode($location);
                
                if ($geocoded) {
                    $latitude = $geocoded['latitude'];
                    $longitude = $geocoded['longitude'];
                    $radius = 10;

                    // Find laborers whose service areas include this location
                    $laborersInServiceAreas = \App\Models\ServiceArea::where('is_active', true)
                        ->whereRaw("
                            ST_Contains(
                                ST_GeomFromGeoJSON(coordinates), 
                                POINT(?, ?)
                            )
                        ", [$longitude, $latitude])
                        ->pluck('user_id');

                    $query->whereIn('id', $laborersInServiceAreas);
                }
            }

            // Skills-based search
            if ($request->has('skills')) {
                $skills = explode(',', $request->get('skills'));
                foreach ($skills as $skill) {
                    $query->whereHas('laborerProfile', function($q) use ($skill) {
                        $q->whereJsonContains('skills', trim($skill));
                    });
                }
            }

            // Budget-based search
            if ($request->has('budget')) {
                $budget = (float) $request->get('budget');
                $query->whereHas('laborerProfile', function($q) use ($budget) {
                    $q->where('hourly_rate', '<=', $budget);
                });
            }

            // Rating-based filtering
            if ($request->has('min_rating')) {
                $minRating = (float) $request->get('min_rating');
                $query->whereHas('reviewsReceived', function($q) use ($minRating) {
                    $q->havingRaw('AVG(rating) >= ?', [$minRating]);
                });
            }

            $laborers = $query->take(10)->get();

            // Format response
            $formattedLaborers = $laborers->map(function($laborer) {
                return [
                    'id' => $laborer->id,
                    'name' => $laborer->name,
                    'skills' => $laborer->laborerProfile->skills ?? [],
                    'experience_years' => $laborer->laborerProfile->experience_years ?? 0,
                    'hourly_rate' => $laborer->laborerProfile->hourly_rate ?? 0,
                    'location' => $laborer->address ?? 'Location not specified',
                    'rating' => $laborer->getAverageRating(),
                    'total_reviews' => $laborer->getTotalReviews(),
                    'available_for_work' => $laborer->laborerProfile->available_for_work ?? false,
                    'bio' => $laborer->laborerProfile->bio ?? '',
                    'contact' => [
                        'email' => $laborer->email,
                        'phone' => $laborer->phone,
                    ]
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedLaborers,
                'total' => $formattedLaborers->count(),
                'message' => $formattedLaborers->count() > 0 
                    ? "Found {$formattedLaborers->count()} laborer(s) available in your area"
                    : "No laborers found in your area. Try expanding your search or check back later."
            ]);

        } catch (\Exception $e) {
            \Log::error('Chatbot search laborers error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Unable to search for laborers at the moment. Please try again later.',
                'data' => []
            ], 500);
        }
    }

    /**
     * Search for jobs based on criteria
     */
    public function searchJobs(Request $request): JsonResponse
    {
        try {
            $query = \App\Models\Job::with(['customer'])
                ->where('status', 'open');

            // Location-based search
            if ($request->has('latitude') && $request->has('longitude')) {
                $latitude = (float) $request->get('latitude');
                $longitude = (float) $request->get('longitude');
                $radius = (float) ($request->get('radius') ?? 10);

                $query->whereRaw("
                    (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                    cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                    sin(radians(latitude)))) <= ?
                ", [$latitude, $longitude, $latitude, $radius]);
            } elseif ($request->has('location')) {
                // If only location string provided, try to geocode it
                $location = $request->get('location');
                $locationService = app(\App\Services\LocationService::class);
                $geocoded = $locationService->geocode($location);
                
                if ($geocoded) {
                    $latitude = $geocoded['latitude'];
                    $longitude = $geocoded['longitude'];
                    $radius = 10;

                    $query->whereRaw("
                        (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                        cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                        sin(radians(latitude)))) <= ?
                    ", [$latitude, $longitude, $latitude, $radius]);
                }
            }

            // Category/skills-based search
            if ($request->has('category') || $request->has('skills')) {
                $skills = [];
                if ($request->has('category')) {
                    $skills[] = $request->get('category');
                }
                if ($request->has('skills')) {
                    $skills = array_merge($skills, explode(',', $request->get('skills')));
                }
                
                foreach ($skills as $skill) {
                    $query->whereJsonContains('required_skills', trim($skill));
                }
            }

            // Budget-based search
            if ($request->has('budget')) {
                $budget = (float) $request->get('budget');
                $query->where(function($q) use ($budget) {
                    $q->where('budget_max', '>=', $budget)
                      ->orWhere('budget_type', 'negotiable');
                });
            }

            // Urgency filter
            if ($request->has('urgency')) {
                $urgency = $request->get('urgency');
                $query->where('urgency', $urgency);
            }

            $jobs = $query->latest()->take(10)->get();

            // Format response
            $formattedJobs = $jobs->map(function($job) {
                return [
                    'id' => $job->id,
                    'title' => $job->title,
                    'description' => $job->description,
                    'location' => $job->location,
                    'urgency' => $job->urgency,
                    'budget_min' => $job->budget_min,
                    'budget_max' => $job->budget_max,
                    'budget_type' => $job->budget_type,
                    'required_skills' => $job->required_skills ?? [],
                    'preferred_date' => $job->preferred_date,
                    'preferred_time' => $job->preferred_time,
                    'created_at' => $job->created_at,
                    'customer' => [
                        'name' => $job->customer->name,
                    ],
                    'bids_count' => $job->bids()->count(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedJobs,
                'total' => $formattedJobs->count(),
                'message' => $formattedJobs->count() > 0 
                    ? "Found {$formattedJobs->count()} job(s) available in your area"
                    : "No jobs found in your area. Try expanding your search or check back later."
            ]);

        } catch (\Exception $e) {
            \Log::error('Chatbot search jobs error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Unable to search for jobs at the moment. Please try again later.',
                'data' => []
            ], 500);
        }
    }

    /**
     * Process message and return response with enhanced intelligence
     */
    public function processMessage(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'message' => 'required|string',
                'session_id' => 'nullable|string',
                'user_feedback' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid request data'
                ], 422);
            }

            $message = $request->input('message');
            $sessionId = $request->input('session_id', 'session_' . time());
            $userFeedback = $request->input('user_feedback');

            // Call Enhanced Python chatbot
            $response = $this->callEnhancedPythonChatbot($message, $sessionId, $userFeedback);

            // Store conversation in database for learning
            $this->storeConversation($sessionId, $message, $response);

            return response()->json([
                'success' => true,
                'data' => $response
            ]);

        } catch (\Exception $e) {
            \Log::error('Enhanced chatbot message processing error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Message processing failed. Please try again.',
                'data' => [
                    'reply' => "I'm sorry, I encountered an error. Please try again or contact support.",
                    'intent' => 'error',
                    'entities' => [],
                    'session_id' => $sessionId,
                    'suggestions' => ['Try again', 'Contact support']
                ]
            ], 500);
        }
    }

    /**
     * Get session data
     */
    public function getSession(string $sessionId): JsonResponse
    {
        try {
            $session = ChatSession::where('session_id', $sessionId)->first();

            if (!$session) {
                return response()->json([
                    'success' => false,
                    'message' => 'Session not found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'session_id' => $session->session_id,
                    'context' => $session->context ?? [],
                    'last_activity' => $session->last_activity,
                    'user_id' => $session->user_id,
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Chatbot get session error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve session'
            ], 500);
        }
    }

    /**
     * Update session data
     */
    public function updateSession(Request $request, string $sessionId): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'context' => 'nullable|array',
                'user_id' => 'nullable|integer|exists:users,id',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid request data'
                ], 422);
            }

            $session = ChatSession::where('session_id', $sessionId)->first();

            if (!$session) {
                // Create new session
                $session = ChatSession::create([
                    'session_id' => $sessionId,
                    'user_id' => $request->input('user_id'),
                    'user_ip' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'context' => $request->input('context', []),
                    'last_activity' => now(),
                ]);
            } else {
                // Update existing session
                $session->update([
                    'context' => $request->input('context', $session->context),
                    'user_id' => $request->input('user_id', $session->user_id),
                    'last_activity' => now(),
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'session_id' => $session->session_id,
                    'context' => $session->context,
                    'last_activity' => $session->last_activity,
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Chatbot update session error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to update session'
            ], 500);
        }
    }

    /**
     * Call Enhanced Python chatbot with system integration
     */
    private function callEnhancedPythonChatbot(string $message, string $sessionId, ?string $userFeedback = null): array
    {
        try {
            // Escape the message for shell command
            $escapedMessage = escapeshellarg($message);
            $escapedSessionId = escapeshellarg($sessionId);

            // Try different Python executables
            $pythonExecutables = ['python', 'python3', 'py'];
            $pythonPath = null;

            foreach ($pythonExecutables as $executable) {
                $testCommand = "$executable --version 2>&1";
                $testOutput = shell_exec($testCommand);
                if ($testOutput !== null && (strpos($testOutput, 'Python') !== false)) {
                    $pythonPath = $executable;
                    break;
                }
            }

            if (!$pythonPath) {
                throw new \Exception('Python executable not found');
            }

            // Try fast chatbot script first, then enhanced chatbot interface
            $fallbackScripts = [
                'fast_chatbot_infer.py',
                'enhanced_chatbot_infer.py',
                'ai_chatbot_main.py'
            ];

            $scriptPath = null;
            foreach ($fallbackScripts as $scriptName) {
                $fullPath = base_path('chat-bot/' . $scriptName);
                if (file_exists($fullPath)) {
                    $scriptPath = $fullPath;
                    break;
                }
            }

            if (!$scriptPath) {
                throw new \Exception('No chatbot script found in chat-bot directory');
            }

            $chatbotDir = base_path('chat-bot');
            $scriptName = basename($scriptPath);

            // Build command with proper escaping for Windows and redirect stderr
            $command = "cd /d \"$chatbotDir\" && $pythonPath \"$scriptName\" $escapedMessage --session-id $escapedSessionId 2>nul";

            \Log::info('Executing enhanced chatbot command: ' . $command);

            // Execute command with timeout
            $output = null;
            $returnVar = 0;

            // Use proc_open for better control
            $descriptors = [
                0 => ['pipe', 'r'],
                1 => ['pipe', 'w'],
                2 => ['pipe', 'w']
            ];

            $process = proc_open($command, $descriptors, $pipes, $chatbotDir);

            if (is_resource($process)) {
                fclose($pipes[0]);

                stream_set_timeout($pipes[1], 30);
                $output = stream_get_contents($pipes[1]);
                $errors = stream_get_contents($pipes[2]);

                fclose($pipes[1]);
                fclose($pipes[2]);

                $returnVar = proc_close($process);

                if ($errors) {
                    \Log::warning('Python stderr: ' . $errors);
                }
            } else {
                throw new \Exception('Failed to start Python process');
            }

            if ($output === null || trim($output) === '') {
                throw new \Exception('Empty output from Python script');
            }

            \Log::info('Enhanced Python chatbot raw output length: ' . strlen($output));
            \Log::info('Enhanced Python chatbot output preview: ' . substr($output, 0, 200));

            // Check if output contains Python error messages
            if (strpos($output, 'SyntaxError') !== false || strpos($output, 'Error:') !== false || strpos($output, 'Traceback') !== false) {
                \Log::error('Python script error detected in output: ' . $output);
                throw new \Exception('Python script execution error: ' . trim($output));
            }

            // Extract JSON from the output (handle multi-line output)
            $lines = explode("\n", trim($output));
            $jsonLine = null;

            foreach ($lines as $line) {
                $line = trim($line);
                if (!empty($line) && ($line[0] === '{' || $line[0] === '[')) {
                    // Try to decode each potential JSON line
                    $testDecode = json_decode($line, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($testDecode)) {
                        $jsonLine = $line;
                        break;
                    }
                }
            }

            if (!$jsonLine) {
                // If no valid JSON found, try the last non-empty line
                foreach (array_reverse($lines) as $line) {
                    $line = trim($line);
                    if (!empty($line)) {
                        $jsonLine = $line;
                        break;
                    }
                }

                if (!$jsonLine) {
                    throw new \Exception('No valid response found in Python output');
                }
            }

            // Parse JSON response
            $response = json_decode($jsonLine, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                \Log::error('JSON decode error: ' . json_last_error_msg());
                \Log::error('Raw JSON line: ' . $jsonLine);
                \Log::error('Full output for debugging: ' . $output);

                // If the "reply" is actually the error message, handle it specially
                if (strpos($jsonLine, 'SyntaxError') !== false || strpos($jsonLine, 'Error:') !== false) {
                    return [
                        'reply' => "I'm sorry, I encountered a technical issue. Please try again or contact support.",
                        'intent' => 'error',
                        'entities' => [],
                        'session_id' => $sessionId,
                        'suggestions' => ['Try again', 'Contact support']
                    ];
                }

                // Try to create a basic response from the text
                return [
                    'reply' => trim($jsonLine) ?: "I received your message but couldn't process it properly.",
                    'intent' => 'general',
                    'entities' => [],
                    'session_id' => $sessionId,
                    'suggestions' => ['Try rephrasing', 'Ask for help']
                ];
            }

            // Validate and enhance response structure
            if (!is_array($response)) {
                $response = ['reply' => $response];
            }

            // Ensure required fields exist with intelligent defaults
            $response = array_merge([
                'reply' => 'I received your message.',
                'intent' => 'general',
                'entities' => [],
                'session_id' => $sessionId,
                'confidence' => 0.5,
                'sentiment' => [],
                'suggestions' => [],
                'conversation_state' => 'active',
                'timestamp' => now()->toISOString()
            ], $response);

            // Add system actions if navigation URL is present
            if (isset($response['navigation_url'])) {
                $response['system_action'] = [
                    'type' => 'navigate',
                    'url' => $response['navigation_url'],
                    'message' => 'Opening the requested page...'
                ];
            }

            // Enhanced system actions based on intent and entities
            $response = $this->addSystemActions($response, $message, $sessionId);

            return $response;

        } catch (\Exception $e) {
            \Log::error('Enhanced Python chatbot call error: ' . $e->getMessage());

            // Fallback to intelligent rule-based response
            return $this->getIntelligentFallbackResponse($message, $sessionId);
        }
    }

    /**
     * Store conversation for learning and analytics
     */
    private function storeConversation(string $sessionId, string $userMessage, array $response): void
    {
        try {
            // Store in chat sessions
            $session = ChatSession::firstOrCreate(
                ['session_id' => $sessionId],
                [
                    'user_ip' => request()->ip(),
                    'user_agent' => request()->userAgent(),
                    'context' => [],
                    'last_activity' => now()
                ]
            );

            // Update session context if provided
            if (isset($response['context'])) {
                $session->update([
                    'context' => $response['context'],
                    'last_activity' => now()
                ]);
            }

            // Here you could add more sophisticated learning storage
            // For example, storing intent classification accuracy, user satisfaction, etc.

        } catch (\Exception $e) {
            \Log::error('Error storing conversation: ' . $e->getMessage());
        }
    }

    /**
     * Get intelligent fallback response when Python chatbot fails
     */
    private function getIntelligentFallbackResponse(string $message, string $sessionId): array
    {
        $message_lower = strtolower($message);

        // Enhanced rule-based responses with system actions
        if (strpos($message_lower, 'register') !== false || strpos($message_lower, 'sign up') !== false) {
            return [
                'reply' => "🌟 I'd be happy to help you register! Let me take you to our registration page where you can:\n\n• Choose your account type (Customer or Laborer)\n• Fill in your details securely\n• Get instant verification\n\nTaking you there now...",
                'intent' => 'registration',
                'entities' => [],
                'session_id' => $sessionId,
                'system_action' => [
                    'type' => 'navigate',
                    'url' => '/register',
                    'message' => 'Opening registration page...'
                ],
                'suggestions' => ['Customer registration', 'Laborer registration', 'Need help?']
            ];
        }

        if (strpos($message_lower, 'plumber') !== false || strpos($message_lower, 'plumbing') !== false) {
            return [
                'reply' => "🔧 I can help you find a skilled plumber! Let me search for plumbing specialists in your area...\n\nI'll take you to our laborers page where you can:\n• View verified plumbers\n• Check ratings and reviews\n• Compare rates\n• Contact them directly\n\nOpening search results now...",
                'intent' => 'laborer_search',
                'entities' => ['skills' => ['plumbing']],
                'session_id' => $sessionId,
                'system_action' => [
                    'type' => 'navigate',
                    'url' => '/laborers?skills=plumbing',
                    'message' => 'Searching for plumbers...'
                ],
                'suggestions' => ['Show all plumbers', 'Filter by location', 'Post plumbing job']
            ];
        }

        if (strpos($message_lower, 'electrician') !== false || strpos($message_lower, 'electrical') !== false) {
            return [
                'reply' => "⚡ Perfect! I'll help you find qualified electricians in your area...\n\nLet me show you our electrical specialists who can help with:\n• Wiring and installations\n• Electrical repairs\n• Safety inspections\n• Power solutions\n\nTaking you to the results...",
                'intent' => 'laborer_search',
                'entities' => ['skills' => ['electrical']],
                'session_id' => $sessionId,
                'system_action' => [
                    'type' => 'navigate',
                    'url' => '/laborers?skills=electrical',
                    'message' => 'Finding electricians...'
                ],
                'suggestions' => ['View electricians', 'Emergency electrical', 'Get quotes']
            ];
        }

        if (strpos($message_lower, 'job') !== false && (strpos($message_lower, 'find') !== false || strpos($message_lower, 'search') !== false)) {
            return [
                'reply' => "💼 Great! I'll help you find job opportunities...\n\nLet me show you available jobs where you can:\n• Browse by location and skills\n• See job details and requirements\n• Apply directly\n• Connect with customers\n\nOpening jobs page...",
                'intent' => 'job_search',
                'entities' => [],
                'session_id' => $sessionId,
                'system_action' => [
                    'type' => 'navigate',
                    'url' => '/jobs',
                    'message' => 'Loading job opportunities...'
                ],
                'suggestions' => ['All jobs', 'Jobs near me', 'Create laborer profile']
            ];
        }

        if (strpos($message_lower, 'help') !== false) {
            return [
                'reply' => "🤝 I'm here to help! I can assist you with:\n\n🔍 **Finding Services**\n• Search for skilled laborers\n• Filter by location and skills\n• Compare rates and reviews\n\n💼 **Job Opportunities**\n• Browse available jobs\n• Apply for work\n• Manage your profile\n\n👤 **Account Services**\n• Registration and login\n• Profile management\n• Booking history\n\nWhat would you like help with?",
                'intent' => 'help',
                'entities' => [],
                'session_id' => $sessionId,
                'suggestions' => ['Find laborers', 'Search jobs', 'Register account', 'How it works']
            ];
        }

        // Default intelligent response
        return [
            'reply' => "👋 Hello! I'm your intelligent Home Master assistant. I can help you with:\n\n🔧 **Find Laborers** - Plumbers, electricians, cleaners, and more\n💼 **Search Jobs** - Find work opportunities in your area\n📝 **Registration** - Join as customer or laborer\n🤝 **Support** - Get help with anything\n\nWhat would you like to do today?",
            'intent' => 'general',
            'entities' => [],
            'session_id' => $sessionId,
            'suggestions' => ['Find laborers', 'Search jobs', 'Register', 'Get help'],
            'conversation_state' => 'active'
        ];
    }

    /**
     * Add intelligent system actions based on intent and entities
     */
    private function addSystemActions(array $response, string $message, string $sessionId): array
    {
        $intent = $response['intent'] ?? 'general';
        $entities = $response['entities'] ?? [];
        $message_lower = strtolower($message);

        // Handle laborer search with intelligent filtering (only if intent is actually laborer_search)
        if ($intent === 'laborer_search') {

            $searchParams = [];
            $chatbotMessage = '';

            // Enhanced skill detection
            $skillsDetected = [];
            if (!empty($entities['skills'])) {
                $skillsDetected = $entities['skills'];
            } else {
                // Detect multiple skills from message
                $skillPatterns = [
                    'plumbing' => ['plumber', 'plumbing', 'pipe', 'pipes', 'pipeline', 'leak', 'drain', 'faucet', 'toilet', 'sink'],
                    'electrical' => ['electrician', 'electrical', 'electric', 'wiring', 'wire', 'power', 'lights', 'socket', 'switch'],
                    'cleaning' => ['cleaner', 'cleaning', 'clean', 'housekeeping', 'maid', 'sanitize'],
                    'carpentry' => ['carpenter', 'carpentry', 'wood', 'furniture', 'cabinet', 'door', 'window'],
                    'gardening' => ['gardener', 'gardening', 'garden', 'lawn', 'landscaping', 'tree', 'plant'],
                    'painting' => ['painter', 'painting', 'paint', 'wall', 'color', 'brush'],
                    'roofing' => ['roofer', 'roofing', 'roof', 'tile', 'shingle', 'gutter'],
                    'hvac' => ['hvac', 'air conditioning', 'ac', 'heating', 'cooling', 'ventilation']
                ];

                foreach ($skillPatterns as $skill => $patterns) {
                    foreach ($patterns as $pattern) {
                        if (strpos($message_lower, $pattern) !== false) {
                            $skillsDetected[] = $skill;
                            break;
                        }
                    }
                }
            }

            if (!empty($skillsDetected)) {
                $searchParams['skills'] = implode(',', array_unique($skillsDetected));
                $chatbotMessage = '🔍 Searching for ' . implode(', ', $skillsDetected) . ' specialists';
            }

            // Enhanced location detection
            $locationDetected = null;
            if (!empty($entities['location'])) {
                $locationDetected = $entities['location'];
            } else {
                // Extended location patterns
                $locationPatterns = [
                    'colombo', 'kandy', 'galle', 'matara', 'negombo', 'jaffna', 'kurunegala',
                    'ratnapura', 'badulla', 'anuradhapura', 'batticaloa', 'trincomalee',
                    'puttalam', 'kalutara', 'kegalle', 'monaragala', 'hambantota', 'vavuniya',
                    'mullaitivu', 'kilinochchi', 'mannar', 'polonnaruwa', 'ampara'
                ];

                foreach ($locationPatterns as $location) {
                    if (strpos($message_lower, $location) !== false) {
                        $locationDetected = ucfirst($location);
                        break;
                    }
                }

                // Also check for "near me", "my area", etc.
                if (preg_match('/\b(near me|my area|around here|nearby)\b/i', $message)) {
                    $searchParams['near_me'] = true;
                    $chatbotMessage .= ' near you';
                }
            }

            if ($locationDetected) {
                $searchParams['location'] = $locationDetected;
                $chatbotMessage .= ' in ' . $locationDetected;
            }

            // Enhanced budget detection
            $budgetDetected = null;
            if (preg_match('/\$?(\d+)(?:\s*-\s*\$?(\d+))?/', $message, $matches)) {
                if (isset($matches[2])) {
                    $searchParams['budget_min'] = $matches[1];
                    $searchParams['budget_max'] = $matches[2];
                    $budgetDetected = '$' . $matches[1] . '-$' . $matches[2];
                } else {
                    $searchParams['budget_max'] = $matches[1];
                    $budgetDetected = 'up to $' . $matches[1];
                }
                $chatbotMessage .= ' within ' . $budgetDetected;
            } elseif (preg_match('/\b(cheap|affordable|budget|low cost)\b/i', $message)) {
                $searchParams['budget_type'] = 'low';
                $chatbotMessage .= ' (budget-friendly options)';
            } elseif (preg_match('/\b(premium|high.?quality|experienced|expert)\b/i', $message)) {
                $searchParams['budget_type'] = 'premium';
                $searchParams['min_rating'] = '4';
                $chatbotMessage .= ' (premium professionals)';
            }

            // Urgency detection
            if (preg_match('/\b(urgent|emergency|asap|immediately|now|today)\b/i', $message)) {
                $searchParams['urgency'] = 'high';
                $searchParams['available_now'] = 'true';
                $chatbotMessage .= ' (urgent/emergency)';
            }

            // Rating preference
            if (preg_match('/\b(best|top|highly.?rated|5.?star)\b/i', $message)) {
                $searchParams['min_rating'] = '4.5';
            }

            $url = '/laborers';
            if (!empty($searchParams)) {
                $url .= '?' . http_build_query($searchParams);
            }

            $response['system_action'] = [
                'type' => 'navigate',
                'url' => $url,
                'message' => $chatbotMessage ?: '🔍 Searching for laborers',
                'data' => $searchParams,
                'show_message' => true,
                'chatbot_data' => [
                    'skills' => $skillsDetected,
                    'location' => $locationDetected,
                    'budget' => $budgetDetected,
                    'search_type' => 'laborer_search',
                    'message' => $chatbotMessage
                ]
            ];

            // Enhanced contextual reply
            $skillText = !empty($skillsDetected) ? implode(', ', $skillsDetected) : 'professional';
            $locationText = $locationDetected ? ' in ' . $locationDetected : '';
            $budgetText = $budgetDetected ? ' within ' . $budgetDetected : '';

            $response['reply'] = "🎯 Perfect! I found what you're looking for. Taking you to our laborers page to find {$skillText} specialists{$locationText}{$budgetText}.\n\nYou'll be able to:\n• View verified professionals with ratings\n• Check experience and portfolios\n• Compare rates and availability\n• Contact them directly\n• Read customer reviews\n\nLoading your personalized results now...";
        }

        // Enhanced job search handling
        elseif ($intent === 'job_search' ||
                (strpos($message_lower, 'job') !== false &&
                 (strpos($message_lower, 'find') !== false ||
                  strpos($message_lower, 'search') !== false ||
                  strpos($message_lower, 'work') !== false ||
                  strpos($message_lower, 'opportunity') !== false))) {

            $searchParams = [];
            $chatbotMessage = '💼 Finding job opportunities';

            // Enhanced skill detection for jobs
            $skillsDetected = [];
            $skillPatterns = [
                'plumbing' => ['plumbing', 'plumber', 'pipe', 'drain'],
                'electrical' => ['electrical', 'electrician', 'wiring', 'electric'],
                'cleaning' => ['cleaning', 'cleaner', 'housekeeping'],
                'carpentry' => ['carpentry', 'carpenter', 'wood', 'furniture'],
                'gardening' => ['gardening', 'gardener', 'landscaping'],
                'painting' => ['painting', 'painter'],
                'roofing' => ['roofing', 'roofer'],
                'general' => ['general', 'handyman', 'maintenance']
            ];

            foreach ($skillPatterns as $skill => $patterns) {
                foreach ($patterns as $pattern) {
                    if (strpos($message_lower, $pattern) !== false) {
                        $skillsDetected[] = $skill;
                        break;
                    }
                }
            }

            if (!empty($skillsDetected)) {
                $searchParams['skills'] = implode(',', array_unique($skillsDetected));
                $chatbotMessage .= ' in ' . implode(', ', $skillsDetected);
            }

            // Location detection for jobs
            $locationDetected = null;
            $locationPatterns = [
                'colombo', 'kandy', 'galle', 'matara', 'negombo', 'jaffna', 'kurunegala',
                'ratnapura', 'badulla', 'anuradhapura', 'batticaloa', 'trincomalee'
            ];

            foreach ($locationPatterns as $location) {
                if (strpos($message_lower, $location) !== false) {
                    $locationDetected = ucfirst($location);
                    break;
                }
            }

            if ($locationDetected) {
                $searchParams['location'] = $locationDetected;
                $chatbotMessage .= ' in ' . $locationDetected;
            }

            // Job type preferences
            if (preg_match('/\b(part.?time|part time)\b/i', $message)) {
                $searchParams['job_type'] = 'part_time';
            } elseif (preg_match('/\b(full.?time|full time)\b/i', $message)) {
                $searchParams['job_type'] = 'full_time';
            } elseif (preg_match('/\b(contract|project|temporary)\b/i', $message)) {
                $searchParams['job_type'] = 'contract';
            }

            // Urgency for jobs
            if (preg_match('/\b(urgent|immediate|asap)\b/i', $message)) {
                $searchParams['urgency'] = 'high';
            }

            $url = '/jobs';
            if (!empty($searchParams)) {
                $url .= '?' . http_build_query($searchParams);
            }

            $response['system_action'] = [
                'type' => 'navigate',
                'url' => $url,
                'message' => $chatbotMessage,
                'data' => $searchParams,
                'show_message' => true,
                'chatbot_data' => [
                    'skills' => $skillsDetected,
                    'location' => $locationDetected,
                    'search_type' => 'job_search',
                    'message' => $chatbotMessage
                ]
            ];

            $skillText = !empty($skillsDetected) ? ' in ' . implode(', ', $skillsDetected) : '';
            $locationText = $locationDetected ? ' in ' . $locationDetected : '';

            $response['reply'] = "💼 Excellent! I'm taking you to our jobs page to find opportunities{$skillText}{$locationText}.\n\nYou'll be able to:\n• Browse available projects\n• Filter by your skills and preferences\n• See detailed job requirements\n• Check customer ratings and reviews\n• Apply directly to customers\n• Negotiate rates and terms\n\nLoading your personalized job opportunities now...";
        }

        // Enhanced registration handling
        elseif ($intent === 'registration' ||
                strpos($message_lower, 'register') !== false ||
                strpos($message_lower, 'sign up') !== false ||
                strpos($message_lower, 'create account') !== false ||
                strpos($message_lower, 'join') !== false) {

            $registrationData = [];

            // Detect account type preference
            if (strpos($message_lower, 'customer') !== false) {
                $registrationData['account_type'] = 'customer';
            } elseif (strpos($message_lower, 'laborer') !== false ||
                     strpos($message_lower, 'worker') !== false ||
                     strpos($message_lower, 'provider') !== false) {
                $registrationData['account_type'] = 'laborer';
            }

            $url = '/register';
            if (!empty($registrationData)) {
                $url .= '?' . http_build_query($registrationData);
            }

            $response['system_action'] = [
                'type' => 'navigate',
                'url' => $url,
                'message' => '📝 Opening registration page',
                'data' => $registrationData,
                'show_message' => true,
                'chatbot_data' => [
                    'action_type' => 'registration',
                    'message' => 'Welcome! Let me help you create your account'
                ]
            ];

            $accountTypeText = !empty($registrationData['account_type']) ?
                ' as a ' . $registrationData['account_type'] : '';

            $response['reply'] = "🌟 Great choice! I'm taking you to our registration page{$accountTypeText}.\n\nYou'll be able to:\n• Choose your account type (Customer or Laborer)\n• Fill in your details securely\n• Upload verification documents\n• Set your preferences and skills\n• Get instant verification\n• Start using our platform immediately\n\nOpening your personalized registration now...";
        }

        // Enhanced booking management
        elseif (strpos($message_lower, 'book') !== false ||
                strpos($message_lower, 'booking') !== false ||
                strpos($message_lower, 'appointment') !== false ||
                strpos($message_lower, 'schedule') !== false) {

            $response['system_action'] = [
                'type' => 'navigate',
                'url' => '/my-bookings',
                'message' => '📅 Opening your bookings dashboard',
                'show_message' => true,
                'chatbot_data' => [
                    'action_type' => 'booking_management',
                    'message' => 'Here are your bookings and appointments'
                ]
            ];

            $response['reply'] = "📅 Perfect! I'm taking you to your bookings dashboard where you can:\n\n• View all current and past bookings\n• Track service progress in real-time\n• Manage appointments and schedules\n• Communicate with service providers\n• Leave reviews and ratings\n• Request modifications or cancellations\n• Download invoices and receipts\n\nLoading your booking management center...";
        }

        // Enhanced dashboard navigation
        elseif (strpos($message_lower, 'dashboard') !== false ||
                strpos($message_lower, 'profile') !== false ||
                strpos($message_lower, 'account') !== false) {

            $response['system_action'] = [
                'type' => 'navigate',
                'url' => '/dashboard',
                'message' => '🏠 Opening your dashboard',
                'show_message' => true,
                'chatbot_data' => [
                    'action_type' => 'dashboard',
                    'message' => 'Welcome to your personal dashboard'
                ]
            ];

            $response['reply'] = "🏠 Taking you to your personal dashboard where you can:\n\n• View your account overview\n• Manage your profile and settings\n• Track your activity and statistics\n• Update your skills and preferences\n• Manage notifications\n• Access support and help\n\nLoading your dashboard...";
        }

        // Help and support
        elseif ($intent === 'help' || strpos($message_lower, 'help') !== false) {
            $response['reply'] = "🤝 I'm here to help! I can assist you with:\n\n🔍 **Smart Search** - Just tell me what you need:\n   • 'I need a plumber in Colombo under $50'\n   • 'Find cleaning jobs near me'\n   • 'Looking for electrical work'\n\n🎯 **Quick Actions** - Try saying:\n   • 'Register as a customer'\n   • 'Show my bookings'\n   • 'Find urgent plumbing jobs'\n\n💡 **Navigation** - I can take you to:\n   • Registration page\n   • Job listings\n   • Service providers\n   • Your dashboard\n\nWhat would you like to do? Just describe it naturally!";
        }

        return $response;
    }
}
