// src/components/forms/ValuationForm.tsx

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { leadService } from '@/services/leadService';
import { CheckCircle, ChevronRight, Loader2 } from 'lucide-react';
import type { ValuationFormData } from '@/types';
import clsx from 'clsx';

const schema = z.object({
  firstName:       z.string().min(1,'Required'),
  lastName:        z.string().min(1,'Required'),
  email:           z.string().email('Invalid email'),
  phone:           z.string().optional(),
  propertyAddress: z.string().min(5,'Enter full address'),
  city:            z.string().min(1,'Required'),
  state:           z.string().optional(),
  zip:             z.string().min(5,'Invalid ZIP'),
  bedrooms:        z.coerce.number().optional(),
  bathrooms:       z.coerce.number().optional(),
  sqft:            z.coerce.number().optional(),
  yearBuilt:       z.coerce.number().optional(),
  propertyType:    z.string().optional(),
  conditionRating: z.coerce.number().min(1).max(5).optional(),
  hasPool:         z.boolean().optional(),
  hasGarage:       z.boolean().optional(),
  recentUpdates:   z.string().optional(),
  timeline:        z.string().optional(),
  fax:             z.string().optional(),
});

export default function ValuationForm({ onSuccess }: { onSuccess?: () => void }) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, watch, trigger, formState: { errors, isSubmitting } } = useForm<ValuationFormData>({
    resolver: zodResolver(schema),
    defaultValues: { state: 'GA', hasPool: false, hasGarage: false, timeline: 'just_curious', fax: '' },
  });

  const inp = (err?: boolean) =>
    `w-full h-11 px-4 rounded-[8px] border-[1.5px] text-[14px] font-sans text-stone outline-none transition-all
     ${err ? 'border-red-400 bg-red-50' : 'border-border bg-sand focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.07)]'}`;

  const nextStep = async () => {
    const fields = step === 1
      ? ['firstName','lastName','email','propertyAddress','city','zip'] as const
      : ['bedrooms','bathrooms','sqft'] as const;
    const ok = await trigger(fields);
    if (ok) setStep(s => s + 1);
  };

  const onSubmit = async (data: ValuationFormData) => {
    try {
      await leadService.submitValuation(data);
      setSubmitted(true);
      onSuccess?.();
    } catch {
      toast.error('Unable to submit. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-8">
        <CheckCircle size={52} className="text-green-500 mx-auto mb-4" />
        <h3 className="font-serif text-2xl text-stone mb-2">Valuation Request Received!</h3>
        <p className="text-warm text-[15px] max-w-sm mx-auto">
          Satish will prepare your complimentary home value report within 24 hours and reach out to discuss.
        </p>
      </div>
    );
  }

  const conditionLabels = ['Poor','Fair','Good','Very Good','Excellent'];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 relative">
      <input
        type="text"
        {...register('fax')}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -left-[9999px] h-0 w-0 opacity-0 pointer-events-none"
      />
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1,2,3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={clsx(
              'w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-all',
              step === s ? 'bg-tc text-white shadow-[0_2px_8px_rgba(181,69,27,.25)]' : step > s ? 'bg-green-500 text-white' : 'bg-sand-3 text-warm-2'
            )}>
              {step > s ? '✓' : s}
            </div>
            <span className={clsx('text-[12px] font-medium hidden sm:block', step === s ? 'text-stone' : 'text-warm-2')}>
              {['Your Info','Property Details','Timeline'][s-1]}
            </span>
            {s < 3 && <div className="w-6 h-px bg-border" />}
          </div>
        ))}
      </div>

      {/* Step 1 — Contact info */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="font-serif text-xl text-stone">Your Contact Information</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">First Name *</label>
              <input {...register('firstName')} className={inp(!!errors.firstName)} />
              {errors.firstName && <p className="text-[11px] text-red-500 mt-0.5">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Last Name *</label>
              <input {...register('lastName')} className={inp(!!errors.lastName)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Email *</label>
              <input {...register('email')} type="email" className={inp(!!errors.email)} />
              {errors.email && <p className="text-[11px] text-red-500 mt-0.5">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Phone</label>
              <input {...register('phone')} type="tel" className={inp()} placeholder="(678) 000-0000" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Property Address *</label>
            <input {...register('propertyAddress')} className={inp(!!errors.propertyAddress)} placeholder="123 Oak Street" />
            {errors.propertyAddress && <p className="text-[11px] text-red-500 mt-0.5">{errors.propertyAddress.message}</p>}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">City *</label>
              <input {...register('city')} className={inp(!!errors.city)} placeholder="Cumming" />
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">ZIP *</label>
              <input {...register('zip')} className={inp(!!errors.zip)} placeholder="30040" />
            </div>
          </div>
          <button type="button" onClick={nextStep} className="w-full h-12 flex items-center justify-center gap-2 bg-tc text-white rounded-[8px] text-[14px] font-bold border-none cursor-pointer shadow-[0_2px_8px_rgba(181,69,27,.22)] hover:bg-tc-2 transition-all">
            Next: Property Details <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Step 2 — Property details */}
      {step === 2 && (
        <div className="space-y-4">
          <h3 className="font-serif text-xl text-stone">Property Details</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Bedrooms</label>
              <select {...register('bedrooms')} className={inp()}><option value="">—</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n}</option>)}</select>
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Bathrooms</label>
              <select {...register('bathrooms')} className={inp()}><option value="">—</option>{[1,1.5,2,2.5,3,3.5,4,4.5,5].map(n=><option key={n} value={n}>{n}</option>)}</select>
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Sq Ft</label>
              <input {...register('sqft')} type="number" className={inp()} placeholder="2,400" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Year Built</label>
              <input {...register('yearBuilt')} type="number" className={inp()} placeholder="2005" />
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Property Type</label>
              <select {...register('propertyType')} className={inp()}>
                <option value="">—</option>
                <option>Single Family</option><option>Condo</option><option>Townhouse</option><option>Land</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-2">Condition</label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(n => (
                <label key={n} className="flex-1 cursor-pointer">
                  <input {...register('conditionRating')} type="radio" value={n} className="sr-only peer" />
                  <div className="h-10 flex flex-col items-center justify-center rounded-md border border-border peer-checked:border-tc peer-checked:bg-tc-light peer-checked:text-tc transition-all text-[11px] font-medium text-warm hover:border-tc">
                    {'⭐'.repeat(n).slice(0,n === 5 ? 5 : n)}
                  </div>
                </label>
              ))}
            </div>
            <div className="flex justify-between mt-1 text-[10px] text-warm-2 px-1">
              <span>Poor</span><span>Excellent</span>
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('hasPool')} type="checkbox" className="w-4 h-4 accent-tc" />
              <span className="text-[13px] text-stone">Pool</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('hasGarage')} type="checkbox" className="w-4 h-4 accent-tc" />
              <span className="text-[13px] text-stone">Garage</span>
            </label>
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Recent Updates</label>
            <textarea {...register('recentUpdates')} rows={2} className={`${inp()} h-auto py-3 resize-none`} placeholder="New roof 2022, kitchen remodel 2021…" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="flex-1 h-11 border border-border text-stone rounded-[8px] text-[13px] font-medium bg-white hover:border-tc hover:text-tc cursor-pointer transition-all">← Back</button>
            <button type="button" onClick={nextStep} className="flex-2 px-8 h-11 bg-tc text-white rounded-[8px] text-[14px] font-bold border-none cursor-pointer hover:bg-tc-2 transition-all flex items-center gap-2">
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Timeline */}
      {step === 3 && (
        <div className="space-y-4">
          <h3 className="font-serif text-xl text-stone">Your Timeline</h3>
          <p className="text-warm text-[14px]">When are you thinking about selling?</p>
          <div className="space-y-2">
            {[
              { value: 'asap', label: 'As soon as possible', sub: 'Ready to list now' },
              { value: '1_3_months', label: '1–3 Months', sub: 'Planning soon' },
              { value: '3_6_months', label: '3–6 Months', sub: 'Preparing to sell' },
              { value: '6_plus', label: '6+ Months', sub: 'Future planning' },
              { value: 'just_curious', label: 'Just Curious', sub: 'Exploring options' },
            ].map(opt => (
              <label key={opt.value} className="flex items-center gap-3 p-3 rounded-md border border-border cursor-pointer hover:border-tc hover:bg-tc-light transition-all has-[:checked]:border-tc has-[:checked]:bg-tc-light">
                <input {...register('timeline')} type="radio" value={opt.value} className="accent-tc" />
                <div>
                  <div className="text-[14px] font-semibold text-stone">{opt.label}</div>
                  <div className="text-[11px] text-warm-2">{opt.sub}</div>
                </div>
              </label>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setStep(2)} className="flex-1 h-11 border border-border text-stone rounded-[8px] text-[13px] font-medium bg-white hover:border-tc cursor-pointer transition-all">← Back</button>
            <button type="submit" disabled={isSubmitting} className="flex-2 px-8 h-11 bg-tc text-white rounded-[8px] text-[14px] font-bold border-none cursor-pointer flex items-center gap-2 hover:bg-tc-2 transition-all disabled:opacity-60">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
              {isSubmitting ? 'Submitting…' : 'Get My Valuation'}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
