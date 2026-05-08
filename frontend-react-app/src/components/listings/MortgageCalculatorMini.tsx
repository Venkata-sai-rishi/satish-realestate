import { memo, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  listPrice: number | null;
}

function MortgageCalculatorMiniInner({ listPrice }: Props) {
  const navigate = useNavigate();
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(30);

  const breakdown = useMemo(() => {
    if (!listPrice || listPrice <= 0) return null;
    const down = (listPrice * downPct) / 100;
    const principal = Math.max(0, listPrice - down);
    const r = rate / 100 / 12;
    const n = years * 12;
    const pmt =
      r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const tax = listPrice * 0.012 / 12;
    const ins = listPrice * 0.005 / 12;
    const total = pmt + tax + ins;
    return { pmt, tax, ins, total, down };
  }, [listPrice, downPct, rate, years]);

  if (!listPrice) {
    return <p className="text-[13px] text-warm">Contact for pricing details.</p>;
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div>
          <label className="ds-label">Down %</label>
          <select
            className="ds-input h-10 text-[13px]"
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
          >
            {[5, 10, 15, 20, 25, 30].map((p) => (
              <option key={p} value={p}>
                {p}%
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="ds-label">Rate %</label>
          <input
            type="number"
            step={0.125}
            min={0}
            max={20}
            className="ds-input h-10 text-[13px]"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="ds-label">Term</label>
          <select
            className="ds-input h-10 text-[13px]"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
          >
            {[15, 20, 30].map((y) => (
              <option key={y} value={y}>
                {y} yr
              </option>
            ))}
          </select>
        </div>
      </div>

      {breakdown && (
        <>
          <div className="font-serif text-3xl text-stone mb-1">
            ${Math.round(breakdown.total).toLocaleString()}
            <span className="text-[14px] text-warm-2 font-sans">/mo</span>
          </div>
          <div className="text-[11px] text-warm-2 mb-3">
            Est. P&amp;I, tax &amp; insurance — not a loan offer.
          </div>
          <div className="space-y-1.5">
            {(
              [
                ['Principal & Interest', breakdown.pmt],
                ['Property Tax', breakdown.tax],
                ['Insurance', breakdown.ins],
              ] as const
            ).map(([l, v]) => (
              <div key={l} className="flex justify-between text-[12px]">
                <span className="text-warm">{l}</span>
                <span className="font-semibold text-stone">${Math.round(v).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <button
        type="button"
        onClick={() => navigate('/mortgage-calculator')}
        className="mt-3 w-full py-2.5 border border-border text-[12px] font-semibold text-warm rounded-md hover:border-tc hover:text-tc cursor-pointer bg-white transition-all"
      >
        Open full calculator
      </button>
    </div>
  );
}

const MortgageCalculatorMini = memo(MortgageCalculatorMiniInner);
export default MortgageCalculatorMini;
