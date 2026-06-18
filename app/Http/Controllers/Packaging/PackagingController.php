<?php

namespace App\Http\Controllers\Packaging;

use App\Http\Controllers\Controller;
use App\Models\Packaging\BatchUtilization;
use App\Models\Packaging\PackagingUnit;
use App\Models\Packaging\ShipmentOrderItem;
use App\Models\Production\ProductionBatch;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PackagingController extends Controller
{
    use DataTableTrait;

    public function index(){
        return inertia('Packaging/Pack/Main');
    }

    public function packagings(){
        return $this->tableSearch(PackagingUnit::class, ['recipe_id', 'unit_size'], with: ['recipe:id', 'measurement:id,value']);
    }

    public function addPackagingUnit(Request $request){
        $request->validate([
            "product" => "required|exists:recipes,id",
            "unit_size" => "required|numeric|gt:0",
            "measurement" => "required|exists:dependencies,id",
            "units" => "required|numeric|integer|min:1",
        ]);

        PackagingUnit::create([
            "recipe_id" => $request->product,
            "unit_size" => $request->unit_size,
            "measurement" => $request->measurement,
            "units" => $request->units,
        ]);

        return back()->with([
            "success" => "New Package added successfully"
        ]);
    }

    public function viewPackage($packageId){
        $package = PackagingUnit::with(['recipe:id', 'measurement:id,value'])->findOrFail($packageId);

        return inertia('Packaging/Pack/View', ['packaging' => $package]);
    }

    public function getPackageBatches(Request $request){
        return $this->tableSearch(BatchUtilization::class, ['production_batch_id', 'qty_utilized'], ['packaging_unit_id' => $request->packageId], [
            'batch:id,production_lot_id,ended_at',
            'batch.production:id,production_order_id',
            'batch.production.order:id,recipe_id',
            'batch.production.order.orderedProduct:id,unit_measurement,lifespan',
            'batch.production.order.orderedProduct.measurement:id,value',
        ]);
    }

    public function addBatchToPackagingUnit(Request $request){
        $request->validate([
            "item_id" => "required|exists:packaging_units,id",
            "batch_id" => "required",
            "qty" => "required|numeric|gt:0"
        ]);

        

        try {
            $packaging = PackagingUnit::findOrFail($request->item_id);
            if($packaging->status != 1){
                throw ValidationException::withMessages([
                    "item_id" => "This package has already been finalized."
                ]);
            }

            $batch = ProductionBatch::with(['production.order.orderedProduct:id'])->find($this->trimSearchField($request->batch_id));
            
            if(!$batch){
                new \Exception('Selected batch is not found');
            }

            if($batch->qty_available < $request->qty){
                throw ValidationException::withMessages([
                    "qty" => "Only $batch->qty_available qty is available"
                ]);
            }

            if($packaging->recipe_id != $batch->production->order->recipe_id){
                throw ValidationException::withMessages([
                    "qty" => "Only " . $batch->production->order->orderedProduct->recipe_name . " batches can be added"
                ]);
            }

            if($packaging->batches()->where(['production_batch_id' => $batch->id])->exists()){
                throw ValidationException::withMessages([
                    "batch_id" => "This batch is already added to this package."
                ]);
            }
            
            DB::transaction(function() use($request, $batch){
                BatchUtilization::create([
                    'packaging_unit_id' => $request->item_id,
                    'production_batch_id' => $this->trimSearchField($request->batch_id),
                    'qty_utilized' => $request->qty
                ]);

                $batch->qty_consumed += $request->qty;
                $batch->save();
            });

            return back()->with([
                "success" => "Batch added to package successfully"
            ]);
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }

    public function removeBatchFromPackagingUnit(Request $request){
        $request->validate([
            "id" => "required|exists:batch_utilizations,id"
        ]);

        $batch = BatchUtilization::with(['package'])->findOrFail($request->id);

        try {
            DB::transaction(function() use($batch){
                $package = $batch->package;
                if($package->status != 1){
                    throw ValidationException::withMessages([
                        "id" => "Batch is finalized caanot modify."
                    ]);
                }

                $productionBatch = ProductionBatch::findOrFail($batch->production_batch_id);

                $productionBatch->qty_consumed -= $batch->qty_utilized;
                $productionBatch->save();

                $batch->delete();
            });

            return back()->with([
                "success" => "Batch remove from package successfully"
            ]);
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }

    public function lockPackage(Request $request){
        $request->validate([
            "packageUnitId" => "required|exists:packaging_units,id"
        ]);

        $package = PackagingUnit::findOrFail($request->packageUnitId);

        if ($package->status === 2) {
            return back()->withErrors(["error" => "This package is already locked."]);
        }

        if ($package->batches()->count() <= 0) {
            return back()->withErrors(["error" => "Cannot lock an empty package."]);
        }

        $package->status = 2;
        $package->save();

        return back()->with([
            "success" => "Package locked and moved to inventory successfully"
        ]);
    }
}
