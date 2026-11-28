import Page from '../components/Page';
import Hero from '../sections/Hero';
import EditorialGallery from '../sections/EditorialGallery';
import DesignedWithIntention from '../sections/DesignedWithIntention';
import ExtraordinaryCollections from '../sections/ExtraordinaryCollections';
import InstagramGallery from '../sections/InstagramGallery';
import FeaturedProducts from '../sections/FeaturedProducts';
import BrandStory from '../sections/BrandStory';

export default function Home() {
  return (
    <Page description="C.P. Jewellers — gold, silver and diamond jewellery store at Shop no 133, Akash Ganga, Supela, Bhilai, Chhattisgarh. Call 088171 99991.">
      <Hero />
      <EditorialGallery />
      <DesignedWithIntention />
      <ExtraordinaryCollections />
      <FeaturedProducts />
      <InstagramGallery />
      <BrandStory />
    </Page>
  );
}
