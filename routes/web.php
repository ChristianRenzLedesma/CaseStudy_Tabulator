<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CriteriaController;
use App\Http\Controllers\JudgeController;
use App\Http\Controllers\ContestantController;
use App\Http\Controllers\ReportsController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// Admin Routes - Using custom admin auth
Route::prefix('admin')->middleware(['admin.auth'])->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    
    // Category Routes
    Route::get('/categories', [CategoryController::class, 'index'])->name('admin.categories.index');
    Route::get('/categories/create', [CategoryController::class, 'create'])->name('admin.categories.create');
    Route::post('/categories', [CategoryController::class, 'store'])->name('admin.categories.store');
    Route::get('/categories/{id}', [CategoryController::class, 'show'])->name('admin.categories.show');
    Route::get('/categories/{id}/edit', [CategoryController::class, 'edit'])->name('admin.categories.edit');
    Route::put('/categories/{id}', [CategoryController::class, 'update'])->name('admin.categories.update');
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->name('admin.categories.destroy');
    
    // Criteria Routes
    Route::get('/categories/{categoryId}/criteria', [CriteriaController::class, 'index'])->name('admin.criteria.index');
    Route::get('/categories/{categoryId}/criteria/create', [CriteriaController::class, 'create'])->name('admin.criteria.create');
    Route::post('/categories/{categoryId}/criteria', [CriteriaController::class, 'store'])->name('admin.criteria.store');
    Route::get('/categories/{categoryId}/criteria/{criteriaId}/edit', [CriteriaController::class, 'edit'])->name('admin.criteria.edit');
    Route::put('/categories/{categoryId}/criteria/{criteriaId}', [CriteriaController::class, 'update'])->name('admin.criteria.update');
    Route::delete('/categories/{categoryId}/criteria/{criteriaId}', [CriteriaController::class, 'destroy'])->name('admin.criteria.destroy');
    
    // Judge Routes
    Route::get('/judges', [JudgeController::class, 'index'])->name('admin.judges.index');
    Route::get('/judges/create', [JudgeController::class, 'create'])->name('admin.judges.create');
    Route::post('/judges', [JudgeController::class, 'store'])->name('admin.judges.store');
    Route::get('/judges/{id}/edit', [JudgeController::class, 'edit'])->name('admin.judges.edit');
    Route::put('/judges/{id}', [JudgeController::class, 'update'])->name('admin.judges.update');
    Route::post('/judges/{id}/generate-pin', [JudgeController::class, 'generatePin'])->name('admin.judges.generate-pin');
    Route::delete('/judges/{id}', [JudgeController::class, 'destroy'])->name('admin.judges.destroy');
    
    // Contestant Routes
    Route::get('/contestants', [ContestantController::class, 'index'])->name('admin.contestants.index');
    Route::post('/contestants', [ContestantController::class, 'store'])->name('admin.contestants.store');
    Route::get('/contestants/{id}/edit', [ContestantController::class, 'edit'])->name('admin.contestants.edit');
    Route::put('/contestants/{id}', [ContestantController::class, 'update'])->name('admin.contestants.update');
    Route::post('/contestants/{id}/move', [ContestantController::class, 'move'])->name('admin.contestants.move');
    Route::post('/contestants/{id}/eliminate', [ContestantController::class, 'eliminate'])->name('admin.contestants.eliminate');
    Route::post('/contestants/{id}/disqualify', [ContestantController::class, 'disqualify'])->name('admin.contestants.disqualify');
    Route::delete('/contestants/{id}', [ContestantController::class, 'destroy'])->name('admin.contestants.destroy');
    
    // Reports Routes
    Route::get('/reports', [ReportsController::class, 'index'])->name('admin.reports.index');
});

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

// Judge Routes - Using custom judge auth
Route::prefix('judge')->middleware(['judge.auth'])->group(function () {
    Route::get('/dashboard', [JudgeController::class, 'judgeDashboard'])->name('judge.dashboard');
    Route::get('/categories', [CategoryController::class, 'judgeIndex'])->name('judge.categories.index');
    Route::get('/categories/{id}', [CategoryController::class, 'judgeShow'])->name('judge.categories.show');
    Route::post('/score', [JudgeController::class, 'storeScore'])->name('judge.score.store');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
