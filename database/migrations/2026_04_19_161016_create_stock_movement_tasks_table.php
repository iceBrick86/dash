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
        Schema::create('stock_movement_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stock_item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users');
            $table->unsignedBigInteger('from_basket_id')->nullable();
            $table->foreignId('to_basket_id')->constrained('baskets');
            
            $table->enum('type', ['putaway', 'transfer', 'dispatch']);
            $table->integer('status')->default(1); // 1: Pending, 2: In Progress, 3: Completed, 4: Cancelled
            
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_movement_tasks');
    }
};
