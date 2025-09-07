<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LaborerProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'skills',
        'experience_years',
        'experience_description',
        'id_document',
        'id_document_type',
        'id_verified',
        'hourly_rate',
        'bio',
        'languages',
        'gender',
        'date_of_birth',
        'available_for_work',
        'working_hours',
        'latitude',
        'longitude',
        'location_name',
        'service_radius',
    ];

    protected $casts = [
        'skills' => 'array',
        'languages' => 'array',
        'working_hours' => 'array',
        'id_verified' => 'boolean',
        'available_for_work' => 'boolean',
        'date_of_birth' => 'date',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'service_radius' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Location-related methods
    public function hasLocation(): bool
    {
        return !is_null($this->latitude) && !is_null($this->longitude);
    }

    public function getLocationArray(): ?array
    {
        if (!$this->hasLocation()) {
            return null;
        }
        
        return [
            'lat' => (float) $this->latitude,
            'lng' => (float) $this->longitude,
        ];
    }

    public function calculateDistanceTo($latitude, $longitude): ?float
    {
        if (!$this->hasLocation()) {
            return null;
        }

        $lat1 = (float) $this->latitude;
        $lng1 = (float) $this->longitude;
        $lat2 = (float) $latitude;
        $lng2 = (float) $longitude;

        $R = 6371; // Earth's radius in kilometers
        $dLat = ($lat2 - $lat1) * M_PI / 180;
        $dLng = ($lng2 - $lng1) * M_PI / 180;
        
        $a = sin($dLat/2) * sin($dLat/2) +
             cos($lat1 * M_PI / 180) * cos($lat2 * M_PI / 180) *
             sin($dLng/2) * sin($dLng/2);
        
        $c = 2 * atan2(sqrt($a), sqrt(1-$a));
        return $R * $c;
    }

    public function isWithinServiceRadius($latitude, $longitude): bool
    {
        if (!$this->hasLocation()) {
            return false;
        }

        $distance = $this->calculateDistanceTo($latitude, $longitude);
        if (is_null($distance)) {
            return false;
        }

        return $distance <= $this->service_radius;
    }

    public function scopeNearby($query, $latitude, $longitude, $radius = 10)
    {
        return $query->whereRaw("
            (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
            sin(radians(latitude)))) <= ?
        ", [$latitude, $longitude, $latitude, $radius]);
    }
}



