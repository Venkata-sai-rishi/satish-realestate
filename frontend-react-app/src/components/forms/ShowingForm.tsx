// src/components/forms/ShowingForm.tsx

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { leadService } from '@/services/leadService';
import { Calendar, Loader2 } from 'lucide-react';
import type { ShowingFormData } from '@/types';

const schema = z.object({
  firstName:       z.string().min(1,'Required'),
  lastName:        z.string().min(1,'Required'),
  email:           z.string().email('Invalid email'),
  phone:           z.string().optional(),
  propertyAddress: z.string().min(1,'Required'),
  listingId:       z.string().optional(),
  preferredTime:   z.string().optional(),
  message:         z.string().optional(),
  fax:             z.string().optional(),
});

interface Props {
  listingAddress?: string;
  listingId?:      string;
  onSuccess?:      () => void;
}

export default function ShowingForm({ listingAddress = '', listingId = '', onSuccess }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ShowingFormData>({
    resolver: zodResolver(schema),
    defaultValues: { propertyAddress: listingAddress, listingId, fax: '' },
  });

  const onSubmit = async (data: ShowingFormData) => {
    try {
      await leadService.submitShowing({ ...data, fax: data.fax });
      toast.success('Showing request sent! Satish will confirm shortly.');
      reset();
      onSuccess?.();
    } catch {
      toast.error('Unable to submit. Please try again.');
    }
  };

  const inp = (err?: boolean) =>
    `w-full h-11 px-4 rounded-[8px] border-[1.5px] text-[14px] font-sans text-stone outline-none transition-all
     ${err ? 'border-red-400 bg-red-50' : 'border-border bg-sand focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.07)]'}`;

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
      <h3 className="font-serif text-xl text-stone">Schedule a Showing</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">First Name *</label>
          <input {...register('firstName')} className={inp(!!errors.firstName)} />
          {errors.firstName && <p className="text-red-500 text-[11px] mt-0.5">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Last Name *</label>
          <input {...register('lastName')} className={inp(!!errors.lastName)} />
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Email *</label>
        <input {...register('email')} type="email" className={inp(!!errors.email)} />
        {errors.email && <p className="text-red-500 text-[11px] mt-0.5">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Phone</label>
        <input {...register('phone')} type="tel" className={inp()} placeholder="(678) 000-0000" />
      </div>

      <div>
        <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Property Address *</label>
        <input {...register('propertyAddress')} className={inp(!!errors.propertyAddress)} />
        {errors.propertyAddress && <p className="text-red-500 text-[11px] mt-0.5">{errors.propertyAddress.message}</p>}
      </div>

      <div>
        <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Preferred Time</label>
        <select {...register('preferredTime')} className={inp()}>
          <option value="">Select a time</option>
          <option>Morning (9am–12pm)</option>
          <option>Afternoon (12pm–4pm)</option>
          <option>Evening (4pm–7pm)</option>
          <option>Weekend morning</option>
          <option>Weekend afternoon</option>
          <option>Flexible</option>
        </select>
      </div>

      <div>
        <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Additional Notes</label>
        <textarea {...register('message')} rows={2} className={`${inp()} h-auto py-3 resize-none`} placeholder="Any special requirements…" />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-12 flex items-center justify-center gap-2 bg-tc text-white rounded-[8px] text-[14px] font-bold shadow-[0_2px_8px_rgba(181,69,27,.22)] hover:bg-tc-2 transition-all disabled:opacity-60 border-none cursor-pointer"
      >
        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Calendar size={16} />}
        {isSubmitting ? 'Submitting…' : 'Request Showing'}
      </button>
    </form>
  );
}
