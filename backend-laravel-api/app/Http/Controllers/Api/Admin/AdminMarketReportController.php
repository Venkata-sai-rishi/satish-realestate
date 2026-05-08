<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\MarketReport;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminMarketReportController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(MarketReport::orderBy('report_year','desc')->orderBy('report_month','desc')->paginate(24));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'report_month'      => 'required|integer|min:1|max:12',
            'report_year'       => 'required|integer|min:2000|max:2100',
            'area'              => 'required|string|max:200',
            'median_list_price' => 'nullable|integer',
            'median_sold_price' => 'nullable|integer',
            'avg_days_on_market'=> 'nullable|integer',
            'homes_sold'        => 'nullable|integer',
            'homes_active'      => 'nullable|integer',
            'new_listings'      => 'nullable|integer',
            'price_reduced'     => 'nullable|integer',
            'list_to_sale_ratio'=> 'nullable|numeric',
            'month_supply'      => 'nullable|numeric',
            'yoy_price_change'  => 'nullable|numeric',
            'summary'           => 'nullable|string',
            'chart_data'        => 'nullable|array',
            'is_published'      => 'boolean',
        ]);
        $data['admin_id'] = auth('admin')->id();
        return response()->json(MarketReport::create($data), 201);
    }

    public function show(int $id): JsonResponse { return response()->json(MarketReport::findOrFail($id)); }

    public function update(Request $request, int $id): JsonResponse
    {
        $r = MarketReport::findOrFail($id);
        $r->update($request->all());
        return response()->json($r);
    }

    public function destroy(int $id): JsonResponse
    {
        MarketReport::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }
}
