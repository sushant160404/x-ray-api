<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>X-ray report #{{ $scan->id }}</title>
<style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #17232b; line-height: 1.5; }
    h1 { font-size: 20px; margin: 0 0 2px; }
    h2 { font-size: 13px; margin: 18px 0 6px; padding-bottom: 3px; border-bottom: 1px solid #c9d1cf; }
    .muted { color: #5d6b72; }
    table { width: 100%; border-collapse: collapse; }
    td, th { text-align: left; vertical-align: top; padding: 5px 6px; border-bottom: 1px solid #e3e8e6; }
    th { background: #f1f4f3; font-size: 10px; }
    .meta td { border: 0; padding: 2px 0; }
    .pill { padding: 1px 6px; border-radius: 8px; font-size: 9px; background: #e8eeec; }
    .u-urgent { background: #f6d9d6; color: #8c1d16; }
    .u-soon { background: #f7e7c8; color: #7a4d0b; }
    .box { border: 1px solid #c9d1cf; padding: 8px 10px; background: #fafbfa; }
    .warn { border: 1px solid #e0b4af; background: #fbeeec; padding: 8px 10px; margin-top: 16px; font-size: 10px; }
</style>
</head>
<body>
@php $a = $scan->analysis; $r = $scan->review; @endphp

<h1>X-ray analysis report</h1>
<div class="muted">Report #{{ $scan->id }} · Generated {{ now()->format('d M Y, H:i') }}</div>

<h2>Scan details</h2>
<table class="meta">
    <tr><td width="28%" class="muted">Patient</td><td>{{ $scan->patient->name }}</td></tr>
    @if($scan->patient_age)<tr><td class="muted">Age</td><td>{{ $scan->patient_age }}</td></tr>@endif
    <tr><td class="muted">Body part</td><td>{{ $scan->body_part }}</td></tr>
    <tr><td class="muted">Uploaded</td><td>{{ $scan->created_at->format('d M Y, H:i') }}</td></tr>
    @if($scan->symptoms)<tr><td class="muted">Reported symptoms</td><td>{{ $scan->symptoms }}</td></tr>@endif
</table>

<h2>AI-assisted summary</h2>
<div class="box">{{ $a->summary }}</div>
<p>
    Urgency:
    <span class="pill u-{{ $a->urgency }}">{{ ucfirst($a->urgency) }}</span>
    &nbsp; Image quality: {{ ucfirst($a->image_quality) }}
    @if($a->confidence !== null) &nbsp; Model confidence: {{ round($a->confidence * 100) }}% @endif
</p>

@if(count($a->findings))
<h2>Findings</h2>
<table>
    <tr><th width="26%">Finding</th><th width="16%">Location</th><th width="14%">Severity</th><th>Detail</th></tr>
    @foreach($a->findings as $f)
    <tr><td>{{ $f['title'] }}</td><td>{{ $f['location'] }}</td><td>{{ ucfirst($f['severity']) }}</td><td>{{ $f['detail'] }}</td></tr>
    @endforeach
</table>
@endif

@if($a->impression)
<h2>Impression</h2>
<p>{{ $a->impression }}</p>
@endif

<h2>Suggested next steps</h2>
<ul>@foreach($a->recommendations as $rec)<li>{{ $rec }}</li>@endforeach</ul>

@if($a->limitations)<p class="muted"><strong>Limitations:</strong> {{ $a->limitations }}</p>@endif

@if($r)
<h2>Doctor review</h2>
<table class="meta">
    <tr><td width="28%" class="muted">Reviewed by</td><td>{{ $r->doctor?->name }} · {{ $r->updated_at->format('d M Y, H:i') }}</td></tr>
    <tr><td class="muted">Agreement with AI</td><td>{{ ['agree' => 'Agrees', 'partial' => 'Partly agrees', 'disagree' => 'Disagrees'][$r->ai_agreement] }}</td></tr>
    <tr><td class="muted">Urgency</td><td>{{ ucfirst($r->urgency) }}</td></tr>
    @if($r->diagnosis)<tr><td class="muted">Diagnosis</td><td>{{ $r->diagnosis }}</td></tr>@endif
</table>
<div class="box" style="margin-top:6px">{{ $r->notes }}</div>
@else
<h2>Doctor review</h2>
<p class="muted">Not yet reviewed by a doctor.</p>
@endif

<div class="warn">
    <strong>Important:</strong> This report contains AI-generated analysis ({{ $a->model }}) and is for information only.
    It is not a medical diagnosis and does not replace a radiologist or physician. Do not delay or change treatment
    based on this report. Seek urgent medical care for severe pain, breathing difficulty, or any emergency.
</div>
</body>
</html>
