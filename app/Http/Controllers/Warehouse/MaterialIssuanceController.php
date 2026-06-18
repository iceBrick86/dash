<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionLot;
use App\Models\Production\ProductionMaterialRequest;
use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\MaterialIssuance;
use App\Models\Warehouse\StockItem;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MaterialIssuanceController extends Controller
{
    use DataTableTrait;

    public function issueFromBatch($requestId, $stockItemId, $qty, $weight)
    {
        return DB::transaction(function () use ($requestId, $stockItemId, $qty, $weight) {
            $item = StockItem::findOrFail($stockItemId);

            $statusMoveedToBasket = Dependency::where('value', 'Moved To Basket')->first()->id;

            if($item->status != $statusMoveedToBasket){
                throw new \Exception("Only raw material from basket can be issued.");
            }

            if ($item->available_qty < $qty) {
                throw new \Exception("Insufficient stock in batch");
            }

            return MaterialIssuance::create([
                'production_material_request_id' => $requestId,
                'stock_item_id' => $stockItemId,
                'qty' => $qty,
                'weight' => $weight,
                'status' => 0, // issued
            ]);
        });
    }

    public function rollbackRequestIssuance($requestId)
    {
        return DB::transaction(function () use ($requestId) {
            $issuance = MaterialIssuance::where('production_material_request_id', $requestId);
            return $issuance->delete(); 
        });
    }


    public function addItemToRequest(Request $request){
        $request->validate([
            "requestId" => "required|exists:production_material_requests,id",
            "stockBatch" => "required",
            "units" => "required|numeric",
            "weight" => "required|numeric"
        ]);

        try {
            $this->issueFromBatch($request->requestId, $this->trimSearchField($request->stockBatch), $request->units, $request->weight);
        } catch (\Exception $e) {
            return redirect()->back()->withErrors([
                "error" => $e->getMessage()
            ]);
        }
    }

    public function getMaterialsIssuences($requestId){
        $issuences = MaterialIssuance::with(['stockBatch'])->where('production_material_request_id', $requestId)->get();
        return response()->json($issuences);
    }

    public function confirmMaterialRelease(Request $request){
        $request->validate([
            'productionId' => 'required|exists:production_lots,id',
            "iteration" => "required|integer"
        ]);

        try {
            return DB::transaction(function () use ($request) {
                $requests = ProductionMaterialRequest::where('production_lot_id', $request->productionId)
                    ->where('iteration', $request->iteration)
                    ->with('issuances')
                    ->get();

                if ($requests->isEmpty()) {
                    throw new \Exception("No requests found for this iteration.");
                }

                foreach ($requests as $matReq) {
                    $totalIssued = $matReq->issuances->sum('qty');

                    if ($totalIssued < $matReq->qty) {
                        throw new \Exception("Cannot confirm: {$matReq->materialGroup->material->name} is short. (Issued: $totalIssued, Needed: {$matReq->qty})");
                    }

                    $matReq->update(['status' => 2]);
                    $matReq->issuances()->update(['status' => 1]);
                }

                $production = ProductionLot::findOrFail($request->productionId);
                $production->update(['status' => 2]);

                return redirect()->back()->with('success', 'Materials released and statuses updated.');
            });
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    public function rollbackMaterialRelease(Request $request){
        $request->validate([
            'productionId' => 'required|exists:production_lots,id',
            "iteration" => "required|integer"
        ]);

        try {
            return DB::transaction(function () use ($request) {

                if($request->iteration != 1){
                    throw new \Exception("Material relased for in production lots caanot be roll backed.");
                }

                $production = ProductionLot::findOrFail($request->productionId);

                if($production->status > 2){
                    throw new \Exception("Production is started cannot rollback this request.");
                }

                $requests = ProductionMaterialRequest::where('production_lot_id', $request->productionId)
                    ->where('iteration', $request->iteration)
                    ->with('issuances')
                    ->get();

                if ($requests->isEmpty()) {
                    throw new \Exception("No requests found for this iteration.");
                }

                foreach ($requests as $matReq) {
                    $this->rollbackRequestIssuance($matReq->id);

                    $matReq->update(['status' => 1]);
                }
                
                $production->update(['status' => 1]);

                return redirect()->back()->with('success', 'Materials issuances rollbacked and statuses updated.');
            });
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
    }
}
