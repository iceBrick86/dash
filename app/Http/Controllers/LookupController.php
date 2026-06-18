<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LookupController extends Controller
{
    protected $allowedModules = ['vender', 'basket', 'warehouse', 'dependency', 'material', 'ToolCategory', 'ProductionTool', 'user', 'recipe'];

    public function getLookupData(Request $request, $module){
        if (!in_array($module, $this->allowedModules)) {
            abort(403, "Access to this module lookup is restricted.");
        }
        
        $folder = $request->folder ? Str::studly($request->folder) . '\\' : '';
        $className = Str::studly(Str::singular($module));
        $modelClass = "App\\Models\\{$folder}{$className}";

        if (!class_exists($modelClass)) {
            return response()->json(['error' => 'Module not found'], 404);
        }

        $query = $modelClass::query();

        
        if($module === "basket"){
            $targetColumn = $request->get('target_column');
            if($targetColumn){
                $query->select($targetColumn)->distinct();
            }
        }
        $filters = $request->except(['page', 'search', 'sort_by', 'sort_order', 'folder', 'target_column', 'relation']);

        foreach ($filters as $column => $value) {
            // Check if column exists in the table to prevent SQL errors
            if ($value !== null) {
                $query->where($column, $value);
            }
        }

        $relationalFilters = $request->get('relation', []);

        foreach($relationalFilters as $relation => $contraints){
            if($contraints){
                $query->whereHas($relation, function($q) use($contraints){
                    foreach($contraints as $column => $value){
                        if($value){
                            $q = $q->where($column, $value);
                        }
                    }
                    return $q;
                });
            }
        }

        if ($request->filled('search')) {
            $query->where('name', 'LIKE', '%' . $request->search . '%');
        }

        // dd($query->toSql());

        return response()->json($query->limit(100)->get());
    }
}
