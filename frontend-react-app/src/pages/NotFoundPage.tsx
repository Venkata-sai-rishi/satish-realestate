// src/pages/NotFoundPage.tsx
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useScrollTop } from '@/hooks';
import PageShell from '@/components/common/PageShell';

export default function NotFoundPage() {
  useScrollTop();
  const navigate = useNavigate();
  return (
    <PageShell>
      <Helmet>
        <title>Page Not Found | Satish Kurelly Real Estate</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="flex flex-col items-center justify-center min-h-[420px] text-center py-12">
        <div className="text-6xl mb-4">🏡</div>
        <div className="font-serif text-7xl text-border mb-2">404</div>
        <h2 className="ds-h1 text-3xl mb-2">Page Not Found</h2>
        <p className="text-warm text-[15px] mb-8 max-w-md leading-relaxed">
          This page does not exist or may have moved. Head back home or search live listings.
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <button type="button" onClick={() => navigate('/')} className="ds-btn-primary">
            Go Home
          </button>
          <button type="button" onClick={() => navigate('/search')} className="ds-btn-secondary">
            Search Listings
          </button>
        </div>
      </div>
    </PageShell>
  );
}
