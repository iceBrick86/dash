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
        Schema::create('packaging_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->decimal('unit_size', 11, 2);
            $table->foreignId('measurement')->nullable()->constrained('dependencies')->nullOnDelete();
            $table->integer('units')->default(1);
            $table->integer('units_consumed')->default(0);
            $table->date('expiry')->nullable();
            $table->integer('status')->default(1);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('batch_utilizations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('packaging_unit_id')->constrained()->cascadeOnDelete();
            $table->foreignId('production_batch_id')->constrained()->cascadeOnDelete();
            $table->decimal('qty_utilized', 11, 3)->default(1);
            $table->timestamps();
        });

        Schema::create('package_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('packaging_unit_id')->constrained()->cascadeOnDelete();
            $table->foreignId('shipment_order_item_id')->constrained()->cascadeOnDelete();
            $table->integer('units')->default(1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('package_allocations');
        Schema::dropIfExists('batch_utilizations');
        Schema::dropIfExists('packaging_units');
    }
};
