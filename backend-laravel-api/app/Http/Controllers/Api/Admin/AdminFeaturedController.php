<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\FeaturedProperty;
use App\Services\BridgeMLSService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class AdminFeaturedController extends Controller
{
    public function __construct(protected BridgeMLSService $mls) {}

    public function index(): JsonResponse
    {
        $featured = FeaturedProperty::orderBy('sort_order')->get();

        // Enrich with live MLS data
        $keys     = $featured->pluck('listing_key')->toArray();
        $mlsData  = [];
        if (!empty($keys)) {
            $raw = $this->mls->getFeaturedListings($keys);
            foreach ($raw['value'] ?? [] as $item) {
                $normalized = BridgeMLSService::normalizeListing($item);
                $mlsData[$normalized['listingKey']] = $normalized;
            }
        }

        $items = $featured->map(fn($f) => [
            'id'           => $f->id,
            'listingKey'   => $f->listing_key,
            'listingId'    => $f->listing_id,
            'featureLabel' => $f->feature_label,
            'sortOrder'    => $f->sort_order,
            'isActive'     => $f->is_active,
            'featuredUntil'=> $f->featured_until?->format('Y-m-d'),
            'mlsData'      => $mlsData[$f->listing_key] ?? null,
        ]);

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'listing_key'   => 'required|string|max:100',
            'listing_id'    => 'nullable|string|max:100',
            'feature_label' => 'nullable|string|max:100',
            'sort_order'    => 'nullable|integer',
            'is_active'     => 'nullable|boolean',
            'featured_until'=> 'nullable|date',
        ]);

        $featured = FeaturedProperty::updateOrCreate(
            ['listing_key' => $data['listing_key']],
            $data
        );

        Cache::forget('mls_featured_' . md5(implode(',', FeaturedProperty::pluck('listing_key')->toArray())));

        return response()->json(['success' => true, 'data' => $featured], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $featured = FeaturedProperty::findOrFail($id);
        $featured->update($request->only(['feature_label','sort_order','is_active','featured_until']));
        return response()->json($featured);
    }

    public function destroy(int $id): JsonResponse
    {
        FeaturedProperty::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }

    public function reorder(Request $request): JsonResponse
    {
        $request->validate(['order' => 'required|array', 'order.*.id' => 'required|integer', 'order.*.sort_order' => 'required|integer']);
        foreach ($request->order as $item) {
            FeaturedProperty::where('id', $item['id'])->update(['sort_order' => $item['sort_order']]);
        }
        return response()->json(['success' => true]);
    }
}
