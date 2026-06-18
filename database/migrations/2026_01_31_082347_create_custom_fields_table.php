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
        Schema::create('custom_fields', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('type', ['text', 'number', 'date', 'tel', 'url', 'checkbox', 'select', 'textarea', 'file', 'subSelect', 'picklist']);
            $table->string('module');
            $table->string('sub_module');
            $table->boolean('is_mandatory')->default(false);
            $table->boolean('is_measurable')->default(false);
            $table->unsignedBigInteger('measurement_unit')->nullable();
            $table->text('options')->nullable();
            $table->string('default_value')->nullable();
            $table->string('placeholder')->nullable();
            $table->boolean('is_export')->default(false);
            $table->unsignedBigInteger('dependent_select_box')->nullable();
            $table->boolean('status')->default(true);
            $table->softDeletes();

            $table->foreign('dependent_select_box')->references('id')->on('custom_fields')->onDelete('cascade');
            $table->foreign('measurement_unit')->references('id')->on('dependencies')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('custom_fields');
    }
};
