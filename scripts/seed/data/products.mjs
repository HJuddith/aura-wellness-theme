// 12 produits + 1 carte cadeau. Prix dans la devise de la boutique (120 = 120 € ou 120 $).
// Tags : "treatment" (collection Treatments) + catégorie (massage / facial / package) ou "retail".
// Soins : pas d'expédition, stock non suivi. Durée : métachamp spa.duration + tag duration-XX.

const p = (text) => `<p>${text}</p>`;

export const products = [
  // ── Massages ──────────────────────────────────────────────
  {
    handle: 'deep-tissue-massage', title: 'Deep Tissue Massage', type: 'Massage', tags: ['treatment', 'massage'],
    duration: '60 min', price: '120.00',
    description: p('Slow, firm pressure that reaches the deeper layers of muscle to release chronic tension in the back, neck and shoulders.') +
      p('Ideal after sport or long hours at a desk. Your therapist adapts the pressure throughout the session.'),
  },
  {
    handle: 'aromatherapy-session', title: 'Aromatherapy Session', type: 'Massage', tags: ['treatment', 'massage', 'signature'],
    duration: '90 min', price: '150.00',
    description: p('A full-body massage with a blend of essential oils chosen with you: lavender to unwind, eucalyptus to breathe, citrus to uplift.') +
      p('Includes a short scent consultation and a warm towel ritual.'),
  },
  {
    handle: 'hot-stone-therapy', title: 'Hot Stone Therapy', type: 'Massage', tags: ['treatment', 'massage'],
    duration: '75 min', price: '140.00',
    description: p('Smooth basalt stones, warmed to 50 °C, glide along the body to melt away tension and improve circulation.') +
      p('A deeply grounding treatment, perfect for colder months.'),
  },
  {
    handle: 'swedish-massage', title: 'Swedish Massage', type: 'Massage', tags: ['treatment', 'massage'],
    duration: '60 min', price: '110.00',
    description: p('The classic relaxing massage: long flowing strokes, gentle kneading and light pressure to calm the nervous system.') +
      p('A perfect first massage if you are new to spa treatments.'),
  },
  // ── Facials ───────────────────────────────────────────────
  {
    handle: 'radiance-facial', title: 'Radiance Facial', type: 'Facial', tags: ['treatment', 'facial', 'signature'],
    duration: '60 min', price: '130.00',
    description: p('Gentle exfoliation, a vitamin C mask and a lymphatic face massage to restore glow to tired skin.') +
      p('Suitable for all skin types.'),
  },
  {
    handle: 'hydrating-facial', title: 'Hydrating Facial', type: 'Facial', tags: ['treatment', 'facial'],
    duration: '45 min', price: '95.00',
    description: p('A quenching treatment with hyaluronic serum and a cooling gel mask for dry or dehydrated skin.') +
      p('Short enough for a lunch break.'),
  },
  {
    handle: 'anti-aging-ritual', title: 'Anti-Aging Ritual', type: 'Facial', tags: ['treatment', 'facial'],
    duration: '90 min', price: '180.00',
    description: p('Our most complete facial: double cleanse, enzyme peel, sculpting massage and a peptide-rich mask to smooth and firm.') +
      p('Includes a hand and scalp massage while the mask works.'),
  },
  // ── Packages ──────────────────────────────────────────────
  {
    handle: 'half-day-escape', title: 'Half-Day Escape', type: 'Package', tags: ['treatment', 'package'],
    duration: '2h30', price: '240.00', compareAt: '280.00',
    description: p('Swedish massage (60 min), Radiance Facial (60 min) and 30 minutes of quiet time in our relaxation lounge with herbal tea.') +
      p('Save compared to booking each treatment separately.'),
  },
  {
    handle: 'couples-retreat', title: 'Couples Retreat', type: 'Package', tags: ['treatment', 'package'],
    duration: '2h', price: '380.00',
    description: p('Side-by-side aromatherapy massages in our private duo suite, followed by a shared foot ritual and a glass of sparkling tea.') +
      p('Price for two guests.'),
  },
  {
    handle: 'full-day-sanctuary', title: 'Full-Day Sanctuary', type: 'Package', tags: ['treatment', 'package', 'signature'],
    duration: '6h', price: '520.00', compareAt: '600.00',
    description: p('A whole day for yourself: hot stone therapy, anti-aging ritual, body scrub, healthy lunch and unlimited access to the relaxation lounge.') +
      p('Our most generous ritual.'),
  },
  // ── Products ──────────────────────────────────────────────
  {
    handle: 'massage-oil-lavender', title: 'Massage Oil — Lavender', type: 'Body oil', tags: ['retail'],
    price: '35.00', physical: true,
    description: p('Our signature massage oil, 100 ml. Sweet almond and jojoba oils with French lavender essential oil.') +
      p('Warm a few drops between your palms and massage into the skin.'),
  },
  {
    handle: 'aromatherapy-candle', title: 'Aromatherapy Candle', type: 'Candle', tags: ['retail'],
    price: '45.00', physical: true,
    description: p('Hand-poured soy wax candle with cedarwood, bergamot and vetiver. About 40 hours of burn time.') +
      p('Bring the scent of the spa home.'),
  },
];

// Vraie carte cadeau Shopify (montants = variantes). Ajoutée à la collection manuelle "gift-cards".
export const giftCard = {
  handle: 'aura-gift-card', title: 'Aura Gift Card', type: 'Gift card', tags: ['gift-card'],
  amounts: ['50.00', '100.00', '150.00', '200.00'],
  description: p('Offer a moment of calm. Our gift card is valid on every treatment, package and product, in the spa or online.') +
    p('Delivered by email instantly, valid for 12 months.'),
};
