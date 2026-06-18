<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\StockMovementTask;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class StockMovementController extends Controller
{
    public function completeTask(Request $request)
    {
        $request->validate([
            'task_id' => 'required|exists:stock_movement_tasks,id',
            'scanned_batch_id' => 'required', // Must match STB...
            'scanned_basket_id' => 'required|exists:baskets,id' // Physical location verification
        ]);

        return DB::transaction(function() use ($request) {
            $task = StockMovementTask::findOrFail($request->task_id);
            
            // Verification scan (STB ID check)
            if ($task->stock_item_id != $request->scanned_batch_id) {
                throw new \Exception("Wrong Batch Scanned!");
            }

            // Verification scan (Location check)
            if ($task->to_basket_id != $request->scanned_basket_id) {
                throw new \Exception("You are at the wrong basket location!");
            }

            // Update Stock Item Status to "Moved to Basket"
            $statusId = Dependency::where('value', 'Moved To Basket')->first()->id;
            $task->stockItem->update(['status' => $statusId]);

            // Mark Task as Completed
            $task->update([
                'status' => 3,
                'completed_at' => now(),
                'user_id' => Auth::user()->id() // Traceability
            ]);

            return response()->json(['success' => 'Inventory physically verified and moved.']);
        });
    }   
}
