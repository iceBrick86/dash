<?php

namespace App\Models\Production;

use App\Models\User;
use App\Models\Warehouse\Dependency;
use Illuminate\Database\Eloquent\Model;

class Recipe extends Model
{
    protected $guarded = [];
    protected $appends = ['recipe_name'];

    public function getRecipeNameAttribute(){
        return 'PRD' . str_pad($this->id, 9, "0", STR_PAD_LEFT);
    }

    public function access(){
        return $this->belongsToMany(User::class, "recipe_access", "recipe_id", "user_id");
    }

    public function recipeOwner(){
        return $this->belongsTo(User::class, "owner");
    }

    public function bom(){
        return $this->hasMany(BillOfMaterial::class, 'recipe_id', 'id');
    }

    public function tools(){
        return $this->belongsToMany(ProductionTool::class, "recipe_tool", "recipe_id", "tool_id");
    }

    public function tests(){
        return $this->hasMany(RecipeTest::class, 'recipe_id', 'id');
    }

    public function measurement(){
        return $this->belongsTo(Dependency::class, 'unit_measurement');
    }
}
