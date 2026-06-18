<?php

namespace App\Models\Production;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class ProductionLot extends Model
{
    protected $guarded = [];
    protected $appends = ['production_name'];

    public function getProductionNameAttribute(){
        return 'LOT' . str_pad($this->id, env('LABEL_PAD_LENGTH', 9), "0", STR_PAD_LEFT);
    }

    public function order(){
        return $this->belongsTo(ProductionOrder::class, 'production_order_id');
    }

    public function manager(){
        return $this->belongsTo(User::class, 'owner');
    }

    public function batches(){
        return $this->hasMany(ProductionBatch::class, "production_lot_id", "id");
    }
}
