// src/pages/RentVsBuyPage.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useScrollTop } from '@/hooks';
import { formatPriceFull } from '@/utils';

export default function RentVsBuyPage() {
  useScrollTop();
  const navigate = useNavigate();
  const [v, setV] = useState({
    homePrice:    450000,
    downPct:      20,
    rate:         7.0,
    propertyTax:  1.2,
    maintenance:  1.0,
    appreciation: 3.5,
    monthlyRent:  2200,
    rentIncrease: 3.0,
    years:        7,
    investReturn: 7.0,
  });

  const set = (k: keyof typeof v, val: number) => setV(p => ({ ...p, [k]: val }));

  // Buy scenario
  const principal    = v.homePrice * (1 - v.downPct / 100);
  const downPayment  = v.homePrice * v.downPct / 100;
  const monthlyRate  = v.rate / 100 / 12;
  const months       = v.years * 12;
  const mortgage     = monthlyRate
    ? (principal * monthlyRate * Math.pow(1 + monthlyRate, 360)) / (Math.pow(1 + monthlyRate, 360) - 1)
    : principal / 360;
  const monthlyTax   = (v.homePrice * v.propertyTax / 100) / 12;
  const monthlyMaint = (v.homePrice * v.maintenance / 100) / 12;
  const totalMonthly = mortgage + monthlyTax + monthlyMaint;
  const futureValue  = v.homePrice * Math.pow(1 + v.appreciation / 100, v.years);

  // Equity estimate (simplified)
  let balance = principal;
  for (let i = 0; i < months; i++) {
    const interest = balance * monthlyRate;
    balance = balance - (mortgage - interest);
  }
  const equity = futureValue - Math.max(0, balance);

  const totalBuyCosts = totalMonthly * months + downPayment;
  const netBuyCost    = totalBuyCosts - equity;

  // Rent scenario
  let totalRentCost = 0;
  let currentRent   = v.monthlyRent;
  for (let y = 0; y < v.years; y++) {
    totalRentCost += currentRent * 12;
    currentRent   *= (1 + v.rentIncrease / 100);
  }
  // Opportunity cost of down payment
  const opportunityCost = downPayment * (Math.pow(1 + v.investReturn / 100, v.years) - 1);
  const netRentCost     = totalRentCost - opportunityCost;

  const buyWins   = netBuyCost < netRentCost;
  const savings   = Math.abs(netBuyCost - netRentCost);

  const inp = 'w-full h-11 px-4 rounded-[8px] border-[1.5px] border-border bg-sand text-[14px] text-stone outline-none focus:border-tc focus:bg-white transition-all font-sans';
  const lbl = 'block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5';

  return (
    <div className="p-7 max-w-5xl mx-auto">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Financial Tools</div>
        <h1 className="font-serif text-4xl text-stone">Rent vs. Buy Calculator</h1>
        <p className="text-warm text-[15px] mt-2">Compare the true cost of renting versus buying over your planned time horizon.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="space-y-4">
          {/* Buy inputs */}
          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <h3 className="font-semibold text-stone mb-4 flex items-center gap-2"><span className="text-lg">🏠</span> Buying Scenario</h3>
            <div className="space-y-3">
              <div>
                <label className={lbl}>Home Price</label>
                <input type="number" value={v.homePrice} onChange={e => set('homePrice', +e.target.value)} className={inp} step={5000} />
              </div>
              <div>
                <label className={lbl}>Down Payment: {v.downPct}%</label>
                <input type="range" min={3} max={50} value={v.downPct} onChange={e => set('downPct', +e.target.value)} className="w-full accent-tc" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={lbl}>Interest Rate (%)</label>
                  <input type="number" value={v.rate} onChange={e => set('rate', +e.target.value)} step={0.125} className={inp} />
                </div>
                <div>
                  <label className={lbl}>Appreciation (%/yr)</label>
                  <input type="number" value={v.appreciation} onChange={e => set('appreciation', +e.target.value)} step={0.1} className={inp} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={lbl}>Property Tax (%/yr)</label>
                  <input type="number" value={v.propertyTax} onChange={e => set('propertyTax', +e.target.value)} step={0.1} className={inp} />
                </div>
                <div>
                  <label className={lbl}>Maintenance (%/yr)</label>
                  <input type="number" value={v.maintenance} onChange={e => set('maintenance', +e.target.value)} step={0.1} className={inp} />
                </div>
              </div>
            </div>
          </div>

          {/* Rent inputs */}
          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <h3 className="font-semibold text-stone mb-4 flex items-center gap-2"><span className="text-lg">🏢</span> Renting Scenario</h3>
            <div className="space-y-3">
              <div>
                <label className={lbl}>Monthly Rent</label>
                <input type="number" value={v.monthlyRent} onChange={e => set('monthlyRent', +e.target.value)} className={inp} step={50} />
              </div>
              <div>
                <label className={lbl}>Annual Rent Increase (%)</label>
                <input type="number" value={v.rentIncrease} onChange={e => set('rentIncrease', +e.target.value)} step={0.5} className={inp} />
              </div>
              <div>
                <label className={lbl}>Investment Return on Down Payment (%/yr)</label>
                <input type="number" value={v.investReturn} onChange={e => set('investReturn', +e.target.value)} step={0.5} className={inp} />
              </div>
            </div>
          </div>

          {/* Time horizon */}
          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <h3 className="font-semibold text-stone mb-3">Time Horizon</h3>
            <div className="flex gap-2">
              {[3,5,7,10,15,20].map(y => (
                <button key={y} onClick={() => set('years', y)}
                  className={`flex-1 h-10 rounded-md border text-[13px] font-semibold cursor-pointer transition-all ${v.years === y ? 'bg-tc text-white border-tc' : 'border-border text-stone hover:border-tc bg-white'}`}>
                  {y}yr
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {/* Winner banner */}
          <motion.div key={buyWins ? 'buy' : 'rent'} initial={{ scale: 0.97 }} animate={{ scale: 1 }}
            className={`rounded-xl p-6 text-white text-center shadow-lg ${buyWins ? 'bg-tc' : 'bg-stone'}`}>
            <div className="text-[12px] font-bold tracking-[2px] uppercase opacity-75 mb-1">Over {v.years} Years</div>
            <div className="font-serif text-4xl mb-1">{buyWins ? '🏠 Buying Wins' : '🏢 Renting Wins'}</div>
            <div className="text-[15px] opacity-90">Save ~{formatPriceFull(savings)}</div>
          </motion.div>

          {/* Breakdown */}
          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <h4 className="font-semibold text-stone mb-4">Cost Breakdown ({v.years} years)</h4>
            <div className="space-y-4">
              {/* Buy */}
              <div className="p-4 bg-sand rounded-md border border-border">
                <div className="font-semibold text-stone mb-2">🏠 Buying</div>
                <div className="space-y-1.5">
                  {[
                    ['Monthly Payment (PITI)',   `${formatPriceFull(Math.round(totalMonthly))}/mo`],
                    ['Down Payment',              formatPriceFull(Math.round(downPayment))],
                    ['Total Paid Out',            formatPriceFull(Math.round(totalBuyCosts))],
                    ['Home Equity Built',         formatPriceFull(Math.round(equity))],
                    ['Net Cost After Equity',     formatPriceFull(Math.round(netBuyCost))],
                  ].map(([l,val]) => (
                    <div key={String(l)} className="flex justify-between text-[13px]">
                      <span className="text-warm">{l}</span>
                      <span className="font-semibold text-stone">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rent */}
              <div className="p-4 bg-sand rounded-md border border-border">
                <div className="font-semibold text-stone mb-2">🏢 Renting</div>
                <div className="space-y-1.5">
                  {[
                    ['Starting Rent',              `${formatPriceFull(v.monthlyRent)}/mo`],
                    ['Total Rent Paid',             formatPriceFull(Math.round(totalRentCost))],
                    ['Down Payment Invested',       formatPriceFull(Math.round(downPayment))],
                    ['Investment Growth',           formatPriceFull(Math.round(opportunityCost))],
                    ['Net Cost After Investment',   formatPriceFull(Math.round(netRentCost))],
                  ].map(([l,val]) => (
                    <div key={String(l)} className="flex justify-between text-[13px]">
                      <span className="text-warm">{l}</span>
                      <span className="font-semibold text-stone">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-[12px] text-amber-800">
            ⚠️ This calculator provides estimates for educational purposes. Results vary based on market conditions, tax situations, and personal finances. Consult a financial advisor for personalized guidance.
          </div>

          <button onClick={() => navigate('/contact')}
            className="w-full py-3 bg-tc text-white rounded-md font-bold text-[14px] border-none cursor-pointer hover:bg-tc-2 transition-colors shadow-[0_2px_8px_rgba(181,69,27,.22)]">
            📞 Discuss Your Options with Satish
          </button>
        </div>
      </div>
    </div>
  );
}
