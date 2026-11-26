<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DoctorReview extends Model
{
    protected $fillable = ['scan_id', 'doctor_id', 'ai_agreement', 'diagnosis', 'notes', 'urgency'];

    public function scan(): BelongsTo
    {
        return $this->belongsTo(Scan::class);
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }
}
