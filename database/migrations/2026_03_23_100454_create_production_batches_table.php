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
        Schema::create('production_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('production_lot_id')->constrained()->cascadeOnDelete();
            $table->decimal('qty', 11, 3);
            $table->dateTime('started_at');
            $table->dateTime('ended_at');
            $table->decimal('qty_consumed', 11, 3)->default(0);
            $table->integer('status')->default(1);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('production_batches_user', function (Blueprint $table) {
            $table->foreignId('production_batch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->primary(['production_batch_id', 'user_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('production_batches_user');
        Schema::dropIfExists('production_batches');
    }
};
