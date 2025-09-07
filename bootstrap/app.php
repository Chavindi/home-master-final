<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\IsAdmin;
use App\Http\Middleware\IsCustomer;
use App\Http\Middleware\IsLaborer;
use App\Http\Middleware\RequireVerification;
use App\Http\Middleware\RequireActiveAccount;
use App\Http\Middleware\RateLimitMiddleware;
use App\Http\Middleware\ApiCsrfMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->alias([
            'is.laborer' => IsLaborer::class,
            'is.customer' => IsCustomer::class,
            'is.admin' => IsAdmin::class,
            'require.verification' => RequireVerification::class,
            'require.active.account' => RequireActiveAccount::class,
            'rate.limit' => RateLimitMiddleware::class,
            'api.csrf' => ApiCsrfMiddleware::class,
        ]);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Add rate limiting to API routes
        $middleware->api(append: [
            RateLimitMiddleware::class . ':30,1', // 30 requests per minute
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
