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
        Schema::create('materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vender_id')->constrained('venders')->cascadeOnDelete();
            $table->string('name');
            $table->string('group_code');
            $table->float('unit_length', 11, 2)->nullable();
            $table->float('unit_width', 11, 2)->nullable();
            $table->float('unit_height', 11, 2)->nullable();
            $table->foreignId('measurement_unit')->nullable()->constrained('dependencies')->cascadeOnDelete();
            $table->float('unit_weight', 11, 3)->nullable();
            $table->foreignId('weighing_unit')->nullable()->constrained('dependencies')->cascadeOnDelete();
            $table->string('color')->nullable();
            $table->string('size')->nullable();
            $table->integer('threshold_unit')->nullable();
            $table->integer('status')->default(0);
            $table->boolean('locked')->default(0);
            
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};
