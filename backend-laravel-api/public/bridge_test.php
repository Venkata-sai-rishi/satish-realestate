<?php

declare(strict_types=1);

use GuzzleHttp\Client;
use App\Services\BridgeMLSService;

header('Content-Type: application/json');

$autoload = __DIR__ . '/../vendor/autoload.php';
$bootstrap = __DIR__ . '/../bootstrap/app.php';

if (! file_exists($autoload) || ! file_exists($bootstrap)) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Laravel bootstrap files not found.',
    ], JSON_PRETTY_PRINT);
    exit;
}

require $autoload;

$app = require $bootstrap;
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$token = (string) config('services.bridge.token');
$baseUrl = rtrim((string) config('services.bridge.base_url'), '/') . '/';

if ($token === '') {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Bridge token is missing from server config.',
    ], JSON_PRETTY_PRINT);
    exit;
}

$city = isset($_GET['city']) ? trim((string) $_GET['city']) : 'Cumming';
$mode = isset($_GET['mode']) ? trim((string) $_GET['mode']) : 'listings';

$client = new Client([
    'base_uri' => $baseUrl,
    'timeout' => 20,
    'headers' => [
        'Authorization' => 'Bearer ' . $token,
        'Accept' => 'application/json',
    ],
]);

$queries = [
    'listings' => [
        'endpoint' => 'Property',
        'query' => [
            '$top' => 3,
            '$count' => 'true',
            '$orderby' => 'ListingContractDate desc',
            '$select' => implode(',', [
                'ListingKey',
                'ListingId',
                'ListPrice',
                'UnparsedAddress',
                'City',
                'StateOrProvince',
                'PostalCode',
                'BedroomsTotal',
                'BathroomsTotalInteger',
                'LivingArea',
                'PropertyType',
                'PropertySubType',
                'StandardStatus',
                'PublicRemarks',
                'Latitude',
                'Longitude',
                'YearBuilt',
                'SubdivisionName',
                'GarageSpaces',
                'PoolPrivateYN',
                'ListingContractDate',
                'DaysOnMarket',
                'ListOfficeName',
                'ListAgentFullName',
                'Media',
            ]),
            '$filter' => "(StandardStatus eq 'Active' or StandardStatus eq 'Active Under Contract' or StandardStatus eq 'Pending') and not contains(tolower(PropertyType),'lease') and not contains(tolower(PropertyType),'rent') and not contains(tolower(PropertySubType),'lease') and not contains(tolower(PropertySubType),'rent') and tolower(City) eq '" . strtolower(str_replace("'", "''", $city)) . "'",
        ],
    ],
    'listings_route_match' => [
        'endpoint' => 'Property',
        'query' => [
            '$top' => 20,
            '$skip' => 0,
            '$count' => 'true',
            '$orderby' => 'ListingContractDate desc',
            '$select' => implode(',', [
                'ListingKey',
                'ListingId',
                'ListPrice',
                'UnparsedAddress',
                'StreetNumber',
                'StreetName',
                'StreetSuffix',
                'City',
                'StateOrProvince',
                'PostalCode',
                'BedroomsTotal',
                'BathroomsTotalInteger',
                'BathroomsFull',
                'BathroomsHalf',
                'LotSizeAcres',
                'PropertyType',
                'PropertySubType',
                'StandardStatus',
                'PublicRemarks',
                'Latitude',
                'Longitude',
                'YearBuilt',
                'SubdivisionName',
                'GarageSpaces',
                'PoolPrivateYN',
                'ListingContractDate',
                'DaysOnMarket',
                'ListOfficeName',
                'ListAgentFullName',
                'Media',
            ]),
            '$filter' => "(StandardStatus eq 'Active' or StandardStatus eq 'Active Under Contract' or StandardStatus eq 'Pending') and not contains(tolower(PropertyType),'lease') and not contains(tolower(PropertyType),'rent') and not contains(tolower(PropertySubType),'lease') and not contains(tolower(PropertySubType),'rent') and tolower(City) eq '" . strtolower(str_replace("'", "''", $city)) . "'",
        ],
    ],
    'detail' => [
        'endpoint' => 'Property',
        'query' => [
            '$top' => 1,
            '$select' => 'ListingKey,ListingId,ListPrice,UnparsedAddress,City,ListOfficeName,ListAgentFullName,Media',
            '$expand' => 'ListAgent,ListOffice',
        ],
    ],
];

if (! isset($queries[$mode])) {
    if ($mode === 'laravel_service_match') {
        try {
            /** @var BridgeMLSService $service */
            $service = app(BridgeMLSService::class);
            $raw = $service->searchListings([
                'city' => $city,
                'listingMode' => 'sale',
                'sortBy' => 'newest',
            ], 1, 20);

            $items = BridgeMLSService::normalizeCollection($raw['value'] ?? []);

            echo json_encode([
                'ok' => true,
                'mode' => $mode,
                'bridge_base_url' => $baseUrl,
                'city' => $city,
                'raw_count' => $raw['@odata.count'] ?? null,
                'items_returned' => count($items),
                'sample' => $items[0] ?? null,
                'raw' => $raw,
            ], JSON_PRETTY_PRINT);
            exit;
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode([
                'ok' => false,
                'mode' => $mode,
                'bridge_base_url' => $baseUrl,
                'city' => $city,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ], JSON_PRETTY_PRINT);
            exit;
        }
    }

    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'message' => 'Invalid mode.',
        'allowed_modes' => array_merge(array_keys($queries), ['laravel_service_match']),
    ], JSON_PRETTY_PRINT);
    exit;
}

try {
    $response = $client->get($queries[$mode]['endpoint'], [
        'query' => $queries[$mode]['query'],
    ]);

    $body = json_decode((string) $response->getBody(), true);

    echo json_encode([
        'ok' => true,
        'mode' => $mode,
        'bridge_base_url' => $baseUrl,
        'http_status' => $response->getStatusCode(),
        'city' => $city,
        'count' => $body['@odata.count'] ?? null,
        'items_returned' => isset($body['value']) && is_array($body['value']) ? count($body['value']) : null,
        'sample' => $body['value'][0] ?? null,
        'raw' => $body,
    ], JSON_PRETTY_PRINT);
} catch (Throwable $e) {
    $status = method_exists($e, 'getResponse') && $e->getResponse()
        ? $e->getResponse()->getStatusCode()
        : 500;

    $body = method_exists($e, 'getResponse') && $e->getResponse()
        ? (string) $e->getResponse()->getBody()
        : null;

    http_response_code((int) $status);

    echo json_encode([
        'ok' => false,
        'mode' => $mode,
        'bridge_base_url' => $baseUrl,
        'http_status' => $status,
        'city' => $city,
        'message' => $e->getMessage(),
        'response_body' => $body,
    ], JSON_PRETTY_PRINT);
}
