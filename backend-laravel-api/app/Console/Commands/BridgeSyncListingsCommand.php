<?php

namespace App\Console\Commands;

use App\Models\BridgeSyncRun;
use App\Services\BridgeListingSyncService;
use Illuminate\Console\Command;
use Throwable;

class BridgeSyncListingsCommand extends Command
{
    protected $signature = 'bridge:sync-listings {--batch=1000} {--pages=20}';
    protected $description = 'Sync listings from Bridge replication endpoint';

    public function handle(BridgeListingSyncService $syncService): int
    {
        $batch = (int) $this->option('batch');
        $pages = (int) $this->option('pages');
        $run = BridgeSyncRun::query()->create([
            'status' => 'running',
            'batch_size' => $batch,
            'max_pages' => $pages,
            'started_at' => now(),
        ]);

        try {
            $this->info("Starting Bridge replication sync (batch={$batch}, pages={$pages})...");
            $result = $syncService->sync($batch, $pages);

            $run->update([
                'status' => 'completed',
                'processed' => (int) ($result['processed'] ?? 0),
                'pages' => (int) ($result['pages'] ?? 0),
                'latest_timestamp' => $result['latestTimestamp'] ?? null,
                'finished_at' => now(),
            ]);

            $this->info("Processed {$result['processed']} listings across {$result['pages']} pages.");
            $this->info('Latest BridgeModificationTimestamp: ' . ($result['latestTimestamp'] ?? 'none'));
            return self::SUCCESS;
        } catch (Throwable $e) {
            $run->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
                'finished_at' => now(),
            ]);
            $this->error('Sync failed: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}
