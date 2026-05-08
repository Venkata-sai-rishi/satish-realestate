<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\SchoolGuide;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminSchoolController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(SchoolGuide::orderBy('county')->orderBy('name')->paginate(50));
    }
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'         => 'required|string|max:200',
            'school_type'  => 'required|in:elementary,middle,high,private,charter',
            'district'     => 'nullable|string|max:200',
            'county'       => 'nullable|string|max:100',
            'city'         => 'nullable|string|max:100',
            'address'      => 'nullable|string|max:500',
            'zip'          => 'nullable|string|max:20',
            'grades'       => 'nullable|string|max:50',
            'rating'       => 'nullable|string|max:10',
            'greatschools_rating'   => 'nullable|integer|min:1|max:10',
            'student_count'         => 'nullable|integer',
            'teacher_student_ratio' => 'nullable|string|max:20',
            'description'           => 'nullable|string',
            'notable_programs'      => 'nullable|array',
            'website_url'  => 'nullable|url|max:500',
            'phone'        => 'nullable|string|max:30',
            'latitude'     => 'nullable|numeric',
            'longitude'    => 'nullable|numeric',
            'is_active'    => 'boolean',
            'sort_order'   => 'integer',
        ]);
        return response()->json(SchoolGuide::create($data), 201);
    }
    public function show(int $id): JsonResponse { return response()->json(SchoolGuide::findOrFail($id)); }
    public function update(Request $request, int $id): JsonResponse
    {
        $s = SchoolGuide::findOrFail($id);
        $s->update($request->all());
        return response()->json($s);
    }
    public function destroy(int $id): JsonResponse
    {
        SchoolGuide::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }
}
