// Menus par défaut de toute boutique : "main-menu" et "footer" (jamais dupliqués).
// Menu existant : seuls les liens absents sont ajoutés, à leur place (--reset-menus pour réécrire le menu à l'identique).
// target : { type, url } pour les liens fixes, { type, ref } pour une ressource créée par le script (résolue en ID).
export const menus = [
  {
    handle: 'main-menu', title: 'Main menu',
    items: [
      { title: 'Home', type: 'FRONTPAGE', url: '/' },
      { title: 'Treatments', type: 'COLLECTION', ref: 'collection:treatments' },
      { title: 'Rituals', type: 'COLLECTIONS', url: '/collections' },
      { title: 'Reviews', type: 'PAGE', ref: 'page:reviews' }, // les avis : 1er critère de choix d'un spa
      { title: 'Journal', type: 'BLOG', ref: 'blog:news' },
      { title: 'Contact', type: 'PAGE', ref: 'page:contact' },
    ],
  },
  {
    handle: 'footer', title: 'Footer menu',
    items: [
      { title: 'About', type: 'PAGE', ref: 'page:about' },
      { title: 'Reviews', type: 'PAGE', ref: 'page:reviews' },
      { title: 'Journal', type: 'BLOG', ref: 'blog:news' },
      { title: 'Contact', type: 'PAGE', ref: 'page:contact' },
      { title: 'Search', type: 'SEARCH', url: '/search' },
    ],
  },
];
