<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RejectsSpamBots;
use App\Http\Controllers\Controller;
use App\Models\ValuationRequest;
use App\Notifications\NewLeadNotification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Notification;

class ValuationController extends Controller
{
    use RejectsSpamBots;

    // POST /api/valuation
    public function store(Request $request): JsonResponse
    {
        if ($spam = $this->spamJsonIfHoneypotTripped($request)) {
            return $spam;
        }

        $validated = $request->validate([
            'firstName'      => 'required|string|max:100',
            'lastName'       => 'required|string|max:100',
            'email'          => 'required|email|max:255',
            'phone'          => 'nullable|string|max:30',
            'propertyAddress'=> 'required|string|max:500',
            'city'           => 'required|string|max:100',
            'state'          => 'nullable|string|max:50',
            'zip'            => 'required|string|max:20',
            'bedrooms'       => 'nullable|integer|min:0|max:20',
            'bathrooms'      => 'nullable|numeric|min:0|max:20',
            'sqft'           => 'nullable|integer|min:100|max:50000',
            'yearBuilt'      => 'nullable|integer|min:1800|max:' . (date('Y') + 1),
            'propertyType'   => 'nullable|string|max:100',
            'conditionRating'=> 'nullable|integer|min:1|max:5',
            'hasPool'        => 'nullable|boolean',
            'hasGarage'      => 'nullable|boolean',
            'recentUpdates'  => 'nullable|string|max:1000',
            'timeline'       => 'nullable|in:asap,1_3_months,3_6_months,6_plus,just_curious',
        ]);

        $valuation = ValuationRequest::create([
            'first_name'      => $validated['firstName'],
            'last_name'       => $validated['lastName'],
            'email'           => $validated['email'],
            'phone'           => $validated['phone'] ?? null,
            'property_address'=> $validated['propertyAddress'],
            'city'            => $validated['city'],
            'state'           => $validated['state'] ?? 'GA',
            'zip'             => $validated['zip'],
            'bedrooms'        => $validated['bedrooms'] ?? null,
            'bathrooms'       => $validated['bathrooms'] ?? null,
            'sqft'            => $validated['sqft'] ?? null,
            'year_built'      => $validated['yearBuilt'] ?? null,
            'property_type'   => $validated['propertyType'] ?? null,
            'condition_rating'=> $validated['conditionRating'] ?? null,
            'has_pool'        => $validated['hasPool'] ?? false,
            'has_garage'      => $validated['hasGarage'] ?? false,
            'recent_updates'  => $validated['recentUpdates'] ?? null,
            'timeline'        => $validated['timeline'] ?? 'just_curious',
            'ip_address'      => $request->ip(),
        ]);

        try {
            $agentEmail = env('AGENT_NOTIFICATION_EMAIL');
            if ($agentEmail) {
                Notification::route('mail', $agentEmail)
                    ->notify(new NewLeadNotification($valuation, 'valuation'));
            }
        } catch (\Exception $e) {
            \Log::warning('Valuation notification failed: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Valuation request received! Satish will prepare your complimentary home value report within 24 hours.',
            'id'      => $valuation->id,
        ]);
    }
}
