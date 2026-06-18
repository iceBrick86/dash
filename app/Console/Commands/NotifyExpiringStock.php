<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Models\Warehouse\StockItem;
use App\Services\AlertManager;
use Illuminate\Console\Command;

class NotifyExpiringStock extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:notify-expiring-stock';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check for batches approaching expiry and notify RM Accountants.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $expiringItems = StockItem::with(['order.material'])->expiringSoon()->get();

        if ($expiringItems->isEmpty()) {
            $this->info('No stock items approaching expiry.');
            return;
        }

        foreach ($expiringItems as $item) {
            $accountantIds = User::where('warehouse_id', $item->warehouse_id)
                ->whereHas('roles', fn($q) => $q->where('slug', config('constants.RM_ACCOUNTANT_SLUG')))
                ->pluck('id')->toArray();

            AlertManager::send(
                'stock.expiry.approaching',
                $item,
                $accountantIds,
                [
                    'title' => 'Expiry Warning',
                    'message' => "Batch {$item->stock_item_name} for {$item->order->material->name} is expiring soon. Qty: {$item->qty} units."
                ],
                config('constants.notifications.expiry_cooldown_hours', 24)
            );
        }

        $this->info('Expiry audit complete.');
    }
}
