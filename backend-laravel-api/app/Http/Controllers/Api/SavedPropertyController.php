<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\SavedProperty;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class SavedPropertyController extends Controller
{
    private function getToken(Request $request): string
    {
        $token = $request->header('X-Session-Token') ?? $request->cookie('saved_session');
        if (!$token) {
            $token = Str::random(40);
        }
        return $token;
    }

    public function index(Request $request): JsonResponse
    {
        $token   = $this->getToken($request);
        $saved   = SavedProperty::where('session_token', $token)->latest()->get();
        return response()->json(['data' => $saved])->cookie('saved_session', $token, 43200);
    }

    public function store(Request $request): JsonResponse
    {
        $token = $this->getToken($request);
        $data  = $request->validate([
            'listingKey'   => 'required|string|max:100',
            'listingId'    => 'nullable|string|max:100',
            'address'      => 'nullable|string|max:500',
            'city'         => 'nullable|string|max:100',
            'price'        => 'nullable|integer',
            'bedrooms'     => 'nullable|integer',
            'bathrooms'    => 'nullable|numeric',
            'sqft'         => 'nullable|integer',
            'primaryImageUrl'=> 'nullable|url|max:1000',
        ]);

        $saved = SavedProperty::updateOrCreate(
            ['session_token' => $token, 'listing_key' => $data['listingKey']],
            [
                'listing_id'       => $data['listingId'] ?? null,
                'address'          => $data['address'] ?? null,
                'city'             => $data['city'] ?? null,
                'price'            => $data['price'] ?? null,
                'bedrooms'         => $data['bedrooms'] ?? null,
                'bathrooms'        => $data['bathrooms'] ?? null,
                'sqft'             => $data['sqft'] ?? null,
                'primary_image_url'=> $data['primaryImageUrl'] ?? null,
            ]
        );

        return response()->json(['success' => true, 'data' => $saved], 201)
            ->cookie('saved_session', $token, 43200);
    }

    public function destroy(Request $request, string $listingKey): JsonResponse
    {
        $token = $this->getToken($request);
        SavedProperty::where('session_token', $token)->where('listing_key', $listingKey)->delete();
        return response()->json(['success' => true]);
    }
}
