// Editable site copy & hero (overridden by the admin's published content).
export const SITE = {
  hero: {
    script: 'Timeless Elegance',
    tagline: 'Tradition Meets Modern Luxury',
    intro: 'Timeless jewellery, thoughtfully chosen for every celebration — at Kohka & Supela, Bhilai.',
    slides: [
      { image: 'roseRing', alt: 'Rose gold cluster ring set with champagne stones, resting on soft beige fabric', position: '50% 62%' },
      { image: 'stackRing', alt: 'Rose gold stacking rings with a line of small diamonds on cream fabric', position: '50% 55%' },
      { image: 'ringStack', alt: 'Stacked gold rings with diamond-set heart and round motifs', position: '50% 58%' },
    ],
  },
  texts: {
    editIntro: 'Rings that mark a promise, hoops for every day and pendants made to stay close to the heart — a glimpse of what you will find at C.P. Jewellers.',
    philosophyLede: 'Jewellery is part of every family celebration — we help you choose it with care.',
    philosophyBody: 'Whether it is a wedding set, a festival gift or a piece for everyday wear, visit C.P. Jewellers at our main store on Sirsa Road, Kohka, or our branch at Akash Ganga, Supela. Take your time, see the designs in person and ask us anything about the pieces you like.',
    collectionsIntro: 'Weddings, festivals, gifts or everyday wear — explore our collections and visit the store to see each piece in person.',
    featuredIntro: 'A few designs to start with. Prices shown are indicative — visit or call the store for today’s price.',
    storyLede: 'C.P. Jewellers (सी.पी. ज्वैलर्स) has jewellery stores in Bhilai — our main store on Sirsa Road, Kohka and a branch at Akash Ganga, Supela.',
    footerAbout: 'Jewellery stores in Kohka & Supela, Bhilai — gold, silver and diamond jewellery for weddings, festivals and everyday wear.',
  },
  // Show product prices on the website (Admin → Products). Each product can also hide its own price.
  showPrices: true,
  // Today's metal rates (managed in admin → Gold rates)
  rates: { showOnSite: false, mode: 'manual', live: false, items: [], updatedAt: 0, note: '' },
};
