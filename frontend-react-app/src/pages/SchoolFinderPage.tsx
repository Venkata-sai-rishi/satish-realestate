// src/pages/SchoolFinderPage.tsx

import { useState, useEffect } from 'react';
import { contentService } from '@/services/contentService';
import { useScrollTop } from '@/hooks';
import type { School } from '@/types';
import { ExternalLink, Phone, Loader2 } from 'lucide-react';
import clsx from 'clsx';

const TYPE_LABELS: Record<string,string> = {
  elementary: 'Elementary',
  middle:     'Middle',
  high:       'High School',
  private:    'Private',
  charter:    'Charter',
};

const TYPE_EMOJI: Record<string,string> = {
  elementary: '🏫',
  middle:     '📚',
  high:       '🎓',
  private:    '⭐',
  charter:    '🌟',
};

export default function SchoolFinderPage() {
  useScrollTop();
  const [schools,  setSchools]  = useState<School[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [type,     setType]     = useState<string>('');
  const [county,   setCounty]   = useState('Forsyth');

  useEffect(() => {
    setLoading(true);
    contentService.getSchools({ county: county || undefined, type: type || undefined })
      .then(data => setSchools(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [county, type]);

  const types = ['','elementary','middle','high','private','charter'];

  return (
    <div className="p-7 pb-0">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Education</div>
        <h1 className="font-serif text-4xl text-stone mb-2">School Finder</h1>
        <p className="text-warm text-[15px]">North Atlanta is home to some of Georgia's top-rated public and private schools. Find the right fit for your family.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 p-4 bg-white rounded-md border border-border">
        <div>
          <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1.5">County</span>
          <div className="flex gap-2">
            {['Forsyth','Fulton','Cherokee','Hall'].map(c => (
              <button key={c} onClick={() => setCounty(c)}
                className={clsx('px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer transition-all',
                  county === c ? 'bg-tc text-white border-tc' : 'border-border text-warm hover:border-tc hover:text-tc bg-white')}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1.5">Type</span>
          <div className="flex gap-2 flex-wrap">
            {types.map(t => (
              <button key={t} onClick={() => setType(t)}
                className={clsx('px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer transition-all',
                  type === t ? 'bg-tc text-white border-tc' : 'border-border text-warm hover:border-tc hover:text-tc bg-white')}>
                {t ? TYPE_LABELS[t] : 'All Types'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-tc" />
        </div>
      ) : schools.length === 0 ? (
        // Informational placeholder when no CMS data yet
        <div className="space-y-4">
          <div className="p-5 bg-blue-50 border border-blue-200 rounded-md text-blue-800 text-[14px]">
            <strong>ℹ️ School data is managed in the Admin Panel.</strong> Add school records via Admin → Schools.
            Below are the well-known school districts for {county} County.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: 'Forsyth County Schools', type: 'high', rating: '9/10', detail: 'Top-rated district in Georgia. Home to West Forsyth, South Forsyth, Lambert, and North Forsyth High Schools.' },
              { name: 'South Forsyth High School', type: 'high', rating: '9/10', detail: 'Grades 9–12 · Cumming, GA · IB Programme · Award-winning athletics.' },
              { name: 'West Forsyth High School', type: 'high', rating: '9/10', detail: 'Grades 9–12 · Cumming, GA · STEM focus · Top state test scores.' },
              { name: 'Shiloh Point Elementary', type: 'elementary', rating: '10/10', detail: 'Grades K–5 · Cumming, GA · Consistently rated top elementary school in Forsyth County.' },
              { name: 'Liberty Middle School', type: 'middle', rating: '8/10', detail: 'Grades 6–8 · Cumming, GA · Strong academics and extracurriculars.' },
              { name: 'The Cottage School', type: 'private', rating: 'Private', detail: 'Private school serving students with learning disabilities in a supportive environment.' },
            ].map(s => (
              <div key={s.name} className="bg-white rounded-md border border-border p-5 shadow-xs">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{TYPE_EMOJI[s.type] || '🏫'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-stone text-[15px]">{s.name}</h3>
                      <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{s.rating}</span>
                    </div>
                    <span className="text-[11px] bg-sand-2 text-warm-2 px-2 py-0.5 rounded capitalize">{TYPE_LABELS[s.type]}</span>
                    <p className="text-[13px] text-warm mt-2">{s.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schools.map(s => (
            <div key={s.id} className="bg-white rounded-md border border-border p-5 shadow-xs hover:shadow-md transition-all">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl">{TYPE_EMOJI[s.schoolType] || '🏫'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-stone text-[15px]">{s.name}</h3>
                      {s.greatschoolsRating && (
                        <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                          {s.greatschoolsRating}/10 GS
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap mb-2">
                      <span className="text-[11px] bg-sand-2 text-warm-2 px-2 py-0.5 rounded capitalize">{TYPE_LABELS[s.schoolType]}</span>
                      {s.grades && <span className="text-[11px] bg-sand-2 text-warm-2 px-2 py-0.5 rounded">Grades {s.grades}</span>}
                      {s.district && <span className="text-[11px] text-warm-2">{s.district}</span>}
                    </div>
                    {s.description && <p className="text-[13px] text-warm line-clamp-2">{s.description}</p>}

                    {s.notablePrograms?.length > 0 && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {s.notablePrograms.map((p, i) => (
                          <span key={i} className="text-[10px] bg-tc-light text-tc px-2 py-0.5 rounded-full font-medium">{p}</span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-3 mt-3">
                      {s.websiteUrl && (
                        <a href={s.websiteUrl} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[12px] text-tc hover:underline">
                          <ExternalLink size={11} /> Website
                        </a>
                      )}
                      {s.phone && (
                        <a href={`tel:${s.phone}`} className="flex items-center gap-1 text-[12px] text-warm hover:text-tc">
                          <Phone size={11} /> {s.phone}
                        </a>
                      )}
                      {s.studentCount && (
                        <span className="text-[11px] text-warm-2">👥 {s.studentCount.toLocaleString()} students</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="h-8" />
    </div>
  );
}
