<?php

namespace App\Observers;

use App\Models\Account\Notification;
use App\Models\User;
use App\Models\Warehouse\MaterialIssuance;
use App\Services\AlertManager;
use Illuminate\Support\Facades\Cache;

class MaterialIssuanceObserver
{
    /**
     * Handle the MaterialIssuance "created" event.
     */
    public function created(MaterialIssuance $materialIssuance): void
    {
        $material = $materialIssuance->stockItem->order->material;

        if ($material->is_below_threshold) {
            $warehouseId = $materialIssuance->stockItem->warehouse_id;
            $accountantIds = $this->getAccountantIds($warehouseId);

            AlertManager::send(
                'material.threshold.low', 
                $material, 
                $accountantIds, 
                [
                    'title' => 'Immediate Low Stock Alert',
                    'message' => "Material {$material->name} (Group: {$material->group_code}) is below threshold levels."
                ]
            );
        }
    }

    private function getAccountantIds(int $warehouseId){
        return Cache::remember("warehouse_{$warehouseId}_accountants", 3600, function() use ($warehouseId) {
            return User::where('warehouse_id', $warehouseId)
                ->whereHas('roles', function($q) {
                    $q->where('slug', config('constants.RM_ACCOUNTANT_SLUG'));
                })->pluck('id')->toArray();
        });
    }
}
