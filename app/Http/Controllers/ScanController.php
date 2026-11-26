<?php

namespace App\Http\Controllers;

use App\Http\Resources\ScanResource;
use App\Models\Scan;
use App\Services\ScanAnalyzer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/** Patient-facing scan endpoints. */
class ScanController extends Controller
{
    public function index(Request $request)
    {
        $scans = $request->user()->scans()
            ->with(['analysis', 'review.doctor'])
            ->latest()
            ->limit(100)
            ->get();

        return ScanResource::collection($scans);
    }

    public function store(Request $request, ScanAnalyzer $analyzer): JsonResponse
    {
        $data = $request->validate([
            'image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'body_part' => ['required', 'string', 'max:60'],
            'symptoms' => ['nullable', 'string', 'max:1500'],
            'patient_age' => ['nullable', 'integer', 'min:0', 'max:120'],
            'consent' => ['accepted'],
        ]);

        $file = $request->file('image');

        $scan = Scan::create([
            'patient_id' => $request->user()->id,
            // Stored on the private "local" disk: never publicly reachable.
            'image_path' => $file->store('scans/'.$request->user()->id),
            'original_name' => $file->getClientOriginalName(),
            'mime' => $file->getMimeType(),
            'body_part' => $data['body_part'],
            'symptoms' => $data['symptoms'] ?? null,
            'patient_age' => $data['patient_age'] ?? null,
        ]);

        // Synchronous for simplicity. For production move this into a queued job.
        set_time_limit(150);
        $scan = $analyzer->run($scan);

        return (new ScanResource($scan))->response()->setStatusCode(201);
    }

    public function show(Scan $scan): ScanResource
    {
        Gate::authorize('view', $scan);

        return new ScanResource($scan->load(['patient', 'analysis', 'review.doctor']));
    }

    /** Retry a failed analysis. */
    public function reanalyze(Scan $scan, ScanAnalyzer $analyzer): ScanResource
    {
        Gate::authorize('view', $scan);
        abort_unless($scan->status === 'failed', 409, 'Only failed analyses can be retried.');

        set_time_limit(150);

        return new ScanResource($analyzer->run($scan));
    }
}
