<?php

namespace App\Models\Packaging;

use App\Models\Production\ProductionBatch;
use Illuminate\Database\Eloquent\Model;

class BatchUtilization extends Model
{
    protected $guarded = [];

    public function batch(){
        return $this->belongsTo(ProductionBatch::class, "production_batch_id");
    }

    public function package(){
        return $this->belongsTo(PackagingUnit::class, 'packaging_unit_id');
    }
}
