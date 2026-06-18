<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class Stock extends Model
{
    protected $guarded = [];
    protected $appends = ['stock_name', 'arrived_units'];

    public function getStockNameAttribute() {
        return 'RMS' . str_pad($this->id, env('LABEL_PAD_LENGTH', 9), '0', STR_PAD_LEFT);
    }

    public function warehouse(){
        return $this->belongsTo(Warehouse::class);
    }

    public function batches(){
        return $this->hasMany(StockItem::class, "stock_order_id");
    }

    public function getArrivedUnitsAttribute(){
        return $this->batches->sum('qty');
    }

    public function material(){
        return $this->belongsTo(Material::class, 'material_id', 'id');
    }
}
