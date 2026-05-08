// src/pages/admin/AdminBlog.tsx
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';
import { Plus, Trash2, Loader2, Eye, EyeOff } from 'lucide-react';

export default function AdminBlog() {
  const [posts,   setPosts]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/admin/blog').then(res => setPosts(res.data.data || res.data))
      .catch(() => toast.error('Failed to load.')).finally(() => setLoading(false));
  }, []);

  const togglePublish = async (id: number, currentState: boolean) => {
    try {
      await apiClient.patch(`/admin/blog/${id}/publish`);
      setPosts(prev => prev.map(p => p.id === id ? { ...p, is_published: !currentState } : p));
      toast.success(currentState ? 'Post unpublished.' : 'Post published!');
    } catch { toast.error('Failed to update.'); }
  };

  const deletePost = async (id: number) => {
    if (!confirm('Delete this post permanently?')) return;
    try {
      await apiClient.delete(`/admin/blog/${id}`);
      setPosts(prev => prev.filter(p => p.id !== id));
      toast.success('Post deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone">Blog Posts</h1>
          <p className="text-warm text-[13px] mt-0.5">{posts.length} posts</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => toast('Blog post editor — implement rich text form using the same drawer pattern as testimonials. POST /api/admin/blog', { icon: 'ℹ️' })}
            className="flex items-center gap-2 px-4 py-2.5 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all">
            <Plus size={14} /> New Post
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-24"><Loader2 size={20} className="animate-spin text-warm" /></div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-md border border-border p-10 text-center shadow-sm">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-stone font-semibold">No blog posts yet.</p>
          <p className="text-warm text-[14px] mt-1">Create your first post to share market insights with clients.</p>
        </div>
      ) : (
        <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
          {posts.map(post => (
            <div key={post.id} className="flex items-center gap-4 px-4 py-3.5 border-b border-border last:border-0 hover:bg-sand/50">
              {post.featured_image_path && (
                <img src={post.featured_image_path} alt="" className="w-12 h-12 object-cover rounded flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-semibold text-stone text-[14px] truncate">{post.title}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${post.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {post.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div className="text-[11px] text-warm-2">
                  {post.category && <span>{post.category} · </span>}
                  {post.read_time_minutes && <span>{post.read_time_minutes} min read · </span>}
                  {formatDate(post.published_at || post.created_at)}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => togglePublish(post.id, post.is_published)}
                  className={`p-1.5 rounded cursor-pointer border-none bg-transparent transition-all ${post.is_published ? 'text-green-600 hover:bg-green-50' : 'text-warm hover:text-stone hover:bg-sand'}`}>
                  {post.is_published ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <button onClick={() => deletePost(post.id)}
                  className="p-1.5 text-warm hover:text-red-600 hover:bg-red-50 rounded cursor-pointer border-none bg-transparent transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
