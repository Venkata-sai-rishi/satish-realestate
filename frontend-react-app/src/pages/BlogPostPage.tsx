// src/pages/BlogPostPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contentService } from '@/services/contentService';
import PageLoader from '@/components/common/PageLoader';
import { formatDate } from '@/utils';
import { useScrollTop } from '@/hooks';
import type { BlogPost } from '@/types';
import { ArrowLeft } from 'lucide-react';

export default function BlogPostPage() {
  useScrollTop();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post,    setPost]    = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);

  useEffect(() => {
    if (!slug) return;
    contentService.getBlogPost(slug)
      .then(setPost)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <PageLoader />;
  if (error || !post) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="text-5xl mb-4">📄</div>
        <h2 className="font-serif text-3xl text-stone mb-2">Post Not Found</h2>
        <button onClick={() => navigate('/blog')} className="mt-4 px-6 py-3 bg-tc text-white rounded-md font-semibold border-none cursor-pointer hover:bg-tc-2">Back to Blog</button>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      <div className="px-6 py-3 bg-white border-b border-border">
        <button onClick={() => navigate('/blog')} className="flex items-center gap-2 text-[13px] text-warm hover:text-tc transition-colors cursor-pointer bg-none border-none">
          <ArrowLeft size={14} /> Back to Blog
        </button>
      </div>
      <div className="max-w-2xl mx-auto px-6 py-10">
        {post.category && <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-2">{post.category}</div>}
        <h1 className="font-serif text-4xl text-stone mb-3 leading-tight">{post.title}</h1>
        <div className="flex items-center gap-3 text-[12px] text-warm-2 mb-6 pb-6 border-b border-border">
          <span>By Satish Kurelly</span>
          {post.publishedAt && <><span>·</span><span>{formatDate(post.publishedAt, 'long')}</span></>}
          {post.readTimeMinutes && <><span>·</span><span>{post.readTimeMinutes} min read</span></>}
        </div>
        {post.featuredImage && (
          <img src={post.featuredImage} alt={post.title} className="w-full h-64 object-cover rounded-md mb-6" />
        )}
        {post.body && (
          <div className="prose prose-stone max-w-none text-[15px] text-stone leading-relaxed whitespace-pre-line"
            dangerouslySetInnerHTML={{ __html: post.body }} />
        )}
        <div className="mt-10 p-6 bg-white rounded-md border border-border text-center shadow-sm">
          <p className="text-warm text-[14px] mb-4">Have questions about Georgia real estate? Satish is here to help.</p>
          <button onClick={() => navigate('/contact')} className="px-6 py-3 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors">
            Contact Satish
          </button>
        </div>
      </div>
    </div>
  );
}
