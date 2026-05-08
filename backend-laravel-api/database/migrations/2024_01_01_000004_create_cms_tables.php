<?php
// database/migrations/2024_01_01_000004_create_cms_tables.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('neighborhood_guides', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 200)->unique();
            $table->string('name', 200);
            $table->string('city', 100);
            $table->string('state', 50)->default('GA');
            $table->json('zip_codes')->nullable();
            $table->string('tagline', 500)->nullable();
            $table->longText('description')->nullable();
            $table->string('hero_image_path', 500)->nullable();
            $table->json('gallery_images')->nullable();
            $table->unsignedInteger('median_home_price')->nullable();
            $table->tinyInteger('avg_days_on_market')->unsigned()->nullable();
            $table->decimal('price_trend_pct', 5, 2)->nullable();
            $table->tinyInteger('walkability_score')->unsigned()->nullable();
            $table->string('school_rating', 10)->nullable();
            $table->json('amenities')->nullable();
            $table->json('highlights')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->string('seo_title', 255)->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();
        });

        Schema::create('school_guides', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->enum('school_type', ['elementary','middle','high','private','charter']);
            $table->string('district', 200)->nullable();
            $table->string('county', 100)->nullable();
            $table->string('city', 100)->nullable();
            $table->string('address', 500)->nullable();
            $table->string('zip', 20)->nullable();
            $table->string('grades', 50)->nullable();
            $table->string('rating', 10)->nullable();
            $table->tinyInteger('greatschools_rating')->unsigned()->nullable();
            $table->unsignedInteger('student_count')->nullable();
            $table->string('teacher_student_ratio', 20)->nullable();
            $table->text('description')->nullable();
            $table->json('notable_programs')->nullable();
            $table->string('website_url', 500)->nullable();
            $table->string('phone', 30)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['school_type','county']);
        });

        Schema::create('builder_communities', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 200)->unique();
            $table->string('community_name', 200);
            $table->string('builder_name', 200);
            $table->string('builder_logo_path', 500)->nullable();
            $table->string('area', 200)->nullable();
            $table->string('city', 100);
            $table->string('county', 100)->default('Forsyth');
            $table->string('state', 50)->default('GA');
            $table->string('zip', 20)->nullable();
            $table->enum('status', ['selling','coming_soon','limited','sold_out'])->default('selling');
            $table->unsignedInteger('price_from')->nullable();
            $table->unsignedInteger('price_to')->nullable();
            $table->tinyInteger('beds_min')->unsigned()->nullable();
            $table->tinyInteger('beds_max')->unsigned()->nullable();
            $table->decimal('baths_min', 3, 1)->nullable();
            $table->unsignedInteger('sqft_min')->nullable();
            $table->unsignedInteger('sqft_max')->nullable();
            $table->unsignedInteger('total_homes')->nullable();
            $table->unsignedInteger('homes_available')->nullable();
            $table->text('description')->nullable();
            $table->json('features')->nullable();
            $table->string('hero_image_path', 500)->nullable();
            $table->json('gallery_images')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('website_url', 500)->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->string('seo_title', 255)->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();
        });

        Schema::create('blog_posts', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('admin_id')->nullable();
            $table->string('slug', 300)->unique();
            $table->string('title', 500);
            $table->text('excerpt')->nullable();
            $table->longText('body')->nullable();
            $table->string('featured_image_path', 500)->nullable();
            $table->string('category', 100)->nullable();
            $table->json('tags')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->tinyInteger('read_time_minutes')->unsigned()->nullable();
            $table->unsignedInteger('view_count')->default(0);
            $table->string('seo_title', 255)->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();
            $table->index(['is_published','published_at']);
        });

        Schema::create('market_reports', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('admin_id')->nullable();
            $table->tinyInteger('report_month')->unsigned();
            $table->smallInteger('report_year')->unsigned();
            $table->string('area', 200)->default('Metro Atlanta');
            $table->unsignedInteger('median_list_price')->nullable();
            $table->unsignedInteger('median_sold_price')->nullable();
            $table->tinyInteger('avg_days_on_market')->unsigned()->nullable();
            $table->unsignedInteger('homes_sold')->nullable();
            $table->unsignedInteger('homes_active')->nullable();
            $table->unsignedInteger('new_listings')->nullable();
            $table->unsignedInteger('price_reduced')->nullable();
            $table->decimal('list_to_sale_ratio', 5, 2)->nullable();
            $table->decimal('month_supply', 4, 2)->nullable();
            $table->decimal('yoy_price_change', 5, 2)->nullable();
            $table->text('summary')->nullable();
            $table->json('chart_data')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
            $table->unique(['report_month','report_year','area']);
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('setting_key', 200)->unique();
            $table->longText('setting_value')->nullable();
            $table->enum('setting_type', ['text','textarea','json','boolean','image'])->default('text');
            $table->string('group', 100)->default('general');
            $table->string('label', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('market_reports');
        Schema::dropIfExists('blog_posts');
        Schema::dropIfExists('builder_communities');
        Schema::dropIfExists('school_guides');
        Schema::dropIfExists('neighborhood_guides');
    }
};
