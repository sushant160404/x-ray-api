<?php

namespace App\Http\Controllers;

use App\Http\Resources\ScanResource;
use App\Models\DoctorReview;
use App\Models\Scan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Doctor dashboard endpoints (route group is protected by the "role:doctor" middleware). */
class DoctorScanController extends Controller
{
    public function stats(): JsonResponse
    {
        return response()->json([
            'awaiting' => Scan::where('status', 'analyzed')->count(),
            'urgent_awaiting' => Scan::where('status', 'analyzed')
                ->whereHas('analysis', fn ($q) => $q->where('urgency', 'urgent'))->count(),
            'reviewed' => Scan::where('status', 'reviewed')->count(),
            'total' => Scan::count(),
        ]);
    }

    public function index(Request $request)
    {
        $request->validate([
            'status' => ['nullable', Rule::in(['awaiting', 'reviewed', 'failed'])],
            'urgency' => ['nullable', Rule::in(['routine', 'soon', 'urgent'])],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $scans = Scan::query()
            ->leftJoin('analyses', 'analyses.scan_id', '=', 'scans.id')
            ->select('scans.*')
            ->with(['patient', 'analysis', 'review.doctor'])
            ->when($request->status === 'awaiting', fn ($q) => $q->where('scans.status', 'analyzed'))
            ->when($request->status === 'reviewed', fn ($q) => $q->where('scans.status', 'reviewed'))
            ->when($request->status === 'failed', fn ($q) => $q->where('scans.status', 'failed'))
            ->when($request->urgency, fn ($q, $u) => $q->where('analyses.urgency', $u))
            ->when($request->search, fn ($q, $s) => $q->whereHas(
                'patient',
                fn ($p) => $p->where('name', 'like', '%'.addcslashes($s, '%_\\').'%')
            ))
            // Urgent first, then newest.
            ->orderByRaw("CASE analyses.urgency WHEN 'urgent' THEN 0 WHEN 'soon' THEN 1 ELSE 2 END")
            ->orderByDesc('scans.created_at')
            ->paginate(15)
            ->withQueryString();

        return ScanResource::collection($scans);
    }

    public function show(Scan $scan): ScanResource
    {
        return new ScanResource($scan->load(['patient', 'analysis', 'review.doctor']));
    }

    public function review(Request $request, Scan $scan): ScanResource
    {
        $data = $request->validate([
            'ai_agreement' => ['required', Rule::in(['agree', 'partial', 'disagree'])],
            'diagnosis' => ['nullable', 'string', 'max:2000'],
            'notes' => ['required', 'string', 'max:5000'],
            'urgency' => ['required', Rule::in(['routine', 'soon', 'urgent'])],
        ]);

        DB::transaction(function () use ($scan, $data, $request) {
            DoctorReview::updateOrCreate(
                ['scan_id' => $scan->id],
                $data + ['doctor_id' => $request->user()->id]
            );
            $scan->update(['status' => 'reviewed']);
        });

        return new ScanResource($scan->fresh(['patient', 'analysis', 'review.doctor']));
    }
}
