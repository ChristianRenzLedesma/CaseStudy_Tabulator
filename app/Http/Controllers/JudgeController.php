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
            ->orderBy('order', 'asc')
            ->orderBy('name', 'asc')
            ->get();

        return Inertia::render('admin/judges/index', [
            'judges' => $judges,
            'auth' => [
                'user' => Auth::guard('admin')->user(),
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

        // Generate a random 4-digit PIN
        $pin = str_pad(random_int(0, 9999), 4, '0', STR_PAD_LEFT);

        DB::table('judge')->insert([
            'name' => $validated['name'],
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
                'user' => Auth::guard('admin')->user(),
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

        // Reorder remaining judges
        $judges = DB::table('judge')->orderBy('order')->get();
        foreach ($judges as $index => $judge) {
            DB::table('judge')
                ->where('id', $judge->id)
                ->update(['order' => $index + 1]);
        }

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
