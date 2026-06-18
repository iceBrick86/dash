<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\Basket;
use App\Models\Warehouse\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class WarehouseController extends Controller
{
    public function dashboard(){
        return inertia('Dashboard');
    }

    public function warehouse(){
        return inertia('Warehouse/Structure/Main', [
            'warehouses' => Warehouse::query()->withCount([
                'baskets as basket_count', 
                'baskets as baskets_available_count' => function ($query) {
                    $query->where('available', 1);
                }
            ])
            ->orderBy('id', 'desc')
            ->get()
        ]);
    }

    public function structure($id){
        return inertia('Warehouse/Structure/Warehouse', [
            'warehouse' => Warehouse::findOrFail($id)
        ]);
    }

    public function getWarehouse($warehouseId){
        $baskets = Basket::where('warehouse_id', $warehouseId)
            ->orderBy('lane')
            ->orderBy('bay')
            ->orderBy('level')
            ->get();

        $map = $baskets->groupBy('lane')->map(function ($laneGroup) {
            return $laneGroup->groupBy('bay')->map(function ($bayGroup) {
                return $bayGroup->groupBy('level');
            });
        });

        return response()->json([
            'warehouse' => Warehouse::find($warehouseId),
            'map' => $map
        ]);
    }

    public function getLanes($warehouseId){
        $warehouse = Warehouse::findOrFail($warehouseId);
        return response()->json($warehouse->lanes);
    }

    public function getBays($warehouseId, $laneId){
        $rows = Basket::where('warehouse_id', $warehouseId)
                  ->where('lane', $laneId)
                  ->distinct()
                  ->pluck('bay');
    
        return response()->json($rows);
    }

    public function getLevels($warehouseId, $laneId, $bayId){
        $levels = Basket::where('warehouse_id', $warehouseId)
                  ->where('lane', $laneId)
                  ->where('bay', $bayId)
                  ->distinct()
                  ->pluck('level');

        return response()->json($levels);
    }

    public function getBaskets($warehouseId, $laneId, $bayId, $levelId){
        $baskets = Basket::where('warehouse_id', $warehouseId)
                  ->where('lane', $laneId)
                  ->where('bay', $bayId)
                  ->where('level', $levelId)
                  ->get();

        return response()->json($baskets);
    }

    public function getAllBaskets($warehouseId)
    {
        // Fetch records matching target constraints
        $baskets = Basket::where('warehouse_id', $warehouseId)->get();

        // Force strict JSON array response layout format
        return response()->json($baskets);
    }



    public function storeWarehouse(Request $request){
        $request->validate([
            "name" => "required",
            "description" => "required"
        ]);

        Warehouse::create([
            "name" => $request->name,
            "description" => $request->description
        ]);

        return redirect()->back()->with([
            "success" => "New warehouse added"
        ]);
    }

    public function newLane(Request $request){
        $request->validate([
            "warehouse_id" => "required",
            "lane_count" => "required|numeric|min:1"
        ]);

        $nextLane = Basket::where('warehouse_id', $request->warehouse_id)->max('lane') + 1;

        $this->addBaskets($request->lane_count, [
            'warehouse_id' => $request->warehouse_id,
            'lane' => $nextLane
        ], 'lane');

        return redirect()->back()->with([
            'success' => 'New lane added successfully'
        ]);
    }

    public function newBay(Request $request){
        $request->validate([
            "warehouse_id" => "required",
            "lane" => "required",
            "bay_count" => "required|numeric|min:1"
        ]);

        $nextRow = Basket::where('warehouse_id', $request->warehouse_id)->where('lane', $request->lane)->max('bay') + 1;

        $this->addBaskets($request->bay_count, [
            "warehouse_id" => $request->warehouse_id,
            "lane" => $request->lane,
            "bay" => $nextRow
        ], 'bay'); 

        return redirect()->back()->with([
            'success' => 'New bay added successfully',
        ]);
    }

    public function newLevel(Request $request){
        $request->validate([
            "warehouse_id" => "required",
            "lane" => "required",
            "bay" => "required",
            "level_count" => "required|numeric|min:1"
        ]);

        $nextLevel = Basket::where('warehouse_id', $request->warehouse_id)
                    ->where('lane', $request->lane)
                    ->where('bay', $request->bay)
                    ->max('level') + 1;

        $this->addBaskets($request->level_count, [
            "warehouse_id" => $request->warehouse_id,
            "lane" => $request->lane,
            "bay" => $request->bay,
            "level" => $nextLevel
        ], 'level'); 

        return redirect()->back()->with([
            'success' => 'New level added successfully',
        ]);
    }

    public function newBasket(Request $request){
        $request->validate([
            "warehouse_id" => "required",
            "lane" => "required",
            "bay" => "required",
            "level" => "required",
            "basket_count" => "required|numeric|min:1"
        ]);

        $nextBasket = Basket::where('warehouse_id', $request->warehouse_id)
                        ->where('lane', $request->lane)
                        ->where('bay', $request->bay)
                        ->where('level', $request->level)
                        ->max('basket') + 1;

        if(($nextBasket + $request->basket_count - 1 ) > 4){
            throw ValidationException::withMessages([
                'basket_count' => "Basket should not exceed total of 4"
            ]);
        }

        $this->addBaskets($request->basket_count, [
            "warehouse_id" => $request->warehouse_id,
            "lane" => $request->lane,
            "bay" => $request->bay,
            "level" => $request->level,
            "basket" => $nextBasket
        ], 'basket'); 
    }

    public function duplicateLane(Request $request){
        $request->validate([
            "warehouse_id" => "required",
            "lane_id" => "required"
        ]);

        $sourceLane = Basket::findOrFail($request->lane_id)->lane;
        $nextLane = Basket::where('warehouse_id', $request->warehouse_id)->max('lane') + 1;

        $this->cloneBaskets($request->warehouse_id, ['lane' => $sourceLane], ['lane' => $nextLane]);
    }

    private function addBaskets(int $count, array $attributes, string $incrementField){
        $startValue = (int)$attributes[$incrementField];

        DB::transaction(function() use($count, $attributes, $incrementField, $startValue){
            for($i = 0; $i < $count; $i++){
                $currentAttributes = $attributes;
                $currentAttributes[$incrementField] = $startValue + $i;
    
                $data = array_merge([
                    "bay" => 1,
                    "level" => 1,
                    "basket" => 1,
                    'available' => true
                ], $currentAttributes);
    
                Basket::create($data);
            }
        });
    }

    private function cloneBaskets($warehouseId, array $searchCriteria, array $overrides) 
    {
        $records = Basket::where('warehouse_id', $warehouseId)
                        ->where($searchCriteria)
                        ->get();

        return DB::transaction(function () use ($records, $overrides) {
            foreach ($records as $record) {
                $clone = $record->replicate();
                
                $clone->fill($overrides);

                $clone->save();
            }
        });
    }

    public function reduceArchitecture(Request $request, $type, $id) {
        $validated = $request->validate([
            'warehouse_id' => 'required|integer|exists:warehouses,id',
            'lane'         => 'required_if:type,bay,level|integer',
            'bay'          => 'required_if:type,level|integer',
        ]);

        return DB::transaction(function () use ($type, $id, $request) {
            $query = Basket::where('warehouse_id', $request->warehouse_id)->lockForUpdate();

            $target = match ($type) {
                'lane'   => (clone $query)->where('lane', $id)->first(),
                'bay'    => (clone $query)->where('lane', $request->lane)->where('bay', $id)->first(),
                'level'  => (clone $query)->where('lane', $request->lane)->where('bay', $request->bay)->where('level', $id)->first(),
                'basket' => (clone $query)->where('id', $id)->first(),
                default  => null
            };

            if (!$target) {
                throw ValidationException::withMessages(['architecture' => "The selected $type no longer exists."]);
            }

            $baseCheck = Basket::where('warehouse_id', $target->warehouse_id);
            
            // 1. LIFO CHECK (Same as before)
            $hasHigher = match ($type) {
                'lane'   => (clone $baseCheck)->where('lane', '>', $target->lane)->exists(),
                'bay'    => (clone $baseCheck)->where('lane', $target->lane)->where('bay', '>', $target->bay)->exists(),
                'level'  => (clone $baseCheck)->where('lane', $target->lane)->where('bay', $target->bay)->where('level', '>', $target->level)->exists(),
                'basket' => (clone $baseCheck)->where('lane', $target->lane)->where('bay', $target->bay)->where('level', $target->level)->where('basket', '>', $target->basket)->exists(),
            };

            if ($hasHigher) {
                throw ValidationException::withMessages(['architecture' => "Sequence error: You can only remove the last $type."]);
            }

            // 2. ORPHAN PREVENTION LOGIC (The new requirement)
            // Check if this is the last child in its parent container
            match ($type) {
                'basket' => $this->checkIfLast($baseCheck, ['lane' => $target->lane, 'bay' => $target->bay, 'level' => $target->level], 'Basket', 'Level'),
                'level'  => $this->checkIfLast($baseCheck, ['lane' => $target->lane, 'bay' => $target->bay], 'Level', 'Bay'),
                'bay'    => $this->checkIfLast($baseCheck, ['lane' => $target->lane], 'Bay', 'Lane'),
                'lane'   => null, // Lanes are top-level, they can be deleted until 0.
            };

            // 3. EXECUTION
            $deleteQuery = Basket::where('warehouse_id', $target->warehouse_id);
            match ($type) {
                'lane'   => $deleteQuery->where('lane', $target->lane),
                'bay'    => $deleteQuery->where('lane', $target->lane)->where('bay', $target->bay),
                'level'  => $deleteQuery->where('lane', $target->lane)->where('bay', $target->bay)->where('level', $target->level),
                'basket' => $deleteQuery->where('id', $target->id),
            };

            $deletedCount = $deleteQuery->delete();

            return response()->json(['message' => "Successfully removed $type."]);
        });
    }

    /**
     * Helper to check if the current item is the last one in its parent container.
     */
    private function checkIfLast($baseQuery, array $filters, $currentTypeName, $parentTypeName) {
        $count = (clone $baseQuery);
        foreach ($filters as $column => $value) {
            $count->where($column, $value);
        }

        if ($count->count() === 1) {
            throw ValidationException::withMessages([
                'architecture' => "This is the last $currentTypeName. To remove it, you must delete the entire $parentTypeName."
            ]);
        }
    }

}