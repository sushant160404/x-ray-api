<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('users')->cascadeOnDelete();
            $table->string('image_path');
            $table->string('original_name');
            $table->string('mime', 60);
            $table->string('body_part', 60);
            $table->text('symptoms')->nullable();
            $table->unsignedTinyInteger('patient_age')->nullable();
            // pending | analyzed | reviewed | failed
            $table->string('status', 20)->default('pending')->index();
            $table->text('error')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scans');
    }
};
