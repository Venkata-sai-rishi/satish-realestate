<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('bridge_listing_syncs', function (Blueprint $table) {
            $table->id();
            $table->string('listing_key', 100)->unique();
            $table->string('listing_id', 100)->nullable()->index();
            $table->timestamp('bridge_modification_timestamp')->nullable()->index();
            $table->json('payload');
            $table->timestamp('last_synced_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bridge_listing_syncs');
    }
};
