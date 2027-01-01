#!/usr/bin/env node
/* ══ TESTS AUTOMATIQUES DE SCOLARIA ══
 *
 *   node tests/run.mjs              tout (environ 1 min)
 *   node tests/run.mjs --rapide     seulement les verifications du code, sans navigateur (2 s)
 *   node tests/run.mjs synchro      seulement les groupes dont le nom contient « synchro »
 *   node tests/run.mjs --captures   + captures d'ecran des ecrans dans tests/.out/
 *
 * Aucune dependance : Node 22+ et Chrome (ou Edge) deja installes.
 * Le navigateur tourne sans fenetre, en taille telephone Android (390 px).
 * Supabase et l'IA sont SIMULES : aucun vrai compte, aucune vraie donnee, aucun jeton Groq.
 *
 * A lancer apres CHAQUE modification de l'app. Un test qui echoue = quelque chose est casse
 * (ou le comportement a change expres : mettre alors le test a jour dans ce fichier).
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = process.argv.slice(2);
const RAPIDE = ARGS.includes('--rapide');
const CAPTURES = ARGS.includes('--captures');
const FILTRE = (ARGS.find(a => !a.startsWith('--')) || '').toLowerCase();
const APP = 'scolaria-home-v2.html';
const SUPA_HOTE = 'vefnkztjmodchvmspukh.supabase.co';
const CLE_SESSION = 'sb-vefnkztjmodchvmspukh-auth-token';
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36';

/* ══ MINI-CADRE DE TEST ══ */
let nbOk = 0, nbSautes = 0, groupeActif = true;
const echecs = [];
function groupe(nom) {
  groupeActif = !FILTRE || nom.toLowerCase().includes(FILTRE);
  if (groupeActif) console.log('\n▸ ' + nom);
  return groupeActif;
}
async function test(nom, fn) {
  if (!groupeActif) return;
  const t = Date.now(), duree = () => (Date.now() - t > 1500 ? ' (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)' : '');
  try {
    const r = await fn();
    if (typeof r === 'string' && r.startsWith('SAUTE')) { nbSautes++; console.log('  ⏭️  ' + nom + ' (' + r.slice(6) + ')'); return; }
    nbOk++; console.log('  ✅ ' + nom + duree());
  } catch (e) {
    const detail = String((e && e.message) || e);
    echecs.push(nom); console.log('  ❌ ' + nom + duree() + '\n       → ' + detail.split('\n').join('\n         '));
  }
}
function egal(obtenu, attendu, quoi) {
  if (JSON.stringify(obtenu) !== JSON.stringify(attendu))
    throw new Error((quoi ? quoi + ' : ' : '') + 'obtenu ' + JSON.stringify(obtenu) + ', attendu ' + JSON.stringify(attendu));
}
function vrai(v, msg) { if (!v) throw new Error(msg || 'condition fausse'); }
const pause = ms => new Promise(r => setTimeout(r, ms));

/* ══ FICHIERS DE L'APP ══
   « servis » = tout ce que Vercel met en ligne (pas archive/, tests/, supabase/, docs) */
const EXCLUS = /^(archive|tests|supabase|node_modules|\.git|\.vercel|\.claude)(\/|$)/;
function fichiersServis() {
  const out = [];
  (function parcours(dir) {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = dir ? dir + '/' + e.name : e.name;
      if (EXCLUS.test(rel) || e.name.startsWith('.')) continue;
      if (e.isDirectory()) parcours(rel);
      else if (!/\.md$/i.test(e.name)) out.push(rel);
    }
  })('');
  return out;
}
const lire = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SERVIS = fichiersServis();
const HTMLS = SERVIS.filter(f => f.endsWith('.html'));
const JSS = SERVIS.filter(f => f.endsWith('.js'));
/* Scripts en ligne d'une page : [{ code, ligne }] (ligne = 1re ligne du code dans le fichier) */
function scriptsEnLigne(html) {
  const out = [], re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) {
    if (/\ssrc=/.test(m[1] || '')) continue;
    out.push({ code: m[2], ligne: html.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length });
  }
  return out;
}
/* Tout le JavaScript de l'app (scripts en ligne + fichiers .js servis, sauf les donnees des annales) */
function toutLeJs() {
  return HTMLS.map(f => scriptsEnLigne(lire(f)).map(s => s.code).join('\n')).join('\n') + '\n' +
    JSS.filter(f => f !== 'annales-data.js' && f !== 'sw.js').map(lire).join('\n');
}

/* ══ 1. VERIFICATIONS DU CODE (sans navigateur) ══ */
async function testsCode() {
  if (!groupe('Code : syntaxe, structure, sécurité')) return;

  for (const f of HTMLS) {
    const scripts = scriptsEnLigne(lire(f));
    await test('Syntaxe JavaScript de ' + f + ' (' + scripts.length + ' script' + (scripts.length > 1 ? 's' : '') + ')', () => {
      scripts.forEach(s => { new vm.Script('\n'.repeat(s.ligne - 1) + s.code, { filename: f }); });
    });
  }
  for (const f of JSS) await test('Syntaxe JavaScript de ' + f, () => { new vm.Script(lire(f), { filename: f }); });
  await test('Annales : énoncés écrits avec les accents', () => {
    const w = {}; new Function('window', lire('annales-data.js'))(w);
    const sans = /(?<![A-Za-zÀ-ÿ])(theoreme|probabilite|resous|developpe|cote|cotes|energie|electrique|masse volumique du materiau|precipite|reaction|developper|unite|verifie|resultat|ecris|egale?|eleves?|metre|hypotenuse|parallele|perimetre|equation|frequence|lumiere|intensite|resistance|tres|apres|meme|etre|ete)(?![A-Za-zÀ-ÿ])/i;
    const m = JSON.stringify(w.ANNALES, (k, v) => k === 'id' ? undefined : v).match(sans);
    vrai(!m, 'mot sans accent : ' + (m && m[0]));
  });

  for (const f of HTMLS) {
    await test('Balises équilibrées dans ' + f + ' (<div>, <script>, fin de fichier)', () => {
      const html = lire(f);
      egal((html.match(/<script\b/g) || []).length, (html.match(/<\/script>/g) || []).length, '<script> ouverts / fermés');
      /* les <div> ecrits dans des chaines JavaScript ne comptent pas : seulement le HTML */
      const balisage = html.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
      egal((balisage.match(/<div\b/g) || []).length, (balisage.match(/<\/div>/g) || []).length, '<div> ouverts / fermés');
      vrai(/<\/body>\s*<\/html>\s*$/.test(html), 'le fichier doit finir par </body></html>');
    });
  }

  await test('Aucune clé Groq ni appel direct à Groq dans les fichiers en ligne', () => {
    for (const f of SERVIS.filter(f => /\.(html|js|json)$/.test(f))) {
      const t = lire(f);
      vrai(!/gsk_[A-Za-z0-9]{20,}/.test(t), 'clé Groq trouvée dans ' + f);
      vrai(!/api\.groq\.com/.test(t), 'appel direct à api.groq.com dans ' + f + ' (toujours passer par GROQ_PROXY)');
    }
  });

  await test('Fichiers internes hors ligne (.vercelignore) : notes, code serveur, tests', () => {
    const l = lire('.vercelignore').split('\n').map(x => x.trim());
    egal(['archive/', 'tests/', '.github/', '.claude/', 'supabase/', '*.md'].filter(x => !l.includes(x)), [], 'absents de .vercelignore');
  });

  await test('CSP de vercel.json : tous les sites chargés par l\'app sont autorisés (page ET service worker)', () => {
    const csp = Object.fromEntries(ENTETES['Content-Security-Policy'].split(';').map(d => { const [n, ...v] = d.trim().split(/\s+/); return [n, v]; }));
    const sites = new Set();
    for (const f of HTMLS) for (const m of lire(f).matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="(https:\/\/[^\/"]+)/g)) sites.add(m[1]);
    for (const m of toutLeJs().matchAll(/https:\/\/[a-z]+\.supabase\.co/g)) sites.add(m[0]);
    vrai(sites.size >= 4, 'sites trouvés : ' + [...sites].join(', '));
    egal([...sites].filter(s => !csp['connect-src'].includes(s)), [], 'absents de connect-src (sw.js les télécharge aussi)');
    egal(csp['object-src'], ["'none'"]);
    vrai(!csp['script-src'].includes('*') && !csp['script-src'].includes("'unsafe-eval'"), 'script-src trop large');
  });

  await test('Même version de supabase-js partout (app, reset-password, sw.js)', () => {
    const v = ['scolaria-home-v2.html', 'reset-password.html', 'sw.js'].map(f => ((lire(f).match(/supabase-js@([\d.]+)/) || [])[1] || 'absente'));
    vrai(v.every(x => x === v[0] && x !== 'absente'), 'versions trouvées : ' + v.join(', '));
  });

  const precache = () => {
    const m = lire('sw.js').match(/const APP_FILES\s*=\s*\[([^\]]*)\]/);
    vrai(m, 'liste APP_FILES = [...] introuvable dans sw.js');
    return m[1].match(/'[^']*'/g).map(s => s.slice(1, -1).replace(/^\.\//, ''));
  };
  await test('Les fichiers précachés par sw.js existent', () => {
    egal(precache().filter(f => f && !fs.existsSync(path.join(ROOT, f))), [], 'fichiers manquants');
  });

  await test('Chaque fichier JS/CSS chargé par l\'app est précaché par sw.js (sinon : cassé hors ligne)', () => {
    const html = lire(APP), liste = precache(), oublis = [];
    for (const m of html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"#?]+\.(?:js|css))"/g)) if (!/^https?:/.test(m[1]) && !liste.includes(m[1])) oublis.push(m[1]);
    for (const m of toutLeJs().matchAll(/\.src\s*=\s*'([\w./-]+\.js)'/g)) if (!liste.includes(m[1])) oublis.push(m[1] + ' (chargé par le JS)');
    egal(oublis, [], 'à ajouter dans APP_FILES de sw.js (et changer CACHE)');
  });

  await test('Les fichiers locaux appelés par les pages existent (src, href, manifest)', () => {
    const manquants = [];
    for (const f of HTMLS) {
      const re = /\s(?:src|href)="([^"#?]+)/g; let m;
      const html = lire(f).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, s => s.slice(0, s.indexOf('>') + 1));
      while ((m = re.exec(html))) {
        const u = m[1];
        if (/^(https?:|data:|mailto:|tel:|javascript:|\/\/)/.test(u)) continue;
        if (!fs.existsSync(path.join(ROOT, path.dirname(f), u))) manquants.push(f + ' → ' + u);
      }
    }
    const man = JSON.parse(lire('manifest.json'));
    (man.icons || []).forEach(i => { if (!fs.existsSync(path.join(ROOT, i.src))) manquants.push('manifest.json → ' + i.src); });
    egal(manquants, [], 'introuvables');
  });

  await test('localStorage.clear() seulement dans logout()', () => {
    const js = toutLeJs(), mauvais = [];
    let i = -1;
    while ((i = js.indexOf('localStorage.clear()', i + 1)) !== -1) {
      const avant = js.slice(0, i), fn = [...avant.matchAll(/function\s+([\w$]+)\s*\(/g)].pop();
      if (!fn || fn[1] !== 'logout') mauvais.push(fn ? fn[1] : '(hors fonction)');
    }
    egal(mauvais, [], 'appelé dans');
  });

  await test('Les clés synchronisées (SYNC_KEYS) commencent par sk_ (jamais sk__)', () => {
    const m = toutLeJs().match(/var SYNC_KEYS\s*=\s*\[([^\]]*)\]/);
    vrai(m, 'SYNC_KEYS introuvable');
    const cles = m[1].match(/'[^']*'/g).map(s => s.slice(1, -1));
    egal(cles.filter(k => !/^sk_[^_]/.test(k)), [], 'clés invalides');
  });

  await test('Les dates ne passent pas par toISOString() (UTC : décalage après minuit)', () => {
    egal((toutLeJs().match(/toISOString\(\)/g) || []).length, 0, 'nombre de toISOString()');
  });

  await testsServiceWorker();
}

/* Le gestionnaire « fetch » de sw.js avec un faux reseau et un faux cache
   (delais reduits : page 0,3 s au lieu de 4 s, fichier 0,8 s au lieu de 10 s) */
async function testsServiceWorker() {
  const src = lire('sw.js').replace(/RESEAU_MAX = \d+/, 'RESEAU_MAX = 300').replace(/RESEAU_MAX_FICHIER = \d+/, 'RESEAU_MAX_FICHIER = 800');
  /* un service worker neuf ; reseau(url) -> { mode: 'ok' | 'echec' | 'jamais', delai } */
  function sw(reseau, avecCache) {
    const handlers = {}, mises = [];
    const self = { addEventListener: (t, f) => { handlers[t] = f; }, registration: { scope: 'http://x/' }, skipWaiting() {}, clients: {} };
    const caches = { match: async () => (avecCache ? 'COPIE' : undefined), open: async () => ({ put: async (req) => { mises.push(req.url); } }), keys: async () => [] };
    const fetch = req => new Promise((res, rej) => {
      const r = reseau(req.url);
      if (r.mode === 'jamais') return;
      setTimeout(() => (r.mode === 'echec' ? rej(new Error('hors ligne')) : res({ ok: true, clone: () => 'CLONE', id: 'RESEAU' })), r.delai || 5);
    });
    new Function('self', 'caches', 'fetch', src)(self, caches, fetch);
    /* une requete : la page (navigate, ouvre le client 'c1') ou un de ses fichiers (client 'c1') */
    const demande = (url, page) => {
      let reponse = null; const vie = [];
      handlers.fetch({ request: { method: 'GET', url: 'http://x/' + url, mode: page ? 'navigate' : 'no-cors' }, clientId: page ? '' : 'c1', resultingClientId: page ? 'c1' : '',
        respondWith: p => { reponse = p; }, waitUntil: p => vie.push(p) });
      const t0 = Date.now();
      return new Promise(fin => {
        let fait = false;
        reponse.then(r => { fait = true; fin({ servi: r === 'COPIE' ? 'cache' : r.id, ms: Date.now() - t0 }); }, () => { fait = true; fin({ servi: 'erreur', ms: Date.now() - t0 }); });
        setTimeout(() => { if (!fait) fin({ servi: 'en attente', ms: Date.now() - t0 }); }, 1500);
      });
    };
    return { demande, mises, fin: () => pause(1300) };
  }
  const tous = mode => (delai) => () => ({ mode, delai });
  const cas = [
    ['réseau rapide → réponse du réseau, cache mis à jour', async () => { const s = sw(tous('ok')(30), true); const r = await s.demande('app.html', true); await s.fin(); return r.servi === 'RESEAU' && s.mises.length === 1 || r; }],
    ['réseau muet → page en cache après le délai', async () => { const r = await sw(tous('jamais')(), true).demande('app.html', true); return r.servi === 'cache' && r.ms >= 280 && r.ms < 700 || r; }],
    ['mode avion → page en cache tout de suite', async () => { const r = await sw(tous('echec')(5), true).demande('app.html', true); return r.servi === 'cache' && r.ms < 250 || r; }],
    ['mode avion sans copie → erreur (pas d\'attente infinie)', async () => { const r = await sw(tous('echec')(5), false).demande('app.html', true); return r.servi === 'erreur' || r; }],
    ['réseau lent sans copie → on attend le réseau', async () => { const s = sw(tous('ok')(600), false); const r = await s.demande('app.html', true); await s.fin(); return r.servi === 'RESEAU' && s.mises.length === 1 || r; }],
    ['page en cache (réseau lent) → la réponse tardive ne remplace PAS la page en cache', async () => { const s = sw(tous('ok')(600), true); const r = await s.demande('app.html', true); await s.fin(); return r.servi === 'cache' && s.mises.length === 0 || [r, s.mises]; }],
    ['page en cache → ses fichiers JS viennent aussi du cache (pas de mélange de versions)', async () => {
      const s = sw(u => (u.endsWith('.html') ? { mode: 'jamais' } : { mode: 'ok', delai: 5 }), true);
      await s.demande('app.html', true); const r = await s.demande('js/base.js', false); return r.servi === 'cache' && r.ms < 100 || r; }],
    ['page du réseau → ses fichiers attendent le réseau plus longtemps (0,6 s < délai fichier)', async () => {
      const s = sw(u => (u.endsWith('.html') ? { mode: 'ok', delai: 5 } : { mode: 'ok', delai: 600 }), true);
      await s.demande('app.html', true); const r = await s.demande('js/base.js', false); return r.servi === 'RESEAU' || r; }]
  ];
  const res = await Promise.all(cas.map(c => c[1]()));
  for (let i = 0; i < cas.length; i++) await test('Service worker : ' + cas[i][0], () => vrai(res[i] === true, 'résultat : ' + JSON.stringify(res[i])));
}

/* ══ 2. NAVIGATEUR (Chrome sans fenetre, piloté par le protocole DevTools) ══ */
function trouverNavigateur() {
  const L = process.env.LOCALAPPDATA || '';
  return [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    L && path.join(L, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ].find(p => p && fs.existsSync(p));
}

async function lancerNavigateur(exe) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scolaria-tests-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-gpu', '--mute-audio',
    /* pas de CORS : Supabase et l'IA sont simules depuis ce script */
    '--disable-web-security', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((res, rej) => {
    let buf = '';
    const t = setTimeout(() => rej(new Error('le navigateur ne démarre pas')), 30000);
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); res(m[1]); } });
    proc.on('exit', c => rej(new Error('le navigateur s\'est arrêté (code ' + c + ')')));
  });
  const cdp = new CDP(ws);
  await cdp.ouvrir();
  return {
    cdp,
    async fermer() {
      try { await cdp.send('Browser.close'); } catch (e) {}
      await pause(300);
      try { proc.kill(); } catch (e) {}
      for (let i = 0; i < 10; i++) { try { fs.rmSync(dir, { recursive: true, force: true }); break; } catch (e) { await pause(300); } }
    }
  };
}

class CDP {
  constructor(url) { this.url = url; this.n = 0; this.attente = new Map(); this.ecouteurs = new Set(); }
  ouvrir() {
    return new Promise((res, rej) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => res();
      this.ws.onerror = () => rej(new Error('connexion au navigateur impossible'));
      this.ws.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.id && this.attente.has(m.id)) {
          const a = this.attente.get(m.id); this.attente.delete(m.id);
          m.error ? a.rej(new Error(m.error.message)) : a.res(m.result);
        } else if (m.method) this.ecouteurs.forEach(f => f(m.method, m.params, m.sessionId));
      };
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.n;
    this.ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    return new Promise((res, rej) => this.attente.set(id, { res, rej }));
  }
  on(f) { this.ecouteurs.add(f); return () => this.ecouteurs.delete(f); }
}

/* ══ FAUX ELEVE, FAUSSE SESSION, FAUX CLOUD ══ */
const UID = '00000000-0000-4000-8000-0000000000aa';
const USER = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'eleve@test.local', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-09-01T08:00:00Z' };
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
function fausseSession(valideEncore = 86400) {
  const exp = Math.floor(Date.now() / 1000) + valideEncore;
  const jeton = b64u({ alg: 'HS256', typ: 'JWT' }) + '.' + b64u({ sub: UID, aud: 'authenticated', role: 'authenticated', exp, iat: exp - 3600, email: USER.email }) + '.c2lnbmF0dXJl';
  return { jeton, json: JSON.stringify({ access_token: jeton, token_type: 'bearer', expires_in: 86400, expires_at: exp, refresh_token: 'jeton-de-test', user: USER }) };
}
const PROFIL = JSON.stringify({ prenom: 'Léa', classe: '3ème', avatar: '🎓' });
const MOT_DE_PASSE = 'mot-de-passe-de-test';   /* le seul accepté par la fausse connexion */

/* Reponses simulees de l'IA (meme format que Groq / le proxy) */
const iaTexte = t => ({ status: 200, json: { choices: [{ message: { role: 'assistant', content: t } }] } });
const iaFlux = t => ({ status: 200, type: 'text/event-stream',
  body: (t.match(/[\s\S]{1,14}/g) || []).map(c => 'data: ' + JSON.stringify({ choices: [{ delta: { content: c } }] }) + '\n\n').join('') + 'data: [DONE]\n\n' });
const iaErreur = (status, message) => ({ status, json: { error: { message } } });

let LIB_SUPABASE = null;   /* supabase-js 2.118.0, telechargee une fois dans tests/.cache/ */
async function chargerLibSupabase() {
  const url = (lire(APP).match(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[^"]+/) || [])[0];
  if (!url) return;
  const f = path.join(ROOT, 'tests', '.cache', url.replace(/[^\w.@-]+/g, '_'));
  if (!fs.existsSync(f)) {
    try {
      const r = await fetch(url);
      if (!r.ok) return;
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    } catch (e) { return; }
  }
  LIB_SUPABASE = { url, corps: fs.readFileSync(f) };
}

/* Memes en-tetes de securite qu'en ligne (dont la CSP) : ce qu'elle bloquerait chez les eleves casse aussi les tests */
const ENTETES = Object.fromEntries(JSON.parse(lire('vercel.json')).headers.find(h => h.source === '/(.*)').headers.map(h => [h.key, h.value]));

function serveurLocal() {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
  return new Promise(res => {
    const s = http.createServer((req, rep) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p === '/') p = '/' + APP;   /* comme la reecriture de vercel.json */
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || EXCLUS.test(p.slice(1)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rep.writeHead(404); rep.end('introuvable'); return; }
      rep.writeHead(200, { ...ENTETES, 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(rep);
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
}

/* Un onglet isole (stockage vide) avec son faux reseau.
   opts : stockage {cle: valeur} (pose avant le demarrage de l'app), horsLigne (mode avion),
          cloud (ligne user_data simulee, null = aucune), reseauSupabase ('ok' | 'muet' | 'echec'),
          sansLib (supabase-js introuvable), envoiEchoue (l'enregistrement dans le cloud echoue),
          reponsePerdue (le cloud enregistre, mais le reseau coupe avant la reponse) */
class Onglet {
  static async ouvrir(nav, base, opts = {}) {
    const { browserContextId } = await nav.cdp.send('Target.createBrowserContext', { disposeOnDetach: true });
    const { targetId } = await nav.cdp.send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await nav.cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const o = new Onglet(nav.cdp, base, sessionId, browserContextId, opts);
    await o._init();
    return o;
  }
  constructor(cdp, base, sessionId, contexte, opts) {
    Object.assign(this, { cdp, base, sessionId, contexte, opts });
    this.erreurs = []; this.requetes = []; this.envois = []; this.appelsIA = []; this.ia = []; this.dialogues = []; this.suppressions = [];
    this.cloud = opts.cloud === undefined ? null : opts.cloud;
    this._charge = null;
  }
  s(m, p) { return this.cdp.send(m, p, this.sessionId); }
  async _init() {
    this.stop = this.cdp.on((m, p, sid) => { if (sid === this.sessionId) this._evt(m, p); });
    for (const m of ['Page.enable', 'Runtime.enable', 'Network.enable', 'Log.enable']) await this.s(m);
    /* le service worker est teste a part (voir testsServiceWorker) */
    await this.s('Network.setBypassServiceWorker', { bypass: true });
    await this.s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await this.s('Emulation.setUserAgentOverride', { userAgent: UA_ANDROID, platform: 'Android' });
    const init = '(() => {' +
      (this.opts.horsLigne ? 'Object.defineProperty(Navigator.prototype, "onLine", { get: () => false, configurable: true });' : '') +
      'if (location.origin !== ' + JSON.stringify(this.base) + ') return;' +
      'try { if (sessionStorage.getItem("__test")) return; sessionStorage.setItem("__test", "1");' +
      'var d = ' + JSON.stringify(this.opts.stockage || {}) + '; for (var k in d) localStorage.setItem(k, d[k]); } catch (e) {}' +
      '})();';
    await this.s('Page.addScriptToEvaluateOnNewDocument', { source: init });
    await this.s('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  }
  _evt(m, p) {
    if (m === 'Fetch.requestPaused') { this._requete(p).catch(() => {}); return; }
    if (m === 'Runtime.exceptionThrown') {
      const d = p.exceptionDetails, ex = d.exception;
      this.erreurs.push((ex && ex.description ? ex.description.split('\n')[0] : d.text) + (d.url ? ' (' + d.url.split('/').pop() + ':' + (d.lineNumber + 1) + ')' : ''));
    }
    if (m === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert'))
      this.erreurs.push('console.error : ' + p.args.map(a => a.value !== undefined ? a.value : a.description).join(' '));
    if (m === 'Log.entryAdded' && /Content Security Policy/i.test(p.entry.text)) this.erreurs.push('bloqué par la CSP de vercel.json : ' + p.entry.text.slice(0, 200));
    if (m === 'Page.javascriptDialogOpening') { this.dialogues.push(p.message); this.s('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    if (m === 'Page.loadEventFired' && this._charge) { this._charge(); this._charge = null; }
  }
  async _repondre(id, r) {
    if (r === 'echec') return this.s('Fetch.failRequest', { requestId: id, errorReason: 'InternetDisconnected' });
    if (r === 'muet') return;   /* la requete reste sans reponse (reseau qui ne repond pas) */
    const corps = r.corps || Buffer.from(r.json !== undefined ? JSON.stringify(r.json) : (r.body || ''));
    return this.s('Fetch.fulfillRequest', { requestId: id, responseCode: r.status || 200, body: corps.toString('base64'),
      responseHeaders: [{ name: 'Content-Type', value: r.type || (r.json !== undefined ? 'application/json' : 'text/plain') }, { name: 'Access-Control-Allow-Origin', value: '*' }] });
  }
  async _requete(p) {
    const q = p.request, url = q.url, id = p.requestId;
    this.requetes.push({ url, methode: q.method });
    if (url.startsWith(this.base)) return this.s('Fetch.continueRequest', { requestId: id });
    /* supabase-js : en mode avion, le service worker la sert depuis son cache */
    if (url.includes('cdn.jsdelivr.net/npm/@supabase/')) {
      if (this.opts.sansLib || !LIB_SUPABASE) return this._repondre(id, 'echec');
      return this._repondre(id, { corps: LIB_SUPABASE.corps, type: 'application/javascript' });
    }
    if (this.opts.horsLigne) return this._repondre(id, 'echec');
    if (url.includes(SUPA_HOTE)) {
      if (url.includes('/functions/v1/groq-proxy')) {
        let payload = null; try { payload = JSON.parse(q.postData || 'null'); } catch (e) {}
        this.appelsIA.push({ payload, auth: q.headers.Authorization || q.headers.authorization || '' });
        const r = this.ia.shift();
        return this._repondre(id, typeof r === 'function' ? await r(payload) : (r || iaErreur(500, 'test : aucune réponse IA prévue')));
      }
      if (url.includes('/functions/v1/supprimer-compte')) {
        this.suppressions.push(q.headers.Authorization || q.headers.authorization || '');
        return this._repondre(id, this.opts.suppression || { json: { ok: true } });
      }
      const mode = this.opts.reseauSupabase || 'ok';
      if (mode !== 'ok') return this._repondre(id, mode);
      if (url.includes('/auth/v1/token') && url.includes('grant_type=password')) {
        let c = {}; try { c = JSON.parse(q.postData || '{}'); } catch (e) {}
        if (c.password !== MOT_DE_PASSE) return this._repondre(id, { status: 400, json: { code: 'invalid_credentials', error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' } });
        return this._repondre(id, { json: JSON.parse(fausseSession().json) });
      }
      if (url.includes('/auth/v1/user')) return this._repondre(id, { json: USER });
      if (url.includes('/auth/v1/')) return this._repondre(id, { status: 400, json: { error: 'invalid_grant', error_description: 'test' } });
      if (url.includes('/rest/v1/user_data')) {
        /* serveur partage : plusieurs onglets (= appareils) sur la meme ligne */
        const srv = this.opts.serveur, lire1 = () => (srv ? srv.cloud : this.cloud);
        const ecrire1 = d => { if (srv) srv.cloud = d; this.cloud = d; };
        const params = new URL(url).searchParams;
        if (q.method === 'GET') {
          if (this.opts.lectureCloud) { const m = await this.opts.lectureCloud(); if (m) return this._repondre(id, m); }
          const d = lire1(), v = d && d.__modif !== undefined ? String(d.__modif) : null;
          return this._repondre(id, { json: d ? [/version/.test(params.get('select') || '') ? { version: v } : { data: d }] : [] });
        }
        if (q.method === 'POST' || q.method === 'PATCH') {
          let corps = null; try { corps = JSON.parse(q.postData || 'null'); } catch (e) {}
          const ligne = Array.isArray(corps) ? corps[0] : corps;
          this.envois.push(ligne);
          if (this.opts.envoiEchoue) return this._repondre(id, { status: 500, json: { message: 'test : enregistrement refusé' } });
          /* comme PostgREST : le filtre data->>__modif doit correspondre, sinon 0 ligne modifiee */
          const d = lire1();
          if (q.method === 'PATCH') {
            const f = params.get('data->>__modif'), v = d && d.__modif !== undefined ? 'eq.' + d.__modif : 'is.null';
            if (!d || (f && f !== v)) return this._repondre(id, { json: [] });
          } else if (d && !/merge-duplicates/.test(q.headers.Prefer || q.headers.prefer || ''))
            return this._repondre(id, { status: 409, json: { code: '23505', message: 'duplicate key' } });
          if (ligne && ligne.data) ecrire1(ligne.data);
          if (this.opts.reponsePerdue) return this._repondre(id, 'echec');
          return this._repondre(id, { status: 201, json: [{ user_id: UID }] });
        }
      }
      return this._repondre(id, { status: 404, json: { message: 'test : adresse non simulée' } });
    }
    /* polices Google et tout le reste d'internet : coupes (les tests ne dependent pas du reseau) */
    return this._repondre(id, 'echec');
  }
  async aller(chemin = '/' + APP) {
    const charge = new Promise(r => { this._charge = r; });
    await this.s('Page.navigate', { url: this.base + chemin });
    await Promise.race([charge, pause(15000)]);
  }
  async ev(expr) {
    const r = await this.s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) {
      const ex = r.exceptionDetails.exception;
      throw new Error('erreur dans la page : ' + (ex && ex.description ? ex.description.split('\n')[0] : r.exceptionDetails.text) + '\n  pendant : ' + expr.slice(0, 160));
    }
    return r.result.value;
  }
  async attendre(expr, ms = 5000, quoi) {
    const fin = Date.now() + ms;
    while (Date.now() < fin) { if (await this.ev(expr).catch(() => false)) return; await pause(50); }
    throw new Error((quoi ? quoi + ' (' + ms / 1000 + ' s)' : 'attente trop longue (' + ms / 1000 + ' s) : ' + expr.slice(0, 200)));
  }
  sansErreur(tolerees = []) {
    const e = this.erreurs.filter(x => !tolerees.some(t => t.test(x)));
    this.erreurs = [];
    if (e.length) throw new Error('erreurs JavaScript :\n' + [...new Set(e)].slice(0, 8).join('\n'));
  }
  async capture(nom, gardeFocus) {   /* gardeFocus : ecran avec le clavier ouvert */
    if (!CAPTURES) return;
    /* fin des animations d'ouverture, curseur clignotant cache : captures comparables d'une fois a l'autre */
    if (!gardeFocus) await this.ev('document.activeElement && document.activeElement.blur && document.activeElement.blur()').catch(() => {});
    await pause(700);
    const r = await this.s('Page.captureScreenshot', { format: 'png' });
    const d = path.join(ROOT, 'tests', '.out');
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, nom + '.png'), Buffer.from(r.data, 'base64'));
  }
  async fermer() { this.stop(); try { await this.cdp.send('Target.disposeBrowserContext', { browserContextId: this.contexte }); } catch (e) {} }
}

/* Fonctions appelees dans les attributs on…="" (onclick, oninput…) d'un texte HTML ou JS */
const MOTS_JS = new Set(['if', 'else', 'return', 'function', 'typeof', 'new', 'event', 'this', 'var', 'let', 'const', 'void', 'true', 'false', 'null',
  'Math', 'String', 'Number', 'JSON', 'Date', 'parseInt', 'parseFloat', 'isNaN', 'setTimeout', 'clearTimeout', 'alert', 'confirm', 'encodeURIComponent',
  'document', 'window', 'history', 'location', 'navigator', 'Array', 'Object', 'Boolean', 'requestAnimationFrame', 'for', 'while', 'switch']);
function nomsAppeles(texte) {
  const noms = new Set(), re = /\son[a-z]+=\\?["']([^"'\\]*(?:\\.[^"'\\]*)*)/g;
  let m;
  while ((m = re.exec(texte))) for (const a of m[1].matchAll(/(^|[^.\w$])([A-Za-z_$][\w$]*)\s*\(/g)) if (!MOTS_JS.has(a[2])) noms.add(a[2]);
  return [...noms];
}
/* expression a evaluer dans la page : les noms qui ne sont pas des fonctions */
const fonctionsAbsentes = noms => '(' + JSON.stringify(noms) + ').filter(function(n) { try { return typeof eval(n) !== "function"; } catch (e) { return true; } })';

/* Avertissements attendus quand le cloud est volontairement en panne */
const TOLERE_SYNC = [/syncToCloud échoué|syncFromCloud échoué/];

/* ══ 3. SCENARIOS ══ */
async function testsNavigateur(nav, base) {
  const ouvrir = opts => Onglet.ouvrir(nav, base, opts);
  const sess = fausseSession();
  const ELEVE = { [CLE_SESSION]: sess.json, sk_prof: PROFIL };

  /* ── Démarrage ── */
  if (groupe('Démarrage')) {
    let o = await ouvrir({});
    await test('Premier lancement : écran de connexion, sans erreur', async () => {
      if (!LIB_SUPABASE) return 'SAUTE pas de copie de supabase-js (internet nécessaire une fois)';
      await o.aller();
      await o.attendre('getComputedStyle(document.getElementById("fb-auth-forms")).display === "flex"', 6000, 'formulaire de connexion invisible');
      egal(await o.ev('_appDemarre'), false, 'app ouverte sans compte');
      await o.capture('connexion');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: ELEVE, cloud: { __modif: 1, sk_prof: PROFIL } });
    await test('Élève connecté : l\'app s\'ouvre sur l\'accueil avec son prénom', async () => {
      if (!LIB_SUPABASE) return 'SAUTE pas de copie de supabase-js';
      await o.aller();
      await o.attendre('_appDemarre === true', 8000, 'app pas démarrée');
      egal(await o.ev('document.getElementById("fb-login").style.display'), 'none', 'écran de connexion');
      vrai(/Léa/.test(await o.ev('document.getElementById("home-greeting").textContent')), 'prénom absent de l\'accueil');
      egal(await o.ev('document.querySelector(".sec.active").id'), 's-home', 'section affichée');
      /* les styles sont bien appliques (feuille chargee, barre du bas positionnee) */
      vrai(await o.ev('[].some.call(document.styleSheets, function(s) { try { return s.cssRules.length > 200; } catch (e) { return false; } })'), 'styles de l\'app non chargés');
      egal(await o.ev('getComputedStyle(document.querySelector(".nav-btn").parentElement).position'), 'fixed', 'barre du bas');
      await o.capture('accueil');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: ELEVE, horsLigne: true });
    await test('Mode avion : l\'app s\'ouvre tout de suite avec les données du téléphone', async () => {
      const t0 = Date.now();
      await o.aller();
      await o.attendre('_appDemarre === true', 3000, 'app bloquée sur le logo');
      vrai(Date.now() - t0 < 2500, 'trop lent : ' + (Date.now() - t0) + ' ms');
      vrai(await o.ev('document.body.classList.contains("offline")'), 'bandeau « Hors connexion » absent');
      vrai(/Hors connexion/.test(await o.ev('document.getElementById("sk-toast").textContent')), 'message « Hors connexion » absent');
      o.sansErreur();
    });
    await o.fermer();

    /* le vrai blocage du telephone : session expiree (plus d'1 h) + mode avion → Supabase essaie
       sans fin de la renouveler ; l'app doit s'ouvrir quand meme, tout de suite */
    o = await ouvrir({ stockage: { [CLE_SESSION]: fausseSession(-3600).json, sk_prof: PROFIL }, horsLigne: true });
    await test('Mode avion + session expirée (le blocage sur le logo) : l\'app s\'ouvre tout de suite', async () => {
      if (!LIB_SUPABASE) return 'SAUTE pas de copie de supabase-js';
      const t0 = Date.now();
      await o.aller();
      await o.attendre('_appDemarre === true', 4000, 'app bloquée sur le logo');
      vrai(Date.now() - t0 < 2500, 'trop lent : ' + (Date.now() - t0) + ' ms');
      vrai(/Léa/.test(await o.ev('document.getElementById("home-greeting").textContent')), 'données du téléphone absentes');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: ELEVE, reseauSupabase: 'muet' });
    await test('Réseau qui ne répond pas : l\'app s\'ouvre quand même (≤ 8 s)', async () => {
      if (!LIB_SUPABASE) return 'SAUTE pas de copie de supabase-js';
      const t0 = Date.now();
      await o.aller();
      await o.attendre('_appDemarre === true', 9000, 'app bloquée sur le logo');
      vrai(Date.now() - t0 < 8500, 'trop lent : ' + (Date.now() - t0) + ' ms');
      o.sansErreur(TOLERE_SYNC);
    });
    await o.fermer();

    o = await ouvrir({ stockage: ELEVE, sansLib: true });
    await test('Librairie Supabase introuvable : l\'app s\'ouvre en mode local', async () => {
      await o.aller();
      await o.attendre('_appDemarre === true', 3000, 'app pas démarrée');
      egal(await o.ev('_supa'), null, '_supa');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: { [CLE_SESSION]: sess.json }, cloud: null });
    await test('Nouvel élève (compte sans données) : l\'accueil de bienvenue s\'affiche', async () => {
      if (!LIB_SUPABASE) return 'SAUTE pas de copie de supabase-js';
      await o.aller();
      await o.attendre('_appDemarre === true && document.getElementById("onboarding").style.display !== "none"', 8000, 'onboarding absent');
      await o.capture('onboarding');
      o.sansErreur();
    });
    await o.fermer();

    await test('Session expirée, app ouverte : bandeau « Me reconnecter », rien n\'est effacé', async () => {
      const o = await ouvrir({ stockage: ELEVE, cloud: { __modif: 1, sk_prof: PROFIL } });
      try {
        await o.aller(); await o.attendre('_appDemarre === true', 8000);
        const bandeau = () => o.ev('getComputedStyle(document.getElementById("session-bar")).display');
        egal(await bandeau(), 'none', 'bandeau au départ');
        await o.ev('_supa.auth.signOut({ scope: "local" })');
        await o.attendre('getComputedStyle(document.getElementById("session-bar")).display === "flex"', 3000, 'bandeau absent');
        await o.capture('session-expiree');
        await o.ev('devoirs.push({ id: 5, mat: "Maths", desc: "après", due: "", date: "?", done: false }); saveDv(); setTimeout(reconnexion, 0)');
        await o.attendre('getComputedStyle(document.getElementById("fb-auth-forms")).display === "flex"', 8000, 'écran de connexion absent');
        vrai(/après/.test(await o.ev('localStorage.getItem("sk_dv")')), 'devoir perdu');
        await o.ev('document.getElementById("fb-email").value = "eleve@test.local"; document.getElementById("fb-pass").value = "' + MOT_DE_PASSE + '"; submitFbAuth()');
        await o.attendre('_appDemarre === true && !_syncEnAttente()', 8000, 'pas renvoyé après la reconnexion');
        vrai(/après/.test(o.cloud.sk_dv || ''), 'devoir absent du cloud');
        o.sansErreur(TOLERE_SYNC);
      } finally { await o.fermer(); }
    });

    await test('Mot de passe avec une espace au bord : signalé partout, jamais retiré en cachette', async () => {
      const o = await ouvrir({});
      try {
        await o.aller(); await o.attendre('getComputedStyle(document.getElementById("fb-auth-forms")).display === "flex"', 6000);
        const erreur = '(document.getElementById("fb-login-err").textContent)';
        await o.ev('switchFbMode("register"); document.getElementById("fb-email").value = "a@b.fr"; document.getElementById("fb-pass").value = document.getElementById("fb-pass2").value = " secret12"; submitFbAuth()');
        vrai(/espace/.test(await o.ev(erreur)), 'inscription');
        await o.ev('switchFbMode("login"); document.getElementById("fb-pass").value = "secret12 "; submitFbAuth()');
        vrai(/espace/.test(await o.ev(erreur)), 'connexion');
        await o.ev('document.getElementById("sec-pass-new").value = document.getElementById("sec-pass-confirm").value = "secret12 "; changePassword()');
        vrai(/espace/.test(await o.ev('document.getElementById("sec-msg").textContent')), 'profil');
        await o.aller('/reset-password.html');
        await o.ev('showScreen(3); document.getElementById("inp-p1").value = document.getElementById("inp-p2").value = " secret12"; savePass()');
        vrai(/espace/.test(await o.ev('document.getElementById("msg3").textContent')), 'réinitialisation');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Mot de passe oublié sans la bibliothèque de connexion : message et Réessayer', async () => {
      const o = await ouvrir({ sansLib: true });
      try {
        await o.aller('/reset-password.html');
        vrai(/Impossible de joindre/.test(await o.ev('document.getElementById("msg1").textContent')), 'pas de message');
        egal(await o.ev('document.getElementById("btn1").textContent'), 'Réessayer');
        await o.capture('mot-de-passe-sans-lib');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Mot de passe oublié : une erreur de « Renvoyer » est affichée, en français', async () => {
      const o = await ouvrir({});
      try {
        await o.aller('/reset-password.html');
        await o.ev('_supa.auth.signInWithOtp = function() { return Promise.resolve({ error: { message: "For security purposes, you can only request this after 30 seconds." } }); }; showScreen(2); resendCode()');
        egal(await o.ev('[document.getElementById("msg2").textContent, document.getElementById("btn-resend").style.display]'), ['Trop de demandes. Attends une minute puis réessaie.', 'block']);
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    o = await ouvrir({});
    await test('reset-password.html se charge sans erreur, ses boutons fonctionnent', async () => {
      if (!LIB_SUPABASE) return 'SAUTE pas de copie de supabase-js';
      await o.aller('/reset-password.html');
      await pause(500);
      egal(await o.ev(fonctionsAbsentes(nomsAppeles(lire('reset-password.html')))), [], 'fonctions introuvables');
      o.sansErreur();
    });
    await o.fermer();
  }

  /* ── Synchro : jamais de perte de donnees ── */
  if (groupe('Synchro avec le cloud') && LIB_SUPABASE) {
    const DV_TEL = JSON.stringify([{ id: 1, mat: 'Maths', desc: 'fait sur le téléphone', due: '', date: '?', done: false }]);
    const DV_CLOUD = JSON.stringify([{ id: 1, mat: 'SVT', desc: 'venu du cloud', due: '', date: '?', done: false }]);

    let o = await ouvrir({ stockage: { ...ELEVE, sk_dv: DV_TEL, sk__modif: '2000', sk__envoi: '1000' }, cloud: { __modif: 1500, sk_dv: DV_CLOUD, sk_prof: PROFIL } });
    await test('Modifs du téléphone pas encore envoyées : le cloud ne les écrase pas, elles partent', async () => {
      await o.aller();
      await o.attendre('_appDemarre === true', 8000);
      const tel = await o.ev('localStorage.getItem("sk_dv")');
      /* le cloud avait aussi un autre devoir (meme ancien numero) : les DEUX sont gardes */
      egal(JSON.parse(tel).map(d => d.desc).sort(), ['fait sur le téléphone', 'venu du cloud'], 'devoirs du téléphone');
      vrai(new Set(JSON.parse(tel).map(d => d.id)).size === 2, 'deux devoirs avec le même numéro');
      egal(o.cloud.sk_dv, tel, 'devoirs dans le cloud');
      egal(await o.ev('_syncEnAttente()'), false, 'toujours en attente');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: { ...ELEVE, sk_dv: DV_TEL, sk__modif: '1000', sk__envoi: '1000' }, cloud: { __modif: 3000, sk_dv: DV_CLOUD, sk_prof: PROFIL } });
    await test('Cloud plus récent (autre appareil) : le téléphone reçoit ses données', async () => {
      await o.aller();
      await o.attendre('_appDemarre === true', 8000);
      egal(await o.ev('localStorage.getItem("sk_dv")'), DV_CLOUD, 'devoirs');
      egal(await o.ev('localStorage.getItem("sk__envoi")'), '3000', 'sk__envoi');
      egal(o.envois.length, 0, 'envois inutiles');
      vrai(/venu du cloud/.test(await o.ev('document.getElementById("s-devoirs").textContent')), 'devoir du cloud pas affiché');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: { ...ELEVE, sk_dv: DV_TEL, sk__modif: '5000', sk__envoi: '5000' }, cloud: { __modif: 5000, sk_dv: DV_CLOUD, sk_prof: PROFIL } });
    await test('Déjà à jour : rien n\'est réécrit ni renvoyé', async () => {
      await o.aller();
      await o.attendre('_appDemarre === true', 8000);
      egal(await o.ev('localStorage.getItem("sk_dv")'), DV_TEL, 'devoirs');
      egal(o.envois.length, 0, 'envois');
      o.sansErreur();
    });
    await o.fermer();

    o = await ouvrir({ stockage: ELEVE, cloud: { __modif: 1, sk_prof: PROFIL }, envoiEchoue: true });
    await test('Envoi refusé par le cloud : la modif reste en attente et repart plus tard', async () => {
      await o.aller();
      await o.attendre('_appDemarre === true', 8000);
      await o.ev('markActivity(); syncToCloud()');
      vrai(o.envois.length >= 1, 'aucun envoi tenté');
      vrai(await o.ev('_syncEnAttente()'), 'la modif n\'est plus en attente alors que l\'envoi a échoué');
      o.opts.envoiEchoue = false;
      egal(await o.ev('syncToCloud()'), true, 'deuxième envoi');
      egal(await o.ev('_syncEnAttente()'), false, 'toujours en attente après un envoi réussi');
      o.sansErreur(TOLERE_SYNC);
    });
    await o.fermer();
  }

  /* ── Lot 1 de l'audit (dec. 2026) : aucune perte entre appareils, comptes et pannes ── */
  if (groupe('Synchro sans perte : appareils, comptes, pannes') && LIB_SUPABASE) {
    const DV = (id, desc, plus) => ({ id, mat: 'Maths', desc, due: '', date: '?', done: false, ...plus });
    const COURS = (id, titre, texte) => ({ id, titre, mat: 'Maths', html: '<p>' + texte + '</p>', texte, pages: ['<p>' + texte + '</p>'], cahier: '', cree: 1, maj: 1 });
    const plein = () => ({ __modif: 5000, sk_prof: PROFIL, sk_dv: JSON.stringify([DV(1, 'devoir A'), DV(2, 'devoir B')]), sk_cours: JSON.stringify([COURS('m1', 'Cours précieux', 'texte')]) });
    const pret = o => o.attendre('_appDemarre === true', 12000, 'app pas démarrée');
    const descs = c => JSON.parse(c.sk_dv).map(d => d.desc).sort();
    const auRepos = o => o.ev('_syncFile.then(function() { return 1; })');   /* synchro du demarrage finie */
    const visible = o => o.ev('_syncVuLe = 0; _syncAuRetour()');
    const ouvrirDeux = async cloud => {
      const serveur = { cloud }, mk = () => ouvrir({ stockage: ELEVE, serveur });
      const [a, b] = await Promise.all([mk(), mk()]);
      await Promise.all([a.aller(), b.aller()]); await Promise.all([pret(a), pret(b)]);
      return { serveur, a, b, fin: () => Promise.all([a.fermer(), b.fermer()]) };
    };

    await test('Nouvel appareil, cloud en panne : pas d\'accueil « nouvel élève », rien n\'est écrasé, reprise possible', async () => {
      const o = await ouvrir({ stockage: { [CLE_SESSION]: sess.json }, cloud: plein(), lectureCloud: () => ({ status: 500, json: { message: 'panne' } }) });
      try {
        await o.aller();
        await o.attendre('/Impossible de charger/.test(document.getElementById("fb-login-status").textContent)', 12000, 'message absent');
        vrai(await o.ev('getComputedStyle(document.getElementById("onboarding")).display === "none"'), 'accueil des nouveaux élèves affiché');
        egal(await o.ev('markActivity(); syncToCloud()'), false, 'envoi alors que le cloud n\'a pas été lu');
        egal(descs(o.cloud), ['devoir A', 'devoir B'], 'cloud');
        await o.capture('cloud-en-panne');
        o.opts.lectureCloud = null;
        await o.ev('setTimeout(function() { document.querySelector(".fb-cloud-absent button").click(); }, 0)');
        await pause(300); await pret(o);
        egal(await o.ev('devoirs.length + "/" + mcLoad().length'), '2/1', 'données après Réessayer');
        o.sansErreur(TOLERE_SYNC);
      } finally { await o.fermer(); }
    });

    await test('Nouvel appareil, cloud très lent (9 s) : message, puis l\'app s\'ouvre avec les données', async () => {
      const o = await ouvrir({ stockage: { [CLE_SESSION]: sess.json }, cloud: plein(), lectureCloud: () => pause(9000) });
      try {
        await o.aller();
        await o.attendre('/met du temps/.test(document.getElementById("fb-login-status").textContent)', 10000, 'message absent');
        await pret(o);
        egal(await o.ev('userProfile.prenom + devoirs.length'), 'Léa2');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Vrai nouvel élève (compte vide) : accueil, puis première sauvegarde', async () => {
      const o = await ouvrir({ stockage: { [CLE_SESSION]: sess.json }, cloud: null });
      try {
        await o.aller(); await pret(o);
        vrai(await o.ev('getComputedStyle(document.getElementById("onboarding")).display !== "none"'), 'accueil absent');
        await o.ev('_obAnswers.prenom = "Zoé"; _obAnswers.classe = "6ème"; obFinish(); syncToCloud()');
        vrai(o.cloud && /Zoé/.test(o.cloud.sk_prof), 'profil pas enregistré dans le cloud');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Compte d\'un ancien format (cloud sans numéro de version) : lu, complété, jamais écrasé', async () => {
      const ancien = plein(); delete ancien.__modif;
      const o = await ouvrir({ stockage: { [CLE_SESSION]: sess.json }, cloud: ancien });
      try {
        await o.aller(); await pret(o);
        egal(await o.ev('devoirs.length + "/" + mcLoad().length'), '2/1', 'données reçues');
        egal(await o.ev('devoirs.push({ id: dvId++, mat: "SVT", desc: "nouveau", due: "", date: "?", done: false }); delDv(2); syncToCloud()'), true, 'envoi');
        egal(descs(o.cloud), ['devoir A', 'nouveau'], 'cloud');
        vrai(o.cloud.__modif > 0 && /précieux/.test(o.cloud.sk_cours), 'version ou cours absents du cloud');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Données arrivées après 8 s : affichées, et l\'ancienne liste ne les écrase pas', async () => {
      const o = await ouvrir({ stockage: { ...ELEVE, sk_dv: JSON.stringify([DV(1, 'devoir A')]), sk__modif: '10', sk__envoi: '10' }, cloud: plein(), lectureCloud: () => pause(9000) });
      try {
        await o.aller(); await pret(o);
        egal(await o.ev('devoirs.length'), 1, 'avant l\'arrivée du cloud');
        await o.attendre('devoirs.length === 2', 6000, 'liste pas rafraîchie');
        o.opts.lectureCloud = null;
        await o.ev('toggleDv(1); syncToCloud()');
        egal(descs(o.cloud), ['devoir A', 'devoir B'], 'cloud');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Deux appareils ouverts : ajouts, modifications et suppressions des deux sont gardés', async () => {
      const { serveur, a, b, fin } = await ouvrirDeux(plein());
      try {
        await a.ev('devoirs.push({ id: dvId++, mat: "SVT", desc: "du téléphone", due: "", date: "?", done: false }); toggleDv(1); saveDv(); syncToCloud()');
        await b.ev('devoirs.push({ id: dvId++, mat: "EPS", desc: "de la tablette", due: "", date: "?", done: false }); delDv(2); syncToCloud()');
        egal(descs(serveur.cloud), ['de la tablette', 'devoir A', 'du téléphone'], 'cloud');
        egal(JSON.parse(serveur.cloud.sk_dv).find(d => d.id === 1).done, true, 'devoir coché sur le téléphone');
        egal(await b.ev('devoirs.length'), 3, 'écran de la tablette');
        await visible(a);
        egal(await a.ev('devoirs.map(function(d) { return d.desc; }).sort()'), ['de la tablette', 'devoir A', 'du téléphone'], 'téléphone au retour dans l\'app');
        const n = a.envois.length + b.envois.length;
        await visible(b); await visible(a); await visible(b);
        egal(a.envois.length + b.envois.length, n, 'les appareils se renvoient les données en boucle');
        a.sansErreur(); b.sansErreur();
      } finally { await fin(); }
    });

    await test('Retour du réseau, 1er envoi raté : l\'app réessaie toute seule', async () => {
      const o = await ouvrir({ stockage: ELEVE, cloud: plein(), envoiEchoue: true });
      try {
        await o.aller(); await pret(o); await auRepos(o);
        await o.ev('delDv(2); window.dispatchEvent(new Event("online")); 1');
        const fin = Date.now() + 2500;
        while (!o.envois.length && Date.now() < fin) await pause(50);
        egal(o.envois.length, 1, 'envois au retour du réseau');
        o.opts.envoiEchoue = false;
        await o.attendre('!_syncEnAttente()', 9000, 'pas de nouvel essai');
        egal(descs(o.cloud), ['devoir A'], 'cloud');
        const n = o.envois.length;
        await pause(300);
        egal([o.envois.length, await o.ev('_syncTimer')], [n, null], 'essais après un envoi réussi');
        o.sansErreur(TOLERE_SYNC);
      } finally { await o.fermer(); }
    });

    /* le cloud a bien enregistre, mais le telephone ne le sait pas */
    const reponsePerdue = async o => {
      await auRepos(o);
      o.opts.reponsePerdue = true;
      await o.ev('devoirs.push({ id: 50, mat: "SVT", desc: "ajouté", due: "", date: "?", done: false }, { id: 51, mat: "EPS", desc: "à supprimer", due: "", date: "?", done: false }); saveDv(); syncToCloud()');
      o.opts.reponsePerdue = false;
      vrai(await o.ev('_syncEnAttente()'), 'le téléphone croit que l\'envoi a réussi');
    };
    const MODIFIER = 'devoirs.find(function(d) { return d.id === 50; }).desc = "ajouté puis modifié"; delDv(51); ';

    await test('Réponse du cloud perdue : pas de devoir en double, pas de devoir supprimé qui revient', async () => {
      const o = await ouvrir({ stockage: ELEVE, cloud: plein() });
      try {
        await o.aller(); await pret(o);
        await reponsePerdue(o);
        egal(descs(o.cloud), ['ajouté', 'devoir A', 'devoir B', 'à supprimer'].sort(), 'cloud après la coupure');
        egal(await o.ev(MODIFIER + 'syncToCloud()'), true, 'envoi suivant');
        egal(descs(o.cloud), ['ajouté puis modifié', 'devoir A', 'devoir B'], 'cloud');
        egal(await o.ev('devoirs.map(function(d) { return d.desc; }).sort()'), ['ajouté puis modifié', 'devoir A', 'devoir B'], 'téléphone');
        o.sansErreur(TOLERE_SYNC);
      } finally { await o.fermer(); }
    });

    await test('Réponse perdue, puis un autre appareil enregistre : ni doublon ni retour, des deux côtés', async () => {
      const { serveur, a, b, fin } = await ouvrirDeux(plein());
      try {
        await reponsePerdue(a);
        await visible(b);
        await b.ev('delDv(1); devoirs.push({ id: 60, mat: "SVT", desc: "de la tablette", due: "", date: "?", done: false }); saveDv(); syncToCloud()');
        await b.ev('devoirs.find(function(d) { return d.id === 60; }).done = true; saveDv(); syncToCloud()');
        egal(await a.ev(MODIFIER + 'syncToCloud()'), true, 'envoi suivant');
        egal(descs(serveur.cloud), ['ajouté puis modifié', 'de la tablette', 'devoir B'], 'cloud');
        await visible(b);
        egal(await b.ev('devoirs.map(function(d) { return d.desc; }).sort()'), ['ajouté puis modifié', 'de la tablette', 'devoir B'], 'tablette');
        a.sansErreur(TOLERE_SYNC); b.sansErreur();
      } finally { await fin(); }
    });

    await test('Même paquet de flashcards révisé sur deux appareils : les réponses des deux sont gardées', async () => {
      const cartes = [{ q: 'q0', a: 'r0' }, { q: 'q1', a: 'r1' }, { q: 'q2', a: 'r2' }];
      const { serveur, a, b, fin } = await ouvrirDeux({ ...plein(), sk_decks: JSON.stringify([{ id: 7, name: 'Ancien', cards: cartes, date: '3 oct.', count: 3 }]) });
      try {
        /* téléphone : cartes 0 et 1 sues ; tablette, un peu après : carte 1 ratée, carte 2 sue */
        await a.ev('launchRevDeck(7); revAnswer(true); revAnswer(true); syncToCloud()'); await pause(20);
        await b.ev('launchRevDeck(7); revIdx = 1; revAnswer(false); revAnswer(true); syncToCloud()');
        const n = t => JSON.parse(t)[0].cards.map(c => c.n);
        egal(n(serveur.cloud.sk_decks), [1, 0, 1], 'cloud (la réponse la plus récente gagne)');
        await visible(a);
        egal(n(await a.ev('localStorage.getItem("sk_decks")')), [1, 0, 1], 'téléphone');
        const envois = a.envois.length + b.envois.length;
        await visible(b); await visible(a);
        egal(a.envois.length + b.envois.length, envois, 'les appareils se renvoient les données en boucle');
        a.sansErreur(); b.sansErreur();
      } finally { await fin(); }
    });

    await test('Même cours modifié sur deux appareils : les deux textes sont gardés', async () => {
      const { serveur, a, b, fin } = await ouvrirDeux(plein());
      try {
        const ecrire = t => 'openMesCours("m1"); mcNotes()[0].innerHTML = "<p>' + t + '</p>"; mcEnregistrer(); syncToCloud()';
        await a.ev(ecrire('version téléphone')); await pause(20);
        await b.ev(ecrire('version tablette'));
        egal(JSON.parse(serveur.cloud.sk_cours).map(c => c.texte).sort(), ['version tablette', 'version téléphone'], 'textes');
        egal(await b.ev('mcNotes()[0].textContent'), 'version tablette', 'cours ouvert sur la tablette');
        await visible(a);
        egal(await a.ev('mcNotes()[0].textContent'), 'version tablette', 'cours ouvert sur le téléphone (version la plus récente)');
        a.sansErreur(); b.sansErreur();
      } finally { await fin(); }
    });

    await test('Réinitialiser sur un appareil vide aussi l\'autre', async () => {
      const { serveur, a, b, fin } = await ouvrirDeux(plein());
      try {
        await a.ev('setTimeout(resetDonnees, 0)');
        await a.attendre('getComputedStyle(document.getElementById("onboarding")).display !== "none"', 10000, 'pas réinitialisé');
        egal(Object.keys(serveur.cloud), ['__modif'], 'cloud');
        await b.aller();
        await b.attendre('getComputedStyle(document.getElementById("onboarding")).display !== "none"', 10000, 'tablette pas vidée');
        egal(await b.ev('mcLoad().length + (localStorage.getItem("sk_dv") || "")'), '0', 'reste sur la tablette');
        a.sansErreur(); b.sansErreur();
      } finally { await fin(); }
    });

    await test('Réinitialiser pendant une lecture du cloud : les données ne reviennent pas', async () => {
      for (const lecture of ['syncFromCloud()', 'localStorage.setItem("sk__tente", "{}"); scheduleSync(); syncToCloud()']) {
        const o = await ouvrir({ stockage: ELEVE, cloud: plein() });
        try {
          await o.aller(); await pret(o); await auRepos(o);
          o.cloud = { ...o.cloud, __modif: 6000 };   /* un autre appareil a enregistré */
          let lit = false;
          o.opts.lectureCloud = () => { lit = true; return pause(500); };
          await o.ev(lecture + '; 1');
          while (!lit) await pause(10);
          await o.ev('setTimeout(resetDonnees, 0)');
          await o.attendre('getComputedStyle(document.getElementById("onboarding")).display !== "none"', 10000, 'données revenues (' + lecture + ')');
          egal(Object.keys(o.cloud).filter(k => k !== '__appareils'), ['__modif'], 'cloud');
          o.sansErreur();
        } finally { await o.fermer(); }
      }
    });

    await test('Autre élève sur le même téléphone : données séparées, modifs non envoyées gardées pour leur propriétaire', async () => {
      const autre = '00000000-0000-4000-8000-0000000000bb';
      const o = await ouvrir({ stockage: { ...ELEVE, sk__proprio: autre, sk_prof: JSON.stringify({ prenom: 'Tom', classe: '6ème' }), sk_dv: JSON.stringify([DV(1, 'PRIVÉ de Tom')]), sk__modif: '9000', sk__envoi: '5' }, cloud: plein() });
      try {
        await o.aller(); await pret(o);
        egal(await o.ev('userProfile.prenom'), 'Léa');
        egal(await o.ev('devoirs.map(function(d) { return d.desc; })'), ['devoir A', 'devoir B'], 'devoirs affichés');
        await o.ev('markActivity(); syncToCloud()');
        vrai(!/PRIVÉ/.test(JSON.stringify(o.cloud)), 'données de Tom envoyées dans le compte de Léa');
        vrai(/PRIVÉ/.test(await o.ev('localStorage.getItem("sk__isole_' + autre + '")')), 'modifs de Tom perdues');
        egal(await o.ev('_verifierProprio({ id: "' + autre + '" }); JSON.parse(localStorage.getItem("sk_dv"))[0].desc'), 'PRIVÉ de Tom', 'retour de Tom');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Import de plusieurs photos : écrire pendant l\'analyse ne perd aucune page', async () => {
      const o = await ouvrir({ stockage: ELEVE, cloud: plein() });
      try {
        await o.aller(); await pret(o);
        const page = t => async () => { await pause(500); return iaTexte('TITRE: T\nMATIERE: Maths\n---\n' + t); };
        o.ia.push(page('Page photo un'), page('Page photo deux'));
        await o.ev('imageReduiteP = function() { return Promise.resolve("data:image/jpeg;base64,AA"); }; openMesCours("m1"); window._imp = mcAjouterPages([1, 2].map(function(i) { return new File(["x"], i + ".jpg", { type: "image/jpeg" }); })); 1');
        await o.attendre('/photo un/.test(document.getElementById("mc-pages").textContent)', 5000, 'page 1 pas affichée');
        await o.ev('mcNotes()[0].innerHTML = "<p>texte écrit pendant</p>"; mcEnregistrer(); 1');
        await o.ev('window._imp');
        egal(await o.ev('mcGet("m1").pages.map(function(h) { return mcTexteDe(h); })'), ['texte écrit pendant', 'Page photo un', 'Page photo deux']);
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Derniers mots tapés gardés si l\'app se ferme aussitôt', async () => {
      const o = await ouvrir({ stockage: ELEVE, cloud: plein() });
      try {
        await o.aller(); await pret(o);
        await o.ev('openMesCours("m1"); mcNotes()[0].innerHTML = "<p>dernier mot</p>"; mcModif(); setTimeout(function() { location.reload(); }, 0); 1');
        await pause(500); await pret(o);
        egal(await o.ev('mcGet("m1").texte'), 'dernier mot');
        o.sansErreur();
      } finally { await o.fermer(); }
    });

    await test('Mémoire du téléphone pleine : message clair, et rien n\'est supprimé du cloud', async () => {
      const o = await ouvrir({ stockage: ELEVE, cloud: plein() });
      try {
        await o.aller(); await pret(o);
        await o.ev('(function() { var n = 0; [200000, 5000, 100, 1].forEach(function(t) { try { for (;;) localStorage.setItem("zz" + n++, "x".repeat(t)); } catch (e) {} }); })()');
        await o.ev('devoirs.push({ id: 9, mat: "x", desc: "y".repeat(300), date: "?", due: "" }); saveDv()');
        await o.attendre('/PAS enregistrée/.test(document.getElementById("sk-toast").textContent)', 2000, 'aucun message');
        o.cloud = { ...plein(), __modif: 9000, sk_dv: JSON.stringify([DV(1, 'devoir A'), DV(2, 'devoir B'), DV(3, 'z'.repeat(3000))]) };
        egal((await o.ev('syncFromCloud()')).ok, false, 'fusion acceptée alors que tout ne tient pas');
        await o.ev('syncToCloud()');
        egal(JSON.parse(o.cloud.sk_dv).length, 3, 'devoirs dans le cloud');
        egal(await o.ev('JSON.parse(localStorage.getItem("sk_dv")).length'), 2, 'devoirs du téléphone');
        o.sansErreur(TOLERE_SYNC);
      } finally { await o.fermer(); }
    });
  }

  /* ── Supprimer mon compte (RGPD) ── */
  if (groupe('Supprimer mon compte') && LIB_SUPABASE) {
    const o = await ouvrir({ stockage: { ...ELEVE, sk_dv: '[{"id":1,"mat":"Maths","desc":"à effacer","due":"","date":"?","done":false}]' }, cloud: { __modif: 1, sk_prof: PROFIL } });
    await o.aller();
    await o.attendre('_appDemarre === true', 8000, 'app pas démarrée');
    const essayer = async mdp => {
      await o.ev('openSupprCompte(); document.getElementById("suppr-pass").value = ' + JSON.stringify(mdp));
      await o.ev('supprimerCompte()');
      return o.ev('document.getElementById("suppr-msg").style.display === "none" ? "" : document.getElementById("suppr-msg").textContent');
    };
    const intact = async () => {
      vrai(await o.ev('!!localStorage.getItem("sk_prof") && !!localStorage.getItem("sk_dv") && !!currentUser'), 'des données ont été effacées alors que la suppression a échoué');
      vrai(await o.ev('document.getElementById("suppr-modal").classList.contains("open") && !document.getElementById("suppr-btn").disabled'), 'la fenêtre devrait rester ouverte, bouton réactivé');
    };

    await test('Mauvais mot de passe : rien n\'est supprimé', async () => {
      vrai(/Mot de passe incorrect/.test(await essayer('faux')), 'message « Mot de passe incorrect » absent');
      egal(o.suppressions.length, 0, 'appels au serveur');
      await intact();
      vrai(/Entre ton mot de passe/.test(await essayer('')), 'mot de passe vide accepté');
      o.sansErreur();
    });

    await test('Erreur du serveur : message clair, rien n\'est effacé sur le téléphone', async () => {
      o.opts.suppression = { status: 500, json: { error: { message: 'Impossible d\'effacer tes donnees pour le moment.' } } };
      vrai(/Impossible d'effacer/.test(await essayer(MOT_DE_PASSE)), 'message du serveur absent');
      await intact();
      o.opts.suppression = { status: 404, json: { code: 'NOT_FOUND', message: 'Requested function was not found' } };
      vrai(/pas encore activée/.test(await essayer(MOT_DE_PASSE)), 'fonction absente du serveur : message absent');
      await intact();
      o.sansErreur();
    });

    await test('Suppression réussie : compte supprimé, téléphone vidé, retour à la connexion', async () => {
      o.opts.suppression = null;
      o.suppressions = []; o.envois = [];
      await o.ev('openSupprCompte(); document.getElementById("suppr-pass").value = ' + JSON.stringify(MOT_DE_PASSE) + '; supprimerCompte(); 1');
      await o.attendre('_appDemarre === false && getComputedStyle(document.getElementById("fb-auth-forms")).display === "flex"', 8000, 'pas revenu à l\'écran de connexion');
      egal(o.suppressions.length, 1, 'appels au serveur');
      vrai(/^Bearer eyJ/.test(o.suppressions[0]), 'le jeton de session de l\'élève n\'est pas envoyé');
      egal(await o.ev('Object.keys(localStorage).filter(function(k) { return k !== "sk_theme"; })'), [], 'reste sur le téléphone');
      egal(o.envois.length, 0, 'données renvoyées au cloud après la suppression');
      await o.attendre('/supprimés/.test(document.getElementById("sk-toast").textContent)', 3000, 'message de confirmation absent');
      o.sansErreur();
    });
    await o.fermer();
  }

  /* ── L'app en usage (un seul onglet, eleve connecte) ── */
  const actif = n => !FILTRE || n.toLowerCase().includes(FILTRE);
  if (!actif(G_ECRANS) && !actif(G_FONCTIONS)) return;
  if (!LIB_SUPABASE) { groupe(G_ECRANS); await test('Écrans et fonctions', () => 'SAUTE pas de copie de supabase-js'); return; }
  const o = await ouvrir({ stockage: ELEVE, cloud: { __modif: 1, sk_prof: PROFIL } });
  await o.aller();
  await o.attendre('_appDemarre === true', 8000, 'app pas démarrée');
  groupe(G_ECRANS);

  await test('Chaque bouton appelle une fonction qui existe (onclick, oninput…)', async () => {
    /* le HTML de l'app ET les morceaux de HTML generes par son JavaScript */
    const noms = nomsAppeles(lire(APP) + '\n' + JSS.filter(f => f !== 'sw.js').map(lire).join('\n'));
    vrai(noms.length > 50, 'trop peu de boutons trouvés (' + noms.length + ') : l\'analyse est cassée');
    egal(await o.ev(fonctionsAbsentes(noms)), [], 'fonctions introuvables');
  });

  await test('Les onglets du bas s\'ouvrent, le retour revient à l\'accueil', async () => {
    const onglets = await o.ev('[].map.call(document.querySelectorAll(".nav-btn"), function(b) { return (b.getAttribute("onclick") || "").match(/goSec\\(\'([^\']+)/)[1]; })');
    vrai(onglets.length >= 4, 'onglets trouvés : ' + onglets.length);
    for (const id of onglets) {
      await o.ev('document.querySelector(\'.nav-btn[onclick*="' + id + '"]\').click(); navSync()');
      egal(await o.ev('document.querySelector(".sec.active").id'), id, 'section après le clic');
      await o.capture('onglet-' + id);
      if (id === 's-home') continue;
      await o.ev('history.back()');
      await o.attendre('document.querySelector(".sec.active").id === "s-home"', 2000, 'le retour n\'est pas revenu à l\'accueil depuis ' + id);
    }
    o.sansErreur();
  });

  const OUVERTS = '(function() { return ["drawer", "mo", "pomo-modal", "moy-modal", "tool-modal", "vq-modal", "interro-ai-modal", "scan-modal", "vc-modal", "suppr-modal"]' +
    '.filter(function(id) { var e = document.getElementById(id); return e && e.classList.contains("open"); })' +
    '.concat(["hist-panel", "rev-fullscreen", "mc-panel"].filter(function(id) { var e = document.getElementById(id); return e && e.style.display && e.style.display !== "none"; })); })()';
  const FENETRES = [
    ['menu', 'toggleDrawer()'], ['Pomodoro', 'openTool("pomo")'], ['Moyenne', 'openTool("moy")'], ['Calculatrice', 'openTool("calc")'],
    ['Convertisseur', 'openTool("conv")'], ['Conjugueur', 'openTool("conj")'], ['nouveau devoir', 'openMo()'], ['Quiz vocal', 'openVocalQuiz()'],
    ['Interro IA', 'openInterroAI()'], ['Scanner de cours', 'openScanCours()'], ['Veille de contrôle', 'openVeilleControle()'],
    ['Historique', 'openHistPanel()'], ['Mes cours', 'openMesCours()'], ['Supprimer mon compte', 'openSupprCompte()']
  ];
  /* apres chaque test de fenetre (meme rate) : tout est referme, pour que l'echec d'un test n'entraine pas les suivants */
  const TOUT_FERMER = '["drawer", "mo", "pomo-modal", "moy-modal", "tool-modal", "vq-modal", "interro-ai-modal", "scan-modal", "vc-modal", "suppr-modal"].forEach(function(id) { var e = document.getElementById(id); if (e) e.classList.remove("open"); });' +
    'if (mcPanelOuvert()) closeMesCours(); ["hist-panel", "rev-fullscreen"].forEach(function(id) { var e = document.getElementById(id); if (e) e.style.display = "none"; });' +
    'goSec("s-home", document.querySelector(\'.nav-btn[onclick*="s-home"]\'))';
  for (const [nom, ouvre] of FENETRES) {
    await test('Fenêtre « ' + nom + ' » : s\'ouvre et se ferme avec le bouton retour', async () => {
      try {
        await o.ev(ouvre + '; navSync(); typeof mcSyncHistorique === "function" && mcSyncHistorique()');
        const ouverts = await o.ev(OUVERTS);
        vrai(ouverts.length > 0, 'rien ne s\'est ouvert');
        await o.capture('fenetre-' + nom.replace(/\W+/g, '-'));
        await o.ev('history.back()');
        await o.attendre(OUVERTS + '.length === 0', 2000, 'toujours ouvert après le retour : ' + ouverts.join(', ') + ' (à ajouter dans navOuvert() et navFermerHaut())');
        o.sansErreur();
      } finally { await o.ev(TOUT_FERMER).catch(() => {}); await pause(100); }
    });
  }

  await test('Annales : les 280 exercices se chargent à l\'ouverture', async () => {
    await o.ev('annOpen()');
    await o.attendre('typeof ANNALES !== "undefined"', 5000, 'annales-data.js pas chargé');
    const n = await o.ev('Object.keys(ANNALES).reduce(function(t, m) { return t + ANNALES[m].themes.reduce(function(u, th) { return u + th.exos.length; }, 0); }, 0)');
    vrai(n >= 280, n + ' exercices seulement');
    await o.attendre('document.getElementById("ann-view").children.length > 0', 2000, 'écran des annales vide');
    await o.capture('annales');
    await o.ev('goSec("s-home")');
    o.sansErreur();
  });

  await test('Ajouter un devoir : enregistré, affiché, envoyé au cloud', async () => {
    const demain = await o.ev('vcYmd(vcAddDays(new Date(), 1))');
    const avant = await o.ev('devoirs.length');
    o.envois = [];
    await o.ev('openMo(); document.getElementById("mo-desc").value = "Exercices p.42 (test)"; moSetDue("' + demain + '"); moSave()');
    egal(await o.ev('devoirs.length'), avant + 1, 'nombre de devoirs');
    egal(await o.ev('devoirs[devoirs.length - 1].due'), demain, 'date de rendu');
    egal(await o.ev('dvGroupe(devoirs[devoirs.length - 1]).k'), 'Demain', 'groupe');
    vrai(/Exercices p\.42 \(test\)/.test(await o.ev('localStorage.getItem("sk_dv")')), 'pas enregistré sur le téléphone');
    vrai(/Exercices p\.42 \(test\)/.test(await o.ev('document.getElementById("s-devoirs").textContent')), 'pas affiché');
    const t0 = Date.now();
    while (!o.envois.some(e => e && e.data && /Exercices p\.42/.test(e.data.sk_dv || '')) && Date.now() - t0 < 6000) await pause(100);
    vrai(o.envois.some(e => e && e.data && /Exercices p\.42/.test(e.data.sk_dv || '')), 'pas envoyé au cloud après 6 s');
    await o.attendre('!_syncEnAttente()', 2000, 'toujours en attente après l\'envoi');
    o.sansErreur();
  });

  await test('Série : compte les jours de vrai travail', async () => {
    await o.ev('[1, 2].forEach(function(n) { localStorage.setItem("sk_day_" + vcYmd(vcAddDays(new Date(), -n)), "1"); }); markActivity()');
    egal(await o.ev('getStreakCount()'), 3, 'série');
    egal(await o.ev('document.getElementById("hdr-streak-val").textContent'), '3', 'affichage');
    o.sansErreur();
  });

  await test('Mode nuit : s\'active, se désactive et est mémorisé', async () => {
    const d0 = await o.ev('document.body.classList.contains("dark")');
    await o.ev('toggleTheme()');
    egal(await o.ev('document.body.classList.contains("dark")'), !d0, 'thème après 1 clic');
    egal(await o.ev('localStorage.getItem("sk_theme")'), d0 ? 'light' : 'dark', 'thème mémorisé');
    await o.capture('mode-nuit');
    await o.ev('toggleTheme()');
    o.sansErreur();
  });

  await test('Chat : question → réponse de l\'IA affichée, niveau et session envoyés', async () => {
    await o.ev('goSec("s-chat", document.querySelector(\'.nav-btn[onclick*="s-chat"]\'))');
    o.ia.push(iaFlux('Le **théorème de Pythagore** : dans un triangle rectangle, a² + b² = c².'));
    o.appelsIA = [];
    await o.ev('document.getElementById("chat-input").value = "Explique-moi le théorème de Pythagore"; sendChat()');
    await o.attendre('/triangle rectangle/.test(document.getElementById("chat-msgs").innerHTML) && !_chatBusy', 5000, 'réponse pas affichée');
    vrai(await o.ev('/<strong>théorème de Pythagore<\\/strong>/.test(document.getElementById("chat-msgs").innerHTML)'), 'le gras (markdown) n\'est pas rendu');
    egal(o.appelsIA.length, 1, 'appels à l\'IA');
    const a = o.appelsIA[0];
    egal(a.auth, 'Bearer ' + sess.jeton, 'jeton envoyé au proxy');
    vrai(a.payload.stream === true, 'pas en streaming');
    const sys = a.payload.messages[0];
    vrai(sys.role === 'system' && /3ème/.test(sys.content), 'le niveau (3ème) n\'est pas dans le prompt système');
    vrai(a.payload.messages.reduce((t, x) => t + String(x.content).length, 0) < 40000, 'prompt trop gros');
    egal(await o.ev('chatHistory.slice(-2).map(function(m) { return m.role; })'), ['user', 'assistant'], 'historique du chat');
    await o.capture('chat');
    o.sansErreur();
  });

  await test('Correcteur : CORRECT / INCORRECT bien lus (même en gras)', async () => {
    o.ia.push(iaTexte('**CORRECT** — Bravo, c\'est juste.'), iaTexte('INCORRECT. La bonne réponse est 1789.'));
    egal(await o.ev('corrigerReponse("Date de la Révolution ?", "1789", "1789")'), { ok: true, expl: 'Bravo, c\'est juste.' });
    egal(await o.ev('corrigerReponse("Date de la Révolution ?", "1789", "1515")'), { ok: false, expl: 'La bonne réponse est 1789.' });
    o.sansErreur();
  });

  await test('IA : limite Groq par minute → attente puis nouvel essai automatique', async () => {
    o.ia.push(iaErreur(429, 'Rate limit reached for model. Please try again in 0.3s.'), iaTexte('Réponse après attente'));
    o.appelsIA = [];
    egal(await o.ev('callGroq([{ role: "user", content: "test" }], 50)'), 'Réponse après attente');
    egal(o.appelsIA.length, 2, 'essais');
  });

  await test('IA : limite du jour atteinte → message clair en français', async () => {
    o.ia.push(iaErreur(429, 'Rate limit reached on tokens per day (TPD). Please try again in 7m12s.'));
    const r = await o.ev('callGroq([{ role: "user", content: "test" }], 50).then(function() { return "pas d\'erreur"; }, function(e) { return [e.message, !!e.rateLimit]; })');
    vrai(Array.isArray(r) && /limite gratuite/.test(r[0]) && r[1], 'obtenu ' + JSON.stringify(r));
  });

  await test('IA : réponse vide, session expirée, réseau coupé → erreurs claires', async () => {
    const err = 'function(e) { return e.message; }';
    o.ia.push(iaTexte('   '));
    egal(await o.ev('callGroq([{ role: "user", content: "x" }]).then(null, ' + err + ')'), await o.ev('AI_EMPTY_MSG'), 'réponse vide');
    o.ia.push(iaErreur(401, 'Invalid JWT'));
    vrai(/session a expiré/.test(await o.ev('callGroq([{ role: "user", content: "x" }]).then(null, ' + err + ')')), 'session expirée');
    o.ia.push('echec');
    vrai(/connexion/i.test(await o.ev('callGroq([{ role: "user", content: "x" }]).then(null, ' + err + ')')), 'réseau coupé');
  });

  /* ── Chat : pannes, nouveau chat, cartes, interro (audit déc. 2026, lot 2) ── */
  const dire = t => o.ev('document.getElementById("chat-input").value = ' + JSON.stringify(t) + '; sendChat(); 1');
  const champ = () => o.ev('document.getElementById("chat-input").value');
  const libre = (quoi = 'chat pas libéré') => o.attendre('!_chatBusy && !_cqPrep', 6000, quoi);
  const QUESTIONS = 'Q: Un ?\nR: un\nQ: Deux ?\nR: deux\nQ: Trois ?\nR: trois';
  const lancerInterro = async () => {
    o.ia.push(iaTexte(QUESTIONS));
    await o.ev('newChat(); cqStart({ sujet: "les nombres", nb_questions: 3 }, addMsg("", "ai thinking"), "Interroge-moi"); 1');
    await o.attendre('_cq && _cq.attente', 5000, 'interro pas lancée');
  };

  await test('Chat : réponse figée en route → erreur, chat libéré, question rendue', async () => {
    await o.ev('newChat(); window._vraiFetch = window.fetch; window._silence = GROQ_SILENCE_MS; GROQ_SILENCE_MS = 400; window.fetch = function() {' +
      'return Promise.resolve(new Response(new ReadableStream({ start: function(c) { c.enqueue(new TextEncoder().encode(\'data: {"choices":[{"delta":{"content":"Début"}}]}\\n\\n\')); } }), { status: 200 })); }; 1');
    try {
      await dire('Une question');
      await libre();
      vrai(await o.ev('/arrêtée en route/.test(document.getElementById("chat-msgs").textContent)'), 'pas de message');
      egal(await champ(), 'Une question', 'texte rendu');
      egal(await o.ev('chatHistory.length'), 0, 'historique');
    } finally { await o.ev('window.fetch = _vraiFetch; GROQ_SILENCE_MS = _silence; document.getElementById("chat-input").value = ""'); }
    o.sansErreur();
  });

  await test('Chat : « Nouveau chat » pendant une réponse → l\'ancienne ne revient pas', async () => {
    let finir; const attente = new Promise(r => { finir = r; });
    o.ia.push(async () => { await attente; return iaFlux('Ancienne réponse'); }, iaFlux('Nouvelle réponse'));
    await dire('Ancienne question');
    await pause(150);
    await o.ev('newChat()');
    await dire('Nouvelle question');
    await o.attendre('chatHistory.length === 2', 5000, 'nouvelle réponse absente');
    finir(); await pause(400);
    egal(await o.ev('chatHistory.map(function(m) { return m.content; })'), ['Nouvelle question', 'Nouvelle réponse']);
    vrai(!(await o.ev('/Ancienne/.test(document.getElementById("chat-msgs").textContent)')), 'ancienne conversation affichée');
    o.sansErreur();
  });

  await test('Chat : chaque carte ouvre SA fiche, même après rechargement de la conversation', async () => {
    const fiche = n => '##FICHE##\nTITRE:' + n + '\nMATIERE:maths\nSECTION:Formule\n• contenu ' + n + '\n##FINFICHE##';
    await o.ev('newChat()');
    for (const n of ['Pythagore', 'Thalès']) { o.ia.push(iaTexte(fiche(n))); await dire('Fais une fiche sur ' + n); await pause(50); await libre(); }
    const ouvre = i => o.ev('(function() { document.querySelectorAll("#chat-msgs .rev-result-preview")[' + i + '].click(); var t = document.getElementById("rev-fs-body").textContent; closeRevFullscreen(); return /contenu (\\S+)/.exec(t)[1]; })()');
    egal([await ouvre(0), await ouvre(1)], ['Pythagore', 'Thalès'], 'avant rechargement');
    await o.ev('document.querySelectorAll("#chat-msgs .chat-carte-fav")[0].click()');
    egal(await o.ev('loadHist().filter(function(h) { return h.fav; }).map(function(h) { return h.topic; })'), ['Pythagore'], 'favori');
    await o.ev('loadChatLS()');
    egal([await ouvre(0), await ouvre(1)], ['Pythagore', 'Thalès'], 'après rechargement');
    vrai(!(await o.ev('/##FICHE##/.test(document.getElementById("chat-msgs").textContent)')), 'balises visibles');
    await o.capture('chat-cartes');
    o.sansErreur();
  });

  await test('Chat : IA en panne → message en français, texte rendu, recherche internet non décomptée', async () => {
    await o.ev('newChat(); localStorage.removeItem("sk_web")');
    o.ia.push(iaErreur(502, 'Bad gateway'));
    await dire('Ma longue question'); await pause(50); await libre();
    egal(await champ(), 'Ma longue question');
    o.ia.push('echec');
    await o.ev('setWebMode(true)');
    await dire('Ma recherche'); await pause(50); await libre();
    egal([await champ(), await o.ev('webUsedToday()'), await o.ev('_webMode')], ['Ma recherche', 0, true]);
    await o.ev('setWebMode(false); document.getElementById("chat-input").value = ""');
    const msgs = await o.ev('[["The model `x` does not exist", 404], ["Internal error", 500], ["Failed to call a function", 400]].map(function(c) { return _iaErrMsg(c[0], c[1]); }).concat(_supaErrMsg("New password should be different from the old password."), _supaErrMsg("Weird english error"))');
    vrai(msgs.every(m => !/model `|error|failed|should|weird/i.test(m)), 'anglais : ' + JSON.stringify(msgs));
    o.ia.push({ status: 429, json: { error: { message: 'per day', code: 'quota_eleve' } } });
    vrai(/limite du jour/.test(await o.ev('callGroq([{ role: "user", content: "x" }]).then(null, function(e) { return e.message; })')), 'quota de l\'élève');
    o.sansErreur();
  });

  await test('Interro : panne de correction non comptée, « Fin de… » est une réponse, « stop » arrête', async () => {
    await lancerInterro();
    o.ia.push(iaErreur(500, 'panne'));
    await dire('Fin de la guerre froide');
    await o.attendre('_cq && _cq.i === 1 && _cq.attente', 5000, 'interro arrêtée ou bloquée');
    o.ia.push(iaTexte('CORRECT. Oui.'));
    await dire('deux');
    await o.attendre('_cq && _cq.i === 2 && _cq.attente', 5000, 'question 3 absente');
    await dire('stop');
    egal(await o.ev('[_cq, Array.from(document.querySelectorAll(".cq-score")).pop().textContent]'), [null, '1/1'], 'score');
    egal(await o.ev('["stop", "Arrête", "fin.", "arrête l\'interro", "stop stp", "j\'arrête", "fin de l\'Empire", "arrêter la guerre", "fin du quiz de César"].map(function(t) { return CQ_STOP.test(t); })'),
      [true, true, true, true, true, true, false, false, false]);
    o.sansErreur();
  });

  await test('Interro : double appui sur « Nouvelles questions » → une seule génération', async () => {
    o.ia.length = 0;
    o.ia.push(async () => { await pause(300); return iaTexte(QUESTIONS); });
    o.appelsIA = [];
    await o.ev('cqRefaire(); cqRefaire(); 1');
    await o.attendre('_cq && _cq.attente', 5000, 'interro pas relancée');
    egal(o.appelsIA.length, 1, 'appels à l\'IA');
    await o.ev('cqStop(); newChat()');
    o.sansErreur();
  });

  /* ── Révisions, scan, quiz vocal, suppressions (audit déc. 2026, lot 3) ── */
  const CARTES = (n, q = 'Question') => '| Question | Réponse |\n| --- | --- |\n' + Array.from({ length: n }, (_, i) => '| ' + q + ' ' + (i + 1) + ' | r' + (i + 1) + ' |').join('\n');
  const FICHE = '##FICHE##\nTITRE:Volcans\nMATIERE:svt\nSECTION:Vocabulaire\n• magma\n##FINFICHE##';
  const allerRev = () => o.ev('closeRevFullscreen(); goSec("s-revisions", document.querySelector(\'.nav-btn[onclick*="s-revisions"]\')); showRevStep(1); document.getElementById("rev-topic").value = ""; 1');
  const paquets = () => o.ev('loadDecks().map(function(d) { return d.name; })');
  const videRev = () => o.ev('localStorage.removeItem("sk_decks"); localStorage.removeItem("sk_hist"); localStorage.removeItem("sk_fiche_count"); 1');
  const toucherAnnuler = () => o.ev('document.querySelector("#sk-toast button").click()');

  await test('Révisions : cours de « Mes cours » oublié au retour au menu, question si le sujet change', async () => {
    await allerRev(); await videRev();
    await o.ev('revDepuisCours("Les volcans", "TEXTE DU VOLCAN", "flashcards"); showRevStep(1); revPickType("flashcards"); document.getElementById("rev-topic").value = "Pythagore"');
    o.ia.push(iaTexte(CARTES(2))); o.appelsIA = [];
    await o.ev('revStart()');
    const p = JSON.stringify(o.appelsIA[0].payload.messages);
    vrai(!/VOLCAN/.test(p) && /Pythagore/.test(p), 'ancien cours envoyé à l\'IA');
    await o.ev('showRevStep(1); revDepuisCours("Les volcans", "TEXTE DU VOLCAN", "flashcards"); document.getElementById("rev-topic").value = "Autre sujet"');
    o.ia.push(iaTexte(CARTES(2))); o.dialogues = []; o.appelsIA = [];
    await o.ev('revStart()');
    egal(o.dialogues.length, 1, 'question posée');
    vrai(/VOLCAN/.test(JSON.stringify(o.appelsIA[0].payload.messages)), 'OK = le cours est gardé');
    o.sansErreur();
  });

  await test('Révisions : deux cours collés sans titre → deux paquets, aucun paquet remplacé ni supprimé', async () => {
    await allerRev(); await videRev();
    for (const c of ['# La photosynthèse\nsuite', 'Les fractions\nsuite', 'Les fractions\nautre']) {
      o.ia.push(iaTexte(CARTES(2)));
      await o.ev('showRevStep(1); revPickType("flashcards"); if (!revCoursOn) revToggleCours(); document.getElementById("rev-cours-txt").value = ' + JSON.stringify(c) + '; revStart()');
    }
    egal(await paquets(), ['Les fractions (2)', 'Les fractions', 'La photosynthèse']);
    await o.ev('for (var i = 0; i < 25; i++) saveRevDeck("P" + i, [{ q: "a", a: "b" }]); showRevStep(1)');
    const vus = () => o.ev('document.querySelectorAll("#rev-decks-s1 .rev-deck-card").length');
    egal(await vus(), 8);
    await o.ev('document.querySelector(".rev-deck-tous").click()');
    egal(await vus(), 28, 'tout voir');
    await o.capture('paquets');
    await o.ev('revDecksTous()');
    o.sansErreur();
  });

  await test('Révisions : changer de type ou quitter pendant la génération → bien rangé, écran gardé', async () => {
    await allerRev(); await videRev();
    const lente = t => async () => { await pause(300); return iaTexte(t); };
    o.ia.push(lente(CARTES(3)));
    await o.ev('revPickType("flashcards"); document.getElementById("rev-topic").value = "Thalès"; revStart(); revPickType("fiche"); 1');
    await o.attendre('loadDecks().length === 1', 4000, 'paquet pas créé');
    egal(await o.ev('[loadHist()[0].type, document.getElementById("rev-s3").style.display, document.getElementById("rev-s4").style.display]'), ['flashcards', 'block', 'none']);
    o.ia.push(lente(FICHE));
    await o.ev('document.getElementById("rev-topic").value = "Volcans"; revStart(); showRevStep(1); 1');
    await o.attendre('loadHist().length === 2', 4000, 'fiche pas rangée');
    egal(await o.ev('[loadHist()[0].type, document.getElementById("rev-s1").style.display]'), ['fiche', 'block']);
    o.sansErreur();
  });

  await test('Révisions : une fiche compte une seule fois, un favori n\'est jamais effacé', async () => {
    await allerRev(); await videRev();
    o.ia.push(iaTexte(FICHE));
    await o.ev('revPickType("fiche"); document.getElementById("rev-topic").value = "Volcans"; revStart()');
    await o.ev('for (var i = 0; i < 4; i++) { document.querySelector("#rev-s4 .rev-result-preview").click(); closeRevFullscreen(); }');
    egal(await o.ev('localStorage.getItem("sk_fiche_count")'), '1', 'compteur');
    await o.ev('document.getElementById("gen-fav-btn").click(); for (var i = 0; i < 30; i++) addToHist("resume", "R" + i, "Résumé", "x"); addToHist("fiche", "Volcans", "Fiche", "nouvelle version")');
    egal(await o.ev('[loadHist().filter(function(h) { return h.fav; }).map(function(h) { return h.topic; }), loadHist().length]'), [['Volcans'], 26]);
    o.sansErreur();
  });

  await test('Révision espacée : calcul des dates', async () => {
    const suiv = (carte, ok, auj) => o.ev('rsSuivant(' + JSON.stringify(carte) + ', ' + ok + ', "' + auj + '")');
    /* toujours « Je savais », le jour prévu : 3, 7, 14, 30, 60 puis 60 jours */
    egal(await o.ev('(function() { var c = {}, j = "2026-12-26", r = []; for (var i = 0; i < 6; i++) { c = rsSuivant(c, true, j); j = c.due; r.push(j); } return r; })()'),
      ['2026-12-29', '2027-01-05', '2027-01-19', '2027-02-18', '2027-04-19', '2027-06-18'], 'suite de « Je savais »');
    egal(await suiv({}, false, '2026-12-31'), { n: 0, due: '2027-01-01' }, 'jamais vue, « À revoir » → demain');
    egal(await suiv({ n: 4, due: '2026-12-20' }, false, '2026-12-26'), { n: 0, due: '2026-12-27' }, '« À revoir » repart de zéro');
    egal(await suiv({ n: 0, due: '2026-12-27' }, true, '2026-12-27'), { n: 1, due: '2026-12-30' }, 'ratée puis sue');
    egal(await suiv({ n: 2, due: '2026-12-01' }, true, '2026-12-26'), { n: 3, due: '2027-01-09' }, 'en retard : compté depuis aujourd\'hui');
    egal(await suiv({ n: 1, due: '2026-12-29' }, true, '2026-12-26'), { n: 1, due: '2026-12-29' }, 'sue en avance : date inchangée');
    egal(await suiv({ n: 1, due: '2026-12-29' }, false, '2026-12-26'), { n: 0, due: '2026-12-27' }, 'ratée en avance → demain');
    egal(await suiv({ n: 0, due: '2028-02-28' }, false, '2028-02-28'), { n: 0, due: '2028-02-29' }, 'année bissextile');
    egal(await suiv({ n: 0, due: '2027-03-27' }, true, '2027-03-27'), { n: 1, due: '2027-03-30' }, 'changement d\'heure');
    egal(await suiv({ n: 'x', due: 'abc' }, true, '2026-12-26'), { n: 1, due: '2026-12-29' }, 'données abîmées');
    egal(await o.ev('[rsArrivee({ due: "2026-12-26" }, "2026-12-26"), rsArrivee({ due: "2026-12-27" }, "2026-12-26"), rsArrivee({ due: "2031-01-01" }, "2026-12-26"), rsArrivee({}, "2026-12-26")]'),
      [true, false, true, false], 'à revoir : aujourd\'hui, demain, téléphone mal réglé, jamais vue');
  });

  await test('Révision espacée : ancien paquet intact, réponses datées, séance du jour', async () => {
    await videRev();
    const C = n => Array.from({ length: n }, (_, i) => ({ q: 'q' + i, a: 'r' + i }));
    await o.ev('localStorage.setItem("sk_decks", ' + JSON.stringify(JSON.stringify([
      { id: 11, name: 'Ancien', cards: C(3), date: '3 oct.', count: 3 }, { id: 12, name: 'Autre', cards: C(2), date: '3 oct.', count: 2 }])) + ')');
    await allerRev();
    egal(await o.ev('[document.getElementById("rs-jour").innerHTML, rsDues().length]'), ['', 0], 'ancien paquet jamais revu : rien d\'imposé');
    const rep = ok => o.ev('revFlip(); document.querySelectorAll("#rev-act-row button")[' + (ok ? 0 : 1) + '].click()');
    await o.ev('document.querySelector(".rev-deck-card").click()');
    egal(await o.ev('[].map.call(document.querySelectorAll("#rev-act-row small"), function(e) { return e.textContent; })'), ['dans 3 jours', 'demain'], 'dates sous les boutons');
    await rep(true); await rep(false);
    const etat = () => o.ev('loadDecks()[0].cards.map(function(c) { return c.due ? [c.n, vcDiff(c.due)] : null; })');
    egal(await etat(), [[1, 3], [0, 1], null], 'après deux réponses');
    await o.ev('showRevStep(1)');
    egal(await o.ev('rsDues().map(function(c) { return c.q; })'), ['q2'], 'paquet quitté en route : la carte pas vue reste à faire');
    /* deux jours plus tard */
    await o.ev('var l = loadDecks(); l[0].cards[0].due = rsPlus(rsAuj(), -1); l[0].cards[1].due = rsAuj(); saveDecks(l); goSec("s-home"); goSec("s-revisions")');
    vrai(/3 cartes/.test(await o.ev('document.getElementById("rs-jour").textContent')), 'encadré du jour');
    vrai(/3 à revoir/.test(await o.ev('document.querySelector(".rev-deck-card").textContent')), 'nombre sur le paquet');
    egal(await o.ev('updateHomeStats(); document.getElementById("gen-flash-sub").textContent'), '3 cartes à revoir aujourd\'hui', 'accueil');
    await o.capture('revision-du-jour');
    await o.ev('document.querySelector(".rs-jour-btn").click()');
    egal(await o.ev('revSession.map(function(c) { return c.q; })'), ['q0', 'q1', 'q2'], 'la plus en retard d\'abord');
    await o.ev('revFlip()'); await o.capture('revision-carte');
    await rep(true); await rep(true); await rep(true);
    egal(await etat(), [[2, 7], [1, 3], [1, 3]], 'après la séance');
    await o.capture('revision-fin');
    await o.ev('[].find.call(document.querySelectorAll("#rev-s4 button"), function(b) { return b.textContent === "Recommencer"; }).click()');
    await rep(true); await rep(true); await rep(true);
    egal(await etat(), [[2, 7], [1, 3], [1, 3]], 'refaire le même jour ne repousse pas les dates');
    await o.ev('showRevStep(1)');
    vrai(/Rien à revoir/.test(await o.ev('document.getElementById("rs-jour").textContent')), 'rien à revoir');
    egal(await o.ev('JSON.stringify(loadDecks()[1])'), JSON.stringify({ id: 12, name: 'Autre', cards: C(2), date: '3 oct.', count: 2 }), 'l\'autre paquet n\'a pas bougé');
    o.sansErreur();
  });

  await test('Révision espacée : paquet généré daté, 20 cartes par séance, paquet supprimé pendant la séance', async () => {
    await allerRev(); await videRev();
    o.ia.push(iaTexte(CARTES(2)));
    await o.ev('revPickType("flashcards"); document.getElementById("rev-topic").value = "Thalès"; revStart()');
    await o.ev('revAnswer(true)');
    egal(await o.ev('vcDiff(loadDecks()[0].cards[0].due)'), 3, 'paquet tout juste généré');
    await o.ev('localStorage.setItem("sk_decks", "[]"); revAnswer(true)');
    egal(await paquets(), [], 'un paquet supprimé ne revient pas');
    await o.ev('var c = []; for (var i = 0; i < 25; i++) c.push({ q: "q" + i, a: "a", n: 0, due: rsAuj() }); saveRevDeck("Gros", c); rsLancer()');
    egal(await o.ev('revSession.length'), 20);
    await o.ev('for (var i = 0; i < 20; i++) revAnswer(true)');
    await o.ev('[].find.call(document.querySelectorAll("#rev-s4 button"), function(b) { return /encore 5 cartes/.test(b.textContent); }).click()');
    egal(await o.ev('revSession.length'), 5, 'suite');
    await o.ev('showRevStep(1)'); await videRev();
    o.sansErreur();
  });

  await test('Suppressions : devoir, paquet, historique → « Annuler » remet tout', async () => {
    await o.ev('window._dv0 = JSON.stringify(devoirs); devoirs = [{ id: 1, mat: "A", desc: "a", due: "", date: "?", done: false }, { id: 2, mat: "B", desc: "b", due: "", date: "?", done: false }]; saveDv(); delDv(1)');
    egal(await o.ev('devoirs.map(function(d) { return d.id; })'), [2]);
    await toucherAnnuler();
    egal(await o.ev('JSON.parse(localStorage.getItem("sk_dv")).map(function(d) { return d.id; })'), [1, 2], 'devoir');
    await o.ev('devoirs = JSON.parse(_dv0); saveDv(); renderDevoirs()');
    await videRev();
    await o.ev('saveRevDeck("Un", [{ q: "a", a: "b" }]); deleteRevDeck(loadDecks()[0].id)');
    egal(await paquets(), []);
    await toucherAnnuler();
    egal(await paquets(), ['Un'], 'paquet');
    await o.ev('addToHist("fiche", "F1", "Fiche", "x"); 1'); await pause(5);
    await o.ev('addToHist("fiche", "F2", "Fiche", "y"); clearHist()');
    egal(await o.ev('loadHist().length'), 0);
    await o.capture('annuler');
    await toucherAnnuler();
    egal(await o.ev('loadHist().map(function(h) { return h.topic; })'), ['F2', 'F1'], 'historique');
    o.sansErreur();
  });

  await test('Contrôle : « Refaire le planning » demande avant de décocher les tâches', async () => {
    o.dialogues = []; o.ia.push(iaTexte('JOUR 1 | A\n- tâche'), iaTexte('JOUR 1 | A\n- tâche'));
    await o.ev('window._ct0 = localStorage.getItem("sk_ctrl"); vcSave([{ id: "ct", mat: "Maths", date: vcYmd(vcAddDays(new Date(), 3)), sujets: [], plan: "x", done: {} }]); vcRefairePlan("ct"); 1');
    await o.attendre('!_vcGen.ct', 4000);
    egal(o.dialogues.length, 0, 'rien de coché');
    await o.ev('var c = vcGet("ct"); c.done = { "0-0": true }; vcPut(c); vcRefairePlan("ct"); 1');
    await o.attendre('!_vcGen.ct', 4000);
    egal(o.dialogues.length, 1, 'question posée');
    await o.ev('_ct0 === null ? localStorage.removeItem("sk_ctrl") : localStorage.setItem("sk_ctrl", _ct0); renderDevoirs()');
    o.sansErreur();
  });

  await test('Scan : fiche et flashcards enregistrées, même si la fenêtre est fermée avant la fin', async () => {
    await videRev();
    await o.ev('openScanCours(); scanImageData = { full: "data:image/jpeg;base64,AAAA" }; 1');
    o.ia.push(iaTexte('TITRE: Les séismes\n' + CARTES(3)), iaTexte(FICHE));
    await o.ev('scanGenerate("flash")');
    egal(await paquets(), ['Les séismes']);
    vrai(await o.ev('/Enregistré/.test(document.getElementById("scan-result").textContent)'), 'pas de confirmation');
    await o.capture('scan-flashcards');
    await o.ev('var p = scanGenerate("fiche"); closeScanCours(); p');
    egal(await o.ev('loadHist().map(function(h) { return h.type + ":" + h.topic; })'), ['fiche:Volcans', 'flashcards:Les séismes']);
    egal(await o.ev('document.getElementById("scan-result").innerHTML'), '', 'affiché dans une fenêtre fermée');
    o.sansErreur();
  });

  await test('Quiz vocal : micro refusé → réponse écrite, un point par question, Passer, Rejouer', async () => {
    await o.ev('window._SR = window.webkitSpeechRecognition; window.SpeechRecognition = undefined; window.webkitSpeechRecognition = function() { var s = this; s.stop = function() {}; s.start = function() { setTimeout(function() { s.onerror({ error: "not-allowed" }); s.onend(); }, 0); }; }; openVocalQuiz(); document.getElementById("vq-topic").value = "Les volcans"; 1');
    o.ia.push(iaTexte(CARTES(3)));
    await o.ev('startVQ()');
    await o.ev('toggleVocalAnswer()'); await pause(50);
    vrai(await o.ev('/micro est bloqué.*écris/.test(document.getElementById("vq-transcript").textContent)'), 'pas d\'explication');
    await o.capture('quiz-vocal-micro');
    o.ia.push(iaTexte('CORRECT. Oui.')); o.appelsIA = [];
    await o.ev('document.getElementById("vq-ecrire").value = "r1"; vqSendAnswer(); vqSendAnswer(); toggleVocalAnswer(); 1');
    await o.attendre('document.getElementById("vq-next-btn").style.display === "block"', 4000);
    await o.ev('vqSendAnswer()');
    egal([o.appelsIA.length, await o.ev('vqOk')], [1, 1], 'corrections, points');
    await o.ev('vqNext(); vqPasser(); vqNext()');
    o.ia.push(iaErreur(500, 'panne'));
    await o.ev('document.getElementById("vq-ecrire").value = "r3"; vqSendAnswer(); 1');
    await o.attendre('document.getElementById("vq-next-btn").style.display === "block"', 4000);
    await o.ev('vqNext()');
    vrai(await o.ev('/50%[^]*1 \\/ 2 correctes \\(1 non corrigée\\)/.test(document.getElementById("vq-content").textContent)'), 'score : ' + await o.ev('document.getElementById("vq-content").textContent'));
    o.ia.push(iaTexte(CARTES(2)));
    await o.ev('Array.from(document.querySelectorAll("#vq-content button")).filter(function(b) { return b.textContent === "Rejouer"; })[0].click(); 1');
    await o.attendre('!!document.getElementById("vq-ecrire") && vqCards.length === 2 && vqIdx === 0', 4000, 'Rejouer ne relance pas');
    await o.ev('closeVocalQuiz(); window.webkitSpeechRecognition = _SR; 1');
    o.sansErreur();
  });

  /* ── Calculatrice, convertisseur, moyenne, Pomodoro, annales (audit déc. 2026, lot 4) ── */
  /* touche les vrais boutons de la calculatrice, d'apres leur texte ; renvoie [calcul affiche, resultat] */
  const calc = (touches, vider = true) => o.ev('(function() { openTool("calc"); ' + (vider ? 'calcClear(); ' : '') +
    JSON.stringify(touches.split(' ')) + '.forEach(function(t) { var b = Array.from(document.querySelectorAll("#calc-panel button")).filter(function(b) { return b.textContent.trim() === t; })[0];' +
    'if (!b) throw new Error("touche absente : " + t); b.click(); });' +
    'return [document.getElementById("calc-expr").textContent, document.getElementById("calc-result").textContent]; })()');
  const resultat = async (touches, attendu) => egal((await calc(touches))[1], attendu, touches);

  await test('Calculatrice : sinus, cosinus et tangente en degrés, bouton DEG/RAD', async () => {
    await resultat('sin 3 0 ) =', '0.5');
    await resultat('cos 6 0 ) =', '0.5');
    await resultat('tan 4 5 ) =', '1');
    await resultat('sin 1 8 0 ) =', '0');
    await resultat('tan 9 0 ) =', 'Impossible');
    await resultat('sin 3 0 ) = DEG', '-0.9880316241');
    await o.capture('calculatrice-rad');
    egal((await calc('RAD', false))[1], '0.5', 'retour en degrés');
    o.sansErreur();
  });

  await test('Calculatrice : un chiffre après = commence un nouveau calcul, un signe continue', async () => {
    await resultat('5 + 5 = 3', '3');
    await resultat('5 + 5 = 3 + 1 =', '4');
    await resultat('5 + 5 = + 3 =', '13');
    await resultat('1 ÷ 3 = × 3 =', '1');
    await resultat('2 − 5 = x² =', '9');
    o.sansErreur();
  });

  await test('Calculatrice : écritures normales acceptées, jamais de code à l\'écran', async () => {
    await resultat('5 0 % =', '0.5');
    await resultat('√ 9 =', '3');
    await resultat('√ ( 9 + 1 6 ) =', '5');
    await resultat('2 π =', '6.2831853072');
    await resultat('2 ( 3 ) =', '6');
    await resultat('( 2 ) ( 3 ) =', '6');
    await resultat('− 3 x² =', '-9');
    await resultat('( − 3 ) x² =', '9');
    await resultat('0 8 + 1 =', '9');
    await resultat('2 xⁿ 1 0 =', '1024');
    await resultat('2 xⁿ − 1 =', '0.5');
    await resultat('2 xⁿ 3 xⁿ 2 =', '512');
    await resultat('log 1 0 0 =', '2');
    await resultat('5 × − 2 =', '-10');
    await resultat('8 − 3 − 2 =', '3');
    await resultat('0 . 1 + 0 . 2 =', '0.3');
    await resultat('5 ÷ 0 =', 'Division par 0');
    await resultat('√ − 4 =', 'Impossible');
    await resultat('5 + =', 'Erreur');
    await resultat('1 . 2 . 3 =', 'Erreur');
    egal(await calc('√ 9 + 2 xⁿ 3 × π'), ['√9+2^3×π', '28.1327412287'], 'affichage');
    egal(await calc('2 × sin ⌫'), ['2×', '2'], '⌫ efface « sin( » en entier');
    egal(await calc('1 2 ⌫'), ['1', '1'], '⌫ met le résultat à jour');
    await calc('√ ( 9 + 1 6 ) × 2 x² + sin 3 0 )');
    await o.capture('calculatrice');
    await o.ev('closeTool("calc")');
    o.sansErreur();
  });

  await test('Convertisseur : 36 km/h = 10 m/s, et l\'inverse', async () => {
    const conv = (v, de, vers) => o.ev('openTool("conv"); setConvCat("vitesse"); document.getElementById("conv-val").value = "' + v + '"; document.getElementById("conv-from").value = "' + de + '"; document.getElementById("conv-to").value = "' + vers + '"; doConvert(); document.getElementById("conv-result").textContent');
    egal(await conv(36, 'km/h', 'm/s'), '10 m/s');
    egal(await conv(10, 'm/s', 'km/h'), '36 km/h');
    await pause(80); await o.ev('closeTool("conv")');
    o.sansErreur();
  });

  /* lignes = [[note, coef], …] tapees dans la fenetre Moyenne → [moyenne, message, champs signales] */
  const moyenne = lignes => o.ev('(function() { openTool("moy"); document.getElementById("nl").innerHTML = "";' + JSON.stringify(lignes) + '.forEach(function(l) { addNR(); var r = document.getElementById("nl").lastElementChild;' +
    '[".ni-i", ".ci-i"].forEach(function(c, i) { var e = r.querySelector(c); e.value = l[i]; e.dispatchEvent(new Event("input", { bubbles: true })); }); }); calcMoy();' +
    'return [document.getElementById("mbig").textContent, document.getElementById("mmsg").textContent, document.querySelectorAll("#nl input.err").length]; })()');
  await test('Moyenne : coefficient 0 ignoré, valeurs impossibles signalées', async () => {
    egal((await moyenne([['10', '1'], ['16', '2']]))[0], '14.00/20', 'calcul normal');
    egal((await moyenne([['10', '1'], ['20', '0']]))[0], '10.00/20', 'coef 0');
    egal((await moyenne([['10', '1'], ['20', '']]))[0], '15.00/20', 'coef vide = 1');
    egal((await moyenne([['', '1'], ['12', '1']]))[0], '12.00/20', 'ligne vide');
    for (const [l, quoi] of [[['25', '1'], 'note'], [['-1', '1'], 'note'], [['12', '-2'], 'coefficient']]) {
      const r = await moyenne([['10', '1'], l]);
      egal([r[0], r[2]], ['—', 1], l.join(' coef '));
      vrai(new RegExp(quoi).test(r[1]), 'message : ' + r[1]);
    }
    await o.capture('moyenne-erreur');
    egal((await moyenne([['12', '0']]))[0], '—', 'que des coefs 0');
    o.sansErreur();
  });

  await test('Moyenne et Pomodoro : retrouvés après un rechargement', async () => {
    const recharger = async () => { await o.aller(); await o.attendre('_appDemarre === true', 8000); };
    await moyenne([['11', '1'], ['15', '3']]);
    await o.ev('openTool("pomo"); resetPomo(); togglePomo(); poFin -= 300000; poTick(); togglePomo(); togglePomo(); 1');
    await recharger();
    egal(await o.ev('openTool("moy"); Array.from(document.querySelectorAll("#nl input")).map(function(i) { return i.value; })'), ['11', '1', '15', '3'], 'notes');
    egal(await o.ev('document.getElementById("mbig").textContent'), '14.00/20', 'moyenne');
    await o.ev('document.querySelector("#nl .ndel").click(); closeTool("moy"); openTool("pomo")');
    vrai(await o.ev('poR && poS > 1190 && poS <= 1200 && /^(20:00|19:5\\d)$/.test(document.getElementById("pdig").textContent)'), 'minuteur en marche : ' + await o.ev('document.getElementById("pdig").textContent'));
    egal(await o.ev('document.getElementById("ppbtn").classList.contains("joue")'), true, 'bouton');
    await o.capture('pomodoro-retrouve');
    /* en pause */
    await o.ev('togglePomo()'); const s = await o.ev('poS');
    await recharger();
    egal(await o.ev('[poR, poS, document.querySelectorAll("#nl input").length]'), [false, s, 0], 'en pause');
    egal(await o.ev('openTool("moy"); document.querySelectorAll("#nl input").length'), 2, 'note supprimée');
    /* fini pendant que l'app etait fermee : compte une fois, pas deux */
    await o.ev('togglePomo(); var p = JSON.parse(localStorage.getItem("sk_pomo")); p.fin = Date.now() - 1000; localStorage.setItem("sk_pomo", JSON.stringify(p)); 1');
    const c = await o.ev('poC');
    await recharger();
    egal(await o.ev('[poW, poR, poC, document.getElementById("pph").textContent]'), [false, false, c + 1, 'PAUSE'], 'fini app fermée');
    await recharger();
    egal(await o.ev('[poW, poC, document.getElementById("pc").textContent]'), [false, c + 1, String(c + 1)], 'compté une seule fois');
    /* fini un autre jour : le minuteur repart, rien n'est compte aujourd'hui */
    await o.ev('var h = vcYmd(new Date()); localStorage.removeItem("sk_day_" + h); localStorage.setItem("sk_pomo", JSON.stringify({ w: true, s: 1500, fin: Date.now() - 2 * 86400000, c: 4, f: 6000, k: 4, j: "2020-01-01" })); 1');
    await recharger();
    egal(await o.ev('[poC, poR, poW, poS, localStorage.getItem("sk_day_" + vcYmd(new Date()))]'), [0, false, true, 1500, null], 'autre jour');
    await o.ev('localStorage.removeItem("sk_moy"); 1');
    o.sansErreur();
  });

  await test('Pomodoro : la piste audio sonne à l\'heure même si la page est gelée (téléphone verrouillé)', async () => {
    /* piste de chaque phase : silence complet, puis la fanfare pile a la fin, de bout en bout */
    egal(await o.ev(`(async () => { var ac = new OfflineAudioContext(1, 44100, 44100), out = [];
      for (var t of [1500, 300]) {
        var son = await poSonCharge(), seul = (await ac.decodeAudioData(son.slice(0))).duration;
        var b = await ac.decodeAudioData(await poPiste(t, son).arrayBuffer()), d = b.getChannelData(0);
        var i = 0, max = 0; while (i < d.length && Math.abs(d[i]) < 0.02) i++; for (var k = i; k < d.length; k++) max = Math.max(max, Math.abs(d[k]));
        out.push(Math.abs(i / b.sampleRate - t) < 0.4, max > 0.5, Math.abs(b.duration - t - seul) < 0.2, seul > 4 && seul < 8);
      }
      return out; })()`), [true, true, true, true, true, true, true, true], 'silence puis sonnerie');
    await o.ev('openTool("pomo"); resetPomo(); window._al = 0; pomoAlert = function() { _al++; }; togglePomo(); 1');
    await o.attendre('poSon && !poSon.a.paused && poSon.a.currentTime > 0', 5000, 'la piste ne se lance pas');
    egal(await o.ev('[Math.round(poSon.reste), navigator.mediaSession.metadata.title]'), [1500, 'Pomodoro : focus']);
    await o.capture('pomodoro-verrouille');
    egal(await o.ev('togglePomo(); [poSon, poR]'), [null, false], 'pause : plus de son');
    /* page gelee : aucun minuteur JavaScript, la piste va seule au bout */
    await o.ev('poS = 2; togglePomo(); clearInterval(poI); 1');
    await o.attendre('poSon && poSon.a.ended', 14000, 'la piste ne va pas au bout sans JavaScript');
    egal(await o.ev('var c = poC; poTick(); [poC - c, _al, poW]'), [1, 0, false], 'au déverrouillage : compté, sans sonner deux fois');
    egal(await o.ev('resetPomo(); togglePomo(); poSkip(); [poSon, _al]'), [null, 0], '« Passer » : pas de sonnerie');
    egal(await o.ev('togglePomo(); var n = [navigator.mediaSession.metadata.title, !!poSon]; togglePomo(); n'), ['Pomodoro : pause', true], 'la pause a aussi sa piste');
    /* piste refusee par Chrome : l'app sonne elle-meme */
    egal(await o.ev('resetPomo(); togglePomo(); poSonStop(); poFin = Date.now(); poTick(); _al'), 1, 'sonnerie de secours');
    /* plus de reglage : un ancien choix « coupe » est ignore, l'alarme est toujours active */
    await o.ev('resetPomo(); localStorage.setItem("sk_pomo", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("sk_pomo")), { v: false })))');
    await o.aller(); await o.attendre('_appDemarre === true', 8000);
    await o.ev('openTool("pomo"); togglePomo(); 1'); await o.attendre('!!poSon', 5000, 'alarme toujours active');
    await o.ev('resetPomo(); 1');
  });

  await test('Pomodoro : « Passer » ne compte rien, une vraie fin compte', async () => {
    const jour = 'localStorage.getItem("sk_day_" + vcYmd(new Date()))';
    await o.ev('openTool("pomo"); resetPomo(); poC = 0; poSk = 0; localStorage.removeItem("sk_day_" + vcYmd(new Date())); togglePomo(); poSkip()');
    egal(await o.ev('[poC, poSk, document.getElementById("pc").textContent, ' + jour + ', poW, document.getElementById("pdig").textContent]'), [0, 0, '0', null, false, '05:00'], 'passé');
    await o.ev('poSkip(); togglePomo(); poFin = Date.now(); poTick()');
    egal(await o.ev('[poC, poSk, document.getElementById("pc").textContent, ' + jour + ', poW]'), [1, 1, '1', '1', false], 'terminé');
    await o.ev('resetPomo(); closeTool("pomo")');
    o.sansErreur();
  });

  const ouvrirExo = async () => {
    await o.ev('annOpen()');
    await o.attendre('typeof ANNALES !== "undefined" && document.querySelectorAll("#ann-view .ann-choice").length === 2', 5000);
    await o.ev('window._am = Object.keys(ANNALES)[0]; window._at = ANNALES[_am].themes[0].id; annGoMatieres("gen"); annGoChapitres("gen", _am); annPickAndShow(_am, _at)');
  };
  await test('Annales : changer d\'exercice pendant une réponse du coach, un seul envoi à la fois', async () => {
    await o.ev('localStorage.removeItem("sk_ann_seen"); 1');
    await ouvrirExo();
    const lente = t => async () => { await pause(400); return iaFlux(t); };
    o.appelsIA = []; o.ia.push(lente('ANCIENNE réponse'));
    await o.ev('annQuick("Un indice"); document.getElementById("ann-chat-input").value = "suite"; annSend(); annQuick("Encore"); 1');
    await pause(100);
    egal(o.appelsIA.length, 1, 'envois en même temps');
    egal(await o.ev('document.getElementById("ann-chat-input").value'), 'suite', 'texte gardé');
    await o.ev('annPickAndRender(_am, _at); 1');
    o.ia.push(lente('NOUVELLE réponse'));
    await o.ev('annQuick("Par où commencer ?"); 1');
    await o.attendre('/NOUVELLE/.test(document.getElementById("ann-chat-msgs").textContent)', 4000, 'pas de réponse au nouvel exercice');
    await pause(150);
    egal(await o.ev('[/ANCIENNE/.test(document.getElementById("ann-chat-msgs").textContent), annChatMsgs.length, document.getElementById("ann-send").disabled]'), [false, 2, false], 'conversation');
    /* historique envoye limite */
    await o.ev('for (var i = 0; i < 30; i++) annChatMsgs.push({ role: i % 2 ? "assistant" : "user", content: "x".repeat(2000) }); 1');
    o.appelsIA = []; o.ia.push(iaFlux('ok'));
    await o.ev('annQuick("Dernière question"); 1');
    await o.attendre('/ok$/.test(document.getElementById("ann-chat-msgs").textContent.trim())', 4000);
    const m = o.appelsIA[0].payload.messages.slice(1);
    vrai(m.reduce((t, x) => t + x.content.length, 0) < 8000, 'historique trop gros : ' + m.length + ' messages');
    egal(m[m.length - 1].content, 'Dernière question');
    o.sansErreur();
  });

  await test('Annales : un exercice généré ne s\'impose pas après « Retour »', async () => {
    await ouvrirExo();
    await o.ev('var t = {}; t[annThemeKey(_am, _at)] = annGetTheme(_am, _at).exos.map(function(e) { return e.id; }); annSeenSave(t)');
    const lente = r => async () => { await pause(300); return r; };
    for (const r of [iaTexte('TITRE: Exo tardif\nénoncé\n===CORRECTION===\nc'), iaErreur(400, 'panne')]) {
      o.ia.push(lente(r));
      await o.ev('annPickAndRender(_am, _at); 1'); await pause(100);
      await o.ev('annBack()');
      const ecran = await o.ev('document.getElementById("ann-view").innerHTML');
      await pause(500);
      vrai(await o.ev('document.getElementById("ann-view").innerHTML') === ecran, 'écran remplacé');
      await o.ev('annStack.push(["annChapitres", "gen", _am]); 1');
    }
    /* reste sur la page : l'exercice s'affiche */
    o.ia.push(iaTexte('TITRE: Exo généré\nénoncé\n===CORRECTION===\nc'));
    await o.ev('annPickAndRender(_am, _at); 1');
    await o.attendre('/Exo généré/.test(document.getElementById("ann-view").textContent)', 3000);
    await o.ev('localStorage.removeItem("sk_ann_seen"); goSec("s-home")');
    o.sansErreur();
  });

  await test('Quiz vocal : micro muet, bloqué ou interrompu → toujours un message, réponse écrite possible', async () => {
    /* fausse dictee pilotee par window._srJoue ; les longs delais (5 s, 12 s) sont raccourcis 50 fois */
    await o.ev('window._SR = window.webkitSpeechRecognition; window._st = window.setTimeout; window.SpeechRecognition = undefined;' +
      'window.setTimeout = function(f, d) { return _st(f, d >= 5000 ? d / 50 : d); };' +
      'window._srN = 0; window.webkitSpeechRecognition = function() { this.stop = this.abort = function() {}; this.start = function() { var s = this; _srN++; _st(function() { _srJoue(s); }, 0); }; }; openVocalQuiz(); document.getElementById("vq-topic").value = "Les volcans"; 1');
    o.ia.push(iaTexte(CARTES(3)));
    await o.ev('startVQ()');
    const joue = async (srJoue, ms) => { await o.ev('_srN = 0; _srJoue = ' + srJoue + '; toggleVocalAnswer(); 1'); await pause(ms); return o.ev('document.getElementById("vq-transcript").textContent'); };
    const muet = 's.onstart(); s.onerror({ error: "no-speech" }); s.onend();';
    try {
      let t = await joue('function() {}', 20);
      vrai(/démarre/.test(t), 'rien au premier appui : ' + t);
      await pause(200); t = await o.ev('document.getElementById("vq-transcript").textContent');
      vrai(/ne démarre pas.*Chrome.*écris/.test(t), 'micro qui ne démarre pas : ' + t);
      await o.capture('quiz-vocal-micro-muet');
      t = await joue('function(s) { s.onerror({ error: "aborted" }); s.onend(); }', 50);
      vrai(/autre app.*écris/.test(t), 'interrompu : ' + t);
      t = await joue('function(s) { s.onend(); }', 50);
      vrai(/ne marche pas.*écris/.test(t), 'arrêté sans erreur : ' + t);
      t = await joue('function(s) { ' + muet + ' }', 500);
      vrai(/entends rien.*écris/.test(t), 'silence : ' + t);
      egal(await o.ev('_srN'), 2, 'écoutes relancées');
      t = await joue('function(s) { s.onstart(); }', 400);
      vrai(/entends rien/.test(t), 'écoute sans aucune nouvelle : ' + t);
      /* demande d'acces acceptee tard, puis une phrase, puis le silence : la reponse est gardee */
      t = await joue('function(s) { if (_srN > 1) { ' + muet + ' return; } _st(function() { s.onstart(); s.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "le magma" }], { isFinal: true })] }); s.onend(); }, 200); }', 900);
      vrai(/Vérifie ta réponse/.test(t), 'après une phrase : ' + t);
      egal(await o.ev('document.getElementById("vq-ecrire").value + "|" + document.getElementById("vq-mic-btn").classList.contains("listening")'), 'le magma|false');
      await o.ev('vqPasser()');
      egal(await o.ev('getComputedStyle(document.getElementById("vq-next-btn")).display !== "none"'), true, 'Passer');
    } finally { await o.ev('window.setTimeout = _st; closeVocalQuiz(); window.webkitSpeechRecognition = _SR; 1'); }
    o.sansErreur();
  });

  /* ── Compte, devoirs et affichage (audit déc. 2026, lot 5) ── */
  await test('Profil : prénom vide refusé, l\'ancien est gardé', async () => {
    const avant = await o.ev('localStorage.getItem("sk_prof")');
    await o.ev('document.getElementById("profil-prenom").value = "  "; saveProfile()');
    egal(await o.ev('[localStorage.getItem("sk_prof"), document.getElementById("profil-prenom").classList.contains("err"), !!userProfile.prenom]'), [avant, true, true]);
    await o.ev('renderProfileUI(); document.getElementById("profil-prenom").classList.remove("err")');
    o.sansErreur();
  });

  await test('Modifier un devoir : matière hors liste, texte long, date ; « fait » et numéro gardés', async () => {
    const long = 'x'.repeat(600);
    await o.ev('window._dv0 = JSON.stringify(devoirs); devoirs = [{ id: 1, mat: "Latin", desc: "' + long + '", due: "", date: "lundi", done: true }, { id: 2, mat: "Maths", desc: "b", due: "", date: "?", done: false }]; saveDv(); openMo(1)');
    egal(await o.ev('[document.getElementById("mo-mat").value, document.getElementById("mo-desc").value.length, document.getElementById("mo-ok").textContent]'), ['Latin', 600, 'Enregistrer']);
    await o.ev('moSave()');
    egal(await o.ev('devoirs[0]'), { id: 1, mat: 'Latin', desc: long, due: '', date: 'lundi', done: true }, 'sans changement');
    const y = await o.ev('vcYmd(vcAddDays(new Date(), 3))');
    await o.ev('openMo(1); document.getElementById("mo-mat").value = "SVT"; document.getElementById("mo-desc").value = "corrigé"; moSetDue("' + y + '"); moSave()');
    egal(await o.ev('var d = JSON.parse(localStorage.getItem("sk_dv")); [d.length, d[0].id, d[0].mat, d[0].desc, d[0].due, d[0].done]'), [2, 1, 'SVT', 'corrigé', y, true]);
    await o.ev('goSec("s-devoirs", document.querySelector(\'.nav-btn[onclick*="s-devoirs"]\')); document.getElementById("dvc_2").click()');
    await o.capture('devoir-ouvert');
    await o.ev('document.querySelector("#dvc_2 .dv-modif").click()'); await pause(50);
    egal(await o.ev('document.getElementById("mo").classList.contains("open") && document.getElementById("mo-desc").value'), 'b', 'bouton Modifier');
    await o.capture('devoir-modifier');
    await o.ev('closeMo(); devoirs = devoirs.filter(function(d) { return d.id !== 2; }); openMo(); 1');
    egal(await o.ev('[document.getElementById("mo-ok").textContent, document.getElementById("mo-desc").value]'), ['Ajouter', ''], 'nouveau devoir');
    await o.ev('closeMo(); devoirs = JSON.parse(_dv0); saveDv(); renderDevoirs()');
    o.sansErreur();
  });

  await test('Modifier un contrôle : planning refait si la date change, gardé sinon ; retour au détail', async () => {
    await o.ev('window._ct0 = localStorage.getItem("sk_ctrl"); vcSave([{ id: "cm", mat: "Maths", date: vcYmd(vcAddDays(new Date(), 5)), heure: "08:00", sujets: ["Thalès"], rappel: false, plan: [{ titre: "T", date: vcYmd(new Date()), taches: ["a"] }], done: { "0-0": 1 } }]); openVeilleControle("cm"); vcShowForm("cm")');
    await o.capture('controle-modifier');
    egal(await o.ev('history.length && navFermerHaut() && document.getElementById("vc-ttl").textContent'), 'Contrôle', 'retour');
    o.dialogues = []; o.appelsIA = [];
    await o.ev('vcShowForm("cm"); vcDraft.heure = "09:00"; vcCreate()');
    egal([o.dialogues.length, o.appelsIA.length, await o.ev('var c = vcGet("cm"); [vcLoad().length, c.heure, c.done["0-0"]]')], [0, 0, [1, '09:00', 1]], 'heure seule');
    o.ia.push(iaTexte('JOUR 1 | Neuf\n- tâche'));
    await o.ev('vcShowForm("cm"); vcSetDate(vcYmd(vcAddDays(new Date(), 2))); vcCreate()');
    await o.attendre('!_vcGen.cm && vcGet("cm").plan[0].titre === "Neuf"', 4000, 'planning pas refait');
    egal([o.dialogues.length, await o.ev('[vcLoad().length, vcDiff(vcGet("cm").date), Object.keys(vcGet("cm").done).length]')], [1, [1, 2, 0]]);
    await o.ev('closeVeilleControle(); _ct0 === null ? localStorage.removeItem("sk_ctrl") : localStorage.setItem("sk_ctrl", _ct0); renderDevoirs()');
    o.sansErreur();
  });

  /* ── Barre de saisie et clavier du téléphone ── */
  const barre = () => o.ev('(function() { var r = function(s) { return document.querySelector(s).getBoundingClientRect(); }, b = r("#chat-bar"), m = r("#chat-msgs"), msgs = document.getElementById("chat-msgs");' +
    ' return { bas: Math.round(b.bottom), haut: Math.round(b.top - m.bottom), nav: getComputedStyle(document.getElementById("nav")).display, entete: Math.round(r("#hdr").top), msgH: Math.round(m.height), enBas: msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 3 }; })()');
  const ecran = h => o.s('Emulation.setDeviceMetricsOverride', { width: 390, height: h, deviceScaleFactor: 2, mobile: true });
  const CHAT = 'goSec("s-chat", document.querySelector(\'.nav-btn[onclick*="s-chat"]\'))';
  const remplir = 'for (var i = 0; i < 25; i++) addMsg("Message " + i, i % 2 ? "ai" : "user").classList.add("t-clav"); 1';
  const vider = 'document.querySelectorAll(".t-clav").forEach(function(e) { e.remove(); }); var c = document.getElementById("chat-input"); c.value = ""; autoResize(c); c.blur()';

  await test('Clavier ouvert (la page rétrécit) : menu du bas caché, barre posée sur le clavier, dernier message visible', async () => {
    await o.ev(CHAT + '; ' + remplir); await pause(80);
    egal(await barre(), { bas: 780, haut: 0, nav: 'flex', entete: 0, msgH: (await barre()).msgH, enBas: true }, 'sans clavier');
    await o.ev('document.getElementById("chat-input").focus()'); await ecran(500); await pause(200);
    let b = await barre();
    egal([b.bas, b.haut, b.nav, b.entete, b.enBas], [500, 0, 'none', 0, true], 'clavier ouvert');
    await o.capture('chat-clavier', true);
    /* texte long : la barre grandit vers le haut, jusqu'à 5 lignes */
    await o.ev('var c = document.getElementById("chat-input"); c.value = "ligne\\n".repeat(12); autoResize(c)'); await pause(80);
    b = await barre();
    egal([b.bas, b.haut, b.enBas, await o.ev('document.getElementById("chat-input").offsetHeight')], [500, 0, true, 128], 'texte long');
    await o.capture('chat-clavier-long', true);
    /* clavier fermé avec le bouton retour : le champ garde le focus */
    await ecran(844); await pause(200);
    b = await barre();
    egal([b.bas, b.nav], [780, 'flex'], 'clavier fermé');
    await o.ev(vider);
    egal(await o.ev('document.getElementById("chat-input").offsetHeight'), 40, 'barre vide');
    o.sansErreur();
  });

  await test('Clavier qui recouvre la page (iPhone, anciens Chrome) : même résultat, zoom ignoré', async () => {
    await o.ev('window._vvd = Object.getOwnPropertyDescriptor(window, "visualViewport"); window._vv = { width: 390, height: 844, offsetTop: 0, offsetLeft: 0, scale: 1 }; Object.defineProperty(window, "visualViewport", { configurable: true, get: function() { return _vv; } }); clavierMaj(); ' + CHAT + '; ' + remplir);
    try {
      await o.ev('document.getElementById("chat-input").focus(); _vv.height = 500; _vv.offsetTop = 60; clavierMaj()'); await pause(80);
      let b = await barre();
      egal([b.bas, b.haut, b.nav, b.entete, b.enBas], [560, 0, 'none', 60, true], 'clavier ouvert, page décalée de 60 px');
      await o.ev('document.getElementById("chat-input").blur(); _vv.height = 844; _vv.offsetTop = 0'); await pause(120);
      b = await barre();
      egal([b.bas, b.nav, b.entete], [780, 'flex', 0], 'clavier fermé');
      await o.ev('document.getElementById("chat-input").focus(); _vv.height = 422; _vv.width = 195; _vv.scale = 2; clavierMaj()');
      egal((await barre()).nav, 'flex', 'zoom à deux doigts');
      await o.ev('_vv.scale = 1; _vv.width = 390; _vv.height = 790; clavierMaj()');
      egal((await barre()).nav, 'flex', 'barre d\'adresse');
    } finally { await o.ev('Object.defineProperty(window, "visualViewport", _vvd); clavierMaj(); ' + vider); await pause(100); }
    o.sansErreur();
  });

  await test('Barre du chat : toucher un bouton garde le clavier, envoyer le ferme', async () => {
    await o.ev(CHAT + '; document.getElementById("chat-input").focus()');
    const pt = await o.ev('var r = document.getElementById("chat-web-btn").getBoundingClientRect(); [r.x + r.width / 2, r.y + r.height / 2]');
    for (const type of ['mousePressed', 'mouseReleased']) await o.s('Input.dispatchMouseEvent', { type, x: pt[0], y: pt[1], button: 'left', clickCount: 1 });
    egal(await o.ev('[document.activeElement.id, _webMode]'), ['chat-input', true], 'bouton internet');
    o.ia.push(iaFlux('Réponse.'));
    await o.ev('setWebMode(false); document.getElementById("chat-input").value = "Bonjour"; sendChat(); 1');
    vrai(await o.ev('document.activeElement.id !== "chat-input"'), 'clavier encore ouvert après l\'envoi');
    await o.attendre('!_chatBusy', 5000, 'pas de réponse');
    o.sansErreur();
  });

  await test('Tableau de 5 colonnes à 360 px : mots entiers, défilement dans le tableau seulement', async () => {
    await o.s('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
    await o.ev('goSec("s-chat", document.querySelector(\'.nav-btn[onclick*="s-chat"]\')); window._b = addMsg("", "ai"); _b.innerHTML = chatMd("| Polygone | Côtés | Diagonales | Angles | Exemple |\\n| --- | --- | --- | --- | --- |\\n| Quadrilatère | 4 | 2 | 360° | Parallélogramme |\\n| Pentagone | 5 | 5 | 540° | Pentagone régulier |"); 1');
    await o.capture('tableau-360');
    const r = await o.ev('var t = _b.querySelector("table"), th = _b.querySelectorAll("th")[1]; [t.scrollWidth > t.clientWidth, th.offsetHeight < 40, _b.scrollWidth <= _b.clientWidth + 1, document.documentElement.scrollWidth <= 360]');
    egal(r, [true, true, true, true], 'défile, mot entier, bulle, page');
    await o.ev('_b.remove(); 1');
    await o.s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    o.sansErreur();
  });

  await test('Boutons d\'au moins 40 × 40 px, zoom à deux doigts permis', async () => {
    vrai(!/user-scalable|maximum-scale/.test(await o.ev('document.querySelector("meta[name=viewport]").content')), 'zoom interdit');
    await o.ev('window._dv0 = JSON.stringify(devoirs); devoirs = [{ id: 1, mat: "A", desc: "a", due: "", date: "?", done: false }]; renderDevoirs(); saveRevDeck("Taille", [{ q: "a", a: "b" }]); addToHist("fiche", "T", "Fiche", "x"); 1');
    const petits = (aller, sel) => o.ev('(function() { ' + aller + '; return ' + JSON.stringify(sel) + '.filter(function(s) { var e = document.querySelector(s), r = e && e.getBoundingClientRect(); return !r || r.width < 40 || r.height < 40; }); })()');
    egal(await petits('goSec("s-devoirs", document.querySelector(\'.nav-btn[onclick*="s-devoirs"]\'))', ['.dv-tm', '.dv-ai', '.dv-del']), [], 'devoirs');
    egal(await petits('goSec("s-revisions", document.querySelector(\'.nav-btn[onclick*="s-revisions"]\')); showRevStep(1)', ['.rev-deck-del', '#rev-s1 .lien-tout']), [], 'révisions');
    egal(await petits('openHistPanel()', ['#hist-panel .lien-tout', '.hist-del']), [], 'historique');
    egal(await petits('closeHistPanel(); openTool("moy")', ['.ndel']), [], 'moyenne');
    await o.ev('closeTool("moy"); devoirs = JSON.parse(_dv0); renderDevoirs(); localStorage.removeItem("sk_decks"); localStorage.removeItem("sk_hist"); renderRevDecks()');
    o.sansErreur();
  });

  await test('Contraste d\'au moins 4,5 (clair et sombre)', async () => {
    const mesure = 'function lum(c) { var m = c.match(/[\\d.]+/g).slice(0, 3).map(function(x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; }' +
      'function ct(txt, fond) { var d = document.createElement("div"); d.style.color = txt; d.style.backgroundColor = fond; document.body.appendChild(d); var s = getComputedStyle(d), a = lum(s.color), b = lum(s.backgroundColor); d.remove(); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }';
    const paires = [['var(--danger)', 'var(--bg)'], ['var(--danger)', 'var(--card)'], ['var(--success)', 'var(--bg)'], ['#fff', 'var(--accent-f)'], ['var(--mu)', 'var(--bg)']];
    for (const sombre of [false, true]) {
      egal(await o.ev('(function() { ' + mesure + ' var avant = document.body.classList.contains("dark"); document.body.classList.toggle("dark", ' + sombre + '); var r = ' + JSON.stringify(paires) +
        '.filter(function(p) { return ct(p[0], p[1]) < 4.5; }); ["facile", "moyen", "difficile"].forEach(function(n) { var e = document.createElement("span"); e.className = "ann-diff " + n; document.body.appendChild(e); var s = getComputedStyle(e); if (ct(s.color, s.backgroundColor) < 4.5) r.push(n); e.remove(); });' +
        ' var b = getComputedStyle(document.getElementById("hdr-streak-badge")); if (ct(b.color, b.backgroundColor) < 4.5) r.push("série"); document.body.classList.toggle("dark", avant); return r; })()'), [], sombre ? 'mode sombre' : 'mode clair');
    }
  });

  await test('IA : le niveau est ajouté partout sauf avec { noNiveau: true }', async () => {
    o.ia.push(iaTexte('a'), iaTexte('b'));
    o.appelsIA = [];
    await o.ev('callGroq([{ role: "system", content: "SYS" }, { role: "user", content: "x" }], 50)');
    await o.ev('callGroq([{ role: "system", content: "SYS" }, { role: "user", content: "x" }], 50, { noNiveau: true })');
    vrai(o.appelsIA[0].payload.messages[0].content.length > 'SYS'.length + 50, 'niveau absent');
    egal(o.appelsIA[1].payload.messages[0].content, 'SYS', 'avec noNiveau');
  });

  /* ── Qualité de l'IA (janv. 2027) ── */
  const TABLEAU = '| Question | Réponse |\n| --- | --- |\n| Q1 | r1 |\n| Q2 | r2 |';
  const envoye = () => { const m = o.appelsIA[0].payload; return { sys: m.messages[0].content, user: m.messages[m.messages.length - 1].content, effort: m.reasoning_effort, max: m.max_tokens }; };

  await test('IA : le programme envoyé est celui du sujet, pas celui des consignes', async () => {
    for (const [sujet, attendu] of [['la Révolution française', 'HISTOIRE-GÉOGRAPHIE'], ['les volcans', 'SVT'], ['le théorème de Thalès', 'MATHS']]) {
      for (const type of ['flashcards', 'fiche', 'quiz', 'resume']) {
        await allerRev();
        o.ia.push(iaTexte(type === 'flashcards' ? TABLEAU : type === 'fiche' ? FICHE : 'ok')); o.appelsIA = [];
        await o.ev('revPickType("' + type + '"); document.getElementById("rev-topic").value = ' + JSON.stringify(sujet) + '; revStart()');
        const m = envoye().sys.match(/PROGRAMME OFFICIEL DE (.+?) EN /);
        egal(m && m[1], attendu, sujet + ' / ' + type);
      }
      o.ia.push(iaTexte(TABLEAU)); o.appelsIA = [];
      await o.ev('openVocalQuiz(); document.getElementById("vq-topic").value = ' + JSON.stringify(sujet) + '; startVQ()');
      vrai(envoye().sys.includes('PROGRAMME OFFICIEL DE ' + attendu), 'quiz vocal : ' + sujet);
      await o.ev('closeVocalQuiz()');
    }
    /* sujet non reconnu : pas de programme d'une matière au hasard */
    await allerRev(); o.ia.push(iaTexte(TABLEAU)); o.appelsIA = [];
    await o.ev('revPickType("flashcards"); document.getElementById("rev-topic").value = "Verdun"; revStart()');
    vrai(!/PROGRAMME OFFICIEL DE/.test(envoye().sys), 'Verdun : programme au hasard');
    await allerRev(); await videRev();
    o.sansErreur();
  });

  await test('IA : fiche d\'histoire → noms français et rôle exact des personnages demandés', async () => {
    await allerRev(); o.ia.push(iaTexte(FICHE)); o.appelsIA = [];
    await o.ev('revPickType("fiche"); document.getElementById("rev-topic").value = "la Révolution française"; revStart()');
    const e = envoye();
    vrai(/jamais un nom anglais/.test(e.sys) && /rôle exact de chacun/.test(e.sys) && /Relis chaque date/.test(e.sys), 'consignes d\'histoire');
    await allerRev(); await videRev();
    o.sansErreur();
  });

  await test('IA : repères d\'histoire vérifiés envoyés pour le bon sujet seulement', async () => {
    const r = await o.ev('["la Révolution française", "Verdun", "la Résistance en France", "Napoléon III", "la Ve République", "la révolution industrielle", "la résistance électrique", "le théorème de Thalès", "les volcans", "Explique la poésie de la Résistance"].map(function(t) { return (histReperes(t).match(/\\n([^:]+) :/) || ["", ""])[1]; })');
    egal(r, ['RÉVOLUTION FRANÇAISE', 'PREMIÈRE GUERRE MONDIALE', 'SECONDE GUERRE MONDIALE', 'FRANCE DE 1815 À 1914', 'FRANCE DEPUIS 1944', '', '', '', '', '']);
    await allerRev(); o.ia.push(iaTexte(FICHE)); o.appelsIA = [];
    await o.ev('revPickType("fiche"); revCurDur = "complet"; document.getElementById("rev-topic").value = "la Révolution française"; revStart()');
    const e = envoye();
    vrai(/ministre de la Justice en 1792/.test(e.sys) && !/étape par étape/.test(e.user), 'fiche complète d\'histoire');
    vrai((e.sys.length + e.user.length) / 3.5 + e.max < 8000, 'trop gros');
    await o.ev('revCurDur = "express"; 1'); await allerRev(); await videRev();
    /* deux thèmes et un cours entier : toujours sous la limite Groq */
    o.ia.push(iaTexte(FICHE)); o.appelsIA = [];
    await o.ev('revDepuisCours("De la Révolution à Napoléon", "Le 14 juillet 1789, Paris se soulève. ".repeat(300), "fiche"); revCurDur = "complet"; revStart()');
    const g = envoye();
    vrai((g.sys.length + g.user.length) / 3.5 + g.max < 8000, 'trop gros avec un cours : ' + Math.round((g.sys.length + g.user.length) / 3.5 + g.max));
    await o.ev('revOublierCours(); revCurDur = "express"; 1'); await allerRev(); await videRev();
    o.sansErreur();
  });

  await test('IA : fiche complète avec un cours entier → sous la limite Groq de 8 000 jetons', async () => {
    await allerRev(); o.ia.push(iaTexte(FICHE)); o.appelsIA = [];
    await o.ev('revDepuisCours("Les volcans", "Le magma remonte vers la surface. ".repeat(300), "fiche"); revCurDur = "complet"; revStart()');
    const e = envoye();
    /* ~3,5 caractères par jeton en français */
    vrai((e.sys.length + e.user.length) / 3.5 + e.max < 8000, 'trop gros : ' + Math.round((e.sys.length + e.user.length) / 3.5) + ' + ' + e.max);
    await o.ev('revOublierCours(); revCurDur = "express"; 1'); await allerRev(); await videRev();
    o.sansErreur();
  });

  await test('Chat : consignes de chaque demande, réflexion en maths, suite de conversation', async () => {
    const dire2 = async (texte, rep) => {
      o.ia.push(rep); o.appelsIA = [];
      await o.ev('document.getElementById("chat-input").value = ' + JSON.stringify(texte) + '; sendChat()');
      return envoye();
    };
    await o.ev('newChat()');
    let e = await dire2('Explique-moi le théorème de Pythagore', iaFlux('Voici.'));
    vrai(!e.sys.includes('##FICHE##') && /TA FAÇON D'EXPLIQUER/.test(e.sys), 'consignes du chat');
    egal(e.effort, 'medium', 'réflexion en maths');
    e = await dire2('explique autrement', iaFlux('Autrement.'));
    egal([e.effort, /PROGRAMME OFFICIEL DE MATHS/.test(e.sys)], ['medium', true], 'suite de la conversation');
    e = await dire2('fais une fiche là-dessus', iaTexte(FICHE));
    vrai(/##FICHE##/.test(e.sys) && /Exemple résolu/.test(e.sys), 'sections de maths dans la fiche du chat');
    e = await dire2('des flashcards sur la photosynthèse', iaTexte(TABLEAU));
    vrai(/RÈGLES DES FLASHCARDS/.test(e.sys) && /PROGRAMME OFFICIEL DE SVT/.test(e.sys), 'flashcards du chat');
    e = await dire2('C\'est quoi la Révolution française ?', iaFlux('1789.'));
    egal(e.effort, 'low', 'pas de réflexion en plus en histoire');
    egal(await o.ev('["Parle-moi de la techno", "Et pourquoi ?"].map(function(t) { return chatSujet(t, [{ role: "user", content: "le théorème de Thalès" }]); })'),
      ['Parle-moi de la techno', 'le théorème de Thalès'], 'nouveau sujet / suite');
    await o.ev('newChat()'); await videRev();
    o.sansErreur();
  });

  await test('Chat : une réponse coupée faute de place est signalée', async () => {
    const coupe = iaFlux('Une longue explication');
    coupe.body = coupe.body.replace('data: [DONE]', 'data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'length' }] }) + '\n\ndata: [DONE]');
    for (const [rep, attendu] of [[coupe, true], [iaFlux('Une explication finie'), false]]) {
      o.ia.push(rep);
      await o.ev('newChat(); document.getElementById("chat-input").value = "Explique la poésie"; sendChat()');
      egal(await o.ev('/Réponse coupée/.test(document.getElementById("chat-msgs").textContent)'), attendu);
    }
    vrai(!(await o.ev('/Réponse coupée/.test(JSON.stringify(chatHistory))')), 'note envoyée à l\'IA');
    await o.ev('newChat()');
    o.sansErreur();
  });

  await test('QCM : choix mélangés, la bonne réponse reste la bonne', async () => {
    const r = await o.ev('(function() { var pos = {}, ok = true; for (var i = 0; i < 200; i++) { var q = cqMelange(cqParse("Q: Capitale ?\\nA) Lyon\\nB) Paris\\nC) Nice\\nD) Lille\\nR: B")[0]); pos[q.bon] = 1; ok = ok && q.opts[q.bon] === "Paris" && q.a === "ABCD".charAt(q.bon) + ". Paris"; } return [Object.keys(pos).length, ok]; })()');
    egal(r, [4, true]);
    egal(await o.ev('cqMelange(cqParse("Q: ?\\nA) un\\nB) deux\\nC) A et B\\nR: C")[0]).opts'), ['un', 'deux', 'A et B'], 'choix qui parle des autres');
  });

  await test('Fiche : tableaux et code bien affichés, flashcard en double retirée', async () => {
    const r = await o.ev('(function() { var d = document.createElement("div"); d.innerHTML = parseFicheV2("##FICHE##\\nTITRE:T\\nMATIERE:anglais\\nSECTION:Conjugaison\\n• avant\\n| I | am |\\n| --- | --- |\\n| you | <b>are</b> |\\n• après\\nSECTION:Code\\n```\\nif a:\\n    b()\\n```\\n##FINFICHE##", "T");' +
      'return [d.querySelectorAll("table tr").length, d.querySelectorAll("table b").length, d.querySelectorAll("li").length, d.querySelector("pre").textContent, /\\|/.test(d.textContent)]; })()');
    egal(r, [2, 0, 2, 'if a:\n    b()', false]);
    egal(await o.ev('parseFlashCards("| Question | Réponse |\\n| --- | --- |\\n| A ? | 1 |\\n| a ? | 1 |\\n| B ? | 2 |", 10).length'), 2);
  });

  if (groupe(G_FONCTIONS)) await testsFonctions(o);
  await o.fermer();
}

/* ── Fonctions pures, testees dans la vraie page ── */
const G_ECRANS = 'Écrans, fenêtres et bouton retour';
const G_FONCTIONS = 'Fonctions (dates, correcteur, matières, sécurité du HTML)';
async function testsFonctions(o) {

  await test('Dates en heure locale (vcYmd, vcAddDays, vcDiff)', async () => {
    egal(await o.ev('vcYmd(new Date(2026, 0, 5))'), '2026-01-05');
    egal(await o.ev('vcYmd(vcAddDays(new Date(2026, 1, 28), 1))'), '2026-03-01', 'fin février');
    egal(await o.ev('vcDiff(vcYmd(vcAddDays(new Date(), 3)))'), 3);
  });

  await test('Date de rendu d\'un devoir depuis un texte (dvDueDe)', async () => {
    const r = await o.ev('[dvDueDe("demain") === vcYmd(vcAddDays(new Date(), 1)), dvDueDe("aujourd\'hui") === vcYmd(new Date()), dvDueDe("2026-11-03"), dvDueDe("?"), dvDueDe("n\'importe quoi")]');
    egal(r, [true, true, '2026-11-03', '', '']);
  });

  await test('Devoirs : un devoir fait ne part pas à l\'année suivante, une année décalée est réparée', async () => {
    const r = await o.ev('(function() { var t = new Date(), y = t.getFullYear(), passe = vcYmd(vcAddDays(t, -120)), mois = ["janv","févr","mars","avr","mai","juin","juil","août","sept","oct","nov","déc"];' +
      'var p = new Date(passe + "T12:00:00"), jours = ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], lib = jours[p.getDay()] + " " + p.getDate() + " " + mois[p.getMonth()];' +
      'var faux = (+passe.slice(0, 4) + 1) + passe.slice(4);' +
      'localStorage.setItem("sk_dv", JSON.stringify([{ id: 1, mat: "A", desc: "x", date: lib, done: true }, { id: 2, mat: "B", desc: "y", date: lib, done: true, due: faux }]));' +
      'loadDevoirs(); var res = [devoirs[0].due === passe, devoirs[1].due === passe, dvParseDate(lib) > 0, dvParseDate(lib, true) < 0, dvRepareAnnee("2026-11-20", "Vendredi 20 novembre")];' +
      'localStorage.removeItem("sk_dv"); loadDevoirs(); return res; })()');
    egal(r, [true, true, true, true, '2026-11-20']);
  });

  await test('Devoirs : groupe et urgence recalculés chaque jour', async () => {
    const r = await o.ev('(function() { var d = function(n) { return { due: vcYmd(vcAddDays(new Date(), n)) }; };' +
      'return [dvGroupe(d(-1)).k, dvUrg(d(-1)), dvGroupe(d(0)).k, dvUrg(d(1)), dvUrg(d(5)), dvUrg(d(20)), dvGroupe({ date: "?" }).k]; })()');
    egal(r, ['En retard', 'urgent', 'Aujourd\'hui', 'urgent', 'semaine', 'plus', 'Sans date']);
  });

  await test('Vecteurs lisibles dans le chat, même dans une ancienne conversation', async () => {
    const r = await o.ev('(function() { var h = chatHistory, ls = localStorage.getItem("sk_chat");' +
      'localStorage.setItem("sk_chat", JSON.stringify([{ role: "user", content: "les vecteurs" }, { role: "assistant", content: ' +
      JSON.stringify('\\[ \\vec{u}+\\vec{v} = \\begin{pmatrix}u_{x}+v_{x}\\\\u_{y}+v_{y}\\end{pmatrix} \\]') + ' }]));' +
      'loadChatLS(); var m = document.querySelectorAll("#chat-msgs .msg-ai"), html = m[m.length - 1].innerHTML.trim();' +
      'chatHistory = h; if (ls === null) localStorage.removeItem("sk_chat"); else localStorage.setItem("sk_chat", ls); loadChatLS(); return html; })()');
    egal(r.replace(/<p>\s*/, '<p>').replace(/\s*<\/p>/, '</p>'), '<p><span class="vecteur">u</span>+<span class="vecteur">v</span> = (u<sub>x</sub>+v<sub>x</sub> ; u<sub>y</sub>+v<sub>y</sub>)</p>');
    egal(await o.ev('chatMd("u_(n+1) = 2u_n, mon_fichier_x, `a_b`")'), '<p>u<sub>n+1</sub> = 2u<sub>n</sub>, mon_fichier_x, <code>a_b</code></p>');
    egal(await o.ev('chatMd("2\\\\vec{AB} = k\\\\vec{u} + \\\\vec{0}")'), '<p>2<span class="vecteur">AB</span> = k<span class="vecteur">u</span> + <span class="vecteur">0</span></p>');
    egal(await o.ev('mdToHtml("u_x")'), '<p>u_x</p>', 'les autres écrans ne changent pas');
  });

  await test('Verdict du correcteur (_verdictOk)', async () => {
    const r = await o.ev('["CORRECT", "**CORRECT** bravo", "Ta réponse est CORRECTE ? CORRECT.", "INCORRECT", "**INCORRECT**", "pas correct", "", "Je ne sais pas"].map(_verdictOk)');
    egal(r, [true, true, true, false, false, false, false, false]);
  });

  await test('Délai demandé par Groq (_groqWaitMs)', async () => {
    egal(await o.ev('[_groqWaitMs("Please try again in 1.5s"), _groqWaitMs("try again in 250ms"), _groqWaitMs("try again in 1m2.5s"), _groqWaitMs("rien")]'), [1500, 250, 62500, null]);
  });

  await test('Matière détectée d\'après la question (detectMat)', async () => {
    const cas = [
      ['la Résistance pendant la Seconde Guerre mondiale', 'Histoire-Geo'], ['la résistance électrique et la loi d\'Ohm', 'Physique-Chimie'],
      ['le siècle des Lumières', 'Histoire-Geo'], ['la Révolution française', 'Histoire-Geo'], ['le théorème de Pythagore', 'Maths'],
      ['résoudre une équation du premier degré', 'Maths'], ['l\'énergie cinétique', 'Physique-Chimie'], ['la photosynthèse', 'SVT'],
      ['l\'accord du participe passé', 'Francais'], ['le present perfect', 'Anglais'], ['la conscience et la liberté', 'Philosophie'],
      ['les ions et le pH', 'Physique-Chimie'], ['la mitose et la méiose', 'SVT'], ['une boucle en Python', 'NSI'],
      ['Les droites parallèles', 'Maths'], ['Les trois états de la matière', 'Physique-Chimie'], ['Zone de subduction', 'SVT'], ['Le désert', 'Histoire-Geo'],
      ['les angles alternes-internes', 'Maths'], ['le cercle', 'Maths'], ['le système solaire', 'Physique-Chimie'], ['le passé composé', 'Francais'],
      ['ser et estar', 'Espagnol'], ['les droits de l\'homme', 'Histoire-Geo'], ['l\'expérience de Mendel et les allèles', 'SVT'], ['la monarchie absolue de Louis XIV', 'Histoire-Geo'],
      ['les philosophes des Lumières', 'Histoire-Geo'], ['la reproduction des plantes', 'SVT'], ['l\'offre et la demande', 'SES'], ['le volume d\'un cylindre', 'Maths'],
      ['les figures de style', 'Francais'], ['aide-moi à préparer mon exposé', ''], ['il parle de ses amis', ''], ['bonjour, comment ça va ?', '']
    ];
    const r = await o.ev('(' + JSON.stringify(cas) + ').filter(function(c) { return detectMat(c[0]) !== c[1]; }).map(function(c) { return c[0] + " → " + detectMat(c[0]) + " (attendu " + c[1] + ")"; })');
    egal(r, [], 'mauvaises matières');
  });

  await test('Niveau scolaire : classe par défaut, brevet au collège, bac au lycée', async () => {
    const r = await o.ev('(function() { var c = userProfile.classe, out = [];' +
      '["6ème", "3ème", "2nde", "Terminale", "classe inconnue"].forEach(function(k) { userProfile.classe = k; out.push(getClasse() + ":" + examLabel()); });' +
      'userProfile.classe = c; return out; })()');
    egal(r, ['6ème:brevet', '3ème:brevet', '2nde:bac', 'Terminale:bac', '3ème:brevet']);
  });

  await test('Historique du chat envoyé à l\'IA limité (chatHistIA)', async () => {
    const r = await o.ev('(function() { var h = chatHistory; chatHistory = []; for (var i = 0; i < 30; i++) chatHistory.push({ role: i % 2 ? "assistant" : "user", content: "x".repeat(3000) });' +
      'var out = chatHistIA(12); chatHistory = h; return [out.length, out.reduce(function(t, m) { return t + m.content.length; }, 0), CHAT_HIST_MAX + CHAT_MSG_MAX + 10]; })()');
    vrai(r[0] >= 1 && r[1] <= r[2], 'messages ' + r[0] + ', caractères ' + r[1] + ' (max ' + r[2] + ')');
  });

  await test('Réponses de l\'IA lisibles : listes, multiplications, code, formules', async () => {
    const md = async (t, attendu) => egal(await o.ev('mdToHtml(' + JSON.stringify(t) + ')'), attendu, t);
    await md('1. a\n\n2. b\n\n3. c', '<ol><li>a</li><li>b</li><li>c</li></ol>');
    await md('1. a\n- x\n2. b', '<ol><li>a</li></ol><ul><li>x</li></ul><ol start="2"><li>b</li></ol>');
    await md('• a\n• b', '<ul><li>a</li><li>b</li></ul>');
    await md('2*3*4 et a * b * c', '<p>2*3*4 et a * b * c</p>');
    await md('un *mot* et **gras** et `a*b*c`', '<p>un <em>mot</em> et <strong>gras</strong> et <code>a*b*c</code></p>');
    await md('```python\nif a < b:\n    x = 2*3*4\n```', '<pre><code>if a &lt; b:\n    x = 2*3*4</code></pre>');
    const f = async (t, attendu) => egal(await o.ev('_cleanMath(' + JSON.stringify(t) + ')'), attendu, t);
    await f('\\vec{u}', 'u\u20D7');
    await f('\\vec{u}+\\vec{v} = \\begin{pmatrix}u_{x}+v_{x}\\\\u_{y}+v_{y}\\end{pmatrix}', 'u\u20D7+v\u20D7 = (u_x+v_x ; u_y+v_y)');
    await f('$$\n\\vec u\\begin{pmatrix}\n3\\\\\n-2\n\\end{pmatrix}\n$$', '\nu\u20D7(3 ; -2)\n');
    await f('\\vec{u} = \\begin{pmatrix}3\\\\-', 'u\u20D7 = (3 ; -');
    await f('\\begin{pmatrix}\\frac{1}{2}\\\\3\\end{pmatrix}, \\|\\vec{u}\\| = \\lVert \\vec{u} \\rVert', '((1)/(2) ; 3), ‖u\u20D7‖ = ‖u\u20D7 ‖');
    await f('x \\in \\mathbb{R}', 'x ∈ ℝ');
    await f('\\frac{1+\\frac{1}{2}}{x^{2}}', '(1+(1)/(2))/(x²)');
    await f('$\\sqrt{\\frac{a}{b}}$', '√((a)/(b))');
    await f('$$E = mc^2$$', 'E = mc²');
    await f('u_{10} et H_2O, 90^\\circ', 'u₁₀ et H₂O, 90°');
    await f('\\cos(x) \\pm 1, \\left(3\\right)', 'cos(x) ± 1, (3)');
    await f('```\na_1 = x^2\n```', '```\na_1 = x^2\n```');
    await f('ça coûte 5$ ou 10$, mon_fichier_2', 'ça coûte 5$ ou 10$, mon_fichier_2');
  });

  await test('Flashcards : une barre |x| dans une carte ne la coupe pas', async () => {
    const T = '| Question | Réponse |\n| --- | --- |\n';
    const c = async t => (await o.ev('parseFlashCards(' + JSON.stringify(T + t) + ', 5)')).map(x => [x.q, x.a]);
    egal(await c('| Que vaut |−5| ? | 5 |'), [['Que vaut |−5| ?', '5']]);
    egal(await c('| Que vaut \\|−5\\| ? | \\|x\\| = 5 |'), [['Que vaut |−5| ?', '|x| = 5']]);
    egal(await c('| Définition ? | |x| = x si x ≥ 0 |'), [['Définition ?', '|x| = x si x ≥ 0']]);
    egal(await c('|a|b|\n| **c** | d |'), [['a', 'b'], ['c', 'd']]);
    vrai(/<td>Que vaut \|−5\| \?<\/td><td>5<\/td>/.test(await o.ev('mdToHtml(' + JSON.stringify(T + '| Que vaut |−5| ? | 5 |') + ')')), 'affichage du tableau');
  });

  await test('Sécurité : le texte de l\'IA ou de l\'élève ne peut pas injecter de HTML', async () => {
    egal(await o.ev('esc(\'<img src=x onerror="alert(1)">\')'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;', 'esc()');
    vrai(!/<img|<script/i.test(await o.ev('mdToHtml("**gras** <img src=x onerror=alert(1)> <script>alert(1)</script>")')), 'mdToHtml laisse passer du HTML');
    egal(await o.ev('mcPropre(\'<p onclick="x()">a<b style="color:red">b</b><script>alert(1)</script><img src=x><span style="background-color: yellow">c</span></p>\')'),
      '<p>a<b>b</b><mark>c</mark></p>', 'mcPropre()');
  });

  await test('Calculatrice : 12 × 3 + 4 = 40', async () => {
    egal(await o.ev('openTool("calc"); calcClear(); ["1","2","×","3","+","4"].forEach(calcInput); calcEquals(); var r = document.getElementById("calc-result").textContent; closeTool("calc"); r'), '40');
  });

  o.sansErreur();
}

/* ══ LANCEMENT ══ */
const t0 = Date.now();
console.log('Tests ScolarIA' + (RAPIDE ? ' (rapides, sans navigateur)' : '') + (FILTRE ? ' — groupes « ' + FILTRE + ' »' : ''));
await testsCode();
if (!RAPIDE) {
  const exe = trouverNavigateur();
  if (!exe) { console.log('\n⚠️  Chrome ou Edge introuvable : tests du navigateur sautés (CHROME_PATH=… pour l\'indiquer)'); nbSautes++; }
  else {
    await chargerLibSupabase();
    if (!LIB_SUPABASE) console.log('\n⚠️  supabase-js pas encore copiée (il faut internet une fois) : une partie des tests est sautée');
    const srv = await serveurLocal();
    const nav = await lancerNavigateur(exe);
    try { await testsNavigateur(nav, 'http://127.0.0.1:' + srv.address().port); }
    catch (e) { echecs.push('arrêt imprévu'); console.log('\n❌ Les tests se sont arrêtés : ' + ((e && e.stack) || e)); }
    finally { await nav.fermer(); srv.close(); }
  }
}
const duree = ((Date.now() - t0) / 1000).toFixed(1);
console.log('\n' + (echecs.length ? '❌ ' + echecs.length + ' échec(s)' : '✅ Tout est bon') + ' — ' + nbOk + ' réussi(s)' + (nbSautes ? ', ' + nbSautes + ' sauté(s)' : '') + ' en ' + duree + ' s');
if (echecs.length) console.log('À corriger :\n' + echecs.map(e => '  • ' + e).join('\n'));
if (CAPTURES) console.log('Captures : tests/.out/');
process.exit(echecs.length ? 1 : 0);
