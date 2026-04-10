<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ContestantController extends Controller
{
    public function index()
    {
        $contestants = DB::table('contestant')
            ->orderBy('order', 'asc')
            ->orderBy('name', 'asc')
            ->get();

        return Inertia::render('admin/contestants/index', [
            'contestants' => $contestants,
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
        $maxOrder = DB::table('contestant')->max('order') ?? 0;

        DB::table('contestant')->insert([
            'name' => $validated['name'],
            'status' => 'active',
            'order' => $maxOrder + 1,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        return redirect()->route('admin.contestants.index')
            ->with('success', 'Contestant added successfully!');
    }

    public function move(Request $request, $id)
    {
        $validated = $request->validate([
            'direction' => 'required|in:up,down'
        ]);

        $contestant = DB::table('contestant')->where('id', $id)->first();
        
        if (!$contestant) {
            abort(404);
        }

        $direction = $validated['direction'];
        $currentOrder = $contestant->order;

        if ($direction === 'up') {
            // Find the contestant with the previous order
            $previousContestant = DB::table('contestant')
                ->where('order', $currentOrder - 1)
                ->first();

            if ($previousContestant) {
                // Swap orders
                DB::table('contestant')->where('id', $contestant->id)->update(['order' => $currentOrder - 1]);
                DB::table('contestant')->where('id', $previousContestant->id)->update(['order' => $currentOrder]);
            }
        } elseif ($direction === 'down') {
            // Find the contestant with the next order
            $nextContestant = DB::table('contestant')
                ->where('order', $currentOrder + 1)
                ->first();

            if ($nextContestant) {
                // Swap orders
                DB::table('contestant')->where('id', $contestant->id)->update(['order' => $currentOrder + 1]);
                DB::table('contestant')->where('id', $nextContestant->id)->update(['order' => $currentOrder]);
            }
        }

        return redirect()->route('admin.contestants.index')
            ->with('success', 'Contestant order updated successfully!');
    }

    public function eliminate($id)
    {
        $contestant = DB::table('contestant')->where('id', $id)->first();
        
        if (!$contestant) {
            abort(404);
        }

        if ($contestant->status !== 'active') {
            return back()->with('error', 'Only active contestants can be eliminated!');
        }

        DB::table('contestant')
            ->where('id', $id)
            ->update([
                'status' => 'eliminated',
                'updated_at' => now()
            ]);

        return redirect()->route('admin.contestants.index')
            ->with('success', 'Contestant eliminated successfully!');
    }

    public function disqualify($id)
    {
        $contestant = DB::table('contestant')->where('id', $id)->first();
        
        if (!$contestant) {
            abort(404);
        }

        if ($contestant->status !== 'active') {
            return back()->with('error', 'Only active contestants can be disqualified!');
        }

        DB::table('contestant')
            ->where('id', $id)
            ->update([
                'status' => 'disqualified',
                'updated_at' => now()
            ]);

        return redirect()->route('admin.contestants.index')
            ->with('success', 'Contestant disqualified successfully!');
    }

    public function edit($id)
    {
        $contestant = DB::table('contestant')->where('id', $id)->first();
        
        if (!$contestant) {
            abort(404);
        }

        return Inertia::render('admin/contestants/edit', [
            'contestant' => $contestant,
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

        $contestant = DB::table('contestant')->where('id', $id)->first();
        
        if (!$contestant) {
            abort(404);
        }

        DB::table('contestant')
            ->where('id', $id)
            ->update([
                'name' => $validated['name'],
                'updated_at' => now()
            ]);

        return redirect()->route('admin.contestants.index')
            ->with('success', 'Contestant updated successfully!');
    }

    public function destroy($id)
    {
        $contestant = DB::table('contestant')->where('id', $id)->first();
        
        if (!$contestant) {
            abort(404);
        }

        // Check if contestant has scores
        $hasScores = DB::table('score')->where('contestant_id', $id)->exists();
        
        if ($hasScores) {
            return back()->with('error', 'Cannot delete contestant with existing scores!');
        }

        // Delete the contestant
        DB::table('contestant')->where('id', $id)->delete();

        // Reorder remaining contestants
        $contestants = DB::table('contestant')->orderBy('order')->get();
        foreach ($contestants as $index => $contestant) {
            DB::table('contestant')
                ->where('id', $contestant->id)
                ->update(['order' => $index + 1]);
        }

        return redirect()->route('admin.contestants.index')
            ->with('success', 'Contestant deleted successfully!');
    }
}
