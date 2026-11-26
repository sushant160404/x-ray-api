<?php

namespace App\Http\Controllers;

use App\Models\Scan;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

/** Authorized access to the private image and the generated PDF report. */
class ScanFileController extends Controller
{
    public function image(Scan $scan)
    {
        Gate::authorize('view', $scan);

        return Storage::disk('local')->response($scan->image_path, null, [
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    public function report(Scan $scan)
    {
        Gate::authorize('view', $scan);
        $scan->load(['patient', 'analysis', 'review.doctor']);
        abort_unless($scan->analysis, 409, 'The analysis is not ready yet.');

        return Pdf::loadView('reports.scan', ['scan' => $scan])
            ->download("xray-report-{$scan->id}.pdf");
    }
}
