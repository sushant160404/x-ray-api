<?php

namespace App\Services;

use App\Models\Analysis;
use App\Models\Scan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ScanAnalyzer
{
    public function __construct(private GroqVisionService $groq) {}

    /** Runs the AI analysis and persists the outcome. Never throws. */
    public function run(Scan $scan): Scan
    {
        try {
            $result = $this->groq->analyze(
                Storage::disk('local')->path($scan->image_path),
                [
                    'body_part' => $scan->body_part,
                    'patient_age' => $scan->patient_age,
                    'symptoms' => $scan->symptoms,
                ]
            );

            DB::transaction(function () use ($scan, $result) {
                Analysis::updateOrCreate(['scan_id' => $scan->id], $result);
                $scan->update(['status' => 'analyzed', 'error' => null]);
            });
        } catch (Throwable $e) {
            report($e);
            $scan->update([
                'status' => 'failed',
                'error' => 'The AI service could not analyze this image. Please try again.',
            ]);
        }

        return $scan->fresh(['patient', 'analysis', 'review.doctor']);
    }
}
