import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Card, Field, IconBtn, PageTitle, moveItem } from '../ui';
import { ImageField } from '../ImagePicker';
import { slugify } from '../api';
import { thumb } from '../../data/images';

export default function CollectionsTab({ content, setContent }) {
  const [open, setOpen] = useState(null);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const { collections, products } = content;
  const setCols = (fn) => setContent((c) => ({ ...c, collections: fn(c.collections) }));
  const setField = (slug, k) => (e) => setCols((cs) => cs.map((c) => (c.slug === slug ? { ...c, [k]: e?.target ? e.target.value : e } : c)));

  const add = (e) => {
    e.preventDefault();
    const slug = slugify(newName);
    if (!newName.trim() || !slug) { setError('Enter a name.'); return; }
    if (collections.some((c) => c.slug === slug)) { setError('A collection with this name already exists.'); return; }
    setCols((cs) => [...cs, { slug, name: newName.trim(), title: newName.trim(), image: 'neckLayers', alt: newName.trim(), caption: '', intro: '' }]);
    setNewName('');
    setError('');
    setOpen(slug);
  };

  const remove = (c) => {
    const used = products.filter((p) => p.category === c.slug).length;
    if (used) { window.alert(`“${c.name}” still has ${used} product(s). Move them to another collection first.`); return; }
    if (window.confirm(`Delete the “${c.name}” collection?`)) setCols((cs) => cs.filter((x) => x.slug !== c.slug));
  };

  return (
    <>
      <PageTitle title={<>Coll<em>ections</em></>} description="Collections appear in the menu, on the home page and as filters on the jewellery page." />
      <Card title="Add a collection">
        <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row">
          <Field id="c-new" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Mangalsutra" maxLength={60} error={error} className="flex-1" />
          <button type="submit" className="btn btn-dark min-h-12 px-6 text-xs"><Plus size={14} /> Add</button>
        </form>
      </Card>

      <ul className="mt-6 grid gap-3">
        {collections.map((c, i) => {
          const count = products.filter((p) => p.category === c.slug).length;
          const isOpen = open === c.slug;
          return (
            <li key={c.slug} className="rounded-[22px] bg-[#EFE4D6] p-3">
              <div className="flex items-center gap-3">
                <img src={thumb(c.image)} alt="" loading="lazy" decoding="async" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                <button type="button" onClick={() => setOpen(isOpen ? null : c.slug)} aria-expanded={isOpen} className="min-w-0 flex-1 text-left">
                  <p className="truncate font-display text-xl">{c.name}</p>
                  <p className="text-xs text-muted">/collections/{c.slug} · {count} product{count === 1 ? '' : 's'}</p>
                </button>
                <IconBtn label="Move up" disabled={i === 0} onClick={() => setCols((cs) => moveItem(cs, i, i - 1))}><ArrowUp size={15} /></IconBtn>
                <IconBtn label="Move down" disabled={i === collections.length - 1} onClick={() => setCols((cs) => moveItem(cs, i, i + 1))}><ArrowDown size={15} /></IconBtn>
                <IconBtn label="Delete" danger onClick={() => remove(c)}><Trash2 size={15} /></IconBtn>
                <IconBtn label={isOpen ? 'Collapse' : 'Edit'} onClick={() => setOpen(isOpen ? null : c.slug)}><ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} /></IconBtn>
              </div>
              {isOpen && (
                <div className="mt-3 grid gap-4 rounded-2xl bg-cream p-4 md:grid-cols-[1fr_260px]">
                  <div className="grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id={`c-name-${c.slug}`} label="Menu name" value={c.name} onChange={setField(c.slug, 'name')} maxLength={60} />
                      <Field id={`c-title-${c.slug}`} label="Page title" value={c.title} onChange={setField(c.slug, 'title')} maxLength={80} />
                    </div>
                    <Field id={`c-cap-${c.slug}`} label="Short caption" value={c.caption} onChange={setField(c.slug, 'caption')} maxLength={200} />
                    <Field id={`c-intro-${c.slug}`} as="textarea" rows={3} label="Intro (collection page)" value={c.intro} onChange={setField(c.slug, 'intro')} maxLength={400} />
                    <Field id={`c-alt-${c.slug}`} label="Photo description" value={c.alt} onChange={setField(c.slug, 'alt')} maxLength={200} />
                  </div>
                  <ImageField label="Photo" value={c.image} onChange={setField(c.slug, 'image')} aspect="aspect-[3/4]" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
