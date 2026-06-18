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
        Schema::create('recipe_tests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->string('test_type');
            $table->string('test_name');
            $table->foreignId('test_vender')->nullable()->constrained('venders')->cascadeOnDelete();
            $table->json('attachments')->nullable();
            $table->string('test_method')->nullable();
            $table->string('sample_qty_per_test')->nullable();
            $table->foreignId('sample_measurement_unit')->nullable()->constrained('dependencies')->cascadeOnDelete();
            $table->float('min_value', 11, 2)->nullable();
            $table->float('max_value', 11, 2)->nullable();
            $table->text('description');
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('recipe_test_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_test_id')->constrained('recipe_tests')->cascadeOnDelete();
            $table->foreignId('production_lot_id')->constrained('production_lots')->cascadeOnDelete();
            $table->foreignId('production_test_job_id')->constrained('production_test_jobs')->cascadeOnDelete();
            $table->float('test_value', 11, 2)->nullable();
            $table->enum('test_result', ['Pass', 'Fail'])->default('Fail');
            $table->json('attachments')->nullable();
            $table->text('remark');
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recipe_test_results');
        Schema::dropIfExists('recipe_tests');
    }
};
