<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\JobController;
use App\Http\Controllers\BidController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\ChatbotController;
use App\Http\Controllers\ServiceAreaController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Api\LocationApiController;

// Public routes with rate limiting
Route::middleware(['rate.limit:100,1'])->group(function () {
    Route::get('/', function () {
        // Get real statistics for the homepage
        $stats = [
            'total_laborers' => \App\Models\User::whereHas('role', fn($q) => $q->where('name', 'laborer'))->where('status', 'active')->count(),
            'total_jobs' => \App\Models\Job::where('status', 'open')->count(),
            'completed_jobs' => \App\Models\Booking::where('status', 'completed')->count(),
            'total_customers' => \App\Models\User::whereHas('role', fn($q) => $q->where('name', 'customer'))->count(),
        ];

        // Get featured jobs (recent open jobs)
        $featuredJobs = \App\Models\Job::with(['customer'])
            ->where('status', 'open')
            ->where('is_featured', true)
            ->latest()
            ->take(6)
            ->get();

        // Get top rated laborers
        $topLaborers = \App\Models\User::with(['role', 'laborerProfile'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
            ->where('status', 'active')
            ->whereHas('reviewsReceived')
            ->withCount('reviewsReceived')
            ->withAvg('reviewsReceived', 'rating')
            ->orderByDesc('reviews_received_avg_rating')
            ->take(4)
            ->get();

        return Inertia::render('welcome', [
            'stats' => $stats,
            'featuredJobs' => $featuredJobs,
            'topLaborers' => $topLaborers,
        ]);
    })->name('home');

    Route::get('/services', function () {
        // Get service statistics
        $serviceStats = [
            'total_services' => \App\Models\Job::distinct('required_skills')->count(),
            'active_jobs' => \App\Models\Job::where('status', 'open')->count(),
            'completed_jobs' => \App\Models\Booking::where('status', 'completed')->count(),
        ];

        // Get popular skills from jobs
        $popularSkills = \App\Models\Job::where('status', 'open')
            ->whereNotNull('required_skills')
            ->get()
            ->flatMap(fn($job) => $job->required_skills ?? [])
            ->countBy()
            ->sortDesc()
            ->take(8)
            ->keys()
            ->toArray();

        return Inertia::render('services', [
            'serviceStats' => $serviceStats,
            'popularSkills' => $popularSkills,
        ]);
    })->name('services');

    Route::get('/about', function () {
        // Get company statistics
        $companyStats = [
            'total_users' => \App\Models\User::count(),
            'total_jobs' => \App\Models\Job::count(),
            'completed_bookings' => \App\Models\Booking::where('status', 'completed')->count(),
            'total_revenue' => \App\Models\Payment::where('status', 'completed')->sum('amount'),
        ];

        // Get recent testimonials (reviews)
        $testimonials = \App\Models\Review::with(['reviewer', 'reviewed'])
            ->where('rating', '>=', 4)
            ->latest()
            ->take(6)
            ->get();

        return Inertia::render('about', [
            'companyStats' => $companyStats,
            'testimonials' => $testimonials,
        ]);
    })->name('about');

    Route::get('/contact', function () {
        return Inertia::render('contact');
    })->name('contact');

    // Public job and laborer search routes
    Route::get('/jobs', [JobController::class, 'index'])->name('jobs.index');
    Route::get('/laborers', [JobController::class, 'searchLaborers'])->name('laborers.index');
    Route::get('/laborers/search', [JobController::class, 'searchLaborers'])->name('laborers.search');
    Route::get('/register', [App\Http\Controllers\Auth\RegisterController::class, 'showRegistrationForm'])->name('register.public');

    // Public job viewing
    Route::get('/jobs/{job}', [JobController::class, 'show'])->name('jobs.show');
});

// Chatbot routes with rate limiting
Route::middleware(['rate.limit:20,1'])->group(function () {
    Route::post('/chatbot/chat', [ChatbotController::class, 'chat'])->name('chatbot.chat');
});

// Guest-only routes
Route::middleware('guest')->group(function () {
    // Guest-only routes (login, register, etc.)
});

// Protected routes - Require authentication, active account, and verification
Route::middleware(['auth', 'require.active.account', 'require.verification:full'])->group(function () {
    Route::get('dashboard', function () {
        $user = auth()->user();
        $stats = [];
        $recentJobs = [];
        $recentBookings = [];
        $pendingApprovals = [];

        if ($user->isCustomer()) {
            $stats = [
                'posted_jobs' => $user->postedJobs()->count(),
                'active_jobs' => $user->postedJobs()->where('status', 'open')->count(),
                'completed_bookings' => $user->customerBookings()->where('status', 'completed')->count(),
                'total_spent' => $user->customerBookings()->where('status', 'completed')->sum('agreed_amount'),
            ];
            $recentJobs = $user->postedJobs()->with('bids')->latest()->take(5)->get();
        } elseif ($user->isLaborer()) {
            $stats = [
                'completed_jobs' => $user->laborerBookings()->where('status', 'completed')->count(),
                'total_earnings' => $user->laborerBookings()->where('status', 'completed')->sum('agreed_amount'),
                'pending_bookings' => $user->laborerBookings()->where('status', 'confirmed')->count(),
                'average_rating' => $user->getAverageRating() ?? 0.0,
                'total_reviews' => $user->getTotalReviews(),
            ];
            $recentBookings = $user->laborerBookings()->with(['job', 'customer'])->latest()->take(5)->get();
        } elseif ($user->isAdmin()) {
            $stats = [
                'total_jobs' => \App\Models\User::count(),
                'active_jobs' => \App\Models\Job::where('status', 'open')->count(),
                'total_earnings' => \App\Models\Payment::where('status', 'completed')->sum('amount'),
            ];
            $pendingApprovals = \App\Models\User::with(['role', 'laborerProfile'])
                ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
                ->where('status', 'pending')
                ->latest()
                ->take(5)
                ->get();
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentJobs' => $recentJobs,
            'recentBookings' => $recentBookings,
            'pendingApprovals' => $pendingApprovals,
        ]);
    })->name('dashboard');

    // User dashboard routes (accessible to all authenticated users)
    Route::get('/profile', function () {
        return Inertia::render('profile');
    })->name('profile');

    Route::get('/notifications', function () {
        return Inertia::render('notifications');
    })->name('notifications');

    // Location API routes are now handled in api.php for public access
});

// Customer-specific routes - Temporarily disabled middleware for testing
// Route::middleware(['auth', 'require.active.account', 'require.verification:full', 'is.customer'])->group(function () {
Route::middleware(['auth'])->group(function () {
    // Job creation and management
    Route::get('/jobs/jobs/create', [JobController::class, 'create'])->name('jobs.create');
    Route::post('/jobs', [JobController::class, 'store'])->name('jobs.store');
    Route::get('/jobs/{job}/edit', [JobController::class, 'edit'])->name('jobs.edit');
    Route::post('/jobs/{job}', [JobController::class, 'update'])->name('jobs.update');
    Route::delete('/jobs/{job}', [JobController::class, 'destroy'])->name('jobs.destroy');

    // Customer job management
    Route::get('/my-jobs', [JobController::class, 'myJobs'])->name('jobs.my-jobs');

    // Bid management (customer side)
    Route::post('/bids/{bid}/accept', [BidController::class, 'accept'])->name('bids.accept');
    Route::post('/bids/{bid}/reject', [BidController::class, 'reject'])->name('bids.reject');
    Route::get('/jobs/{job}/bids', [BidController::class, 'jobBids'])->name('bids.job-bids');

    // Customer bookings - UNIQUE NAME
    Route::get('/customer/my-bookings', [BookingController::class, 'myBookings'])->name('bookings.customer.my-bookings');
    Route::get('/customer/bookings/{booking}', [BookingController::class, 'show'])->name('bookings.customer.show');
    Route::post('/customer/bookings/{booking}', [BookingController::class, 'update'])->name('bookings.customer.update');

    // Payment routes (customer side)
    Route::middleware(['api.csrf'])->prefix('api')->name('api.')->group(function () {
        Route::post('/bookings/{booking}/payment-intent', [PaymentController::class, 'createPaymentIntent'])->name('payment.intent');
        Route::post('/bookings/{booking}/cod-payment', [PaymentController::class, 'processCashOnDelivery'])->name('payment.cod');
    });
});

// Laborer-specific routes
Route::middleware(['auth', 'require.active.account', 'require.verification:full', 'is.laborer'])->group(function () {
    // Service area management
    Route::get('/service-areas', function () {
        return Inertia::render('service-areas');
    })->name('service-areas');

    // Service area API routes
    Route::prefix('api')->name('api.')->group(function () {
        Route::get('/service-areas', [ServiceAreaController::class, 'index'])->name('service-areas.index');
        Route::post('/service-areas', [ServiceAreaController::class, 'store'])->name('service-areas.store');
        Route::get('/service-areas/{serviceArea}', [ServiceAreaController::class, 'show'])->name('service-areas.show');
        Route::post('/service-areas/{serviceArea}', [ServiceAreaController::class, 'update'])->name('service-areas.update');
        Route::delete('/service-areas/{serviceArea}', [ServiceAreaController::class, 'destroy'])->name('service-areas.destroy');
        Route::get('/service-areas/search', [ServiceAreaController::class, 'search'])->name('service-areas.search');
    });

    // Bidding on jobs
    Route::post('/jobs/{job}/bids', [BidController::class, 'store'])->name('bids.store');
    Route::post('/bids/{bid}/withdraw', [BidController::class, 'withdraw'])->name('bids.withdraw');
    Route::get('/my-bids', [BidController::class, 'myBids'])->name('bids.my-bids');

    // Laborer bookings - UNIQUE NAME
    Route::get('/laborer/my-bookings', [BookingController::class, 'myBookings'])->name('bookings.laborer.my-bookings');
    Route::get('/laborer/bookings/{booking}', [BookingController::class, 'show'])->name('bookings.laborer.show');
    Route::post('/laborer/bookings/{booking}', [BookingController::class, 'update'])->name('bookings.laborer.update');
});

// Admin-specific routes
Route::middleware(['auth', 'require.active.account', 'require.verification:full', 'is.admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/jobs', [AdminController::class, 'jobs'])->name('jobs');
    Route::get('/laborers', [AdminController::class, 'laborers'])->name('laborers');
    Route::post('/laborers/{laborer}/approve', [AdminController::class, 'approveLaborer'])->name('laborers.approve');
    Route::post('/laborers/{laborer}/reject', [AdminController::class, 'rejectLaborer'])->name('laborers.reject');
    Route::get('/bookings', [AdminController::class, 'bookings'])->name('bookings');
    Route::get('/payments', [AdminController::class, 'payments'])->name('payments');
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');

    // Admin payment management
    Route::middleware(['api.csrf'])->prefix('api')->name('api.')->group(function () {
        Route::post('/payments/{payment}/refund', [PaymentController::class, 'refundPayment'])->name('payment.refund');
        Route::post('/payments/confirm', [PaymentController::class, 'confirmPayment'])->name('payment.confirm');
    });
});

// Stripe webhook route (no CSRF needed for webhooks)
Route::post('/stripe/webhook', [PaymentController::class, 'webhook'])->name('stripe.webhook');

// Legacy chatbot route (keeping for compatibility) with rate limiting
Route::post('/chatbot/reply', function(\Illuminate\Http\Request $request) {
    $message = escapeshellarg($request->input('message'));

    // Use full absolute path to your Python executable and script
    $pythonPath = 'C:\\Users\\saman\\AppData\\Local\\Programs\\Python\\Python312\\python.exe';
    $scriptPath = 'F:\\home-master\\chat-bot\\chatbot_infer.py';

    // Build command string carefully, wrap paths with quotes to handle spaces
    $command = "\"$pythonPath\" \"$scriptPath\" $message 2>&1";

    // Run the Python script
    $output = shell_exec($command);

    $reply = trim($output);

    return response()->json(['reply' => $reply]);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
