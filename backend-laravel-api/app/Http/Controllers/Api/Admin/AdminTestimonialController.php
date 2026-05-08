<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminTestimonialController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Testimonial::orderBy('sort_order')->orderBy('created_at','desc')->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'client_name'      => 'required|string|max:200',
            'client_location'  => 'nullable|string|max:200',
            'transaction_type' => 'required|in:buyer,seller,both,renter',
            'rating'           => 'required|integer|min:1|max:5',
            'review_text'      => 'required|string|max:3000',
            'property_sold'    => 'nullable|string|max:500',
            'sale_price'       => 'nullable|integer',
            'is_active'        => 'boolean',
            'is_featured'      => 'boolean',
            'sort_order'       => 'integer',
            'review_date'      => 'nullable|date',
        ]);
        $t = Testimonial::create($data);
        return response()->json($t, 201);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(Testimonial::findOrFail($id));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $t = Testimonial::findOrFail($id);
        $t->update($request->all());
        return response()->json($t);
    }

    public function destroy(int $id): JsonResponse
    {
        Testimonial::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }
}
