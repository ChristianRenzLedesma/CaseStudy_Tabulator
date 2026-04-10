<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CriteriaController extends Controller
{
    public function index($categoryId)
    {
        $category = DB::table('category')->where('id', $categoryId)->first();
        
        if (!$category) {
            abort(404);
        }

        $criteria = DB::table('category_criteria')
            ->where('category_id', $categoryId)
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/criteria/index', [
            'category' => $category,
            'criteria' => $criteria,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }

    public function create($categoryId)
    {
        $category = DB::table('category')->where('id', $categoryId)->first();
        
        if (!$category) {
            abort(404);
        }

        return Inertia::render('admin/criteria/create', [
            'category' => $category,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }

    public function store(Request $request, $categoryId)
    {
        $category = DB::table('category')->where('id', $categoryId)->first();
        
        if (!$category) {
            abort(404);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'min_score' => 'required|numeric|min:0|max:100',
            'max_score' => 'required|numeric|min:0|max:100',
            'percentage' => 'required|numeric|min:0|max:100'
        ]);

        // Check if total percentage will exceed 100%
        $existingTotalPercentage = DB::table('category_criteria')
            ->where('category_id', $categoryId)
            ->sum('percentage');

        $newTotalPercentage = $existingTotalPercentage + $validated['percentage'];

        if ($newTotalPercentage > 100) {
            return back()
                ->withInput()
                ->withErrors(['percentage' => "Total percentage cannot exceed 100%. Current total: {$existingTotalPercentage}%, trying to add: {$validated['percentage']}%"]);
        }

        DB::table('category_criteria')->insert([
            'category_id' => $categoryId,
            'name' => $validated['name'],
            'min' => $validated['min_score'],
            'max' => $validated['max_score'],
            'percentage' => $validated['percentage'],
            'created_at' => now()
        ]);

        return redirect()->route('admin.criteria.index', $categoryId)
            ->with('success', 'Criteria created successfully!');
    }

    public function edit($categoryId, $criteriaId)
    {
        $category = DB::table('category')->where('id', $categoryId)->first();
        $criteria = DB::table('category_criteria')
            ->where('id', $criteriaId)
            ->where('category_id', $categoryId)
            ->first();
        
        if (!$category || !$criteria) {
            abort(404);
        }

        return Inertia::render('admin/criteria/edit', [
            'category' => $category,
            'criteria' => $criteria,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
            ]
        ]);
    }

    public function update(Request $request, $categoryId, $criteriaId)
    {
        $category = DB::table('category')->where('id', $categoryId)->first();
        $criteria = DB::table('category_criteria')
            ->where('id', $criteriaId)
            ->where('category_id', $categoryId)
            ->first();
        
        if (!$category || !$criteria) {
            abort(404);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'min_score' => 'required|numeric|min:0|max:100',
            'max_score' => 'required|numeric|min:0|max:100',
            'percentage' => 'required|numeric|min:0|max:100'
        ]);

        // Check if total percentage will exceed 100% (excluding current criteria)
        $existingTotalPercentage = DB::table('category_criteria')
            ->where('category_id', $categoryId)
            ->where('id', '!=', $criteriaId)
            ->sum('percentage');

        $newTotalPercentage = $existingTotalPercentage + $validated['percentage'];

        if ($newTotalPercentage > 100) {
            return back()
                ->withInput()
                ->withErrors(['percentage' => "Total percentage cannot exceed 100%. Current total (excluding this criteria): {$existingTotalPercentage}%, trying to set: {$validated['percentage']}%"]);
        }

        DB::table('category_criteria')
            ->where('id', $criteriaId)
            ->where('category_id', $categoryId)
            ->update([
                'name' => $validated['name'],
                'min' => $validated['min_score'],
                'max' => $validated['max_score'],
                'percentage' => $validated['percentage']
            ]);

        return redirect()->route('admin.criteria.index', $categoryId)
            ->with('success', 'Criteria updated successfully!');
    }

    public function destroy($categoryId, $criteriaId)
    {
        $category = DB::table('category')->where('id', $categoryId)->first();
        $criteria = DB::table('category_criteria')
            ->where('id', $criteriaId)
            ->where('category_id', $categoryId)
            ->first();
        
        if (!$category || !$criteria) {
            abort(404);
        }

        // Check if criteria has scores
        $hasScores = DB::table('score')
            ->where('category_id', $categoryId)
            ->where('criteria_id', $criteriaId)
            ->exists();
        
        if ($hasScores) {
            return back()->with('error', 'Cannot delete criteria with existing scores!');
        }

        DB::table('category_criteria')
            ->where('id', $criteriaId)
            ->where('category_id', $categoryId)
            ->delete();

        return redirect()->route('admin.criteria.index', $categoryId)
            ->with('success', 'Criteria deleted successfully!');
    }
}
