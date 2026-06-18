<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Jobs\NotifyOthers;
use App\Jobs\NotifyStockArrived;
use App\Models\Warehouse\CustomField;
use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\MaterialTestJob;
use App\Models\Warehouse\Stock;
use App\Models\Warehouse\StockItem;
use App\Services\AlertManager;
use App\Services\RoleService;
use App\Traits\DataTableTrait;
use App\Traits\FieldManagerTrait;
use App\Traits\FileUploadTrait;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockController extends Controller
{
    use DataTableTrait, FieldManagerTrait, FileUploadTrait;

    public function stock(){
        $customFields = CustomField::where('module', 'warehouse_stock_form')
            ->where('status', true)
            ->orderBy('id', 'asc')
            ->get();

        return inertia('Warehouse/Stock/Main', [
            'customFields' => $customFields
        ]);
    }

    public function batch(){
        return inertia('Warehouse/Batch/Main');
    }

    public function arrivingStock(){
        return inertia('Warehouse/Stock/Arriving');
    }

    public function store(Request $request){
        $data = $request->validate([
            "vender_id" => "required",
            "material_id" => "required",
            "units_ordered" => "required",
            "expected_delivery" => "required",
            "payment_date" => "required",
            "order_form_number" => "required",
            "warehouse_id" => "required"
        ]);

        DB::transaction(function() use($data, $request){
            $stock = Stock::updateOrCreate(['id' => $request->id], $data);

            $formattedDate = date('d M Y', strtotime($stock->expected_delivery));

            NotifyOthers::dispatch('stock.arriving', $stock, config('constants.ROLES.RM_PICKER'), [
                'title' => "Stock Arriving : {$stock->material->group_code}",
                'message' => "{$stock->stock_name} Stock arriving on {$formattedDate}. Total {$stock->units_ordered} units. Please make sure quarantine zone is available for putaway."
            ]);
        });


        return redirect()->back()->with([
            "success" => "New stock added"
        ]);
    }

    public function storeBatch(Request $request){
        $request->validate([
            "units" => "required",
            "mfg_date" => "required",
            "expiry_period_months" => "required",
            "stock_order_id" => "required"
        ]);

        DB::transaction(function() use($request){

            $stockOrder = Stock::findOrFail($request->stock_order_id);

            $totalUnitsArrived = StockItem::where('stock_order_id', $request->stock_order_id)->sum('qty');

            throw_if(($totalUnitsArrived + $request->qty) > $stockOrder->units_ordered, ValidationException::withMessages(['qty', 'Arrival units cannot exceed ordered units']));

            $stockItem = StockItem::create([
                "stock_order_id" => $request->stock_order_id,
                "qty" => $request->units,
                "mfg_date" => $request->mfg_date,
                "expiry_period_months" => $request->expiry_period_months,
                "status" => Dependency::where('type', 'label')->where('value', 'Arrived')->firstOrFail()->id
            ]);

            NotifyOthers::dispatch('batch.arrived', $stockItem, config('constants.ROLES.RM_PICKER'), ['title' => 'New Job | Batch Arrived', 'message' => "Order {$stockItem->order->stock_name} - {$stockItem->stock_item_name} {$stockItem->qty} unit(s) have arrived. Move to quaranstine zone."]);
            NotifyOthers::dispatch('batch.arrived', $stockItem, config('constants.ROLES.RM_MANAGER'), ['title' => "Units Arrived | OFN - {$stockItem->order->order_form_number}", 'message' => "Order {$stockItem->order->stock_name} - {$stockItem->stock_item_name} {$stockItem->qty} unit(s) have arrived."]);
        });

        return redirect()->back()->with([
            "success" => "New stock batch added"
        ]);
    }

    public function getStocks(Request $request){
        $conditions = ['stock_order_id' => $request->stock_oreder_id];
        $relations = [];
        if(Auth::user()->module){
            $conditions['warehouse_id'] = Auth::user()->id;
        }else{
            $relations[] = "warehouse";
        }

        return response()->json($this->tableSearch(Stock::class, [], $conditions, $relations));
        }

    public function getStockBatches(Request $request){
        return response()->json($this->tableSearch(StockItem::class, [], ['stock_order_id' => $request->stock_order_id], ['itemStatus']));
    }

    public function getBatchData($batchId){
        $batch = StockItem::with([
            'order:id,material_id',
            'order.material:id,name',
            'itemStatus'
        ])->where('id', $batchId)->firstOrFail();

        return response()->json($batch);
    }

    public function updateBatchStatus(Request $request){
        $request->validate([
            'stock_batch_id' => 'required',
            'status' => 'required'
        ]);

        $stockItem = StockItem::selectRaw('stock_items.*, dependencies.value as label_status')->join('dependencies', 'stock_items.status', 'dependencies.id')->where('stock_items.id', $request->stock_batch_id)->lockForUpdate()->firstOrFail();

        DB::transaction(function() use($request, $stockItem){
            $newStatus = Dependency::find($request->status);

            if(is_null($newStatus)){
                throw \Illuminate\Validation\ValidationException::withMessages(
                    ["status" => "Invalid Status Selected"]);
            }

            $newStatus = $newStatus->value; // status name

            $ARRIVED = "Arrived";
            $SEND_FOR_TESTING = "Send For Testing";
            $TEST_PASS = "Test Pass";
            $TEST_FAIL = "Test Fail";
            $MOVE_TO_BASKET = "Move To Basket";
            $RELEASED_TO_PRODUCTION = "Released To Production";

            //validate states
            if(in_array($newStatus, [$SEND_FOR_TESTING, $TEST_PASS, $TEST_FAIL, $MOVE_TO_BASKET, $RELEASED_TO_PRODUCTION])){
                if($newStatus === $SEND_FOR_TESTING){
                    throw_if($stockItem->label_status !== $ARRIVED, ValidationException::withMessages(["status" => "Only newly arrived bacthes can be send for testing"]));

                    $testJob = MaterialTestJob::where('stock_item_id', $request->stock_batch_id)->whereNot('status', 3)->exists();

                    throw_if($testJob, ValidationException::withMessages(["status" => "Testing is already in progress"]));

                    MaterialTestJob::create([
                        "stock_item_id" => $request->stock_batch_id
                    ]);
                }

                throw_if($newStatus === $TEST_PASS, ValidationException::withMessages(["status" => "This status is not selectable manually"]));

                if($newStatus === $MOVE_TO_BASKET){
                    throw_if($stockItem->label_status !== $TEST_PASS, ValidationException::withMessages(["status" => "Only items with statsu test passed can be moved to basket."]));
                }

                throw_if($newStatus === $RELEASED_TO_PRODUCTION, ValidationException::withMessages(["status" => "Cannot release to production without material request"]));
            }

            //notify concered persons
            switch($newStatus){
                case $ARRIVED : 
                    NotifyOthers::dispatch('batch.arrived', $stockItem, config('constants.ROLES.RM_PICKER'), ['title' => 'New Job | Batch Arrived', 'message' => "Order {$stockItem->order->stock_name} - {$stockItem->stock_item_name} {$stockItem->qty} unit(s) have arrived. Move to quaranstine zone."]);
                    NotifyOthers::dispatch('batch.arrived', $stockItem, config('constants.ROLES.RM_MANAGER'), ['title' => "Units Arrived | OFN - {$stockItem->order->order_form_number}", 'message' => "Order {$stockItem->order->stock_name} - {$stockItem->stock_item_name} {$stockItem->qty} unit(s) have arrived."]);
                    break;
                case $SEND_FOR_TESTING:
                    NotifyOthers::dispatch('test.job.new', $stockItem, config('constants.ROLES.RM_QA_MANAGER'), ['title' => "New Job | RM QA", 'message' => "{$stockItem->stock_item_name} has been move for testing phase."]);
                    break;
                case $TEST_PASS : 
                    NotifyOthers::dispatch('test.job.completed', $stockItem, config('constants.ROLES.WAREHOUSE_SUPERVISOR'), ['title' => "New Batch", 'message' => "{$stockItem->stock_item_name} is not eligilble to move to based."]);
                    break;
                case $TEST_FAIL : 
                    NotifyOthers::dispatch('batch.failed', $stockItem, config('constants.ROLES.RM_PICKER'), ['title' => "Testing failed | {$stockItem->order->order_form_number} ", 'message' => "Order {$stockItem->order->stock_name} - {$stockItem->stock_item_name} {$stockItem->qty} unit(s) testing failed. Perform necessary actions."]);
                    break;
                case $MOVE_TO_BASKET : 
                    NotifyOthers::dispatch('batch.arrived', $stockItem, config('constants.ROLES.RM_PICKER'), ['title' => 'New Job | Batch Arrived', 'message' => "Order {$stockItem->order->stock_name} - {$stockItem->stock_item_name} {$stockItem->qty} unit(s) have arrived. Move to quaranstine zone."]);
                    break;
                default : 
                    break;
            }

            $stockItem->status = $request->status;
            $stockItem->save();
        });

        return redirect()->back()->with([
            "success" => "Status updated!"
        ]);
    }
}
