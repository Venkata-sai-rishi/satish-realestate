// src/components/common/Pagination.tsx

import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page:       number;
  totalPages: number;
  total:      number;
  perPage:    number;
  onChange:   (page: number) => void;
}

export default function Pagination({ page, totalPages, total, perPage, onChange }: Props) {
  if (totalPages <= 1) return null;

  const start = (page - 1) * perPage + 1;
  const end   = Math.min(page * perPage, total);

  // Build page window — show up to 7 page buttons
  const getPages = (): (number | '...')[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | '...')[] = [1];
    if (page > 3) pages.push('...');
    for (let p = Math.max(2, page - 1); p <= Math.min(totalPages - 1, page + 1); p++) {
      pages.push(p);
    }
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  const btnBase = 'h-9 min-w-[36px] px-2.5 flex items-center justify-center rounded-[7px] text-[13px] font-medium border transition-all cursor-pointer';

  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t border-border flex-wrap gap-3">
      <p className="text-[13px] text-warm">
        Showing <strong className="text-stone">{start}–{end}</strong> of{' '}
        <strong className="text-stone">{total.toLocaleString()}</strong> listings
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className={clsx(btnBase, 'border-border text-warm hover:border-tc hover:text-tc disabled:opacity-30 disabled:cursor-not-allowed')}
        >
          <ChevronLeft size={15} />
        </button>

        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className="px-1 text-warm-2 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p as number)}
              className={clsx(
                btnBase,
                page === p
                  ? 'bg-tc text-white border-tc shadow-[0_2px_8px_rgba(181,69,27,.25)]'
                  : 'border-border text-stone hover:border-tc hover:text-tc bg-white'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onChange(page + 1)}
          disabled={page === totalPages}
          className={clsx(btnBase, 'border-border text-warm hover:border-tc hover:text-tc disabled:opacity-30 disabled:cursor-not-allowed')}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
