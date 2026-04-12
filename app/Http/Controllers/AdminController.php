<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Admin;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AdminController extends Controller
{
    
    public function dashboard()
    {
        // Get dashboard statistics
        $totalContestants = DB::table('contestant')->count();
        $activeContestants = DB::table('contestant')->where('status', 'active')->count();
        $eliminatedContestants = DB::table('contestant')->where('status', 'eliminated')->count();
        $disqualifiedContestants = DB::table('contestant')->where('status', 'disqualified')->count();
        
        // Get categories with scores
        $categories = DB::table('category')
            ->leftJoin('score', 'category.id', '=', 'score.category_id')
            ->select('category.name', DB::raw('COUNT(score.id) as total_scores'), DB::raw('AVG(score.value) as avg_score'))
            ->groupBy('category.id', 'category.name')
            ->get();

        // Get recent scores for dashboard with pagination
        $recentScoresPage = request()->get('recent_page', 1);
        $recentScores = DB::table('score')
            ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
            ->join('category', 'score.category_id', '=', 'category.id')
            ->join('judge', 'score.judge_id', '=', 'judge.id')
            ->select('score.*', 'contestant.name as contestant_name', 'category.name as category_name', 'judge.name as judge_name')
            ->orderBy('score.created_at', 'desc')
            ->paginate(5, ['*'], 'recent_page', $recentScoresPage);
            
        // Debug: Log recent scores data
        \Log::info('Recent scores data: ' . json_encode($recentScores->toArray()));

        // Get rankings with detailed breakdown - calculate weighted scores
        $contestants = DB::table('contestant')
            ->select('contestant.id', 'contestant.name', 'contestant.status')
            ->orderBy('contestant.name')
            ->get();

        $detailedRankings = [];
        foreach ($contestants as $contestant) {
            // Get all scores for this contestant with criteria details
            $scoreBreakdown = DB::table('score')
                ->join('category', 'score.category_id', '=', 'category.id')
                ->join('judge', 'score.judge_id', '=', 'judge.id')
                ->join('category_criteria', 'score.criteria_id', '=', 'category_criteria.id')
                ->where('score.contestant_id', $contestant->id)
                ->select(
                    'category.name as category_name',
                    'judge.name as judge_name',
                    'score.value as score_value',
                    'category_criteria.name as criteria_name',
                    'category_criteria.percentage as criteria_percentage',
                    'score.created_at as scored_at'
                )
                ->orderBy('category.name')
                ->orderBy('judge.name')
                ->orderBy('category_criteria.name')
                ->get();

            // Group scores by category and calculate weighted scores
            $categoryBreakdown = [];
            $totalWeightedScore = 0;
            
            foreach ($scoreBreakdown as $score) {
                if (!isset($categoryBreakdown[$score->category_name])) {
                    $categoryBreakdown[$score->category_name] = [
                        'total_score' => 0,
                        'total_percentage' => 0,
                        'weighted_score' => 0,
                        'judges' => [],
                        'criteria' => []
                    ];
                }
                
                // Calculate weighted score: (score_value / 100) * criteria_percentage
                $weightedScore = ($score->score_value / 100) * $score->criteria_percentage;
                
                $categoryBreakdown[$score->category_name]['total_score'] += $score->score_value;
                $categoryBreakdown[$score->category_name]['total_percentage'] += $score->criteria_percentage;
                $categoryBreakdown[$score->category_name]['weighted_score'] += $weightedScore;
                $totalWeightedScore += $weightedScore;
                
                // Add judge if not already added
                if (!in_array($score->judge_name, $categoryBreakdown[$score->category_name]['judges'])) {
                    $categoryBreakdown[$score->category_name]['judges'][] = $score->judge_name;
                }
                
                // Add criteria details with weighted score
                $categoryBreakdown[$score->category_name]['criteria'][] = [
                    'name' => $score->criteria_name,
                    'percentage' => $score->criteria_percentage,
                    'score' => $score->score_value,
                    'weighted_score' => $weightedScore,
                    'judge' => $score->judge_name
                ];
            }

            $detailedRankings[] = [
                'id' => $contestant->id,
                'name' => $contestant->name,
                'status' => $contestant->status,
                'total_score' => $totalWeightedScore,
                'category_breakdown' => $categoryBreakdown
            ];
        }

        // Sort rankings by total weighted score
        usort($detailedRankings, function($a, $b) {
            return $b['total_score'] <=> $a['total_score'];
        });

        // Get eliminated and disqualified contestants for overview
        $eliminatedList = DB::table('contestant')
            ->where('status', 'eliminated')
            ->orderBy('updated_at', 'desc')
            ->get();

        $disqualifiedList = DB::table('contestant')
            ->where('status', 'disqualified')
            ->orderBy('updated_at', 'desc')
            ->get();

        return Inertia::render('admin/dashboard', [
            'totalContestants' => $totalContestants,
            'activeContestants' => $activeContestants, 
            'eliminatedContestants' => $eliminatedContestants,
            'disqualifiedContestants' => $disqualifiedContestants,
            'eliminatedList' => $eliminatedList,
            'disqualifiedList' => $disqualifiedList,
            'categories' => $categories,
            'recentScores' => $recentScores,
            'rankings' => $detailedRankings,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }
}
