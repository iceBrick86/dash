<?php

namespace App\Models\Production;

use Illuminate\Database\Eloquent\Model;

class RecipeTestResult extends Model
{
    protected $guarded = [];
    protected $casts = [
        "attachments" => "array"
    ];
}
