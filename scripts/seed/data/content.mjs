// Blog "news" (Journal) : 6 articles. Pages : 6 (Contact utilise le modèle page.contact du thème).
const p = (t) => `<p>${t}</p>`;
const h2 = (t) => `<h2>${t}</h2>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

export const blog = { handle: 'news', title: 'Journal' };

export const articles = [
  {
    handle: 'the-benefits-of-aromatherapy', title: 'The benefits of aromatherapy', author: 'Maya Laurent', tags: ['aromatherapy', 'wellbeing'],
    summary: 'How essential oils work on body and mind, and how to choose the right blend for you.',
    body: p('Aromatherapy uses plant essential oils to support relaxation and wellbeing. Inhaled or applied through massage, scents reach the limbic system, the part of the brain linked to emotions and memory.') +
      h2('Three oils we love') + ul(['<strong>Lavender</strong>: calming, ideal before sleep.', '<strong>Eucalyptus</strong>: clears the mind and the breath.', '<strong>Bergamot</strong>: bright and uplifting.']) +
      p('During an Aromatherapy Session, your therapist blends oils with you based on how you feel that day.'),
  },
  {
    handle: 'how-to-prepare-for-your-first-spa-visit', title: 'How to prepare for your first spa visit', author: 'Aura Wellness', tags: ['guide'],
    summary: 'Arrival time, what to wear, what to tell your therapist: everything you need for a relaxed first visit.',
    body: p('A first spa visit should feel easy. Here is what we recommend.') +
      ul(['Arrive 15 minutes early to fill in a short health form and enjoy a tea.', 'Wear comfortable clothes: we provide a robe, slippers and disposable underwear.', 'Tell your therapist about any injury, pregnancy or allergy.', 'Avoid a heavy meal or alcohol just before your treatment.']) +
      p('Above all, there is no right or wrong way to relax. Ask anything, at any time.'),
  },
  {
    handle: 'the-ritual-of-hot-stone-massage', title: 'The ritual of hot stone massage', author: 'Maya Laurent', tags: ['massage', 'ritual'],
    summary: 'Where hot stone therapy comes from and why warmth helps muscles let go.',
    body: p('Warm stones have been used for centuries to soothe the body. Basalt, a volcanic rock, holds heat for a long time and releases it slowly.') +
      p('Placed along the spine and in the palms, then used as an extension of the therapist\'s hands, the stones relax muscles faster than hands alone, which allows a deep yet gentle massage.') +
      p('Hot Stone Therapy is not recommended during pregnancy or for people with circulation problems. Ask us if in doubt.'),
  },
  {
    handle: '5-self-care-rituals-for-busy-people', title: '5 self-care rituals for busy people', author: 'Aura Wellness', tags: ['self-care'],
    summary: 'Small rituals that fit into a busy day and make a real difference.',
    body: ul(['<strong>Three slow breaths</strong> before opening your inbox.', '<strong>A warm drink without a screen</strong>, for five minutes.', '<strong>A two-minute shoulder roll</strong> every afternoon.', '<strong>A lavender drop on your pillow</strong> at night.', '<strong>A monthly spa appointment</strong>, booked in advance like any meeting.']) +
      p('Self-care is not a luxury: it is maintenance.'),
  },
  {
    handle: 'meet-our-therapists-mayas-story', title: 'Meet our therapists: Maya\'s story', author: 'Aura Wellness', tags: ['team'],
    summary: 'Maya has been a massage therapist for twelve years. She tells us what brought her to Aura.',
    body: p('Maya trained in Swedish and deep tissue massage in Lyon, then studied aromatherapy in Grasse. She joined Aura Wellness when it opened.') +
      p('"What I love most is the moment someone arrives tense and leaves lighter. Every body tells a story, and my job is to listen to it."') +
      p('You can book Maya for any massage or aromatherapy treatment.'),
  },
  {
    handle: 'why-gift-cards-are-the-perfect-present', title: 'Why gift cards are the perfect present', author: 'Aura Wellness', tags: ['gift'],
    summary: 'Never the wrong size, never the wrong colour: a gift card offers time for oneself.',
    body: p('A spa gift card lets the person you love choose their own moment of calm: a massage, a facial or a full day.') +
      ul(['Delivered instantly by email.', 'Valid on every treatment, package and product.', 'Valid for 12 months.']) +
      p('Perfect for birthdays, thank-yous and last-minute gifts.'),
  },
];

export const pages = [
  {
    handle: 'about', title: 'About',
    body: p('Aura Wellness opened in 2019 in a former bathhouse near the Parc Monceau, in Paris. Our idea was simple: a spa where time slows down, without fuss or pretence.') +
      p('Our six therapists are certified in massage, aesthetics and aromatherapy. We work with French, plant-based products and change our rituals with the seasons.') +
      p('Whether you come for an hour or a whole day, our promise is the same: to give you back a little time for yourself.'),
  },
  {
    handle: 'booking', title: 'Booking',
    body: h2('How to book') +
      ul(['Choose a treatment or package in our Treatments page.', 'Click <strong>Book now</strong>: you will be redirected to our online booking calendar.', 'Pick a date, a time and, if you wish, a therapist.', 'You receive a confirmation by email and a reminder the day before.']) +
      h2('Cancellation') + p('Free cancellation up to 24 hours before your appointment. Later cancellations or no-shows are charged 50% of the treatment price.') +
      h2('Gift cards') + p('Gift cards can be used when booking online or at the spa reception.'),
  },
  {
    handle: 'faq', title: 'FAQ',
    body: h2('When should I arrive?') + p('Please arrive 15 minutes before your appointment to complete a short health form and settle in.') +
      h2('What should I wear?') + p('Come as you are. We provide a robe, slippers and disposable underwear.') +
      h2('Can I book a treatment while pregnant?') + p('Yes, from the second trimester, with our prenatal massage. Some treatments, such as hot stones, are not suitable.') +
      h2('What is your cancellation policy?') + p('Free cancellation up to 24 hours before. After that, 50% of the price is charged.') +
      h2('Can I choose my therapist?') + p('Yes, when booking online or by phone, subject to availability.') +
      h2('How long are gift cards valid?') + p('12 months from the date of purchase, on every treatment and product.'),
  },
  {
    handle: 'mentions-legales', title: 'Mentions légales',
    body: p('<strong>Éditeur du site</strong> : Aura Wellness SAS (société fictive de démonstration), 12 rue des Thermes, 75008 Paris. Capital : 10 000 €. RCS Paris 000 000 000. Téléphone : +33 1 23 45 67 89. E-mail : contact@aura-wellness-demo.com.') +
      p('<strong>Directrice de la publication</strong> : Maya Laurent.') +
      p('<strong>Hébergement</strong> : Shopify Inc., 151 O\'Connor Street, Ground floor, Ottawa, ON K2P 2L8, Canada.') +
      p('Contenu de démonstration : remplacez ces informations par celles de votre entreprise.'),
  },
  {
    handle: 'cookies', title: 'Cookie policy',
    body: p('This store uses cookies to make the site work (cart, session, security), to measure audience and, with your consent, for marketing.') +
      h2('Managing your choices') + p('You can accept or refuse non-essential cookies at any time from the cookie banner, or in your browser settings.') +
      h2('Duration') + p('Cookies are kept for a maximum of 13 months.') +
      p('Demonstration content: adapt this policy to the cookies actually used by your store and apps.'),
  },
  {
    handle: 'reviews', title: 'Reviews', templateSuffix: 'reviews',
    body: p('What our guests say about their visit. Reviews are collected after each treatment and published unedited.'),
  },
  {
    handle: 'contact', title: 'Contact', templateSuffix: 'contact',
    body: p('A question about a treatment, a booking or a gift card? Write to us and our team will reply within 24 hours.'),
  },
];
