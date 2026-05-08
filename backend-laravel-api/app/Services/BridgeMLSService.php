<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * BridgeMLSService
 *
 * Secure proxy service for Bridge Data Output API (FMLS dataset).
 * The Bridge API token is ONLY used here — never in frontend code.
 *
 * All responses are normalized into a consistent shape before
 * being returned to controllers.
 */
class BridgeMLSService
{
    protected Client $client;
    protected string $baseUrl;
    protected string $basePath;
    protected string $token;
    protected string $dataset;

    public function __construct()
    {
        $this->token   = (string) config('services.bridge.token');
        $this->baseUrl = rtrim((string) config('services.bridge.base_url'), '/') . '/';
        $this->basePath = trim((string) parse_url($this->baseUrl, PHP_URL_PATH), '/');
        $this->dataset = config('services.bridge.dataset', 'fmls');

        if (empty($this->token)) {
            // Fail closed: we never want the frontend to carry credentials.
            // Operators must set BRIDGE_SERVER_TOKEN (preferred) or BRIDGE_API_TOKEN.
            throw new \RuntimeException('Bridge MLS token is not configured.');
        }

        $this->client = new Client([
            'base_uri' => $this->baseUrl,
            'timeout'  => 15,
            'headers'  => [
                'Authorization' => 'Bearer ' . $this->token,
                'Accept'        => 'application/json',
            ],
        ]);
    }

    // ─────────────────────────────────────────────────────────────
    // PUBLIC API METHODS
    // ─────────────────────────────────────────────────────────────

    /**
     * Search active listings with filters.
     */
    public function searchListings(array $filters = [], int $page = 1, int $perPage = 20): array
    {
        $cacheKey = 'mls_listings_' . md5(serialize($filters) . $page . $perPage);

        return Cache::remember($cacheKey, 300, function () use ($filters, $page, $perPage) {
            $params = $this->buildListingParams($filters, $page, $perPage);
            $params['$filter'] = $this->buildActiveFilter($filters);

            return $this->fetch('/Property', $params);
        });
    }

    /**
     * Get a single listing by ListingKey or ListingId.
     */
    public function getListing(string $listingId): array
    {
        $cacheKey = 'mls_detail_' . $listingId;

        return Cache::remember($cacheKey, 600, function () use ($listingId) {
            // Try ListingKey first, then ListingId
            $safeListingId = $this->escapeODataString($listingId);
            $params = (new ODataQueryBuilder())
                ->select(explode(',', $this->standardFields()))
                ->expand(['ListAgent', 'ListOffice'])
                ->filter("ListingKey eq '{$safeListingId}'")
                ->top(1)
                ->toArray();

            $result = $this->fetch('/Property', $params);

            if (empty($result['value'])) {
                $params['$filter'] = "ListingId eq '{$safeListingId}'";
                $result = $this->fetch('/Property', $params);
            }

            return $result;
        });
    }

    /**
     * Get recently sold listings.
     */
    public function getSoldListings(array $filters = [], int $page = 1, int $perPage = 20): array
    {
        $cacheKey = 'mls_sold_' . md5(serialize($filters) . $page . $perPage);

        return Cache::remember($cacheKey, 1800, function () use ($filters, $page, $perPage) {
            $params = $this->buildListingParams($filters, $page, $perPage);
            $params['$select'] = $this->soldFields();
            $params['$expand'] = 'ListOffice';

            $cityFilter = $this->buildCityFilter($filters);
            $daysFilter = $this->buildDaysFilter($filters, 'CloseDate');
            $baseFilter = "StandardStatus eq 'Closed'";

            $parts = [$baseFilter];
            if ($cityFilter) $parts[] = $cityFilter;
            if ($daysFilter) $parts[] = $daysFilter;
            if (!empty($filters['minPrice'])) $parts[] = "ClosePrice ge {$filters['minPrice']}";
            if (!empty($filters['maxPrice'])) $parts[] = "ClosePrice le {$filters['maxPrice']}";
            if (!empty($filters['beds']))      $parts[] = "BedroomsTotal ge {$filters['beds']}";
            if (!empty($filters['propertyType'])) {
                $parts[] = "PropertyType eq '{$filters['propertyType']}'";
            }

            $params['$filter']  = implode(' and ', $parts);
            $params['$orderby'] = 'CloseDate desc';

            return $this->fetch('/Property', $params);
        });
    }

    /**
     * Get open house listings.
     */
    public function getOpenHouses(array $filters = [], int $page = 1, int $perPage = 20): array
    {
        $cacheKey = 'mls_openhouses_' . md5(serialize($filters) . $page . $perPage);

        return Cache::remember($cacheKey, 600, function () use ($filters, $page, $perPage) {
            $today    = now()->format('Y-m-d') . 'T00:00:00';
            $in7days  = now()->addDays(7)->format('Y-m-d') . 'T23:59:59';

            $params = [
                '$top'    => $perPage,
                '$skip'   => ($page - 1) * $perPage,
                '$filter' => "OpenHouseDate ge {$today} and OpenHouseDate le {$in7days}",
                '$orderby'=> 'OpenHouseDate asc',
                '$count'  => 'true',
                '$expand' => 'Property($expand=ListAgent,ListOffice)',
            ];

            if (!empty($filters['city'])) {
                $params['$filter'] .= ' and ' . $this->buildCityFilter($filters);
            }

            return $this->fetch('/OpenHouse', $params);
        });
    }

    /**
     * Get new construction listings (active, new builds).
     */
    public function getNewConstruction(array $filters = [], int $page = 1, int $perPage = 20): array
    {
        $cacheKey = 'mls_newconstruction_' . md5(serialize($filters) . $page . $perPage);

        return Cache::remember($cacheKey, 600, function () use ($filters, $page, $perPage) {
            $currentYear = now()->year;

            $parts = [
                "StandardStatus eq 'Active'",
                "YearBuilt ge {$currentYear}",
            ];

            $cityFilter = $this->buildCityFilter($filters);
            if ($cityFilter) $parts[] = $cityFilter;
            if (!empty($filters['minPrice'])) $parts[] = "ListPrice ge {$filters['minPrice']}";
            if (!empty($filters['maxPrice'])) $parts[] = "ListPrice le {$filters['maxPrice']}";
            if (!empty($filters['beds']))      $parts[] = "BedroomsTotal ge {$filters['beds']}";

            $params = [
                '$top'     => $perPage,
                '$skip'    => ($page - 1) * $perPage,
                '$filter'  => implode(' and ', $parts),
                '$orderby' => 'ListingContractDate desc',
                '$count'   => 'true',
            ];

            return $this->fetch('/Property', $params);
        });
    }

    /**
     * Map search using bounding box coordinates.
     */
    public function getMapListings(array $bounds, array $filters = []): array
    {
        $cacheKey = 'mls_map_' . md5(serialize($bounds) . serialize($filters));

        return Cache::remember($cacheKey, 300, function () use ($bounds, $filters) {
            $parts = ["(StandardStatus eq 'Active' or StandardStatus eq 'Active Under Contract' or StandardStatus eq 'Pending' or StandardStatus eq 'Hold')"];

            if (!empty($bounds['swLat']) && !empty($bounds['neLat'])) {
                $parts[] = "Latitude ge {$bounds['swLat']}";
                $parts[] = "Latitude le {$bounds['neLat']}";
                $parts[] = "Longitude ge {$bounds['swLng']}";
                $parts[] = "Longitude le {$bounds['neLng']}";
            }

            if (!empty($filters['minPrice'])) $parts[] = "ListPrice ge {$filters['minPrice']}";
            if (!empty($filters['maxPrice'])) $parts[] = "ListPrice le {$filters['maxPrice']}";
            if (!empty($filters['beds']))      $parts[] = "BedroomsTotal ge {$filters['beds']}";
            if (!empty($filters['baths']))     $parts[] = "BathroomsTotalInteger ge {$filters['baths']}";
            if (!empty($filters['propertyType'])) {
                $parts[] = "PropertyType eq '{$filters['propertyType']}'";
            }

            $params = [
                '$top'    => 200,
                '$filter' => implode(' and ', $parts),
                '$select' => 'ListingKey,ListingId,ListPrice,UnparsedAddress,City,Latitude,Longitude,BedroomsTotal,BathroomsTotalInteger,PropertyType,StandardStatus',
            ];

            return $this->fetch('/Property', $params);
        });
    }

    /**
     * Get featured listings by admin-selected ListingKeys.
     */
    public function getFeaturedListings(array $listingKeys): array
    {
        if (empty($listingKeys)) {
            return ['value' => [], '@odata.count' => 0];
        }

        $cacheKey = 'mls_featured_' . md5(implode(',', $listingKeys));

        return Cache::remember($cacheKey, 900, function () use ($listingKeys) {
            $quoted = array_map(fn($k) => "ListingKey eq '{$k}'", $listingKeys);
            $filter = implode(' or ', $quoted);

            $params = [
                '$filter'  => $filter,
            ];

            return $this->fetch('/Property', $params);
        });
    }

    /**
     * Get market statistics for a city/area.
     */
    public function getMarketStats(string $city = 'Cumming'): array
    {
        $cacheKey = 'mls_stats_' . md5($city);

        return Cache::remember($cacheKey, 1800, function () use ($city) {
            $cityEncoded = urlencode($city);
            $thirtyDaysAgo = now()->subDays(30)->format('Y-m-d') . 'T00:00:00';

            // Active listings count
            $activeParams = [
                '$filter'  => "StandardStatus eq 'Active' and City eq '{$city}'",
                '$count'   => 'true',
                '$top'     => 0,
            ];
            $active = $this->fetch('/Property', $activeParams);

            // Sold last 30 days
            $soldParams = [
                '$filter'  => "StandardStatus eq 'Closed' and City eq '{$city}' and CloseDate ge {$thirtyDaysAgo}",
                '$select'  => 'ClosePrice,DaysOnMarket,ListPrice',
                '$top'     => 200,
            ];
            $sold = $this->fetch('/Property', $soldParams);

            return [
                'active_count' => $active['@odata.count'] ?? 0,
                'sold'         => $sold['value'] ?? [],
            ];
        });
    }

    // ─────────────────────────────────────────────────────────────
    // PRIVATE HELPERS
    // ─────────────────────────────────────────────────────────────

    private function buildActiveFilter(array $filters): string
    {
        $parts = ["(StandardStatus eq 'Active' or StandardStatus eq 'Active Under Contract' or StandardStatus eq 'Pending' or StandardStatus eq 'Hold')"];
        $listingMode = $filters['listingMode'] ?? 'sale';

        if ($listingMode === 'sale') {
            $parts[] = "not contains(tolower(PropertyType),'lease')";
            $parts[] = "not contains(tolower(PropertyType),'rent')";
            $parts[] = "not contains(tolower(PropertySubType),'lease')";
            $parts[] = "not contains(tolower(PropertySubType),'rent')";
        } elseif ($listingMode === 'rent') {
            $parts[] = "("
                . "tolower(PropertyType) eq 'residential lease'"
                . " or tolower(PropertyType) eq 'residential income'"
                . " or contains(tolower(PropertyType),'lease')"
                . " or contains(tolower(PropertyType),'rent')"
                . " or contains(tolower(PropertySubType),'lease')"
                . " or contains(tolower(PropertySubType),'rent')"
                . ")";
        }

        // Property type / subtype
        if (!empty($filters['propertyType'])) {
            $propertyType = $this->escapeODataString((string) $filters['propertyType']);
            $parts[] = "PropertyType eq '{$propertyType}'";
        }

        // City OR Zip search
        $cityFilter = $this->buildCityFilter($filters);
        if ($cityFilter) $parts[] = $cityFilter;

        // Price range
        if (!empty($filters['minPrice'])) {
            $parts[] = "ListPrice ge {$filters['minPrice']}";
        }
        if (!empty($filters['maxPrice'])) {
            $parts[] = "ListPrice le {$filters['maxPrice']}";
        }

        // Beds / baths
        if (!empty($filters['beds'])) {
            $parts[] = "BedroomsTotal ge {$filters['beds']}";
        }
        if (!empty($filters['baths'])) {
            $parts[] = "BathroomsTotalInteger ge {$filters['baths']}";
        }

        // Keyword (address/subdivision)
        if (!empty($filters['keyword'])) {
            $kw = strtolower($this->escapeODataString((string) $filters['keyword']));
            $parts[] = "(contains(tolower(UnparsedAddress),'{$kw}') or contains(tolower(SubdivisionName),'{$kw}'))";
        }

        return implode(' and ', $parts);
    }

    private function buildCityFilter(array $filters): string
    {
        if (!empty($filters['zip'])) {
            $zip = $this->escapeODataString((string) $filters['zip']);
            return "PostalCode eq '{$zip}'";
        }

        if (!empty($filters['city'])) {
            $city = strtolower($this->escapeODataString((string) $filters['city']));
            // Support comma-separated multiple cities
            $cities = array_map('trim', explode(',', $city));
            if (count($cities) > 1) {
                $orParts = array_map(fn($c) => "tolower(City) eq '{$c}'", $cities);
                return '(' . implode(' or ', $orParts) . ')';
            }
            return "tolower(City) eq '{$city}'";
        }

        return '';
    }

    private function buildDaysFilter(array $filters, string $dateField): string
    {
        $days = (int) ($filters['days'] ?? 90);
        $since = now()->subDays($days)->format('Y-m-d') . 'T00:00:00';
        return "{$dateField} ge {$since}";
    }

    private function buildListingParams(array $filters, int $page, int $perPage): array
    {
        $orderBy = match ($filters['sortBy'] ?? 'newest') {
            'priceAsc'  => 'ListPrice asc',
            'priceDesc' => 'ListPrice desc',
            'sqft'      => 'LivingArea desc',
            'newest'    => 'ListingContractDate desc',
            default     => 'ListingContractDate desc',
        };

        $query = (new ODataQueryBuilder())
            ->top(min($perPage, 200))
            ->skip(($page - 1) * $perPage)
            ->orderBy($orderBy)
            ->count(true)
            ->select(explode(',', $this->standardFields()))
            ->expand(['ListOffice']);

        return $query->toArray();
    }

    private function standardFields(): string
    {
        return implode(',', [
            'ListingKey', 'ListingId', 'ListPrice', 'UnparsedAddress',
            'StreetNumber', 'StreetName', 'StreetSuffix',
            'City', 'StateOrProvince', 'PostalCode',
            'BedroomsTotal', 'BathroomsTotalInteger', 'BathroomsFull', 'BathroomsHalf',
            'LotSizeAcres',
            'PropertyType', 'PropertySubType',
            'StandardStatus', 'PublicRemarks',
            'Latitude', 'Longitude',
            'YearBuilt', 'SubdivisionName',
            'GarageSpaces', 'PoolPrivateYN',
            'ListingContractDate', 'DaysOnMarket',
            'ListOfficeName', 'ListAgentFullName',
            'Media',
        ]);
    }

    private function soldFields(): string
    {
        return implode(',', [
            'ListingKey', 'ListingId', 'ListPrice', 'ClosePrice', 'CloseDate',
            'UnparsedAddress', 'StreetNumber', 'StreetName',
            'City', 'StateOrProvince', 'PostalCode',
            'BedroomsTotal', 'BathroomsTotalInteger',
            'DaysOnMarket', 'SubdivisionName', 'PropertyType',
            'ListOfficeName', 'BuyerOfficeName',
            'Media',
        ]);
    }

    private function fetch(string $endpoint, array $params = []): array
    {
        $attempt = 0;
        $maxAttempts = 3;
        $lastException = null;

        while ($attempt < $maxAttempts) {
            try {
                $response = $this->client->get($this->endpointPath($endpoint), ['query' => $params]);
                $data = json_decode($response->getBody()->getContents(), true);
                return $data ?? ['value' => [], '@odata.count' => 0];
            } catch (RequestException $e) {
                $lastException = $e;
                $status = $e->getResponse()?->getStatusCode();
                $retryable = in_array($status, [429, 500, 502, 503, 504], true);
                $attempt++;

                if (!$retryable || $attempt >= $maxAttempts) {
                    break;
                }

                usleep((int) (200000 * (2 ** ($attempt - 1))));
            } catch (Throwable $e) {
                $lastException = $e;
                break;
            }
        }

        $status = $lastException instanceof RequestException
            ? $lastException->getResponse()?->getStatusCode()
            : null;
        $body = $lastException instanceof RequestException && $lastException->getResponse()
            ? (string) $lastException->getResponse()->getBody()
            : null;

        Log::error('Bridge MLS API Error', [
            'endpoint' => $endpoint,
            'params'   => $params,
            'error'    => $lastException?->getMessage(),
            'status'   => $status,
            'body'     => $body,
        ]);

        return [
            'value'          => [],
            '@odata.count'   => 0,
            'error'          => $status === 401
                ? 'MLS authentication failed. Please verify Bridge token.'
                : 'MLS service temporarily unavailable.',
            'status'         => $status,
            'details'        => $body,
        ];
    }

    private function endpointPath(string $endpoint): string
    {
        $path = ltrim($endpoint, '/');

        if ($this->basePath !== '' && str_starts_with($path, $this->basePath . '/')) {
            return substr($path, strlen($this->basePath) + 1);
        }

        return $path;
    }

    /**
     * @return array{value: array<int, array<string, mixed>>, @odata.count?: int}
     */
    public function fetchReplicationBatch(int $top = 1000, int $skip = 0, ?string $modifiedSince = null): array
    {
        $filters = [];
        if ($modifiedSince) {
            $safeModifiedSince = $this->escapeODataString($modifiedSince);
            $filters[] = "BridgeModificationTimestamp gt '{$safeModifiedSince}'";
        }

        $params = (new ODataQueryBuilder())
            ->top(min($top, 2000))
            ->skip($skip)
            ->orderBy('BridgeModificationTimestamp asc')
            ->count(true)
            ->select(array_merge(
                explode(',', $this->standardFields()),
                ['BridgeModificationTimestamp']
            ))
            ->filter(implode(' and ', $filters))
            ->toArray();

        return $this->fetch('/replication/Property', $params);
    }

    private function escapeODataString(string $value): string
    {
        return str_replace("'", "''", $value);
    }

    /**
     * Normalize a raw Bridge listing into a clean frontend-safe shape.
     */
    public static function normalizeListing(array $raw): array
    {
        $media  = $raw['Media'] ?? [];
        $images = array_values(array_filter(
            array_map(fn($m) => $m['MediaURL'] ?? $m['Uri'] ?? null, $media)
        ));

        $streetAddress = trim(
            ($raw['StreetNumber'] ?? '') . ' ' .
            ($raw['StreetName'] ?? '') . ' ' .
            ($raw['StreetSuffix'] ?? '')
        );
        $address = $streetAddress !== '' ? $streetAddress : ($raw['UnparsedAddress'] ?? '');

        return [
            'listingKey'     => $raw['ListingKey'] ?? null,
            'listingId'      => $raw['ListingId'] ?? null,
            'address'        => $address ?: ($raw['UnparsedAddress'] ?? ''),
            'fullAddress'    => $raw['UnparsedAddress'] ?? $address,
            'city'           => $raw['City'] ?? '',
            'state'          => $raw['StateOrProvince'] ?? 'GA',
            'zip'            => $raw['PostalCode'] ?? '',
            'price'          => $raw['ListPrice'] ?? null,
            'closePrice'     => $raw['ClosePrice'] ?? null,
            'closeDate'      => $raw['CloseDate'] ?? null,
            'beds'           => $raw['BedroomsTotal'] ?? null,
            'baths'          => $raw['BathroomsTotalInteger'] ?? null,
            'bathsFull'      => $raw['BathroomsFull'] ?? null,
            'bathsHalf'      => $raw['BathroomsHalf'] ?? null,
            'sqft'           => isset($raw['LivingArea']) && $raw['LivingArea'] !== null && $raw['LivingArea'] !== ''
                ? (int) $raw['LivingArea']
                : null,
            'lotAcres'       => $raw['LotSizeAcres'] ?? null,
            'lotSqft'        => isset($raw['LotSizeSquareFeet']) && $raw['LotSizeSquareFeet'] !== null && $raw['LotSizeSquareFeet'] !== ''
                ? (int) $raw['LotSizeSquareFeet']
                : null,
            'propertyType'   => $raw['PropertyType'] ?? '',
            'subType'        => $raw['PropertySubType'] ?? '',
            'status'         => $raw['StandardStatus'] ?? '',
            'description'    => $raw['PublicRemarks'] ?? '',
            'latitude'       => isset($raw['Latitude']) && $raw['Latitude'] !== null && $raw['Latitude'] !== ''
                ? (float) $raw['Latitude']
                : null,
            'longitude'      => isset($raw['Longitude']) && $raw['Longitude'] !== null && $raw['Longitude'] !== ''
                ? (float) $raw['Longitude']
                : null,
            'yearBuilt'      => $raw['YearBuilt'] ?? null,
            'subdivision'    => $raw['SubdivisionName'] ?? '',
            'garage'         => $raw['GarageSpaces'] ?? null,
            'hasPool'        => $raw['PoolPrivateYN'] ?? false,
            'daysOnMarket'   => $raw['DaysOnMarket'] ?? null,
            'listDate'       => $raw['ListingContractDate'] ?? null,
            'images'         => $images,
            'primaryImage'   => $images[0] ?? null,
            'listOfficeName' => $raw['ListOfficeName'] ?? '',
            'listAgentName'  => $raw['ListAgentFullName'] ?? '',
            'listAgent'      => is_array($raw['ListAgent'] ?? null) ? $raw['ListAgent'] : null,
            'listOffice'     => is_array($raw['ListOffice'] ?? null) ? $raw['ListOffice'] : null,
            'buyerOfficeName'=> $raw['BuyerOfficeName'] ?? '',
            'mlsFields'      => static::normalizeMlsFields($raw),
        ];
    }

    private static function normalizeMlsFields(array $raw): array
    {
        $hidden = [
            '@odata.id',
            'Media',
        ];

        return collect($raw)
            ->reject(fn($value, $key) => in_array($key, $hidden, true))
            ->reject(fn($value) => is_array($value) && empty($value))
            ->all();
    }

    /**
     * Normalize a collection of raw listings.
     */
    public static function normalizeCollection(array $rawItems): array
    {
        return array_map([static::class, 'normalizeListing'], $rawItems);
    }
}
