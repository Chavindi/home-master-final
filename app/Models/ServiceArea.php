<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceArea extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'description',
        'coordinates',
        'radius',
        'hourly_rate',
        'working_hours',
        'is_active',
    ];

    protected $casts = [
        'coordinates' => 'array',
        'radius' => 'decimal:2',
        'hourly_rate' => 'decimal:2',
        'working_hours' => 'array',
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}



