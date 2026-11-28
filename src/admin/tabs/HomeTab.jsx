import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Card, Field, IconBtn, PageTitle, Segmented, moveItem } from '../ui';
import { ImageField } from '../ImagePicker';

const POSITIONS = [
  { id: '50% 30%', label: 'Top' },
  { id: '50% 55%', label: 'Middle' },
  { id: '50% 75%', label: 'Bottom' },
];

const TEXTS = [
  ['editIntro', 'Home · “An edit of extraordinary jewels” intro'],
  ['philosophyLede', 'Home · Philosophy — large line'],
  ['philosophyBody', 'Home · Philosophy — paragraph'],
  ['collectionsIntro', 'Home · Collections intro'],
  ['featuredIntro', 'Home · Featured pieces intro'],
  ['storyLede', 'Home · Our story line'],
  ['footerAbout', 'Footer · About the store'],
];

export default function HomeTab({ content, setContent }) {
  const hero = content.hero;
  const setHero = (k) => (e) => setContent((c) => ({ ...c, hero: { ...c.hero, [k]: e?.target ? e.target.value : e } }));
  const setSlides = (fn) => setContent((c) => ({ ...c, hero: { ...c.hero, slides: fn(c.hero.slides) } }));
  const setSlide = (i, k, v) => setSlides((sl) => sl.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const setText = (k) => (e) => setContent((c) => ({ ...c, texts: { ...c.texts, [k]: e.target.value } }));

  return (
    <>
      <PageTitle title={<>Home <em>page</em></>} description="The big front-page banner, its photos and the texts used across the home page and footer." />

      <Card title="Hero heading" description="The gold script line, the tagline under the store name and the short intro.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="h-script" label="Gold script line" value={hero.script} onChange={setHero('script')} maxLength={40} />
          <Field id="h-tag" label="Tagline" value={hero.tagline} onChange={setHero('tagline')} maxLength={60} />
          <Field id="h-intro" as="textarea" rows={2} label="Intro" value={hero.intro} onChange={setHero('intro')} maxLength={200} className="sm:col-span-2" />
        </div>
      </Card>

      <Card className="mt-6" title="Hero photos" description="The slideshow behind the heading (arrows on the site switch between them). Up to 8."
        actions={<button type="button" disabled={hero.slides.length >= 8} onClick={() => setSlides((sl) => [...sl, { image: 'roseRing', alt: '', position: '50% 55%' }])} className="btn btn-dark min-h-10 px-4 text-xs disabled:opacity-40"><Plus size={14} /> Add photo</button>}>
        {hero.slides.length === 0 && <p className="text-sm text-muted">Add at least one photo.</p>}
        <ul className="grid gap-3 md:grid-cols-2">
          {hero.slides.map((s, i) => (
            <li key={i} className="rounded-2xl bg-cream p-3">
              <div className="flex items-center justify-between pb-2">
                <span className="label text-xs text-muted">Slide {i + 1}</span>
                <span className="flex">
                  <IconBtn label="Move up" onClick={() => setSlides((sl) => moveItem(sl, i, i - 1))} disabled={i === 0}><ArrowUp size={15} /></IconBtn>
                  <IconBtn label="Move down" onClick={() => setSlides((sl) => moveItem(sl, i, i + 1))} disabled={i === hero.slides.length - 1}><ArrowDown size={15} /></IconBtn>
                  <IconBtn label="Remove" danger disabled={hero.slides.length <= 1} onClick={() => setSlides((sl) => sl.filter((_, j) => j !== i))}><Trash2 size={15} /></IconBtn>
                </span>
              </div>
              <ImageField value={s.image} onChange={(v) => setSlide(i, 'image', v)} aspect="aspect-[16/9]" />
              <div className="mt-3 grid gap-3">
                <Field id={`sl-alt-${i}`} label="Describe the photo (for accessibility)" value={s.alt} onChange={(e) => setSlide(i, 'alt', e.target.value)} maxLength={200} />
                <Segmented label="Focus on" value={s.position} options={POSITIONS} onChange={(v) => setSlide(i, 'position', v)} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6" title="Page texts" description="Short paragraphs shown on the home page and footer.">
        <div className="grid gap-4 md:grid-cols-2">
          {TEXTS.map(([k, label]) => (
            <Field key={k} id={`t-${k}`} as="textarea" rows={3} label={label} value={content.texts[k] || ''} onChange={setText(k)} maxLength={400} />
          ))}
        </div>
      </Card>
    </>
  );
}
