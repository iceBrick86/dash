<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\BillOfMaterial;
use App\Models\Production\ProductionTool;
use App\Models\Production\Recipe;
use App\Models\Production\RecipeTest;
use App\Models\User;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RecipeController extends Controller
{
    use DataTableTrait;

    public function recipe(){
        return inertia('Production/Recipe/Main');
    }

    public function getRecipe(){
        return response()->json($this->tableSearch(Recipe::class, ['name'], ['access.user_id' => Auth::user()->id], ['access']));
    }

    public function viewRecipeMaterials(Request $request){
        return response()->json($this->tableSearch(BillOfMaterial::class, ['name'], ['recipe_id' => $request->id], ['material' => function($query){
            return $query->selectRaw('id,name,unit_weight,weighing_unit')->withStockMetrics();
        }, 'material.weighingUnit']));
    }

    public function viewRecipeTools(Request $request){
        $recipeTools = Recipe::with(['tools'])->findOrFail($request->recipe_id)->tools()->pluck('id');

        return response()->json(ProductionTool::with(['minCapacityMeasurementUnit'])->whereIn('id', $recipeTools)->orderBy('id', 'desc')->paginate(10)->withQueryString());
    }

    public function viewRecipeAccessUsers(Request $request){
        $recipeAccessBy = Recipe::with(['access'])->findOrFail($request->recipe_id)->access()->pluck('id');

        return response()->json(User::with(['roles'])->whereIn('id', $recipeAccessBy)->orderBy('id', 'desc')->paginate(10)->withQueryString());
    }

    public function viewRecipeTest(Request $request){
        return response()->json($this->tableSearch(RecipeTest::class, ['type', 'method'], ['recipe_id' => $request->recipe_id]));    
    }

    public function storeRecipe(Request $request){
        $data = $request->validate([
            "name" => "required",
            "unit" => "required|numeric",
            "unit_measurement" => "required",
            "lifespan" => "required|numeric"
        ]);

        $userId = Auth::user()->id;

        if ($request->id) {
            $recipe = Recipe::findOrFail($request->id);
        
            if ($recipe->owner !== $userId) {
                abort(403, "You do not own this recipe.");
            }

            $recipe->update($data);
            $msg = "Recipe updated successfully";
        }else{
            $recipe = Recipe::create(array_merge($data, ["owner" => $userId]));
            $recipe->access()->attach($userId);
            $msg = "New recipe added successfully";
        }

        return redirect()->back()->with([
            "success" => $msg
        ]);
    }

    public function storeRecipeMaterial(Request $request){
        $data = $request->validate([
            "material_id" => ["required",
                    Rule::unique('bill_of_materials')->where(function ($query) use($request){
                        $q = $query->where('recipe_id', $request->recipe_id);
                        if($request->id){
                            $q = $q->ignore($request->id);
                        }
                        return $q;
                    })
                ],
            "percentage" => "required|numeric",
            "recipe_id" => "required"
        ]);

        $bom = BillOfMaterial::updateOrCreate(['id' => $request->id], $data);
        $msg = $bom->wasRecentlyCreated ? "Material added successfully" : "BOM updated successfully";

        return redirect()->back()->with([
            "success" => $msg
        ]);
    }

    public function storeRecipeTools(Request $request){
        $request->validate([
            "tool_id" => "required",
            "recipe_id" => "required"
        ]);

        $recipe = Recipe::findOrFail($request->recipe_id);
        $recipe->tools()->attach($request->tool_id);

        return redirect()->back()->with([
            "success" => "Tool attached succeessfully"
        ]);
    }

    public function shareRecipe(Request $request){
        $request->validate([
            "recipe_id" => "required",
            "user_id" => "required"
        ]);

        $recipe = Recipe::findOrFail($request->recipe_id);
        $recipe->access()->attach($request->user_id);

        return redirect()->back()->with([
            "success" => "Reciped shared succeessfully"
        ]);
    }

    public function lockRecipe(Request $request){
        $request->validate([
            'recipe_id' => "required"
        ]);

        $recipe = Recipe::findOrFail($request->recipe_id);

        if ($recipe->verified || $recipe->locked) {
            throw ValidationException::withMessages([
                'recipe_id' => $recipe->verified ? 'Recipe already verified' : 'Recipe already locked'
            ]);
        }

        $recipe->update([
            'locked' => 1
        ]);

        return response()->json([
            'success' => 'Reciped locked successfully'
        ]);
    }

    public function storeRecipeTest(Request $request){
        $request->validate([
            "test_type" => "required|string",
            "test_name" => "required|string",
            "module_id" => "required|exists:recipes,id"
        ]);

        $isExternal = $request->test_type === "External Test";
        $isVisual = $request->test_type === "Visual Test";
        $isDocument = $request->test_type === "Document Test";
        $needsMetrics = in_array($request->test_type, ["Internal Test", "External Test"]);

        $data = [
            "recipe_id"   => $request->module_id,
            "test_type"   => $request->test_type,
            "test_name"   => $request->test_name,
            "description" => $request->description,
        ];

        if ($isExternal) {
            $data["test_vender"] = $request->test_vender;
        }

        if ($needsMetrics) {
            $data["test_method"]             = $request->test_method;
            $data["sample_qty_per_test"]     = $request->sample_qty_per_test;
            $data["sample_measurement_unit"] = $request->sample_measurement_unit;
            $data["min_value"]               = $request->min_value;
            $data["max_value"]               = $request->max_value;
        }

        if (!$isVisual && $request->filled('attachments')) {
            $files = array_filter(array_map('trim', explode(",", $request->attachments)));
            $data["attachments"] = json_encode(array_values($files));
        }

        RecipeTest::updateOrCreate(['id' => $request->id], $data);

        return response()->json(['message' => 'Test saved successfully']);
    }

    public function viewRecipe($id){
        $recipe = Recipe::with(['access', 'recipeOwner'])->whereHas('access', function($query) { $query->where('user_id', Auth::user()->id); })->findOrFail($id);
        return inertia('Production/Recipe/View', [
            "recipe" => $recipe
        ]);
    }
}
