<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class CustomField extends Model
{
    protected $guarded = [];

    public function fieldManagers()
    {
        return $this->hasMany(FieldManager::class, 'custom_field_id', 'id');
    }

}
