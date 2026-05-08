import { useState, useRef, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import clsx from 'clsx';
import { filterLocationSuggestions, type LocationSuggestion } from '@/utils/locations';

interface Props {
  city: string;
  zip: string;
  onChange: (next: { city: string; zip: string }) => void;
  inputClassName?: string;
  disabled?: boolean;
}

export default function LocationAutocomplete({ city, zip, onChange, inputClassName, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => (zip ? zip : city));
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(zip ? zip : city);
  }, [city, zip]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const applySuggestion = (s: LocationSuggestion) => {
    if (s.kind === 'zip') {
      onChange({ city: '', zip: s.value });
      setDraft(s.value);
    } else {
      onChange({ city: s.value, zip: '' });
      setDraft(s.value);
    }
    setOpen(false);
  };

  const suggestions = filterLocationSuggestions(draft, 8);

  const handleBlur = () => {
    window.setTimeout(() => setOpen(false), 120);
    const t = draft.trim();
    if (/^\d{5}(-\d{4})?$/.test(t)) {
      onChange({ city: '', zip: t.slice(0, 5) });
    } else if (t) {
      onChange({ city: t, zip: '' });
    }
  };

  return (
    <div ref={boxRef} className="relative">
      <div className="relative">
        <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-2 pointer-events-none" />
        <input
          type="text"
          value={draft}
          disabled={disabled}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleBlur();
            }
          }}
          placeholder="City or ZIP"
          autoComplete="off"
          className={clsx(inputClassName, 'pl-9')}
        />
      </div>
      {open && suggestions.length > 0 && !disabled && (
        <ul
          className="absolute z-50 mt-1 w-full max-h-56 overflow-auto rounded-md border border-border bg-white py-1 shadow-md"
          role="listbox"
        >
          {suggestions.map((s) => (
            <li key={`${s.kind}-${s.value}`}>
              <button
                type="button"
                className="w-full text-left px-3 py-2 text-[13px] text-stone hover:bg-sand flex flex-col gap-0.5 border-none bg-transparent cursor-pointer font-sans"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applySuggestion(s)}
              >
                <span className="font-medium">{s.label}</span>
                <span className="text-[11px] text-warm-2">{s.kind === 'zip' ? 'ZIP code' : 'City'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
