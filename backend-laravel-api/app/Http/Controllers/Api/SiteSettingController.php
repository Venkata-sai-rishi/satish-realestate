<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class SiteSettingController extends Controller
{
    // GET /api/settings/public — safe subset of settings for frontend
    public function publicSettings(): JsonResponse
    {
        $keys = [
            'agent_name', 'agent_email', 'agent_phone', 'agent_license',
            'brokerage_name', 'site_title', 'site_description',
            'hero_headline', 'hero_subheadline', 'years_experience',
        ];

        $settings = SiteSetting::whereIn('setting_key', $keys)->pluck('setting_value', 'setting_key');

        return response()->json($settings);
    }
}
