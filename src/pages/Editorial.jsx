import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Page from '../components/Page';
import PageHeader from '../components/PageHeader';
import ImageReveal from '../components/ImageReveal';
import SectionCard, { RoundArrow } from '../components/SectionCard';
import InstagramGallery from '../sections/InstagramGallery';
import { useGsap } from '../hooks/useGsap';
import { fadeUp } from '../animations/scrollAnimations';

const GUIDES = [
  { image: 'heroModel', title: 'Choosing jewellery for a wedding', tag: 'Wedding', text: 'Necklace sets, earrings and bangles — plan the look for the big day.', to: '/collections/necklaces', span: 'lg:col-span-7', ratio: 'aspect-[4/5] lg:aspect-[6/5]' },
  { image: 'hoopModel', title: 'Gold hoops for every day', tag: 'Earrings', text: 'Why simple hoops suit everything from daily wear to festivals.', to: '/collections/earrings', span: 'lg:col-span-5', ratio: 'aspect-[4/5] lg:aspect-auto lg:h-full' },
  { image: 'ringTray', title: 'Choosing a ring', tag: 'Rings', text: 'Size, style and the questions worth asking before you buy.', to: '/collections/rings', span: 'lg:col-span-5', ratio: 'aspect-[4/5]' },
  { image: 'layeredChains', title: 'On layering chains', tag: 'Style', text: 'Two or three chains of different lengths — wear what you love.', to: '/collections/necklaces', span: 'lg:col-span-7', ratio: 'aspect-[4/5] lg:aspect-auto lg:h-full' },
];

export default function Editorial() {
  const scope = useGsap((root) => fadeUp(root.querySelectorAll('[data-meta]'), { stagger: 0.1, y: 20 }));
  return (
    <Page title="Guides" description="Jewellery guides and style notes from C.P. Jewellers, Kohka & Supela, Bhilai.">
      <PageHeader
        eyebrow="Guides"
        title={<>Jewellery <em>notes</em></>}
        intro="Simple guides to help you choose, wear and care for your jewellery."
        crumbs={[['Guides']]}
        image="earringsBook"
        imageAlt="Gold knot earrings on an open book beside dried flowers and a gilt mirror"
        imagePosition="70% 50%"
      />

      <SectionCard tone="sand" label="All guides" innerRef={scope}>
        <div className="grid gap-3 p-3 pt-16 sm:gap-4 sm:p-4 sm:pt-16 lg:grid-cols-12 lg:p-5 lg:pt-20">
          {GUIDES.map((g) => (
            <article key={g.title} className={`relative ${g.span}`}>
              <Link to={g.to} className="group block h-full">
                <ImageReveal name={g.image} alt={g.title} sizes="(min-width: 1024px) 55vw, 100vw" className={`${g.ratio} min-h-[360px] rounded-[24px]`} />
                <div data-meta className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-4 rounded-2xl bg-cream/92 p-4 sm:inset-x-4 sm:bottom-4 sm:p-5">
                  <div>
                    <p className="label text-xs text-gold">{g.tag}</p>
                    <h2 className="mt-1 font-display text-2xl leading-tight lg:text-3xl">{g.title}</h2>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{g.text}</p>
                  </div>
                  <RoundArrow><ArrowUpRight size={15} strokeWidth={1.4} /></RoundArrow>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </SectionCard>
      <InstagramGallery />
    </Page>
  );
}
