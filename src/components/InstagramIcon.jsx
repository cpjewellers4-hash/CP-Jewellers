import { useId } from 'react';

/**
 * Instagram glyph (outline), sized like the lucide icons on the site.
 * It uses the surrounding text colour, and turns into Instagram's own
 * gradient when its link is hovered or focused (see .ig-icon in index.css).
 */
export default function InstagramIcon({ size = 16, strokeWidth = 1.6, className = '' }) {
  const id = `ig${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const shape = (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
    </>
  );
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={`ig-icon ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset=".28" stopColor="#FA7E1E" />
          <stop offset=".52" stopColor="#D62976" />
          <stop offset=".76" stopColor="#962FBF" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <g className="ig-plain" stroke="currentColor">
        {shape}
        <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
      </g>
      <g className="ig-color" stroke={`url(#${id})`}>
        {shape}
        <circle cx="17.4" cy="6.6" r="0.9" fill={`url(#${id})`} stroke="none" />
      </g>
    </svg>
  );
}
