<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Admin;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function showLoginForm()
    {
        return view('auth.admin-login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (Auth::guard('admin')->attempt($credentials)) {
            $request->session()->regenerate();
            return redirect()->intended('/admin/dashboard');
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('admin')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect('/');
    }

    public function dashboard()
    {
        // Get dashboard statistics
        $totalContestants = DB::table('contestant')->count();
        $activeContestants = DB::table('contestant')->where('status', 'active')->count();
        $eliminatedContestants = DB::table('contestant')->where('status', 'eliminated')->count();
        
        // Get categories with scores
        $categories = DB::table('category')
            ->leftJoin('score', 'category.id', '=', 'score.category_id')
            ->select('category.name', DB::raw('COUNT(score.id) as total_scores'), DB::raw('AVG(score.value) as avg_score'))
            ->groupBy('category.id', 'category.name')
            ->get();

        // Get recent scores
        $recentScores = DB::table('score')
            ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
            ->join('category', 'score.category_id', '=', 'category.id')
            ->join('judge', 'score.judge_id', '=', 'judge.id')
            ->select('score.*', 'contestant.name as contestant_name', 'category.name as category_name', 'judge.name as judge_name')
            ->orderBy('score.created_at', 'desc')
            ->limit(10)
            ->get();

        // Get rankings - calculate from score table if total_scores doesn't exist
        try {
            $rankings = DB::table('total_scores')
                ->join('contestant', 'total_scores.contestant_id', '=', 'contestant.id')
                ->select('contestant.name', 'contestant.status', 'total_scores.total_score')
                ->orderBy('total_scores.total_score', 'desc')
                ->get();
        } catch (\Exception $e) {
            // If total_scores table doesn't work, calculate from score table
            $rankings = DB::table('score')
                ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
                ->select('contestant.name', 'contestant.status', DB::raw('SUM(score.value) as total_score'))
                ->groupBy('contestant.id', 'contestant.name', 'contestant.status')
                ->orderBy('total_score', 'desc')
                ->get();
        }

        return Inertia::render('admin/dashboard', [
            'totalContestants' => $totalContestants,
            'activeContestants' => $activeContestants, 
            'eliminatedContestants' => $eliminatedContestants,
            'categories' => $categories,
            'recentScores' => $recentScores,
            'rankings' => $rankings,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }
}
