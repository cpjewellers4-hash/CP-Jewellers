import { img } from '../data/images';

/** Responsive, lazy-loaded image with intrinsic dimensions (no layout shift). */
export default function Img({ name, alt, sizes = '(min-width: 1024px) 50vw, 100vw', priority = false, className = '', ...rest }) {
  const i = img(name);
  return (
    <img
      src={i.src}
      srcSet={i.srcSet}
      sizes={sizes}
      width={i.width}
      height={i.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
      {...rest}
    />
  );
}
