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
        Schema::create('production_material_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('production_lot_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bill_of_material_id')->constrained()->cascadeOnDelete();
            $table->integer('iteration')->default(1);
            $table->float('qty');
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
        Schema::dropIfExists('production_material_requests');
    }
};
