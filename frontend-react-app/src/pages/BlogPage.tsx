// src/pages/BlogPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contentService } from '@/services/contentService';
import { formatDate } from '@/utils';
import { useScrollTop } from '@/hooks';
import type { BlogPost } from '@/types';
import { Loader2 } from 'lucide-react';

export default function BlogPage() {
  useScrollTop();
  const navigate = useNavigate();
  const [posts,   setPosts]   = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contentService.getBlogPosts()
      .then(res => setPosts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-7 pb-0">
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Insights</div>
        <h1 className="font-serif text-4xl text-stone mb-2">Real Estate Blog</h1>
        <p className="text-warm text-[15px]">Market insights, buying tips, and Georgia real estate news from Satish.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-tc" /></div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-md border border-border">
          <div className="text-5xl mb-4">📝</div>
          <h3 className="font-serif text-2xl text-stone mb-2">Blog Coming Soon</h3>
          <p className="text-warm text-[14px]">Satish is working on articles to help you navigate Georgia real estate. Check back soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map(post => (
            <div key={post.id} className="bg-white rounded-md border border-border overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
              onClick={() => navigate(`/blog/${post.slug}`)}>
              {post.featuredImage && (
                <img src={post.featuredImage} alt={post.title} className="w-full h-44 object-cover" loading="lazy" />
              )}
              <div className="p-5">
                {post.category && (
                  <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-tc">{post.category}</span>
                )}
                <h3 className="font-serif text-xl text-stone mt-1 mb-2 line-clamp-2">{post.title}</h3>
                {post.excerpt && <p className="text-[13px] text-warm line-clamp-3 mb-3">{post.excerpt}</p>}
                <div className="flex items-center justify-between text-[11px] text-warm-2 pt-3 border-t border-border">
                  <span>{post.publishedAt ? formatDate(post.publishedAt) : 'Draft'}</span>
                  {post.readTimeMinutes && <span>{post.readTimeMinutes} min read</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="h-8" />
    </div>
  );
}
