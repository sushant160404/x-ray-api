<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Scan */
class ScanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $analysis = $this->relationLoaded('analysis') ? $this->analysis : null;
        $review = $this->relationLoaded('review') ? $this->review : null;

        return [
            'id' => $this->id,
            'body_part' => $this->body_part,
            'symptoms' => $this->symptoms,
            'patient_age' => $this->patient_age,
            'original_name' => $this->original_name,
            'status' => $this->status,
            'error' => $this->error,
            'created_at' => $this->created_at?->toIso8601String(),
            'patient' => $this->relationLoaded('patient') && $this->patient
                ? ['id' => $this->patient->id, 'name' => $this->patient->name]
                : null,
            'analysis' => $analysis ? [
                'is_xray' => $analysis->is_xray,
                'image_quality' => $analysis->image_quality,
                'summary' => $analysis->summary,
                'findings' => $analysis->findings,
                'impression' => $analysis->impression,
                'recommendations' => $analysis->recommendations,
                'urgency' => $analysis->urgency,
                'confidence' => $analysis->confidence,
                'limitations' => $analysis->limitations,
                'model' => $analysis->model,
            ] : null,
            'review' => $review ? [
                'ai_agreement' => $review->ai_agreement,
                'diagnosis' => $review->diagnosis,
                'notes' => $review->notes,
                'urgency' => $review->urgency,
                'doctor' => $review->relationLoaded('doctor') ? $review->doctor?->name : null,
                'updated_at' => $review->updated_at?->toIso8601String(),
            ] : null,
        ];
    }
}
