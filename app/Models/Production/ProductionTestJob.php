<?php

namespace App\Models\Production;

use Illuminate\Database\Eloquent\Model;

class ProductionTestJob extends Model
{
    protected $guarded = [];

    public function production(){
        return $this->belongsTo(ProductionLot::class, 'production_lot_id');
    }
}
