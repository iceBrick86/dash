<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class Basket extends Model
{
    protected $guarded = ['available'];
    protected $appends = ['level_color'];

    public function getLevelColorAttribute(){
        $levelColors = cache()->remember('level_colors_list', 3600, function() {
            return Dependency::where('type', 'level')
                ->orderBy('id', 'asc')
                ->pluck('value') 
                ->toArray();
        });
        $index = $this->level - 1;

        return $levelColors[$index] ?? "";
    }
}
