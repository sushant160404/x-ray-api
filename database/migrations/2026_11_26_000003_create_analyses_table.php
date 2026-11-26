<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('analyses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scan_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('model', 120);
            $table->boolean('is_xray')->default(true);
            $table->string('image_quality', 20)->default('good');
            $table->text('summary');
            $table->json('findings');
            $table->text('impression');
            $table->json('recommendations');
            $table->string('urgency', 20)->default('routine')->index();
            $table->decimal('confidence', 3, 2)->nullable();
            $table->text('limitations')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analyses');
    }
};
