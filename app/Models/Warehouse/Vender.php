<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class Vender extends Model
{
    protected $guarded = [];

    protected static function booted(){
        static::addGlobalScope('active', function($builder){
            $builder->where('status', 1);
        });
    }
}
