# Bridge RESO Integration Guide

This application uses a backend proxy (`Laravel API`) to call Bridge RESO safely.
The Bridge bearer token is only used server-side in `BridgeMLSService`.

## Implemented API Features

- `Authorization: Bearer {token}` on every Bridge request
- OData query support via `ODataQueryBuilder` (`$filter`, `$top`, `$skip`, `$select`, `$expand`, `$orderby`, `$count`)
- Server-side pagination for listing search
- Field minimization with `$select` and relation loading with `$expand`
- Retry with exponential backoff for `429` and `5xx`
- Replication sync with `BridgeModificationTimestamp` for incremental updates

## Example OData Queries Used

- Active residential listings:
  - `$filter=(StandardStatus eq 'Active' or StandardStatus eq 'Active Under Contract' or StandardStatus eq 'Pending') and not contains(tolower(PropertyType),'lease')`
- Listings by city:
  - `$filter=tolower(City) eq 'cumming'`
- Listings by ZIP:
  - `$filter=PostalCode eq '30040'`
- Listings with price > X:
  - `$filter=ListPrice ge 500000`
- Sort by price descending:
  - `$orderby=ListPrice desc`
- Property details with related entities:
  - `$expand=Media,ListAgent,ListOffice`

## Backend Endpoints (Proxy)

- `GET /api/mls/listings`
- `GET /api/mls/listings/{listingId}`
- `GET /api/mls/sold`
- `GET /api/mls/openhouses`
- `GET /api/mls/newconstruction`
- `GET /api/mls/map-search`

## Replication + Incremental Sync

- Initial/high-volume sync uses Bridge endpoint:
  - `/replication/Property`
- Sync command:
  - `php artisan bridge:sync-listings --batch=1000 --pages=10`
- Incremental filter:
  - `BridgeModificationTimestamp gt '{lastTimestamp}'`
- Local storage table:
  - `bridge_listing_syncs`
- Scheduler:
  - Every 10 minutes in `routes/console.php`

## Frontend Behavior

- Search filters: city, ZIP, price range, beds, baths, property type
- Debounced keyword search (address/subdivision)
- Server-side pagination with `$top/$skip` + “Load more”
- Listing detail shows expanded agent/office data and media
- Loading/error/empty states handled in UI
