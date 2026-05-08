export default function FmlsFooter() {
  const year = new Date().getFullYear();
  const staticRefreshStamp = 'May 5, 2026 10:00 AM ET';

  return (
    <footer className="border-t border-border-2 bg-[#f5f0ea] px-8 py-5 text-[11px] leading-relaxed text-warm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-start gap-4">
        <div className="mt-0.5 flex-shrink-0">
          <img
            src="https://www.fmls.com/wp-content/uploads/2021/01/FMLS-IDX-Logo.png"
            alt="FMLS IDX"
            height={32}
            className="h-8 w-auto"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="mb-1 font-semibold text-stone">
            Satish Kurelly, GA Licensed Realtor · Virtual Properties Realty ·{' '}
            <a href="mailto:satish.flex07@gmail.com" className="text-tc hover:underline">
              satish.flex07@gmail.com
            </a>{' '}
            · <a href="tel:+14083067687" className="text-tc hover:underline">(408) 306-7687</a>
          </p>

          <p className="mb-1">
            Listings on this website come from the FMLS IDX Compilation and may be held by brokerage
            firms other than the owner of this website. The listing brokerage is identified in any
            listing details. <strong>Information is deemed reliable but is not guaranteed.</strong>{' '}
            If you believe any FMLS Listing contains material that infringes your copyrighted work,
            please{' '}
            <a
              href="https://www.fmls.com/dmca-policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-tc hover:underline"
            >
              click here
            </a>{' '}
            to review our DMCA policy and learn how to submit a takedown request. © {year} First
            Multiple Listing Service, Inc.
          </p>

          <p className="text-[10px] text-warm-2">
            Technical entity disclosure: data provided by <strong>Bridge Interactive</strong> ·
            bridgedataoutput.com · support@bridgeinteractive.com on behalf of FMLS. Last data pull
            timestamp: <strong>{staticRefreshStamp}</strong>. To report inaccurate data, contact{' '}
            <a href="mailto:satish.flex07@gmail.com" className="text-tc hover:underline">
              satish.flex07@gmail.com
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
