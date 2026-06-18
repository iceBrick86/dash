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
        Schema::create('material_tests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('material_id')->constrained('materials')->cascadeOnDelete();
            $table->string('test_type');
            $table->string('test_name');
            $table->foreignId('test_vender')->nullable()->constrained('venders')->cascadeOnDelete();
            $table->json('attachments')->nullable();
            $table->string('test_method')->nullable();
            $table->string('sample_qty_per_test')->nullable();
            $table->foreignId('sample_measurement_unit')->nullable()->constrained('dependencies')->cascadeOnDelete();
            $table->float('min_value', 11, 2)->nullable();
            $table->float('max_value', 11, 2)->nullable();
            $table->text('description')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('material_tests');
    }
};
