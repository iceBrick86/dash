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
        Schema::create('production_tools', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('tool_categories')->cascadeOnDelete();
            $table->string('name');
            $table->string('company')->nullable();
            $table->string('model')->unique();
            $table->string('min_capacity')->nullable();
            $table->foreignId('min_capacity_unit')->nullable()->constrained('dependencies')->nullOnDelete();
            $table->string('max_capacity')->nullable();
            $table->foreignId('max_capacity_unit')->nullable()->constrained('dependencies')->nullOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->integer('units')->default(1);
            $table->integer('units_in_use')->default(0);
            $table->integer('status')->default(1);
            $table->string('remark')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('production_tools');
    }
};
