<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Scan extends Model
{
    protected $fillable = [
        'patient_id', 'image_path', 'original_name', 'mime',
        'body_part', 'symptoms', 'patient_age', 'status', 'error',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function analysis(): HasOne
    {
        return $this->hasOne(Analysis::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(DoctorReview::class);
    }
}
