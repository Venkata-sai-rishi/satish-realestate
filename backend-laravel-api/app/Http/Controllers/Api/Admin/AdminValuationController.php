<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\ValuationRequest;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminValuationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ValuationRequest::latest();
        if ($request->filled('status')) $query->where('status', $request->status);
        return response()->json($query->paginate(25));
    }
    public function show(int $id): JsonResponse { return response()->json(ValuationRequest::findOrFail($id)); }
    public function update(Request $request, int $id): JsonResponse
    {
        $v = ValuationRequest::findOrFail($id);
        $v->update($request->only(['status','admin_notes','estimated_value_min','estimated_value_max']));
        return response()->json($v);
    }
    public function destroy(int $id): JsonResponse
    {
        ValuationRequest::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }
}
