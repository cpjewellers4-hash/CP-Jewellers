const TONES = {
  sand: 'bg-[#EFE4D6] text-cocoa',
  cream: 'bg-[#E9DDCC] text-cocoa',
  ivory: 'bg-ivory text-cocoa',
  dark: 'bg-cocoa text-champagne',
};

/**
 * One band of the page's continuous card. Bands stack edge-to-edge with no
 * gaps, so sections → footer read as a single rounded surface; tones
 * alternate to separate them. (`label`/`index` are accepted but not shown.)
 *
 * `clip={false}` drops overflow-hidden so `position: sticky` children work.
 * `first` rounds the top corners (pages without a header card above).
 */
export default function SectionCard({ tone = 'sand', label, index, id, labelledBy, className = '', innerRef, clip = true, first = false, children, ...rest }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="px-2.5 sm:px-3 lg:px-5" {...rest}>
      <div ref={innerRef} className={`relative ${first ? 'rounded-t-[28px]' : ''} ${clip ? 'overflow-hidden' : ''} ${TONES[tone]} ${className}`}>
        {children}
      </div>
    </section>
  );
}

/** Centred glass pill carrying a section's label. */
export function SectionLabel({ label, index, dark = false }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-5 z-20 flex justify-center lg:top-7">
      <span className={`label inline-flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2 text-xs shadow-[0_8px_24px_-18px_rgba(51,37,29,.7)] ${dark ? 'bg-champagne/15 text-champagne' : 'bg-cream/92 text-cocoa'}`}>
        {index && <span className="text-gold">{index}</span>}
        {label}
      </span>
    </div>
  );
}

/** Small dark round arrow button used across cards (matches hero arrows). */
export function RoundArrow({ children, className = '' }) {
  return (
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cocoa text-cream transition-[transform,background-color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:bg-gold ${className}`}>
      <span className="grid place-items-center transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5">{children}</span>
    </span>
  );
}
