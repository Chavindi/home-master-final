<?php

namespace App\Http\Controllers;

use App\Services\LocationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LocationController extends Controller
{
    protected LocationService $locationService;

    public function __construct(LocationService $locationService)
    {
        $this->locationService = $locationService;
    }

    /**
     * Get location suggestions for autocomplete
     */
    public function suggestions(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:3|max:100',
        ]);

        $query = $request->get('q');
        $suggestions = $this->locationService->getLocationSuggestions($query);

        return response()->json([
            'suggestions' => $suggestions,
        ]);
    }

    /**
     * Geocode an address to get coordinates
     */
    public function geocode(Request $request): JsonResponse
    {
        $request->validate([
            'address' => 'required|string|min:3|max:255',
        ]);

        $address = $request->get('address');
        $result = $this->locationService->geocode($address);

        if (!$result) {
            return response()->json([
                'error' => 'Unable to geocode the provided address',
            ], 422);
        }

        return response()->json($result);
    }

    /**
     * Reverse geocode coordinates to get address
     */
    public function reverseGeocode(Request $request): JsonResponse
    {
        $request->validate([
            'lat' => 'required|numeric|between:-90,90',
            'lng' => 'required|numeric|between:-180,180',
        ]);

        $latitude = (float) $request->get('lat');
        $longitude = (float) $request->get('lng');
        
        $result = $this->locationService->reverseGeocode($latitude, $longitude);

        if (!$result) {
            return response()->json([
                'error' => 'Unable to reverse geocode the provided coordinates',
            ], 422);
        }

        return response()->json($result);
    }
}
