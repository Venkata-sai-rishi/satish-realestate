<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

trait RejectsSpamBots
{
    /**
     * Honeypot field "fax" must stay empty (bots often fill hidden fields).
     */
    protected function spamJsonIfHoneypotTripped(Request $request): ?JsonResponse
    {
        $fax = $request->input('fax');
        if ($fax === null || $fax === '') {
            return null;
        }
        if (is_string($fax) && trim($fax) === '') {
            return null;
        }

        Log::info('Lead honeypot triggered', ['ip' => $request->ip()]);

        return response()->json([
            'success' => true,
            'message' => 'Thank you! We will be in touch shortly.',
        ]);
    }
}
