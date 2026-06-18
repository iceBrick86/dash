<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production\ProductionBatch;
use App\Traits\DataTableTrait;
use Illuminate\Http\Request;

class StorageController extends Controller
{
    use DataTableTrait;

    public function index(){
        return inertia('Production/Storage/Main');
    }

    public function getProducedBatches(){
        return $this->tableSearch(ProductionBatch::class, ['id', 'production.order.recipe_id'], ['status' => 2], ['production.order.orderedProduct:id,lifespan', 'production:id,production_order_id', 'production.order:id,recipe_id']);
    }
}
