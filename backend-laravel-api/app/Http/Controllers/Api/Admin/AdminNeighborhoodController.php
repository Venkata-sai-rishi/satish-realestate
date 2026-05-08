<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\NeighborhoodGuide;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class AdminNeighborhoodController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(NeighborhoodGuide::orderBy('sort_order')->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'            => 'required|string|max:200',
            'city'            => 'required|string|max:100',
            'tagline'         => 'nullable|string|max:500',
            'description'     => 'nullable|string',
            'median_home_price'=> 'nullable|integer',
            'avg_days_on_market'=> 'nullable|integer',
            'price_trend_pct' => 'nullable|numeric',
            'walkability_score'=> 'nullable|integer',
            'school_rating'   => 'nullable|string|max:10',
            'amenities'       => 'nullable|array',
            'highlights'      => 'nullable|array',
            'latitude'        => 'nullable|numeric',
            'longitude'       => 'nullable|numeric',
            'is_active'       => 'boolean',
            'is_featured'     => 'boolean',
            'sort_order'      => 'integer',
            'seo_title'       => 'nullable|string|max:255',
            'seo_description' => 'nullable|string',
        ]);
        $data['slug'] = Str::slug($data['name']);
        $n = NeighborhoodGuide::create($data);
        return response()->json($n, 201);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(NeighborhoodGuide::findOrFail($id));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $n = NeighborhoodGuide::findOrFail($id);
        if ($request->has('name') && $request->name !== $n->name) {
            $request->merge(['slug' => Str::slug($request->name)]);
        }
        $n->update($request->all());
        return response()->json($n);
    }

    public function destroy(int $id): JsonResponse
    {
        NeighborhoodGuide::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }

    public function uploadImage(Request $request, int $id): JsonResponse
    {
        $request->validate(['image' => 'required|image|max:5120']);
        $n    = NeighborhoodGuide::findOrFail($id);
        $path = $request->file('image')->store('neighborhoods', 'public');
        $n->update(['hero_image_path' => $path]);
        return response()->json(['path' => $path, 'url' => asset('storage/' . $path)]);
    }
}
