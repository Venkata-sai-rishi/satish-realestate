// src/pages/ContractsPage.tsx

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, CheckCircle, Clock, X, PenLine, Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

interface Contract {
  id: string;
  title: string;
  property: string;
  type: 'Purchase Agreement' | 'Listing Agreement' | 'Disclosure' | 'Addendum';
  status: 'pending' | 'signed' | 'review';
  date: string;
  pages: number;
}

const MOCK_CONTRACTS: Contract[] = [
  {
    id: '1',
    title: 'Purchase & Sale Agreement',
    property: '123 Maple Creek Dr, Cumming, GA 30041',
    type: 'Purchase Agreement',
    status: 'pending',
    date: '2026-05-02',
    pages: 12,
  },
  {
    id: '2',
    title: 'Seller Disclosure Form',
    property: '456 Longleaf Pine Ln, Alpharetta, GA 30022',
    type: 'Disclosure',
    status: 'review',
    date: '2026-04-28',
    pages: 4,
  },
  {
    id: '3',
    title: 'Buyer Representation Agreement',
    property: 'General Representation',
    type: 'Listing Agreement',
    status: 'signed',
    date: '2026-04-15',
    pages: 3,
  },
];

const statusConfig = {
  pending:  { label: 'Awaiting Signature', color: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' },
  review:   { label: 'Under Review',       color: 'bg-blue-50 text-blue-700 border-blue-200',   dot: 'bg-blue-400' },
  signed:   { label: 'Signed',             color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-400' },
};

function ESignModal({ contract, onClose, onSigned }: { contract: Contract; onClose: () => void; onSigned: () => void }) {
  const canvasRef        = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasSig, setHasSig]   = useState(false);
  const [agreed, setAgreed]   = useState(false);
  const [loading, setLoading] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const t = e.touches[0];
      return { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setDrawing(true);
    const pos = getPos(e);
    lastPos.current = pos;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) { ctx.beginPath(); ctx.moveTo(pos.x, pos.y); }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    const pos = getPos(e);
    if (ctx && lastPos.current) {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      setHasSig(true);
    }
    lastPos.current = pos;
  };

  const endDraw = () => { setDrawing(false); lastPos.current = null; };

  const clearSig = () => {
    const ctx = canvasRef.current?.getContext('2d');
    const canvas = canvasRef.current;
    if (ctx && canvas) { ctx.clearRect(0, 0, canvas.width, canvas.height); }
    setHasSig(false);
  };

  const handleSign = async () => {
    if (!hasSig || !agreed) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    toast.success('Document signed successfully!');
    onSigned();
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-stone/60 backdrop-blur-sm z-[900]"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-[901] flex items-center justify-center p-4 pointer-events-none"
      >
        <div className="pointer-events-auto w-full max-w-[560px] bg-white rounded-[20px] shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
          <div className="h-1.5 bg-gradient-to-r from-tc via-tc-2 to-tc-3 flex-shrink-0" />

          <div className="p-6 flex-1 overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-serif text-[22px] text-stone">E-Sign Document</h2>
                <p className="text-[12.5px] text-warm mt-0.5">{contract.title}</p>
              </div>
              <button onClick={onClose} className="p-1.5 text-warm hover:text-stone rounded-lg hover:bg-sand transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Document summary */}
            <div className="bg-sand border border-border rounded-[12px] p-4 mb-5 text-[13px]">
              <div className="flex items-center gap-2 text-stone font-semibold mb-1.5">
                <FileText size={14} className="text-tc" />
                {contract.title}
              </div>
              <p className="text-warm">{contract.property}</p>
              <div className="flex items-center gap-4 mt-2 text-[12px] text-warm-2">
                <span>{contract.pages} pages</span>
                <span>·</span>
                <span>{contract.type}</span>
              </div>
            </div>

            {/* Signature pad */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[12px] font-semibold text-stone uppercase tracking-[1.2px]">
                  Draw Your Signature
                </label>
                {hasSig && (
                  <button onClick={clearSig} className="text-[12px] text-warm hover:text-tc transition-colors">
                    Clear
                  </button>
                )}
              </div>
              <div className="border-2 border-dashed border-border rounded-[12px] overflow-hidden bg-sand hover:border-tc/40 transition-colors">
                <canvas
                  ref={canvasRef}
                  width={500}
                  height={130}
                  className="w-full touch-none cursor-crosshair"
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={endDraw}
                />
                {!hasSig && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-[12.5px] text-warm-3 italic">Sign here with your mouse or finger</p>
                  </div>
                )}
              </div>
              <div className="relative -top-[130px] left-0 w-full flex items-center justify-center pointer-events-none h-[130px]">
                {!hasSig && (
                  <p className="text-[12.5px] text-warm-3 italic">Sign here with your mouse or finger</p>
                )}
              </div>
            </div>

            {/* Agreement checkbox */}
            <label className="flex items-start gap-3 cursor-pointer mb-6">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 accent-[#b5451b] w-4 h-4 flex-shrink-0"
              />
              <span className="text-[12.5px] text-warm leading-relaxed">
                I agree that my electronic signature is legally binding and I have reviewed the document in full.
              </span>
            </label>

            {/* Actions */}
            <div className="flex gap-2.5">
              <button
                onClick={onClose}
                className="flex-1 py-3 border border-border rounded-[10px] text-[13px] font-semibold text-warm hover:bg-sand transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSign}
                disabled={!hasSig || !agreed || loading}
                className="flex-1 py-3 bg-tc text-white rounded-[10px] text-[13px] font-semibold flex items-center justify-center gap-2 shadow-[0_2px_12px_rgba(181,69,27,.28)] hover:bg-tc-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <><PenLine size={14} /> Sign Document</>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>(MOCK_CONTRACTS);
  const [signing, setSigning]     = useState<Contract | null>(null);

  const handleSigned = (id: string) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'signed' } : c))
    );
  };

  const pending = contracts.filter((c) => c.status !== 'signed');
  const signed  = contracts.filter((c) => c.status === 'signed');

  return (
    <>
      <div className="flex-1 overflow-y-auto bg-sand p-6 md:p-8">
        <div className="max-w-3xl mx-auto">

          {/* Header */}
          <motion.div {...fade(0)} className="mb-8">
            <p className="text-[11px] font-semibold tracking-[2px] uppercase text-warm-2 mb-1">My Account</p>
            <h1 className="font-serif text-[32px] text-stone leading-tight">Contracts & Documents</h1>
            <p className="text-[13.5px] text-warm mt-1.5">
              Review and e-sign your real estate documents securely.
            </p>
          </motion.div>

          {/* Pending */}
          {pending.length > 0 && (
            <motion.div {...fade(0.06)} className="mb-8">
              <h2 className="font-serif text-[18px] text-stone mb-3 flex items-center gap-2">
                <Clock size={16} className="text-amber-500" />
                Action Required ({pending.length})
              </h2>
              <div className="flex flex-col gap-3">
                {pending.map((c, i) => {
                  const s = statusConfig[c.status];
                  return (
                    <motion.div key={c.id} {...fade(0.1 + i * 0.05)}>
                      <div className="bg-white border border-border rounded-[14px] p-5 hover:shadow-sm transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-9 h-9 rounded-[10px] bg-tc-light border border-tc-border flex items-center justify-center flex-shrink-0 mt-0.5">
                              <FileText size={15} className="text-tc" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[14px] font-semibold text-stone truncate">{c.title}</p>
                              <p className="text-[12.5px] text-warm mt-0.5 truncate">{c.property}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${s.color}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                                  {s.label}
                                </span>
                                <span className="text-[11.5px] text-warm-2">{c.pages}p · {c.type}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => toast('Document preview coming soon.')}
                              className="p-2 text-warm hover:text-stone hover:bg-sand rounded-lg transition-all"
                              title="Preview"
                            >
                              <Eye size={15} />
                            </button>
                            {c.status === 'pending' && (
                              <button
                                onClick={() => setSigning(c)}
                                className="flex items-center gap-1.5 px-4 py-2 bg-tc text-white rounded-[8px] text-[12.5px] font-semibold hover:bg-tc-2 transition-all shadow-[0_2px_8px_rgba(181,69,27,.2)]"
                              >
                                <PenLine size={13} />
                                E-Sign
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Signed */}
          {signed.length > 0 && (
            <motion.div {...fade(0.18)}>
              <h2 className="font-serif text-[18px] text-stone mb-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-500" />
                Completed ({signed.length})
              </h2>
              <div className="flex flex-col gap-3">
                {signed.map((c, i) => {
                  const s = statusConfig[c.status];
                  return (
                    <motion.div key={c.id} {...fade(0.22 + i * 0.04)}>
                      <div className="bg-white border border-border rounded-[14px] p-5 opacity-80 hover:opacity-100 transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-9 h-9 rounded-[10px] bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <CheckCircle size={15} className="text-emerald-500" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[14px] font-semibold text-stone truncate">{c.title}</p>
                              <p className="text-[12.5px] text-warm mt-0.5 truncate">{c.property}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${s.color}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                                  {s.label}
                                </span>
                                <span className="text-[11.5px] text-warm-2">
                                  Signed {new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => toast('Download coming soon.')}
                            className="p-2 text-warm hover:text-stone hover:bg-sand rounded-lg transition-all flex-shrink-0"
                            title="Download"
                          >
                            <Download size={15} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {contracts.length === 0 && (
            <motion.div {...fade(0.1)} className="text-center py-16">
              <div className="w-14 h-14 rounded-[16px] bg-sand border border-border flex items-center justify-center mx-auto mb-4">
                <FileText size={22} className="text-warm-2" />
              </div>
              <h3 className="font-serif text-[20px] text-stone mb-2">No contracts yet</h3>
              <p className="text-[13.5px] text-warm">Documents shared by Satish will appear here.</p>
            </motion.div>
          )}
        </div>
      </div>

      {signing && (
        <ESignModal
          contract={signing}
          onClose={() => setSigning(null)}
          onSigned={() => handleSigned(signing.id)}
        />
      )}
    </>
  );
}
