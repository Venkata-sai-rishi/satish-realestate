<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\SchoolGuide;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SchoolController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = SchoolGuide::active()->orderBy('sort_order')->orderBy('name');

        if ($request->filled('county')) $query->byCounty($request->county);
        if ($request->filled('type'))   $query->byType($request->type);

        $schools = $query->get()->map(fn($s) => [
            'id'                  => $s->id,
            'name'                => $s->name,
            'schoolType'          => $s->school_type,
            'district'            => $s->district,
            'county'              => $s->county,
            'city'                => $s->city,
            'address'             => $s->address,
            'zip'                 => $s->zip,
            'grades'              => $s->grades,
            'rating'              => $s->rating,
            'greatschoolsRating'  => $s->greatschools_rating,
            'studentCount'        => $s->student_count,
            'teacherStudentRatio' => $s->teacher_student_ratio,
            'description'         => $s->description,
            'notablePrograms'     => $s->notable_programs ?? [],
            'websiteUrl'          => $s->website_url,
            'phone'               => $s->phone,
            'latitude'            => $s->latitude,
            'longitude'           => $s->longitude,
        ]);

        return response()->json(['data' => $schools]);
    }

    public function show(int $id): JsonResponse
    {
        $s = SchoolGuide::active()->findOrFail($id);
        return response()->json(['data' => $s]);
    }
}
