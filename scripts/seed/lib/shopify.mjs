// Client Admin GraphQL minimal : token (client credentials ou shpat_), requêtes, reprise sur limitation de débit.
const { SHOP, CLIENT_ID, CLIENT_SECRET, ADMIN_TOKEN, API_VERSION = '2026-07' } = process.env;

let token = ADMIN_TOKEN || null;

export function hasCredentials() {
  return Boolean(SHOP && (ADMIN_TOKEN || (CLIENT_ID && CLIENT_SECRET)));
}

async function getToken() {
  if (token) return token;
  const res = await fetch(`https://${SHOP}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: CLIENT_ID, client_secret: CLIENT_SECRET }),
  });
  if (!res.ok) throw new Error(`Token refusé (${res.status}) : ${await res.text()}`);
  token = (await res.json()).access_token;
  return token;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function gql(query, variables = {}, attempt = 1) {
  const res = await fetch(`https://${SHOP}/admin/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': await getToken() },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 429 && attempt < 5) { await sleep(1000 * attempt); return gql(query, variables, attempt + 1); }
  if (!res.ok) throw new Error(`HTTP ${res.status} : ${await res.text()}`);
  const json = await res.json();
  if (json.errors?.some((e) => e.extensions?.code === 'THROTTLED') && attempt < 5) {
    await sleep(1000 * attempt);
    return gql(query, variables, attempt + 1);
  }
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join(' | '));
  return json.data;
}

// Lève une erreur si la mutation renvoie des userErrors.
export function check(payload, label) {
  const errs = payload?.userErrors || [];
  if (errs.length) throw new Error(`${label} : ${errs.map((e) => `${(e.field || []).join('.')} ${e.message}`).join(' | ')}`);
  return payload;
}
