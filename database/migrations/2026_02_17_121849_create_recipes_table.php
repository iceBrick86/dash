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
        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->float('unit', 11, 2);
            $table->foreignId('unit_measurement')->nullable()->constrained('dependencies')->nullOnDelete();
            $table->float('lifespan', 11);
            $table->boolean('locked')->default(0);
            $table->date('locked_at')->nullable();
            $table->boolean('verified')->default(0);
            $table->date('verified_at')->nullable();
            $table->integer('used_count')->default(0);
            $table->foreignId('owner')->nullable()->constrained('users')->nullOnDelete();
            $table->text('description')->nullable();
            $table->integer('status')->default(1);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('bill_of_materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->nullable()->constrained('recipes')->nullOnDelete();
            $table->foreignId('material_id')->nullable()->constrained('materials')->nullOnDelete();
            $table->float('percentage', 11, 2);
            $table->json('tags')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('recipe_tool', function (Blueprint $table) {
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->foreignId('tool_id')->constrained('production_tools')->cascadeOnDelete();
        });

        Schema::create('recipe_access', function (Blueprint $table) {
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recipe_access');
        Schema::dropIfExists('recipe_tool');
        Schema::dropIfExists('bill_of_materials');
        Schema::dropIfExists('recipes');
    }
};
