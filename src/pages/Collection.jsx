import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import ProductCard from '../components/ProductCard';
import SectionCard from '../components/SectionCard';
import { byKarat, byTag, visibleProducts } from '../data/products';
import { collections, getCollection } from '../data/collections';
import { gsap, Flip, ScrollTrigger, prefersReducedMotion } from '../animations/gsapConfig';

const PAGE = 24; // cards shown at once; 'Load more' adds another page

const SORTS = {
  featured: { label: 'Featured', fn: () => 0 },
  name: { label: 'Name', fn: (a, b) => a.name.localeCompare(b.name) },
  karat: { label: 'Carat', fn: (a, b) => byKarat(a, b) || byTag(a, b) },
  tag: { label: 'Tag no.', fn: byTag },
};

/**
 * Serves /jewellery and /collections (all pieces, filterable) as well as
 * /collections/:slug (a single collection with its editorial banner).
 */
export default function Collection() {
  const { slug } = useParams();
  const collection = slug ? getCollection(slug) : null;
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('featured');
  const grid = useRef(null);
  const flipState = useRef(null);

  const list = useMemo(() => {
    const cat = collection ? collection.slug : filter;
    const all = visibleProducts();
    const base = cat === 'all' ? all : all.filter((p) => p.category === cat);
    return [...base].sort(SORTS[sort].fn);
  }, [collection, filter, sort]);
  const [count, setCount] = useState(PAGE);
  useEffect(() => { setCount(PAGE); }, [collection, filter]);
  const shown = list.slice(0, count);

  // Capture layout before the change, then FLIP into the new arrangement.
  const change = (fn) => {
    if (grid.current && !prefersReducedMotion()) flipState.current = Flip.getState(grid.current.children);
    fn();
  };
  useLayoutEffect(() => {
    if (!flipState.current) return;
    Flip.from(flipState.current, {
      duration: 0.9,
      ease: 'expo.inOut',
      stagger: 0.03,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.8, delay: 0.2, ease: 'expo.out' }),
      onComplete: () => ScrollTrigger.refresh(),
    });
    flipState.current = null;
  }, [list]);

  if (slug && !collection) return <Navigate to="/collections" replace />;

  const title = collection ? collection.title : 'The Jewellery';
  const chip = (active) => `label shrink-0 rounded-full px-5 py-2.5 text-xs capitalize transition-colors duration-300 ${active ? 'bg-cocoa text-cream' : 'hover:bg-ivory/80'}`;
  return (
    <Page title={title} description={collection ? collection.intro : 'Browse jewellery from C.P. Jewellers, Kohka & Supela, Bhilai: rings, earrings, necklaces, bracelets and bangles.'}>
      <PageHeader
        eyebrow={collection ? 'Collection' : `${visibleProducts().length} designs`}
        title={collection ? <>{collection.name.slice(0, -1)}<em>{collection.name.slice(-1)}</em></> : <>The <em>jewellery</em></>}
        intro={collection ? collection.intro : 'A selection of designs from C.P. Jewellers. Visit our stores in Kohka or Supela, Bhilai to see the full range.'}
        crumbs={collection ? [['Collections', '/collections'], [collection.name]] : [['Jewellery']]}
        image={collection ? collection.image : 'handsRings'}
        imageAlt={collection ? collection.alt : 'Hands with fine rings resting on a white shirt with layered necklaces'}
        imagePosition="70% 40%"
      />

      <SectionCard tone="sand" clip={false} label={`${list.length} pieces`} aria-label="Products">
        <div className="px-3 pb-6 pt-20 sm:px-4 lg:px-5 lg:pb-8">
          {/* Floating glass filter bar */}
          <div className="sticky-under-nav z-30 mb-8 flex flex-col gap-2 rounded-[22px] bg-cream p-2 shadow-[0_14px_40px_-22px_rgba(51,37,29,.75)] ring-1 ring-line/70 sm:flex-row sm:items-center sm:justify-between sm:rounded-full">
            <div className="no-scrollbar flex gap-1 overflow-x-auto" role="tablist" aria-label="Filter by category">
              {collection ? (
                collections.map((c) => (
                  <Link key={c.slug} to={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined} className={chip(c.slug === slug)}>
                    {c.name}
                  </Link>
                ))
              ) : (
                ['all', ...collections.map((c) => c.slug)].map((c) => (
                  <button key={c} type="button" role="tab" aria-selected={filter === c} onClick={() => change(() => setFilter(c))} className={chip(filter === c)}>
                    {c === 'all' ? 'All pieces' : c}
                  </button>
                ))
              )}
            </div>
            <label className="label flex items-center justify-between gap-3 px-3 text-xs sm:justify-end">
              Sort
              <select value={sort} onChange={(e) => change(() => setSort(e.target.value))} className="cursor-pointer rounded-full bg-ivory/80 px-4 py-2.5 font-sans text-sm normal-case tracking-normal focus:outline-none focus:ring-1 focus:ring-cocoa">
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
          </div>

          <div ref={grid} className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((p) => (
              <div key={p.id} data-flip-id={p.id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
          {list.length > shown.length && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <button type="button" onClick={() => setCount((c) => c + PAGE)} className="btn btn-dark min-h-11 px-6">Load more designs</button>
              <p className="text-xs text-muted">Showing {shown.length} of {list.length}</p>
            </div>
          )}
        </div>
      </SectionCard>
    </Page>
  );
}
