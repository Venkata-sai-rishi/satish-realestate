<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MlsController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\ValuationController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\SavedPropertyController;
use App\Http\Controllers\Api\NeighborhoodController;
use App\Http\Controllers\Api\SchoolController;
use App\Http\Controllers\Api\BuilderCommunityController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\MarketReportController;
use App\Http\Controllers\Api\TestimonialController;
use App\Http\Controllers\Api\SiteSettingController;
use App\Http\Controllers\Api\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Api\Admin\AdminLeadController;
use App\Http\Controllers\Api\Admin\AdminValuationController;
use App\Http\Controllers\Api\Admin\AdminAppointmentController;
use App\Http\Controllers\Api\Admin\AdminFeaturedController;
use App\Http\Controllers\Api\Admin\AdminTestimonialController;
use App\Http\Controllers\Api\Admin\AdminNeighborhoodController;
use App\Http\Controllers\Api\Admin\AdminSchoolController;
use App\Http\Controllers\Api\Admin\AdminBuilderController;
use App\Http\Controllers\Api\Admin\AdminBlogController;
use App\Http\Controllers\Api\Admin\AdminMarketReportController;
use App\Http\Controllers\Api\Admin\AdminSettingController;
use App\Http\Controllers\Api\Admin\AdminBridgeSyncController;
use App\Http\Controllers\Api\SeoController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::get('/seo/sitemap.xml', [SeoController::class, 'sitemap'])->middleware('throttle:30,1');

// ── MLS PROXY ROUTES (Public — rate limited) ──────────────────────────────
Route::prefix('mls')->middleware('throttle:60,1')->group(function () {
    Route::get('/listings', [MlsController::class, 'index']);
    Route::get('/listings/{listingId}', [MlsController::class, 'show']);
    Route::get('/sold', [MlsController::class, 'sold']);
    Route::get('/openhouses', [MlsController::class, 'openHouses']);
    Route::get('/newconstruction', [MlsController::class, 'newConstruction']);
    Route::get('/map-search', [MlsController::class, 'mapSearch']);
    Route::get('/featured', [MlsController::class, 'featured']);
    Route::get('/stats', [MlsController::class, 'stats']);
});

// ── PUBLIC CONTENT ROUTES (rate limited) ────────────────────────────────────
Route::middleware('throttle:120,1')->group(function () {
    Route::prefix('neighborhoods')->group(function () {
        Route::get('/', [NeighborhoodController::class, 'index']);
        Route::get('/{slug}', [NeighborhoodController::class, 'show']);
    });

    Route::prefix('schools')->group(function () {
        Route::get('/', [SchoolController::class, 'index']);
        Route::get('/{id}', [SchoolController::class, 'show']);
    });

    Route::prefix('communities')->group(function () {
        Route::get('/', [BuilderCommunityController::class, 'index']);
        Route::get('/{slug}', [BuilderCommunityController::class, 'show']);
    });

    Route::prefix('blog')->group(function () {
        Route::get('/', [BlogController::class, 'index']);
        Route::get('/{slug}', [BlogController::class, 'show']);
    });

    Route::prefix('market-reports')->group(function () {
        Route::get('/', [MarketReportController::class, 'index']);
        Route::get('/latest', [MarketReportController::class, 'latest']);
        Route::get('/{id}', [MarketReportController::class, 'show']);
    });

    Route::get('/testimonials', [TestimonialController::class, 'index']);
    Route::get('/settings/public', [SiteSettingController::class, 'publicSettings']);
});

// ── CRM / LEAD CAPTURE ROUTES (Public — rate limited) ─────────────────────
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/leads/contact', [LeadController::class, 'contact']);
    Route::post('/leads/schedule-showing', [LeadController::class, 'scheduleShowing']);
    Route::post('/leads/ask-question', [LeadController::class, 'askQuestion']);
    Route::post('/leads/mortgage-consultation', [LeadController::class, 'mortgageConsultation']);
    Route::post('/valuation', [ValuationController::class, 'store']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
});

// ── SAVED PROPERTIES (Session-based) ──────────────────────────────────────
Route::prefix('saved')->middleware('throttle:60,1')->group(function () {
    Route::get('/', [SavedPropertyController::class, 'index']);
    Route::post('/', [SavedPropertyController::class, 'store']);
    Route::delete('/{listingKey}', [SavedPropertyController::class, 'destroy']);
});

// ── ADMIN AUTH ────────────────────────────────────────────────────────────
Route::prefix('admin/auth')->group(function () {
    Route::post('/login', [AdminAuthController::class, 'login'])->middleware('throttle:8,1');
    Route::post('/logout', [AdminAuthController::class, 'logout'])->middleware('auth:admin');
    Route::get('/me', [AdminAuthController::class, 'me'])->middleware('auth:admin');
    Route::post('/refresh', [AdminAuthController::class, 'refresh'])->middleware('auth:admin');
});

// ── ADMIN PROTECTED ROUTES ────────────────────────────────────────────────
Route::prefix('admin')->middleware(['auth:admin'])->group(function () {

    // Dashboard stats
    Route::get('/dashboard', [AdminLeadController::class, 'dashboard']);

    // Leads
    Route::prefix('leads')->group(function () {
        Route::get('/', [AdminLeadController::class, 'index']);
        Route::get('/{id}', [AdminLeadController::class, 'show']);
        Route::patch('/{id}/status', [AdminLeadController::class, 'updateStatus']);
        Route::patch('/{id}/notes', [AdminLeadController::class, 'updateNotes']);
        Route::delete('/{id}', [AdminLeadController::class, 'destroy']);
        Route::get('/export/csv', [AdminLeadController::class, 'exportCsv']);
    });

    // Valuations
    Route::prefix('valuations')->group(function () {
        Route::get('/', [AdminValuationController::class, 'index']);
        Route::get('/{id}', [AdminValuationController::class, 'show']);
        Route::patch('/{id}', [AdminValuationController::class, 'update']);
        Route::delete('/{id}', [AdminValuationController::class, 'destroy']);
    });

    // Appointments
    Route::prefix('appointments')->group(function () {
        Route::get('/', [AdminAppointmentController::class, 'index']);
        Route::get('/{id}', [AdminAppointmentController::class, 'show']);
        Route::patch('/{id}', [AdminAppointmentController::class, 'update']);
        Route::delete('/{id}', [AdminAppointmentController::class, 'destroy']);
    });

    // Featured Properties
    Route::prefix('featured')->group(function () {
        Route::get('/', [AdminFeaturedController::class, 'index']);
        Route::post('/', [AdminFeaturedController::class, 'store']);
        Route::patch('/{id}', [AdminFeaturedController::class, 'update']);
        Route::delete('/{id}', [AdminFeaturedController::class, 'destroy']);
        Route::post('/reorder', [AdminFeaturedController::class, 'reorder']);
    });

    // Testimonials
    Route::apiResource('testimonials', AdminTestimonialController::class);

    // Neighborhoods
    Route::apiResource('neighborhoods', AdminNeighborhoodController::class);
    Route::post('neighborhoods/{id}/image', [AdminNeighborhoodController::class, 'uploadImage']);

    // Schools
    Route::apiResource('schools', AdminSchoolController::class);

    // Builder Communities
    Route::apiResource('communities', AdminBuilderController::class);
    Route::post('communities/{id}/image', [AdminBuilderController::class, 'uploadImage']);

    // Blog
    Route::apiResource('blog', AdminBlogController::class);
    Route::post('blog/{id}/image', [AdminBlogController::class, 'uploadImage']);
    Route::patch('blog/{id}/publish', [AdminBlogController::class, 'togglePublish']);

    // Market Reports
    Route::apiResource('market-reports', AdminMarketReportController::class);

    // Settings
    Route::get('/settings', [AdminSettingController::class, 'index']);
    Route::post('/settings', [AdminSettingController::class, 'upsert']);

    // Bridge MLS Sync / notifications
    Route::get('/bridge-sync/status', [AdminBridgeSyncController::class, 'status']);
    Route::post('/bridge-sync/trigger', [AdminBridgeSyncController::class, 'trigger']);
});
