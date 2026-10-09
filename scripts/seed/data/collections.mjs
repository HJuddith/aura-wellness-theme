// 6 collections. Automatiques (rule) = basées sur un tag produit ; manuelle = produits ajoutés par le script.
export const collections = [
  { handle: 'treatments', title: 'Treatments', rule: 'treatment',
    description: '<p>All our massages, facials and spa packages.</p>' },
  { handle: 'massages', title: 'Massages', rule: 'massage',
    description: '<p>From gentle Swedish strokes to deep tissue work and hot stones.</p>' },
  { handle: 'facials', title: 'Facials', rule: 'facial',
    description: '<p>Skin rituals for radiance, hydration and renewal.</p>' },
  { handle: 'packages', title: 'Packages', rule: 'package',
    description: '<p>Spa journeys that combine several treatments, from a half day to a full day.</p>' },
  { handle: 'products', title: 'Products', rule: 'retail',
    description: '<p>Take the spa home: oils and candles used in our treatment rooms.</p>' },
  { handle: 'gift-cards', title: 'Gift Cards', rule: null,
    description: '<p>The perfect present: a moment of calm, valid on every treatment.</p>' },
];
