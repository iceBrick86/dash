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
        Schema::create('production_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_form_number');
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->float('qty', 11, 3);
            $table->date('delivery_date');
            $table->foreignId('owner')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('manager')->nullable()->constrained('users')->nullOnDelete();
            $table->bigInteger('verified')->default(0);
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
        Schema::dropIfExists('production_orders');
    }
};
