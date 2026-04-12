<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ReportsController extends Controller
{
    public function index()
    {
        // Get contestant statistics
        $totalContestants = DB::table('contestant')->count();
        $activeContestants = DB::table('contestant')->where('status', 'active')->count();
        $eliminatedContestants = DB::table('contestant')->where('status', 'eliminated')->count();
        $disqualifiedContestants = DB::table('contestant')->where('status', 'disqualified')->count();

        // Get total scores and average from score table
        $totalScores = DB::table('score')->count();
        $averageScore = DB::table('score')->avg('value');
        
        // Get detailed score summary
        $scoreSummary = [
            'total_scores_given' => $totalScores,
            'average_score' => (float)$averageScore,
            'highest_score' => DB::table('score')->max('value'),
            'lowest_score' => DB::table('score')->min('value'),
            'overall_average' => (float)$averageScore,
            'recent_scores' => DB::table('score')
                ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
                ->join('category', 'score.category_id', '=', 'category.id')
                ->join('judge', 'score.judge_id', '=', 'judge.id')
                ->select('score.*', 'contestant.name as contestant_name', 'category.name as category_name', 'judge.name as judge_name')
                ->orderBy('score.created_at', 'desc')
                ->limit(10)
                ->get()
        ];

        // Get contestant scores with details from score table
        $contestantScores = DB::table('contestant')
            ->leftJoin('score', 'contestant.id', '=', 'score.contestant_id')
            ->select(
                'contestant.name as contestant_name',
                'contestant.status',
                DB::raw('COUNT(score.id) as score_count'),
                DB::raw('SUM(score.value) as total_score')
            )
            ->groupBy('contestant.id', 'contestant.name', 'contestant.status')
            ->orderBy('total_score', 'desc')
            ->get()
            ->map(function ($contestant) {
                // Get individual scores for this contestant
                $scores = DB::table('score')
                    ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
                    ->join('category', 'score.category_id', '=', 'category.id')
                    ->join('judge', 'score.judge_id', '=', 'judge.id')
                    ->where('score.contestant_id', DB::raw("(SELECT id FROM contestant WHERE name = '{$contestant->contestant_name}')"))
                    ->select('score.*', 'category.name as category_name', 'judge.name as judge_name')
                    ->get();

                return [
                    'contestant_name' => $contestant->contestant_name,
                    'status' => $contestant->status,
                    'total_score' => (int)($contestant->total_score ?? 0),
                    'scores' => $scores->toArray()
                ];
            });

        // Debug: Check raw data first
        $categoriesRaw = DB::table('category')->get();
        $scoresRaw = DB::table('score')->get();
        
        // Debug: Check if score table has any data
        \Log::info('Categories count: ' . $categoriesRaw->count());
        \Log::info('Scores count: ' . $scoresRaw->count());
        
        if ($scoresRaw->count() > 0) {
            \Log::info('First few scores:', $scoresRaw->take(3)->toArray());
        }
        
        // Debug: Check specific category
        $talentsCategory = DB::table('category')->where('name', 'Talents')->first();
        if ($talentsCategory) {
            $talentsScores = DB::table('score')->where('category_id', $talentsCategory->id)->get();
            \Log::info('Talents category ID: ' . $talentsCategory->id);
            \Log::info('Talents scores count: ' . $talentsScores->count());
        }

        // Get category summaries with both criteria count and scores
        $categorySummaries = DB::table('category')
            ->select('category.id', 'category.name')
            ->get()
            ->map(function ($category) {
                // Get criteria count for this category
                $criteriaCount = DB::table('category_criteria')
                    ->where('category_id', $category->id)
                    ->count();
                
                // Get scores for this category
                $scores = DB::table('score')
                    ->where('category_id', $category->id)
                    ->get();
                
                $totalScores = $scores->count();
                $averageScore = $totalScores > 0 ? $scores->avg('value') : 0;
                $maxScore = $totalScores > 0 ? $scores->max('value') : 0;
                $minScore = $totalScores > 0 ? $scores->min('value') : 0;
                
                // Debug logging for Talents category
                if ($category->name === 'Talents') {
                    \Log::info('Talents category details:', [
                        'category_id' => $category->id,
                        'criteria_count' => $criteriaCount,
                        'scores_count' => $totalScores,
                        'average_score' => $averageScore
                    ]);
                }
                
                return [
                    'name' => $category->name,
                    'criteria_count' => $criteriaCount,
                    'total_scores' => $totalScores,
                    'average_score' => (float)$averageScore,
                    'max_score' => (int)$maxScore,
                    'min_score' => (int)$minScore,
                    'has_scores' => $totalScores > 0
                ];
            })
            ->sortBy('name')
            ->values();

        return Inertia::render('admin/reports/index', [
            'contestantScores' => $contestantScores,
            'categorySummaries' => $categorySummaries,
            'scoreSummary' => $scoreSummary,
            'totalContestants' => $totalContestants,
            'activeContestants' => $activeContestants,
            'eliminatedContestants' => $eliminatedContestants,
            'disqualifiedContestants' => $disqualifiedContestants,
            'totalScores' => $totalScores,
            'averageScore' => (float)$averageScore,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }
}
