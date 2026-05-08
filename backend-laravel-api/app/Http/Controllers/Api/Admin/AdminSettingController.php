<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminSettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = SiteSetting::all()->groupBy('group')->map(fn($group) =>
            $group->pluck('setting_value','setting_key')
        );
        return response()->json($settings);
    }

    public function upsert(Request $request): JsonResponse
    {
        $settings = $request->validate(['settings' => 'required|array']);
        foreach ($settings['settings'] as $key => $value) {
            SiteSetting::set($key, $value);
        }
        return response()->json(['success' => true]);
    }
}
