<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FeaturedProperty;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SeoController extends Controller
{
    /**
     * GET /api/seo/sitemap.xml — listing URLs from featured keys + core pages.
     */
    public function sitemap(): Response
    {
        $frontend = rtrim((string) env('FRONTEND_URL', 'https://kurelly.com'), '/');

        $body = Cache::remember('seo_sitemap_xml_v1', 3600, function () use ($frontend) {
            $urls = [
                '',
                '/search',
                '/map',
                '/saved',
                '/contact',
                '/about',
                '/valuation',
                '/mortgage-calculator',
                '/sold',
                '/open-houses',
                '/new-construction',
                '/neighborhoods',
                '/schools',
                '/market-stats',
                '/buyer-guide',
                '/seller-guide',
                '/blog',
            ];

            $lines = ['<?xml version="1.0" encoding="UTF-8"?>'];
            $lines[] = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

            $now = gmdate('Y-m-d');

            foreach ($urls as $path) {
                $loc = htmlspecialchars($frontend . $path, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $lines[] = "  <url><loc>{$loc}</loc><lastmod>{$now}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>";
            }

            $keys = FeaturedProperty::active()
                ->ordered()
                ->pluck('listing_key');

            foreach ($keys as $key) {
                $key = (string) $key;
                if ($key === '') {
                    continue;
                }
                $loc = htmlspecialchars($frontend . '/listings/' . rawurlencode($key), ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $lines[] = "  <url><loc>{$loc}</loc><lastmod>{$now}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>";
            }

            $lines[] = '</urlset>';

            return implode("\n", $lines);
        });

        return response($body, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
