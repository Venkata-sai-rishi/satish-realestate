<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\BuilderCommunity;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class AdminBuilderController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(BuilderCommunity::orderBy('sort_order')->orderBy('community_name')->paginate(25));
    }
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'community_name' => 'required|string|max:200',
            'builder_name'   => 'required|string|max:200',
            'area'           => 'nullable|string|max:200',
            'city'           => 'required|string|max:100',
            'county'         => 'nullable|string|max:100',
            'state'          => 'nullable|string|max:50',
            'zip'            => 'nullable|string|max:20',
            'status'         => 'required|in:selling,coming_soon,limited,sold_out',
            'price_from'     => 'nullable|integer',
            'price_to'       => 'nullable|integer',
            'beds_min'       => 'nullable|integer',
            'beds_max'       => 'nullable|integer',
            'sqft_min'       => 'nullable|integer',
            'sqft_max'       => 'nullable|integer',
            'total_homes'    => 'nullable|integer',
            'homes_available'=> 'nullable|integer',
            'description'    => 'nullable|string',
            'features'       => 'nullable|array',
            'website_url'    => 'nullable|url|max:500',
            'latitude'       => 'nullable|numeric',
            'longitude'      => 'nullable|numeric',
            'is_active'      => 'boolean',
            'is_featured'    => 'boolean',
            'sort_order'     => 'integer',
            'seo_title'      => 'nullable|string|max:255',
            'seo_description'=> 'nullable|string',
        ]);
        $data['slug'] = Str::slug($data['community_name'] . '-' . $data['city']);
        return response()->json(BuilderCommunity::create($data), 201);
    }
    public function show(int $id): JsonResponse { return response()->json(BuilderCommunity::findOrFail($id)); }
    public function update(Request $request, int $id): JsonResponse
    {
        $c = BuilderCommunity::findOrFail($id);
        $c->update($request->all());
        return response()->json($c);
    }
    public function destroy(int $id): JsonResponse
    {
        BuilderCommunity::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }
    public function uploadImage(Request $request, int $id): JsonResponse
    {
        $request->validate(['image' => 'required|image|max:5120']);
        $c    = BuilderCommunity::findOrFail($id);
        $path = $request->file('image')->store('communities', 'public');
        $c->update(['hero_image_path' => $path]);
        return response()->json(['path' => $path, 'url' => asset('storage/' . $path)]);
    }
}
