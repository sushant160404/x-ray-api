<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Analysis extends Model
{
    protected $fillable = [
        'scan_id', 'model', 'is_xray', 'image_quality', 'summary', 'findings',
        'impression', 'recommendations', 'urgency', 'confidence', 'limitations',
    ];

    protected function casts(): array
    {
        return [
            'is_xray' => 'boolean',
            'findings' => 'array',
            'recommendations' => 'array',
            'confidence' => 'float',
        ];
    }

    public function scan(): BelongsTo
    {
        return $this->belongsTo(Scan::class);
    }
}
