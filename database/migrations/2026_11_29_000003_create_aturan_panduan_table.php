<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aturan_panduan', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('trigger_key')->index();
            $table->string('title');
            $table->text('message');
            $table->json('steps');
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aturan_panduan');
    }
};
