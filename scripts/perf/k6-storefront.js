// k6 run -e BASE=https://aura-wellness-demo.myshopify.com -e THEME=189683728720 scripts/perf/k6-storefront.js
// Boutique de démonstration protégée par mot de passe : utiliser un aperçu public (preview_theme_id)
// ou retirer le mot de passe avant le test. Test léger, à ne pas lancer contre une boutique de production.
import http from 'k6/http';
import { check, sleep, group } from 'k6';

const BASE = __ENV.BASE || 'https://aura-wellness-demo.myshopify.com';
const THEME = __ENV.THEME || '';
const q = THEME ? `?preview_theme_id=${THEME}` : '';
const PAGES = ['/en-fr', '/en-fr/collections/all', '/en-fr/products/aura-gift-card', '/en-fr/blogs/news',
  '/en-fr/blogs/news/the-benefits-of-aromatherapy', '/en-fr/pages/contact', '/en-fr/pages/reviews', '/en-fr/cart'];

export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '1m', target: 10 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1200'],
    'http_req_duration{page:home}': ['p(95)<1000'],
  },
};

export default function () {
  for (const p of PAGES) {
    group(p, () => {
      const res = http.get(`${BASE}${p}${q}`, { tags: { page: p === '/en-fr' ? 'home' : 'other' } });
      check(res, {
        'status 200': (r) => r.status === 200,
        'has <h1>': (r) => r.body && r.body.includes('<h1'),
        'html < 250 KB': (r) => r.body && r.body.length < 250 * 1024,
      });
      sleep(Math.random() * 2 + 1);
    });
  }
}
