<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class LocationService
{
    /**
     * Geocode an address to get coordinates
     */
    public function geocode(string $address): ?array
    {
        $cacheKey = 'geocode_' . md5($address);

        return Cache::remember($cacheKey, 3600, function () use ($address) {
            try {
                $response = Http::withOptions([
                    'verify' => false,
                    'timeout' => 30,
                ])->withHeaders([
                    'User-Agent' => 'HomeMaster/1.0 (Contact: admin@homemaster.com)',
                ])->get('https://nominatim.openstreetmap.org/search', [
                    'q' => $address,
                    'limit' => 1,
                ]);

                if ($response->successful() && !empty($response->json())) {
                    $result = $response->json()[0];
                    return [
                        'latitude'     => (float) $result['lat'],
                        'longitude'    => (float) $result['lon'],
                        'display_name' => $result['display_name'],
                        'boundingbox'  => $result['boundingbox'] ?? null,
                        'class'        => $result['class'] ?? null,
                        'type'         => $result['type'] ?? null,
                        'importance'   => $result['importance'] ?? null,
                    ];
                }
            } catch (\Exception $e) {
                \Log::error('Geocoding failed: ' . $e->getMessage());
            }

            return null;
        });
    }

    /**
     * Reverse geocode coordinates to get address
     */
    public function reverseGeocode(float $latitude, float $longitude): ?array
    {
        $cacheKey = "reverse_geocode_{$latitude}_{$longitude}";

        return Cache::remember($cacheKey, 3600, function () use ($latitude, $longitude) {
            try {
                $response = Http::withOptions([
                    'verify' => false,
                    'timeout' => 30,
                ])->withHeaders([
                    'User-Agent' => 'HomeMaster/1.0 (Contact: admin@homemaster.com)',
                ])->get('https://nominatim.openstreetmap.org/reverse', [
                    'lat' => $latitude,
                    'lon' => $longitude,
                ]);

                if ($response->successful()) {
                    $result = $response->json();
                    return [
                        'display_name' => $result['display_name'] ?? null,
                        'address'      => $result['address'] ?? [],
                        'latitude'     => $latitude,
                        'longitude'    => $longitude,
                    ];
                }
            } catch (\Exception $e) {
                \Log::error('Reverse geocoding failed: ' . $e->getMessage());
            }

            return null;
        });
    }

    /**
     * Calculate distance between two points using Haversine formula
     */
    public function calculateDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $R = 6371; // Earth's radius in kilometers
        $dLat = ($lat2 - $lat1) * M_PI / 180;
        $dLng = ($lng2 - $lng1) * M_PI / 180;
        
        $a = sin($dLat/2) * sin($dLat/2) +
             cos($lat1 * M_PI / 180) * cos($lat2 * M_PI / 180) *
             sin($dLng/2) * sin($dLng/2);
        
        $c = 2 * atan2(sqrt($a), sqrt(1-$a));
        return $R * $c;
    }

    /**
     * Check if a point is within a polygon (for service areas)
     */
    public function pointInPolygon(float $latitude, float $longitude, array $polygon): bool
    {
        $inside = false;
        $j = count($polygon) - 1;

        for ($i = 0; $i < count($polygon); $i++) {
            if ((($polygon[$i][1] > $longitude) != ($polygon[$j][1] > $longitude)) &&
                ($latitude < ($polygon[$j][0] - $polygon[$i][0]) * ($longitude - $polygon[$i][1]) / 
                ($polygon[$j][1] - $polygon[$i][1]) + $polygon[$i][0])) {
                $inside = !$inside;
            }
            $j = $i;
        }

        return $inside;
    }

    /**
     * Calculate distance to polygon boundary
     */
    public function distanceToPolygon(float $latitude, float $longitude, array $polygon): float
    {
        // If point is inside polygon, distance is 0
        if ($this->pointInPolygon($latitude, $longitude, $polygon)) {
            return 0;
        }

        // Calculate minimum distance to any edge of the polygon
        $minDistance = PHP_FLOAT_MAX;
        $j = count($polygon) - 1;

        for ($i = 0; $i < count($polygon); $i++) {
            $distance = $this->distanceToLineSegment(
                $latitude, $longitude,
                $polygon[$i][0], $polygon[$i][1],
                $polygon[$j][0], $polygon[$j][1]
            );
            
            if ($distance < $minDistance) {
                $minDistance = $distance;
            }
            $j = $i;
        }

        return $minDistance;
    }

    /**
     * Calculate distance from point to line segment
     */
    private function distanceToLineSegment(float $px, float $py, float $x1, float $y1, float $x2, float $y2): float
    {
        $A = $px - $x1;
        $B = $py - $y1;
        $C = $x2 - $x1;
        $D = $y2 - $y1;

        $dot = $A * $C + $B * $D;
        $lenSq = $C * $C + $D * $D;

        if ($lenSq == 0) {
            return $this->calculateDistance($px, $py, $x1, $y1);
        }

        $param = $dot / $lenSq;

        $xx = 0;
        $yy = 0;

        if ($param < 0) {
            $xx = $x1;
            $yy = $y1;
        } elseif ($param > 1) {
            $xx = $x2;
            $yy = $y2;
        } else {
            $xx = $x1 + $param * $C;
            $yy = $y1 + $param * $D;
        }

        return $this->calculateDistance($px, $py, $xx, $yy);
    }

    /**
     * Get location suggestions for autocomplete
     */
    public function getLocationSuggestions(string $query): array
    {
        $cacheKey = 'location_suggestions_' . md5($query);

        return Cache::remember($cacheKey, 1800, function () use ($query) {
            try {
                $response = Http::withOptions([
                    'verify' => false,
                    'timeout' => 30,
                ])->withHeaders([
                    'User-Agent' => 'HomeMaster/1.0 (Contact: admin@homemaster.com)',
                ])->get('https://nominatim.openstreetmap.org/search', [
                    'q' => $query,
                    'limit' => 5,
                ]);

                if ($response->successful()) {
                    return array_map(function ($result) {
                        return [
                            'display_name' => $result['display_name'],
                            'latitude'     => (float) $result['lat'],
                            'longitude'    => (float) $result['lon'],
                            'boundingbox'  => $result['boundingbox'] ?? null,
                            'class'        => $result['class'] ?? null,
                            'type'         => $result['type'] ?? null,
                            'importance'   => $result['importance'] ?? null,
                        ];
                    }, $response->json());
                }
            } catch (\Exception $e) {
                \Log::error('Location suggestions failed: ' . $e->getMessage());
            }

            return [];
        });
    }

    /**
     * Format distance for display
     */
    public function formatDistance(float $distance): string
    {
        if ($distance < 1) {
            return round($distance * 1000) . 'm';
        }
        
        return round($distance, 1) . 'km';
    }

    /**
     * Get bounding box for a location
     */
    public function getBoundingBox(float $latitude, float $longitude, float $radius = 10): array
    {
        $latDelta = $radius / 111.32; // 1 degree latitude ≈ 111.32 km
        $lngDelta = $radius / (111.32 * cos(deg2rad($latitude)));

        return [
            'min_lat' => $latitude - $latDelta,
            'max_lat' => $latitude + $latDelta,
            'min_lng' => $longitude - $lngDelta,
            'max_lng' => $longitude + $lngDelta,
        ];
    }
}
