<?php

namespace App\Models\Warehouse;

use Illuminate\Database\Eloquent\Model;

class StockItem extends Model
{
    protected $guarded = [];
    protected $appends = ['stock_item_name', 'available_qty'];

    public function order(){
        return $this->belongsTo(Stock::class, 'stock_order_id');
    }

    public function itemStatus(){
        return $this->belongsTo(Dependency::class, 'status');
    }

    public function getStockItemNameAttribute(){
        return 'STB' . str_pad($this->id, 9, '0', STR_PAD_LEFT);
    }

    public function issuances()
    {
        return $this->hasMany(MaterialIssuance::class, 'stock_item_id');
    }

    public function getAvailableQtyAttribute()
    {
        return $this->qty - $this->issuances()->sum('qty');
    }

    public function scopeExpiringSoon($query)
    {
        $alertDays = config('constants.notifications.expiry_alert_days', 30);
        
        return $query->whereNotNull('mfg_date')
            ->whereNotNull('expiry_period_months')
            ->whereRaw("DATE_ADD(mfg_date, INTERVAL expiry_period_months MONTH) <= ?", [
                now()->addDays($alertDays)->toDateString()
            ])
            ->whereRaw("DATE_ADD(mfg_date, INTERVAL expiry_period_months MONTH) >= ?", [
                now()->toDateString()
            ])
            ->where('status', '!=', self::getExpiredStatusId());
    }

    public function scopeExpiredStock($query){
        return $query->where('stock_items.status', self::getExpiredStatusId());
    }

    public static function getExpiredStatusId() {
        return cache()->remember('status_expired_id', 3600, fn() => Dependency::where('value', 'Expired')->value('id') ?? 0);
    }
}
