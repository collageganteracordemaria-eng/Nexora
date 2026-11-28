#!/usr/bin/env node
/**
 * Omple `public/db-translations.json` amb les traduccions de TOT el contingut de la base de dades:
 * objectes i packs de la botiga, missions, fils i respostes de la comunitat (i, si hi poses el teu
 * usuari, les missions de Santes Tiles, l'inventari i els moviments del moneder).
 *
 * Ús (amb el frontend i el backend encesos, i GEMINI_API_KEY a .env.local):
 *
 *   node scripts/translate-db.mjs
 *   node scripts/translate-db.mjs --langs en,de          (només alguns idiomes)
 *   node scripts/translate-db.mjs --dry                  (només mostra què falta)
 *
 * Opcional, per incloure contingut que necessita sessió (missions personals, moneder):
 *   NEXORA_EMAIL=tu@correu.com NEXORA_PASSWORD=xxxx node scripts/translate-db.mjs
 *
 * Es pot deixar corrent: si Gemini es queda sense quota, espera i continua sol. Es pot tornar
 * a executar quan vulguis (només tradueix el que falta) cada cop que afegeixis contingut nou.
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def; };
const flag = (name) => args.includes(`--${name}`);

// .env.local -> process.env (sense dependències)
for (const file of [".env.local", ".env"]) {
  try {
    for (const line of fs.readFileSync(path.join(process.cwd(), file), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch { /* no existeix */ }
}

const FRONT = opt("url", "http://localhost:3000").replace(/\/+$/, "");
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const LANGS = opt("langs", "ca,es,en,fr,de").split(",").map((l) => l.trim()).filter(Boolean);
const DB_FILE = process.env.TRANSLATE_DB_FILE || path.join(process.cwd(), "public", "db-translations.json");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

async function get(url, token) {
  try {
    const res = await fetch(url, { headers: token ? { authorization: `Bearer ${token}` } : {} });
    return res.ok ? await res.json() : null;
  } catch (e) {
    return null;
  }
}

/* ------------------------------------------------ 1. recollir textos */
const texts = new Set();
const add = (...xs) => xs.forEach((x) => { if (typeof x === "string" && /\p{L}{2,}/u.test(x) && x.length <= 5200) texts.add(x); });

log(`Backend: ${API}`);
const catalog = await get(`${API}/economy/catalog`);
if (!catalog) log("  ! No puc llegir /economy/catalog (el backend està encès?)");
(catalog?.products ?? []).forEach((p) => add(p.name, p.description));
(catalog?.packages ?? []).forEach((p) => add(p.name, p.description));

const general = await get(`${API}/missions`);
(general?.missions ?? []).forEach((m) => add(m.title, m.description, m.titleReward));

for (let page = 1; page <= 200; page++) {
  const list = await get(`${API}/community/posts?limit=50&page=${page}&sort=new`);
  const items = list?.items ?? [];
  if (!items.length) break;
  for (const post of items) {
    add(post.title, post.body);
    const detail = await get(`${API}/community/posts/${post.id ?? post._id}`);
    (detail?.replies ?? []).forEach((r) => add(r.body));
  }
  if (items.length < 50) break;
}

if (process.env.NEXORA_EMAIL && process.env.NEXORA_PASSWORD) {
  try {
    const res = await fetch(`${API}/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: process.env.NEXORA_EMAIL, password: process.env.NEXORA_PASSWORD }) });
    const auth = res.ok ? await res.json() : null;
    const token = auth?.token ?? auth?.accessToken;
    if (token) {
      const mine = await get(`${API}/missions/me`, token);
      (mine?.missions ?? []).forEach((m) => add(m.title, m.description, m.titleReward));
      const santes = await get(`${API}/games/me/missions`, token);
      (santes?.missions ?? []).forEach((m) => add(m.title, m.description, m.titleReward));
      (santes?.unlockedTitles ?? []).forEach((t) => add(t));
      const wallet = await get(`${API}/economy/wallet`, token);
      (wallet?.inventory ?? []).forEach((i) => add(i.name));
      (wallet?.transactions ?? []).forEach((t) => add(t.reason));
      log("  ✓ Sessió iniciada: incloses missions personals i moneder");
    } else log("  ! No he pogut iniciar sessió amb NEXORA_EMAIL / NEXORA_PASSWORD");
  } catch { log("  ! Error iniciant sessió"); }
}

/* ---------------------------------- 2. què falta (segons el JSON) */
function readTable() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")).texts ?? {}; } catch { return {}; }
}
const table = readTable();
const missingByLang = Object.fromEntries(LANGS.map((l) => [l, [...texts].filter((t) => !table[t]?.[l])]));
log(`Textos trobats: ${texts.size}`);
for (const l of LANGS) log(`  ${l}: falten ${missingByLang[l].length}`);
if (flag("dry") || ![...Object.values(missingByLang)].some((m) => m.length)) { log(flag("dry") ? "(mode --dry)" : "Tot està traduït. Res a fer."); process.exit(0); }

/* ------------------------------------------- 3. traduir via /api/translate */
function chunks(list) {
  const out = []; let batch = []; let chars = 0;
  for (const t of list) {
    if (batch.length && (batch.length >= 20 || chars + t.length > 9000)) { out.push(batch); batch = []; chars = 0; }
    batch.push(t); chars += t.length;
  }
  if (batch.length) out.push(batch);
  return out;
}

let failedRounds = 0;
for (const lang of LANGS) {
  let pending = missingByLang[lang];
  log(`\n→ ${lang}: ${pending.length} textos`);
  while (pending.length) {
    const before = pending.length;
    const next = [];
    let done = 0;
    let waitSeconds = 0;
    for (const batch of chunks(pending)) {
      let data = null;
      try {
        const res = await fetch(`${FRONT}/api/translate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ texts: batch, to: lang }) });
        data = res.ok ? await res.json() : null;
      } catch { /* frontend apagat */ }
      if (!data) { log(`  ! No puc parlar amb ${FRONT}/api/translate. Està encès \`npm run dev\`?`); process.exit(1); }
      if (data.enabled === false) { log("  ! Falta GEMINI_API_KEY a .env.local (i reinicia el frontend)."); process.exit(1); }
      batch.forEach((t, i) => { if (typeof data.translations?.[i] !== "string") next.push(t); else done++; });
      if (data.retryAfter) waitSeconds = Math.max(waitSeconds, data.retryAfter);
      process.stdout.write(`\r  ${lang}: ${done}/${before} fets…`);
    }
    process.stdout.write("\n");
    pending = next;
    if (!pending.length) break;
    failedRounds = pending.length === before ? failedRounds + 1 : 0;
    if (failedRounds >= 40) { log("  ! Sense progrés després de molts intents. Mira /api/translate?test=1 per veure l'error de Gemini."); break; }
    const wait = Math.min(300, (waitSeconds || 30) + 2);
    log(`  Gemini no té quota ara mateix (o ha fallat). Espero ${wait}s i continuo (queden ${pending.length})…`);
    await sleep(wait * 1000);
  }
}
await sleep(2000); // deixa que la ruta acabi d'escriure el JSON
const final = readTable();
const left = LANGS.reduce((n, l) => n + [...texts].filter((t) => !final[t]?.[l]).length, 0);
log(left ? `\nAcabat amb ${left} traduccions pendents. Torna a executar-ho més tard.` : "\n✓ Tot traduït. Fitxer: public/db-translations.json");