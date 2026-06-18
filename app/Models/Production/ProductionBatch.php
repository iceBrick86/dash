<?php

namespace App\Models\Production;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class ProductionBatch extends Model
{
    protected $guarded = [];
    protected $appends = ['batch_name', 'qty_available'];

    public function members(){
        return $this->belongsToMany(User::class, 'production_batches_user');
    }

    public function production(){
        return $this->belongsTo(ProductionLot::class, 'production_lot_id');
    }

    public function getQtyAvailableAttribute(){
        return $this->qty - $this->qty_consumed;
    }

    public function getBatchNameAttribute(){
        return 'BCH' . str_pad($this->id, env('LABEL_PAD_LENGTH', 9), "0", STR_PAD_LEFT);
    }
}
