<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionBatch;
use App\Models\Production\ProductionLot;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ProductionBatchController extends Controller
{
    public function addBatch(Request $request){
        $request->validate([
            "productionId" => "required|exists:production_lots,id",
            "qty" => "required|numeric|min:0.1",
            "start_date" => "required",
            "start_time" => "required",
            "end_date" => "required",
            "end_time" => "required"
        ]);

        try {
            $newBatch = DB::transaction(function() use($request) {
                $production = ProductionLot::findOrFail($request->productionId);

                $batch = ProductionBatch::updateOrCreate(['id' => $request->batchId],[
                    'production_lot_id' => $request->productionId,
                    'qty' => $request->qty,
                    'started_at' => Carbon::parse($request->start_date . ' ' . $request->start_time),
                    'ended_at' => Carbon::parse($request->end_date . ' ' . $request->end_time),
                ]);

                $batch->members()->attach($production->owner);

                $production->qty_produced += $request->qty;
                $production->save();

                return $batch;
            });

            return back()->with([
                "success" => $newBatch->id
            ]);

        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }

    public function batchAccounts($batchId){
        $batch = ProductionBatch::with(['members.roles'])->findOrFail($batchId);

        return response()->json($batch->members);
    }

    public function addMember(Request $request){
        $request->validate([
            'batchId' => "required|exists:production_batches,id",
            'accountId' => "required|exists:users,id"
        ]);

        $batch = ProductionBatch::find($request->batchId);

        try {
            if ($batch->members()->where('user_id', $request->accountId)->exists()) {
                throw new \Exception('This member is already part of the batch.');
            }

            $batch->members()->attach($request->accountId);

            return back()->with([
                "success" => "New member added successfully"
            ]);
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }

    public function removeMember(Request $request){
        $request->validate([
            'batchId' => "required|exists:production_batches,id",
            'memberId' => "required|exists:users,id"
        ]);

        try {
            $batch = ProductionBatch::with(['production'])->findOrFail($request->batchId);

            if($batch->production->owner == $request->memberId){
                return back()->withErrors([
                    "error" => "Production owner cannot be removed."
                ]);
            }

            $deleted = $batch->members()->detach($request->memberId);

            if (!$deleted) {
                return back()->withErrors([
                    "error" => "This member is not part of this batch."
                ]);
            }

            return back()->with([
                "success" => "Member removed successfully"
            ]);
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }

    public function deleteBatch($batchId){
        $batch = ProductionBatch::with(['production'])->findOrFail($batchId);

        if($batch->production->owner != Auth::user()->id){
            return back()->withErrors([
                "error" => "Only production owner can remove batches"
            ]);
        }

        DB::transaction(function() use($batch){
            $qtyRemoving = $batch->qty;
            $batch->delete();
            $production = $batch->production;
    
            $production->qty_produced -= $qtyRemoving;
            $production->save();
        });


        return back()->with([
            "success" => "Batch deleted successfully"
        ]);
    }
}
