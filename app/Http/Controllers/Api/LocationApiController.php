<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ServiceArea;
use App\Models\User;
use App\Services\LocationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class LocationApiController extends Controller
{
    protected $locationService;

    public function __construct(LocationService $locationService)
    {
        $this->locationService = $locationService;
    }

    /**
     * Geocode an address to coordinates
     */
    public function geocode(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'address' => 'required|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => 'Please provide a valid address',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $address = $request->get('address');
            $result = $this->locationService->geocode($address);

            if ($result) {
                return response()->json([
                    'success' => true,
                    'data' => $result
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'error' => 'Unable to geocode the provided address'
                ], 404);
            }
        } catch (\Exception $e) {
            \Log::error('Geocoding API error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Geocoding service temporarily unavailable'
            ], 500);
        }
    }

    /**
     * Reverse geocode coordinates to address
     */
    public function reverseGeocode(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => 'Please provide valid coordinates',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $latitude = (float) $request->get('latitude');
            $longitude = (float) $request->get('longitude');
            $result = $this->locationService->reverseGeocode($latitude, $longitude);

            if ($result) {
                return response()->json([
                    'success' => true,
                    'data' => $result
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'error' => 'Unable to reverse geocode the provided coordinates'
                ], 404);
            }
        } catch (\Exception $e) {
            \Log::error('Reverse geocoding API error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Reverse geocoding service temporarily unavailable'
            ], 500);
        }
    }

    /**
     * Get location suggestions for autocomplete
     */
    public function getSuggestions(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'q' => 'required|string|min:2|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => 'Please provide a valid search query',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $query = $request->get('q');
            $suggestions = $this->locationService->getLocationSuggestions($query);

            return response()->json([
                'success' => true,
                'data' => $suggestions
            ]);
        } catch (\Exception $e) {
            \Log::error('Location suggestions API error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Location suggestions service temporarily unavailable'
            ], 500);
        }
    }

    /**
     * Get service areas for a specific location
     */
    public function getServiceAreasForLocation(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => 'Please provide valid coordinates',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $latitude = (float) $request->get('latitude');
            $longitude = (float) $request->get('longitude');

            // Find service areas that include this location
            $serviceAreas = ServiceArea::with(['user.laborerProfile'])
                ->where('is_active', true)
                ->whereHas('user', function ($q) {
                    $q->where('status', 'active');
                })
                ->get()
                ->filter(function ($area) use ($latitude, $longitude) {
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
                })
                ->map(function ($area) {
                    return [
                        'laborer_id' => $area->user->id,
                        'laborer_name' => $area->user->name,
                        'service_area_name' => $area->name,
                        'hourly_rate' => $area->hourly_rate,
                        'working_hours' => json_decode($area->working_hours, true),
                        'skills' => $area->user->laborerProfile->skills ?? [],
                        'experience_years' => $area->user->laborerProfile->experience_years ?? 0,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $serviceAreas->values(),
                'total' => $serviceAreas->count(),
                'message' => $serviceAreas->count() > 0 
                    ? "Found {$serviceAreas->count()} laborer(s) who can work in this area"
                    : "No laborers available in this area"
            ]);

        } catch (\Exception $e) {
            \Log::error('Get service areas API error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Unable to check service areas for this location'
            ], 500);
        }
    }

    /**
     * Validate if a location is within a laborer's service area
     */
    public function validateServiceArea(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'laborer_id' => 'required|exists:users,id',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => 'Please provide valid parameters',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $laborerId = $request->get('laborer_id');
            $latitude = (float) $request->get('latitude');
            $longitude = (float) $request->get('longitude');

            $laborer = User::with(['serviceAreas'])->find($laborerId);
            
            if (!$laborer || !$laborer->isLaborer()) {
                return response()->json([
                    'success' => false,
                    'error' => 'Laborer not found'
                ], 404);
            }

            $serviceAreas = $laborer->serviceAreas()->where('is_active', true)->get();
            
            if ($serviceAreas->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'data' => [
                        'is_in_service_area' => false,
                        'message' => 'Laborer has no active service areas defined'
                    ]
                ]);
            }

            $isInServiceArea = false;
            $matchingAreas = [];

            foreach ($serviceAreas as $area) {
                try {
                    $geoJson = json_decode($area->coordinates, true);
                    if (!$geoJson || !isset($geoJson['coordinates'][0])) {
                        continue;
                    }
                    
                    $coordinates = $geoJson['coordinates'][0];
                    
                    if ($this->locationService->pointInPolygon($latitude, $longitude, $coordinates)) {
                        $isInServiceArea = true;
                        $matchingAreas[] = [
                            'id' => $area->id,
                            'name' => $area->name,
                            'hourly_rate' => $area->hourly_rate,
                        ];
                    }
                } catch (\Exception $e) {
                    \Log::error("Error validating service area {$area->id}: " . $e->getMessage());
                    continue;
                }
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'is_in_service_area' => $isInServiceArea,
                    'matching_areas' => $matchingAreas,
                    'message' => $isInServiceArea 
                        ? 'Location is within laborer\'s service area'
                        : 'Location is outside laborer\'s service area'
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Validate service area API error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Unable to validate service area'
            ], 500);
        }
    }
}
