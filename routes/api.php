<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ChatbotApiController;
use App\Http\Controllers\Api\LocationApiController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public API routes with rate limiting
Route::middleware(['rate.limit:100,1'])->group(function () {
    // Test route
    Route::get('/test', function() {
        return response()->json(['message' => 'API is working']);
    });

    // Public location-based API routes
    Route::get('/location/geocode', [LocationApiController::class, 'geocode']);
    Route::get('/location/reverse-geocode', [LocationApiController::class, 'reverseGeocode']);
    Route::get('/location/suggestions', [LocationApiController::class, 'getSuggestions']);
    Route::get('/location/service-areas', [LocationApiController::class, 'getServiceAreasForLocation']);
    Route::get('/location/validate-service-area', [LocationApiController::class, 'validateServiceArea']);
});

// Chatbot API routes with rate limiting
//Route::middleware(['rate.limit:30,1'])->group(function () {
    Route::post('/chatbot/register', [ChatbotApiController::class, 'register']);
    Route::get('/chatbot/search-laborers', [ChatbotApiController::class, 'searchLaborers']);
    Route::get('/chatbot/search-jobs', [ChatbotApiController::class, 'searchJobs']);
    Route::post('/chatbot/process-message', [ChatbotApiController::class, 'processMessage']);
    Route::get('/chatbot/session/{sessionId}', [ChatbotApiController::class, 'getSession']);
    Route::post('/chatbot/session/{sessionId}', [ChatbotApiController::class, 'updateSession']);
//});

// Protected API routes - Require authentication
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Protected location API routes with higher rate limits for authenticated users
    Route::middleware(['rate.limit:200,1'])->group(function () {
        Route::get('/protected/location/geocode', [LocationApiController::class, 'geocode']);
        Route::get('/protected/location/reverse-geocode', [LocationApiController::class, 'reverseGeocode']);
        Route::get('/protected/location/suggestions', [LocationApiController::class, 'getSuggestions']);
        Route::get('/protected/location/service-areas', [LocationApiController::class, 'getServiceAreasForLocation']);
        Route::get('/protected/location/validate-service-area', [LocationApiController::class, 'validateServiceArea']);
    });
});
