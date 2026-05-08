<?php

namespace App\Services;

use App\Models\BridgeListingSync;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

class BridgeListingSyncService
{
    private const STATE_CACHE_KEY = 'bridge:last-modified-ts';

    public function __construct(private readonly BridgeMLSService $mls) {}

    /**
     * @return array{processed:int, pages:int, latestTimestamp:?string}
     */
    public function sync(int $batchSize = 1000, int $maxPages = 20): array
    {
        $processed = 0;
        $pages = 0;
        $skip = 0;
        $lastTs = $this->lastModifiedTimestamp();
        $latestTimestamp = $lastTs;

        while ($pages < $maxPages) {
            $result = $this->mls->fetchReplicationBatch($batchSize, $skip, $lastTs);
            $rows = $result['value'] ?? [];

            if (empty($rows)) {
                break;
            }

            $now = now();
            $upserts = [];
            foreach ($rows as $row) {
                $bridgeTs = $row['BridgeModificationTimestamp'] ?? null;
                $upserts[] = [
                    'listing_key' => $row['ListingKey'] ?? '',
                    'listing_id' => $row['ListingId'] ?? null,
                    'bridge_modification_timestamp' => $this->toDbTimestamp($bridgeTs),
                    'payload' => $row,
                    'last_synced_at' => $now,
                    'updated_at' => $now,
                    'created_at' => $now,
                ];

                if ($bridgeTs && ($latestTimestamp === null || strcmp($bridgeTs, $latestTimestamp) > 0)) {
                    $latestTimestamp = $bridgeTs;
                }
            }

            $upserts = array_values(array_filter($upserts, fn ($row) => $row['listing_key'] !== ''));
            if (!empty($upserts)) {
                BridgeListingSync::query()->upsert(
                    $upserts,
                    ['listing_key'],
                    ['listing_id', 'bridge_modification_timestamp', 'payload', 'last_synced_at', 'updated_at']
                );
            }

            $processed += count($rows);
            $pages++;
            $skip += $batchSize;

            if (count($rows) < $batchSize) {
                break;
            }
        }

        if ($latestTimestamp !== null) {
            Cache::forever(self::STATE_CACHE_KEY, $latestTimestamp);
        }

        return [
            'processed' => $processed,
            'pages' => $pages,
            'latestTimestamp' => $latestTimestamp,
        ];
    }

    public function lastModifiedTimestamp(): ?string
    {
        $cached = Cache::get(self::STATE_CACHE_KEY);
        if (is_string($cached) && $cached !== '') {
            return $cached;
        }

        $latest = BridgeListingSync::query()
            ->whereNotNull('bridge_modification_timestamp')
            ->orderByDesc('bridge_modification_timestamp')
            ->value('bridge_modification_timestamp');

        if (!$latest) {
            return null;
        }

        /** @var Carbon|string $latest */
        $iso = $latest instanceof Carbon ? $latest->toIso8601String() : (string) $latest;
        Cache::forever(self::STATE_CACHE_KEY, $iso);
        return $iso;
    }

    private function toDbTimestamp(?string $ts): ?string
    {
        if (!$ts) {
            return null;
        }

        return Carbon::parse($ts)->toDateTimeString();
    }
}
