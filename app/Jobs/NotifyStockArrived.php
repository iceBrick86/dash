<?php

namespace App\Jobs;

use App\Models\Warehouse\StockItem;
use App\Services\AlertManager;
use App\Services\RoleService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class NotifyStockArrived implements ShouldQueue
{
    use Queueable;
    private $batch;

    /**
     * Create a new job instance.
     */
    public function __construct(StockItem $batch)
    {
        $this->batch = $batch;
    }

    /**
     * Execute the job.
     */
    public function handle(RoleService $roleService): void
    {
        $recipients = $roleService->getIdsByRole(config('constants.ROLES.RM_MANAGER'));
        $formattedDate = now()->format('d M Y');

        AlertManager::send(
            'stock.arrived',
            $this->batch,
            $recipients, 
            [
                'title' => "Stock Arrived | {$this->batch->order->order_name}",
                'message' => "Stock arrived on {$formattedDate}. Total {$this->batch->qty} units. Once ready, send them for testing."
            ],
        );        
    }
}
