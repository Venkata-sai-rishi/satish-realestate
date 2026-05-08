// src/pages/BuyerGuidePage.tsx
import { useScrollTop } from '@/hooks';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  { n:'01', title:'Get Pre-Approved', body:'Before shopping, secure a mortgage pre-approval. This tells you your budget, strengthens your offer, and shows sellers you are serious. Satish can connect you with trusted local lenders.' },
  { n:'02', title:'Define Your Needs', body:'Make a list of must-haves vs. nice-to-haves — bedrooms, school district, commute, neighborhood. Knowing your priorities saves time and leads to better decisions.' },
  { n:'03', title:'Start Your Search', body:'Use our live FMLS search tool to browse active listings. Satish will also set up personalized MLS alerts so you never miss a new listing matching your criteria.' },
  { n:'04', title:'Tour Homes', body:'Schedule showings quickly in today\'s competitive market. Satish will guide you through each home, highlighting potential issues and strengths with a professional eye.' },
  { n:'05', title:'Make an Offer', body:'When you find the right home, Satish crafts a competitive offer based on live market data, comparable sales, and current conditions — maximizing your chances of acceptance.' },
  { n:'06', title:'Due Diligence', body:'During the due diligence period, schedule a home inspection, review disclosures, and negotiate repairs. Satish coordinates everything and protects your interests throughout.' },
  { n:'07', title:'Secure Financing', body:'Your lender will order an appraisal and finalize your loan. Satish stays in close contact with all parties to keep the transaction on track and moving forward.' },
  { n:'08', title:'Close & Move In', body:'At closing, you sign documents, pay closing costs, and receive your keys. Satish will walk you through every document and ensure a smooth, celebratory closing day.' },
];

export default function BuyerGuidePage() {
  useScrollTop();
  const navigate = useNavigate();
  return (
    <div className="p-7 pb-0 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Resources</div>
        <h1 className="font-serif text-4xl text-stone mb-3">Buyer's Guide</h1>
        <p className="text-warm text-[15px] leading-relaxed">Buying a home is one of life's biggest decisions. Satish Kurelly's step-by-step guide helps you navigate the Georgia real estate market with confidence.</p>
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
        <h3 className="font-serif text-3xl text-white mb-2">Ready to Start Your Search?</h3>
        <p className="text-white/70 mb-6">Satish will guide you every step of the way — from pre-approval to closing day.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate('/search')} className="px-7 py-3 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors">
            🔍 Browse Listings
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
