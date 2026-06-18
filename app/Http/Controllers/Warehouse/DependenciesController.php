<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\Dependency;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DependenciesController extends Controller
{

    public function dependencies(){
        return inertia('Warehouse/Dependencies/Main', [
            'measurement' => Dependency::where('type', 'measurement')->get() ?? [],
            'level' => Dependency::where('type', 'level')->get() ?? [],
            'label' => Dependency::where('type', 'label')->get() ?? [],
        ]);
    }

    public function getMeasurements(){
        return response()->json(Dependency::where('type', 'measurement')->get() ?? []);
    }

    public function storeDepedencies(Request $request){
        $request->validate([
            'type' => "required",
            'name' => "required",
        ]);

        Dependency::create([
            'type' => $request->type,
            'name' => $request->name,
            'value' => $request->value
        ]);

        return redirect()->back()->with([
            'success' => "New measurement added"
        ]);
    }
}
