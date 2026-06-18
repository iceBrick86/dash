<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class MaterialTestJob extends Model
{
    protected $guarded = [];

    public function batch(){
        return $this->belongsTo(StockItem::class, "stock_item_id");
    }
}
