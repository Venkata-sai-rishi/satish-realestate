-- ============================================================
-- Satish Kurelly Real Estate — MySQL Database Schema
-- Run via Laravel migrations OR directly in cPanel phpMyAdmin
-- ============================================================

SET NAMES utf8mb4;
SET foreign_key_checks = 0;

-- ──────────────────────────────────────────
-- ADMINS
-- ──────────────────────────────────────────
CREATE TABLE `admins` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `role` enum('super_admin','admin') NOT NULL DEFAULT 'admin',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `last_login_at` timestamp NULL,
  `remember_token` varchar(100) NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- CONTACT LEADS
-- ──────────────────────────────────────────
CREATE TABLE `contact_leads` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `lead_type` enum('general','schedule_showing','ask_question','mortgage_consultation') NOT NULL DEFAULT 'general',
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(30) NULL,
  `message` text NULL,
  `property_address` varchar(500) NULL,
  `listing_id` varchar(100) NULL,
  `preferred_contact` enum('email','phone','text') DEFAULT 'email',
  `preferred_time` varchar(100) NULL,
  `status` enum('new','contacted','follow_up','closed','spam') NOT NULL DEFAULT 'new',
  `notes` text NULL,
  `source` varchar(100) DEFAULT 'website',
  `ip_address` varchar(45) NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_created` (`created_at`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- VALUATION REQUESTS
-- ──────────────────────────────────────────
CREATE TABLE `valuation_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(30) NULL,
  `property_address` varchar(500) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(50) NOT NULL DEFAULT 'GA',
  `zip` varchar(20) NOT NULL,
  `bedrooms` tinyint unsigned NULL,
  `bathrooms` decimal(3,1) NULL,
  `sqft` int unsigned NULL,
  `year_built` smallint unsigned NULL,
  `property_type` varchar(100) NULL,
  `condition_rating` tinyint unsigned NULL COMMENT '1-5 scale',
  `has_pool` tinyint(1) DEFAULT 0,
  `has_garage` tinyint(1) DEFAULT 0,
  `recent_updates` text NULL,
  `timeline` enum('asap','1_3_months','3_6_months','6_plus','just_curious') DEFAULT 'just_curious',
  `estimated_value_min` int unsigned NULL,
  `estimated_value_max` int unsigned NULL,
  `status` enum('new','in_progress','completed','follow_up') DEFAULT 'new',
  `admin_notes` text NULL,
  `ip_address` varchar(45) NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- APPOINTMENT BOOKINGS
-- ──────────────────────────────────────────
CREATE TABLE `appointment_bookings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(30) NULL,
  `appointment_type` enum('buyer_consultation','seller_consultation','showing','phone_call','virtual_meeting') NOT NULL,
  `preferred_date` date NOT NULL,
  `preferred_time` varchar(50) NOT NULL,
  `alternate_date` date NULL,
  `property_address` varchar(500) NULL,
  `listing_id` varchar(100) NULL,
  `notes` text NULL,
  `status` enum('pending','confirmed','cancelled','completed','no_show') DEFAULT 'pending',
  `admin_notes` text NULL,
  `confirmed_date` date NULL,
  `confirmed_time` varchar(50) NULL,
  `ip_address` varchar(45) NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_preferred_date` (`preferred_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- SAVED PROPERTIES (Guest wishlist via email)
-- ──────────────────────────────────────────
CREATE TABLE `saved_properties` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `session_token` varchar(100) NOT NULL,
  `email` varchar(255) NULL,
  `listing_key` varchar(100) NOT NULL,
  `listing_id` varchar(100) NULL,
  `address` varchar(500) NULL,
  `city` varchar(100) NULL,
  `price` int unsigned NULL,
  `bedrooms` tinyint unsigned NULL,
  `bathrooms` decimal(3,1) NULL,
  `sqft` int unsigned NULL,
  `primary_image_url` text NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_session` (`session_token`),
  KEY `idx_email` (`email`),
  UNIQUE KEY `uq_session_listing` (`session_token`, `listing_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- FEATURED PROPERTIES (Admin-curated)
-- ──────────────────────────────────────────
CREATE TABLE `featured_properties` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `listing_key` varchar(100) NOT NULL,
  `listing_id` varchar(100) NULL,
  `feature_label` varchar(100) NULL COMMENT 'e.g. Staff Pick, New Price, Hot Deal',
  `sort_order` int unsigned DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `featured_until` date NULL,
  `admin_id` bigint unsigned NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_listing_key` (`listing_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- TESTIMONIALS
-- ──────────────────────────────────────────
CREATE TABLE `testimonials` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_name` varchar(200) NOT NULL,
  `client_location` varchar(200) NULL,
  `transaction_type` enum('buyer','seller','both','renter') DEFAULT 'buyer',
  `rating` tinyint unsigned NOT NULL DEFAULT 5,
  `review_text` text NOT NULL,
  `property_sold` varchar(500) NULL,
  `sale_price` int unsigned NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `is_featured` tinyint(1) DEFAULT 0,
  `sort_order` int unsigned DEFAULT 0,
  `review_date` date NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_active_featured` (`is_active`, `is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- NEIGHBORHOOD GUIDES
-- ──────────────────────────────────────────
CREATE TABLE `neighborhood_guides` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(200) NOT NULL UNIQUE,
  `name` varchar(200) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(50) DEFAULT 'GA',
  `zip_codes` json NULL,
  `tagline` varchar(500) NULL,
  `description` longtext NULL,
  `hero_image_path` varchar(500) NULL,
  `gallery_images` json NULL,
  `median_home_price` int unsigned NULL,
  `avg_days_on_market` tinyint unsigned NULL,
  `price_trend_pct` decimal(5,2) NULL,
  `walkability_score` tinyint unsigned NULL,
  `school_rating` varchar(10) NULL,
  `amenities` json NULL,
  `highlights` json NULL,
  `latitude` decimal(10,7) NULL,
  `longitude` decimal(10,7) NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `is_featured` tinyint(1) DEFAULT 0,
  `sort_order` int unsigned DEFAULT 0,
  `seo_title` varchar(255) NULL,
  `seo_description` text NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- SCHOOL GUIDES
-- ──────────────────────────────────────────
CREATE TABLE `school_guides` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(200) NOT NULL,
  `school_type` enum('elementary','middle','high','private','charter') NOT NULL,
  `district` varchar(200) NULL,
  `county` varchar(100) NULL,
  `city` varchar(100) NULL,
  `address` varchar(500) NULL,
  `zip` varchar(20) NULL,
  `grades` varchar(50) NULL COMMENT 'e.g. K-5, 6-8, 9-12',
  `rating` varchar(10) NULL,
  `greatschools_rating` tinyint unsigned NULL,
  `student_count` int unsigned NULL,
  `teacher_student_ratio` varchar(20) NULL,
  `description` text NULL,
  `notable_programs` json NULL,
  `website_url` varchar(500) NULL,
  `phone` varchar(30) NULL,
  `latitude` decimal(10,7) NULL,
  `longitude` decimal(10,7) NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int unsigned DEFAULT 0,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_type_county` (`school_type`, `county`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- BUILDER COMMUNITIES
-- ──────────────────────────────────────────
CREATE TABLE `builder_communities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(200) NOT NULL UNIQUE,
  `community_name` varchar(200) NOT NULL,
  `builder_name` varchar(200) NOT NULL,
  `builder_logo_path` varchar(500) NULL,
  `area` varchar(200) NULL,
  `city` varchar(100) NOT NULL,
  `county` varchar(100) DEFAULT 'Forsyth',
  `state` varchar(50) DEFAULT 'GA',
  `zip` varchar(20) NULL,
  `status` enum('selling','coming_soon','limited','sold_out') DEFAULT 'selling',
  `price_from` int unsigned NULL,
  `price_to` int unsigned NULL,
  `beds_min` tinyint unsigned NULL,
  `beds_max` tinyint unsigned NULL,
  `baths_min` decimal(3,1) NULL,
  `sqft_min` int unsigned NULL,
  `sqft_max` int unsigned NULL,
  `total_homes` int unsigned NULL,
  `homes_available` int unsigned NULL,
  `description` text NULL,
  `features` json NULL,
  `hero_image_path` varchar(500) NULL,
  `gallery_images` json NULL,
  `latitude` decimal(10,7) NULL,
  `longitude` decimal(10,7) NULL,
  `website_url` varchar(500) NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `is_featured` tinyint(1) DEFAULT 0,
  `sort_order` int unsigned DEFAULT 0,
  `seo_title` varchar(255) NULL,
  `seo_description` text NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- BLOG POSTS
-- ──────────────────────────────────────────
CREATE TABLE `blog_posts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `admin_id` bigint unsigned NULL,
  `slug` varchar(300) NOT NULL UNIQUE,
  `title` varchar(500) NOT NULL,
  `excerpt` text NULL,
  `body` longtext NULL,
  `featured_image_path` varchar(500) NULL,
  `category` varchar(100) NULL,
  `tags` json NULL,
  `is_published` tinyint(1) DEFAULT 0,
  `published_at` timestamp NULL,
  `read_time_minutes` tinyint unsigned NULL,
  `view_count` int unsigned DEFAULT 0,
  `seo_title` varchar(255) NULL,
  `seo_description` text NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_published` (`is_published`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- MARKET REPORTS
-- ──────────────────────────────────────────
CREATE TABLE `market_reports` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `admin_id` bigint unsigned NULL,
  `report_month` tinyint unsigned NOT NULL,
  `report_year` smallint unsigned NOT NULL,
  `area` varchar(200) NOT NULL DEFAULT 'Metro Atlanta',
  `median_list_price` int unsigned NULL,
  `median_sold_price` int unsigned NULL,
  `avg_days_on_market` tinyint unsigned NULL,
  `homes_sold` int unsigned NULL,
  `homes_active` int unsigned NULL,
  `new_listings` int unsigned NULL,
  `price_reduced` int unsigned NULL,
  `list_to_sale_ratio` decimal(5,2) NULL,
  `month_supply` decimal(4,2) NULL,
  `yoy_price_change` decimal(5,2) NULL,
  `summary` text NULL,
  `chart_data` json NULL,
  `is_published` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_month_year_area` (`report_month`, `report_year`, `area`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────────
-- SITE SETTINGS (key-value store)
-- ──────────────────────────────────────────
CREATE TABLE `site_settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(200) NOT NULL UNIQUE,
  `setting_value` longtext NULL,
  `setting_type` enum('text','textarea','json','boolean','image') DEFAULT 'text',
  `group` varchar(100) DEFAULT 'general',
  `label` varchar(255) NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default site settings
INSERT INTO `site_settings` (`setting_key`, `setting_value`, `setting_type`, `group`, `label`) VALUES
('agent_name', 'Satish Kurelly', 'text', 'agent', 'Agent Name'),
('agent_email', 'satish.flex07@gmail.com', 'text', 'agent', 'Agent Email'),
('agent_phone', '', 'text', 'agent', 'Agent Phone'),
('agent_license', 'GA Licensed Realtor', 'text', 'agent', 'License Info'),
('brokerage_name', 'Virtual Properties Realty', 'text', 'agent', 'Brokerage Name'),
('site_title', 'Satish Kurelly | Georgia Real Estate', 'text', 'seo', 'Site Title'),
('site_description', 'Expert real estate across Metro Atlanta, Cumming, Alpharetta, Roswell & beyond — powered by live FMLS data.', 'textarea', 'seo', 'Site Description'),
('hero_headline', 'Your Guide to Georgia Living', 'text', 'homepage', 'Hero Headline'),
('hero_subheadline', 'Expert real estate across Metro Atlanta, Cumming, Alpharetta, Roswell & beyond — powered by live FMLS data and 14 years of local expertise.', 'textarea', 'homepage', 'Hero Subheadline'),
('years_experience', '14+', 'text', 'homepage', 'Years Experience'),
('google_analytics_id', 'G-XXXXXXXXXX', 'text', 'integrations', 'Google Analytics ID');

SET foreign_key_checks = 1;
