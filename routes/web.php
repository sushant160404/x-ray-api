<?php

use Illuminate\Support\Facades\Route;

// Serve the React SPA for every non-API path.
Route::view('/{any?}', 'app')->where('any', '^(?!api).*$');
