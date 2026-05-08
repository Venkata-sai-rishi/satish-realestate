<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('bridge_sync_runs', function (Blueprint $table) {
            $table->id();
            $table->enum('status', ['running', 'completed', 'failed'])->index();
            $table->unsignedInteger('batch_size')->default(1000);
            $table->unsignedInteger('max_pages')->default(20);
            $table->unsignedInteger('processed')->default(0);
            $table->unsignedInteger('pages')->default(0);
            $table->string('latest_timestamp')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamp('started_at')->nullable()->index();
            $table->timestamp('finished_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bridge_sync_runs');
    }
};
