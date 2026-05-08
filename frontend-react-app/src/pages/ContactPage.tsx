// src/pages/ContactPage.tsx

import ContactForm from '@/components/forms/ContactForm';
import { useScrollTop } from '@/hooks';
import { Helmet } from 'react-helmet-async';
import { MapPin, Mail, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageShell from '@/components/common/PageShell';

export default function ContactPage() {
  useScrollTop();
  const navigate = useNavigate();
  return (
    <PageShell variant="narrow">
      <Helmet>
        <title>Contact | Satish Kurelly Real Estate</title>
        <meta
          name="description"
          content="Contact Satish Kurelly to buy, sell, or schedule a showing in Forsyth County and Metro Atlanta."
        />
      </Helmet>
      <div className="mb-8">
        <div className="ds-eyebrow">Get In Touch</div>
        <h1 className="font-serif text-4xl text-stone mb-3">Contact Satish Kurelly</h1>
        <p className="text-warm text-[15px]">Whether buying, selling, or exploring — Satish is here to help you navigate Georgia real estate.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact info */}
        <div className="space-y-4">
          {/* Agent card */}
          <div className="bg-white rounded-md border border-border p-5 shadow-sm">
            <div className="w-16 h-16 bg-gradient-to-br from-tc to-tc-3 rounded-full flex items-center justify-center font-serif text-2xl text-white mx-auto mb-3 relative">
              SK
              <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
            </div>
            <div className="text-center">
              <div className="font-serif text-xl text-stone">Satish Kurelly</div>
              <div className="text-[12px] text-warm-2 mt-0.5">Georgia Licensed Realtor</div>
              <div className="text-[12px] text-warm-2">Virtual Properties Realty</div>
              <div className="text-[11px] text-warm-2 mt-0.5">FMLS Member · Forsyth County Specialist</div>
            </div>
          </div>

          {/* Contact methods */}
          <div className="bg-white rounded-md border border-border p-5 shadow-sm space-y-3">
            {[
              { icon: <Mail size={15} className="text-tc" />, label: 'Email', value: 'satish.flex07@gmail.com', href: 'mailto:satish.flex07@gmail.com' },
              { icon: <MapPin size={15} className="text-tc" />, label: 'Area', value: 'Cumming, Forsyth County, GA', href: null },
              { icon: <Clock size={15} className="text-tc" />, label: 'Hours', value: 'Mon–Sat: 8am–7pm', href: null },
            ].map(item => (
              <div key={item.label} className="flex items-start gap-3">
                <div className="w-8 h-8 bg-tc-light rounded-md flex items-center justify-center flex-shrink-0">{item.icon}</div>
                <div>
                  <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2">{item.label}</div>
                  {item.href ? (
                    <a href={item.href} className="text-[13px] text-tc hover:underline">{item.value}</a>
                  ) : (
                    <div className="text-[13px] text-stone">{item.value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Book appointment */}
          <button onClick={() => navigate('/valuation')}
            className="w-full py-3 bg-tc text-white rounded-md font-bold text-[14px] border-none cursor-pointer hover:bg-tc-2 transition-colors shadow-[0_2px_8px_rgba(181,69,27,.22)]">
            🏡 Get Free Home Valuation
          </button>
        </div>

        {/* Form */}
        <div className="lg:col-span-2 bg-white rounded-md border border-border p-7 shadow-sm">
          <ContactForm />
        </div>
      </div>
    </PageShell>
  );
}
