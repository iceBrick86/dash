<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionTool;
use App\Models\Production\ToolCategory;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;

class ToolController extends Controller
{
    use DataTableTrait;

    public function tools(){
        return inertia('Production/Tools/Main');
    }

    public function getToolsCategory(){
        return response()->json($this->tableSearch(ToolCategory::class, ['name']));
    } 

    public function getTools(){
        return response()->json($this->tableSearch(ProductionTool::class, ['name', 'company', 'model'], with: ['category:id,name', 'user:id,name']));
    }

    public function storeTool(Request $request){
        $request->validate([
            "category" => "required",
            "name" => "required|string|min:3",
            "model" => "required|unique:production_tools,model" . $request->id ? ":" . $request->id : "",
            "user" => "required",
            "remark" => "required",
        ]);

        $newTool = ProductionTool::updateOrCreate([
            "id" => $request->id
        ], [
            "category_id" => $request->category,
            "name" => $request->name,
            "model" => $request->model,
            "company" => $request->company,
            "min_capacity" => $request->min_capacity,
            "min_capacity_unit" => $request->min_capacity ? $request->min_capacity_unit : null,
            "max_capacity" => $request->max_capacity,
            "max_capacity_unit" => $request->max_capacity ? $request->max_capacity_unit : null,
            "user_id" => $request->user,
            "units" => $request->units,
            "remark" => $request->remark,
        ]);

        $msg = $newTool->wasRecentlyCreated ? "New tool added successfully" : "Tool updated successfully";

        return redirect()->back()->with([
            "success" => $msg
        ]);
    }

    // store categories
    public function store(Request $request){
        $data = $request->validate([
            "name" => "required|string|min:3"
        ]);

        ToolCategory::updateOrCreate(['id' => $request->id], $data);

        return redirect()->back()->with([
            "success" => "New tool category added successfully"
        ]);
    }
}
