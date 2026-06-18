<?php

namespace App\Models\Warehouse;

use App\Models\Production\ProductionMaterialRequest;
use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
    protected $guarded = [];

    public function baskets() { return $this->belongsToMany(Basket::class, "basket_material"); }
    public function tests() { return $this->hasMany(MaterialTest::class, "material_id"); }
    public function vender() { return $this->belongsTo(Vender::class, "vender_id"); }
    public function measurementUnit() { return $this->belongsTo(Dependency::class, "measurement_unit"); }
    public function weighingUnit() { return $this->belongsTo(Dependency::class, "weighing_unit"); }
    
    public function stockItems() {
        return $this->hasManyThrough(StockItem::class, Stock::class, 'material_id', 'stock_order_id');
    }

    public function scopeTotalAvailableUnits($query) {
        $basketStatusId = self::getMovedStatusId();

        return $query->addSelect([
            'total_available_units' => 
                StockItem::selectRaw("
                    COALESCE(SUM(stock_items.qty), 0) - 
                    COALESCE((
                        SELECT SUM(mi.qty) 
                        FROM material_issuances mi
                        JOIN stock_items si ON mi.stock_item_id = si.id
                        JOIN stocks s ON si.stock_order_id = s.id
                        WHERE s.material_id = materials.id
                        AND si.status = {$basketStatusId}
                        AND mi.deleted_at IS NULL
                    ), 0)
                ")
                ->join('stocks', 'stock_items.stock_order_id', '=', 'stocks.id')
                ->whereColumn('stocks.material_id', 'materials.id')
                ->where('stock_items.status', $basketStatusId)
                ->whereNull('stock_items.deleted_at'),
        ]);
    }

    public function scopeWithStockMetrics($query) {
        $basketStatusId = self::getMovedStatusId();

        return $query->addSelect([
            'total_available_stock' => 
                StockItem::selectRaw("
                    COALESCE(SUM(stock_items.qty * COALESCE(materials.unit_weight, 0)), 0) - 
                    COALESCE((
                        SELECT SUM(mi.qty * COALESCE(materials.unit_weight, 0)) 
                        FROM material_issuances mi
                        JOIN stock_items si ON mi.stock_item_id = si.id
                        JOIN stocks s ON si.stock_order_id = s.id
                        WHERE s.material_id = materials.id
                        AND si.status = {$basketStatusId}
                        AND mi.deleted_at IS NULL
                    ), 0)
                ")
                ->join('stocks', 'stock_items.stock_order_id', '=', 'stocks.id')
                ->whereColumn('stocks.material_id', 'materials.id')
                ->where('stock_items.status', $basketStatusId)
                ->whereNull('stock_items.deleted_at'),
                
            'total_request_qty' => 
                ProductionMaterialRequest::selectRaw('COALESCE(SUM(qty), 0)')
                ->whereHas('materialGroup', function($q) {
                    $q->whereColumn('material_id', 'materials.id');
                })
                ->where('production_material_requests.status', 1)
                ->whereNull('production_material_requests.deleted_at')
        ]);
    }

    public function scopeWhereLowStock($query)
    {
        return $query->whereHas('stockItems', function($q) {
            $q->where('stock_items.status', 'passed');
        }, '<=', 'threshold_unit');
    }

    
    public function getIsBelowThresholdAttribute()
    {
        $currentUnits = array_key_exists('total_available_units', $this->getAttributes()) 
            ? (float) $this->total_available_units 
            : $this->calculateUnitsManually();

        return $currentUnits <= (float) $this->threshold_unit;
    }

    protected function calculateUnitsManually() {
        return $this->stockItems()
            ->where('status', self::getMovedStatusId())
            ->get()
            ->sum('available_qty'); // Sum of raw quantities (packets/pieces)
    }

    public static function getMovedStatusId() {
        return cache()->remember('status_basket_id', 3600, function() {
            return Dependency::where('value', 'Moved To Basket')->value('id') ?? 0;
        });
    }

    public function isLocked() {
        return $this->locked;
    }

    public function isEnabled() {
        return $this->status == 1;
    }

    public function lock(){
        return $this->update([
            'locked' => 1 
        ]);
    }
}
