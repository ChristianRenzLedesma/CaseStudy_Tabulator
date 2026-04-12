<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class CustomLoginController extends Controller
{
    /**
     * Show the login page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => 'required|string',
            'password' => 'required|string',
        ]);

        // Try admin authentication first (email/password)
        if (filter_var($credentials['email'], FILTER_VALIDATE_EMAIL)) {
            if (Auth::guard('admin')->attempt($credentials)) {
                $request->session()->regenerate();
                
                // Check if user is admin and redirect to admin dashboard
                if (Auth::guard('admin')->check()) {
                    return redirect()->intended('/admin/dashboard');
                }
            }
        }

        // Try judge authentication (PIN as both email and password)
        if (is_numeric($credentials['email']) && strlen($credentials['email']) === 4) {
            $judge = DB::table('judge')->where('pin', $credentials['email'])->first();
            
            if ($judge) {
                // Store judge in session
                session(['judge_id' => $judge->id, 'judge_name' => $judge->name]);
                $request->session()->regenerate();
                return redirect()->intended('/judge/dashboard');
            }
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ]);
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        // Logout admin if logged in
        if (Auth::guard('admin')->check()) {
            Auth::guard('admin')->logout();
        }
        
        // Clear judge session if exists
        session()->forget(['judge_id', 'judge_name']);

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
