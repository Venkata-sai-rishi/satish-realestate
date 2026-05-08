<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\AppointmentBooking;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminAppointmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = AppointmentBooking::latest();
        if ($request->filled('status')) $query->where('status', $request->status);
        return response()->json($query->paginate(25));
    }
    public function show(int $id): JsonResponse { return response()->json(AppointmentBooking::findOrFail($id)); }
    public function update(Request $request, int $id): JsonResponse
    {
        $a = AppointmentBooking::findOrFail($id);
        $a->update($request->only(['status','admin_notes','confirmed_date','confirmed_time']));
        return response()->json($a);
    }
    public function destroy(int $id): JsonResponse
    {
        AppointmentBooking::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }
}
