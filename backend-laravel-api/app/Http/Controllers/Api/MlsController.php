<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\BridgeMLSService;
use App\Models\FeaturedProperty;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class MlsController extends Controller
{
    public function __construct(protected BridgeMLSService $mls) {}

    // GET /api/mls/listings
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'city'         => 'nullable|string|max:200',
            'zip'          => 'nullable|string|max:20',
            'minPrice'     => 'nullable|integer|min:0',
            'maxPrice'     => 'nullable|integer|min:0',
            'beds'         => 'nullable|integer|min:0|max:10',
            'baths'        => 'nullable|integer|min:0|max:10',
            'propertyType' => 'nullable|string|max:100',
            'listingMode'  => 'nullable|in:all,sale,rent',
            'keyword'      => 'nullable|string|max:200',
            'sortBy'       => 'nullable|in:newest,priceAsc,priceDesc,sqft',
            'page'         => 'nullable|integer|min:1',
            'perPage'      => 'nullable|integer|min:1|max:50',
        ]);

        $filters = $request->only([
            'city', 'zip', 'minPrice', 'maxPrice', 'beds', 'baths',
            'propertyType', 'listingMode', 'keyword', 'sortBy',
        ]);

        $page    = (int) $request->get('page', 1);
        $perPage = (int) $request->get('perPage', 20);

        $raw    = $this->mls->searchListings($filters, $page, $perPage);
        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }
        $items  = BridgeMLSService::normalizeCollection($raw['value'] ?? []);
        $total  = $raw['@odata.count'] ?? count($items);

        return response()->json([
            'data'        => $items,
            'total'       => $total,
            'page'        => $page,
            'perPage'     => $perPage,
            'totalPages'  => (int) ceil($total / $perPage),
            'compliance'  => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/listings/{listingId}
    public function show(string $listingId): JsonResponse
    {
        $raw   = $this->mls->getListing($listingId);
        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }
        $items = $raw['value'] ?? [];

        if (empty($items)) {
            return response()->json(['message' => 'Listing not found.'], 404);
        }

        $listing = BridgeMLSService::normalizeListing($items[0]);

        return response()->json([
            'data'       => $listing,
            'compliance' => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/sold
    public function sold(Request $request): JsonResponse
    {
        $request->validate([
            'city'     => 'nullable|string|max:200',
            'zip'      => 'nullable|string|max:20',
            'minPrice' => 'nullable|integer|min:0',
            'maxPrice' => 'nullable|integer|min:0',
            'beds'     => 'nullable|integer|min:0|max:10',
            'propertyType' => 'nullable|string|max:100',
            'days'     => 'nullable|integer|in:30,60,90,180',
            'page'     => 'nullable|integer|min:1',
            'perPage'  => 'nullable|integer|min:1|max:50',
        ]);

        $filters = $request->only(['city','zip','minPrice','maxPrice','beds','propertyType','days']);
        $page    = (int) $request->get('page', 1);
        $perPage = (int) $request->get('perPage', 20);

        $raw   = $this->mls->getSoldListings($filters, $page, $perPage);
        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }
        $items = BridgeMLSService::normalizeCollection($raw['value'] ?? []);
        $total = $raw['@odata.count'] ?? count($items);

        return response()->json([
            'data'       => $items,
            'total'      => $total,
            'page'       => $page,
            'perPage'    => $perPage,
            'totalPages' => (int) ceil($total / $perPage),
            'compliance' => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/openhouses
    public function openHouses(Request $request): JsonResponse
    {
        $request->validate([
            'city'    => 'nullable|string|max:200',
            'page'    => 'nullable|integer|min:1',
            'perPage' => 'nullable|integer|min:1|max:50',
        ]);

        $filters = $request->only(['city']);
        $page    = (int) $request->get('page', 1);
        $perPage = (int) $request->get('perPage', 20);

        $raw   = $this->mls->getOpenHouses($filters, $page, $perPage);
        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }
        $total = $raw['@odata.count'] ?? 0;

        // Open house data needs property details joined
        $items = array_map(function ($oh) {
            return [
                'openHouseKey'  => $oh['OpenHouseKey'] ?? null,
                'openHouseDate' => $oh['OpenHouseDate'] ?? null,
                'startTime'     => $oh['OpenHouseStartTime'] ?? null,
                'endTime'       => $oh['OpenHouseEndTime'] ?? null,
                'remarks'       => $oh['OpenHouseRemarks'] ?? null,
                'type'          => $oh['OpenHouseType'] ?? 'Public',
                'listing'       => isset($oh['Property'])
                    ? BridgeMLSService::normalizeListing($oh['Property'])
                    : null,
                // Fallback if no expand
                'listingKey'    => $oh['ListingKey'] ?? null,
                'address'       => $oh['UnparsedAddress'] ?? null,
                'city'          => $oh['City'] ?? null,
                'listPrice'     => $oh['ListPrice'] ?? null,
                'beds'          => $oh['BedroomsTotal'] ?? null,
                'baths'         => $oh['BathroomsTotalInteger'] ?? null,
                'primaryImage'  => isset($oh['Media'][0]) ? ($oh['Media'][0]['MediaURL'] ?? null) : null,
            ];
        }, $raw['value'] ?? []);

        return response()->json([
            'data'       => $items,
            'total'      => $total,
            'page'       => $page,
            'perPage'    => $perPage,
            'totalPages' => (int) ceil($total / $perPage),
            'compliance' => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/newconstruction
    public function newConstruction(Request $request): JsonResponse
    {
        $request->validate([
            'city'     => 'nullable|string|max:200',
            'minPrice' => 'nullable|integer|min:0',
            'maxPrice' => 'nullable|integer|min:0',
            'beds'     => 'nullable|integer|min:0|max:10',
            'page'     => 'nullable|integer|min:1',
            'perPage'  => 'nullable|integer|min:1|max:50',
        ]);

        $filters = $request->only(['city','minPrice','maxPrice','beds']);
        $page    = (int) $request->get('page', 1);
        $perPage = (int) $request->get('perPage', 20);

        $raw   = $this->mls->getNewConstruction($filters, $page, $perPage);
        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }
        $items = BridgeMLSService::normalizeCollection($raw['value'] ?? []);
        $total = $raw['@odata.count'] ?? count($items);

        return response()->json([
            'data'       => $items,
            'total'      => $total,
            'page'       => $page,
            'perPage'    => $perPage,
            'totalPages' => (int) ceil($total / $perPage),
            'compliance' => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/map-search
    public function mapSearch(Request $request): JsonResponse
    {
        $request->validate([
            'swLat'    => 'required|numeric',
            'swLng'    => 'required|numeric',
            'neLat'    => 'required|numeric',
            'neLng'    => 'required|numeric',
            'minPrice' => 'nullable|integer|min:0',
            'maxPrice' => 'nullable|integer|min:0',
            'beds'     => 'nullable|integer|min:0|max:10',
            'baths'    => 'nullable|integer|min:0|max:10',
            'propertyType' => 'nullable|string|max:100',
        ]);

        $bounds  = $request->only(['swLat','swLng','neLat','neLng']);
        $filters = $request->only(['minPrice','maxPrice','beds','baths','propertyType']);

        $raw   = $this->mls->getMapListings($bounds, $filters);
        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }
        $items = BridgeMLSService::normalizeCollection($raw['value'] ?? []);

        return response()->json([
            'data'       => $items,
            'total'      => count($items),
            'compliance' => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/featured
    public function featured(): JsonResponse
    {
        $featuredKeys = FeaturedProperty::active()
            ->ordered()
            ->pluck('listing_key')
            ->toArray();

        if (empty($featuredKeys)) {
            // Fall back to recent active listings
            $raw   = $this->mls->searchListings(['city' => 'Cumming'], 1, 6);
        } else {
            $raw   = $this->mls->getFeaturedListings($featuredKeys);
        }

        if ($error = $this->bridgeErrorResponse($raw)) {
            return $error;
        }

        $items = BridgeMLSService::normalizeCollection($raw['value'] ?? []);

        return response()->json([
            'data'       => $items,
            'compliance' => $this->fmlsCompliance(),
        ]);
    }

    // GET /api/mls/stats
    public function stats(Request $request): JsonResponse
    {
        $city = $request->get('city', 'Cumming');
        $data = $this->mls->getMarketStats($city);

        $sold         = $data['sold'] ?? [];
        $prices       = array_filter(array_column($sold, 'ClosePrice'));
        $doms         = array_filter(array_column($sold, 'DaysOnMarket'), fn($v) => $v !== null);
        $listPrices   = array_filter(array_column($sold, 'ListPrice'));

        $median = function (array $arr): ?float {
            if (empty($arr)) return null;
            sort($arr);
            $mid = (int) floor(count($arr) / 2);
            return count($arr) % 2 === 0
                ? ($arr[$mid - 1] + $arr[$mid]) / 2
                : $arr[$mid];
        };

        $avg = fn($arr) => count($arr) ? array_sum($arr) / count($arr) : null;

        $spRatio = null;
        if (!empty($prices) && !empty($listPrices)) {
            $ratios  = array_map(
                fn($s, $l) => $l > 0 ? ($s / $l * 100) : null,
                $prices,
                $listPrices
            );
            $ratios  = array_filter($ratios);
            $spRatio = $avg($ratios);
        }

        return response()->json([
            'activeCount'    => $data['active_count'] ?? 0,
            'soldCount'      => count($sold),
            'medianPrice'    => $median(array_values($prices)),
            'avgDom'         => $avg(array_values($doms)),
            'spRatio'        => $spRatio ? round($spRatio, 1) : null,
            'city'           => $city,
        ]);
    }

    // â”€â”€â”€ FMLS IDX Compliance payload â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    private function fmlsCompliance(): array
    {
        return [
            'disclaimer'    => 'Listings on this website come from the FMLS IDX Compilation and may be held by brokerage firms other than the owner of this website. The listing brokerage is identified in any listing details. Information is deemed reliable but is not guaranteed.',
            'dmcaUrl'       => 'https://www.fmls.com/dmca-policy/',
            'copyright'     => '© ' . date('Y') . ' First Multiple Listing Service, Inc.',
            'dataProvider'  => 'Bridge Interactive · bridgedataoutput.com',
            'agentName'     => 'Satish Kurelly',
            'brokerageName' => 'Virtual Properties Realty',
            'agentEmail'    => 'satish.flex07@gmail.com',
            'agentPhone'    => '(408) 306-7687',
            'dataAccuracyContact' => 'satish.flex07@gmail.com',
            'technicalContact' => 'support@bridgeinteractive.com',
            'lastUpdated'   => now('America/New_York')->format('F j, Y g:i A T'),
            'idxLogoUrl'    => 'https://www.fmls.com/wp-content/uploads/2021/01/FMLS-IDX-Logo.png',
        ];
    }

    private function bridgeErrorResponse(array $raw): ?JsonResponse
    {
        if (empty($raw['error'])) {
            return null;
        }

        $status = (int) ($raw['status'] ?? 502);
        $httpCode = match ($status) {
            401 => 503,
            429 => 429,
            default => 502,
        };

        return response()->json([
            'message' => $raw['error'],
            'details' => $raw['details'] ?? null,
        ], $httpCode);
    }
}


