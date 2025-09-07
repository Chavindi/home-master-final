<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Job extends Model
{
    use HasFactory;

    protected $table = 'marketplace_jobs';

    protected $fillable = [
        'customer_id',
        'title',
        'description',
        'photos',
        'location',
        'latitude',
        'longitude',
        'urgency',
        'budget_min',
        'budget_max',
        'budget_type',
        'preferred_date',
        'preferred_time',
        'required_skills',
        'status',
        'is_featured',
    ];

    protected $casts = [
        'photos' => 'array',
        'required_skills' => 'array',
        'preferred_date' => 'string',
        'preferred_time' => 'datetime',
        'is_featured' => 'boolean',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}



