// Avis clients (métaobjets "review") lus par sections/reviews.liquid (page.reviews).
// Dates relatives au jour du seed (daysAgo) : les filtres "30 / 90 derniers jours" restent pertinents.
// product : handle d'un produit de data/products.mjs (filtre par type de soin) ; null = avis sur le spa en général.
// Répartition : 8 × 5★, 3 × 4★, 1 × 3★ — 7 réponses du spa.
// Contenu en anglais (langue par défaut) ; version FR via Translate & Adapt (voir README > Translating reviews).

export const reviewDefinition = {
  type: 'review',
  name: 'Review',
  displayNameKey: 'author',
  fields: [
    { key: 'rating', name: 'Rating', type: 'number_integer', required: true, validations: [{ name: 'min', value: '1' }, { name: 'max', value: '5' }] },
    { key: 'title', name: 'Title', type: 'single_line_text_field' },
    { key: 'body', name: 'Body', type: 'multi_line_text_field', required: true },
    { key: 'author', name: 'Author', type: 'single_line_text_field', required: true },
    { key: 'date', name: 'Date', type: 'date' },
    { key: 'product', name: 'Product', type: 'product_reference' },
    { key: 'photo', name: 'Photo', type: 'file_reference', validations: [{ name: 'file_type_options', value: '["Image"]' }] },
    { key: 'verified', name: 'Verified', type: 'boolean' },
    { key: 'merchant_reply', name: 'Merchant reply', type: 'multi_line_text_field' },
    { key: 'merchant_replied_at', name: 'Merchant replied at', type: 'date' },
  ],
};

export const reviews = [
  {
    handle: 'sophie-l-deep-tissue', author: 'Sophie L.', rating: 5, daysAgo: 6, product: 'deep-tissue-massage', verified: true,
    title: 'Exactly what I needed',
    body: 'The deep tissue massage was perfect. Maya found every knot without ever forcing. Highly recommend.',
    reply: 'Thank you Sophie! Maya will be delighted to read your feedback. See you soon.', replyAfter: 1,
  },
  {
    handle: 'claire-m-radiance-facial', author: 'Claire M.', rating: 5, daysAgo: 12, product: 'radiance-facial', verified: true,
    title: 'Glowing skin',
    body: 'Beautiful setting and attentive staff. The facial ritual left my skin glowing.',
    reply: 'Thank you Claire. We\'re glad the facial ritual pleased you. Looking forward to welcoming you again.', replyAfter: 2,
  },
  {
    handle: 'emilie-r-half-day', author: 'Émilie R.', rating: 5, daysAgo: 19, product: 'half-day-escape', verified: true,
    title: 'A true escape',
    body: 'The half-day package is really worth it. You leave completely relaxed.',
    reply: 'Thank you Émilie. Half-day packages are indeed our clients\' favorite. Take care.', replyAfter: 3,
  },
  {
    handle: 'marine-f-waiting-room', author: 'Marine F.', rating: 4, daysAgo: 27, product: 'swedish-massage', verified: true,
    title: 'Very good, one detail to fix',
    body: 'Great welcome, though I found the waiting room a bit noisy.',
    reply: 'Thank you for your feedback, Marine. We\'ve noted the waiting room point; it\'s something we\'re improving this quarter.', replyAfter: 2,
  },
  {
    handle: 'laurent-s-hammam', author: 'Laurent S.', rating: 5, daysAgo: 34, product: null, verified: true,
    title: 'Flawless every time',
    body: 'Third visit and still flawless. The hammam is exceptional.',
    reply: 'Thank you Laurent, it\'s always a pleasure to welcome you. See you soon.', replyAfter: 4,
  },
  {
    handle: 'thomas-b-hot-stone', author: 'Thomas B.', rating: 5, daysAgo: 41, product: 'hot-stone-therapy', verified: true,
    title: 'Unique sensations',
    body: 'Incredible hot stone massage. Unique sensations.',
  },
  {
    handle: 'marc-d-tea', author: 'Marc D.', rating: 5, daysAgo: 48, product: null, verified: false,
    title: 'The detail that matters',
    body: 'The tea at the end is a delicious touch. Small detail that matters.',
  },
  {
    handle: 'nicolas-g-booking', author: 'Nicolas G.', rating: 4, daysAgo: 55, product: null, verified: true,
    title: 'Simple, efficient booking',
    body: 'Easy online booking, SMS reminder the day before. Very professional.',
  },
  {
    handle: 'julien-p-aromatherapy', author: 'Julien P.', rating: 4, daysAgo: 63, product: 'aromatherapy-session', verified: true,
    title: 'Subtle and soothing',
    body: 'The aromatherapy was subtle and soothing. I\'ll be back.',
  },
  {
    handle: 'anais-t-duration', author: 'Anaïs T.', rating: 3, daysAgo: 70, product: 'hydrating-facial', verified: true,
    title: 'Good, but a little short',
    body: 'A bit disappointed by the actual treatment time (announced 60min but 55 on the table).',
    reply: 'Thank you Anaïs for your honest feedback. You\'re right: the announced duration includes welcome and preparation time. We\'ll make this clearer on our site. Looking forward to welcoming you again.', replyAfter: 2,
  },
  {
    handle: 'paul-h-full-day', author: 'Paul H.', rating: 5, daysAgo: 78, product: 'full-day-sanctuary', verified: true,
    title: 'High-end from start to finish',
    // "Inès" (praticienne) plutôt que "Camille" : Camille V. est aussi l'auteure de l'avis suivant.
    body: 'High-end experience from start to finish. Thank you Inès.',
  },
  {
    handle: 'camille-v-no-rush', author: 'Camille V.', rating: 5, daysAgo: 86, product: null, verified: false,
    title: 'A spa that takes its time',
    body: 'Finally a spa that takes its time. No rush, no pressure.',
    reply: 'Thank you Camille, your message means a lot. We\'ll pass it on to the whole team.', replyAfter: 2,
  },
];
