<?php

namespace App\Models\Production;

use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\Material;
use App\Models\Warehouse\StockItem;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class BillOfMaterial extends Model
{
    protected $guarded = [];
    protected $appends = ['is_stock_available'];

    protected function isStockAvailable() : Attribute{
        return Attribute::make(
            get: function (){
                $stock = $this->material?->total_available_stock > 0;
                return $stock;
            }
        );
    }

    public function material(){
        return $this->belongsTo(Material::class, "material_id");
    }

}
