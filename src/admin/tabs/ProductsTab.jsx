import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, IndianRupee, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { Field, IconBtn, PageTitle, Toggle, moveItem } from '../ui';
import { ImageField } from '../ImagePicker';
import { slugify, watermarkMedia } from '../api';
import { thumb } from '../../data/images';
import { KARATS, byKarat, byTag, formatPrice, productMeta } from '../../data/products';

const DEFAULT_TEXT = {
  materials: 'Ask in store for metal purity, weight and making charges.',
  care: 'Store each piece separately in a soft pouch. Wipe gently with a dry cloth and keep away from perfume and water.',
  shipping: 'Please visit our store in Kohka or Supela or call to check availability and today’s price.',
};

const blankProduct = (category) => ({ id: '', name: '', category, price: 0, badge: '', karat: '', tag: '', alt: '', description: '', ...DEFAULT_TEXT, images: ['roseRing'], featured: false, hidden: false, showPrice: true });

function ProductEditor({ initial, collections, takenIds, showAll, onSave, onClose }) {
  const [p, setP] = useState(initial);
  const [errors, setErrors] = useState({});
  useEffect(() => { setP(initial); setErrors({}); }, [initial]);
  const isNew = !initial?.id;
  const set = (k) => (e) => setP((x) => ({ ...x, [k]: e?.target ? (e.target.type === 'number' ? e.target.value : e.target.value) : e }));
  const setImg = (i, v) => setP((x) => ({ ...x, images: x.images.map((m, j) => (j === i ? v : m)) }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    const id = isNew ? slugify(p.name) : p.id;
    if (!p.name.trim()) er.name = 'Please enter a name.';
    else if (isNew && (!id || takenIds.has(id))) er.name = 'A product with this name already exists — use a different name.';
    if (!p.category) er.category = 'Choose a collection.';
    if (p.price !== '' && (Number(p.price) < 0 || !Number.isFinite(Number(p.price)))) er.price = 'Enter a valid price (0 = price on request).';
    setErrors(er);
    if (Object.keys(er).length) return;
    onSave({ ...p, id, name: p.name.trim(), price: Number(p.price) || 0, tag: String(p.tag || '').trim().toUpperCase(), alt: p.alt.trim() || p.name.trim() });
  };

  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-label={isNew ? 'New product' : 'Edit product'} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            className="flex max-h-[96svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-cream sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-7">
              <h2 className="font-display text-2xl">{isNew ? 'New product' : 'Edit product'}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand"><X size={18} /></button>
            </div>
            <div className="grid flex-1 gap-5 overflow-y-auto p-5 sm:p-7 md:grid-cols-[1.2fr_1fr]" data-lenis-prevent>
              <div className="space-y-4">
                <Field id="p-name" label="Name *" value={p.name} onChange={set('name')} maxLength={100} error={errors.name} hint={isNew ? `Page link: /product/${slugify(p.name) || '…'}` : `Page link: /product/${p.id}`} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="p-cat" className="label mb-1.5 block px-1 text-xs text-muted">Collection *</label>
                    <select id="p-cat" value={p.category} onChange={set('category')} className={`w-full rounded-2xl bg-white/85 px-4 py-3 outline-none ring-1 focus:ring-2 ${errors.category ? 'ring-red-400' : 'ring-line focus:ring-cocoa'}`}>
                      <option value="">Choose…</option>
                      {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </select>
                    {errors.category && <p role="alert" className="mt-1 px-1 text-xs text-red-600">{errors.category}</p>}
                  </div>
                  <Field id="p-price" type="number" min={0} step="1" label="Price (₹)" value={p.price} onChange={set('price')} error={errors.price} hint="0 shows “Price on request”" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="p-karat" className="label mb-1.5 block px-1 text-xs text-muted">Carat (purity)</label>
                    <select id="p-karat" value={p.karat || ''} onChange={set('karat')} className="w-full rounded-2xl bg-white/85 px-4 py-3 outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa">
                      <option value="">Not set</option>
                      {KARATS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
                    </select>
                    <p className="mt-1 px-1 text-xs text-muted">On the tag: 91.6 = 22K, 83.33 = 20K, 75.00 = 18K</p>
                  </div>
                  <Field id="p-tag" label="Tag no." value={p.tag || ''} onChange={set('tag')} maxLength={20} placeholder="e.g. ER158, DP141" hint="The code on the shop’s tag" />
                </div>
                <Field id="p-badge" label="Badge" value={p.badge} onChange={set('badge')} maxLength={30} placeholder="e.g. New, Bestseller" />
                <Field id="p-desc" as="textarea" rows={3} label="Description" value={p.description} onChange={set('description')} maxLength={800} />
                <Field id="p-mat" as="textarea" rows={2} label="Materials" value={p.materials} onChange={set('materials')} maxLength={300} />
                <Field id="p-care" as="textarea" rows={2} label="Care" value={p.care} onChange={set('care')} maxLength={400} />
                <Field id="p-ship" as="textarea" rows={2} label="Availability" value={p.shipping} onChange={set('shipping')} maxLength={400} />
                <div className="flex flex-wrap gap-6">
                  <Toggle checked={p.featured} onChange={set('featured')} label="Featured" hint="Shown on the home page" />
                  <Toggle checked={!p.hidden} onChange={(v) => setP((x) => ({ ...x, hidden: !v }))} label="Visible on site" />
                  <Toggle checked={p.showPrice !== false} onChange={(v) => setP((x) => ({ ...x, showPrice: v }))} label="Show price" hint={showAll ? 'Price on the website for this piece' : 'All prices are hidden right now (Products → Show prices)'} />
                </div>
              </div>
              <div className="space-y-3">
                <p className="label px-1 text-xs text-muted">Photos (first is the main one)</p>
                {p.images.map((m, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="flex-1"><ImageField watermark value={m} onChange={(v) => setImg(i, v)} aspect="aspect-[4/3]" onRemove={p.images.length > 1 ? () => setP((x) => ({ ...x, images: x.images.filter((_, j) => j !== i) })) : undefined} /></div>
                    <div className="flex flex-col">
                      <IconBtn label="Move up" disabled={i === 0} onClick={() => setP((x) => ({ ...x, images: moveItem(x.images, i, i - 1) }))}><ArrowUp size={15} /></IconBtn>
                      <IconBtn label="Move down" disabled={i === p.images.length - 1} onClick={() => setP((x) => ({ ...x, images: moveItem(x.images, i, i + 1) }))}><ArrowDown size={15} /></IconBtn>
                    </div>
                  </div>
                ))}
                {p.images.length < 6 && (
                  <button type="button" onClick={() => setP((x) => ({ ...x, images: [...x.images, x.images[0] || 'roseRing'] }))} className="btn btn-light min-h-10 w-full text-xs"><Plus size={14} /> Add photo</button>
                )}
                <Field id="p-alt" label="Photo description (accessibility)" value={p.alt} onChange={set('alt')} maxLength={200} hint="Describe the main photo for screen readers." />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-line px-5 py-4 sm:px-7">
              <button type="button" onClick={onClose} className="btn btn-outline min-h-11 px-6">Cancel</button>
              <button type="submit" className="btn btn-dark min-h-11 px-7">Done</button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function ProductsTab({ content, setContent }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState('list'); // list | karat | tag
  const [editing, setEditing] = useState(null);
  const { products, collections } = content;
  const showAll = content.showPrices !== false;
  const pricesShown = products.filter((p) => p.showPrice !== false).length;
  const setAllItems = (v) => setContent((c) => ({ ...c, products: c.products.map((p) => ({ ...p, showPrice: v })) }));
  const colName = (slug) => collections.find((c) => c.slug === slug)?.name || slug || '—';

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const rows = products.map((p, i) => ({ p, i })).filter(({ p }) => (cat === 'all' || p.category === cat) && (!t || p.name.toLowerCase().includes(t) || String(p.tag || '').toLowerCase().includes(t)));
    if (sort === 'karat') rows.sort((a, b) => byKarat(a.p, b.p) || byTag(a.p, b.p));
    if (sort === 'tag') rows.sort((a, b) => byTag(a.p, b.p));
    return rows;
  }, [products, q, cat, sort]);
  // make the sorted order the real order on the website (within each collection the site keeps this order)
  const applyOrder = () => {
    const cmp = sort === 'karat' ? (a, b) => byKarat(a, b) || byTag(a, b) : byTag;
    if (!window.confirm(`Arrange all products by ${sort === 'karat' ? 'carat' : 'tag no.'} on the website? You can still move them by hand afterwards.`)) return;
    setContent((c) => ({ ...c, products: [...c.products].sort(cmp) }));
    setSort('list');
  };
  const withKarat = products.filter((p) => p.karat).length;
  const withTag = products.filter((p) => p.tag).length;

  const setProducts = (fn) => setContent((c) => ({ ...c, products: fn(c.products) }));
  const save = (p) => {
    setProducts((ps) => (ps.some((x) => x.id === p.id) ? ps.map((x) => (x.id === p.id ? p : x)) : [...ps, p]));
    setEditing(null);
  };
  const duplicate = (p) => {
    let n = 2;
    while (products.some((x) => x.id === `${p.id}-${n}`)) n += 1;
    setProducts((ps) => [...ps, { ...p, id: `${p.id}-${n}`, name: `${p.name} (copy)`, hidden: true }]);
  };
  const remove = (p) => { if (window.confirm(`Delete “${p.name}”? It will disappear from the site after you publish.`)) setProducts((ps) => ps.filter((x) => x.id !== p.id)); };
  const toggle = (p, k) => setProducts((ps) => ps.map((x) => (x.id === p.id ? { ...x, [k]: !x[k] } : x)));

  // older uploaded product photos (saved before the watermark) → re-save them with the mark
  const unmarked = [...new Set(products.flatMap((p) => p.images).filter((r) => /^media:m/.test(r)))];
  const [marking, setMarking] = useState({ busy: false, done: 0, error: '' });
  const markOld = async () => {
    setMarking({ busy: true, done: 0, error: '' });
    const map = {};
    try {
      for (const ref of unmarked) {
        map[ref] = `media:${await watermarkMedia(ref.slice(6))}`;
        setMarking((m) => ({ ...m, done: m.done + 1 }));
      }
    } catch (e) { setMarking((m) => ({ ...m, error: e.message })); }
    if (Object.keys(map).length) setProducts((ps) => ps.map((p) => ({ ...p, images: p.images.map((r) => map[r] || r) })));
    setMarking((m) => ({ ...m, busy: false }));
  };

  return (
    <>
      <PageTitle title={<>Prod<em>ucts</em></>} description={`${products.length} products · ${products.filter((p) => p.featured && !p.hidden).length} featured on the home page (first 4 are shown).`}
        actions={<button type="button" onClick={() => setEditing(blankProduct(collections[0]?.slug || ''))} className="btn btn-dark min-h-11 px-5 text-xs"><Plus size={14} /> Add product</button>} />

      <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-[#EFE4D6] p-4 sm:flex-row sm:items-center sm:justify-between">
        <Toggle checked={showAll} onChange={(v) => setContent((c) => ({ ...c, showPrices: v }))} label="Show prices on the website"
          hint={showAll ? `${pricesShown} of ${products.length} products show their price. Tap ₹ on a product to hide just that one.` : 'All prices are hidden — customers see no price on any product.'} />
        {showAll && (
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setAllItems(true)} className="btn btn-light min-h-10 px-4 text-xs">Show all</button>
            <button type="button" onClick={() => setAllItems(false)} className="btn btn-light min-h-10 px-4 text-xs">Hide all</button>
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or tag no.…" className="w-full rounded-full bg-white/85 py-3 pl-11 pr-4 text-sm outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa" />
        </label>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by collection" className="rounded-full bg-white/85 px-4 py-3 text-sm outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa">
          <option value="all">All collections</option>
          {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="rounded-full bg-white/85 px-4 py-3 text-sm outline-none ring-1 ring-line focus:ring-2 focus:ring-cocoa">
          <option value="list">Website order</option>
          <option value="karat">By carat (24K → 14K)</option>
          <option value="tag">By tag no.</option>
        </select>
      </div>
      {sort !== 'list' && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-white/70 p-3 text-sm ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">
            Showing products {sort === 'karat' ? 'by carat' : 'by tag no.'} — {sort === 'karat' ? `${withKarat} of ${products.length} have a carat` : `${withTag} of ${products.length} have a tag no.`}; the rest are at the end.
          </p>
          <button type="button" onClick={applyOrder} className="btn btn-dark min-h-10 shrink-0 px-5 text-xs">Use this order on the website</button>
        </div>
      )}

      {(unmarked.length > 0 || marking.error) && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl bg-amber-50 p-4 text-sm ring-1 ring-amber-200 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {unmarked.length > 0
              ? `${unmarked.length} uploaded product photo${unmarked.length > 1 ? 's were' : ' was'} saved before the C.P. Jewellers marking. Add the marking to ${unmarked.length > 1 ? 'them' : 'it'}, then Publish.`
              : 'Some photos could not be marked.'}
            {marking.error && <span className="mt-1 block text-red-700">{marking.error}</span>}
          </p>
          {unmarked.length > 0 && (
            <button type="button" onClick={markOld} disabled={marking.busy} className="btn btn-dark min-h-10 shrink-0 px-5 text-xs disabled:opacity-60">
              {marking.busy ? `Marking ${marking.done + 1} of ${unmarked.length}…` : 'Add marking'}
            </button>
          )}
        </div>
      )}

      <ul className="grid gap-2.5">
        {list.length === 0 && <li className="rounded-2xl bg-[#EFE4D6] p-8 text-center text-sm text-muted">No products match.</li>}
        {list.map(({ p, i }) => (
          <li key={p.id} className={`flex items-center gap-3 rounded-2xl bg-[#EFE4D6] p-2.5 ${p.hidden ? 'opacity-60' : ''}`}>
            <button type="button" onClick={() => setEditing(p)} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-20 sm:w-20" aria-label={`Edit ${p.name}`}>
              <img src={thumb(p.images[0], { marked: true })} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
            <button type="button" onClick={() => setEditing(p)} className="min-w-0 flex-1 text-left">
              <p className="truncate font-display text-lg leading-tight">{p.name}</p>
              <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
                <span>{colName(p.category)}</span>
                <span className={showAll && p.showPrice !== false ? '' : 'line-through opacity-60'}>{formatPrice(p.price)}</span>
                {showAll && p.showPrice === false && <span className="font-medium text-stone-600">Price hidden</span>}
                {productMeta(p) && <span className="font-medium text-cocoa/80">{productMeta(p)}</span>}
                {p.badge && <span className="rounded-full bg-cream px-2">{p.badge}</span>}
                {p.hidden && <span className="font-medium text-stone-600">Hidden</span>}
              </p>
            </button>
            <div className="flex shrink-0 flex-wrap justify-end">
              <IconBtn label={p.featured ? 'Remove from featured' : 'Feature on home page'} onClick={() => toggle(p, 'featured')}><Star size={15} className={p.featured ? 'fill-gold text-gold' : ''} /></IconBtn>
              <IconBtn label={p.showPrice === false ? 'Show price' : 'Hide price'} disabled={!showAll}
                onClick={() => setProducts((ps) => ps.map((x) => (x.id === p.id ? { ...x, showPrice: x.showPrice === false } : x)))}>
                <span className="relative grid place-items-center">
                  <IndianRupee size={15} className={p.showPrice === false ? 'opacity-40' : 'text-gold'} />
                  {p.showPrice === false && <span aria-hidden className="absolute h-[1.5px] w-5 rotate-45 rounded bg-current" />}
                </span>
              </IconBtn>
              <IconBtn label={p.hidden ? 'Show on site' : 'Hide from site'} onClick={() => toggle(p, 'hidden')}>{p.hidden ? <EyeOff size={15} /> : <Eye size={15} />}</IconBtn>
              <span className={sort === 'list' ? 'hidden sm:flex' : 'hidden'}>
                <IconBtn label="Move up" disabled={i === 0} onClick={() => setProducts((ps) => moveItem(ps, i, i - 1))}><ArrowUp size={15} /></IconBtn>
                <IconBtn label="Move down" disabled={i === products.length - 1} onClick={() => setProducts((ps) => moveItem(ps, i, i + 1))}><ArrowDown size={15} /></IconBtn>
                <IconBtn label="Duplicate" onClick={() => duplicate(p)}><Copy size={15} /></IconBtn>
              </span>
              <IconBtn label="Edit" onClick={() => setEditing(p)}><Pencil size={15} /></IconBtn>
              <IconBtn label="Delete" danger onClick={() => remove(p)}><Trash2 size={15} /></IconBtn>
            </div>
          </li>
        ))}
      </ul>

      <ProductEditor initial={editing} collections={collections} showAll={showAll} takenIds={new Set(products.map((p) => p.id))} onSave={save} onClose={() => setEditing(null)} />
    </>
  );
}
