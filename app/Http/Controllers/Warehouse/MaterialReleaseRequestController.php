<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionMaterialRequest;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;

class MaterialReleaseRequestController extends Controller
{
    use DataTableTrait;

    public function requests(){
        return inertia('Warehouse/Request/Main');
    }

    public function getMaterialRequests(Request $request){
        $requests = ProductionMaterialRequest::where('status', '>=', 1)
            ->with(['getProduction:id,status'])
            ->select('production_lot_id', 'iteration')
            ->selectRaw('MAX(id) as id, MAX(created_at) as created_at')
            ->groupBy('production_lot_id', 'iteration')
            ->paginate($request->rowsPerPage ?? 10)->withQueryString();

        return $requests;
    }

    public function viewMaterialsReqested(Request $request){
        $materialRequest = ProductionMaterialRequest::with(['getProduction:id,status'])->findOrFail($request->requestId);
        
        return inertia('Warehouse/Request/View', ['request' => $materialRequest]);
    }

    public function getMaterialsRequested(Request $request){
        $materialRequest = ProductionMaterialRequest::findOrFail($request->requestId);

        return $this->tableSearch(ProductionMaterialRequest::class, ['materialGroup.material.name'], [
            'production_lot_id' => $materialRequest->production_lot_id,
            'iteration' => $materialRequest->iteration
        ], ['materialGroup.material']);
    }
}
