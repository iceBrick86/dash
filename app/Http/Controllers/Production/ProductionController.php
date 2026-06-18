<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\BillOfMaterial;
use App\Models\Production\ProductionLot;
use App\Models\Production\ProductionMaterialRequest;
use App\Models\Production\ProductionOrder;
use App\Models\Production\ProductionTestJob;
use App\Models\Production\Recipe;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductionController extends Controller
{
    use DataTableTrait;

    public function productionAssigned(){
        return inertia('Production/Process/Assigned');
    }

    public function getProductionAssigned(Request $request){
        return $this->tableSearch(ProductionOrder::class, [], ['manager' => Auth::user()->id, 'verified' => 1], ['productionManager', 'orderedProduct']);
    }

    public function production(){
        return inertia('Production/Process/Main');
    }

    public function acceptProductionOrder(Request $request){
        $request->validate([
            "order" => "required"
        ]);

        $productionOrder = ProductionOrder::findOrFail($request->order);
    }

    public function rejectProductionOrder(Request $request){
        $request->validate([
            "order" => "required"
        ]);

        $productionOrder = ProductionOrder::findOrFail($request->order);
        $productionOrder->manager = null;
        $productionOrder->status = 3; // rejected
        $productionOrder->save();

        return response()->json([
            "success" => "Order rejected successfully"
        ]);
    }

    public function viewAssignedProductionDetails($orderId){
        $order = ProductionOrder::with(['orderedProduct' => function($query){
            $query->select('id', 'name');
        }, 'orderedProduct.bom', 'orderedProduct.bom.material' => function($query){
            return $query->withStockMetrics();
        }])->findOrFail($orderId);

        return inertia('Production/Process/Confirm', [
            'order' => $order
        ]);
    }

    public function viewRequestedMaterialProdcutions(Request $request){
        return $this->tableSearch(ProductionMaterialRequest::class, ['production.manager.name', 'qty'], ['status' => 1, 'bill_of_material_id' => $request->materialId], ['production.manager:id,name,email']);
    }

    public function startProduction(Request $request){

        
        $request->validate([
            'orderId' => "required",
            'qty' => "required|numeric"
        ]);
        
        $orderId = $request->orderId;
        $requestedQty = $request->qty;

        $order = ProductionOrder::findOrFail($orderId);

        if($order->status != 2){
            throw ValidationException::withMessages([
                'orderId' => "Order has already been fullfilled."
            ]);
        }

        $totalOrderFullfilledQty = ProductionLot::where('production_order_id', $orderId)->sum('qty') ?? 0;

        if($order->qty < $totalOrderFullfilledQty + $requestedQty){
            throw ValidationException::withMessages([
                'qty' => "Total request qty must be less than ordered qty."
            ]);
        }

        try {
            DB::transaction(function() use ($order, $request) {
                $newProduction = ProductionLot::create([
                    'production_order_id' => $order->id,
                    'qty' => $request->qty,
                    'owner' => $order->manager
                ]);
        
                $this->requestMaterialRelease($order, $newProduction, $request->qty);

                $totalQty = ProductionLot::where('production_oder_id', $order->id)->sum('qty');

                if($totalQty >= $order->qty){
                    $order->update([
                        'status' => 3 // order completed
                    ]);
                }

            });

            return redirect()->back()->with("success", "Production started and materials requested.");
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw ValidationException::withMessages([
                'qty' => $e->getMessage()
            ]);
        }
    }

    public function requestMaterialRelease($order, $production, $requestedQty){
        $bom = BillOfMaterial::where('recipe_id', $order->recipe_id)
            ->with(['material' => fn($q) => $q->withStockMetrics()])
            ->get();

        $nextIteration = ProductionMaterialRequest::where('production_lot_id', $production->id)->max('iteration') + 1;

        foreach ($bom as $bomMaterial) {
            $needed = ($bomMaterial->percentage / 100) * $requestedQty;

            throw_if(
                $needed > $bomMaterial->material->total_available_stock,
                \Exception::class,
                "{$bomMaterial->material->name} is out of stock (Need: {$needed}, Have: {$bomMaterial->material->total_available_stock})"
            );

            ProductionMaterialRequest::create([
                'production_lot_id' => $production->id,
                'bill_of_material_id' => $bomMaterial->id,
                'qty' => $needed,
                'iteration' => $nextIteration,
            ]);
        }
    }

    public function productionAccepted(Request $request){
        return $this->tableSearch(ProductionLot::class, ['production_order_id'], ['owner' => Auth::user()->id], ['order:id,recipe_id']);
    }

    public function viewProduction($productionId){
        $production = ProductionLot::with(['batches', 'order.orderedProduct.bom', 'order.orderedProduct.bom.material' => function($query){
            $query->withStockMetrics();
        }])->findOrFail($productionId);

        return inertia('Production/Process/View', [
            'production' => $production
        ]);
    }

    public function materialReceived(Request $request){
        $request->validate([
            'productionId' => "required"
        ]);

        $production = ProductionLot::findOrFail($request->productionId);

        if($production->status == 2){
            $production->status = 3;
            $production->save();
        }else{
            throw ValidationException::withMessages([
                "productionId" => "Materials have not been issued yet!"
            ]);
        }

        return back()->with([
            "success" => "Production initiated successfully."
        ]);
    }

    public function startTesting(Request $request){
        $request->validate([
            "productionId" => "required"
        ]);

        $production = ProductionLot::findOrFail($request->productionId);

        if($production->batches()->count() == 0){
            return back()->withErrors([
                "error" => "Add at leat one batch to this production to send for testing"
            ]);
        }

        try {
            DB::transaction(function() use($production){
                $production->update([
                    'status' => 4
                ]);

                ProductionTestJob::create([
                    'production_lot_id' => $production->id
                ]);
            });
        } catch (\Exception $e) {
            return back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }

        return back()->with([
            "success" => "Testing ticket generated"
        ]);
    }
}
