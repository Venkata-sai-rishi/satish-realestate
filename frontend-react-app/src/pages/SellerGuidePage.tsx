// src/pages/SellerGuidePage.tsx
import { useScrollTop } from '@/hooks';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  { n:'01', title:'Get a Free Home Valuation', body:'Start with an accurate picture of your home\'s market value. Satish uses live FMLS comparable sales data and local expertise to provide a complimentary CMA — with no obligation.' },
  { n:'02', title:'Prepare Your Home', body:'First impressions are everything. Satish provides a personalized prep checklist — decluttering, repairs, staging guidance, and professional photography recommendations to maximize your sale price.' },
  { n:'03', title:'Strategic Pricing', body:'Price it right from day one. Overpriced homes sit and stigmatize. Satish\'s data-driven pricing strategy attracts qualified buyers quickly, often resulting in multiple offers.' },
  { n:'04', title:'Market Your Home', body:'Your listing goes live on FMLS (syndicated to Zillow, Realtor.com, Homes.com), this website, social media campaigns, and Satish\'s buyer network — maximum exposure, maximum demand.' },
  { n:'05', title:'Review Offers', body:'Satish evaluates every offer beyond just price — contingencies, financing strength, closing timeline, and buyer motivation — to secure the best overall terms for your situation.' },
  { n:'06', title:'Negotiate & Accept', body:'Satish is a skilled negotiator who advocates fiercely for your interests. Whether it\'s price, repairs, or closing costs, expect expert guidance through every counter-offer and concession.' },
  { n:'07', title:'Manage Due Diligence', body:'The buyer\'s inspection and appraisal can surface issues. Satish helps you respond strategically — knowing when to fix, credit, or hold firm — to keep your deal alive and on track.' },
  { n:'08', title:'Close with Confidence', body:'On closing day, you\'ll sign documents, receive your proceeds, and hand over the keys. Satish coordinates with the title company and all parties for a seamless, stress-free closing.' },
];

export default function SellerGuidePage() {
  useScrollTop();
  const navigate = useNavigate();
  return (
    <div className="p-7 pb-0 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Resources</div>
        <h1 className="font-serif text-4xl text-stone mb-3">Seller's Guide</h1>
        <p className="text-warm text-[15px] leading-relaxed">Selling your home requires strategy, preparation, and the right partner. Satish's proven process helps Georgia homeowners sell faster and for top dollar.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { emoji: '📊', stat: '98.7%', label: 'List-to-Sale Ratio', sub: 'Average across Satish\'s listings' },
          { emoji: '⚡', stat: '21d',   label: 'Avg Days on Market', sub: 'Well below Forsyth County avg' },
          { emoji: '🏆', stat: '$50M+', label: 'Total Sales Volume',  sub: 'Across 14+ years in Georgia' },
        ].map(s => (
          <div key={s.label} className="text-center bg-white rounded-md border border-border p-5 shadow-xs">
            <div className="text-3xl mb-2">{s.emoji}</div>
            <div className="font-serif text-3xl text-tc mb-0.5">{s.stat}</div>
            <div className="font-semibold text-stone text-[14px]">{s.label}</div>
            <div className="text-[11px] text-warm-2 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4 mb-10">
        {STEPS.map(step => (
          <div key={step.n} className="flex gap-5 bg-white rounded-md border border-border p-5 shadow-xs hover:shadow-md transition-all">
            <div className="w-12 h-12 bg-tc rounded-xl flex items-center justify-center font-serif text-lg text-white flex-shrink-0 shadow-[0_2px_8px_rgba(181,69,27,.25)]">{step.n}</div>
            <div>
              <h3 className="font-serif text-xl text-stone mb-1">{step.title}</h3>
              <p className="text-[14px] text-warm leading-relaxed">{step.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-stone to-stone-2 rounded-xl p-8 text-center mb-8">
        <h3 className="font-serif text-3xl text-white mb-2">What's Your Home Worth?</h3>
        <p className="text-white/70 mb-6">Get a free, no-obligation Comparative Market Analysis from Satish. Know your number before you decide.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate('/valuation')} className="px-7 py-3 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors">
            🏡 Get Free Valuation
          </button>
          <button onClick={() => navigate('/contact')} className="px-7 py-3 bg-white/10 text-white font-bold rounded-md border border-white/20 cursor-pointer hover:bg-white/20 transition-colors">
            📞 Talk to Satish
          </button>
        </div>
      </div>
      <div className="h-4" />
    </div>
  );
}
