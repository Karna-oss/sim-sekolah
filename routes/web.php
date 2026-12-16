<?php

use App\Http\Controllers\SimController;
use App\Http\Middleware\SecureHeaders;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Route;

// Situs publik + SIM (satu halaman, rute internal memakai #hash)
Route::get('/', fn () => response()->file(public_path('sim.html')))
    ->middleware(SecureHeaders::class);

// /sim langsung ke halaman masuk SIM
Route::get('/sim', fn () => redirect('/#login'));

// API data bersama: login, keuangan, ujian, nilai, akun, dan lainnya
Route::match(['get', 'post'], '/sim-api', SimController::class)
    ->middleware(SecureHeaders::class)
    ->withoutMiddleware([ValidateCsrfToken::class]);
