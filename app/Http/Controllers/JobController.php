<?php

namespace App\Http\Controllers;

use App\Models\Job;
use App\Models\User;
use App\Models\ServiceArea;
use App\Services\LocationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class JobController extends Controller
{
    protected $locationService;

    public function __construct(LocationService $locationService)
    {
        $this->locationService = $locationService;
    }

    public function index(Request $request)
    {
        $user = Auth::user();
        $query = Job::with(['customer'])
            ->where('status', 'open');

        // If user is a laborer, filter jobs by their service areas
        if ($user && $user->isLaborer()) {
            $query = $this->filterJobsByServiceAreas($query, $user);
        } else {
            // For customers or guests, use location-based search
            if ($request->latitude && $request->longitude) {
                $lat = $request->latitude;
                $lng = $request->longitude;
                $radius = $request->radius ?? 10; // Default 10km radius

                $query->whereRaw("
                    (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
                    cos(radians(longitude) - radians(?)) + sin(radians(?)) *
                    sin(radians(latitude)))) <= ?
                ", [$lat, $lng, $lat, $radius]);
            }
        }

        // Skill-based search
        if ($request->skills) {
            $skills = explode(',', $request->skills);
            $query->whereJsonContains('required_skills', $skills);
        }

        // Budget filter
        if ($request->budget_min) {
            $query->where('budget_max', '>=', $request->budget_min);
        }
        if ($request->budget_max) {
            $query->where('budget_min', '<=', $request->budget_max);
        }

        // Urgency filter
        if ($request->urgency) {
            $query->where('urgency', $request->urgency);
        }

        $jobs = $query->latest()->paginate(20);

        // Add distance information for each job
        if ($user && $user->isLaborer()) {
            $jobs->getCollection()->transform(function ($job) use ($user) {
                $job->distance = $this->calculateJobDistance($job, $user);
                return $job;
            });
        }

        return Inertia::render('jobs/index', [
            'jobs' => $jobs,
            'filters' => $request->only(['latitude', 'longitude', 'radius', 'skills', 'budget_min', 'budget_max', 'urgency']),
            'userType' => $user ? $user->role->name : 'guest',
        ]);
    }

    /**
     * Filter jobs by laborer's service areas
     */
    private function filterJobsByServiceAreas($query, $user)
    {
        // Get user's active service areas
        $serviceAreas = $user->serviceAreas()->where('is_active', true)->get();

        if ($serviceAreas->isEmpty()) {
            // If no service areas defined, return empty result
            \Log::info("User {$user->id} has no active service areas defined");
            return $query->whereRaw('1 = 0'); // Force empty result
        }

        $jobIds = collect();

        foreach ($serviceAreas as $area) {
            try {
                // Coordinates are now stored as complete GeoJSON objects
                $geoJson = $area->coordinates;

                // Validate GeoJSON structure
                if (empty($geoJson)) {
                    \Log::warning("Empty coordinates for service area {$area->id}");
                    continue;
                }

                // Validate GeoJSON format
                $geoJsonData = json_decode($geoJson, true);
                if (!is_array($geoJsonData) || !isset($geoJsonData['type']) || $geoJsonData['type'] !== 'Polygon') {
                    \Log::warning("Invalid GeoJSON format for service area {$area->id}: " . $geoJson);
                    continue;
                }

                // Use manual polygon point-in-polygon check for better reliability
                $areaJobIds = Job::where('status', 'open')
                    ->whereNotNull('latitude')
                    ->whereNotNull('longitude')
                    ->get()
                    ->filter(function($job) use ($geoJsonData) {
                        if (!isset($geoJsonData['coordinates'][0])) {
                            return false;
                        }
                        $coordinates = $geoJsonData['coordinates'][0];
                        return $this->locationService->pointInPolygon(
                            $job->latitude,
                            $job->longitude,
                            $coordinates
                        );
                    })
                    ->pluck('id');

                $jobIds = $jobIds->merge($areaJobIds);

            } catch (\Exception $e) {
                \Log::error("Error processing service area {$area->id}: " . $e->getMessage());
                continue;
            }
        }

        // If no jobs found in any service area, return empty result
        if ($jobIds->isEmpty()) {
            \Log::info("No jobs found within service areas for user {$user->id}");
            return $query->whereRaw('1 = 0');
        }

        return $query->whereIn('id', $jobIds->unique());
    }

    /**
     * Get available laborers for a specific location and skills
     */
    private function getAvailableLaborersForLocation($latitude, $longitude, $requiredSkills = [])
    {
        $query = User::with(['role', 'laborerProfile', 'serviceAreas'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
            ->where('status', 'active');

        // Find laborers whose service areas include this location
        $laborersInServiceAreas = collect();

        // Use manual point-in-polygon check for better reliability
        $serviceAreas = ServiceArea::where('is_active', true)->get();
        $laborersInServiceAreas = $serviceAreas->filter(function ($area) use ($latitude, $longitude) {
            try {
                $geoJson = json_decode($area->coordinates, true);
                if (!$geoJson || !isset($geoJson['coordinates'][0])) {
                    return false;
                }
                $coordinates = $geoJson['coordinates'][0];
                return $this->locationService->pointInPolygon($latitude, $longitude, $coordinates);
            } catch (\Exception $e) {
                \Log::error("Error checking service area {$area->id}: " . $e->getMessage());
                return false;
            }
        })->pluck('user_id');

        // If no laborers found in service areas, also check for laborers within radius
        if ($laborersInServiceAreas->isEmpty()) {
            // Fallback to radius-based search for laborers with location but no service areas
            $laborersInRadius = User::whereHas('role', fn($q) => $q->where('name', 'laborer'))
                ->where('status', 'active')
                ->whereNotNull('latitude')
                ->whereNotNull('longitude')
                ->whereRaw("
                    (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
                    cos(radians(longitude) - radians(?)) + sin(radians(?)) *
                    sin(radians(latitude)))) <= ?
                ", [$latitude, $longitude, $latitude, 10]) // 10km default radius
                ->pluck('id');

            $laborersInServiceAreas = $laborersInRadius;
        }

        $query->whereIn('id', $laborersInServiceAreas);

        // Filter by skills if provided
        if (!empty($requiredSkills)) {
            $query->whereHas('laborerProfile', function($q) use ($requiredSkills) {
                $q->whereJsonContains('skills', $requiredSkills);
            });
        }

        return $query->get();
    }

    /**
     * Calculate distance between job and laborer
     */
    private function calculateJobDistance($job, $user)
    {
        if (!$job->latitude || !$job->longitude || !$user->hasLocation()) {
            return null;
        }

        return $this->locationService->calculateDistance(
            $user->latitude,
            $user->longitude,
            $job->latitude,
            $job->longitude
        );
    }

    public function create()
    {
        return Inertia::render('jobs/create');
    }

    public function store(Request $request)
    {

        // Log incoming request data for debugging
        \Log::info('Job creation request data:', $request->all());

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|min:10',
            'location' => 'required|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'urgency' => 'required|in:low,medium,high,urgent',
            'budget_min' => 'nullable|numeric|min:0',
            'budget_max' => 'nullable|numeric|min:0|gte:budget_min',
            'budget_type' => 'required|in:fixed,hourly,negotiable',
            'preferred_date' => 'nullable|date|after:today',
            'preferred_time' => 'nullable|date_format:H:i',
            'required_skills' => 'nullable|array',
            'photos.*' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120', // 5MB max
        ]);

        // Geocode location if coordinates not provided
        if (!$request->latitude || !$request->longitude) {
            $geocoded = $this->locationService->geocode($request->location);
            if ($geocoded) {
                $request->merge([
                    'latitude' => $geocoded['latitude'],
                    'longitude' => $geocoded['longitude'],
                ]);
            }
        }

        // Check if there are any laborers available for this location
        $hasAvailableLaborers = true;
        if ($request->latitude && $request->longitude) {
            $availableLaborers = $this->getAvailableLaborersForLocation(
                $request->latitude,
                $request->longitude,
                $request->required_skills ?? []
            );

            \Log::info('Available laborers check:', [
                'latitude' => $request->latitude,
                'longitude' => $request->longitude,
                'required_skills' => $request->required_skills ?? [],
                'laborers_count' => $availableLaborers->count(),
                'laborers' => $availableLaborers->pluck('id', 'name')->toArray()
            ]);

            if ($availableLaborers->isEmpty()) {
                $hasAvailableLaborers = false;
            }
        }

        // Handle photo uploads
        $photoPaths = [];
        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $photo) {
                $path = $photo->store('job-photos', 'public');
                $photoPaths[] = $path;
                \Log::info('Photo stored:', [
                    'original_name' => $photo->getClientOriginalName(),
                    'stored_path' => $path,
                    'full_url' => asset('file-storage/' . $path)
                ]);
            }
        }

        $job = Job::create([
            'customer_id' => Auth::id(),
            'title' => $request->title,
            'description' => $request->description,
            'location' => $request->location,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'urgency' => $request->urgency,
            'budget_min' => $request->budget_min,
            'budget_max' => $request->budget_max,
            'budget_type' => $request->budget_type,
            'preferred_date' => $request->preferred_date,
            'preferred_time' => $request->preferred_time,
            'required_skills' => $request->required_skills,
            'photos' => $photoPaths,
            'status' => 'open',
        ]);

        // Prepare redirect response
        $redirectResponse = redirect()->route('jobs.show', $job);

        if (!$hasAvailableLaborers) {
            \Log::info('No laborers available, setting warning message');
            $redirectResponse->with('warning', 'No laborers are currently available in your area for the required skills. Your job will still be posted and laborers may add your area to their service coverage.');
        } else {
            \Log::info('Laborers available, setting success message');
            $redirectResponse->with('success', 'Job posted successfully! Laborers in your area will be notified.');
        }

        return $redirectResponse;
    }

    public function show(Job $job)
    {
        $user = Auth::user();

        // Check if laborer can bid on this job
        $canBid = false;
        $bidError = null;

        if ($user && $user->isLaborer()) {
            $canBid = $this->canLaborerBidOnJob($user, $job);
            if (!$canBid) {
                $bidError = 'This job is outside your service area. Please update your service areas to bid on this job.';
            }
        }

        $job->load(['customer', 'bids.laborer.laborerProfile']);

        return Inertia::render('jobs/show', [
            'job' => $job,
            'canBid' => $canBid,
            'bidError' => $bidError,
            'userType' => $user ? $user->role->name : 'guest',
        ]);
    }

    public function edit(Job $job)
    {
        if ($job->customer_id !== Auth::id()) {
            abort(403);
        }

        return Inertia::render('jobs/edit', [
            'job' => $job,
        ]);
    }

    /**
     * Check if laborer can bid on a job based on service areas
     */
    private function canLaborerBidOnJob($laborer, $job)
    {
        if (!$job->latitude || !$job->longitude) {
            return true; // Allow bidding if job location is not specified
        }

        $serviceAreas = $laborer->serviceAreas()->where('is_active', true)->get();

        if ($serviceAreas->isEmpty()) {
            return false; // No service areas defined
        }

        foreach ($serviceAreas as $area) {
            try {
                $geoJson = json_decode($area->coordinates, true);
                if (!$geoJson || !isset($geoJson['coordinates'][0])) {
                    \Log::warning("Invalid coordinates format for service area {$area->id}");
                    continue;
                }

                $coordinates = $geoJson['coordinates'][0];

                // Validate coordinates array
                if (empty($coordinates) || count($coordinates) < 3) {
                    \Log::warning("Insufficient coordinates for service area {$area->id}");
                    continue;
                }

                if ($this->locationService->pointInPolygon(
                    $job->latitude,
                    $job->longitude,
                    $coordinates
                )) {
                    return true; // Job is within this service area
                }
            } catch (\Exception $e) {
                \Log::error("Error checking service area for job {$job->id}: " . $e->getMessage());
                continue;
            }
        }

        return false; // Job is not within any service area
    }

    public function update(Request $request, Job $job)
    {
        if ($job->customer_id !== Auth::id()) {
            abort(403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|min:10',
            'location' => 'required|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'urgency' => 'required|in:low,medium,high,urgent',
            'budget_min' => 'nullable|numeric|min:0',
            'budget_max' => 'nullable|numeric|min:0|gte:budget_min',
            'budget_type' => 'required|in:fixed,hourly,negotiable',
            'preferred_date' => 'nullable|date|after:today',
            'preferred_time' => 'nullable|date_format:H:i',
            'required_skills' => 'nullable|array',
            'photos.*' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120', // 5MB max
        ]);

        // Geocode location if coordinates not provided
        if (!$request->latitude || !$request->longitude) {
            $geocoded = $this->locationService->geocode($request->location);
            if ($geocoded) {
                $request->merge([
                    'latitude' => $geocoded['latitude'],
                    'longitude' => $geocoded['longitude'],
                ]);
            }
        }

        // Handle photo uploads
        $updateData = $request->only([
            'title', 'description', 'location', 'latitude', 'longitude',
            'urgency', 'budget_min', 'budget_max', 'budget_type',
            'preferred_date', 'preferred_time', 'required_skills',
        ]);

        if ($request->hasFile('photos')) {
            $photoPaths = [];
            foreach ($request->file('photos') as $photo) {
                $path = $photo->store('job-photos', 'public');
                $photoPaths[] = $path;
            }

            // Merge with existing photos if any
            $existingPhotos = $job->photos ?? [];
            $updateData['photos'] = array_merge($existingPhotos, $photoPaths);
        }

        $job->update($updateData);

        return redirect()->route('jobs.show', $job)
            ->with('success', 'Job updated successfully!');
    }

    public function destroy(Job $job)
    {
        if ($job->customer_id !== Auth::id()) {
            abort(403);
        }

        $job->update(['status' => 'cancelled']);

        return redirect()->route('jobs.index')
            ->with('success', 'Job cancelled successfully!');
    }

    public function searchLaborers(Request $request)
    {
        $query = User::with(['role', 'laborerProfile', 'serviceAreas'])
            ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
            ->where('status', 'active');

        // Location-based search with service area filtering
        if ($request->latitude && $request->longitude) {
            $lat = $request->latitude;
            $lng = $request->longitude;
            $radius = $request->radius ?? 10;

            // Find laborers whose service areas include this location
            $laborersInServiceAreas = collect();

            // Use manual point-in-polygon check for better reliability
            $serviceAreas = ServiceArea::where('is_active', true)->get();
            $laborersInServiceAreas = $serviceAreas->filter(function ($area) use ($lat, $lng) {
                try {
                    $geoJson = json_decode($area->coordinates, true);
                    if (!$geoJson || !isset($geoJson['coordinates'][0])) {
                        return false;
                    }
                    $coordinates = $geoJson['coordinates'][0];
                    return $this->locationService->pointInPolygon($lat, $lng, $coordinates);
                } catch (\Exception $e) {
                    \Log::error("Error checking service area {$area->id}: " . $e->getMessage());
                    return false;
                }
            })->pluck('user_id');

            // If no laborers found in service areas, also check for laborers within radius
            if ($laborersInServiceAreas->isEmpty()) {
                // Fallback to radius-based search for laborers with location but no service areas
                $laborersInRadius = User::whereHas('role', fn($q) => $q->where('name', 'laborer'))
                    ->where('status', 'active')
                    ->whereNotNull('latitude')
                    ->whereNotNull('longitude')
                    ->whereRaw("
                        (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
                        cos(radians(longitude) - radians(?)) + sin(radians(?)) *
                        sin(radians(latitude)))) <= ?
                    ", [$lat, $lng, $lat, $radius])
                    ->pluck('id');

                $laborersInServiceAreas = $laborersInRadius;
            }

            $query->whereIn('id', $laborersInServiceAreas);
        }

        // Skill-based search
        if ($request->skills) {
            $skills = explode(',', $request->skills);
            $query->whereHas('laborerProfile', function($q) use ($skills) {
                $q->whereJsonContains('skills', $skills);
            });
        }

        // Rating filter
        if ($request->min_rating) {
            $query->whereHas('reviewsReceived', function($q) use ($request) {
                $q->havingRaw('AVG(rating) >= ?', [$request->min_rating]);
            });
        }

        // Experience filter
        if ($request->min_experience) {
            $query->whereHas('laborerProfile', function($q) use ($request) {
                $q->where('experience_years', '>=', $request->min_experience);
            });
        }

        $laborers = $query->withAvg('reviewsReceived', 'rating')
            ->withCount('reviewsReceived')
            ->latest()
            ->paginate(20);

        // Transform the data to ensure proper types for frontend
        $laborers->getCollection()->transform(function ($laborer) {
            $laborer->reviews_received_avg_rating = $laborer->reviews_received_avg_rating ?? 0.0;
            $laborer->reviews_received_count = $laborer->reviews_received_count ?? 0;
            return $laborer;
        });

        return Inertia::render('laborers/search', [
            'laborers' => $laborers,
            'filters' => $request->only(['latitude', 'longitude', 'radius', 'skills', 'min_rating', 'min_experience']),
        ]);
    }

    public function myJobs(Request $request)
    {
        $user = Auth::user();

        $query = Job::with(['bids.laborer'])
            ->where('customer_id', $user->id);

        // Filter by status if provided
        if ($request->status) {
            $query->where('status', $request->status);
        }

        $jobs = $query->latest()->paginate(20);

        // Calculate stats for the customer's jobs
        $stats = [
            'total_jobs' => Job::where('customer_id', $user->id)->count(),
            'active_jobs' => Job::where('customer_id', $user->id)->where('status', 'open')->count(),
            'completed_jobs' => Job::where('customer_id', $user->id)->where('status', 'completed')->count(),
            'total_spent' => 0, // Default value
        ];

        // Calculate total spent from completed jobs with bookings
        try {
            $totalSpent = Job::where('customer_id', $user->id)
                ->where('status', 'completed')
                ->join('bookings', 'jobs.id', '=', 'bookings.job_id')
                ->sum('bookings.agreed_amount');

            $stats['total_spent'] = $totalSpent ?? 0;
        } catch (\Exception $e) {
            \Log::warning("Could not calculate total spent for user {$user->id}: " . $e->getMessage());
            $stats['total_spent'] = 0;
        }

        return Inertia::render('jobs/my-jobs', [
            'jobs' => $jobs,
            'stats' => $stats,
            'filters' => $request->only(['status']),
        ]);
    }
}



