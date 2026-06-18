<?php

namespace App\Models\Packaging;

use Illuminate\Database\Eloquent\Model;

class PackageAllocation extends Model
{
    protected $guarded = [];

    public function package(){
        return $this->belongsTo(PackagingUnit::class, 'packaging_unit_id');
    }
}
