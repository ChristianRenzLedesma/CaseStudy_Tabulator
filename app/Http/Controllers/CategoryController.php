<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = DB::table('category')
            ->select('id', 'name', 'created_at')
            ->groupBy('id', 'name', 'created_at')
            ->get();

        // Add total scores and criteria counts for each category
        $categories = $categories->map(function ($category) {
            $category->total_scores = DB::table('score')
                ->where('category_id', $category->id)
                ->count();
            
            $category->total_criteria = DB::table('category_criteria')
                ->where('category_id', $category->id)
                ->count();
            
            $category->criteria_percent = DB::table('category_criteria')
                ->where('category_id', $category->id)
                ->sum('percentage');
            
            $category->avg_score = DB::table('score')
                ->where('category_id', $category->id)
                ->avg('value');
            
            return $category;
        });

        return inertia('admin/categories/index', [
            'categories' => $categories,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/categories/create', [
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:category,name'
        ]);

        $categoryId = DB::table('category')->insertGetId([
            'name' => $validated['name'],
            'created_at' => now()
        ]);

        return redirect()->route('admin.categories.index')
            ->with('success', 'Category created successfully!');
    }

    public function show($id)
    {
        $category = DB::table('category')->where('id', $id)->first();
        
        if (!$category) {
            abort(404);
        }

        $criteria = DB::table('category_criteria')
            ->where('category_id', $id)
            ->orderBy('name')
            ->get();

        $scores = DB::table('score')
            ->join('contestant', 'score.contestant_id', '=', 'contestant.id')
            ->join('judge', 'score.judge_id', '=', 'judge.id')
            ->where('score.category_id', $id)
            ->select('score.*', 'contestant.name as contestant_name', 'judge.name as judge_name')
            ->orderBy('score.created_at', 'desc')
            ->get();

        return Inertia::render('admin/categories/show', [
            'category' => $category,
            'criteria' => $criteria,
            'scores' => $scores
        ]);
    }

    public function edit($id)
    {
        $category = DB::table('category')->where('id', $id)->first();
        
        if (!$category) {
            abort(404);
        }

        return inertia('admin/categories/edit', [
            'category' => $category,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255'
        ]);

        $category = DB::table('category')->where('id', $id)->first();
        
        if (!$category) {
            abort(404);
        }

        DB::table('category')
            ->where('id', $id)
            ->update([
                'name' => $validated['name']
            ]);

        return redirect()->route('admin.categories.index')
            ->with('success', 'Category updated successfully!');
    }

    public function destroy($id)
    {
        $category = DB::table('category')->where('id', $id)->first();
        
        if (!$category) {
            abort(404);
        }

        // Check if category has scores
        $hasScores = DB::table('score')->where('category_id', $id)->exists();
        
        if ($hasScores) {
            return back()->with('error', 'Cannot delete category with existing scores!');
        }

        DB::table('category')->where('id', $id)->delete();

        return redirect()->route('admin.categories.index')
            ->with('success', 'Category deleted successfully!');
    }

    public function judgeIndex()
    {
        $categories = DB::table('category')
            ->select('id', 'name', 'created_at')
            ->orderBy('name', 'asc')
            ->get();

        // Add contestant counts and criteria info for each category
        $categories = $categories->map(function ($category) {
            $category->contestant_count = DB::table('contestant')
                ->where('category_id', $category->id)
                ->count();
            
            $category->total_criteria = DB::table('category_criteria')
                ->where('category_id', $category->id)
                ->count();
            
            return $category;
        });

        return Inertia::render('judge/categories/index', [
            'categories' => $categories,
            'auth' => [
                'user' => (object) [
                    'id' => session('judge_id'),
                    'name' => session('judge_name'),
                ],
            ]
        ]);
    }

    public function judgeShow($id)
    {
        $category = DB::table('category')->where('id', $id)->first();
        
        if (!$category) {
            abort(404);
        }

        $contestants = DB::table('contestant')
            ->where('category_id', $id)
            ->orderBy('name', 'asc')
            ->get();

        $criteria = DB::table('category_criteria')
            ->where('category_id', $id)
            ->orderBy('name', 'asc')
            ->get();

        $judge = (object) [
            'id' => session('judge_id'),
            'name' => session('judge_name'),
        ];

        // Get existing scores for this judge
        $scores = DB::table('score')
            ->where('category_id', $id)
            ->where('judge_id', $judge->id)
            ->get()
            ->keyBy(function ($score) {
                return $score->contestant_id . '_' . $score->criteria_id;
            });

        return Inertia::render('judge/categories/show', [
            'category' => $category,
            'contestants' => $contestants,
            'criteria' => $criteria,
            'scores' => $scores,
            'auth' => [
                'user' => $judge,
            ]
        ]);
    }
}
