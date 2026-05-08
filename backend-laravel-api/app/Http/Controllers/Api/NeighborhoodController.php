<?php
// app/Http/Controllers/Api/NeighborhoodController.php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\NeighborhoodGuide;
use Illuminate\Http\JsonResponse;

class NeighborhoodController extends Controller
{
    public function index(): JsonResponse
    {
        $items = NeighborhoodGuide::active()
            ->orderBy('is_featured', 'desc')
            ->orderBy('sort_order')
            ->get()
            ->map(fn($n) => $this->format($n));

        return response()->json(['data' => $items]);
    }

    public function show(string $slug): JsonResponse
    {
        $n = NeighborhoodGuide::active()->where('slug', $slug)->firstOrFail();
        return response()->json(['data' => $this->format($n)]);
    }

    private function format(NeighborhoodGuide $n): array
    {
        return [
            'id'              => $n->id,
            'slug'            => $n->slug,
            'name'            => $n->name,
            'city'            => $n->city,
            'tagline'         => $n->tagline,
            'description'     => $n->description,
            'heroImagePath'   => $n->hero_image_path ? asset('storage/' . $n->hero_image_path) : null,
            'galleryImages'   => array_map(fn($p) => asset('storage/' . $p), $n->gallery_images ?? []),
            'medianHomePrice' => $n->median_home_price,
            'avgDaysOnMarket' => $n->avg_days_on_market,
            'priceTrendPct'   => $n->price_trend_pct,
            'walkabilityScore'=> $n->walkability_score,
            'schoolRating'    => $n->school_rating,
            'amenities'       => $n->amenities ?? [],
            'highlights'      => $n->highlights ?? [],
            'latitude'        => $n->latitude,
            'longitude'       => $n->longitude,
            'isFeatured'      => $n->is_featured,
            'seoTitle'        => $n->seo_title,
            'seoDescription'  => $n->seo_description,
        ];
    }
}
