<?php

namespace App\Models\Packaging;

use App\Models\Production\Recipe;
use App\Models\Warehouse\Dependency;
use Illuminate\Database\Eloquent\Model;

class ShipmentOrderItem extends Model
{
    protected $guarded = [];
    protected $casts = ['available_units' => 'integer'];

    public function order(){
        return $this->belongsTo(ShipmentOrder::class, 'shipment_order_id');
    }

    public function recipe(){
        return $this->belongsTo(Recipe::class, 'recipe_id');
    }

    public function measurement(){
        return $this->belongsTo(Dependency::class, 'measurement_unit');
    }

    public function scopeAvailableUnits($query){
        $table = $query->getModel()->getTable();

        $query->addSelect([
            'available_units' => PackagingUnit::selectRaw('COALESCE(SUM(units - units_consumed), 0)')
                ->whereColumn('recipe_id', "{$table}.recipe_id")
                ->whereColumn('measurement', "{$table}.measurement_unit")
                ->where('status', 2)
        ]);
    }
}
