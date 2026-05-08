import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { mlsService } from '@/services/mlsService';
import ShowingForm from '@/components/forms/ShowingForm';
import ContactForm from '@/components/forms/ContactForm';
import MortgageCalculatorMini from '@/components/listings/MortgageCalculatorMini';
import { useSavedProperties } from '@/store';
import { formatPriceFull, formatDate, buildListingAmenityLabels } from '@/utils';
import { trackEvent } from '@/utils/analytics';
import ListingMapPreview from '@/components/listings/ListingMapPreview';
import type { Listing, FmlsCompliance } from '@/types';
import PageLoader from '@/components/common/PageLoader';
import {
  BedDouble, Bath, Maximize2, MapPin, Heart, Share2, Calendar,
  MessageSquare, ChevronLeft, ChevronRight, Home, ArrowLeft,
} from 'lucide-react';
import clsx from 'clsx';

function readExpandedValue(record: Record<string, unknown> | null | undefined, ...keys: string[]): string | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') return value;
  }
  return null;
}

export default function ListingDetailPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const navigate = useNavigate();
  const { add, remove, isSaved } = useSavedProperties();

  const [listing, setListing] = useState<Listing | null>(null);
  const [compliance, setCompliance] = useState<FmlsCompliance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState<'showing' | 'question'>('showing');
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!listingId) return;
    setLoading(true);
    mlsService.getListing(listingId)
      .then((res) => {
        setListing(res.data);
        setCompliance(res.compliance);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [listingId]);

  useEffect(() => {
    if (!listing?.listingKey) return;
    trackEvent('view_listing', { listing_key: listing.listingKey });
  }, [listing?.listingKey]);

  const jsonLd = useMemo(() => {
    if (!listing) return null;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = `${origin}/listings/${listing.listingKey}`;
    const img = listing.images.filter(Boolean).slice(0, 12);
    return {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: listing.fullAddress || listing.address,
      url,
      datePosted: listing.listDate ?? undefined,
      image: img.length ? img : undefined,
      description: listing.description ? listing.description.slice(0, 8000) : undefined,
      offers: listing.price
        ? {
            '@type': 'Offer',
            price: listing.price,
            priceCurrency: 'USD',
            availability: 'https://schema.org/ForSale',
          }
        : undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: listing.address || listing.fullAddress,
        addressLocality: listing.city,
        addressRegion: listing.state,
        postalCode: listing.zip,
        addressCountry: 'US',
      },
      numberOfRooms: listing.beds ?? undefined,
      numberOfBathroomsTotal: listing.baths ?? undefined,
      floorSize: listing.sqft
        ? { '@type': 'QuantitativeValue', value: listing.sqft, unitCode: 'SQF' }
        : undefined,
    };
  }, [listing]);

  if (loading) return <PageLoader />;

  if (error || !listing) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 text-5xl">Search</div>
        <h2 className="mb-2 font-serif text-3xl text-stone">Listing Not Found</h2>
        <p className="mb-6 text-warm">This listing may have been removed or is no longer active.</p>
        <button
          onClick={() => navigate('/search')}
          className="cursor-pointer rounded-md border-none bg-tc px-6 py-3 font-semibold text-white transition-colors hover:bg-tc-2"
        >
          Browse Active Listings
        </button>
      </div>
    );
  }

  const saved = isSaved(listing.listingKey);
  const isSoldListing = listing.status === 'Closed' || Boolean(listing.closeDate);
  const images = isSoldListing
    ? (listing.primaryImage ? [listing.primaryImage] : [])
    : (listing.images.length > 0 ? listing.images : []);
  const hasImages = images.length > 0;
  const amenityLabels = buildListingAmenityLabels(listing);

  const canonicalUrl = `${window.location.origin}/listings/${listing.listingKey}`;
  const metaDesc = `View photos, price, details, and location for ${listing.fullAddress}. ${formatPriceFull(listing.price)} | ${listing.beds ?? '-'} bd | ${listing.baths ?? '-'} ba. Contact Satish Kurelly to schedule a showing.`;
  const expandedAgentName = readExpandedValue(listing.listAgent, 'MemberFullName', 'MemberFirstName');
  const expandedAgentEmail = readExpandedValue(listing.listAgent, 'MemberEmail');
  const expandedAgentPhone = readExpandedValue(listing.listAgent, 'MemberMobilePhone', 'MemberOfficePhone', 'MemberDirectPhone');
  const expandedOfficeName = readExpandedValue(listing.listOffice, 'OfficeName');
  const expandedOfficePhone = readExpandedValue(listing.listOffice, 'OfficePhone');
  const preferredListingContact =
    expandedAgentPhone ||
    expandedOfficePhone ||
    expandedAgentEmail ||
    compliance?.agentPhone ||
    compliance?.agentEmail ||
    'Contact information available on request';

  const handleSave = () => {
    if (saved) {
      remove(listing.listingKey);
    } else {
      add({
        listingKey: listing.listingKey,
        address: listing.address,
        city: listing.city,
        price: listing.price,
        beds: listing.beds,
        baths: listing.baths,
        sqft: listing.sqft,
        primaryImage: listing.primaryImage,
        savedAt: new Date().toISOString(),
      });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: listing.address, url });
        trackEvent('share_listing', { listing_key: listing.listingKey, method: 'native' });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard');
        trackEvent('share_listing', { listing_key: listing.listingKey, method: 'clipboard' });
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard');
      } catch {
        toast.error('Unable to share or copy link.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-sand">
      <Helmet>
        <title>{listing.address} | Satish Kurelly Real Estate</title>
        <meta name="description" content={metaDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={`${listing.address} | Satish Kurelly`} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        {listing.primaryImage && <meta property="og:image" content={listing.primaryImage} />}
        <meta name="twitter:card" content="summary_large_image" />
        {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
      </Helmet>

      <div className="border-b border-border bg-white px-6 py-3">
        <button
          onClick={() => navigate(-1)}
          className="flex cursor-pointer items-center gap-2 border-none bg-none text-[13px] text-warm transition-colors hover:text-tc"
        >
          <ArrowLeft size={14} /> Back to results
        </button>
      </div>

      <div className="relative h-[420px] overflow-hidden bg-stone md:h-[520px]">
        {hasImages ? (
          <>
            <motion.img
              key={imgIdx}
              src={images[imgIdx]}
              alt={`${listing.address} photo ${imgIdx + 1}`}
              className="h-full w-full cursor-pointer object-cover"
              loading={imgIdx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onClick={() => setLightbox(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                  className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/80 shadow transition-colors hover:bg-white"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                  className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/80 shadow transition-colors hover:bg-white"
                >
                  <ChevronRight size={18} />
                </button>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {images.slice(0, 12).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIdx(i)}
                      className={clsx(
                        'h-2 w-2 cursor-pointer rounded-full border-none transition-all',
                        i === imgIdx ? 'scale-125 bg-white' : 'bg-white/50'
                      )}
                    />
                  ))}
                </div>
                <div className="absolute bottom-4 right-4 rounded-full bg-black/50 px-3 py-1 text-[12px] text-white">
                  {imgIdx + 1} / {images.length}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-stone to-stone-2 text-7xl">
            Home
          </div>
        )}

        <div className="absolute left-4 top-4">
          <span
            className={clsx(
              'rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide',
              listing.status === 'Active' ? 'bg-green-600 text-white' : 'bg-amber-500 text-white'
            )}
          >
            {listing.status}
          </span>
        </div>
      </div>

      {images.length > 1 && (
        <div className="scrollbar-hide flex gap-2 overflow-x-auto bg-stone px-6 py-3">
          {images.slice(0, 10).map((img, i) => (
            <img
              key={i}
              src={img}
              alt=""
              loading="lazy"
              decoding="async"
              onClick={() => setImgIdx(i)}
              className={clsx(
                'h-14 w-20 flex-shrink-0 cursor-pointer rounded object-cover transition-all',
                i === imgIdx ? 'ring-2 ring-tc ring-offset-2' : 'opacity-70 hover:opacity-100'
              )}
            />
          ))}
        </div>
      )}

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-8 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="rounded-md border border-border bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-1 font-serif text-4xl text-stone">{formatPriceFull(listing.price)}</div>
                <div className="mb-1 flex items-center gap-1.5 text-[15px] text-warm">
                  <MapPin size={14} className="text-tc" />
                  <span className="font-medium text-stone">{listing.fullAddress}</span>
                </div>
                <div className="text-[13px] text-warm-2">{listing.city}, {listing.state} {listing.zip}</div>
                {listing.subdivision && (
                  <div className="mt-1 text-[12px] text-warm-2">
                    Subdivision: <strong className="text-stone">{listing.subdivision}</strong>
                  </div>
                )}
              </div>
              <div className="flex flex-shrink-0 gap-2">
                <button
                  onClick={handleSave}
                  className={clsx(
                    'flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2.5 text-[13px] font-semibold transition-all',
                    saved ? 'border-tc bg-tc text-white' : 'border-border bg-white text-stone hover:border-tc hover:text-tc'
                  )}
                >
                  <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={handleShare}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-white px-4 py-2.5 text-[13px] font-semibold text-stone transition-all hover:border-tc hover:text-tc"
                >
                  <Share2 size={15} /> Share
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-4">
              {[
                { icon: <BedDouble size={16} />, value: listing.beds ?? '-', label: 'Bedrooms' },
                { icon: <Bath size={16} />, value: listing.baths ?? '-', label: 'Bathrooms' },
                { icon: <Maximize2 size={16} />, value: listing.sqft ? listing.sqft.toLocaleString() : '-', label: 'Sq Ft' },
                { icon: <Home size={16} />, value: listing.yearBuilt ?? '-', label: 'Year Built' },
              ].map((s) => (
                <div key={s.label} className="rounded-md bg-sand p-3 text-center">
                  <div className="mb-1 flex items-center justify-center text-tc">{s.icon}</div>
                  <div className="font-serif text-xl text-stone">{s.value}</div>
                  <div className="text-[11px] text-warm-2">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-border bg-white p-6">
            <h3 className="mb-4 font-serif text-xl text-stone">Property Details</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              {[
                { label: 'Status', value: listing.status },
                { label: 'Property Type', value: listing.propertyType || '-' },
                { label: 'Sub Type', value: listing.subType || '-' },
                { label: 'Garage', value: listing.garage ? `${listing.garage} car` : '-' },
                { label: 'Pool', value: listing.hasPool ? 'Yes' : 'No' },
                { label: 'Lot Size', value: listing.lotAcres ? `${listing.lotAcres} acres` : '-' },
                { label: 'Days Listed', value: listing.daysOnMarket !== null ? `${listing.daysOnMarket} days` : '-' },
                { label: 'List Date', value: formatDate(listing.listDate) },
                { label: 'Listing ID', value: listing.listingId || listing.listingKey },
              ].map((row) => (
                <div key={row.label}>
                  <dt className="text-[10px] font-bold uppercase tracking-[1.5px] text-warm-2">{row.label}</dt>
                  <dd className="mt-0.5 text-[14px] font-medium text-stone">{row.value}</dd>
                </div>
              ))}
            </div>
          </div>

          {listing.description && (
            <div className="rounded-md border border-border bg-white p-6">
              <h3 className="mb-3 font-serif text-xl text-stone">About this Home</h3>
              <p className="whitespace-pre-line text-[14px] leading-relaxed text-stone">{listing.description}</p>
            </div>
          )}

          <div className="rounded-md border border-border bg-white p-6">
            <h3 className="mb-4 font-serif text-xl text-stone">Amenities and Features</h3>
            <div className="flex flex-wrap gap-2">
              {amenityLabels.map((label, i) => (
                <span
                  key={`${i}-${label}`}
                  className="inline-flex items-center rounded-full border border-border bg-sand px-3 py-1.5 text-[12px] font-medium text-stone"
                >
                  {label}
                </span>
              ))}
            </div>
            {amenityLabels.length === 0 && (
              <p className="text-[13px] text-warm">No additional feature tags for this listing.</p>
            )}
          </div>

          <div className="rounded-md border border-border-2 bg-sand-2 p-4 text-[12px] text-warm-2">
            <div className="mb-2 flex items-center gap-3">
              <img
                src={compliance?.idxLogoUrl}
                alt="FMLS IDX"
                className="h-6 w-auto"
                loading="lazy"
              />
              <div className="font-semibold text-stone">
                Listing courtesy of {listing.listOfficeName || 'FMLS Member Brokerage'}
              </div>
            </div>
            <div className="space-y-1 leading-relaxed">
              <div>Listing contact: {preferredListingContact}</div>
              {listing.buyerOfficeName && <div>Closed by {listing.buyerOfficeName}</div>}
              {compliance?.lastUpdated && <div>Last data pull timestamp: {compliance.lastUpdated}</div>}
            </div>
          </div>

          {(listing.listAgent || listing.listOffice || listing.buyerOfficeName) && (
            <div className="rounded-md border border-border bg-white p-6">
              <h3 className="mb-4 font-serif text-xl text-stone">Listing Contacts</h3>
              <div className="grid grid-cols-1 gap-4 text-[13px] md:grid-cols-2">
                <div className="rounded-md border border-border bg-sand p-3">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[1.3px] text-warm-2">List Agent</div>
                  <div className="font-medium text-stone">{expandedAgentName ?? (listing.listAgentName || 'Not provided')}</div>
                  <div className="mt-1 text-warm">{expandedAgentEmail ?? 'Email not available'}</div>
                  <div className="text-warm">{expandedAgentPhone ?? 'Phone not available'}</div>
                </div>
                <div className="rounded-md border border-border bg-sand p-3">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[1.3px] text-warm-2">List Office</div>
                  <div className="font-medium text-stone">{expandedOfficeName ?? (listing.listOfficeName || 'Not provided')}</div>
                  <div className="mt-1 text-warm">{expandedOfficePhone ?? 'Phone not available'}</div>
                  {listing.buyerOfficeName && <div className="mt-2 text-warm">Closed by {listing.buyerOfficeName}</div>}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-md border border-border bg-white p-6">
            <h3 className="mb-4 font-serif text-xl text-stone">Location</h3>
            {listing.latitude != null && listing.longitude != null ? (
              <ListingMapPreview listing={listing} />
            ) : (
              <p className="text-[13px] text-warm">
                Map preview is not available for this listing. Use the address above for directions.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-md border border-border bg-white p-5 shadow-md">
            <div className="mb-4 flex items-center gap-3">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-tc to-tc-3 font-serif text-xl text-white">
                SK
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
              </div>
              <div>
                <div className="text-[15px] font-semibold text-stone">Satish Kurelly</div>
                <div className="text-[12px] text-warm-2">GA Licensed Realtor</div>
                <div className="text-[11px] text-warm-2">Virtual Properties Realty</div>
              </div>
            </div>

            <div className="mb-4 flex gap-1 rounded-md bg-sand p-1">
              {(['showing', 'question'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={clsx(
                    'flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded border-none text-[12px] font-semibold transition-all',
                    tab === t ? 'bg-white text-stone shadow-sm' : 'bg-transparent text-warm hover:text-stone'
                  )}
                >
                  {t === 'showing' ? <><Calendar size={13} /> Schedule</> : <><MessageSquare size={13} /> Question</>}
                </button>
              ))}
            </div>

            {tab === 'showing' ? (
              <ShowingForm listingAddress={listing.fullAddress} listingId={listing.listingKey} />
            ) : (
              <ContactForm
                title=""
                variant="listing"
                listingId={listing.listingKey}
                propertyAddress={listing.fullAddress}
                defaultMessage={`I have a question about ${listing.fullAddress}`}
                compact
              />
            )}
          </div>

          <div className="ds-card ds-card-pad">
            <h4 className="mb-3 font-serif text-lg text-stone">Est. monthly payment</h4>
            <MortgageCalculatorMini listPrice={listing.price} />
          </div>

          <div className="rounded-md border border-border-2 bg-sand-2 p-4 text-[10px] leading-relaxed text-warm-2">
            <div className="mb-2 flex items-center gap-2">
              <img
                src={compliance?.idxLogoUrl}
                alt="FMLS IDX"
                className="h-5 w-auto"
                loading="lazy"
              />
              <span className="font-semibold text-stone">FMLS IDX Disclosure</span>
            </div>
            <div>
              {compliance?.disclaimer}{' '}
              <a href={compliance?.dmcaUrl} target="_blank" rel="noopener noreferrer" className="text-tc hover:underline">
                DMCA Policy
              </a>
              . {compliance?.copyright}
            </div>
            <div className="mt-2">
              Technical entity: {compliance?.dataProvider}
              {compliance?.lastUpdated && <> | Last data pull: {compliance.lastUpdated}</>}
            </div>
          </div>
        </div>
      </div>

      {lightbox && hasImages && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/90" onClick={() => setLightbox(false)}>
          <button
            className="absolute right-4 top-4 z-10 cursor-pointer border-none bg-none text-3xl text-white"
            onClick={() => setLightbox(false)}
          >
            x
          </button>
          <img
            src={images[imgIdx]}
            alt=""
            className="max-h-[90vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setImgIdx((i) => (i - 1 + images.length) % images.length);
                }}
                className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-none bg-white/20 text-white transition-colors hover:bg-white/40"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setImgIdx((i) => (i + 1) % images.length);
                }}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-none bg-white/20 text-white transition-colors hover:bg-white/40"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
