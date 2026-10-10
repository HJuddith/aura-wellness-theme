// Politiques Shopify (Paramètres > Politiques). Textes de démonstration, à faire valider par un juriste pour une vraie boutique.
const p = (t) => `<p>${t}</p>`;
const demo = p('<em>Demonstration content for the Aura Wellness theme. Replace it with your own policy.</em>');

export const policies = [
  {
    type: 'REFUND_POLICY',
    body: p('Treatments can be cancelled free of charge up to 24 hours before the appointment. Later cancellations are charged 50% of the price.') +
      p('Unopened products can be returned within 30 days of delivery for a full refund. Gift cards are non-refundable but valid for 12 months.') + demo,
  },
  {
    type: 'PRIVACY_POLICY',
    body: p('We collect only the data needed to process your bookings and orders (name, email, phone, address) and, with your consent, to send our newsletter.') +
      p('Your data is never sold. You can access, correct or delete it at any time by writing to contact@aura-wellness-demo.com.') + demo,
  },
  {
    type: 'TERMS_OF_SERVICE',
    body: p('These terms govern the use of this store and the purchase of treatments, products and gift cards from Aura Wellness SAS, 12 rue des Thermes, 75008 Paris.') +
      p('Prices include VAT. Treatments are subject to availability and to the health form completed on arrival.') + demo,
  },
  {
    type: 'SHIPPING_POLICY',
    body: p('Products ship within 2 business days from Paris. Delivery in France takes 2 to 4 business days; in the EU, 4 to 7 business days.') +
      p('Gift cards are delivered instantly by email. Treatments are not shipped: they take place at the spa.') + demo,
  },
  {
    type: 'CONTACT_INFORMATION',
    body: p('Aura Wellness SAS — 12 rue des Thermes, 75008 Paris, France') +
      p('Phone: +33 1 23 45 67 89 — Email: contact@aura-wellness-demo.com') + demo,
  },
];
