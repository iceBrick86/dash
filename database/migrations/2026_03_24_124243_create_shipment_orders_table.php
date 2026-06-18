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
        Schema::create('shipment_orders', function (Blueprint $table) {
            $table->id();
            $table->string('customer_name');
            $table->string('order_form_number');
            $table->integer('priority')->default(1);
            $table->date('delivery_date')->nullable();
            $table->foreignId('owner')->nullable()->constrained('users')->nullOnDelete();
            $table->integer('status')->default(1);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('shipment_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shipment_order_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('recipe_id')->nullable()->constrained()->nullOnDelete();
            $table->integer('units');
            $table->decimal('unit_size', 11, 3);
            $table->integer('measurement_unit')->nullable()->constrained('dependencies')->nullOnDelete();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('shipment_order_items');
        Schema::dropIfExists('shipment_orders');
    }
};
