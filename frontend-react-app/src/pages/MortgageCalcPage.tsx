// src/pages/MortgageCalcPage.tsx

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { calcMortgage } from '@/utils';
import { formatPriceFull } from '@/utils';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useScrollTop } from '@/hooks';

export default function MortgageCalcPage() {
  useScrollTop();
  const navigate = useNavigate();
  const [vals, setVals] = useState({ price: 450000, down: 20, rate: 7.0, years: 30, tax: 1.2, insurance: 0.5 });

  const set = (k: keyof typeof vals, v: number) => setVals(prev => ({ ...prev, [k]: v }));
  const result = calcMortgage(vals.price, vals.down, vals.rate, vals.years, vals.tax, vals.insurance);

  const pieData = [
    { name: 'Principal & Interest', value: result.monthly.piPayment, color: '#b5451b' },
    { name: 'Property Tax',          value: result.monthly.tax,       color: '#78716c' },
    { name: 'Insurance',             value: result.monthly.insurance, color: '#a8a29e' },
    { name: 'PMI',                   value: result.monthly.pmi,       color: '#d6d3d1' },
  ].filter(d => d.value > 0);

  const inp = 'w-full h-11 px-4 rounded-[8px] border-[1.5px] border-border bg-sand text-[14px] text-stone outline-none focus:border-tc focus:bg-white transition-all font-sans';
  const lbl = 'block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5';

  return (
    <div className="p-7 max-w-5xl mx-auto">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Financial Tools</div>
        <h1 className="font-serif text-4xl text-stone">Mortgage Calculator</h1>
        <p className="text-warm text-[15px] mt-2">Estimate your monthly payment with taxes, insurance, and PMI.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="bg-white rounded-md border border-border p-6 shadow-sm space-y-4">
          <div>
            <label className={lbl}>Home Price</label>
            <input type="number" value={vals.price} onChange={e => set('price', +e.target.value)} className={inp} step={1000} />
          </div>
          <div>
            <label className={lbl}>Down Payment: {vals.down}% (${((vals.price * vals.down) / 100).toLocaleString()})</label>
            <input type="range" min={3} max={50} value={vals.down} onChange={e => set('down', +e.target.value)} className="w-full accent-tc" />
            {vals.down < 20 && <p className="text-[11px] text-amber-600 mt-1">⚠️ PMI applies for down payments under 20%</p>}
          </div>
          <div>
            <label className={lbl}>Interest Rate: {vals.rate}%</label>
            <input type="range" min={3} max={12} step={0.125} value={vals.rate} onChange={e => set('rate', +e.target.value)} className="w-full accent-tc" />
          </div>
          <div>
            <label className={lbl}>Loan Term</label>
            <div className="flex gap-2">
              {[10,15,20,30].map(y => (
                <button key={y} onClick={() => set('years', y)}
                  className={`flex-1 h-10 rounded-md border text-[13px] font-semibold cursor-pointer transition-all ${vals.years === y ? 'bg-tc text-white border-tc' : 'border-border text-stone hover:border-tc bg-white'}`}>
                  {y}yr
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl}>Property Tax Rate (%)</label>
              <input type="number" value={vals.tax} onChange={e => set('tax', +e.target.value)} step={0.1} className={inp} />
            </div>
            <div>
              <label className={lbl}>Insurance Rate (%)</label>
              <input type="number" value={vals.insurance} onChange={e => set('insurance', +e.target.value)} step={0.1} className={inp} />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          <motion.div key={result.monthlyPayment} initial={{ scale: 0.97 }} animate={{ scale: 1 }}
            className="bg-tc rounded-xl p-6 text-white text-center shadow-lg">
            <div className="text-[12px] font-bold tracking-[2px] uppercase opacity-75 mb-2">Estimated Monthly Payment</div>
            <div className="font-serif text-6xl mb-1">${result.monthlyPayment.toLocaleString()}</div>
            <div className="text-[13px] opacity-75">Per month · {vals.years}-year fixed</div>
          </motion.div>

          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {pieData.map(item => (
                <div key={item.name} className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-warm">{item.name}</span>
                  </div>
                  <span className="font-semibold text-stone">${item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <h4 className="font-semibold text-stone mb-3">Loan Summary</h4>
            <div className="space-y-2">
              {[
                ['Loan Amount',    formatPriceFull(result.principal)],
                ['Total Interest', formatPriceFull(result.totalInterest)],
                ['Total Cost',     formatPriceFull(result.totalPayment + (vals.price - result.principal))],
              ].map(([l,v]) => (
                <div key={String(l)} className="flex justify-between text-[13px]">
                  <span className="text-warm">{l}</span>
                  <span className="font-semibold text-stone">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => navigate('/contact')}
            className="w-full py-3 bg-tc text-white rounded-md font-bold text-[14px] border-none cursor-pointer hover:bg-tc-2 transition-colors shadow-[0_2px_8px_rgba(181,69,27,.22)]">
            📞 Talk to Satish About Financing
          </button>
        </div>
      </div>
    </div>
  );
}
