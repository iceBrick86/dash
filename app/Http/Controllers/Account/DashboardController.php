<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Models\Warehouse\Dependency;
use App\Models\Warehouse\Material;
use App\Models\Warehouse\Stock;
use App\Models\Warehouse\StockItem;
use App\Models\Warehouse\Vender;
use App\Models\Warehouse\Warehouse;
use App\Models\Warehouse\Basket;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(){
        return inertia('Dashboard', [
            'warehouse' => Inertia::lazy(fn () => [
                'count' => Warehouse::count(),
                'basket' => [
                    'assigned' => Basket::where('available', 1)->count(),
                    'count' => Basket::count()
                ],
                'levels' => Dependency::where('type', 'level')->count(),
                'venders' => [
                    'count' => Vender::count(),
                    'supplier' => [
                        'count' => Vender::where('type', 'supplier')->count(),
                        'active' => Vender::where('type', 'supplier')->where('status', 1)->count(),
                    ],
                    'test' => [
                        'count' => Vender::where('type', 'test')->count(),
                        'active' => Vender::where('type','test')->where('status', 1)->count(),
                    ],
                ],
                'materials' => [
                    'count' => Material::count(),
                    'locked' => Material::where('locked', 1)->count(),
                    'active' => Material::where('status', 1)->count(),
                    'groups' => Material::groupBy('group_code')->count(),
                    'below_threshold' => Material::whereLowStock()->count(),
                ],
                'orders' => [
                    'count' => Stock::count(),
                    'new' => Stock::where('status', 1)->count(),
                    'completed' => Stock::where('status', 2)->count(),
                    'partial_completed' => Stock::where('status', 3)->count(),
                    'cancelled' => Stock::where('status', 4)->count(),
                ],
                'stock' => [
                    'count' => StockItem::sum('qty'),
                    'expiry_approaching' => StockItem::expiringSoon()->sum('qty'),
                    'quarantine' => StockItem::where(function ($query) {
                        $arrivingStatusId = cache()->remember('stock.arrived.status', 360, fn () => Dependency::where(['type' => 'label', 'value' => 'Arrived'])->first()->id ?? 0);
                        return $query->where('status', $arrivingStatusId);
                    })->sum('qty'),
                    'expired' => StockItem::expiredStock()->sum('qty'),
                    'moved' => StockItem::where(function ($query) {
                        $movedToBasketStatusId = cache()->remember('stock.moved.status', 360 , fn () => Dependency::where(['type'=> 'label', 'value'=> 'Moved To Basket'])->first()->id ?? 0);
                        return $query->where('status', $movedToBasketStatusId);
                    })->sum('qty'),
                ],
            ])
        ]);
    }
}
