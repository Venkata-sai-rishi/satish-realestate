<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::published()->orderBy('published_at', 'desc');

        if ($request->filled('category')) $query->where('category', $request->category);

        $paginated = $query->paginate(12);

        $data = collect($paginated->items())->map(fn($p) => $this->formatPost($p, false));

        return response()->json([
            'data'       => $data,
            'total'      => $paginated->total(),
            'page'       => $paginated->currentPage(),
            'totalPages' => $paginated->lastPage(),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $post = BlogPost::published()->where('slug', $slug)->firstOrFail();
        $post->increment('view_count');
        return response()->json(['data' => $this->formatPost($post, true)]);
    }

    private function formatPost(BlogPost $p, bool $withBody): array
    {
        $data = [
            'id'             => $p->id,
            'slug'           => $p->slug,
            'title'          => $p->title,
            'excerpt'        => $p->excerpt,
            'category'       => $p->category,
            'tags'           => $p->tags ?? [],
            'featuredImage'  => $p->featured_image_path ? asset('storage/' . $p->featured_image_path) : null,
            'publishedAt'    => $p->published_at?->toIso8601String(),
            'readTimeMinutes'=> $p->read_time_minutes,
            'viewCount'      => $p->view_count,
        ];
        if ($withBody) $data['body'] = $p->body;
        return $data;
    }
}
