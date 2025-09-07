<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class IsAdmin
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is authenticated
        if (!Auth::check()) {
            return redirect()->route('login')->with([
                'error' => 'Please log in to access this page.'
            ]);
        }

        $user = Auth::user();

        // Ensure role relationship is loaded
        if (!$user->relationLoaded('role')) {
            $user->load('role');
        }

        // Check if user has admin role
        if (!$user->role || $user->role->name !== 'admin') {
            // Logout the user and redirect to login with error message
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            
            return redirect()->route('login')->with([
                'error' => 'Access denied. This page is only for administrators. You have been logged out.'
            ]);
        }

        // Check if admin account is active
        if ($user->status !== 'active') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            
            return redirect()->route('login')->with([
                'error' => 'Your admin account is not active. Please contact support.'
            ]);
        }

        return $next($request);
    }
}
