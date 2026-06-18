<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\Basket;
use App\Models\Warehouse\CustomField;
use App\Models\Warehouse\Material;
use App\Models\Warehouse\MaterialDiscount;
use App\Models\Warehouse\MaterialTest;
use App\Models\Warehouse\Stock;
use App\Traits\DataTableTrait;
use App\Traits\FieldManagerTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MaterialController extends Controller
{
    use DataTableTrait, FieldManagerTrait, FileUploadTrait;

    public function materials(){
        $customFields = CustomField::where('module', 'warehouse_material_form')
            ->where('status', true)
            ->orderBy('id', 'asc')
            ->get();

        return inertia('Warehouse/Material/Main', [
            'customFields' => $customFields
        ]);
    }

    public function viewMaterial($id){
        $material = Material::with(['vender', 'measurementUnit', 'weighingUnit'])->where('id', $id)->firstOrFail();

        $orderHistory = Stock::where('material_id', $material->id)->latest()->limit(10)->get();

        return inertia('Warehouse/Material/View', [
            "material" =>  $material,
            "orderHistory" => $orderHistory
        ]);
    }

    public function store(Request $request){
        $validationArray = [];
        if($request->step == 0){
            $validationArray = [
                "vender_id" => "required",
                "name" => "required",
                "group_code" => "required"
            ];
        }
        if($request->step == 2){
            $validationArray = [
                "unit_length" => "required",
                "unit_width" => "required",
                "unit_height" => "required",
                "measurement_unit" => "required",
                "unit_weight" => "required",
                "weighing_unit" => "required",
                "threshold_unit" => "required",
            ];
        }

        if($request->step > 0){
            $validationArray["id"] = "required";
        }

        $request->validate($validationArray);

        $material = Material::updateOrCreate([
            "id" => $request->id
        ], [
            "vender_id" => $request->vender_id,
            "name" => $request->name,
            "group_code" => $request->group_code,
            "unit_length" => $request->unit_length,
            "unit_width" => $request->unit_width,
            "unit_height" => $request->unit_height,
            "measurement_unit" => $request->measurement_unit,
            "unit_weight" => $request->unit_weight,
            "weighing_unit" => $request->weighing_unit,
            "threshold_unit" => $request->threshold_unit,
        ]);

        if($material){
            return response()->json($material);
        }else{
            return response()->json([
                "error" => "Somthing went wrong!"
            ], 400);
        }
    }

    public function deleteMaterial(Request $request){
        $material = Material::find($request->id);
        $material->delete();

        return response()->json(['success' => 'Material Deleted successfully']);
    }

    public function lockMaterial(Request $request){
        $validated = $request->validate([
            'id' => 'required|integer|exists:materials,id'
        ]);

        DB::transaction(function () use ($validated) {
            $materialRecord = Material::lockForUpdate()->find($validated['id']);

            if ($materialRecord->isLocked()) {
                throw ValidationException::withMessages([
                    'id' => 'Material is already locked'
                ]);
            }
            
            $materialRecord->lock();
        });

        return back()->with(['success' => 'Material locked successfully']);
    }

    public function storeTest(Request $request){
        $request->validate([
            "test_type" => "required",
            "test_name" => "required"
        ]);

        $problem = DB::transaction(function () use ($request){
            return MaterialTest::updateOrCreate([
                "id" => $request->id
            ], [
                "material_id" => $request->material_id,
                "test_type" => $request->test_type,
                "test_name" => $request->test_name,
                "test_vender" => $request->test_vender,
                "test_method" => $request->test_method,
                "attachments" => json_encode(explode(",", $request->attachments)),
                "sample_qty_per_test" => $request->sample_qty_per_test,
                "sample_measurement_unit" => in_array($request->test_type, ["Internal Test", "External Test"]) ? $request->sample_measurement_unit : null,
                "min_value" => $request->min_value,
                "max_value" => $request->max_value,
                "description" => $request->description
            ]);
        });
        
        return back()->with(["success"=> "Test added succesfully", "data" => $problem]);
    }

    public function storeDiscount(Request $request){
        $data = $request->validate([
            "min_units" => "required",
            "max_units" => "required",
            "base_price" => "required",
            "discount_percentage" => "required",
            "currency" => "required",
            "material_id" => "required"
        ]);

        $discount = MaterialDiscount::firstOrNew([
            "id" => $request->id
        ]);

        if(!$discount->exists){
            $discount->level = MaterialDiscount::where('material_id', $request->material_id)->count();
        }

        $discount->fill($data);
    
        $discount->save();

        return response()->json(['data' => $discount]);
    }

    public function toggleBasket(Request $request){
        $request->validate([
            "material_id" => "required",
            "basket_id" => "required"
        ]);

        // dd($request->basket_id);

        $material = Material::findOrFail($request->material_id);
        $basketId = $request->basket_id;

        $result = $material->baskets()->toggle($basketId);

        $isAttached = count($result['attached']) > 0;
        
        Basket::where('id', $basketId)->update([
            'available' => in_array($basketId, $result)
        ]);

        return redirect()->back()->with("success", "Basket status updated");
    }

    public function toggleMaterialStatus(Request $request){
        $request->validate([
            "materialId" => "required|exists:materials,id",
            "status" => "required|in:enable,disable,lock"
        ]);

        try {
            DB::transaction(function() use($request){
                $material = Material::lockForUpdate()->find($request->materialId);

                match($request->status){
                    "enable" => throw_if($material->status == 1, ValidationException::withMessages(["status" => "Material is already enabled."])) ? null : 
                        $material->status = 1,
                    "disable" => throw_if($material->status == 0, ValidationException::withMessages(["status" => "Material is already disabled."])) ? null :
                        $material->status = 0,
                    "lock" => throw_if($material->locked == 1, ValidationException::withMessages(["status" => "Material is already locked."])) ? null :
                        $material->locked = 1
                };

                $material->save();

            });

            return back()->with(["success" => "Status updated"]);
        } catch (\Exception $e) {
            return back()->withErrors(["error" => $e->getMessage()]);
        }
    }

    public function getMaterialInfo($id){
        return response()->json(Material::with(['measurementUnit'])->findOrFail($id));
    }

    public function selectedBaskets($materialId){
        return response()->json(Material::findOrFail($materialId)?->baskets()->pluck('id'));
    }

    public function getMaterials(Request $request){
        return response()->json($this->tableSearch(Material::class, ['name', 'group_code'], [], ['vender']));
    }

    public function getMaterialTests(Request $request){
        return response()->json($this->fetchTableData(MaterialTest::class, ['qtyMeasurment', 'vender:id,first_name,last_name,email,phone,type'], [], ['material_id' => $request->material_id]));
    }

    public function getMaterialDiscounts(Request $request){
        return response()->json($this->fetchTableData(MaterialDiscount::class, [], [], ['material_id' => $request->material_id]));
    }
}
