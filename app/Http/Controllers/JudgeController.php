<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class JudgeController extends Controller
{
    public function index()
    {
        $judges = DB::table('judge')
            ->orderBy('name', 'asc')
            ->get();

        return Inertia::render('admin/judges/index', [
            'judges' => $judges,
            'auth' => [
                'user' => (object) [
                    'id' => session('judge_id'),
                    'name' => session('judge_name'),
                ],
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255'
        ]);

        // Get the highest order value
        $maxOrder = DB::table('judge')->max('order') ?? 0;
        
        // Get the highest number value and increment by 1
        $maxNumber = DB::table('judge')->max('number') ?? 0;

        // Generate a random 4-digit PIN
        $pin = str_pad(random_int(0, 9999), 4, '0', STR_PAD_LEFT);

        DB::table('judge')->insert([
            'name' => $validated['name'],
            'number' => $maxNumber + 1,
            'pin' => $pin,
            'order' => $maxOrder + 1,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        return redirect()->route('admin.judges.index')
            ->with('success', 'Judge added successfully!');
    }

    public function edit($id)
    {
        $judge = DB::table('judge')->where('id', $id)->first();
        
        if (!$judge) {
            abort(404);
        }

        return Inertia::render('admin/judges/edit', [
            'judge' => $judge,
            'auth' => [
                'user' => (object) [
                    'id' => session('judge_id'),
                    'name' => session('judge_name'),
                ],
            ]
        ]);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255'
        ]);

        $judge = DB::table('judge')->where('id', $id)->first();
        
        if (!$judge) {
            abort(404);
        }

        DB::table('judge')
            ->where('id', $id)
            ->update([
                'name' => $validated['name'],
                'updated_at' => now()
            ]);

        return redirect()->route('admin.judges.index')
            ->with('success', 'Judge updated successfully!');
    }

    public function destroy($id)
    {
        $judge = DB::table('judge')->where('id', $id)->first();
        
        if (!$judge) {
            abort(404);
        }

        // Check if judge has scores
        $hasScores = DB::table('score')->where('judge_id', $id)->exists();
        
        if ($hasScores) {
            return back()->with('error', 'Cannot delete judge with existing scores!');
        }

        // Delete the judge
        DB::table('judge')->where('id', $id)->delete();

        return redirect()->route('admin.judges.index')
            ->with('success', 'Judge deleted successfully!');
    }

    public function generatePin($id)
    {
        $judge = DB::table('judge')->where('id', $id)->first();
        
        if (!$judge) {
            abort(404);
        }

        // Generate a new random 4-digit PIN
        $newPin = str_pad(random_int(0, 9999), 4, '0', STR_PAD_LEFT);

        DB::table('judge')
            ->where('id', $id)
            ->update([
                'pin' => $newPin,
                'updated_at' => now()
            ]);

        return redirect()->route('admin.judges.index')
            ->with('success', 'New PIN generated successfully!');
    }

    public function judgeDashboard()
    {
        $judgeId = session('judge_id');
        
        $categories = DB::table('category')
            ->select('id', 'name', 'created_at')
            ->orderBy('name', 'asc')
            ->get();

        // Add contestant counts and scoring info for each category
        $categories = $categories->map(function ($category) use ($judgeId) {
            $category->contestant_count = DB::table('contestant')
                ->where('category_id', $category->id)
                ->count();
            
            $category->total_criteria = DB::table('category_criteria')
                ->where('category_id', $category->id)
                ->count();
            
            // Add scoring progress for this judge
            $totalPossibleScores = $category->contestant_count * $category->total_criteria;
            $scoresGiven = DB::table('score')
                ->where('category_id', $category->id)
                ->where('judge_id', $judgeId)
                ->count();
            
            $category->scores_given = $scoresGiven;
            $category->total_possible_scores = $totalPossibleScores;
            $category->completion_percentage = $totalPossibleScores > 0 ? round(($scoresGiven / $totalPossibleScores) * 100) : 0;
            
            // Get last scoring activity for this category
            $lastScore = DB::table('score')
                ->where('category_id', $category->id)
                ->where('judge_id', $judgeId)
                ->orderBy('created_at', 'desc')
                ->first();
            
            $category->last_scored_at = $lastScore ? $lastScore->created_at : null;
            
            // Get detailed criteria breakdown for this judge
            $criteriaBreakdown = DB::table('score')
                ->join('category_criteria', 'score.criteria_id', '=', 'category_criteria.id')
                ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
                ->where('score.category_id', $category->id)
                ->where('score.judge_id', $judgeId)
                ->select(
                    'category_criteria.name as criteria_name',
                    'category_criteria.percentage as criteria_percentage',
                    'score.value as score_value',
                    DB::raw('COUNT(score.id) as contestants_scored'),
                    DB::raw('AVG(score.value) as average_score'),
                    DB::raw('MAX(score.created_at) as last_scored_at')
                )
                ->groupBy('category_criteria.id', 'category_criteria.name', 'category_criteria.percentage')
                ->orderBy('category_criteria.name')
                ->get();
            
            $category->criteria_breakdown = $criteriaBreakdown;
            
            return $category;
        });

        // Calculate overall statistics
        $totalContestants = DB::table('contestant')->count();
        $totalCategories = $categories->count();
        $totalPossibleScores = $categories->sum('total_possible_scores');
        $totalScoresGiven = $categories->sum('scores_given');
        $overallCompletion = $totalPossibleScores > 0 ? round(($totalScoresGiven / $totalPossibleScores) * 100) : 0;

        // Get recent scoring activity for this judge
        $recentScores = DB::table('score')
            ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
            ->join('category', 'score.category_id', '=', 'category.id')
            ->where('score.judge_id', $judgeId)
            ->select('score.*', 'contestant.name as contestant_name', 'category.name as category_name')
            ->orderBy('score.created_at', 'desc')
            ->limit(5)
            ->get();

        // Get all judges with their scoring statistics
        $allJudges = DB::table('judge')
            ->leftJoin('score', 'judge.id', '=', 'score.judge_id')
            ->select(
                'judge.id',
                'judge.name',
                'judge.pin',
                DB::raw('COUNT(score.id) as total_scores_given'),
                DB::raw('COALESCE(AVG(score.value), 0) as average_score'),
                DB::raw('MAX(score.created_at) as last_scored_at')
            )
            ->groupBy('judge.id', 'judge.name', 'judge.pin')
            ->orderBy('judge.name')
            ->get();

        // Get current rankings with weighted scores
        $contestants = DB::table('contestant')
            ->select('contestant.id', 'contestant.name', 'contestant.status')
            ->orderBy('contestant.name')
            ->get();

        $rankings = [];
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

            // Calculate weighted scores
            $totalWeightedScore = 0;
            foreach ($scoreBreakdown as $score) {
                $weightedScore = ($score->score_value / 100) * $score->criteria_percentage;
                $totalWeightedScore += $weightedScore;
            }

            $rankings[] = [
                'id' => $contestant->id,
                'name' => $contestant->name,
                'status' => $contestant->status,
                'total_score' => $totalWeightedScore,
                'total_raw_scores' => $scoreBreakdown->sum('score_value'),
                'scores_count' => $scoreBreakdown->count()
            ];
        }

        // Sort rankings by total weighted score
        usort($rankings, function($a, $b) {
            return $b['total_score'] <=> $a['total_score'];
        });

        return Inertia::render('judge/dashboard', [
            'categories' => $categories,
            'totalContestants' => $totalContestants,
            'totalCategories' => $totalCategories,
            'totalPossibleScores' => $totalPossibleScores,
            'totalScoresGiven' => $totalScoresGiven,
            'overallCompletion' => $overallCompletion,
            'recentScores' => $recentScores,
            'allJudges' => $allJudges,
            'rankings' => $rankings,
            'auth' => [
                'user' => (object) [
                    'name' => session('judge_name'),
                    'number' => session('judge_id'),
                    'pin' => session('judge_pin'),
                ],
            ],
        ]);
    }

    public function storeScore(Request $request)
    {
        try {
            $validated = $request->validate([
                'contestant_id' => 'required|integer',
                'category_id' => 'required|integer',
                'criteria_id' => 'required|integer',
                'value' => 'required|numeric|min:0|max:100'
            ]);

            $judgeId = session('judge_id');
            $judgeName = session('judge_name');

            if (!$judgeId) {
                return response()->json(['success' => false, 'message' => 'Judge not authenticated. Please login again.'], 401);
            }

            $judge = (object) [
                'id' => $judgeId,
                'name' => $judgeName,
            ];

        // Check if score already exists
            $existingScore = DB::table('score')
                ->where('contestant_id', $validated['contestant_id'])
                ->where('category_id', $validated['category_id'])
                ->where('criteria_id', $validated['criteria_id'])
                ->where('judge_id', $judge->id)
                ->first();

            if ($existingScore) {
                // Update existing score
                DB::table('score')
                    ->where('id', $existingScore->id)
                    ->update([
                        'value' => $validated['value']
                    ]);
            } else {
                // Insert new score
                DB::table('score')->insert([
                    'contestant_id' => $validated['contestant_id'],
                    'category_id' => $validated['category_id'],
                    'criteria_id' => $validated['criteria_id'],
                    'judge_id' => $judge->id,
                    'value' => $validated['value'],
                    'created_at' => now()
                ]);
            }

            return response()->json(['success' => true, 'message' => 'Score saved successfully!']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error saving score: ' . $e->getMessage()], 500);
        }
    }

    public function move(Request $request, $id)
    {
        $validated = $request->validate([
            'direction' => 'required|in:up,down'
        ]);

        $judge = DB::table('judge')->where('id', $id)->first();
        
        if (!$judge) {
            abort(404);
        }

        $direction = $validated['direction'];
        $currentOrder = $judge->order;

        if ($direction === 'up') {
            // Find the judge with the previous order
            $previousJudge = DB::table('judge')
                ->where('order', $currentOrder - 1)
                ->first();

            if ($previousJudge) {
                // Swap orders
                DB::table('judge')->where('id', $judge->id)->update(['order' => $currentOrder - 1]);
                DB::table('judge')->where('id', $previousJudge->id)->update(['order' => $currentOrder]);
            }
        } elseif ($direction === 'down') {
            // Find the judge with the next order
            $nextJudge = DB::table('judge')
                ->where('order', $currentOrder + 1)
                ->first();

            if ($nextJudge) {
                // Swap orders
                DB::table('judge')->where('id', $judge->id)->update(['order' => $currentOrder + 1]);
                DB::table('judge')->where('id', $nextJudge->id)->update(['order' => $currentOrder]);
            }
        }

        return redirect()->route('admin.judges.index')
            ->with('success', 'Judge order updated successfully!');
    }
}
