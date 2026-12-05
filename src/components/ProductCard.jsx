import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, ArrowUpRight } from 'lucide-react';
import Img from './Img';
import ImageMark from './ImageMark';
import { productMeta, shownPrice } from '../data/products';
import { getCollection } from '../data/collections';
import { useCart, useUI } from '../store/cartStore';

/** Product tile in the hero's card language: rounded photo, glass badge, round actions. */
function ProductCard({ product, sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw', className = '' }) {
  const add = useCart((s) => s.add);
  const showToast = useUI((s) => s.showToast);
  const [added, setAdded] = useState(false);
  const [primary, secondary] = product.images;
  const price = shownPrice(product);

  const onAdd = () => {
    add(product.id);
    showToast({ title: product.name, image: primary });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    // The <article> never moves (it is what the cursor hovers); only the inner card lifts.
    // Lifting the hovered element itself made the cursor slip off and on at its edge — the page flickered.
    <article className={`group ${className}`} data-product>
      <div className="flex h-full flex-col rounded-[24px] bg-cream/80 p-2 shadow-[0_14px_40px_-30px_rgba(51,37,29,.7)] transition-[transform,box-shadow,background-color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5 group-hover:bg-cream group-hover:shadow-[0_28px_50px_-30px_rgba(51,37,29,.75)]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-sand">
        <Link to={`/product/${product.id}`} className="absolute inset-0 isolate" aria-label={`View ${product.name}`}>
          <Img name={primary} marked alt={product.alt} sizes={sizes} className="absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-[1600ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
          {secondary && (
            <Img name={secondary} marked alt="" sizes={sizes} className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-[transform,opacity] duration-[1600ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-100 group-hover:opacity-100" />
          )}
          <ImageMark photos={[primary, secondary]} />
        </Link>
        {product.badge && <span className="label pointer-events-none absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1.5 text-xs">{product.badge}</span>}
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${product.name} to bag`}
          className={`absolute bottom-3 right-3 flex h-11 items-center gap-2 rounded-full px-4 text-xs font-medium text-cream shadow-lg transition-[background-color,transform] duration-300 active:scale-95 ${added ? 'bg-gold' : 'bg-cocoa hover:bg-gold'}`}
        >
          {added ? <Check size={14} /> : <Plus size={14} />}
          {added ? 'Added' : 'Add to bag'}
        </button>
      </div>
      <div className="flex flex-1 items-start justify-between gap-3 px-3 pb-2 pt-4">
        <div className="min-w-0">
          <p className="label text-xs text-muted">{[getCollection(product.category)?.name || product.category, productMeta(product)].filter(Boolean).join(' · ')}</p>
          <h3 className="mt-1 font-display text-[1.3rem] leading-tight">
            <Link to={`/product/${product.id}`}>{product.name}</Link>
          </h3>
          {price && <p className="mt-1.5 text-sm font-medium tabular-nums text-cocoa/80">{price}</p>}
        </div>
        <Link to={`/product/${product.id}`} aria-label={`Details for ${product.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line transition-colors hover:border-cocoa hover:bg-cocoa hover:text-cream">
          <ArrowUpRight size={15} strokeWidth={1.4} />
        </Link>
      </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
