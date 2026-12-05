import { lazy, Suspense } from 'react';
import Page from '../components/Page';
import Hero from '../sections/Hero';

// Below-the-fold sections ship as separate chunks, so the first screen
// (hero) loads and paints sooner. They start downloading right away.
const EditorialGallery = lazy(() => import('../sections/EditorialGallery'));
const DesignedWithIntention = lazy(() => import('../sections/DesignedWithIntention'));
const ExtraordinaryCollections = lazy(() => import('../sections/ExtraordinaryCollections'));
const FeaturedProducts = lazy(() => import('../sections/FeaturedProducts'));
const InstagramGallery = lazy(() => import('../sections/InstagramGallery'));
const BrandStory = lazy(() => import('../sections/BrandStory'));

/** Keeps roughly a section's height while its code arrives (no jump). */
const Hold = () => <div aria-hidden="true" className="min-h-[80vh]" />;

export default function Home() {
  return (
    <Page description="C.P. Jewellers — gold, silver and diamond jewellery stores in Bhilai, Chhattisgarh: main store on Sirsa Road, Kohka and branch at Shop no 133, Akash Ganga, Supela. Browse necklaces, earrings, jhumkas, bangles, rings and more.">
      <Hero />
      <Suspense fallback={<Hold />}>
        <EditorialGallery />
        <DesignedWithIntention />
        <ExtraordinaryCollections />
        <FeaturedProducts />
        <InstagramGallery />
        <BrandStory />
      </Suspense>
    </Page>
  );
}
