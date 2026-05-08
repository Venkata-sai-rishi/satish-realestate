<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\BuilderCommunity;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class BuilderCommunityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BuilderCommunity::active()
            ->orderBy('is_featured', 'desc')
            ->orderBy('sort_order')
            ->orderBy('community_name');

        if ($request->filled('city'))   $query->where('city', $request->city);
        if ($request->filled('status')) $query->where('status', $request->status);

        $items = $query->get()->map(fn($c) => [
            'id'             => $c->id,
            'slug'           => $c->slug,
            'communityName'  => $c->community_name,
            'builderName'    => $c->builder_name,
            'builderLogo'    => $c->builder_logo_path ? asset('storage/' . $c->builder_logo_path) : null,
            'area'           => $c->area,
            'city'           => $c->city,
            'county'         => $c->county,
            'status'         => $c->status,
            'priceFrom'      => $c->price_from,
            'priceTo'        => $c->price_to,
            'bedsMin'        => $c->beds_min,
            'bedsMax'        => $c->beds_max,
            'sqftMin'        => $c->sqft_min,
            'sqftMax'        => $c->sqft_max,
            'totalHomes'     => $c->total_homes,
            'homesAvailable' => $c->homes_available,
            'description'    => $c->description,
            'features'       => $c->features ?? [],
            'heroImage'      => $c->hero_image_path ? asset('storage/' . $c->hero_image_path) : null,
            'isFeatured'     => $c->is_featured,
        ]);

        return response()->json(['data' => $items]);
    }

    public function show(string $slug): JsonResponse
    {
        $c = BuilderCommunity::active()->where('slug', $slug)->firstOrFail();
        return response()->json(['data' => $c]);
    }
}
