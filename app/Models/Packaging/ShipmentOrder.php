<?php

namespace App\Models\Packaging;

use Illuminate\Database\Eloquent\Model;

class ShipmentOrder extends Model
{
    protected $guarded = [];
    protected $appends = ['order_name'];

    public function getOrderNameAttribute(){
        return 'SHP' . str_pad($this->id, env('LABEL_PAD_LENGTH', 9), "0", STR_PAD_LEFT);
    }

    public function items(){
        return $this->hasMany(ShipmentOrderItem::class, "shipment_order_id", "id");
    }
}
