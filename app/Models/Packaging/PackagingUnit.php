<?php

namespace App\Models\Packaging;

use App\Models\Production\ProductionBatch;
use App\Models\Production\Recipe;
use App\Models\Warehouse\Dependency;
use Illuminate\Database\Eloquent\Model;

class PackagingUnit extends Model
{
    protected $guarded = [];
    protected $appends = ['package_name', 'available_units'];

    public function getPackageNameAttribute(){
        return env('PACKAGE_UNIT_PREFIX', 'PKG') . str_pad($this->id, env('PACKAGE_LABEL_PAD_LENGTH', 9), "0", STR_PAD_LEFT);
    }

    public function recipe(){
        return $this->belongsTo(Recipe::class, 'recipe_id');
    }

    public function measurement(){
        return $this->belongsTo(Dependency::class, 'measurement');
    }

    public function getAvailableUnitsAttribute(){
        return $this->units - $this->units_consumed;
    }

    public function batches(){
        return $this->belongsToMany(ProductionBatch::class, 'batch_utilizations')
            ->using(BatchUtilization::class)
            ->withPivot('qty_utilized')->withTimestamps();
    }
}
