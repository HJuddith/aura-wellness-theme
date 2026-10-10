#!/usr/bin/env node
// Mesures Lighthouse Theme Store : 3 pages × mobile/desktop × N passages, médianes et moyennes.
//
//   node scripts/lighthouse/run.mjs <url-boutique> [--cookie VALEUR_storefront_digest] [--runs 3]
//   node scripts/lighthouse/run.mjs https://aura-wellness-demo.myshopify.com --cookie abc123
//
// Seuils Theme Store : moyenne performance ≥ 60, moyenne accessibilité ≥ 90 (accueil, produit, collection).
// Les rapports JSON complets sont gardés dans le dossier temporaire affiché à la fin.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); if (i === -1) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const cookie = opt('--cookie', null), runs = parseInt(opt('--runs', '3'), 10);
const productPath = opt('--product', '/products/aromatherapy-candle'), collectionPath = opt('--collection', '/collections/all');
const base = (args[0] || '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) { console.error('usage : node scripts/lighthouse/run.mjs <url-boutique> [--cookie VALEUR] [--runs 3]'); process.exit(1); }

const PAGES = { accueil: '/', produit: productPath, collection: collectionPath };
const MODES = ['mobile', 'desktop'];
const out = path.join(os.tmpdir(), 'aura-lighthouse-' + new Date().toISOString().replace(/[:.]/g, '-'));
fs.mkdirSync(out, { recursive: true });
let headersFile = null;
if (cookie) { headersFile = path.join(out, 'headers.json'); fs.writeFileSync(headersFile, JSON.stringify({ Cookie: 'storefront_digest=' + cookie })); }

const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const results = [], warnings = new Set();

for (const [page, p] of Object.entries(PAGES)) for (const mode of MODES) for (let i = 1; i <= runs; i++) {
  const file = path.join(out, `${page}-${mode}-${i}.json`);
  const cmd = ['npx', '--yes', 'lighthouse', `"${base + p}"`, '--output=json', `--output-path="${file}"`, '--only-categories=performance,accessibility', '--quiet', '--chrome-flags="--headless=new"'];
  if (mode === 'desktop') cmd.push('--preset=desktop');
  if (headersFile) cmd.push(`--extra-headers="${headersFile}"`);
  process.stdout.write(`${page.padEnd(10)} ${mode.padEnd(7)} #${i} … `);
  spawnSync(cmd.join(' '), { stdio: ['ignore', 'ignore', 'pipe'], shell: true });
  if (!fs.existsSync(file)) { console.log('échec'); continue; }
  const lhr = JSON.parse(fs.readFileSync(file, 'utf8'));
  const final = lhr.finalDisplayedUrl || lhr.finalUrl || '';
  if (/\/password/.test(final)) warnings.add(`${page} : redirigé vers ${final} (page mot de passe mesurée, cookie absent ou expiré)`);
  const perf = Math.round((lhr.categories.performance?.score ?? 0) * 100), a11y = Math.round((lhr.categories.accessibility?.score ?? 0) * 100);
  const lcp = lhr.audits['largest-contentful-paint']?.numericValue, tbt = lhr.audits['total-blocking-time']?.numericValue, cls = lhr.audits['cumulative-layout-shift']?.numericValue;
  results.push({ page, mode, run: i, perf, a11y, lcp, tbt, cls, final });
  console.log(`perf ${perf}  a11y ${a11y}  LCP ${(lcp / 1000).toFixed(2)} s  TBT ${Math.round(tbt)} ms  CLS ${cls?.toFixed(3)}`);
}

console.log('\nMédianes');
console.log('page       mode     perf  a11y  LCP(s)  TBT(ms)  CLS');
const med = [];
for (const page of Object.keys(PAGES)) for (const mode of MODES) {
  const r = results.filter((x) => x.page === page && x.mode === mode);
  if (!r.length) continue;
  const m = { page, mode, perf: median(r.map((x) => x.perf)), a11y: median(r.map((x) => x.a11y)), lcp: median(r.map((x) => x.lcp)), tbt: median(r.map((x) => x.tbt)), cls: median(r.map((x) => x.cls)) };
  med.push(m);
  console.log(`${page.padEnd(10)} ${mode.padEnd(8)} ${String(m.perf).padStart(4)}  ${String(m.a11y).padStart(4)}  ${(m.lcp / 1000).toFixed(2).padStart(6)}  ${String(Math.round(m.tbt)).padStart(7)}  ${m.cls.toFixed(3)}`);
}
console.log('\nMoyennes (seuils : perf ≥ 60, a11y ≥ 90)');
for (const mode of [...MODES, 'global']) {
  const r = mode === 'global' ? med : med.filter((x) => x.mode === mode);
  if (!r.length) continue;
  const p = avg(r.map((x) => x.perf)), a = avg(r.map((x) => x.a11y));
  console.log(`${mode.padEnd(8)} perf ${p.toFixed(1).padStart(5)} ${p >= 60 ? '✅' : '❌'}   a11y ${a.toFixed(1).padStart(5)} ${a >= 90 ? '✅' : '❌'}`);
}
for (const w of warnings) console.log('⚠️  ' + w);
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({ base, runs, results, medians: med }, null, 2));
console.log(`\nRapports : ${out}`);
