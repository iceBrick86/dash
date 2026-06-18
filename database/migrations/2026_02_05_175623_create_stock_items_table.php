<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('stock_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stock_order_id')->constrained('stocks')->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('stock_items');

            // Inventory Data
            $table->float('qty');
            $table->boolean('is_batch')->default(true);
            
            // Tracking Data
            $table->date('mfg_date')->nullable();
            $table->integer('expiry_period_months')->nullable();

            $table->integer('status')->default(1);
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_items');
    }
};
