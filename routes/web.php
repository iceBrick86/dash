<?php

use App\Http\Controllers\Account\AccountController;
use App\Http\Controllers\Account\ConversationController;
use App\Http\Controllers\Account\DashboardController;
use App\Http\Controllers\LookupController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Packaging\PackageAllocationController;
use App\Http\Controllers\Packaging\PackagingController;
use App\Http\Controllers\Packaging\ShipmentOrderController;
use App\Http\Controllers\Production\OperationManagementController;
use App\Http\Controllers\Production\ProductionBatchController;
use App\Http\Controllers\Production\ProductionController;
use App\Http\Controllers\Production\ProductionOrderController;
use App\Http\Controllers\Production\ProductionTestJobController;
use App\Http\Controllers\Production\RecipeController;
use App\Http\Controllers\Production\StorageController;
use App\Http\Controllers\Production\ToolController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\Warehouse\CustomFieldsController;
use App\Http\Controllers\Warehouse\DependenciesController;
use App\Http\Controllers\Warehouse\MaterialController;
use App\Http\Controllers\Warehouse\MaterialIssuanceController;
use App\Http\Controllers\Warehouse\MaterialReleaseRequestController;
use App\Http\Controllers\Warehouse\QualityTestController;
use App\Http\Controllers\Warehouse\StockController;
use App\Http\Controllers\Warehouse\VenderController;
use App\Http\Controllers\Warehouse\WarehouseController;
use App\Http\Middleware\AuthLoggedIn;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'Login');
Route::inertia('/login', 'Login')->name('login');
Route::post('/login', [UserController::class, "login"])->name('login.attempt');

Route::group(['middleware' => AuthLoggedIn::class], function () {
    Route::inertia('/chat', 'Dashboard')->name('chat');
    Route::get('/notification', [NotificationController::class, 'index'])->name('notification');
    Route::get('/notification/rooms', [ConversationController::class, 'availableRooms'])->name('notification.get.rooms');
    Route::get('/notification/room/{id}', [ConversationController::class, 'conversations'])->name('notification.get.conversations');
    Route::post('/notification/room', [ConversationController::class, 'addRoom'])->name('notification.room.add');
    Route::post('/notification/send-message', [ConversationController::class, 'sendMessage'])->name('notification.message.send');

    Route::get('/notifications', [NotificationController::class, 'getNotifications'])->name('notifications.get');

    Route::group(['prefix' => '/accounts'], function(){
        Route::get('/', [AccountController::class, 'account'])->name('account')->can('accounts');
        Route::get('/roles/{slug}', [AccountController::class, 'getRoles'])->name('account.get.roles')->can('accounts');
        Route::get('/table/{slug}', [AccountController::class, 'getAccounts'])->name('account.get.users')->can('accounts');
        Route::get('/privileges/{slug}', [AccountController::class, 'getPrivileges'])->name('account.get.privileges')->can('accounts');

        Route::post('/profile/store', [AccountController::class, 'storeAccount'])->name('account.profile.store')->can('accounts.store');
        Route::delete('/profile/delete/{id}', [AccountController::class, 'deleteAccount'])->name('account.profile.delete')->can('accounts.store');
        Route::post('/role/store', [AccountController::class, 'storeRole'])->name('account.role.store')->can('accounts.store');
        Route::post('/role/permissions/edit', [AccountController::class, 'editPrivileges'])->name('account.role.prrmissions.edit')->can('accounts.store');


    });

    Route::group(['prefix' => '/warehouse'], function(){


        //warehouse operations manager
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/structure', [WarehouseController::class, 'warehouse'])->name('warehouse');
        Route::get('/structure/{id}', [WarehouseController::class, 'structure'])->name('warehouse.view');
        
        Route::get('/dependencies', [DependenciesController::class, 'dependencies'])->name('warehouse.dependencies')->can('warehouse.dependencies.view');
        Route::post('/dependencies', [DependenciesController::class, 'storeDepedencies'])->name('warehouse.dependencies.store')->can('warehouse.dependencies.add');
        
        Route::post('/warehouse', [WarehouseController::class, 'storeWarehouse'])->name('warehouse.store')->can('warehouse.store');
        Route::post('/warehouse/add-lane', [WarehouseController::class, 'newLane'])->name('warehouse.edit.newLane')->can('warehouse.edit');
        Route::post('/warehouse/add-row', [WarehouseController::class, 'newBay'])->name('warehouse.edit.newBay')->can('warehouse.edit');
        Route::post('/warehouse/add-level', [WarehouseController::class, 'newLevel'])->name('warehouse.edit.newLevel')->can('warehouse.edit');
        Route::post('/warehouse/add-basket', [WarehouseController::class, 'newBasket'])->name('warehouse.edit.newBasket')->can('warehouse.edit');
        Route::post('/warehouse/remove/{type}/{id}', [WarehouseController::class, 'reduceArchitecture'])->name('warehouse.basket.remove')->can('warehouse.edit');

        Route::post('/warehouse/baskets/{warehouseId}', [WarehouseController::class, 'getAllBaskets'])->name('warehouse.baskets')->can('warehouse.view');
        
        Route::get('/warehouse/get/{warehouseId}', [WarehouseController::class, 'getWarehouse'])->name('warehouse.get.warehouse')->can('warehouse.view');
        Route::get('/warehouse/lanes/{warehouseId}', [WarehouseController::class, 'getLanes'])->name('warehouse.get.lanes')->can('warehouse.view');
        Route::get('/warehouse/rows/{warehouseId}/{laneId}', [WarehouseController::class, 'getBays'])->name('warehouse.get.bays')->can('warehouse.view');
        Route::get('/warehouse/levels/{warehouseId}/{laneId}/{bayId}', [WarehouseController::class, 'getLevels'])->name('warehouse.get.levels')->can('warehouse.view');
        Route::get('/warehouse/baskets/{warehouseId}/{laneId}/{bayId}/{levelId}', [WarehouseController::class, 'getBaskets'])->name('warehouse.get.baskets')->can('warehouse.view');
        Route::get('/warehouse/measurement', [DependenciesController::class, 'getMeasurements'])->name('warehouse.get.measurements');

        // warehouse manager
        Route::post('/custom-fields/store', [CustomFieldsController::class, 'store'])->name('warehouse.fields.store')->can('warehouse.fields.store');
        
        Route::get('/custom-fields', [CustomFieldsController::class, 'customFields'])->name('warehouse.fields')->can('warehouse.fields');
        Route::get('/custom-fields/table/{module}', [CustomFieldsController::class, 'getFields'])->name('warehouse.get.fields')->can('warehouse.get.fields');
        
        Route::get('/vender', [VenderController::class, 'vender'])->name('warehouse.vender')->can('warehouse.vender');
        Route::get('/vender/view/{id}', [VenderController::class, 'venderView'])->name('warehouse.vender.view')->can('warehouse.vender');
        Route::get('/vender/table', [VenderController::class, 'getVenders'])->name('warehouse.get.vender.data')->can('warehouse.vender');
    
        Route::post('/vender/store', [VenderController::class, 'store'])->name('warehouse.vender.store')->can('warehouse.vender.store');
        Route::post('/vender/update/certificates', [VenderController::class, 'updateCertificates'])->name('warehouse.vender.edit.certificates')->can('warehouse.vender.edit');
        Route::post('/vender/toggleStatus', [VenderController::class, 'toggleVenderStatus'])->name('warehouse.vender.update.status')->can('warehouse.vender.store');
        
        Route::get('/materials', [MaterialController::class, 'materials'])->name('warehouse.material')->can('warehouse.material');
        Route::get('/materials/view/{id}', [MaterialController::class, 'viewMaterial'])->name('warehouse.material.view')->can('warehouse.material');
        Route::get('/materials/table', [MaterialController::class, 'getMaterials'])->name('warehouse.material.get')->can('warehouse.material');
        Route::get('/materials/tests/table', [MaterialController::class, 'getMaterialTests'])->name('warehouse.get.material.tests')->can('warehouse.material');
        Route::get('/materials/discounts/table', [MaterialController::class, 'getMaterialDiscounts'])->name('warehouse.get.material.discounts'); // no restrictions
        Route::get('/material/{id}', [MaterialController::class, 'getMaterialInfo'])->name('warehouse.get.material')->can('warehouse.material.view');
        Route::get('/materials/selected-basket/{materialId}', [MaterialController::class, 'selectedBaskets'])->name('warehouse.material.basket.list')->can('warehouse.material.store');
        
        Route::post('/materials/store', [MaterialController::class, 'store'])->name('warehouse.material.store')->can('warehouse.material.store');
        Route::post('/materials/test/store', [MaterialController::class, 'storeTest'])->name('warehouse.material.test.store')->can('warehouse.material.store');
        Route::post('/materials/discount/store', [MaterialController::class, 'storeDiscount'])->name('warehouse.material.discount.store')->can('warehouse.material.store');
        Route::post('/materials/basket/toggle', [MaterialController::class, 'toggleBasket'])->name('warehouse.material.basket.toggle')->can('warehouse.material.store');
        Route::post('/materials/lock', [MaterialController::class, 'lockMaterial'])->name('warehouse.material.lock')->can('warehouse.material.edit');
        
        Route::post('/materials/toggle', [MaterialController::class, 'toggleMaterialStatus'])->name('warehouse.material.toggle')->can('warehouse.material');

        Route::get('/materials/fields-values', [CustomFieldsController::class, 'getFieldsValue'])->name('warehouse.material.field.values')->can('warehouse.material');

        Route::delete('material/{id}', [MaterialController::class,'deleteMaterial'])->name('warehouse.material.delete')->can('warehouse.material.delete');
        
        
        // RM Accountant
        
        Route::get('/stock', [StockController::class, 'stock'])->name('warehouse.stock')->can('warehouse.stock.view');
        Route::get('/stock/table', [StockController::class, 'getStocks'])->name('warehouse.get.stock')->middleware('can:warehouse.stock.arriving.view,warehouse.stock.view');
        Route::get('/stock/batches/table', [StockController::class, 'getStockBatches'])->name('warehouse.get.stock.batch')->middleware('can:warehouse.stock.arriving.view,warehouse.batches.view');
        Route::get('/batches', [StockController::class, 'batch'])->name('warehouse.batch')->can('warehouse.batches.view');
        Route::get('/stock/batch/one/{batchId}', [StockController::class, 'getBatchData'])->name('warehouse.stock.batch.data.get')->can('warehouse.batches.update');
        
        Route::post('/stock/store', [StockController::class, 'store'])->name('warehouse.stock.store')->can('warehouse.stock.add');
        Route::post('/stock/batch/store', [StockController::class, 'storeBatch'])->name('warehouse.stock.batch.store')->can('warehouse.stock.arriving.update');
        Route::post('/stock/batch/status/update', [StockController::class, 'updateBatchStatus'])->name('warehouse.stock.batch.status.update')->can('warehouse.stock.arriving.update');
        
        // RM Picker
        Route::get('/order/arriving', [StockController::class, 'arrivingStock'])->name('warehouse.stock.arriving')->can('warehouse.stock.arriving.view');

        // QA Manager
        Route::get('/test', [QualityTestController::class, 'test'])->name('warehouse.test')->can('warehouse.test.view');
        Route::get('/test/table/new', [QualityTestController::class, 'newTestJobs'])->name('warehouse.get.test')->can('warehouse.test.view');
        Route::get('/test/view/{id}', [QualityTestController::class, 'batchWithStatusTest'])->name('warehouse.test.view')->can('warehouse.test.view');
        Route::get('/test/job/table', [QualityTestController::class, 'getJobTests'])->name('warehouse.get.job.test')->can('warehouse.test.view');
        Route::get('/test/result/{testId}/{batchId}', [QualityTestController::class, 'testResult'])->name('warehouse.get.test.result')->can('warehouse.test.view');

        Route::post('/test/submit', [QualityTestController::class, 'submitTestResults'])->name('warehouse.test.submit')->can('warehouse.test.update');
        Route::post('/test/complete', [QualityTestController::class, 'testJobCompleted'])->name('warehouse.test.complete')->can('warehouse.test.update');

        // Material Release Request
        Route::get('/material-request', [MaterialReleaseRequestController::class, 'requests'])->name('warehouse.material.request')->can('warehouse.release');
        Route::get('/material-request/table', [MaterialReleaseRequestController::class, 'getMaterialRequests'])->name('warehouse.get.material.request')->can('warehouse.release');
        Route::get('/material-request/view/{requestId}', [MaterialReleaseRequestController::class, 'viewMaterialsReqested'])->name('warehouse.material.request.view')->can('warehouse.release');
        Route::get('/material-request/view/table/{requestId}', [MaterialReleaseRequestController::class, 'getMaterialsRequested'])->name('warehouse.get.material.requested')->can('warehouse.release');
        Route::get('/material-request/issuences/{requestId}', [MaterialIssuanceController::class, 'getMaterialsIssuences'])->name('warehouse.get.material.issuences')->can('warehouse.release');

        Route::post('/material-request/add-batch', [MaterialIssuanceController::class, 'addItemToRequest'])->name('warehouse.material.request.addItem')->can('warehouse.release');
        Route::post('/material-request/release', [MaterialIssuanceController::class, 'confirmMaterialRelease'])->name('warehouse.material.request.release')->can('warehouse.release');
        Route::post('/material-request/rollback', [MaterialIssuanceController::class, 'rollbackMaterialRelease'])->name('warehouse.material.request.rollback')->can('warehouse.release');



        Route::get('/lookup/{module}', [LookupController::class, 'getLookupData'])->name('lookup.data');
    });





    Route::group(['prefix' => '/production'], function(){
        Route::get('tools', [ToolController::class, "tools"])->name('production.tools')->can('production.tools');
        Route::get('tools/category/table', [ToolController::class, "getToolsCategory"])->name('production.get.tools.category')->can('production.tools');
        Route::get('tools/table', [ToolController::class, "getTools"])->name('production.get.tools')->can('production.tools');
        
        Route::post('tools/store', [ToolController::class, "storeTool"])->name('production.tools.store')->can('production.tools');
        Route::post('tools/category/store', [ToolController::class, "store"])->name('production.tools.category.store')->can('production.tools');


        Route::get('recipe', [RecipeController::class, "recipe"])->name('production.recipe')->can('production.recipe');
        Route::get('recipe/table', [RecipeController::class, "getRecipe"])->name('production.get.recipe')->can('production.recipe');
        Route::get('recipe/view/{id}', [RecipeController::class, "viewRecipe"])->name('production.recipe.view')->can('production.recipe');
        Route::get('recipe/materials/table', [RecipeController::class, "viewRecipeMaterials"])->name('production.get.recipe.materials')->can('production.recipe');
        Route::get('recipe/tools/table', [RecipeController::class, "viewRecipeTools"])->name('production.get.recipe.tools')->can('production.recipe');
        Route::get('recipe/users/table', [RecipeController::class, "viewRecipeAccessUsers"])->name('production.get.recipe.user')->can('production.recipe');
        Route::get('recipe/test/table', [RecipeController::class, "viewRecipeTest"])->name('production.get.recipe.tests')->can('production.recipe');

        Route::post('recipe/store', [RecipeController::class, "storeRecipe"])->name('production.recipe.store')->can('production.recipe');
        Route::post('recipe/material/store', [RecipeController::class, "storeRecipeMaterial"])->name('production.recipe.material.store')->can('production.recipe');
        Route::post('recipe/tool/store', [RecipeController::class, "storeRecipeTools"])->name('production.recipe.tool.store')->can('production.recipe');
        Route::post('recipe/share', [RecipeController::class, "shareRecipe"])->name('production.recipe.share')->can('production.recipe');
        Route::post('recipe/test/store', [RecipeController::class, "storeRecipeTest"])->name('production.recipe.test.store')->can('production.recipe');
        Route::post('recipe/lock', [RecipeController::class, "lockRecipe"])->name('production.recipe.lock')->can('production.recipe');


        Route::get('order', [ProductionOrderController::class, "order"])->name('production.order')->can('production.recipe');
        Route::get('order/table', [ProductionOrderController::class, "getOrder"])->name('production.get.order')->can('production.recipe');

        Route::post('order/store', [ProductionOrderController::class, "store"])->name('production.order.store')->can('production.recipe');
        Route::post('order/start', [ProductionOrderController::class, "startProductionOrder"])->name('production.order.start')->can('production.recipe');

        Route::delete('order', [ProductionOrderController::class, 'deleteOrder'])->name('production.order.delete')->can('production.order.delete');

        Route::get('operation-management', [OperationManagementController::class, "operationManagement"])->name('production.operation')->can('production.operation');
        Route::get('operation-management/recipe/new', [OperationManagementController::class, "recipeVerificationRequest"])->name('production.operation.recipe.new')->can('production.operation');
        Route::get('operation-management/production/table', [OperationManagementController::class, "productionVerificationRequest"])->name('production.get.operation.production')->can('production.operation');
        
        Route::post('operation-management/action', [OperationManagementController::class, "action"])->name('production.operation.action')->can('production.operation');

        Route::get('produce', [ProductionController::class, "production"])->name('production.index')->can('production.operation');
        Route::get('assigned', [ProductionController::class, "productionAssigned"])->name('production.assigned')->can('production.operation');
        Route::get('assigned/table', [ProductionController::class, "getProductionAssigned"])->name('production.get.assigned')->can('production.operation');
        Route::get('assigned/view/{orderId}', [ProductionController::class, "viewAssignedProductionDetails"])->name('production.assigned.view')->can('production.operation');
        Route::get('assigned/view-requested-material/{materialId}', [ProductionController::class, "viewRequestedMaterialProdcutions"])->name('production.assigned.material.view')->can('production.operation');
        Route::get('accepted', [ProductionController::class, "productionAccepted"])->name('production.accepted')->can('production.operation');
        Route::get('view/{productionId}', [ProductionController::class, "viewProduction"])->name('production.view')->can('production.operation');
        
        Route::post('assigned/reject', [ProductionController::class, "rejectProductionOrder"])->name('production.reject.order')->can('production.operation');
        Route::post('assigned/start-production', [ProductionController::class, "startProduction"])->name('production.assigned.start')->can('production.operation');
        Route::post('assigned/material-received', [ProductionController::class, "materialReceived"])->name('production.material.received')->can('production.operation');
        Route::post('assigned/start-testing', [ProductionController::class, "startTesting"])->name('production.test.start')->can('production.operation');

        Route::get('batch/members/{batchId}', [ProductionBatchController::class, "batchAccounts"])->name('production.batch.members')->can('production.operation');
        
        Route::delete('batch/delete/{batchId}', [ProductionBatchController::class, "deleteBatch"])->name('production.batch.delete')->can('production.operation');
        
        Route::post('batch/add', [ProductionBatchController::class, "addBatch"])->name('production.batch.add')->can('production.operation');
        Route::post('batch/member/add', [ProductionBatchController::class, "addMember"])->name('production.batch.memners.add')->can('production.operation');
        Route::post('batch/member/delete/memberId', [ProductionBatchController::class, "removeMember"])->name('production.batch.memners.remove')->can('production.operation');


        Route::get('testing', [ProductionTestJobController::class, "index"])->name('production.test')->can('production.test');
        Route::get('testing/table', [ProductionTestJobController::class, "getProductionTests"])->name('production.test.table')->can('production.test');
        Route::get('testing/view/{jobId}', [ProductionTestJobController::class, "viewProductionTest"])->name('production.test.view')->can('production.test');
        Route::get('testing/test/table', [ProductionTestJobController::class, "getTests"])->name('production.get.test')->can('production.test');
        Route::get('testing/test/result', [ProductionTestJobController::class, "getTestResult"])->name('production.get.test.result')->can('production.test');
        
        Route::post('testing/test/submit', [ProductionTestJobController::class, "submitTestResult"])->name('production.test.submit')->can('production.test');
        Route::post('testing/test/completed', [ProductionTestJobController::class, "testCompleted"])->name('production.test.complete')->can('production.test');
        
        
        Route::get('storage', [StorageController::class, "index"])->name('production.storage')->can('production.storage');
        Route::get('storage/table', [StorageController::class, "getProducedBatches"])->name('production.storage.table')->can('production.storage');
    });

    Route::group(['prefix' => '/packaging'], function(){

        Route::get('order', [ShipmentOrderController::class, 'index'])->name('packaging.order')->can('packaging.order');
        Route::get('order/table', [ShipmentOrderController::class, 'getShipmentOrder'])->name('packaging.order.table')->can('packaging.order');
        Route::get('order/view/{orderId}', [ShipmentOrderController::class, 'view'])->name('packaging.order.view')->can('packaging.order');
        Route::get('order/items/{orderId}', [ShipmentOrderController::class, 'getShipmentItems'])->name('packaging.get.order.items')->can('packaging.order');
        
        Route::post('order/add', [ShipmentOrderController::class, 'store'])->name('packaging.order.add')->can('packaging.order');
        Route::post('order/confirm', [ShipmentOrderController::class, 'confirm'])->name('packaging.order.confirm')->can('packaging.order');
        Route::post('order/item/add', [ShipmentOrderController::class, 'addItem'])->name('packaging.order.item.add')->can('packaging.order');
        
        Route::delete('order/item', [ShipmentOrderController::class, 'deleteItem'])->name('packaging.order.item.delete')->can('packaging.order');
        Route::delete('order', [ShipmentOrderController::class, 'delete'])->name('packaging.order.delete')->can('packaging.order');


        Route::get('allocation', [PackageAllocationController::class, 'index'])->name('packaging.allocation')->can('packaging.allocation');
        Route::get('allocation/table', [PackageAllocationController::class, 'itemAllocation'])->name('packaging.allocation.table')->can('packaging.allocation');
        Route::get('allocation/view/{shipmentItemId}', [PackageAllocationController::class, 'viewAllocationItem'])->name('packaging.allocation.item.view')->can('packaging.allocation');
        Route::get('allocation/allocated/{shipmentItemId}', [PackageAllocationController::class, 'viewAllocatedPackages'])->name('packaging.allocation.allocated.table')->can('packaging.allocation');

        Route::post('allocation/allocate', [PackageAllocationController::class, 'allocatePackage'])->name('packaging.allocation.allocate')->can('packaging.allocation');
        
        Route::get('pack', [PackagingController::class, 'index'])->name('packaging.pack')->can('packaging.pack');
        Route::get('pack/table', [PackagingController::class, 'packagings'])->name('packaging.pack.table')->can('packaging.pack');
        Route::get('pack/view/{packageId}', [PackagingController::class, 'viewPackage'])->name('packaging.pack.view')->can('packaging.pack');
        Route::get('pack/batch/table/{packageId}', [PackagingController::class, 'getPackageBatches'])->name('packaging.pack.batch.table')->can('packaging.pack');
        
        Route::post('pack', [PackagingController::class, 'addPackagingUnit'])->name('packaging.pack.add')->can('packaging.pack');
        Route::post('pack/add/batch', [PackagingController::class, 'addBatchToPackagingUnit'])->name('packaging.pack.batch.add')->can('packaging.pack');
        Route::post('pack/lock', [PackagingController::class, 'lockPackage'])->name('packaging.pack.lock')->can('packaging.allocation');

        Route::delete('pack/batch', [PackagingController::class, 'removeBatchFromPackagingUnit'])->name('packaging.pack.batch.delete')->can('packaging.pack');

    });
});