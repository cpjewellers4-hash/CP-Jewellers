import { useGsap } from '../hooks/useGsap';
import { revealLines, fadeUp, drawLine } from '../animations/scrollAnimations';

/** Numbered editorial heading: label, hairline and masked line reveal. */
export default function SectionHeading({ index, label, title, align = 'left', as: Tag = 'h2', className = '', titleClassName = '' }) {
  const scope = useGsap((root) => {
    const labelRow = root.querySelector('[data-label]');
    if (labelRow) {
      fadeUp(labelRow, { y: 16 });
      drawLine(root.querySelector('[data-rule]'));
    }
    revealLines(root.querySelector('[data-title]'));
  });
  const center = align === 'center';
  return (
    <div ref={scope} className={`${center ? 'text-center' : ''} ${className}`}>
      {label && (
        <div data-label className={`label mb-6 flex items-center gap-4 text-muted ${center ? 'justify-center' : ''}`}>
          {index && <span className="text-gold">{index}</span>}
          <span data-rule className="h-px w-10 bg-gold/60" />
          <span>{label}</span>
        </div>
      )}
      <Tag data-title className={`display text-[2.75rem] text-cocoa sm:text-6xl lg:text-[5.2rem] ${titleClassName}`}>{title}</Tag>
    </div>
  );
}
