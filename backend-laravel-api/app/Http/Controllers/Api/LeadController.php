<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RejectsSpamBots;
use App\Http\Controllers\Controller;
use App\Models\ContactLead;
use App\Notifications\NewLeadNotification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Notification;

class LeadController extends Controller
{
    use RejectsSpamBots;

    // POST /api/leads/contact
    public function contact(Request $request): JsonResponse
    {
        if ($spam = $this->spamJsonIfHoneypotTripped($request)) {
            return $spam;
        }

        $validated = $request->validate([
            'firstName'        => 'required|string|max:100',
            'lastName'         => 'required|string|max:100',
            'email'            => 'required|email|max:255',
            'phone'            => 'nullable|string|max:30',
            'message'          => 'required|string|max:2000',
            'preferredContact' => 'nullable|in:email,phone,text',
        ]);

        $lead = ContactLead::create([
            'lead_type'         => 'general',
            'first_name'        => $validated['firstName'],
            'last_name'         => $validated['lastName'],
            'email'             => $validated['email'],
            'phone'             => $validated['phone'] ?? null,
            'message'           => $validated['message'],
            'preferred_contact' => $validated['preferredContact'] ?? 'email',
            'source'            => 'contact_page',
            'ip_address'        => $request->ip(),
        ]);

        $this->notifyAgent($lead);

        return response()->json([
            'success' => true,
            'message' => 'Thank you! Satish will reach out within 24 hours.',
        ]);
    }

    // POST /api/leads/schedule-showing
    public function scheduleShowing(Request $request): JsonResponse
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
            'listingId'      => 'nullable|string|max:100',
            'preferredTime'  => 'nullable|string|max:100',
            'message'        => 'nullable|string|max:1000',
        ]);

        $lead = ContactLead::create([
            'lead_type'        => 'schedule_showing',
            'first_name'       => $validated['firstName'],
            'last_name'        => $validated['lastName'],
            'email'            => $validated['email'],
            'phone'            => $validated['phone'] ?? null,
            'property_address' => $validated['propertyAddress'],
            'listing_id'       => $validated['listingId'] ?? null,
            'preferred_time'   => $validated['preferredTime'] ?? null,
            'message'          => $validated['message'] ?? null,
            'source'           => 'schedule_showing',
            'ip_address'       => $request->ip(),
        ]);

        $this->notifyAgent($lead);

        return response()->json([
            'success' => true,
            'message' => 'Showing request received! Satish will confirm within a few hours.',
        ]);
    }

    // POST /api/leads/ask-question
    public function askQuestion(Request $request): JsonResponse
    {
        if ($spam = $this->spamJsonIfHoneypotTripped($request)) {
            return $spam;
        }

        $validated = $request->validate([
            'firstName'      => 'required|string|max:100',
            'lastName'       => 'required|string|max:100',
            'email'          => 'required|email|max:255',
            'phone'          => 'nullable|string|max:30',
            'message'        => 'required|string|max:2000',
            'propertyAddress'=> 'nullable|string|max:500',
            'listingId'      => 'nullable|string|max:100',
        ]);

        $lead = ContactLead::create([
            'lead_type'        => 'ask_question',
            'first_name'       => $validated['firstName'],
            'last_name'        => $validated['lastName'],
            'email'            => $validated['email'],
            'phone'            => $validated['phone'] ?? null,
            'message'          => $validated['message'],
            'property_address' => $validated['propertyAddress'] ?? null,
            'listing_id'       => $validated['listingId'] ?? null,
            'source'           => 'listing_detail',
            'ip_address'       => $request->ip(),
        ]);

        $this->notifyAgent($lead);

        return response()->json([
            'success' => true,
            'message' => 'Question received! Satish will get back to you shortly.',
        ]);
    }

    // POST /api/leads/mortgage-consultation
    public function mortgageConsultation(Request $request): JsonResponse
    {
        if ($spam = $this->spamJsonIfHoneypotTripped($request)) {
            return $spam;
        }

        $validated = $request->validate([
            'firstName' => 'required|string|max:100',
            'lastName'  => 'required|string|max:100',
            'email'     => 'required|email|max:255',
            'phone'     => 'nullable|string|max:30',
            'message'   => 'nullable|string|max:1000',
        ]);

        $lead = ContactLead::create([
            'lead_type'  => 'mortgage_consultation',
            'first_name' => $validated['firstName'],
            'last_name'  => $validated['lastName'],
            'email'      => $validated['email'],
            'phone'      => $validated['phone'] ?? null,
            'message'    => $validated['message'] ?? null,
            'source'     => 'mortgage_calculator',
            'ip_address' => $request->ip(),
        ]);

        $this->notifyAgent($lead);

        return response()->json([
            'success' => true,
            'message' => 'Consultation request sent! Satish will reach out soon.',
        ]);
    }

    private function notifyAgent(ContactLead $lead): void
    {
        try {
            $agentEmail = config('mail.agent_notification_email', env('AGENT_NOTIFICATION_EMAIL'));
            if ($agentEmail) {
                Notification::route('mail', $agentEmail)
                    ->notify(new NewLeadNotification($lead));
            }
        } catch (\Exception $e) {
            // Swallow email errors — lead is already saved
            \Log::warning('Lead notification failed: ' . $e->getMessage());
        }
    }
}
