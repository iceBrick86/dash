<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class MaterialIssuance extends Model
{
    protected $guarded = [];

    public function stockBatch(){
        return $this->belongsTo(StockItem::class, "stock_item_id");
    }
}
