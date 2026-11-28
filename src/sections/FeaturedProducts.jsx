import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import SectionCard from '../components/SectionCard';
import { useGsap } from '../hooks/useGsap';
import { featuredProducts } from '../data/products';
import { SITE } from '../data/site';
import { gsap, prefersReducedMotion } from '../animations/gsapConfig';


export default function FeaturedProducts() {
  const scope = useGsap((root) => {
    if (prefersReducedMotion()) return;
    gsap.from(root.querySelectorAll('[data-product]'), {
      y: 80, autoAlpha: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: root.querySelector('[data-grid]'), start: 'top 85%', once: true },
    });
  });

  return (
    <SectionCard tone="cream" label="Featured" index="04" labelledBy="shop-title" innerRef={scope}>
      <div className="px-3 pb-12 pt-24 sm:px-4 lg:px-5 lg:pb-16 lg:pt-32">
        <div className="flex flex-col justify-between gap-6 px-2 sm:px-6 lg:flex-row lg:items-end lg:px-11">
          <div id="shop-title"><SectionHeading title={<>Featured <em>pieces</em></>} /></div>
          <p className="max-w-sm text-[0.95rem] leading-relaxed text-muted">{SITE.texts.featuredIntro}</p>
        </div>
        <div data-grid className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-16 lg:grid-cols-4">
          {featuredProducts().map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <div className="mt-12 flex justify-center">
          <Link to="/jewellery" className="btn btn-dark">View all jewellery <ArrowRight size={14} strokeWidth={1.4} /></Link>
        </div>
      </div>
    </SectionCard>
  );
}
