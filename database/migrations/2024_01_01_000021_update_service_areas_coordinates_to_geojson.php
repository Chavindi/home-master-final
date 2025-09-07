<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Convert existing coordinates from simple JSON arrays to proper GeoJSON format
        $serviceAreas = DB::table('service_areas')->get();
        
        foreach ($serviceAreas as $area) {
            $coordinates = json_decode($area->coordinates, true);
            
            // Check if coordinates are already in GeoJSON format
            if (is_array($coordinates) && isset($coordinates['type']) && $coordinates['type'] === 'Polygon') {
                continue; // Already in GeoJSON format
            }
            
            // Convert simple coordinate array to GeoJSON Polygon format
            if (is_array($coordinates) && !empty($coordinates)) {
                $geoJson = [
                    'type' => 'Polygon',
                    'coordinates' => [$coordinates] // Wrap coordinates in array for GeoJSON Polygon
                ];
                
                DB::table('service_areas')
                    ->where('id', $area->id)
                    ->update(['coordinates' => json_encode($geoJson)]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Convert GeoJSON format back to simple coordinate arrays
        $serviceAreas = DB::table('service_areas')->get();
        
        foreach ($serviceAreas as $area) {
            $geoJson = json_decode($area->coordinates, true);
            
            // Check if coordinates are in GeoJSON format
            if (is_array($geoJson) && isset($geoJson['type']) && $geoJson['type'] === 'Polygon') {
                $coordinates = $geoJson['coordinates'][0] ?? [];
                
                DB::table('service_areas')
                    ->where('id', $area->id)
                    ->update(['coordinates' => json_encode($coordinates)]);
            }
        }
    }
};
