// src/components/forms/ContactForm.tsx

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { leadService } from '@/services/leadService';
import type { ContactFormData } from '@/types';
import { Send, Loader2 } from 'lucide-react';
import { trackEvent } from '@/utils/analytics';

const schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  message: z.string().min(10, 'Please write at least 10 characters'),
  preferredContact: z.enum(['email', 'phone', 'text']).optional(),
  fax: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  title?: string;
  defaultMessage?: string;
  onSuccess?: () => void;
  compact?: boolean;
  /** Listing inquiry posts to ask-question with MLS context */
  variant?: 'contact' | 'listing';
  listingId?: string;
  propertyAddress?: string;
}

export default function ContactForm({
  title = 'Send Satish a Message',
  defaultMessage = '',
  onSuccess,
  compact,
  variant = 'contact',
  listingId,
  propertyAddress,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { message: defaultMessage, preferredContact: 'email', fax: '' },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const { fax: _h, ...rest } = data;
      if (variant === 'listing' && listingId) {
        await leadService.submitQuestion({
          ...rest,
          listingId,
          propertyAddress: propertyAddress ?? '',
          fax: _h,
        });
        toast.success('Question sent! Satish will reply shortly.');
      } else {
        await leadService.submitContact({ ...(rest as ContactFormData), fax: _h });
        toast.success('Message sent! Satish will be in touch shortly.');
      }
      reset({ message: defaultMessage, preferredContact: 'email', fax: '' });
      trackEvent('generate_lead', { form: variant === 'listing' ? 'listing_question' : 'contact' });
      onSuccess?.();
    } catch {
      toast.error('Unable to send message. Please try again.');
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full h-11 px-4 rounded-[8px] border-[1.5px] text-[14px] font-sans text-stone outline-none transition-all
     ${
       hasError
         ? 'border-red-400 bg-red-50 focus:border-red-500'
         : 'border-border bg-sand focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.07)]'
     }`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Honeypot — leave hidden; bots often fill */}
      <input
        type="text"
        {...register('fax')}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -left-[9999px] h-0 w-0 opacity-0 pointer-events-none"
      />

      {title && <h3 className="font-serif text-2xl text-stone mb-6">{title}</h3>}

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">
            First Name *
          </label>
          <input {...register('firstName')} className={inputClass(!!errors.firstName)} placeholder="Jane" />
          {errors.firstName && <p className="text-red-500 text-[11px] mt-1">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">
            Last Name *
          </label>
          <input {...register('lastName')} className={inputClass(!!errors.lastName)} placeholder="Smith" />
          {errors.lastName && <p className="text-red-500 text-[11px] mt-1">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">
            Email *
          </label>
          <input
            {...register('email')}
            type="email"
            className={inputClass(!!errors.email)}
            placeholder="jane@email.com"
          />
          {errors.email && <p className="text-red-500 text-[11px] mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Phone</label>
          <input {...register('phone')} type="tel" className={inputClass()} placeholder="(678) 000-0000" />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">
          Message *
        </label>
        <textarea
          {...register('message')}
          rows={4}
          className={`${inputClass(!!errors.message)} h-auto resize-none py-3`}
          placeholder="How can Satish help you?"
        />
        {errors.message && <p className="text-red-500 text-[11px] mt-1">{errors.message.message}</p>}
      </div>

      {variant === 'contact' && (
        <div>
          <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-2">
            Preferred Contact
          </label>
          <div className="flex gap-2 flex-wrap">
            {(['email', 'phone', 'text'] as const).map((opt) => (
              <label
                key={opt}
                className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md border border-border hover:border-tc transition-colors bg-sand"
              >
                <input {...register('preferredContact')} type="radio" value={opt} className="accent-tc" />
                <span className="text-[13px] capitalize text-stone">{opt}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="ds-btn-primary w-full h-12 text-[14px]"
      >
        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {isSubmitting ? 'Sending…' : variant === 'listing' ? 'Send inquiry' : 'Send Message'}
      </button>
    </form>
  );
}
