<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class Warehouse extends Model
{
    protected $guarded = ['status'];

    public function baskets(){
        return $this->hasMany(Basket::class, "warehouse_id", "id");
    }

    public function getLanesAttribute(){
        return $this->baskets()->distinct()->pluck('lane');
    }
}
