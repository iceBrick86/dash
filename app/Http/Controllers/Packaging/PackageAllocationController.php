<?php

namespace App\Http\Controllers\Packaging;

use App\Http\Controllers\Controller;
use App\Models\Packaging\PackageAllocation;
use App\Models\Packaging\PackagingUnit;
use App\Models\Packaging\ShipmentOrderItem;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PackageAllocationController extends Controller
{
    use DataTableTrait;

    public function index(){
        return inertia('Packaging/Allocation/Main');
    }

    public function itemAllocation(Request $request){
        return ShipmentOrderItem::whereHas('order', function($query){
            $query->where('status', '>', 1);
        })->where('recipe_id', 'LIKE', '%' . $this->trimSearchField($request->search) . '%')
        ->where('shipment_order_id', 'LIKE', '%' . $this->trimSearchField($request->search) . '%')
        ->with([
            'order:id,status', 'recipe:id', 'measurement:id,value'
        ])
        ->availableUnits()
        ->paginate($request->rowsPerPage ?? 10)->withQueryString();
    }

    public function viewAllocationItem($shipmentItemId){
        $item = ShipmentOrderItem::with(['order:id,status', 'recipe:id', 'measurement:id,value'])->findOrFail($shipmentItemId);

        return inertia('Packaging/Allocation/View', ['item' => $item]);
    }

    public function allocatePackage(Request $request){
        $request->validate([
            "item_id" => "required|exists:shipment_order_items,id",
            "package_id" => "required",
            "units" => "required|numeric|integer|min:1"
        ]);

        $packageId = $this->trimSearchField($request->package_id);

        try {
            return DB::transaction(function() use ($request, $packageId) {
                $package = PackagingUnit::lockForUpdate()->findOrFail($packageId);
                $item    = ShipmentOrderItem::with('order')->findOrFail($request->item_id);

                if ($item->order->status != 2) {
                    throw new \Exception("Order is not in a modifiable state.");
                }
                if ($package->status != 2) {
                    throw new \Exception("This package is still in the packaging stage.");
                }
                
                $available = $package->units - $package->units_consumed;
                if ($available < $request->units) {
                    throw new \Exception("Only {$available} unit(s) available.");
                }

                $allocation = PackageAllocation::firstOrNew([
                    'packaging_unit_id'      => $package->id,
                    'shipment_order_item_id' => $item->id
                ]);

                $isNew = !$allocation->exists;
                $allocation->units += $request->units;
                $allocation->save();

                $package->increment('units_consumed', $request->units);

                return back()->with("success", "Package " . ($isNew ? "added" : "updated") . " successfully.");
            });

        } catch (\Exception $e) {
            return back()->withErrors(["error" => $e->getMessage()]);
        }
    }

    public function viewAllocatedPackages(Request $request){
        return $this->tableSearch(PackageAllocation::class, ['id', 'units'], ['shipment_order_item_id' => $request->shipmentItemId], with : ['package:id,measurement', 'package.measurement:id,value']);
    }
}
