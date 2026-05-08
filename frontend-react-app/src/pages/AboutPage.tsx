import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useScrollTop } from '@/hooks';
import { CheckCircle2, MapPin, ShieldCheck, TrendingUp, ArrowRight } from 'lucide-react';
import PageShell from '@/components/common/PageShell';

export default function AboutPage() {
  useScrollTop();
  const navigate = useNavigate();

  return (
    <div className="bg-sand min-h-screen">
      <Helmet>
        <title>About | Satish Kurelly Real Estate</title>
        <meta
          name="description"
          content="Learn about Satish Kurelly, a Georgia Licensed Realtor serving Forsyth County and Metro Atlanta. Modern search powered by live MLS data, with a client-first approach."
        />
        <link rel="canonical" href={`${typeof window !== 'undefined' ? window.location.origin : ''}/about`} />
      </Helmet>

      <PageShell className="!max-w-6xl py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div>
            <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-2">
              About
            </div>
            <h1 className="font-serif text-4xl md:text-5xl text-stone leading-[1.1]">
              A modern, client-first
              <span className="text-tc italic"> Georgia</span> real estate experience.
            </h1>
            <p className="text-warm text-[15px] leading-relaxed mt-4 max-w-xl">
              Satish Kurelly helps buyers and sellers navigate Forsyth County and Metro Atlanta with
              local expertise, clear communication, and data-driven guidance. This platform is built
              to be fast, mobile-first, and easy to use—so you can find the right home with
              confidence.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <button
                onClick={() => navigate('/search')}
                className="px-7 py-3.5 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors shadow-[0_3px_14px_rgba(181,69,27,.25)]"
              >
                Browse Listings <ArrowRight size={15} className="inline ml-2" />
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="px-7 py-3.5 bg-white text-stone font-bold rounded-md border border-border cursor-pointer hover:border-tc hover:text-tc transition-colors"
              >
                Contact Satish
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-border shadow-md overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-stone to-stone-2 relative overflow-hidden">
              <div className="absolute -right-14 -top-14 w-56 h-56 bg-tc/15 rounded-full blur-2xl" />
              <div className="relative">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-tc rounded-xl flex items-center justify-center font-serif text-2xl text-white shadow-lg">
                    SK
                  </div>
                  <div className="min-w-0">
                    <div className="text-white font-semibold text-[16px]">Satish Kurelly</div>
                    <div className="text-warm-3 text-[12px]">Georgia Licensed Realtor</div>
                    <div className="text-warm-3 text-[12px]">Virtual Properties Realty</div>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 text-[12px] text-warm-3">
                  <MapPin size={14} className="text-tc-light" />
                  Serving Forsyth County · Metro Atlanta
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="text-[11px] font-bold tracking-[2px] uppercase text-warm-2 mb-3">
                What you can expect
              </div>
              <div className="space-y-3">
                {[
                  {
                    icon: <ShieldCheck size={16} className="text-tc" />,
                    title: 'Secure, server-side MLS access',
                    desc: 'API credentials stay on the backend—never in the browser.',
                  },
                  {
                    icon: <TrendingUp size={16} className="text-tc" />,
                    title: 'Data-driven recommendations',
                    desc: 'Search, filters, and market stats to help you decide faster.',
                  },
                  {
                    icon: <CheckCircle2 size={16} className="text-tc" />,
                    title: 'Mobile-first experience',
                    desc: 'Fast loading cards, clean typography, and simple navigation.',
                  },
                ].map((row) => (
                  <div key={row.title} className="flex gap-3 p-3 rounded-md bg-sand">
                    <div className="w-9 h-9 rounded-md bg-white border border-border flex items-center justify-center flex-shrink-0">
                      {row.icon}
                    </div>
                    <div>
                      <div className="font-semibold text-[13px] text-stone">{row.title}</div>
                      <div className="text-[12px] text-warm mt-0.5">{row.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-4 rounded-md border border-border bg-white">
                <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">
                  Want a guided search?
                </div>
                <div className="text-[13px] text-stone">
                  Share your must-haves and Satish will curate matching homes and schedule tours.
                </div>
                <button
                  onClick={() => navigate('/contact')}
                  className="mt-3 w-full py-2.5 bg-tc text-white rounded-md font-bold text-[13px] border-none cursor-pointer hover:bg-tc-2 transition-colors"
                >
                  Request a Consultation
                </button>
              </div>
            </div>
          </div>
        </div>
      </PageShell>
    </div>
  );
}

