<?php
// database/migrations/2024_01_01_000002_create_contact_leads_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('contact_leads', function (Blueprint $table) {
            $table->id();
            $table->enum('lead_type', ['general','schedule_showing','ask_question','mortgage_consultation'])->default('general');
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->text('message')->nullable();
            $table->string('property_address', 500)->nullable();
            $table->string('listing_id', 100)->nullable();
            $table->enum('preferred_contact', ['email','phone','text'])->default('email');
            $table->string('preferred_time', 100)->nullable();
            $table->enum('status', ['new','contacted','follow_up','closed','spam'])->default('new');
            $table->text('notes')->nullable();
            $table->string('source', 100)->default('website');
            $table->ipAddress('ip_address')->nullable();
            $table->timestamps();
            $table->index('status');
            $table->index('email');
            $table->index('created_at');
        });
    }
    public function down(): void { Schema::dropIfExists('contact_leads'); }
};
