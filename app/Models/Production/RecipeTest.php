<?php

namespace App\Models\Production;

use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\Vender;
use Illuminate\Database\Eloquent\Model;

class RecipeTest extends Model
{
    protected $guarded = [];

    public function qtyMeasurment(){
        return $this->belongsTo(Dependency::class, "sample_measurement_unit");
    }

    public function vender(){
        return $this->belongsTo(Vender::class, "test_vender");
    }

    public function results(){
        return $this->hasMany(RecipeTestResult::class, "recipe_test_id");
    }
}
