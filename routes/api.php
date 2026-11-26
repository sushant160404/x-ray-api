<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DoctorScanController;
use App\Http\Controllers\ScanController;
use App\Http\Controllers\ScanFileController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Shared (authorized per-scan by ScanPolicy: owner or doctor)
    Route::get('/scans/{scan}/image', [ScanFileController::class, 'image']);
    Route::get('/scans/{scan}/report', [ScanFileController::class, 'report']);

    Route::middleware('role:patient')->group(function () {
        Route::get('/scans', [ScanController::class, 'index']);
        Route::post('/scans', [ScanController::class, 'store'])->middleware('throttle:20,1');
        Route::get('/scans/{scan}', [ScanController::class, 'show']);
        Route::post('/scans/{scan}/reanalyze', [ScanController::class, 'reanalyze'])->middleware('throttle:10,1');
    });

    Route::middleware('role:doctor')->prefix('doctor')->group(function () {
        Route::get('/stats', [DoctorScanController::class, 'stats']);
        Route::get('/scans', [DoctorScanController::class, 'index']);
        Route::get('/scans/{scan}', [DoctorScanController::class, 'show']);
        Route::post('/scans/{scan}/review', [DoctorScanController::class, 'review']);
    });
});
