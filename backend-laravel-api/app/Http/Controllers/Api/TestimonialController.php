<?php
// app/Http/Controllers/Api/TestimonialController.php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;

class TestimonialController extends Controller
{
    public function index(): JsonResponse
    {
        $testimonials = Testimonial::active()->ordered()->get()->map(fn($t) => [
            'id'              => $t->id,
            'clientName'      => $t->client_name,
            'clientLocation'  => $t->client_location,
            'transactionType' => $t->transaction_type,
            'rating'          => $t->rating,
            'reviewText'      => $t->review_text,
            'propertySold'    => $t->property_sold,
            'salePrice'       => $t->sale_price,
            'reviewDate'      => $t->review_date?->format('Y-m-d'),
            'isFeatured'      => $t->is_featured,
        ]);

        return response()->json(['data' => $testimonials]);
    }
}
