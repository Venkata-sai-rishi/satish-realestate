<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactLead;
use App\Models\ValuationRequest;
use App\Models\AppointmentBooking;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class AdminLeadController extends Controller
{
    // GET /api/admin/dashboard
    public function dashboard(): JsonResponse
    {
        $stats = [
            'totalLeads'           => ContactLead::count(),
            'newLeads'             => ContactLead::where('status','new')->count(),
            'totalValuations'      => ValuationRequest::count(),
            'pendingValuations'    => ValuationRequest::where('status','new')->count(),
            'totalAppointments'    => AppointmentBooking::count(),
            'pendingAppointments'  => AppointmentBooking::where('status','pending')->count(),
            'leadsThisMonth'       => ContactLead::whereMonth('created_at', now()->month)->whereYear('created_at', now()->year)->count(),
            'recentLeads'          => ContactLead::latest()->take(5)->get(['id','first_name','last_name','email','lead_type','status','created_at']),
            'leadsByType'          => ContactLead::selectRaw('lead_type, count(*) as total')->groupBy('lead_type')->get(),
            'leadsByStatus'        => ContactLead::selectRaw('status, count(*) as total')->groupBy('status')->get(),
        ];

        return response()->json($stats);
    }

    // GET /api/admin/leads
    public function index(Request $request): JsonResponse
    {
        $query = ContactLead::query();

        if ($request->filled('status'))   $query->where('status', $request->status);
        if ($request->filled('leadType')) $query->where('lead_type', $request->leadType);
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn($q) => $q->where('first_name','like',"%{$s}%")
                ->orWhere('last_name','like',"%{$s}%")
                ->orWhere('email','like',"%{$s}%")
            );
        }

        $leads = $query->latest()->paginate(25);

        return response()->json($leads);
    }

    // GET /api/admin/leads/{id}
    public function show(int $id): JsonResponse
    {
        $lead = ContactLead::findOrFail($id);
        return response()->json($lead);
    }

    // PATCH /api/admin/leads/{id}/status
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate(['status' => 'required|in:new,contacted,follow_up,closed,spam']);
        $lead = ContactLead::findOrFail($id);
        $lead->update(['status' => $request->status]);
        return response()->json(['success' => true, 'status' => $lead->status]);
    }

    // PATCH /api/admin/leads/{id}/notes
    public function updateNotes(Request $request, int $id): JsonResponse
    {
        $request->validate(['notes' => 'nullable|string|max:5000']);
        $lead = ContactLead::findOrFail($id);
        $lead->update(['notes' => $request->notes]);
        return response()->json(['success' => true]);
    }

    // DELETE /api/admin/leads/{id}
    public function destroy(int $id): JsonResponse
    {
        ContactLead::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }

    // GET /api/admin/leads/export/csv
    public function exportCsv(Request $request): Response
    {
        $leads = ContactLead::latest()->get();

        $csv = "ID,Type,First Name,Last Name,Email,Phone,Status,Source,Message,Property,Created\n";
        foreach ($leads as $l) {
            $csv .= implode(',', [
                $l->id,
                $l->lead_type,
                '"' . $l->first_name . '"',
                '"' . $l->last_name . '"',
                $l->email,
                $l->phone ?? '',
                $l->status,
                $l->source ?? '',
                '"' . str_replace('"','""',$l->message ?? '') . '"',
                '"' . str_replace('"','""',$l->property_address ?? '') . '"',
                $l->created_at->format('Y-m-d H:i'),
            ]) . "\n";
        }

        return response($csv, 200, [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="leads_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
