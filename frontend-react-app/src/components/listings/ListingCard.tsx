import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, BedDouble, Bath, Maximize2, MapPin } from 'lucide-react';
import { useSavedProperties } from '@/store';
import { formatPriceFull, getPropertyEmoji } from '@/utils';
import type { Listing } from '@/types';
import clsx from 'clsx';

interface Props {
  listing: Listing;
  variant?: 'default' | 'sold' | 'featured';
  featureLabel?: string;
}

function readOfficePhone(listing: Listing): string {
  const phone = listing.listOffice?.OfficePhone;
  return typeof phone === 'string' ? phone : '';
}

export default function ListingCard({ listing, variant = 'default', featureLabel }: Props) {
  const navigate = useNavigate();
  const { add, remove, isSaved } = useSavedProperties();
  const saved = isSaved(listing.listingKey);
  const [imgError, setImgError] = useState(false);

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const displayPrice = variant === 'sold' && listing.closePrice ? listing.closePrice : listing.price;
  const officePhone = readOfficePhone(listing);
  const attributionLabel = variant === 'sold' ? 'Listed by' : 'Listing courtesy of';

  return (
    <motion.article
      whileHover={{ y: -3, boxShadow: '0 16px 48px rgba(28,25,23,0.13)' }}
      transition={{ duration: 0.2 }}
      className="cursor-pointer overflow-hidden rounded-md border border-border bg-white shadow-xs"
      onClick={() => navigate(`/listings/${listing.listingKey}`)}
    >
      <div className="relative h-48 overflow-hidden bg-sand-2">
        {listing.primaryImage && !imgError ? (
          <img
            src={listing.primaryImage}
            alt={listing.address}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sand-2 to-sand-3 text-5xl">
            {getPropertyEmoji(listing.propertyType)}
          </div>
        )}

        <div className="absolute left-3 top-3">
          {variant === 'sold' ? (
            <span className="rounded-full bg-stone px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
              Sold
            </span>
          ) : listing.status === 'Active' ? (
            <span className="rounded-full bg-green-600 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
              Active
            </span>
          ) : (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
              {listing.status}
            </span>
          )}
        </div>

        {featureLabel && (
          <div className="absolute left-3 top-10">
            <span className="rounded-full bg-tc px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
              {featureLabel}
            </span>
          </div>
        )}

        {listing.images.length > 1 && (
          <div className="absolute bottom-3 right-10 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white">
            +{listing.images.length - 1}
          </div>
        )}

        <button
          onClick={handleSave}
          className={clsx(
            'absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full transition-all',
            saved ? 'bg-tc text-white shadow-md' : 'bg-white/90 text-warm-2 hover:bg-white hover:text-tc'
          )}
        >
          <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
        </button>

        {listing.daysOnMarket !== null && variant !== 'sold' && (
          <div className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white">
            {listing.daysOnMarket}d
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="mb-1 flex items-baseline gap-2">
          <span className="font-serif text-2xl leading-none text-stone">
            {formatPriceFull(displayPrice)}
          </span>
          {variant === 'sold' && listing.price && listing.closePrice && Math.abs(listing.price - listing.closePrice) > 500 && (
            <span
              className={clsx(
                'rounded-full px-2 py-0.5 text-[10px] font-bold',
                listing.closePrice > listing.price ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'
              )}
            >
              {listing.closePrice > listing.price ? '+' : '-'}
              {Math.abs(((listing.closePrice - listing.price) / listing.price) * 100).toFixed(1)}%
            </span>
          )}
        </div>

        <div className="mb-1 flex items-center gap-1 text-[12px] text-warm">
          <MapPin size={11} />
          <span className="truncate">{listing.address || 'Address available on details page'}</span>
        </div>
        <div className="mb-3 truncate text-[11px] text-warm-2">
          {listing.city}, {listing.state} {listing.zip}
        </div>

        <div className="flex items-center gap-3 border-t border-border pt-3 text-[12px] text-warm">
          {listing.beds !== null && (
            <span className="flex items-center gap-1">
              <BedDouble size={12} />
              <strong className="text-stone">{listing.beds}</strong> bd
            </span>
          )}
          {listing.baths !== null && (
            <span className="flex items-center gap-1">
              <Bath size={12} />
              <strong className="text-stone">{listing.baths}</strong> ba
            </span>
          )}
          {listing.sqft && (
            <span className="flex items-center gap-1">
              <Maximize2 size={12} />
              <strong className="text-stone">{listing.sqft.toLocaleString()}</strong> sqft
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1 border-t border-border pt-3 text-[10px] text-warm-2">
          <div className="flex items-center gap-2">
            <img
              src="https://www.fmls.com/wp-content/uploads/2021/01/FMLS-IDX-Logo.png"
              alt="FMLS IDX"
              className="h-4 w-auto flex-shrink-0"
              loading="lazy"
            />
            <span className="min-w-0 truncate">
              {attributionLabel} {listing.listOfficeName || 'FMLS Member Brokerage'}
            </span>
          </div>
          <div className="pl-6 leading-relaxed">
            <div>{officePhone || listing.listAgentName || 'Contact information on details page.'}</div>
            {variant === 'sold' && listing.buyerOfficeName && <div>Closed by {listing.buyerOfficeName}</div>}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
