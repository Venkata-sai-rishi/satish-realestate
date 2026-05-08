<?php
namespace App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class AdminBlogController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(BlogPost::with('admin:id,name')->orderBy('created_at','desc')->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'          => 'required|string|max:500',
            'excerpt'        => 'nullable|string|max:500',
            'body'           => 'nullable|string',
            'category'       => 'nullable|string|max:100',
            'tags'           => 'nullable|array',
            'is_published'   => 'boolean',
            'published_at'   => 'nullable|date',
            'read_time_minutes'=> 'nullable|integer',
            'seo_title'      => 'nullable|string|max:255',
            'seo_description'=> 'nullable|string',
        ]);

        $data['slug']     = Str::slug($data['title']) . '-' . Str::random(4);
        $data['admin_id'] = auth('admin')->id();

        if ($data['is_published'] ?? false) {
            $data['published_at'] = $data['published_at'] ?? now();
        }

        return response()->json(BlogPost::create($data), 201);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(BlogPost::findOrFail($id));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $data = $request->except(['slug','admin_id']);

        if (isset($data['title']) && $data['title'] !== $post->title) {
            $data['slug'] = Str::slug($data['title']) . '-' . Str::random(4);
        }
        if (isset($data['is_published']) && $data['is_published'] && !$post->published_at) {
            $data['published_at'] = now();
        }

        $post->update($data);
        return response()->json($post);
    }

    public function destroy(int $id): JsonResponse
    {
        BlogPost::findOrFail($id)->delete();
        return response()->json(['success' => true]);
    }

    public function togglePublish(int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $post->update([
            'is_published' => !$post->is_published,
            'published_at' => !$post->is_published ? now() : $post->published_at,
        ]);
        return response()->json(['is_published' => $post->is_published, 'published_at' => $post->published_at]);
    }

    public function uploadImage(Request $request, int $id): JsonResponse
    {
        $request->validate(['image' => 'required|image|max:5120']);
        $post = BlogPost::findOrFail($id);
        $path = $request->file('image')->store('blog', 'public');
        $post->update(['featured_image_path' => $path]);
        return response()->json(['path' => $path, 'url' => asset('storage/' . $path)]);
    }
}
