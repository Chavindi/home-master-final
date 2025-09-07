<?php

namespace App\Http\Controllers;

use App\Models\ServiceArea;
use App\Models\User;
use App\Services\LocationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class ServiceAreaController extends Controller
{
    protected $locationService;

    public function __construct(LocationService $locationService)
    {
        $this->locationService = $locationService;
    }

    public function index()
    {
        $user = Auth::user();
        
        if (!$user->isLaborer()) {
            return response()->json(['error' => 'Only laborers can manage service areas'], 403);
        }

        $areas = $user->serviceAreas()->get()->map(function ($area) {
            $geoJson = json_decode($area->coordinates, true);
            // Extract coordinates from GeoJSON for frontend compatibility
            $coordinates = $geoJson['coordinates'][0] ?? [];
            
            return [
                'id' => $area->id,
                'name' => $area->name,
                'description' => $area->description,
                'coordinates' => $coordinates,
                'radius' => $area->radius,
                'hourly_rate' => $area->hourly_rate,
                'working_hours' => json_decode($area->working_hours, true),
                'is_active' => $area->is_active,
            ];
        });

        return response()->json(['areas' => $areas]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isLaborer()) {
            return response()->json(['error' => 'Only laborers can manage service areas'], 403);
        }

        // Enhanced validation with GeoJSON format checking
        $validator = Validator::make($request->all(), [
            'areas' => 'required|array',
            'areas.*.name' => 'required|string|max:255',
            'areas.*.coordinates' => [
                'required',
                'array',
                'min:3',
                function ($attribute, $value, $fail) {
                    // Validate that coordinates are valid polygon coordinates
                    if (!is_array($value) || count($value) < 3) {
                        $fail('Coordinates must form a valid polygon with at least 3 points.');
                        return;
                    }
                    
                    // Check that each coordinate is a valid [lat, lng] pair
                    foreach ($value as $coord) {
                        if (!is_array($coord) || count($coord) !== 2) {
                            $fail('Each coordinate must be a [latitude, longitude] pair.');
                            return;
                        }
                        
                        if (!is_numeric($coord[0]) || !is_numeric($coord[1])) {
                            $fail('Coordinates must be numeric values.');
                            return;
                        }
                        
                        // Validate latitude range
                        if ($coord[0] < -90 || $coord[0] > 90) {
                            $fail('Latitude must be between -90 and 90 degrees.');
                            return;
                        }
                        
                        // Validate longitude range
                        if ($coord[1] < -180 || $coord[1] > 180) {
                            $fail('Longitude must be between -180 and 180 degrees.');
                            return;
                        }
                    }
                }
            ],
            'areas.*.hourly_rate' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Please check your input and try again',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            // Delete existing areas
            $user->serviceAreas()->delete();

            // Create new areas with sensible defaults
            $areas = [];
            foreach ($request->areas as $areaData) {
                // Convert coordinates to proper GeoJSON Polygon format
                $geoJsonPolygon = [
                    'type' => 'Polygon',
                    'coordinates' => [$areaData['coordinates']] // Wrap coordinates in array for GeoJSON Polygon
                ];
                
                $area = $user->serviceAreas()->create([
                    'name' => $areaData['name'],
                    'description' => $areaData['description'] ?? null,
                    'coordinates' => json_encode($geoJsonPolygon),
                    'radius' => $areaData['radius'] ?? 5,
                    'hourly_rate' => $areaData['hourly_rate'] ?? ($user->laborerProfile->hourly_rate ?? 0),
                    'working_hours' => json_encode($areaData['working_hours'] ?? [
                        'start' => '08:00',
                        'end' => '18:00',
                        'days' => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
                    ]),
                    'is_active' => $areaData['is_active'] ?? true,
                ]);

                $geoJson = json_decode($area->coordinates, true);
                $coordinates = $geoJson['coordinates'][0] ?? [];
                
                $areas[] = [
                    'id' => $area->id,
                    'name' => $area->name,
                    'description' => $area->description,
                    'coordinates' => $coordinates,
                    'radius' => $area->radius,
                    'hourly_rate' => $area->hourly_rate,
                    'working_hours' => json_decode($area->working_hours, true),
                    'is_active' => $area->is_active,
                ];
            }

            return response()->json([
                'message' => 'Service areas saved successfully! You can now receive job requests in these areas.',
                'areas' => $areas
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Something went wrong while saving your service areas. Please try again.'
            ], 500);
        }
    }

    public function search(Request $request)
    {
        // Simplified search with better error messages
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'max_rate' => 'nullable|numeric|min:0',
            'radius' => 'nullable|numeric|min:1|max:100',
            'skills' => 'nullable|string',
            'min_rating' => 'nullable|numeric|min:1|max:5',
            'min_experience' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Please provide a valid location to search for laborers'
            ], 422);
        }

        $latitude = $request->latitude;
        $longitude = $request->longitude;
        $maxRate = $request->max_rate;
        $searchRadius = $request->radius ?? 10;
        $skills = $request->skills ? explode(',', $request->skills) : [];
        $minRating = $request->min_rating;
        $minExperience = $request->min_experience;

        try {
            // Get all active service areas
            $query = ServiceArea::with(['user.laborerProfile', 'user.reviewsReceived'])
                ->where('is_active', true)
                ->whereHas('user', function ($q) {
                    $q->where('status', 'active')
                      ->whereHas('role', function($roleQuery) {
                          $roleQuery->where('name', 'laborer');
                      });
                });

            // Filter by max rate if provided
            if ($maxRate) {
                $query->where('hourly_rate', '<=', $maxRate);
            }

            $areas = $query->get();

            // Filter by distance and other criteria
            $nearbyAreas = $areas->filter(function ($area) use ($latitude, $longitude, $searchRadius, $skills, $minRating, $minExperience) {
                try {
                    $geoJson = json_decode($area->coordinates, true);
                    if (!$geoJson || !isset($geoJson['coordinates'][0])) {
                        return false;
                    }
                    
                    $coordinates = $geoJson['coordinates'][0];
                    
                    // Check if point is inside polygon
                    if ($this->locationService->pointInPolygon($latitude, $longitude, $coordinates)) {
                        return $this->meetsAdditionalCriteria($area, $skills, $minRating, $minExperience);
                    }

                    // Check distance to polygon boundary
                    $distance = $this->locationService->distanceToPolygon($latitude, $longitude, $coordinates);
                    if ($distance <= $searchRadius) {
                        return $this->meetsAdditionalCriteria($area, $skills, $minRating, $minExperience);
                    }

                    return false;
                } catch (\Exception $e) {
                    \Log::error("Error processing service area {$area->id}: " . $e->getMessage());
                    return false;
                }
            });

            // If no service areas found, try fallback to radius-based search
            if ($nearbyAreas->isEmpty()) {
                \Log::info("No service areas found for location ({$latitude}, {$longitude}), trying radius-based search");
                
                $fallbackLaborers = User::with(['laborerProfile', 'reviewsReceived'])
                    ->whereHas('role', fn($q) => $q->where('name', 'laborer'))
                    ->where('status', 'active')
                    ->whereNotNull('latitude')
                    ->whereNotNull('longitude')
                    ->whereRaw("
                        (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                        cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                        sin(radians(latitude)))) <= ?
                    ", [$latitude, $longitude, $latitude, $searchRadius])
                    ->get()
                    ->filter(function ($laborer) use ($skills, $minRating, $minExperience) {
                        return $this->meetsAdditionalCriteriaForLaborer($laborer, $skills, $minRating, $minExperience);
                    });

                $results = $fallbackLaborers->map(function ($laborer) use ($latitude, $longitude) {
                    $distance = $this->locationService->calculateDistance(
                        $latitude, $longitude,
                        $laborer->latitude, $laborer->longitude
                    );
                    
                    return [
                        'id' => $laborer->id,
                        'name' => 'General Service Area',
                        'description' => 'Laborer available in your area',
                        'hourly_rate' => $laborer->laborerProfile->hourly_rate ?? 0,
                        'working_hours' => $laborer->laborerProfile->working_hours ?? [],
                        'distance' => round($distance, 2),
                        'laborer' => [
                            'id' => $laborer->id,
                            'name' => $laborer->name,
                            'phone' => $laborer->phone,
                            'email' => $laborer->email,
                            'skills' => $laborer->laborerProfile->skills ?? [],
                            'experience_years' => $laborer->laborerProfile->experience_years ?? 0,
                            'bio' => $laborer->laborerProfile->bio ?? '',
                            'rating' => $laborer->getAverageRating(),
                            'total_reviews' => $laborer->getTotalReviews(),
                            'profile_complete' => $this->isProfileComplete($laborer),
                        ]
                    ];
                })->sortBy('distance');
            } else {
                $results = $nearbyAreas->map(function ($area) use ($latitude, $longitude) {
                    try {
                        $geoJson = json_decode($area->coordinates, true);
                        $coordinates = $geoJson['coordinates'][0] ?? [];
                        $distance = $this->locationService->distanceToPolygon($latitude, $longitude, $coordinates);
                        
                        return [
                            'id' => $area->id,
                            'name' => $area->name,
                            'description' => $area->description,
                            'hourly_rate' => $area->hourly_rate,
                            'working_hours' => json_decode($area->working_hours, true),
                            'distance' => round($distance, 2),
                            'laborer' => [
                                'id' => $area->user->id,
                                'name' => $area->user->name,
                                'phone' => $area->user->phone,
                                'email' => $area->user->email,
                                'skills' => $area->user->laborerProfile->skills ?? [],
                                'experience_years' => $area->user->laborerProfile->experience_years ?? 0,
                                'bio' => $area->user->laborerProfile->bio ?? '',
                                'rating' => $area->user->getAverageRating(),
                                'total_reviews' => $area->user->getTotalReviews(),
                                'profile_complete' => $this->isProfileComplete($area->user),
                            ]
                        ];
                    } catch (\Exception $e) {
                        \Log::error("Error processing area result: " . $e->getMessage());
                        return null;
                    }
                })->filter()->sortBy('distance');
            }

            $message = $this->generateSearchMessage($results->count(), $searchRadius);

            return response()->json([
                'areas' => $results->values(),
                'total' => $results->count(),
                'message' => $message,
                'search_radius' => $searchRadius,
                'filters_applied' => [
                    'max_rate' => $maxRate,
                    'skills' => $skills,
                    'min_rating' => $minRating,
                    'min_experience' => $minExperience,
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Service area search error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Unable to search for laborers at the moment. Please try again later.'
            ], 500);
        }
    }

    /**
     * Display the specified service area.
     */
    public function show(ServiceArea $serviceArea)
    {
        $user = Auth::user();
        
        if (!$user->isLaborer()) {
            return response()->json(['error' => 'Only laborers can view service areas'], 403);
        }

        if ($serviceArea->user_id !== $user->id) {
            return response()->json(['error' => 'You can only view your own service areas'], 403);
        }

        $geoJson = json_decode($serviceArea->coordinates, true);
        $coordinates = $geoJson['coordinates'][0] ?? [];
        
        return response()->json([
            'area' => [
                'id' => $serviceArea->id,
                'name' => $serviceArea->name,
                'description' => $serviceArea->description,
                'coordinates' => $coordinates,
                'radius' => $serviceArea->radius,
                'hourly_rate' => $serviceArea->hourly_rate,
                'working_hours' => json_decode($serviceArea->working_hours, true),
                'is_active' => $serviceArea->is_active,
            ]
        ]);
    }

    /**
     * Update the specified service area.
     */
    public function update(Request $request, ServiceArea $serviceArea)
    {
        $user = Auth::user();
        
        if (!$user->isLaborer()) {
            return response()->json(['error' => 'Only laborers can manage service areas'], 403);
        }

        if ($serviceArea->user_id !== $user->id) {
            return response()->json(['error' => 'You can only update your own service areas'], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'coordinates' => [
                'required',
                'array',
                'min:3',
                function ($attribute, $value, $fail) {
                    if (!is_array($value) || count($value) < 3) {
                        $fail('Coordinates must form a valid polygon with at least 3 points.');
                        return;
                    }
                    
                    foreach ($value as $coord) {
                        if (!is_array($coord) || count($coord) !== 2) {
                            $fail('Each coordinate must be a [latitude, longitude] pair.');
                            return;
                        }
                        
                        if (!is_numeric($coord[0]) || !is_numeric($coord[1])) {
                            $fail('Coordinates must be numeric values.');
                            return;
                        }
                        
                        if ($coord[0] < -90 || $coord[0] > 90) {
                            $fail('Latitude must be between -90 and 90 degrees.');
                            return;
                        }
                        
                        if ($coord[1] < -180 || $coord[1] > 180) {
                            $fail('Longitude must be between -180 and 180 degrees.');
                            return;
                        }
                    }
                }
            ],
            'radius' => 'nullable|numeric|min:0.1|max:100',
            'hourly_rate' => 'nullable|numeric|min:0',
            'working_hours' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Please check your input and try again',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            $geoJsonPolygon = [
                'type' => 'Polygon',
                'coordinates' => [$request->coordinates]
            ];

            $serviceArea->update([
                'name' => $request->name,
                'description' => $request->description,
                'coordinates' => json_encode($geoJsonPolygon),
                'radius' => $request->radius ?? 5,
                'hourly_rate' => $request->hourly_rate,
                'working_hours' => $request->working_hours ? json_encode($request->working_hours) : null,
                'is_active' => $request->has('is_active') ? $request->is_active : $serviceArea->is_active,
            ]);

            $geoJson = json_decode($serviceArea->coordinates, true);
            $coordinates = $geoJson['coordinates'][0] ?? [];
            
            return response()->json([
                'message' => 'Service area updated successfully!',
                'area' => [
                    'id' => $serviceArea->id,
                    'name' => $serviceArea->name,
                    'description' => $serviceArea->description,
                    'coordinates' => $coordinates,
                    'radius' => $serviceArea->radius,
                    'hourly_rate' => $serviceArea->hourly_rate,
                    'working_hours' => json_decode($serviceArea->working_hours, true),
                    'is_active' => $serviceArea->is_active,
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating service area: ' . $e->getMessage());
            return response()->json([
                'error' => 'Something went wrong while updating your service area. Please try again.'
            ], 500);
        }
    }

    /**
     * Remove the specified service area.
     */
    public function destroy(ServiceArea $serviceArea)
    {
        $user = Auth::user();
        
        if (!$user->isLaborer()) {
            return response()->json(['error' => 'Only laborers can manage service areas'], 403);
        }

        if ($serviceArea->user_id !== $user->id) {
            return response()->json(['error' => 'You can only delete your own service areas'], 403);
        }

        try {
            $serviceArea->delete();
            
            return response()->json([
                'message' => 'Service area deleted successfully!'
            ]);

        } catch (\Exception $e) {
            Log::error('Error deleting service area: ' . $e->getMessage());
            return response()->json([
                'error' => 'Something went wrong while deleting your service area. Please try again.'
            ], 500);
        }
    }

    /**
     * Check if laborer meets additional search criteria
     */
    private function meetsAdditionalCriteria($area, $skills, $minRating, $minExperience)
    {
        $user = $area->user;
        $profile = $user->laborerProfile;

        // Check skills
        if (!empty($skills)) {
            $userSkills = $profile->skills ?? [];
            $hasRequiredSkills = !empty(array_intersect($skills, $userSkills));
            if (!$hasRequiredSkills) {
                return false;
            }
        }

        // Check minimum rating
        if ($minRating) {
            $averageRating = $user->getAverageRating();
            if ($averageRating < $minRating) {
                return false;
            }
        }

        // Check minimum experience
        if ($minExperience) {
            $experienceYears = $profile->experience_years ?? 0;
            if ($experienceYears < $minExperience) {
                return false;
            }
        }

        return true;
    }

    /**
     * Check if laborer meets additional search criteria (for fallback search)
     */
    private function meetsAdditionalCriteriaForLaborer($laborer, $skills, $minRating, $minExperience)
    {
        $profile = $laborer->laborerProfile;

        // Check skills
        if (!empty($skills)) {
            $userSkills = $profile->skills ?? [];
            $hasRequiredSkills = !empty(array_intersect($skills, $userSkills));
            if (!$hasRequiredSkills) {
                return false;
            }
        }

        // Check minimum rating
        if ($minRating) {
            $averageRating = $laborer->getAverageRating();
            if ($averageRating < $minRating) {
                return false;
            }
        }

        // Check minimum experience
        if ($minExperience) {
            $experienceYears = $profile->experience_years ?? 0;
            if ($experienceYears < $minExperience) {
                return false;
            }
        }

        return true;
    }

    /**
     * Check if laborer profile is complete
     */
    private function isProfileComplete($user)
    {
        $profile = $user->laborerProfile;
        
        return !empty($profile->skills) && 
               !empty($profile->experience_years) && 
               !empty($profile->bio) &&
               $profile->id_verified;
    }

    /**
     * Generate user-friendly search message
     */
    private function generateSearchMessage($count, $radius)
    {
        if ($count === 0) {
            return "No laborers found in your area. Try expanding your search radius (currently {$radius}km) or check back later.";
        } elseif ($count === 1) {
            return "Found 1 laborer in your area!";
        } else {
            return "Found {$count} laborers in your area!";
        }
    }

    /**
     * Get service areas for a specific location (for job posting)
     */
    public function getServiceAreasForLocation(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Please provide valid location coordinates'
            ], 422);
        }

        try {
            $latitude = $request->latitude;
            $longitude = $request->longitude;

            // Find service areas that include this location
            $serviceAreas = ServiceArea::with(['user.laborerProfile'])
                ->where('is_active', true)
                ->whereHas('user', function ($q) {
                    $q->where('status', 'active');
                })
                ->get()
                ->filter(function ($area) use ($latitude, $longitude) {
                    $geoJson = json_decode($area->coordinates, true);
                    $coordinates = $geoJson['coordinates'][0] ?? [];
                    return $this->locationService->pointInPolygon($latitude, $longitude, $coordinates);
                })
                ->map(function ($area) {
                    return [
                        'laborer_id' => $area->user->id,
                        'laborer_name' => $area->user->name,
                        'hourly_rate' => $area->hourly_rate,
                        'working_hours' => json_decode($area->working_hours, true),
                    ];
                });

            return response()->json([
                'service_areas' => $serviceAreas,
                'total_laborers' => $serviceAreas->count(),
                'message' => $serviceAreas->count() > 0 
                    ? "Found {$serviceAreas->count()} laborer(s) who can work in this area"
                    : "No laborers available in this area"
            ]);

        } catch (\Exception $e) {
            \Log::error('Get service areas error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Unable to check service areas for this location'
            ], 500);
        }
    }

    /**
     * Get recommended service areas for a laborer based on their location
     */
    public function getRecommendedAreas(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isLaborer()) {
            return response()->json(['error' => 'Only laborers can get recommended areas'], 403);
        }

        try {
            $latitude = $user->latitude ?? $request->latitude;
            $longitude = $user->longitude ?? $request->longitude;

            if (!$latitude || !$longitude) {
                return response()->json([
                    'error' => 'Please set your location first to get recommended service areas'
                ], 400);
            }

            // Generate recommended areas around the laborer's location
            $recommendations = [
                [
                    'name' => 'My Home Area',
                    'description' => '5km radius around your home',
                    'radius' => 5,
                    'coordinates' => $this->generateCircleCoordinates($latitude, $longitude, 5)
                ],
                [
                    'name' => 'My Neighborhood',
                    'description' => '10km radius around your home',
                    'radius' => 10,
                    'coordinates' => $this->generateCircleCoordinates($latitude, $longitude, 10)
                ],
                [
                    'name' => 'My City',
                    'description' => '20km radius around your home',
                    'radius' => 20,
                    'coordinates' => $this->generateCircleCoordinates($latitude, $longitude, 20)
                ]
            ];

            return response()->json([
                'recommendations' => $recommendations,
                'message' => 'Here are some recommended service areas based on your location'
            ]);

        } catch (\Exception $e) {
            \Log::error('Get recommended areas error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Unable to generate recommended areas'
            ], 500);
        }
    }

    /**
     * Generate circle coordinates for a given center and radius
     */
    private function generateCircleCoordinates($lat, $lng, $radiusKm)
    {
        $coordinates = [];
        $points = 16;
        
        for ($i = 0; $i < $points; $i++) {
            $angle = ($i * 360) / $points;
            $radian = ($angle * M_PI) / 180;
            $latOffset = ($radiusKm / 111.32) * cos($radian);
            $lngOffset = ($radiusKm / (111.32 * cos($lat * M_PI / 180))) * sin($radian);
            $coordinates[] = [$lat + $latOffset, $lng + $lngOffset];
        }
        
        return $coordinates;
    }
}
