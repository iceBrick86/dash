<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionOrder;
use App\Models\Production\Recipe;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;

class OperationManagementController extends Controller
{
    use DataTableTrait;

    public function operationManagement(){
        return inertia('Production/Operation/Main');
    }

    public function recipeVerificationRequest(Request $request){
        return $this->tableSearch(Recipe::class, ['name'], ['locked' => 1, 'verified' => 0], ['recipeOwner:id,name']);
    }

    public function productionVerificationRequest(Request $request){
        return $this->tableSearch(ProductionOrder::class, ['order_form_number', 'orderOwner.name', 'orderedProduct.id'], ['status' => 2, 'verified' => 0], ['orderOwner', 'orderedProduct']);
    }

    public function action(Request $request){
        $request->validate([
            'modelId' => "required",
            'model' => "required",
            'action' => "required"
        ]);

        if($request->model == "production"){
            $entity = ProductionOrder::findOrFail($request->modelId);

            if($request->action == "verify"){
                $entity->update([
                    'verified' => 1,
                ]);
            }

            if($request->action == "reject"){
                $entity->update([
                    'status' => 3, // rejected,
                    'verified' => 0,
                ]);
            }

        }else{
            $entity = Recipe::findOrFail($request->modelId);

            if($request->action == "verify"){
                $entity->update([
                    'verified' => 1, // verified
                    'status' => 1
                ]);
            }

            if($request->action == "reject"){
                $entity->update([
                    'status' => 3, // rejected,
                    'locked' => 0
                ]);
            }
        }
        

        $msg = ($request->model == "recipe" ? "Recipe" : "Production")
            . " "
            . ($request->action == "verify" ? "verified" : "reject")
            . " successfully";

        return response()->json([
            "success" => $msg
        ]);
        
    }
}
