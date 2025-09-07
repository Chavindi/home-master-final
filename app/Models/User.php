<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'address',
        'latitude',
        'longitude',
        'location_name',
        'profile_photo',
        'role_id',
        'password',
        'email_verified_at',
        'email_verification_token',
        'email_verification_expires_at',
        'email_otp',
        'email_otp_expires_at',
        'email_otp_attempts',
        'phone_verification_token',
        'phone_verification_expires_at',
        'phone_otp',
        'phone_otp_expires_at',
        'phone_otp_attempts',
        'phone_verified',
        'status',
        'settings',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'email_verification_token',
        'email_otp',
        'phone_verification_token',
        'phone_otp',
    ];

    protected $with = ['role']; // Always load role relationship

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'email_verification_expires_at' => 'datetime',
            'email_otp_expires_at' => 'datetime',
            'phone_verification_expires_at' => 'datetime',
            'phone_otp_expires_at' => 'datetime',
            'phone_verified' => 'boolean',
            'password' => 'hashed',
            'settings' => 'array',
            'latitude' => 'decimal:8',
            'longitude' => 'decimal:8',
        ];
    }

    // Relationships
    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function laborerProfile(): HasOne
    {
        return $this->hasOne(LaborerProfile::class);
    }

    public function serviceAreas(): HasMany
    {
        return $this->hasMany(ServiceArea::class);
    }

    public function postedJobs(): HasMany
    {
        return $this->hasMany(Job::class, 'customer_id');
    }

    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class, 'laborer_id');
    }

    public function customerBookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'customer_id');
    }

    public function laborerBookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'laborer_id');
    }

    public function reviewsGiven(): HasMany
    {
        return $this->hasMany(Review::class, 'reviewer_id');
    }

    public function reviewsReceived(): HasMany
    {
        return $this->hasMany(Review::class, 'reviewed_id');
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    public function chatSessions(): HasMany
    {
        return $this->hasMany(ChatSession::class);
    }

    // Helper methods
    public function isAdmin(): bool
    {
        return $this->role && $this->role->name === 'admin';
    }

    public function isCustomer(): bool
    {
        return $this->role && $this->role->name === 'customer';
    }

    public function isLaborer(): bool
    {
        return $this->role && $this->role->name === 'laborer';
    }

    public function isVerified(): bool
    {
        return $this->email_verified_at !== null && $this->phone_verified;
    }

    public function getAverageRating(): float
    {
        return $this->reviewsReceived()->avg('rating') ?? 0.0;
    }

    public function getTotalReviews(): int
    {
        return $this->reviewsReceived()->count();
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

    public function isWithinServiceRadius($latitude, $longitude, $radius = null): bool
    {
        if (!$this->hasLocation()) {
            return false;
        }

        $distance = $this->calculateDistanceTo($latitude, $longitude);
        if (is_null($distance)) {
            return false;
        }

        // Use laborer's service radius if available, otherwise use provided radius
        $serviceRadius = $radius ?? $this->laborerProfile?->service_radius ?? 10;
        
        return $distance <= $serviceRadius;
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
