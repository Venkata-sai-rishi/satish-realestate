<?php
// database/migrations/2024_01_01_000003_create_valuation_requests_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('valuation_requests', function (Blueprint $table) {
            $table->id();
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->string('property_address', 500);
            $table->string('city', 100);
            $table->string('state', 50)->default('GA');
            $table->string('zip', 20);
            $table->tinyInteger('bedrooms')->unsigned()->nullable();
            $table->decimal('bathrooms', 3, 1)->nullable();
            $table->unsignedInteger('sqft')->nullable();
            $table->year('year_built')->nullable();
            $table->string('property_type', 100)->nullable();
            $table->tinyInteger('condition_rating')->unsigned()->nullable();
            $table->boolean('has_pool')->default(false);
            $table->boolean('has_garage')->default(false);
            $table->text('recent_updates')->nullable();
            $table->enum('timeline', ['asap','1_3_months','3_6_months','6_plus','just_curious'])->default('just_curious');
            $table->unsignedInteger('estimated_value_min')->nullable();
            $table->unsignedInteger('estimated_value_max')->nullable();
            $table->enum('status', ['new','in_progress','completed','follow_up'])->default('new');
            $table->text('admin_notes')->nullable();
            $table->ipAddress('ip_address')->nullable();
            $table->timestamps();
            $table->index('status');
            $table->index('email');
        });

        Schema::create('appointment_bookings', function (Blueprint $table) {
            $table->id();
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->enum('appointment_type', ['buyer_consultation','seller_consultation','showing','phone_call','virtual_meeting']);
            $table->date('preferred_date');
            $table->string('preferred_time', 50);
            $table->date('alternate_date')->nullable();
            $table->string('property_address', 500)->nullable();
            $table->string('listing_id', 100)->nullable();
            $table->text('notes')->nullable();
            $table->enum('status', ['pending','confirmed','cancelled','completed','no_show'])->default('pending');
            $table->text('admin_notes')->nullable();
            $table->date('confirmed_date')->nullable();
            $table->string('confirmed_time', 50)->nullable();
            $table->ipAddress('ip_address')->nullable();
            $table->timestamps();
            $table->index('status');
            $table->index('preferred_date');
        });

        Schema::create('saved_properties', function (Blueprint $table) {
            $table->id();
            $table->string('session_token', 100);
            $table->string('email')->nullable();
            $table->string('listing_key', 100);
            $table->string('listing_id', 100)->nullable();
            $table->string('address', 500)->nullable();
            $table->string('city', 100)->nullable();
            $table->unsignedInteger('price')->nullable();
            $table->tinyInteger('bedrooms')->unsigned()->nullable();
            $table->decimal('bathrooms', 3, 1)->nullable();
            $table->unsignedInteger('sqft')->nullable();
            $table->text('primary_image_url')->nullable();
            $table->timestamps();
            $table->index('session_token');
            $table->index('email');
            $table->unique(['session_token','listing_key']);
        });

        Schema::create('featured_properties', function (Blueprint $table) {
            $table->id();
            $table->string('listing_key', 100)->unique();
            $table->string('listing_id', 100)->nullable();
            $table->string('feature_label', 100)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->date('featured_until')->nullable();
            $table->unsignedBigInteger('admin_id')->nullable();
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('client_name', 200);
            $table->string('client_location', 200)->nullable();
            $table->enum('transaction_type', ['buyer','seller','both','renter'])->default('buyer');
            $table->tinyInteger('rating')->unsigned()->default(5);
            $table->text('review_text');
            $table->string('property_sold', 500)->nullable();
            $table->unsignedInteger('sale_price')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->date('review_date')->nullable();
            $table->timestamps();
            $table->index(['is_active','is_featured']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('testimonials');
        Schema::dropIfExists('featured_properties');
        Schema::dropIfExists('saved_properties');
        Schema::dropIfExists('appointment_bookings');
        Schema::dropIfExists('valuation_requests');
    }
};
