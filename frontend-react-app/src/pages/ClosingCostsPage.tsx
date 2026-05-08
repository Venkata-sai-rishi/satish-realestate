// src/pages/ClosingCostsPage.tsx
import { useState } from 'react';
import { useScrollTop } from '@/hooks';
import { calcClosingCosts } from '@/utils';
import { useNavigate } from 'react-router-dom';

export default function ClosingCostsPage() {
  useScrollTop();
  const navigate = useNavigate();
  const [price,    setPrice]    = useState(450000);
  const [isRefi,   setIsRefi]   = useState(false);
  const { items, total } = calcClosingCosts(price, isRefi);

  return (
    <div className="p-7 max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Financial Tools</div>
        <h1 className="font-serif text-4xl text-stone">Closing Cost Estimator</h1>
        <p className="text-warm text-[15px] mt-2">Estimate your closing costs in Georgia. Actual costs vary by lender, title company, and transaction specifics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <h3 className="font-semibold text-stone mb-4">Transaction Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Purchase Price</label>
                <input type="number" value={price} onChange={e => setPrice(+e.target.value)} step={5000}
                  className="w-full h-11 px-4 rounded-[8px] border-[1.5px] border-border bg-sand text-[14px] text-stone outline-none focus:border-tc font-sans" />
              </div>
              <div className="flex gap-3">
                {[
                  { val: false, label: '🏠 Purchase' },
                  { val: true,  label: '🔄 Refinance' },
                ].map(opt => (
                  <button key={String(opt.val)} onClick={() => setIsRefi(opt.val)}
                    className={`flex-1 h-11 rounded-md border text-[13px] font-semibold cursor-pointer transition-all ${isRefi === opt.val ? 'bg-tc text-white border-tc' : 'border-border text-stone hover:border-tc bg-white'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="p-3 bg-sand rounded text-[12px] text-warm-2 leading-relaxed">
                💡 Estimates assume a 20% down payment, conventional loan, and Georgia rates. Actual costs may vary by 10–15%.
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-md border border-border p-5 shadow-sm">
          <h3 className="font-semibold text-stone mb-4">Cost Breakdown</h3>
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                <span className="text-[13px] text-warm">{item.label}</span>
                <span className="font-semibold text-stone text-[14px]">${item.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-4 pt-4 border-t-2 border-stone">
            <span className="font-bold text-stone text-[15px]">Estimated Total</span>
            <span className="font-serif text-2xl text-tc">${total.toLocaleString()}</span>
          </div>
          <div className="text-[11px] text-warm-2 mt-2">
            ~{((total / price) * 100).toFixed(1)}% of purchase price
          </div>
        </div>
      </div>

      <div className="mt-6 bg-gradient-to-br from-stone to-stone-2 rounded-xl p-6 text-center">
        <p className="text-white/80 text-[14px] mb-4">Have questions about closing costs in Georgia? Satish can connect you with trusted local title companies and lenders.</p>
        <button onClick={() => navigate('/contact')}
          className="px-7 py-3 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors">
          📞 Talk to Satish
        </button>
      </div>
    </div>
  );
}
