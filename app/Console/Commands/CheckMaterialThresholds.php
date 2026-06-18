<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Models\Warehouse\Material;
use App\Services\AlertManager;
use Illuminate\Console\Command;

class CheckMaterialThresholds extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:check-material-thresholds';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Audit all stock levels and notify managers of low inventory.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $lowStockMaterials = Material::query()
            ->totalAvailableUnits() 
            ->get()
            ->filter->is_below_threshold;

        if ($lowStockMaterials->isEmpty()) {
            $this->info('All unit levels are healthy.');
            return;
        }

        foreach ($lowStockMaterials as $material) {
            $accountantIds = User::whereHas('roles', function($q) {
                    $q->where('slug', config('constants.RM_ACCOUNTANT_SLUG'));
                })
                ->when($material->warehouse_id, function($query) use ($material) {
                    return $query->where('warehouse_id', $material->warehouse_id);
                })
                ->pluck('id')
                ->toArray();

            AlertManager::send(
                'material.threshold.low',
                $material,
                $accountantIds,
                [
                    'title' => 'Low Unit Alert',
                    'message' => "Material {$material->name} is down to {$material->total_available_units} units. (Threshold: {$material->threshold_unit})"
                ],
                config('constants.notifications.default_cooldown_hours', 24)
            );

            $this->comment("Processed: {$material->name}");
        }

        $this->info('Audit complete.');
    }
}
