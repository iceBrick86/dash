<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class MaterialTest extends Model
{
    protected $guarded = [];

    public function qtyMeasurment(){
        return $this->belongsTo(Dependency::class, "sample_measurement_unit");
    }

    public function vender(){
        return $this->belongsTo(Vender::class, "test_vender");
    }

    public function results(){
        return $this->hasMany(MaterialTestResult::class, "material_test_id");
    }
}
