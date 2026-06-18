<?php

namespace App\Http\Controllers\Packaging;

use App\Http\Controllers\Controller;
use App\Models\Packaging\ShipmentOrder;
use App\Models\Packaging\ShipmentOrderItem;
use App\Models\Production\Recipe;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ShipmentOrderController extends Controller
{
    use DataTableTrait;

    public function index(){
        return inertia('Packaging/Order/Main');
    }

    public function store(Request $request){
        $request->validate([
            "customer_name" => "required",
            "order_form_number" => "required",
            "priority" => "required|numeric|max:10",
            "delivery_date" => "required",
        ]);

        ShipmentOrder::updateOrCreate(['id' => $request->order_id], [
            'customer_name' => $request->customer_name,
            'order_form_number' => $request->order_form_number,
            'priority' => $request->priority,
            'delivery_date' => $request->delivery_date,
            'owner' => Auth::user()->id,
        ]);

        return back()->with([
            "success" => "New shipment order added successfully"
        ]);
    }

    public function getShipmentOrder(Request $request){
        return $this->tableSearch(ShipmentOrder::class, ['customer_name', 'order_form_number']);
    }

    public function delete(Request $request){
        $request->validate([
            "orderId" => "required"
        ]);

        $order = ShipmentOrder::findOrFail($request->orderId);

        if($order->status != 1){
            throw ValidationException::withMessages([
                "orderId" => "Only orders that are not confirmed can be deleted"
            ]);
        }

        $order->delete();

        return back()->with([
            "success" => "Shipment order removed successfully"
        ]);
    }

    public function confirm(Request $request){
        $request->validate([
            "orderId" => "required"
        ]);

        $order = ShipmentOrder::findOrFail($request->orderId);

        if($order->status != 1){
            throw ValidationException::withMessages([
                "orderId" => "Only orders added recntly can be send for packaging"
            ]);
        }

        $order->update([
            'status' => 2
        ]);

        return back()->with([
            "success" => "Shipment order send for packaging."
        ]);
    }

    public function view($orderId){
        $order = ShipmentOrder::findOrFail($orderId);

        return inertia('Packaging/Order/View', ['order' => $order]);
    }

    public function getShipmentItems(Request $request){
        return $this->tableSearch(ShipmentOrderItem::class, ['recipe.id'], ['shipment_order_id' => $request->orderId], ['recipe:id', 'measurement:id,value']);
    }

    public function addItem(Request $request){
        $request->validate([
            'order_id' => "required|exists:shipment_orders,id",
            'product' => "required|exists:recipes,id",
            'units' => "required|numeric|min:1",
            'unit_size' => "required"
        ]);

        $recipe = Recipe::findOrFail($request->product);

        $order = ShipmentOrder::findOrFail($request->order_id);

        if($order->status != 1){
            throw ValidationException::withMessages([
                "shipment_order_item_id" => "Order canot be modified."
            ]);
        }

        if($request->shipment_order_item_id === ""){
            if($order->items()->where(['recipe_id' => $recipe->id, 'unit_size' => $request->unit_size])->exists()){
                throw ValidationException::withMessages([
                    "product" => "This product is already added to this order"
                ]);
            }
        }


        ShipmentOrderItem::updateOrCreate(['id' => $request->shipment_order_item_id], [
            'shipment_order_id' => $request->order_id,
            'recipe_id' => $request->product,
            'units' => $request->units,
            'unit_size' => $request->unit_size,
            'measurement_unit' => $recipe->unit_measurement,
        ]);

        return back()->with([
            "success" => $request->shipment_order_item_id ? "Item updated" : "Item added to order"
        ]);
    }

    public function deleteItem(Request $request){
        $request->validate([
            "order_item_id" => "required|exists:shipment_order_items,id"
        ]);

        $item = ShipmentOrderItem::findOrFail($request->order_item_id);

        $item->delete();

        return back()->with([
            "success" => "Item remove from order"
        ]);
    }
}
