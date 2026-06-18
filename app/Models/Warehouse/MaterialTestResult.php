<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class MaterialTestResult extends Model
{
    protected $guarded = [];
    protected $casts = [
        "attachments" => "array"
    ];
}
