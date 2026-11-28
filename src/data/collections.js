export const collections = [
  {
    slug: 'necklaces',
    name: 'Necklaces',
    title: 'Necklaces & Sets',
    image: 'neckLayers',
    alt: 'Layered gold chain necklaces with a small pendant worn at the collarbone',
    caption: 'Fine chains, pendants and sets for every occasion.',
    intro: 'Delicate chains, pendants and necklace sets — from everyday wear to wedding jewellery.',
  },
  {
    slug: 'rings',
    name: 'Rings',
    title: 'Rings',
    image: 'ringsStone',
    alt: 'Gold rings with coloured gemstones resting on a pale stone',
    caption: 'Engagement rings, bands and stone rings.',
    intro: 'Engagement rings, wedding bands and stone-set rings. Visit the store for sizing and the full range.',
  },
  {
    slug: 'earrings',
    name: 'Earrings',
    title: 'Earrings',
    image: 'hoopModel',
    alt: 'Woman with long hair wearing a gold hoop earring',
    caption: 'Hoops, studs and drops in warm gold.',
    intro: 'Hoops, studs and drops — light designs for daily wear and statement pieces for celebrations.',
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    title: 'Bracelets & Bangles',
    image: 'handsBracelet',
    alt: 'Hands wearing a delicate gold chain bracelet and fine rings',
    caption: 'Bracelets, bangles and chains that move with you.',
    intro: 'Chain bracelets, bangles and stone-set bracelets for gifting and everyday wear.',
  },
];

export const getCollection = (slug) => collections.find((c) => c.slug === slug);
