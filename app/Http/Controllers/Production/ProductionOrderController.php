<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionOrder;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ProductionOrderController extends Controller
{
    use DataTableTrait;

    public function order(){
        return inertia('Production/Order/Main');
    }

    public function getOrder(){
        return response()->json($this->fetchTableData(ProductionOrder::class, [], ['order_form_number'], ['owner' => Auth::user()->id]));
    }

    public function store(Request $request){
        $data = $request->validate([
            "order_form_number" => "required|alpha_num",
            "qty" => "required|numeric",
            "manager" => "required",
            "product" => "required",
            "expected_delivery" => "required"
        ]);

        unset($data["product"]);
        unset($data["expected_delivery"]);

        $data["recipe_id"] = $request->product;
        $data["delivery_date"] = $request->expected_delivery;
        $data["owner"] = Auth::user()->id;

        if($request->id){
            $order = ProductionOrder::findOrFail($request->id);
            if($order->status === 3)
                $data['status'] = 2; // reset the production to true
            $data['verified'] = $order->verified;
        }

        $order = ProductionOrder::updateOrCreate([
            "id" => $request->id
        ], $data);

        $msg = $order->wasRecentlyCreated ? "New order added successfully" : "Order updated successfully";

        return redirect()->back()->with([
            "success" => $msg
        ]);
    }

    public function startProductionOrder(Request $request){
        $request->validate([
            'orderId' => "required",
            'action' => "required"
        ]);

        $order = ProductionOrder::findOrFail($request->orderId);

        $order->update([
            'status' => 2
        ]);
    }

    public function deleteOrder(Request $request){
        $validated = $request->validate([
            'id' => 'required|exists:production_orders,id'
        ]);

        $order = ProductionOrder::findOrFail($validated['id']);

        $order->delete();

        return response()->json(['success' => 'Order deleted successfully']);
    }
}
