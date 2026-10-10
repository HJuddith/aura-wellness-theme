// Aura Wellness — remplit la boutique de dev avec du contenu de démonstration (idempotent : relancer met à jour, ne duplique pas).
// Usage (depuis la racine du repo) :
//   node --env-file=scripts/seed/.env scripts/seed/seed.mjs --dry-run          → lecture seule, affiche ce qui serait fait
//   node --env-file=scripts/seed/.env scripts/seed/seed.mjs                    → exécution réelle
//   node --env-file=scripts/seed/.env scripts/seed/seed.mjs --only=pages,menus → étapes choisies
//   … --only=menus --reset-menus → réécrit main-menu et footer à l'identique (sinon : ajout des seuls liens absents)
// Étapes : collections, products, reviews, blog, pages, menus, policies (dans cet ordre).
// L'étape reviews exige les droits write_metaobject_definitions et write_metaobjects sur l'app.
import { gql, check, hasCredentials } from './lib/shopify.mjs';
import { products, giftCard } from './data/products.mjs';
import { collections } from './data/collections.mjs';
import { blog, articles, pages } from './data/content.mjs';
import { menus } from './data/menus.mjs';
import { policies } from './data/policies.mjs';
import { reviewDefinition, reviews } from './data/reviews.mjs';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const RESET_MENUS = args.includes('--reset-menus');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const STEPS = ['collections', 'products', 'reviews', 'blog', 'pages', 'menus', 'policies'];
const run = (step) => !ONLY.length || ONLY.includes(step);

const counts = { create: 0, update: 0, error: 0 };
const refs = {}; // 'collection:treatments' → gid, 'page:contact' → gid, 'blog:news' → gid
let onlineStore = null;

function log(action, kind, handle, extra = '') {
  if (action in counts) counts[action] += 1;
  const label = { create: 'créer', update: 'mettre à jour', error: 'ERREUR', skip: 'ignoré' }[action] || action;
  console.log(`  ${(DRY && action !== 'error' ? `[dry] ${label}` : label).padEnd(22)} ${kind.padEnd(11)} ${handle}${extra ? ` — ${extra}` : ''}`);
}

async function attempt(kind, handle, fn) {
  try { await fn(); } catch (e) { log('error', kind, handle, e.message); }
}

const byHandle = (nodes) => Object.fromEntries(nodes.map((n) => [n.handle, n.id]));

async function publish(id) {
  if (DRY || !onlineStore) return;
  const d = await gql(`mutation($id: ID!, $input: [PublicationInput!]!) { publishablePublish(id: $id, input: $input) { userErrors { field message } } }`,
    { id, input: [{ publicationId: onlineStore }] });
  check(d.publishablePublish, 'publication');
}

// ── 0. Boutique ────────────────────────────────────────────
async function shopInfo() {
  const d = await gql(`{ shop { name currencyCode } publications(first: 20) { nodes { id name } } }`);
  onlineStore = d.publications.nodes.find((p) => /online store|boutique en ligne/i.test(p.name))?.id || null;
  console.log(`Boutique : ${d.shop.name} — devise ${d.shop.currencyCode} — canal Online Store ${onlineStore ? 'trouvé' : 'INTROUVABLE (produits non publiés)'}`);
}

// ── 1. Collections ─────────────────────────────────────────
async function seedCollections() {
  console.log('\nCollections');
  const existing = byHandle((await gql(`{ collections(first: 250) { nodes { id handle } } }`)).collections.nodes);
  for (const c of collections) {
    await attempt('collection', c.handle, async () => {
      const input = { title: c.title, handle: c.handle, descriptionHtml: c.description };
      if (c.rule) input.ruleSet = { appliedDisjunctively: false, rules: [{ column: 'TAG', relation: 'EQUALS', condition: c.rule }] };
      const id = existing[c.handle];
      log(id ? 'update' : 'create', 'collection', c.handle, c.rule ? `tag "${c.rule}"` : 'manuelle');
      if (DRY) { refs[`collection:${c.handle}`] = id || `(nouvelle ${c.handle})`; return; }
      if (id) {
        delete input.ruleSet; // une collection existante garde son type (manuelle / automatique)
        const d = await gql(`mutation($input: CollectionInput!) { collectionUpdate(input: $input) { collection { id } userErrors { field message } } }`, { input: { id, ...input } });
        refs[`collection:${c.handle}`] = check(d.collectionUpdate, 'collectionUpdate').collection.id;
      } else {
        const d = await gql(`mutation($input: CollectionInput!) { collectionCreate(input: $input) { collection { id } userErrors { field message } } }`, { input });
        refs[`collection:${c.handle}`] = check(d.collectionCreate, 'collectionCreate').collection.id;
      }
      await publish(refs[`collection:${c.handle}`]);
    });
  }
}

// ── 2. Produits (productSet, identifiés par handle) ────────
function productInput(prod) {
  const input = {
    title: prod.title, handle: prod.handle, descriptionHtml: prod.description,
    productType: prod.type, vendor: 'Aura Wellness', status: 'ACTIVE', tags: prod.tags,
  };
  if (prod.amounts) {
    input.giftCard = true;
    input.productOptions = [{ name: 'Amount', values: prod.amounts.map((a) => ({ name: String(parseInt(a, 10)) })) }];
    input.variants = prod.amounts.map((a) => ({
      optionValues: [{ optionName: 'Amount', name: String(parseInt(a, 10)) }], price: a,
      inventoryItem: { requiresShipping: false, tracked: false },
    }));
    const gc = refs['collection:gift-cards'];
    if (gc && !gc.startsWith('(')) input.collections = [gc];
  } else {
    input.productOptions = [{ name: 'Title', values: [{ name: 'Default Title' }] }];
    input.variants = [{
      optionValues: [{ optionName: 'Title', name: 'Default Title' }], price: prod.price, compareAtPrice: prod.compareAt || null,
      inventoryItem: { requiresShipping: Boolean(prod.physical), tracked: false },
    }];
  }
  if (prod.duration) input.metafields = [{ namespace: 'spa', key: 'duration', type: 'single_line_text_field', value: prod.duration }];
  return input;
}

async function seedProducts() {
  console.log('\nProduits');
  if (!refs['collection:gift-cards']) await resolveRefs(); // --only=products : retrouver la collection Gift Cards
  const existing = byHandle((await gql(`{ products(first: 250) { nodes { id handle } } }`)).products.nodes);
  for (const prod of [...products, giftCard]) {
    await attempt('produit', prod.handle, async () => {
      const price = prod.amounts ? prod.amounts.join(' / ') : `${prod.price}${prod.compareAt ? ` (au lieu de ${prod.compareAt})` : ''}`;
      log(existing[prod.handle] ? 'update' : 'create', 'produit', prod.handle, price);
      if (DRY) return;
      const d = await gql(`mutation($input: ProductSetInput!, $identifier: ProductSetIdentifiers) {
          productSet(input: $input, identifier: $identifier, synchronous: true) { product { id } userErrors { field message } } }`,
        { input: productInput(prod), identifier: { handle: prod.handle } });
      await publish(check(d.productSet, 'productSet').product.id);
    });
  }
}

// ── 2b. Avis (métaobjets "review", identifiés par handle) ──
const isoDaysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

function fieldInput(f) {
  return { key: f.key, name: f.name, type: f.type, required: Boolean(f.required), ...(f.validations ? { validations: f.validations } : {}) };
}

async function seedReviewDefinition() {
  const { type } = reviewDefinition;
  const d = await gql(`query($type: String!) { metaobjectDefinitionByType(type: $type) {
      id fieldDefinitions { key } access { storefront } capabilities { publishable { enabled } } } }`, { type });
  const def = d.metaobjectDefinitionByType;
  if (!def) {
    log('create', 'définition', type, `${reviewDefinition.fields.length} champs, accès Storefront`);
    if (DRY) return { publishable: false };
    const r = await gql(`mutation($definition: MetaobjectDefinitionCreateInput!) {
        metaobjectDefinitionCreate(definition: $definition) { metaobjectDefinition { id } userErrors { field message code } } }`,
      { definition: {
        type, name: reviewDefinition.name, displayNameKey: reviewDefinition.displayNameKey,
        access: { storefront: 'PUBLIC_READ' },
        fieldDefinitions: reviewDefinition.fields.map(fieldInput),
      } });
    check(r.metaobjectDefinitionCreate, 'metaobjectDefinitionCreate');
    return { publishable: false };
  }
  // Définition existante (créée à la main ou par un seed précédent) : n'ajoute que les champs manquants et l'accès Storefront.
  const keys = new Set(def.fieldDefinitions.map((f) => f.key));
  const missing = reviewDefinition.fields.filter((f) => !keys.has(f.key));
  const needAccess = def.access.storefront !== 'PUBLIC_READ';
  const publishable = Boolean(def.capabilities?.publishable?.enabled);
  if (!missing.length && !needAccess) { log('skip', 'définition', type, 'déjà à jour'); return { publishable }; }
  log('update', 'définition', type, [missing.length && `champs ajoutés : ${missing.map((f) => f.key).join(', ')}`, needAccess && 'accès Storefront activé'].filter(Boolean).join(' ; '));
  if (DRY) return { publishable };
  const definition = {};
  if (missing.length) definition.fieldDefinitions = missing.map((f) => ({ create: fieldInput(f) }));
  if (needAccess) definition.access = { storefront: 'PUBLIC_READ' };
  const r = await gql(`mutation($id: ID!, $definition: MetaobjectDefinitionUpdateInput!) {
      metaobjectDefinitionUpdate(id: $id, definition: $definition) { metaobjectDefinition { id } userErrors { field message code } } }`,
    { id: def.id, definition });
  check(r.metaobjectDefinitionUpdate, 'metaobjectDefinitionUpdate');
  return { publishable };
}

async function seedReviews() {
  console.log('\nAvis');
  const scopes = (await gql(`{ currentAppInstallation { accessScopes { handle } } }`)).currentAppInstallation.accessScopes.map((s) => s.handle);
  const lacking = ['write_metaobject_definitions', 'write_metaobjects'].filter((s) => !scopes.includes(s));
  if (lacking.length) { log('error', 'avis', '*', `droits manquants sur l'app : ${lacking.join(', ')} (Dev Dashboard > Versions > Access scopes)`); return; }

  let def;
  try { def = await seedReviewDefinition(); } catch (e) { log('error', 'définition', reviewDefinition.type, e.message); return; }

  const productIds = byHandle((await gql(`{ products(first: 250) { nodes { id handle } } }`)).products.nodes);
  const seeded = new Set([...products, giftCard].map((p) => p.handle)); // en dry run, créés par l'étape products
  const existing = new Set((await gql(`query($type: String!) { metaobjects(type: $type, first: 250) { nodes { handle } } }`, { type: reviewDefinition.type })
    .catch(() => null))?.metaobjects?.nodes.map((n) => n.handle) || []);
  for (const rv of reviews) {
    await attempt('avis', rv.handle, async () => {
      const date = isoDaysAgo(rv.daysAgo);
      const fields = [
        { key: 'rating', value: String(rv.rating) },
        { key: 'title', value: rv.title || '' },
        { key: 'body', value: rv.body },
        { key: 'author', value: rv.author },
        { key: 'date', value: date },
        { key: 'verified', value: String(Boolean(rv.verified)) },
      ];
      let note = '';
      if (rv.product && productIds[rv.product]) fields.push({ key: 'product', value: productIds[rv.product] });
      else if (rv.product && DRY && seeded.has(rv.product)) note = ` — lié à ${rv.product} (créé par l'étape products)`;
      else if (rv.product) note = ` — produit ${rv.product} absent, lien ignoré`;
      if (rv.reply) fields.push({ key: 'merchant_reply', value: rv.reply }, { key: 'merchant_replied_at', value: isoDaysAgo(rv.daysAgo - rv.replyAfter) });
      log(existing.has(rv.handle) ? 'update' : 'create', 'avis', rv.handle, `${rv.rating}★ ${rv.author} ${date}${rv.reply ? ' + réponse' : ''}${note}`);
      if (DRY) return;
      const metaobject = { fields };
      if (def.publishable) metaobject.capabilities = { publishable: { status: 'ACTIVE' } };
      const d = await gql(`mutation($handle: MetaobjectHandleInput!, $metaobject: MetaobjectUpsertInput!) {
          metaobjectUpsert(handle: $handle, metaobject: $metaobject) { metaobject { id } userErrors { field message code } } }`,
        { handle: { type: reviewDefinition.type, handle: rv.handle }, metaobject });
      check(d.metaobjectUpsert, 'metaobjectUpsert');
    });
  }
}

// ── 3. Blog + articles ─────────────────────────────────────
async function seedBlog() {
  console.log('\nBlog');
  const blogs = byHandle((await gql(`{ blogs(first: 50) { nodes { id handle } } }`)).blogs.nodes);
  let blogId = blogs[blog.handle];
  log(blogId ? 'update' : 'create', 'blog', blog.handle, blog.title);
  if (!DRY) {
    const d = blogId
      ? await gql(`mutation($id: ID!, $blog: BlogUpdateInput!) { blogUpdate(id: $id, blog: $blog) { blog { id } userErrors { field message } } }`, { id: blogId, blog: { title: blog.title } })
      : await gql(`mutation($blog: BlogCreateInput!) { blogCreate(blog: $blog) { blog { id } userErrors { field message } } }`, { blog: { title: blog.title, handle: blog.handle } });
    blogId = check(d.blogUpdate || d.blogCreate, 'blog').blog.id;
  }
  refs[`blog:${blog.handle}`] = blogId || '(nouveau blog)';

  const existing = blogId && !blogId.startsWith('(')
    ? byHandle((await gql(`query($id: ID!) { blog(id: $id) { articles(first: 250) { nodes { id handle } } } }`, { id: blogId })).blog.articles.nodes)
    : {};
  for (const a of articles) {
    await attempt('article', a.handle, async () => {
      const id = existing[a.handle];
      log(id ? 'update' : 'create', 'article', a.handle);
      if (DRY) return;
      const article = { title: a.title, handle: a.handle, body: a.body, summary: a.summary, author: { name: a.author }, tags: a.tags, isPublished: true };
      const d = id
        ? await gql(`mutation($id: ID!, $article: ArticleUpdateInput!) { articleUpdate(id: $id, article: $article) { article { id } userErrors { field message } } }`, { id, article })
        : await gql(`mutation($article: ArticleCreateInput!) { articleCreate(article: $article) { article { id } userErrors { field message } } }`, { article: { blogId, ...article } });
      check(d.articleUpdate || d.articleCreate, 'article');
    });
  }
}

// ── 4. Pages ───────────────────────────────────────────────
async function seedPages() {
  console.log('\nPages');
  const existing = byHandle((await gql(`{ pages(first: 250) { nodes { id handle } } }`)).pages.nodes);
  for (const pg of pages) {
    await attempt('page', pg.handle, async () => {
      const id = existing[pg.handle];
      log(id ? 'update' : 'create', 'page', pg.handle, pg.templateSuffix ? `modèle page.${pg.templateSuffix}` : '');
      refs[`page:${pg.handle}`] = id || `(nouvelle ${pg.handle})`;
      if (DRY) return;
      const page = { title: pg.title, handle: pg.handle, body: pg.body, isPublished: true, templateSuffix: pg.templateSuffix || null };
      const d = id
        ? await gql(`mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id } userErrors { field message } } }`, { id, page })
        : await gql(`mutation($page: PageCreateInput!) { pageCreate(page: $page) { page { id } userErrors { field message } } }`, { page });
      refs[`page:${pg.handle}`] = check(d.pageUpdate || d.pageCreate, 'page').page.id;
    });
  }
}

// ── 5. Menus ───────────────────────────────────────────────
async function resolveRefs() {
  // Étapes lancées séparément (--only=menus) : retrouver les IDs déjà créés.
  const d = await gql(`{ collections(first: 250) { nodes { id handle } } pages(first: 250) { nodes { id handle } } blogs(first: 50) { nodes { id handle } } }`);
  for (const [k, list] of [['collection', d.collections.nodes], ['page', d.pages.nodes], ['blog', d.blogs.nodes]]) {
    for (const n of list) refs[`${k}:${n.handle}`] ??= n.id;
  }
}

// Menu existant : on garde les liens du marchand (titres, ordre, sous-menus) et on n'insère que les liens absents,
// juste après le lien qui les précède dans data/menus.mjs. Un lien est « présent » s'il vise la même ressource/URL ou porte le même titre.
const MENU_ITEM = 'id title type url resourceId tags';
const MENU_ITEMS = `items { ${MENU_ITEM} items { ${MENU_ITEM} items { ${MENU_ITEM} } } }`;
const toUpdateInput = (i) => ({ id: i.id, title: i.title, type: i.type, tags: i.tags || [], ...(i.resourceId ? { resourceId: i.resourceId } : { url: i.url }), items: (i.items || []).map(toUpdateInput) });
const sameLink = (a, b) => (b.resourceId ? a.resourceId === b.resourceId : a.type === b.type && a.url === b.url) || a.title.trim().toLowerCase() === b.title.trim().toLowerCase();

async function seedMenus() {
  console.log('\nMenus');
  await resolveRefs();
  const existing = Object.fromEntries((await gql(`{ menus(first: 50) { nodes { id handle title ${MENU_ITEMS} } } }`)).menus.nodes.map((m) => [m.handle, m]));
  for (const m of menus) {
    await attempt('menu', m.handle, async () => {
      const missing = m.items.filter((i) => i.ref && !refs[i.ref]).map((i) => i.ref);
      const note = missing.length ? ` (manquants : ${missing.join(', ')})` : '';
      let items = m.items.filter((i) => !i.ref || refs[i.ref]).map((i) => (
        i.ref ? { title: i.title, type: i.type, resourceId: refs[i.ref] } : { title: i.title, type: i.type, url: i.url }));
      const cur = existing[m.handle], id = cur?.id;
      let title = m.title;
      if (cur && !RESET_MENUS) {
        const merged = cur.items.map(toUpdateInput), added = [];
        items.forEach((w, k) => {
          if (merged.some((o) => sameLink(o, w))) return;
          const after = items.slice(0, k).reverse().map((p) => merged.findIndex((o) => sameLink(o, p))).find((x) => x >= 0);
          merged.splice(after === undefined ? merged.length : after + 1, 0, w);
          added.push(w.title);
        });
        if (!added.length) { log('skip', 'menu', m.handle, `déjà à jour : ${merged.map((i) => i.title).join(', ')}${note}`); return; }
        log('update', 'menu', m.handle, `ajout de ${added.join(', ')} → ${merged.map((i) => i.title).join(', ')}${note}`);
        items = merged; title = cur.title;
      } else {
        log(id ? 'update' : 'create', 'menu', m.handle, items.map((i) => i.title).join(', ') + (id ? ' (réécriture --reset-menus)' : '') + note);
      }
      if (DRY) return;
      const d = id
        ? await gql(`mutation($id: ID!, $title: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, items: $items) { menu { id } userErrors { field message } } }`, { id, title, items })
        : await gql(`mutation($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) { menuCreate(title: $title, handle: $handle, items: $items) { menu { id } userErrors { field message } } }`, { title: m.title, handle: m.handle, items });
      check(d.menuUpdate || d.menuCreate, 'menu');
    });
  }
}

// ── 6. Politiques ──────────────────────────────────────────
async function seedPolicies() {
  console.log('\nPolitiques');
  for (const pol of policies) {
    await attempt('politique', pol.type, async () => {
      log('update', 'politique', pol.type);
      if (DRY) return;
      const d = await gql(`mutation($shopPolicy: ShopPolicyInput!) { shopPolicyUpdate(shopPolicy: $shopPolicy) { shopPolicy { id } userErrors { field message } } }`,
        { shopPolicy: { type: pol.type, body: pol.body } });
      check(d.shopPolicyUpdate, 'shopPolicyUpdate');
    });
  }
}

// ── Plan hors ligne (pas d'identifiants) ───────────────────
function offlinePlan() {
  console.log('Aucun identifiant (scripts/seed/.env) : plan hors ligne, sans lecture de la boutique.\n');
  console.log(`Collections (${collections.length}) : ${collections.map((c) => c.handle).join(', ')}`);
  console.log(`Produits (${products.length + 1}) : ${[...products, giftCard].map((p) => p.handle).join(', ')}`);
  console.log(`Avis (${reviews.length}, définition "${reviewDefinition.type}") : ${reviews.map((r) => `${r.rating}★ ${r.author}`).join(', ')}`);
  console.log(`Blog "${blog.handle}" + articles (${articles.length}) : ${articles.map((a) => a.handle).join(', ')}`);
  console.log(`Pages (${pages.length}) : ${pages.map((p) => p.handle).join(', ')}`);
  for (const m of menus) console.log(`Menu ${m.handle} : ${m.items.map((i) => i.title).join(', ')}`);
  console.log(`Politiques (${policies.length}) : ${policies.map((p) => p.type).join(', ')}`);
}

// ── Main ───────────────────────────────────────────────────
const unknown = ONLY.filter((s) => !STEPS.includes(s));
if (unknown.length) { console.error(`Étape inconnue : ${unknown.join(', ')}. Étapes : ${STEPS.join(', ')}`); process.exit(1); }

if (!hasCredentials()) {
  if (DRY) { offlinePlan(); process.exit(0); }
  console.error('Identifiants manquants : remplissez scripts/seed/.env (voir .env.example).');
  process.exit(1);
}

console.log(DRY ? '=== DRY RUN : aucune écriture ===' : '=== SEED : écriture dans la boutique ===');
try {
  await shopInfo();
  if (run('collections')) await seedCollections();
  if (run('products')) await seedProducts();
  if (run('reviews')) await seedReviews();
  if (run('blog')) await seedBlog();
  if (run('pages')) await seedPages();
  if (run('menus')) await seedMenus();
  if (run('policies')) await seedPolicies();
} catch (e) {
  console.error(`\nArrêt : ${e.message}`);
  process.exit(1);
}
console.log(`\nTerminé${DRY ? ' (dry run)' : ''} : ${counts.create} à créer/créés, ${counts.update} mis à jour, ${counts.error} erreur(s).`);
console.log('À faire à la main : Admin > Paramètres > Coordonnées de la boutique (téléphone, e-mail, adresse).');
process.exit(counts.error ? 1 : 0);
