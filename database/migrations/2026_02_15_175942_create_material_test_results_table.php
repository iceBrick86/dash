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
        Schema::create('material_test_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('material_test_id')->constrained('material_tests')->cascadeOnDelete();
            $table->foreignId('stock_item_id')->constrained('stock_items')->cascadeOnDelete();
            $table->foreignId('material_test_job_id')->constrained('material_test_jobs')->cascadeOnDelete();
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
        Schema::dropIfExists('material_test_results');
    }
};
