<?php

namespace App\Models\Production;

use App\Models\User;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class ProductionOrder extends Model
{
    protected $guarded = [];
    protected $appends = ['order_name', 'qty_produced'];

    public function getOrderNameAttribute(){
        return 'POD' . str_pad($this->id, 9, "0", STR_PAD_LEFT);
    }

    public function getQtyProducedAttribute(){
        return ProductionLot::where('production_order_id', $this->id)->sum('qty_produced');
    }

    public function orderedProduct(){
        return $this->belongsTo(Recipe::class, "recipe_id");
    }

    public function productionManager(){
        return $this->belongsTo(User::class, "manager");
    }

    public function orderOwner(){
        return $this->belongsTo(User::class, "owner");
    }
}
