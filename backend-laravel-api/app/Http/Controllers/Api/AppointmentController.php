<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RejectsSpamBots;
use App\Http\Controllers\Controller;
use App\Models\AppointmentBooking;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AppointmentController extends Controller
{
    use RejectsSpamBots;

    // POST /api/appointments
    public function store(Request $request): JsonResponse
    {
        if ($spam = $this->spamJsonIfHoneypotTripped($request)) {
            return $spam;
        }

        $validated = $request->validate([
            'firstName'       => 'required|string|max:100',
            'lastName'        => 'required|string|max:100',
            'email'           => 'required|email|max:255',
            'phone'           => 'nullable|string|max:30',
            'appointmentType' => 'required|in:buyer_consultation,seller_consultation,showing,phone_call,virtual_meeting',
            'preferredDate'   => 'required|date|after:today',
            'preferredTime'   => 'required|string|max:50',
            'alternateDate'   => 'nullable|date|after:today',
            'propertyAddress' => 'nullable|string|max:500',
            'listingId'       => 'nullable|string|max:100',
            'notes'           => 'nullable|string|max:1000',
        ]);

        $booking = AppointmentBooking::create([
            'first_name'       => $validated['firstName'],
            'last_name'        => $validated['lastName'],
            'email'            => $validated['email'],
            'phone'            => $validated['phone'] ?? null,
            'appointment_type' => $validated['appointmentType'],
            'preferred_date'   => $validated['preferredDate'],
            'preferred_time'   => $validated['preferredTime'],
            'alternate_date'   => $validated['alternateDate'] ?? null,
            'property_address' => $validated['propertyAddress'] ?? null,
            'listing_id'       => $validated['listingId'] ?? null,
            'notes'            => $validated['notes'] ?? null,
            'ip_address'       => $request->ip(),
        ]);

        return response()->json([
            'success'   => true,
            'message'   => 'Appointment request received! Satish will confirm within a few hours.',
            'bookingId' => $booking->id,
        ]);
    }
}
