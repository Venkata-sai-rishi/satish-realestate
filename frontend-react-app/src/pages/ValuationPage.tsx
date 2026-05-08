// src/pages/ValuationPage.tsx
import ValuationForm from '@/components/forms/ValuationForm';
import { useScrollTop } from '@/hooks';

export default function ValuationPage() {
  useScrollTop();
  return (
    <div className="p-7 max-w-3xl mx-auto">
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Free CMA</div>
        <h1 className="font-serif text-4xl text-stone mb-3">What is Your Home Worth?</h1>
        <p className="text-warm text-[15px] leading-relaxed">
          Get a complimentary Comparative Market Analysis from Satish Kurelly. Using live FMLS data
          and 14+ years of local expertise, we'll provide an accurate, honest value for your home —
          with zero obligation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { emoji: '📊', title: 'Live FMLS Data', sub: 'Compared to real recent sales' },
          { emoji: '🏘️', title: 'Local Expertise', sub: '14+ years in Forsyth County' },
          { emoji: '⚡', title: 'Within 24 Hours', sub: 'Fast, accurate, no obligation' },
        ].map(item => (
          <div key={item.title} className="flex items-start gap-3 p-4 bg-white rounded-md border border-border">
            <span className="text-2xl">{item.emoji}</span>
            <div>
              <div className="font-semibold text-stone text-[14px]">{item.title}</div>
              <div className="text-[12px] text-warm-2">{item.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-md border border-border p-7 shadow-md">
        <ValuationForm />
      </div>
    </div>
  );
}
