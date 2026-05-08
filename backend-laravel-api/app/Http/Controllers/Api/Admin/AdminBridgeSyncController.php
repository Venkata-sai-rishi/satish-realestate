<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\BridgeListingSync;
use App\Models\BridgeSyncRun;
use App\Services\BridgeListingSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;

class AdminBridgeSyncController extends Controller
{
    public function status(BridgeListingSyncService $syncService): JsonResponse
    {
        $latestRun = BridgeSyncRun::query()->latest('id')->first();
        $recentRuns = BridgeSyncRun::query()
            ->latest('id')
            ->limit(10)
            ->get();

        return response()->json([
            'summary' => [
                'lastModifiedTimestamp' => $syncService->lastModifiedTimestamp(),
                'syncedListingsCount' => BridgeListingSync::query()->count(),
                'latestRun' => $latestRun,
            ],
            'runs' => $recentRuns,
        ]);
    }

    public function trigger(Request $request, BridgeListingSyncService $syncService): JsonResponse
    {
        $validated = $request->validate([
            'batch' => 'nullable|integer|min:100|max:2000',
            'pages' => 'nullable|integer|min:1|max:200',
            'async' => 'nullable|boolean',
        ]);

        $batch = (int) ($validated['batch'] ?? 1000);
        $pages = (int) ($validated['pages'] ?? 20);
        $async = (bool) ($validated['async'] ?? false);

        if ($async) {
            Artisan::queue('bridge:sync-listings', [
                '--batch' => $batch,
                '--pages' => $pages,
            ]);

            return response()->json([
                'message' => 'Bridge sync has been queued.',
            ], 202);
        }

        $run = BridgeSyncRun::query()->create([
            'status' => 'running',
            'batch_size' => $batch,
            'max_pages' => $pages,
            'started_at' => now(),
        ]);

        try {
            $result = $syncService->sync($batch, $pages);
            $run->update([
                'status' => 'completed',
                'processed' => (int) ($result['processed'] ?? 0),
                'pages' => (int) ($result['pages'] ?? 0),
                'latest_timestamp' => $result['latestTimestamp'] ?? null,
                'finished_at' => now(),
            ]);

            return response()->json([
                'message' => 'Bridge sync completed.',
                'run' => $run->fresh(),
            ]);
        } catch (\Throwable $e) {
            $run->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
                'finished_at' => now(),
            ]);

            return response()->json([
                'message' => 'Bridge sync failed.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
