import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Thumbs, Keyboard, A11y, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import { Minus, Plus, Check, Gem, ChevronDown, MapPin, Phone } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import { STORE } from '../data/store';
import Page from '../components/Page';
import Img from '../components/Img';
import ImageMark from '../components/ImageMark';
import ProductCard from '../components/ProductCard';
import MagneticButton from '../components/MagneticButton';
import { getProduct, productMeta, shownPrice, visibleProducts } from '../data/products';
import { getCollection } from '../data/collections';
import { useCart, useUI, MAX_ITEM_QTY } from '../store/cartStore';
import { useGsap } from '../hooks/useGsap';
import { fadeUp, revealLines } from '../animations/scrollAnimations';
import NotFound from './NotFound';

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `acc-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <div className="border-b border-line">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between py-5 text-left">
        <span className="label">{title}</span>
        <ChevronDown size={14} strokeWidth={1.3} className={`transition-transform duration-500 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={id} className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden"><p className="pb-5 text-sm leading-relaxed text-muted">{children}</p></div>
      </div>
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const product = getProduct(id);
  if (!product) return <NotFound />;
  // keyed so local state resets when navigating between products
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  const [thumbs, setThumbs] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const showToast = useUI((s) => s.showToast);
  // Fallback if the product's category has no collection (e.g. renamed in admin)
  const collection = getCollection(product.category) || { slug: '', name: 'Jewellery', title: 'Jewellery', image: product.images[0] };
  const related = visibleProducts().filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);
  // Only this piece's own photos (never another product's).
  const gallery = product.images.filter((v, i, a) => a.indexOf(v) === i);

  const scope = useGsap((root) => {
    revealLines(root.querySelector('h1'), { scroll: false, delay: 0.5 });
    fadeUp(root.querySelectorAll('[data-fade]'), { delay: 0.6, stagger: 0.08, start: 'top 100%' });
  }, [product.id]);

  const onAdd = () => {
    add(product.id, qty);
    showToast({ title: `${product.name}${qty > 1 ? ` × ${qty}` : ''}`, image: product.images[0] });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Page title={product.name} description={product.description}>
      <div className="h-[84px] lg:h-[96px]" aria-hidden />
      <SectionCard first tone="sand" clip={false} label={collection.title}>
        <div ref={scope} className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 pt-16 sm:p-4 sm:pt-16 lg:grid-cols-12 lg:gap-6 lg:p-5 lg:pt-20">
          {/* Gallery */}
          <div className="min-w-0 lg:col-span-7">
            <Swiper
              modules={[Thumbs, Keyboard, A11y, EffectFade]}
              effect="fade"
              speed={900}
              keyboard={{ enabled: true }}
              thumbs={{ swiper: thumbs && !thumbs.destroyed ? thumbs : null }}
              className="aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-sand"
              a11y={{ prevSlideMessage: 'Previous image', nextSlideMessage: 'Next image' }}
            >
              {gallery.map((g, i) => (
                <SwiperSlide key={g} className="img-zoom-wrap bg-sand">
                  <div className="img-zoom h-full w-full overflow-hidden">
                    <Img name={g} marked alt={i === 0 ? product.alt : `${product.name} — view ${i + 1}`} sizes="(min-width: 1024px) 55vw, 100vw" priority={i === 0} className="h-full w-full object-cover" />
                  </div>
                  <ImageMark photos={[g]} />
                </SwiperSlide>
              ))}
            </Swiper>
            {gallery.length > 1 && <Swiper onSwiper={setThumbs} modules={[Thumbs]} slidesPerView={3} spaceBetween={10} watchSlidesProgress className="mt-3 [&_.swiper-slide-thumb-active]:opacity-100 [&_.swiper-slide-thumb-active_div]:ring-2 [&_.swiper-slide-thumb-active_div]:ring-cocoa">
              {gallery.map((g) => (
                <SwiperSlide key={g} className="cursor-pointer opacity-60 transition-opacity duration-500 hover:opacity-100">
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-sand ring-offset-2 ring-offset-[#EFE4D6]"><Img name={g} alt="" sizes="20vw" className="h-full w-full object-cover" /></div>
                </SwiperSlide>
              ))}
            </Swiper>}
          </div>

          {/* Details */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-[24px] bg-cream/85 p-6 shadow-[0_14px_40px_-30px_rgba(51,37,29,.7)] sm:p-8 lg:sticky lg:top-[calc(var(--band-h,0px)+7rem)]">
              <nav aria-label="Breadcrumb" className="label text-xs text-muted">
                <ol className="flex flex-wrap gap-2">
                  <li><Link to="/" className="hover:text-cocoa">Home</Link></li>
                  <li className="flex gap-2"><span aria-hidden>/</span><Link to={`/collections/${collection.slug}`} className="hover:text-cocoa">{collection.name}</Link></li>
                </ol>
              </nav>
              {product.badge && <p data-fade className="label mt-5 inline-flex rounded-full bg-[#EFE4D6] px-3 py-1.5 text-xs">{product.badge}</p>}
              <h1 className="display mt-4 text-[2.6rem] leading-[1.05] sm:text-5xl lg:text-[3.8rem]">{product.name}</h1>
              {productMeta(product) && (
                <p data-fade className="mt-3 flex flex-wrap gap-2 text-sm">
                  {product.karat && <span className="rounded-full bg-[#EFE4D6] px-3 py-1 font-medium">{product.karat}</span>}
                  {product.tag && <span className="rounded-full bg-[#EFE4D6] px-3 py-1">Tag no. <span className="font-medium tabular-nums">{product.tag}</span></span>}
                </p>
              )}
              {shownPrice(product) && (
                <p data-fade className="mt-4 font-display text-3xl tabular-nums">
                  {shownPrice(product)}
                  {product.price > 0 && <span className="ml-2 align-middle font-sans text-xs text-muted">Indicative · confirm today’s price in store</span>}
                </p>
              )}
              <p data-fade className="mt-5 leading-relaxed text-muted">{product.description}</p>

              <div data-fade className="mt-8 flex flex-wrap items-center gap-3">
                <div className="flex h-[3.25rem] items-center rounded-full bg-ivory px-1">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center"><Minus size={14} /></button>
                  <span className="w-8 text-center tabular-nums" aria-live="polite" aria-label={`Quantity ${qty}`}>{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(MAX_ITEM_QTY, q + 1))} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center"><Plus size={14} /></button>
                </div>
                <MagneticButton onClick={onAdd} variant="dark" strength={0.2} className="min-w-[11rem] flex-1">
                  {added ? <><Check size={14} /> Added to bag</> : <>Add to bag</>}
                </MagneticButton>
              </div>

              <ul data-fade className="mt-6 grid grid-cols-3 gap-2 text-center">
                {[[MapPin, 'See it in store', STORE.mapsUrl], [Phone, 'Call for today’s price', `tel:${STORE.tel}`], [Gem, 'Try it on in store', '/contact']].map(([Icon, t, href]) => (
                  <li key={t}>
                    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex h-full flex-col items-center gap-2 rounded-2xl bg-ivory px-2 py-4 transition-colors hover:bg-[#EFE4D6]">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-cocoa text-cream"><Icon size={15} strokeWidth={1.4} /></span>
                      <span className="text-xs leading-snug">{t}</span>
                    </a>
                  </li>
                ))}
              </ul>

              <div data-fade className="mt-6 border-t border-line">
                <Accordion title="Materials" defaultOpen>{product.materials}</Accordion>
                <Accordion title="Care">{product.care}</Accordion>
                <Accordion title="Availability">{product.shipping}</Accordion>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {related.length > 0 && (
        <SectionCard tone="cream" label="You may also love" labelledBy="related-title">
          <div className="px-3 pb-6 pt-20 sm:px-4 lg:px-5 lg:pb-8">
            <h2 id="related-title" className="display px-2 text-5xl sm:px-6 lg:px-11 lg:text-6xl">You may <em>also love</em></h2>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {related.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 33vw, 50vw" />)}
            </div>
          </div>
        </SectionCard>
      )}
    </Page>
  );
}
