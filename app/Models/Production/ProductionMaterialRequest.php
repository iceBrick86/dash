<?php

namespace App\Models\Production;

use App\Models\Warehouse\MaterialIssuance;
use Illuminate\Database\Eloquent\Model;

class ProductionMaterialRequest extends Model
{
    protected $guarded = [];
    protected $appends = ['issued_qty', 'issued_weight'];

    public function production(){
        return $this->belongsTo(ProductionLot::class, 'production_lot_id');
    }

    public function materialGroup(){
        return $this->belongsTo(BillOfMaterial::class, 'id');
    }

    public function getProduction(){
        return $this->belongsTo(ProductionLot::class, 'production_lot_id');
    }

    public function issuances(){
        return $this->hasMany(MaterialIssuance::class, "production_material_request_id", "id");
    }

    public function getIssuedQtyAttribute(){
        return $this->issuances()->sum('qty');
    }

    public function getIssuedWeightAttribute(){
        return $this->issuances()->sum('weight');
    }
}
