<?php

namespace App\Models\Production;

use App\Models\User;
use App\Models\Warehouse\Dependency;
use Illuminate\Database\Eloquent\Model;

class ProductionTool extends Model
{
    protected $guarded = [];

    public function category(){
        return $this->belongsTo(ToolCategory::class, "category_id");
    }

    public function user(){
        return $this->belongsTo(User::class, "user_id");
    }

    public function minCapacityMeasurementUnit(){
        return $this->belongsTo(Dependency::class, "min_capacity_unit");
    }

    public function maxCapacityMeasurementUnit(){
        return $this->belongsTo(Dependency::class, "max_capacity_unit");
    }
}
