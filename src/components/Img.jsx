import { useEffect, useRef, useState } from 'react';
import { img } from '../data/images';

/**
 * Responsive, lazy-loaded image with intrinsic dimensions (no layout shift).
 * Below-the-fold images load only when they near the viewport and fade in;
 * `priority` images (first screen) load eagerly with no fade.
 */
export default function Img({ name, alt, sizes = '(min-width: 1024px) 50vw, 100vw', priority = false, marked = false, className = '', onLoad, ...rest }) {
  const i = img(name, { marked });
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(priority);

  // already in the browser cache → show at once (no fade flash)
  useEffect(() => {
    if (!priority && ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
  }, [priority, i.src]);

  return (
    <img
      ref={ref}
      src={i.src}
      srcSet={i.srcSet}
      sizes={sizes}
      width={i.width}
      height={i.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      decoding="async"
      onLoad={(e) => { setLoaded(true); onLoad?.(e); }}
      onError={() => setLoaded(true)}
      className={`${priority ? '' : `img-lazy ${loaded ? 'is-loaded' : ''}`} ${className}`}
      {...rest}
    />
  );
}
