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
        Schema::create('material_issuances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('production_material_request_id')->constrained();
            $table->foreignId('stock_item_id')->constrained();
            $table->float('qty', 11, 2);
            $table->float('weight', 11, 3);
            $table->integer('status')->default(0);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('material_issuances');
    }
};
