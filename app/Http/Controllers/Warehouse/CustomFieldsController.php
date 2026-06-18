<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\CustomField;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;

class CustomFieldsController extends Controller
{
    use DataTableTrait;

    public function customFields(){
        return inertia('Warehouse/Fields/Main');
    }

    public function store(Request $request){

        // dd($request->all());

        $request->validate([
            "name" => "required",
            "type" => "required",
            "module" => "required",
            "sub_module" => "required"
        ]);

        CustomField::create([
            "name" => $request->name,
            "type" => $request->type,
            "module" => $request->module,
            "sub_module" => $request->sub_module,
            "is_mandatory" => $request->is_mandatory,
            "is_measurable" => $request->is_measurable,
            "measurement_unit" => $request->is_measurable ? $request->measurement_unit : null,
            "options" => in_array($request->type, ["select", "picklist", "subSelect"]) ? $request->type : null,
            "default_value" => $request->default_value,
            "placeholder" => $request->placeholder,
            "is_export" => $request->is_export,
            "dependent_select_box" => $request->type == "subSelect" ? $request->dependent_select_box : null, 
        ]);

        return redirect()->back()->with([
            "success" => "New field added succesfully."
        ]);
    }

    public function getFields($module){
        return response()->json($this->fetchTableData(CustomField::class, [], ['name', 'sub_module'], ['module' => $module]));
    }

    public function getFieldsValue(Request $request){
        $validated = $request->validate([
            'module'     => 'required|string',
            'sub_module' => 'required|string',
            'entity'     => 'required|integer',
        ]);

        $fields = CustomField::where('module', $validated['module'])
            ->where('sub_module', $validated['sub_module'])
            ->with(['fieldManagers' => function ($query) use ($validated) {
                $query->where('entity_id', $validated['entity']);
            }])
            ->get();

        return response()->json($fields);
    }
}
