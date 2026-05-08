<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\MarketReport;
use Illuminate\Http\JsonResponse;

class MarketReportController extends Controller
{
    public function index(): JsonResponse
    {
        $reports = MarketReport::published()
            ->orderBy('report_year', 'desc')
            ->orderBy('report_month', 'desc')
            ->limit(24)
            ->get()
            ->map(fn($r) => $this->format($r));

        return response()->json(['data' => $reports]);
    }

    public function latest(): JsonResponse
    {
        $report = MarketReport::published()
            ->orderBy('report_year', 'desc')
            ->orderBy('report_month', 'desc')
            ->first();

        return response()->json(['data' => $report ? $this->format($report) : null]);
    }

    public function show(int $id): JsonResponse
    {
        $report = MarketReport::published()->findOrFail($id);
        return response()->json(['data' => $this->format($report)]);
    }

    private function format(MarketReport $r): array
    {
        return [
            'id'              => $r->id,
            'reportMonth'     => $r->report_month,
            'reportYear'      => $r->report_year,
            'area'            => $r->area,
            'medianListPrice' => $r->median_list_price,
            'medianSoldPrice' => $r->median_sold_price,
            'avgDaysOnMarket' => $r->avg_days_on_market,
            'homesSold'       => $r->homes_sold,
            'homesActive'     => $r->homes_active,
            'newListings'     => $r->new_listings,
            'listToSaleRatio' => $r->list_to_sale_ratio,
            'monthSupply'     => $r->month_supply,
            'yoyPriceChange'  => $r->yoy_price_change,
            'summary'         => $r->summary,
            'chartData'       => $r->chart_data,
        ];
    }
}
