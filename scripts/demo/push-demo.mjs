#!/usr/bin/env node
// Pousse le thème vers une boutique démo avec un preset appliqué et les templates de listings/<preset>/.
//
//   node scripts/demo/push-demo.mjs <preset> <boutique> [--name "Aura Wellness 1.0"] [--publish] [--dry-run]
//
//   <preset>    aura-wellness | organic-retreat | coastal-escape (dossier de listings/)
//   <boutique>  ex. organic-retreat-demo.myshopify.com
//   --publish   publie le nouveau thème (sinon il reste non publié)
//   --dry-run   prépare la copie sans rien envoyer et affiche son chemin
//
// Le dépôt n'est jamais modifié : tout se passe dans une copie temporaire.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const THEME_DIRS = ['assets', 'blocks', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fail = (msg) => { console.error('Erreur : ' + msg); process.exit(1); };

const args = process.argv.slice(2);
const flag = (f) => { const i = args.indexOf(f); if (i === -1) return false; args.splice(i, 1); return true; };
const opt = (f) => { const i = args.indexOf(f); if (i === -1) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const publish = flag('--publish'), dryRun = flag('--dry-run'), nameOpt = opt('--name');
const [handle, store] = args;
if (!handle || (!store && !dryRun)) fail('usage : node scripts/demo/push-demo.mjs <preset> <boutique> [--name "..."] [--publish] [--dry-run]');

// Preset : le nom dans settings_data.json doit correspondre au dossier listings/<preset>
const SD_RE = /^(\/\*[\s\S]*?\*\/\s*)?/;
const sdRaw = fs.readFileSync(path.join(ROOT, 'config/settings_data.json'), 'utf8');
const sdHeader = sdRaw.match(SD_RE)[0];
const sd = JSON.parse(sdRaw.slice(sdHeader.length));
const presetName = Object.keys(sd.presets || {}).find((n) => slug(n) === handle);
if (!presetName) fail(`preset « ${handle} » introuvable. Disponibles : ${Object.keys(sd.presets).map(slug).join(', ')}`);
const listingDir = path.join(ROOT, 'listings', handle);
if (!fs.existsSync(listingDir)) fail(`dossier listings/${handle} absent`);

// Copie temporaire du thème
const stage = path.join(os.tmpdir(), 'aura-demo-' + handle);
fs.rmSync(stage, { recursive: true, force: true });
for (const d of THEME_DIRS) if (fs.existsSync(path.join(ROOT, d))) fs.cpSync(path.join(ROOT, d), path.join(stage, d), { recursive: true });

// 1. Preset appliqué : "current" pointe vers le nom du preset
sd.current = presetName;
fs.writeFileSync(path.join(stage, 'config/settings_data.json'), sdHeader + JSON.stringify(sd, null, 2) + '\n');

// 2. Templates (et groupes de sections) propres au preset
const overlaid = [];
for (const sub of ['templates', 'sections']) {
  const src = path.join(listingDir, sub);
  if (!fs.existsSync(src)) continue;
  for (const f of fs.readdirSync(src, { recursive: true })) {
    const from = path.join(src, f);
    if (fs.statSync(from).isDirectory()) continue;
    fs.mkdirSync(path.dirname(path.join(stage, sub, f)), { recursive: true });
    fs.copyFileSync(from, path.join(stage, sub, f));
    overlaid.push(`${sub}/${f}`.replace(/\\/g, '/'));
  }
}

const themeName = nameOpt || `${presetName} ${JSON.parse(fs.readFileSync(path.join(ROOT, 'config/settings_schema.json'), 'utf8'))[0].theme_version || ''}`.trim();
console.log(`Preset      : ${presetName}`);
console.log(`Templates   : ${overlaid.join(', ')}`);
console.log(`Copie       : ${stage}`);
if (dryRun) { console.log('--dry-run : rien n\'a été envoyé.'); process.exit(0); }

// 3. Push vers un NOUVEAU thème non publié (le thème en ligne n'est pas touché, sauf --publish)
console.log(`Thème       : « ${themeName} » sur ${store}${publish ? ' (publié)' : ' (non publié)'}\n`);
const q = (s) => (process.platform === 'win32' ? `"${s}"` : `'${s.replace(/'/g, `'\\''`)}'`);
const cmd = ['shopify', 'theme', 'push', '--path', q(stage), '--store', q(store), '--unpublished', '--theme', q(themeName)];
if (publish) cmd.push('--publish');
const r = spawnSync(cmd.join(' '), { stdio: 'inherit', shell: true });
process.exit(r.status ?? 1);
