/* ScolarIA — js/outils.js
   Outils : Pomodoro, calculatrice, convertisseur, conjugueur, moyenne, quiz vocal,
   interro IA (choix du sujet), scanner de cours.
   Chargé par scolaria-home-v2.html, dans l'ordre des <script> (une ligne exécutée au chargement
   ne peut utiliser que les fonctions des fichiers chargés AVANT celui-ci). */

/* ══ MODALES OUTILS ══ */
var TOOL_TITLES = { calc: 'Calculatrice', conv: 'Convertisseur', conj: 'Conjugueur' };

function openTool(name) {
  if (name === 'pomo') {
    document.getElementById('pomo-modal').classList.add('open');
    initPomo();
    poSonsPrets();   /* avant l'appui sur ▶ */
    return;
  }
  if (name === 'moy') {
    document.getElementById('moy-modal').classList.add('open');
    if (!document.getElementById('nl').children.length) moyRestaurer();
    return;
  }
  /* calc / conv / conj → modal partagé */
  document.getElementById('tool-title').textContent = TOOL_TITLES[name] || name;
  ['calc-panel','conv-panel','conj-panel'].forEach(function(id){
    var p = document.getElementById(id);
    if (p) p.classList.remove('show');
  });
  var panel = document.getElementById(name + '-panel');
  if (panel) panel.classList.add('show');
  document.getElementById('tool-modal').classList.add('open');
  if (name === 'conv') setTimeout(initConv, 50);
  if (name === 'conj') setTimeout(function(){ var i = document.getElementById('conj-verb-inp'); if(i) i.focus(); }, 200);
}

function closeTool(name) {
  if (name === 'pomo' || name === 'moy') {
    var m = document.getElementById(name + '-modal');
    if (m) m.classList.remove('open');
  } else {
    document.getElementById('tool-modal').classList.remove('open');
    ['calc-panel','conv-panel','conj-panel'].forEach(function(id){
      var p = document.getElementById(id);
      if (p) p.classList.remove('show');
    });
  }
}

/* ══ POMODORO ══ */
var PORC = 2 * Math.PI * 75;
var poS = 25*60, poR = false, poI = null, poW = true, poC = 0, poF = 0, poSk = 0;
var POMO_WORK = ['Tu es en mode focus.','25 minutes, tu peux le faire.','Éteins les notifs, c\'est ton moment.','Chaque pomodoro te rapproche de ton objectif.','Allez, concentration !'];
var POMO_BREAK = ['Pause méritée. Lève-toi, bois de l\'eau.','5 minutes pour recharger les batteries.','Étire-toi, ton cerveau le mérite.','Respire profondément. Le focus revient tout seul.'];

function initPomo() { updPoRing(); }
/* gros bouton : lecture ou pause */
function poBouton(marche) {
  var b = document.getElementById('ppbtn');
  b.classList.toggle('joue', marche);
  b.setAttribute('aria-label', marche ? 'Mettre en pause' : 'Démarrer');
}

function updPoRing() {
  var tot = poW ? 25*60 : 5*60;
  var off = PORC * (1 - poS / tot);
  var pr = document.getElementById('ppr');
  if (pr) { pr.style.strokeDashoffset = off; pr.style.stroke = poW ? 'var(--accent)' : 'var(--success)'; }
  var m = String(Math.floor(poS/60)).padStart(2,'0');
  var s = String(poS%60).padStart(2,'0');
  var dig = document.getElementById('pdig');
  if (dig) dig.textContent = m + ':' + s;
}

/* Le temps restant est calcule depuis l'heure de fin (poFin) : quand le telephone est
   verrouille, Android gele setInterval ; au deverrouillage le minuteur est quand meme juste. */
var poFin = 0;
function poTick() {
  if (!poR) return;
  var reste = Math.max(0, Math.round((poFin - Date.now()) / 1000));
  if (poW) poF += Math.max(0, poS - reste);
  poS = reste;
  updPoRing();
  if (poS <= 0) poEnd();
}
document.addEventListener('visibilitychange', function() { if (!document.hidden) poTick(); });
function togglePomo() {
  if (poR) {
    poTick();
    clearInterval(poI); poR = false; poSonStop();
    poBouton(false);
    document.getElementById('psub').textContent = 'En pause...';
  } else {
    poFin = Date.now() + poS * 1000;
    poMarche();
  }
  poSauver();
}
/* ── Alarme telephone verrouille ──
   Android gele la page quand l'ecran est verrouille : aucun minuteur JavaScript ne peut sonner.
   Un son deja en lecture, lui, continue (comme un lecteur de musique) : on joue donc UNE piste faite
   de silence jusqu'a la fin de la phase, puis de la sonnerie. Elle prend la place de la musique d'une
   autre app : reglage #po-verr (poVerr), garde dans sk_pomo.
   Sonneries : MP3 mono 44,1 kHz, 64 kbit/s constant, sans reservoir ni en-tete (voir DOCUMENTATION.md) :
   on peut donc coller des trames de silence devant, sans rien decoder. */
var PO_SONS = { focus: 'sons/fin-focus.mp3', pause: 'sons/fin-pause.mp3' };
var PO_TRAME = 1152 / 44100;   /* duree d'une trame MP3 (s) */
var poVerr = true, poSon = null;   /* poSon : { a: Audio, url, reste: secondes de silence } */
var _poSons = {};   /* sonneries pretes : ArrayBuffer (MP3 de l'app) ou { nom, ulaw } (son choisi par l'eleve) */
function poSonnerie() { return poW ? 'focus' : 'pause'; }
function poSonCharge(nom) {
  if (_poSons[nom]) return Promise.resolve(_poSons[nom]);
  return poPersoLire(nom).then(function(perso) { return perso || poSonApp(nom); }).then(function(s) { return (_poSons[nom] = s); });
}
function poSonApp(nom) {
  return fetch(PO_SONS[nom]).then(function(r) { if (!r.ok) throw new Error('sonnerie introuvable'); return r.arrayBuffer(); });
}
function poPiste(reste, sonnerie) {
  if (sonnerie.ulaw) return poPistePerso(reste, sonnerie.ulaw);
  var n = Math.round(reste / PO_TRAME), muet = new Uint8Array(n * 209);   /* trame de silence : en-tete + zeros */
  for (var i = 0; i < n; i++) muet.set([0xFF, 0xFB, 0x52, 0xC0], i * 209);
  return new Blob([muet, sonnerie], { type: 'audio/mpeg' });
}
/* ── Sonnerie choisie par l'eleve ──
   N'importe quel fichier audio du telephone, reduit a 15 s, mono, 16 kHz, « mu-law » (un octet par mesure :
   la piste de 25 min reste assez legere). Garde dans le cache « scolaria-data » de CE telephone : jamais
   envoye dans le compte, efface a la deconnexion et a la reinitialisation. */
var PO_HZ = 16000, PO_PERSO_MAX = 15;
function poPersoCle(nom) { return new URL('__son-' + nom, location.href).href; }
async function poPersoLire(nom) {
  try {
    var r = await (await caches.open('scolaria-data')).match(poPersoCle(nom));
    return r ? { nom: decodeURIComponent(r.headers.get('X-Nom') || ''), ulaw: new Uint8Array(await r.arrayBuffer()) } : null;
  } catch(e) { return null; }
}
/* Fichier -> octets mu-law (leve une erreur si ce n'est pas un son lisible) */
async function poPersoConvertir(file) {
  var Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var b = await new Ctx(1, PO_HZ, PO_HZ).decodeAudioData(await file.arrayBuffer());   /* deja ramene a 16 kHz */
  var pistes = [], max = 0, debut = 0, i, c;
  for (c = 0; c < b.numberOfChannels; c++) pistes.push(b.getChannelData(c));
  function val(k) { var x = 0; for (var c = 0; c < pistes.length; c++) x += pistes[c][k]; return x / pistes.length; }
  while (debut < b.length && Math.abs(val(debut)) < 0.01) debut++;   /* silence du debut */
  var n = Math.min(b.length - debut, PO_PERSO_MAX * PO_HZ), son = new Float32Array(n), out = new Uint8Array(n);
  for (i = 0; i < n; i++) { son[i] = val(debut + i); max = Math.max(max, Math.abs(son[i])); }
  if (max < 0.01) throw new Error('son vide');
  for (i = 0; i < n; i++) {
    var v = son[i] * 0.95 / max * Math.min(1, (n - i) / (PO_HZ * 0.5));   /* volume au maximum, fin en fondu */
    var x = Math.min(32635, Math.round(Math.abs(v) * 32767)) + 132, e = Math.floor(Math.log2(x)) - 7;
    out[i] = ~((v < 0 ? 128 : 0) | (e << 4) | ((x >> (e + 3)) & 15));
  }
  return out;
}
/* WAV mu-law : silence (255), puis le son */
function poPistePerso(reste, son) {
  var n = Math.round(reste * PO_HZ), total = n + son.length, tete = new ArrayBuffer(44), v = new DataView(tete);
  function txt(p, s) { for (var i = 0; i < s.length; i++) v.setUint8(p + i, s.charCodeAt(i)); }
  txt(0, 'RIFF'); v.setUint32(4, 36 + total, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 7, true); v.setUint16(22, 1, true); v.setUint32(24, PO_HZ, true); v.setUint32(28, PO_HZ, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); txt(36, 'data'); v.setUint32(40, total, true);
  return new Blob([tete, new Uint8Array(n).fill(255), son], { type: 'audio/wav' });
}
async function poPersoChoisir(nom, inp) {
  var f = inp.files && inp.files[0];
  inp.value = '';
  if (!f) return;
  if (f.size > 20 * 1024 * 1024) { toast('Fichier trop lourd (20 Mo maximum).', 4000); return; }
  toast('Préparation du son…');
  var ulaw;
  try { ulaw = await poPersoConvertir(f); }
  catch(e) { toast('Impossible de lire ce fichier : choisis un son (MP3, M4A, WAV…).', 4500); return; }
  var titre = f.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Mon son';
  try {
    await (await caches.open('scolaria-data')).put(poPersoCle(nom), new Response(ulaw, { headers: { 'X-Nom': encodeURIComponent(titre) } }));
  } catch(e) { toast('Impossible de garder ce son : la mémoire du téléphone est peut-être pleine.', 4500); return; }
  _poSons[nom] = { nom: titre, ulaw: ulaw };
  poPersoFini(nom);
  toast('Sonnerie enregistrée !');
}
async function poPersoRetirer(nom) {
  try { await (await caches.open('scolaria-data')).delete(poPersoCle(nom)); } catch(e) {}
  delete _poSons[nom];
  await poSonCharge(nom).catch(function() {});
  poPersoFini(nom);
  toast('Sonnerie d\'origine remise.');
}
/* charge les deux sonneries et affiche leur nom (ouverture du Pomodoro ou du Profil) */
function poSonsPrets() {
  ['focus', 'pause'].forEach(function(n) { poSonCharge(n).then(poPersoMaj).catch(function() {}); });
}
/* fenetre Pomodoro → carte « Sonneries » du Profil */
function poVersSonneries() {
  closeTool('pomo');
  goSec('s-profil', document.querySelector('.nav-btn[onclick*="s-profil"]'));
  document.getElementById('prof-sons').scrollIntoView({ block: 'center' });
}
/* sonnerie changee : lignes a jour, et la piste en cours repart avec le nouveau son */
function poPersoFini(nom) {
  poEcouteStop(); poPersoMaj();
  if (poR && poSonnerie() === nom) poSonLance();
}
function poPersoMaj() {
  ['focus', 'pause'].forEach(function(nom) {
    var s = _poSons[nom], perso = !!(s && s.ulaw);
    document.getElementById('po-son-' + nom).textContent = perso ? s.nom : (nom === 'focus' ? 'Fanfare' : 'Steel drum');
    document.getElementById('po-orig-' + nom).style.display = perso ? '' : 'none';
  });
  document.getElementById('po-lien-sub').textContent = ['focus', 'pause'].map(function(n) { return document.getElementById('po-son-' + n).textContent; }).join(' · ');
}
/* bouton ▶ : ecouter / arreter */
var poEcoute = null;   /* { nom, a, url } */
function poEcouteStop() {
  var e = poEcoute; poEcoute = null;
  if (!e) return;
  e.a.pause(); URL.revokeObjectURL(e.url);
  document.getElementById('po-ec-' + e.nom).classList.remove('joue');
}
async function poEcouter(nom) {
  var meme = poEcoute && poEcoute.nom === nom;
  poEcouteStop();
  if (meme) return;
  try {
    var url = URL.createObjectURL(poPiste(0, await poSonCharge(nom))), e = { nom: nom, a: new Audio(url), url: url };
    poEcoute = e;
    document.getElementById('po-ec-' + nom).classList.add('joue');
    e.a.onended = function() { if (poEcoute === e) poEcouteStop(); };
    await e.a.play();
  } catch(err) { if (!poEcoute || poEcoute.nom === nom) { poEcouteStop(); if (err.name !== 'AbortError') toast('Impossible de lire ce son.'); } }
}
function poSonStop() {
  var s = poSon; poSon = null;
  if (poAlerte) { poAlerte.pause(); poAlerte = null; }
  if (!s) return;
  s.a.onended = null; s.a.pause(); s.a.removeAttribute('src'); s.a.load();
  URL.revokeObjectURL(s.url);
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = null;
    ['play', 'pause'].forEach(function(x) { try { navigator.mediaSession.setActionHandler(x, null); } catch(e) {} });
  }
}
function poSonLance() {
  poSonStop();
  if (!poR || !poVerr) return;
  var nom = poSonnerie(), son = _poSons[nom], fin = poFin;
  if (!son) {   /* pas encore telechargee : on lance des qu'elle est la, si le minuteur n'a pas change */
    poSonCharge(nom).then(function() { if (poR && !poSon && poFin === fin) poSonLance(); }).catch(function() {});
    return;
  }
  var reste = Math.max(0, (poFin - Date.now()) / 1000);
  if (reste < 1) return;
  var url = URL.createObjectURL(poPiste(reste, son)), s = { a: new Audio(url), url: url, reste: reste };
  poSon = s;
  if ('mediaSession' in navigator) {   /* ecran verrouille : titre + boutons pause / lecture qui pilotent le minuteur */
    var f = new Date(poFin);
    if (window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: poW ? 'Pomodoro : focus' : 'Pomodoro : pause',
      artist: 'Fin à ' + f.getHours() + 'h' + ('0' + f.getMinutes()).slice(-2), artwork: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }] });
    ['play', 'pause'].forEach(function(x) { try { navigator.mediaSession.setActionHandler(x, togglePomo); } catch(e) {} });
  }
  s.a.play().catch(function() {
    if (poSon !== s) return;
    poSonStop();   /* app rouverte sans toucher l'ecran : Chrome refuse le son, on relance au premier appui */
    document.addEventListener('click', function() { if (poR && !poSon) poSonLance(); }, { once: true });
  });
}
/* La piste a-t-elle sonne (ou est-elle en train de sonner) ? Sinon l'app sonne elle-meme */
function poSonSonne() {
  return !!poSon && (poSon.a.ended || (!poSon.a.paused && poSon.a.currentTime > poSon.reste - 2));
}
function poVerrBascule() {
  poVerr = !poVerr; poVerrMaj();
  if (poVerr) poSonLance(); else poSonStop();
  poSauver();
}
function poVerrMaj() {
  document.getElementById('po-verr').classList.toggle('on', poVerr);
  document.getElementById('po-verr-row').setAttribute('aria-checked', String(poVerr));
}
/* minuteur en marche jusqu'a poFin */
function poMarche() {
  poR = true;
  poBouton(true);
  document.getElementById('psub').textContent = poW ? 'Focus total !' : 'Pause méritée';
  var q = poW ? POMO_WORK : POMO_BREAK;
  var qel = document.getElementById('pomo-quote');
  if (qel) qel.textContent = q[Math.floor(Math.random()*q.length)];
  clearInterval(poI);
  poI = setInterval(poTick, 500);
  poSonLance();
}
function poSkip() { var phase = poW; poTick(); if (poW === phase) poEnd(true); }   /* poTick a pu deja finir la phase */

/* ── Garde sur ce telephone (sk_pomo) : le minuteur survit a un rechargement ou a l'app fermee.
   w = travail, s = secondes restantes, fin = heure de fin (0 = arrete), c/f/k = compteurs du jour j ── */
function poSauver() {
  skEcrire('sk_pomo', JSON.stringify({ w: poW, s: poS, fin: poR ? poFin : 0, c: poC, f: poF, k: poSk, v: poVerr, j: vcYmd(new Date()) }));
}
function poRestaurer() {
  var p = _fuJson(localStorage.getItem('sk_pomo'));
  if (!_fuObjet(p)) return;
  clearInterval(poI); poR = false; poSonStop();
  poVerr = p.v !== false; poVerrMaj();
  var auj = vcYmd(new Date());
  poW = p.w !== false; poS = +p.s || (poW ? 25*60 : 5*60);
  if (p.j === auj) { poC = +p.c || 0; poF = +p.f || 0; poSk = +p.k || 0; }
  if (p.fin && p.fin <= Date.now() && vcYmd(new Date(p.fin)) !== auj) { poW = true; poS = 25*60; p.fin = 0; }   /* fini un autre jour */
  poPhase(); poCompteurs(); updPoRing();
  if (p.fin && p.fin <= Date.now()) {   /* fini pendant que l'app etait fermee : compte, mais sans sonner */
    var travail = poW;
    if (poW) poF += poS;
    poEnd(false, true);
    toast(travail ? 'Ton Pomodoro est terminé, bravo ! 🎉' : 'Ta pause est terminée.', 4000);
  } else if (p.fin) { poFin = p.fin; poMarche(); poTick(); }
  else if (poS < (poW ? 25*60 : 5*60)) document.getElementById('psub').textContent = 'En pause...';
}
function poPhase() {
  var ph = document.getElementById('pph');
  ph.textContent = poW ? 'TRAVAIL' : 'PAUSE';
  ph.style.background = poW ? 'var(--accent-l)' : 'rgba(22,163,74,.15)';
  ph.style.color = poW ? 'var(--accent)' : 'var(--success)';
}
function poCompteurs() {
  document.getElementById('pc').textContent = poC;
  document.getElementById('psk').textContent = poSk;
  document.getElementById('pf').textContent = Math.floor(poF/60);
}

/* Sonnerie dans l'app ouverte (quand la piste n'a pas joue) */
var poAlerte = null;
function pomoAlert() {
  try { if (navigator.vibrate) navigator.vibrate([350, 120, 350, 120, 450]); } catch(e) {}
  var son = _poSons[poSonnerie()];
  poAlerte = new Audio(son && son.ulaw ? URL.createObjectURL(poPiste(0, son)) : PO_SONS[poSonnerie()]);
  poAlerte.play().catch(function() {});
}

/* fin d'une phase. passe : bouton « Passer » (le Pomodoro ne compte pas) ; muet : sans alarme */
function poEnd(passe, muet) {
  clearInterval(poI); poR = false;
  if (passe) poSonStop();   /* « Passer » : rien a signaler, l'eleve est devant l'ecran */
  else if (poSonSonne()) { try { navigator.vibrate([350, 120, 350, 120, 450]); } catch(e) {} }   /* la piste sonne deja */
  else { poSonStop(); if (!muet) pomoAlert(); }
  poBouton(false);
  if (poW) {
    if (!passe) { poC++; poSk++; markActivity(); }
    poCompteurs();
    poW = false; poS = 5*60;
    document.getElementById('psub').textContent = 'Pause 5 min !';
    document.getElementById('pomo-quote').textContent = 'Bien mérité ! Détends-toi.';
  } else {
    poW = true; poS = 25*60;
    document.getElementById('psub').textContent = 'On repart !';
  }
  poPhase();
  updPoRing();
  poSauver();
}

function resetPomo() {
  clearInterval(poI); poR = false; poW = true; poS = 25*60; poSonStop();
  poBouton(false);
  poPhase();
  document.getElementById('psub').textContent = 'Prêt à bosser ?';
  document.getElementById('pomo-quote').textContent = 'Lance le timer pour commencer';
  updPoRing();
  poSauver();
}

/* ══ CALCULATRICE ══
   calcTouches = les touches tapees, telles qu'affichees ('7', '×', 'sin(', '²'…). Le calcul est lu par
   un petit analyseur (_calcLire) : jamais execute comme du code. Apres =, la seule touche restante
   est le resultat : { v: valeur exacte, t: texte affiche }. */
var calcTouches = [], calcFini = false, calcAvant = [], calcDeg = true;

function _calcNb(n) { return parseFloat(n.toFixed(10)).toString(); }
/* erreur a montrer a l'eleve (les autres = calcul pas fini d'ecrire) */
function _calcRefus(msg) { var e = new Error(msg); e.calc = true; return e; }

/* Priorites : + −, puis × ÷ (et × sous-entendu : 2π, 2(3)), puis le signe, puis ^ et ² (−3² = −9).
   Une parenthese pas fermee a la fin est fermee toute seule : sin(30 = sin(30). */
function _calcLire(t) {
  var i = 0;
  function somme() {
    var v = produit();
    while (t[i] === '+' || t[i] === '−') v = t[i++] === '+' ? v + produit() : v - produit();
    return v;
  }
  function produit() {
    var v = signe();
    while (i < t.length && t[i] !== '+' && t[i] !== '−' && t[i] !== ')') {
      if (t[i] === '÷') {
        i++;
        var d = signe();
        if (d === 0) throw _calcRefus('Division par 0');
        v /= d;
      } else { if (t[i] === '×') i++; v *= signe(); }
    }
    return v;
  }
  function signe() {
    if (t[i] === '−') { i++; return -signe(); }
    if (t[i] === '+') { i++; return signe(); }
    var v = valeur();
    while (t[i] === '²' || t[i] === '%') v = t[i++] === '²' ? v * v : v / 100;
    if (t[i] === '^') {
      i++;
      var n = signe();
      if (v === 0 && n < 0) throw _calcRefus('Division par 0');
      v = Math.pow(v, n);
    }
    return v;
  }
  function valeur() {
    var x = t[i++], n = '';
    if (x && x.t !== undefined) return x.v;
    if (x === 'π') return Math.PI;
    if (x === '√') { var r = t[i] === '−' ? signe() : valeur(); if (r < 0) throw _calcRefus('Impossible'); return Math.sqrt(r); }
    if (x === '(' || /^[a-z]+\($/.test(x)) {
      var v = somme();
      if (t[i] === ')') i++; else if (i < t.length) throw new Error('parenthèse');
      return x === '(' ? v : fonction(x, v);
    }
    for (i--; /^[\d.]$/.test(t[i]); i++) n += t[i];
    if (!/^(\d+\.?\d*|\.\d+)$/.test(n)) throw new Error('nombre');
    return parseFloat(n);
  }
  function fonction(nom, v) {
    if (nom === 'log(') { if (v <= 0) throw _calcRefus('Impossible'); return Math.log10(v); }
    var a = calcDeg ? v * Math.PI / 180 : v;
    /* sin(180°) = 0 et pas 0,0000000000000001 */
    var net = function(x) { return Math.round(x * 1e14) / 1e14; };
    if (nom === 'sin(') return net(Math.sin(a));
    if (nom === 'cos(') return net(Math.cos(a));
    if (net(Math.cos(a)) === 0) throw _calcRefus('Impossible');
    return net(Math.tan(a));
  }
  var res = somme();
  if (i < t.length) throw new Error('reste');
  if (isNaN(res)) throw _calcRefus('Impossible');
  if (!isFinite(res)) throw _calcRefus('Trop grand');
  return res;
}

function _calcTexte(t) {
  return t.map(function(x) { return x.t === undefined ? x : x.v < 0 ? '(' + x.t + ')' : x.t; }).join('');
}
/* affiche le calcul, et son resultat des qu'il a un sens */
function calcAfficher() {
  document.getElementById('calc-expr').textContent = _calcTexte(calcTouches);
  var r = document.getElementById('calc-result');
  if (!calcTouches.length) { r.textContent = '0'; return; }
  try { r.textContent = _calcNb(_calcLire(calcTouches)); } catch(e) {}
}

function calcInput(v) {
  /* apres = : un signe continue avec le resultat, un nombre commence un nouveau calcul */
  if (calcFini && !/^[+−×÷^²%)]$/.test(v)) calcTouches = [];
  calcFini = false;
  calcTouches.push(v);
  calcAfficher();
}

function calcEquals() {
  if (!calcTouches.length) return;
  var res = document.getElementById('calc-result');
  try {
    var v = _calcLire(calcTouches);
    if (!calcFini) calcAvant = calcTouches;
    res.textContent = _calcNb(v);
    document.getElementById('calc-expr').textContent = _calcTexte(calcTouches) + ' =';
    calcTouches = [{ v: v, t: _calcNb(v) }];
    calcFini = true;
  } catch(e) { res.textContent = e.calc ? e.message : 'Erreur'; }
}

function calcClear() { calcTouches = []; calcFini = false; calcAfficher(); }
function calcDel() { calcTouches.pop(); calcFini = false; calcAfficher(); }
/* degres (par defaut) ou radians : refait le calcul affiche */
function calcAngle() {
  calcDeg = !calcDeg;
  document.getElementById('calc-angle').textContent = calcDeg ? 'DEG' : 'RAD';
  if (calcFini) { calcTouches = calcAvant; calcFini = false; calcEquals(); }
  else calcAfficher();
}

/* ══ CONVERTISSEUR ══ */
var CONV_DATA = {
  longueur:    { units:['mm','cm','dm','m','km','pouce','pied','mile'], toM:{mm:1e-3,cm:0.01,dm:0.1,m:1,km:1000,pouce:0.0254,pied:0.3048,mile:1609.34} },
  masse:       { units:['mg','g','kg','tonne','once','lb'],             toM:{mg:1e-6,g:0.001,kg:1,tonne:1000,once:0.02835,lb:0.4536} },
  temperature: { units:['°C','°F','K'], toM:null },
  vitesse:     { units:['m/s','km/h','mph'], toM:{'m/s':1,'km/h':1/3.6,mph:0.4470} },
  aire:        { units:['mm²','cm²','m²','km²','ha'], toM:{'mm²':1e-6,'cm²':1e-4,'m²':1,'km²':1e6,ha:1e4} },
  volume:      { units:['mL','cL','dL','L','m³'],    toM:{mL:0.001,cL:0.01,dL:0.1,L:1,'m³':1000} }
};
var convCat = 'longueur';

function initConv() { setConvCat('longueur', document.querySelector('.conv-cat')); }

function setConvCat(cat, el) {
  convCat = cat;
  document.querySelectorAll('.conv-cat').forEach(function(b){ b.classList.remove('on'); });
  if (el) el.classList.add('on');
  var d = CONV_DATA[cat];
  var from = document.getElementById('conv-from');
  var to   = document.getElementById('conv-to');
  if (!from || !to || !d) return;
  from.innerHTML = d.units.map(function(u){ return '<option>' + u + '</option>'; }).join('');
  to.innerHTML   = d.units.map(function(u,i){ return '<option' + (i===1?' selected':'') + '>' + u + '</option>'; }).join('');
  doConvert();
}

function doConvert() {
  var val  = parseFloat(document.getElementById('conv-val').value) || 0;
  var from = document.getElementById('conv-from').value;
  var to   = document.getElementById('conv-to').value;
  var res  = document.getElementById('conv-result');
  if (!res) return;
  if (from === to) { res.textContent = val + ' ' + to; return; }
  if (convCat === 'temperature') {
    var r;
    if (from==='°C'&&to==='°F') r=val*9/5+32;
    else if (from==='°F'&&to==='°C') r=(val-32)*5/9;
    else if (from==='°C'&&to==='K')  r=val+273.15;
    else if (from==='K'&&to==='°C')  r=val-273.15;
    else if (from==='°F'&&to==='K')  r=(val-32)*5/9+273.15;
    else if (from==='K'&&to==='°F')  r=(val-273.15)*9/5+32;
    else r = val;
    res.textContent = parseFloat(r.toFixed(4)) + ' ' + to;
    return;
  }
  var d = CONV_DATA[convCat];
  if (!d) return;
  var inM = val * (d.toM[from] || 1);
  var result = inM / (d.toM[to] || 1);
  res.textContent = parseFloat(result.toFixed(6)) + ' ' + to;
}

/* ══ CONJUGUEUR — 100% IA : vraies conjugaisons, tout verbe, tous les temps (FR/EN/ES) ══ */
var CONJ_CACHE = {};   /* cache par "lang:verbe" pour eviter de rappeler l IA */
var conjTimer  = null; /* debounce de la saisie */
var conjReqId  = 0;    /* garde anti-course entre requetes concurrentes */

var CONJ_PROMPTS = {
  fr: function(v){ return 'Conjugue le verbe francais "' + v + '". Corrige l orthographe si l entree est approximative et conjugue le vrai verbe. '
    + 'Reponds UNIQUEMENT avec des tableaux markdown, un par temps, dans cet ordre exact :\n'
    + 'Present, Imparfait, Passe compose, Futur simple, Conditionnel present, Subjonctif present, Imperatif.\n'
    + 'Avant chaque tableau, mets un titre de la forme "### Nom du temps".\n'
    + 'Chaque tableau a 2 colonnes : | Pronom | Forme | avec la ligne de separation | --- | --- |.\n'
    + 'Pronoms : je, tu, il/elle, nous, vous, ils/elles. Pour l Imperatif, seulement tu, nous, vous.\n'
    + 'Termine par une ligne : "**Participe passe :** ...".\n'
    + 'Aucune phrase d introduction ni de conclusion. Uniquement les titres et les tableaux.'; },
  en: function(v){ return 'Conjugate the English verb "' + v + '". Fix the spelling if the input is approximate and conjugate the real verb. '
    + 'Reply ONLY with markdown tables, one per tense, in this exact order:\n'
    + 'Present simple, Present continuous, Past simple, Past continuous, Present perfect, Future (will), Conditional (would).\n'
    + 'Before each table, add a title of the form "### Tense name".\n'
    + 'Each table has 2 columns: | Pronoun | Form | with the separator row | --- | --- |.\n'
    + 'Pronouns: I, you, he/she/it, we, you, they.\n'
    + 'End with a line: "**Past participle:** ...".\n'
    + 'No introduction and no conclusion. Only the titles and the tables.'; },
  es: function(v){ return 'Conjuga el verbo espanol "' + v + '". Corrige la ortografia si la entrada es aproximada y conjuga el verbo real. '
    + 'Responde SOLO con tablas markdown, una por tiempo, en este orden exacto:\n'
    + 'Presente, Preterito imperfecto, Preterito indefinido, Futuro simple, Condicional, Presente de subjuntivo, Imperativo.\n'
    + 'Antes de cada tabla, pon un titulo de la forma "### Nombre del tiempo".\n'
    + 'Cada tabla tiene 2 columnas: | Pronombre | Forma | con la fila separadora | --- | --- |.\n'
    + 'Pronombres: yo, tu, el/ella, nosotros, vosotros, ellos/ellas. Para el Imperativo: tu, usted, nosotros, vosotros, ustedes.\n'
    + 'Termina con una linea: "**Participio:** ...".\n'
    + 'Sin introduccion ni conclusion. Solo los titulos y las tablas.'; }
};
var CONJ_LOADING = { fr:'ScolarIA conjugue', en:'ScolarIA is conjugating', es:'ScolarIA está conjugando' };
var CONJ_SYS = 'Tu es un conjugueur expert et rigoureux (francais, anglais, espagnol). Tes conjugaisons sont toujours correctes, y compris pour les verbes irreguliers. Tu ne renvoies que des tableaux markdown, sans commentaire.';

function doConj(verb) {
  var res    = document.getElementById('conj-result');
  var langEl = document.getElementById('conj-lang');
  var lang   = langEl ? langEl.value : 'fr';
  if (!res) return;
  verb = (verb || '').toLowerCase().trim().replace(/[^a-zàâäéèêëîïôöùûüçñ' -]/gi, '');
  if (conjTimer) clearTimeout(conjTimer);
  conjReqId++;
  if (!verb || verb.length < 2) { res.innerHTML = ''; return; }

  var key = lang + ':' + verb;
  if (CONJ_CACHE[key]) { res.innerHTML = CONJ_CACHE[key]; return; }

  res.innerHTML = '<div class="conj-ai-loading"><span class="conj-ai-spin"></span>' + CONJ_LOADING[lang] + '…</div>';
  var myId = conjReqId;
  conjTimer = setTimeout(function(){
    callGroq([{ role:'system', content:CONJ_SYS }, { role:'user', content:CONJ_PROMPTS[lang](verb) }], 2200, { noNiveau: true })
      .then(function(reply){
        if (myId !== conjReqId) return; /* une saisie plus recente a pris le relais */
        var html = '<div class="conj-box"><div class="conj-title">' + esc(verb) + '</div>' + mdToHtml(reply) + '</div>';
        CONJ_CACHE[key] = html;
        res.innerHTML = html;
      })
      .catch(function(e){
        if (myId !== conjReqId) return;
        res.innerHTML = '<div style="color:var(--danger);font-size:13px;padding:12px;text-align:center">Erreur : ' + esc(e.message) + '</div>';
      });
  }, 650);
}

/* ══ MOYENNE ══ */
function addNR() {
  var l = document.getElementById('nl');
  var r = document.createElement('div');
  r.className = 'nr';
  r.innerHTML = '<label>Note</label><input type="number" placeholder="14" min="0" max="20" step="0.5" class="ni-i"><label style="margin-left:4px">Coef</label><input type="number" placeholder="1" min="0" step="0.5" value="1" class="ci-i" style="width:48px"><button class="ndel" onclick="this.closest(\'.nr\').remove();moySauver()">✕</button>';
  l.appendChild(r);
  return r;
}

/* Notes gardees sur ce telephone (sk_moy = [[note, coef], …]), retrouvees apres un rechargement */
function moySauver() {
  var l = Array.from(document.querySelectorAll('#nl .nr')).map(function(r) { return [r.querySelector('.ni-i').value, r.querySelector('.ci-i').value]; });
  skEcrire('sk_moy', JSON.stringify(l));
}
function moyRestaurer() {
  var l = _fuJson(localStorage.getItem('sk_moy'));
  if (!Array.isArray(l) || !l.length) { addNR(); addNR(); addNR(); return; }
  l.forEach(function(x) { var r = addNR(); r.querySelector('.ni-i').value = x[0]; r.querySelector('.ci-i').value = x[1]; });
  if (l.some(function(x) { return x[0] !== ''; })) calcMoy();
}

function calcMoy() {
  var tot = 0, totC = 0, notes = 0, erreur = '';
  var big = document.getElementById('mbig'), mmsg = document.getElementById('mmsg');
  document.querySelectorAll('#nl .nr').forEach(function(r) {
    var n = r.querySelector('.ni-i'), c = r.querySelector('.ci-i');
    var v = parseFloat(n.value), k = c.value === '' ? 1 : parseFloat(c.value);   /* coef vide = 1 */
    var nFaux = n.validity.badInput || v < 0 || v > 20, cFaux = c.validity.badInput || k < 0;
    n.classList.toggle('err', nFaux); c.classList.toggle('err', cFaux);
    if (nFaux) erreur = erreur || 'Une note doit être entre 0 et 20.';
    else if (cFaux) erreur = erreur || 'Un coefficient ne peut pas être négatif.';
    else if (!isNaN(v)) { notes++; tot += v * k; totC += k; }
  });
  if (erreur || !totC) {
    big.textContent = '—';
    mmsg.textContent = erreur || (notes ? 'Toutes tes notes ont un coefficient 0.' : 'Remplis au moins une note !');
    return;
  }
  var moy = (tot/totC).toFixed(2);
  var col = moy>=14 ? 'var(--success)' : moy>=10 ? 'var(--accent)' : 'var(--danger)';
  var msg = moy>=16?'Excellente moyenne !':moy>=14?'Très bien !':moy>=12?'Bien, continue !':moy>=10?'Ça passe, encore un effort !':'Du travail en perspective...';
  big.style.color = col;
  big.textContent = moy + '/20';
  mmsg.textContent = msg;
}

/* ══════════════════════════════════════════════
   QUIZ VOCAL
══════════════════════════════════════════════ */
var vqCards=[], vqIdx=0, vqOk=0;
var vqSpeech=null, vqListening=false, vqManualStop=false, vqCurrentAnswer='';
var vqSujet='';      /* garde pour « Rejouer » et « Réessayer » */
var vqNotees=0;      /* questions corrigees ou passees (une panne de l'IA ne compte pas) */
var vqFait=false;    /* question deja envoyee : plus de micro ni de 2e envoi */
var vqSilences=0;    /* ecoutes de suite sans un mot : au bout de 2, on arrete et on le dit */
var vqMinuteur=null; /* micro qui ne demarre pas ou reste muet, sans aucune erreur (navigateur integre a une autre app) */
var vqGen=0;         /* change a chaque ouverture, quiz ou fermeture : une reponse en retard est ignoree */

function openVocalQuiz() {
  document.getElementById('vq-modal').classList.add('open');
  showVQForm();
}
function closeVocalQuiz() {
  stopVocalListening(); vqGen++;
  document.getElementById('vq-modal').classList.remove('open');
}
function showVQForm() {
  document.getElementById('vq-content').innerHTML =
    '<label class="rev-topic-lbl">Sujet ou thème</label>' +
    '<input id="vq-topic" class="rev-topic-inp" placeholder="ex: Pythagore, la photosynthèse..." style="margin-bottom:14px" oninput="this.classList.remove(\'err\')" value="' + esc(vqSujet) + '">' +
    '<button class="rev-go-btn" onclick="startVQ()">' +
      '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 12a7 7 0 0014 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>' +
      'Générer les questions' +
    '</button>';
}
async function startVQ(rejouer) {
  var champ = document.getElementById('vq-topic');
  var topic = rejouer ? vqSujet : (champ ? champ.value.trim() : '');
  if (!topic) { var i=document.getElementById('vq-topic'); if(i)i.classList.add('err'); return; }
  vqSujet = topic;
  var gen = ++vqGen;
  document.getElementById('vq-content').innerHTML =
    '<div class="rev-loading"><div class="rev-spin"></div>' +
    '<div class="rev-loading-txt">Génération des questions...</div>' +
    '<div class="rev-loading-sub">Quelques secondes</div></div>';
  try {
    var prompt = 'Génère exactement 8 flashcards sur le sujet EXACT : "' + topic + '" (niveau ' + getClasse() + ').\nFORMAT OBLIGATOIRE — uniquement ce tableau, rien d\'autre :\n| Question | Réponse |\n| --- | --- |\n' + FLASH_BARRE + 'Toutes les questions doivent porter UNIQUEMENT sur "' + topic + '".';
    var reply;
    reply = await callGroq([{role:'system',content:SCOLARIA_SYSTEM},{role:'user',content:prompt}], undefined, { niveau: 'revision' });
    if (gen !== vqGen) return;
    vqCards = parseFlashCards(reply, 8);
    if (!vqCards.length) throw new Error('Aucune question générée — réessaie avec un autre sujet');
    vqIdx=0; vqOk=0; vqNotees=0;
    renderVQCard();
  } catch(e) {
    if (gen !== vqGen) return;
    document.getElementById('vq-content').innerHTML =
      '<div class="rev-err-box">'+esc(e.message)+'<br><button onclick="showVQForm()">Réessayer</button></div>';
  }
}
function renderVQCard() {
  if (vqIdx >= vqCards.length) {
    /* Sauvegarder les stats quiz vocal pour la progression */
    try {
      var qStats = JSON.parse(localStorage.getItem('sk_quiz_stats') || '{"ok":0,"total":0}');
      qStats.total += vqNotees;
      qStats.ok    += vqOk;
      localStorage.setItem('sk_quiz_stats', JSON.stringify(qStats));
    } catch(e) {}
    markActivity();
    updateHomeProgression();
    var pct = vqNotees ? Math.round(vqOk / vqNotees * 100) : 0;
    var clr = pct>=80?'var(--success)':pct>=50?'var(--accent)':'var(--danger)';
    document.getElementById('vq-content').innerHTML =
      '<div style="text-align:center;padding:20px 0">' +
        '<div class="vq-score-circle" style="border-color:'+clr+';color:'+clr+';background:'+clr+'22">'+(vqNotees ? pct+'%' : '—')+'</div>' +
        '<div style="font-size:20px;font-weight:900;color:var(--tx);margin-bottom:6px">'+(pct>=80?'Excellent !':pct>=50?'Bien joué !':'Continue !')+'</div>' +
        '<div style="font-size:13px;color:var(--mu);margin-bottom:24px">'+(vqNotees ? vqOk+' / '+vqNotees+' correctes' : 'Aucune réponse n\'a pu être corrigée')+(vqNotees && vqNotees < vqCards.length ? ' ('+(vqCards.length-vqNotees)+' non corrigée'+(vqCards.length-vqNotees>1?'s':'')+')' : '')+'</div>' +
        '<button class="rev-go-btn" onclick="startVQ(true)">Rejouer</button>' +
        '<button class="rev-ia-btn-sec" style="margin-top:10px" onclick="showVQForm()">Nouveau sujet</button>' +
      '</div>';
    return;
  }
  var card = vqCards[vqIdx];
  vqCurrentAnswer=''; vqManualStop=false; vqListening=false; vqFait=false;
  document.getElementById('vq-content').innerHTML =
    '<div style="text-align:center;font-size:12px;color:var(--mu);margin-bottom:8px;font-weight:700">'+(vqIdx+1)+' / '+vqCards.length+' &nbsp;·&nbsp; ✅ '+vqOk+'</div>' +
    '<div class="vq-card">' +
      '<div class="vq-q">'+esc(card.q)+'</div>' +
      '<button class="vq-mic" id="vq-mic-btn" onclick="toggleVocalAnswer()" aria-label="Enregistrer">' +
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 12a7 7 0 0014 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>' +
      '</button>' +
      '<div class="vq-transcript" id="vq-transcript">Appuie sur le micro et réponds à voix haute, ou écris ta réponse</div>' +
      '<textarea class="vq-ecrire" id="vq-ecrire" rows="2" placeholder="Ta réponse…" aria-label="Ta réponse"></textarea>' +
      '<div class="vq-feedback" id="vq-feedback" style="display:none"></div>' +
      '<div style="display:flex;gap:10px;margin-top:12px">' +
        '<button id="vq-pass-btn" onclick="vqPasser()" style="flex:1;background:var(--card);color:var(--tx);border:1.5px solid var(--bord);border-radius:12px;padding:13px;font-size:14px;font-weight:700;cursor:pointer;font-family:var(--fb)">Passer</button>' +
        '<button id="vq-send-btn" onclick="vqSendAnswer()" style="flex:1;background:var(--accent-f);color:#fff;border:none;border-radius:12px;padding:13px;font-size:14px;font-weight:700;cursor:pointer;font-family:var(--fb)">Envoyer</button>' +
        '<button id="vq-next-btn" onclick="vqNext()" style="display:none;flex:1;background:var(--success);color:#fff;border:none;border-radius:12px;padding:13px;font-size:14px;font-weight:700;cursor:pointer;font-family:var(--fb)">Suivant →</button>' +
      '</div>' +
    '</div>';
}
function toggleVocalAnswer() {
  if (vqFait) return;
  if (vqListening) { stopVocalListening(); return; }
  vqCurrentAnswer=''; vqManualStop=false; vqSilences=0;
  try{ if(vqSpeech) vqSpeech.abort(); }catch(e){}   /* 2e appui pendant un demarrage bloque */
  _vqTexte('vq-transcript','🎤 Le micro démarre… Si une demande s\'affiche, touche Autoriser.');
  startVocalListening();
}
function _vqTexte(id, txt) { var e=document.getElementById(id); if(e) e.textContent=txt; }
/* La dictee remplit le champ : l'eleve peut corriger avant d'envoyer */
function _vqChamp(txt) { var e=document.getElementById('vq-ecrire'); if(e) e.value=txt; }
var VQ_ECRIS=' En attendant, écris ta réponse ci-dessous.';
var VQ_ERREURS={
  'not-allowed':'🎤 Le micro est bloqué. Pour l\'autoriser : dans Chrome, touche l\'icône à gauche de l\'adresse, puis Autorisations > Micro. S\'il est déjà autorisé, vérifie que Chrome a accès au micro dans les réglages de ton appareil.',
  'service-not-allowed':'🎤 La dictée n\'est pas disponible ici. Ouvre ScolarIA dans Chrome.',
  'aborted':'🎤 Le micro s\'est arrêté. Il est peut-être utilisé par une autre app.',
  'no-speech':'🎤 Je n\'entends rien. Rapproche-toi du micro et réessaie.',
  'bloque':'🎤 Le micro ne démarre pas. Si une demande s\'affiche, touche Autoriser. Sinon, ouvre ScolarIA dans Chrome.',
  'audio-capture':'🎤 Aucun micro trouvé.',
  'network':'🎤 La dictée a besoin d\'internet.'
};
function vqErreurMicro(code) {
  clearTimeout(vqMinuteur);
  vqManualStop=true; vqListening=false;
  var mb=document.getElementById('vq-mic-btn'); if(mb) mb.classList.remove('listening');
  _vqTexte('vq-transcript',(VQ_ERREURS[code]||'🎤 Le micro ne marche pas ici.')+VQ_ECRIS);
}
function startVocalListening() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { vqErreurMicro(''); return; }
  var gen=vqGen, idx=vqIdx, sp=new SR();
  /* evenement en retard : autre question, quiz ferme ou reponse deja envoyee */
  var perime=function(){ return gen!==vqGen || idx!==vqIdx || vqFait || sp!==vqSpeech; };
  vqSpeech = sp;
  sp.lang='fr-FR'; sp.continuous=false; sp.interimResults=true;
  var segFinal='', entendu=false;
  /* 5 s sans demarrer : on previent, sans rien couper (l'eleve lit peut-etre la demande d'acces) */
  clearTimeout(vqMinuteur);
  vqMinuteur=setTimeout(function(){ if(!perime()&&!vqManualStop) _vqTexte('vq-transcript',VQ_ERREURS.bloque+VQ_ECRIS); },5000);
  sp.onstart = function() {
    if(perime()||vqManualStop) return;
    clearTimeout(vqMinuteur);
    vqMinuteur=setTimeout(function(){ if(perime()||entendu||vqManualStop) return; vqErreurMicro('no-speech'); try{sp.abort();}catch(e){} },12000);
    vqListening=true; segFinal='';
    var mb=document.getElementById('vq-mic-btn'); if(mb) mb.classList.add('listening');
    _vqTexte('vq-transcript','🎤 Parle... (reclique pour arrêter)');
  };
  sp.onresult = function(e) {
    if(perime()) return;
    entendu=true; vqSilences=0;
    var interim='', final='';
    for(var i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal) final+=e.results[i][0].transcript;
      else interim+=e.results[i][0].transcript;
    }
    if(final) segFinal+=final;
    _vqChamp((vqCurrentAnswer+(vqCurrentAnswer&&(segFinal||interim)?' ':'')+segFinal+interim).trim());
  };
  sp.onend = function() {
    if(perime()) return;
    clearTimeout(vqMinuteur);
    if(segFinal) {
      vqCurrentAnswer=(vqCurrentAnswer+(vqCurrentAnswer?' ':'')+segFinal).trim();
      _vqChamp(vqCurrentAnswer);
    }
    if(!vqManualStop && !vqListening) { vqErreurMicro(''); return; }   /* arrete sans avoir demarre ni donne d'erreur */
    if(!vqManualStop && !entendu && ++vqSilences>=2) {
      if(!vqCurrentAnswer) { vqErreurMicro('no-speech'); return; }
      vqManualStop=true;
    }
    if(!vqManualStop && vqListening) { setTimeout(function(){if(!vqManualStop&&!perime())startVocalListening();},120); return; }
    vqListening=false;
    var mb=document.getElementById('vq-mic-btn'); if(mb) mb.classList.remove('listening');
    if(vqCurrentAnswer) _vqTexte('vq-transcript','Vérifie ta réponse, puis envoie-la');
  };
  sp.onerror = function(ev) {
    if(ev.error==='no-speech'||vqManualStop||perime()) return;   /* silence : compte dans onend */
    vqErreurMicro(ev.error);
  };
  try{ sp.start(); } catch(e){ vqErreurMicro(''); }
}
function stopVocalListening() {
  clearTimeout(vqMinuteur);
  vqManualStop=true; vqListening=false;
  try{ if(vqSpeech) vqSpeech.stop(); }catch(e){}
  var mb=document.getElementById('vq-mic-btn'); if(mb) mb.classList.remove('listening');
}
/* Une question = une seule reponse : tout est bloque des l'envoi (avant : renvoyer donnait 2 points) */
function vqBloquer() {
  vqFait=true;
  stopVocalListening();
  ['vq-mic-btn','vq-ecrire'].forEach(function(id){ var e=document.getElementById(id); if(e) e.disabled=true; });
  ['vq-send-btn','vq-pass-btn','vq-transcript'].forEach(function(id){ var e=document.getElementById(id); if(e) e.style.display='none'; });
}
function vqRetour(txt, classe) {
  var fb=document.getElementById('vq-feedback');
  if(fb) { fb.style.display='block'; fb.textContent=txt; fb.className='vq-feedback'+(classe?' '+classe:''); }
}
function vqMontrerSuivant() { var nb=document.getElementById('vq-next-btn'); if(nb) nb.style.display='block'; }
function vqSendAnswer() {
  if(vqFait) return;
  var ch=document.getElementById('vq-ecrire'), t=ch?ch.value.trim():'';
  if(!t){toast('Dicte ou écris d\'abord ta réponse');return;}
  vqBloquer();
  checkVQAnswer(t);
}
function vqPasser() {
  if(vqFait) return;
  vqBloquer(); vqNotees++;
  vqRetour('Exemple de bonne réponse : '+vqCards[vqIdx].a,'vq-ko');
  vqMontrerSuivant();
}
async function checkVQAnswer(answer) {
  var card=vqCards[vqIdx], gen=vqGen;
  vqRetour('⚡ Vérification...');
  try{
    var c=await corrigerReponse(card.q, card.a, answer);
    if(gen!==vqGen) return;
    vqNotees++; if(c.ok) vqOk++;
    vqRetour((c.ok?'✅ ':'❌ ')+c.expl, c.ok?'vq-ok':'vq-ko');
  }catch(e){
    if(gen!==vqGen) return;
    vqRetour('Correction impossible (cette question ne compte pas). Exemple de bonne réponse : '+card.a,'vq-ko');
  }
  vqMontrerSuivant();
}
function vqNext(){ vqIdx++; renderVQCard(); }

/* ══════════════════════════════════════════════
   INTERROGATION IA
   La fenetre sert seulement a choisir le sujet et le nombre de questions : l'interrogation
   se deroule dans le chat (fonctions cq* : QCM a boutons, correction, bilan, historique).
   Avant : un 2e systeme en double, qui demandait des QCM sans jamais afficher les choix.
══════════════════════════════════════════════ */
function openInterroAI() {
  document.getElementById('interro-ai-modal').classList.add('open');
  showInterroForm();
}
function closeInterroAI() { document.getElementById('interro-ai-modal').classList.remove('open'); }
function showInterroForm() {
  var bouton = function(n, on) {
    return '<button id="iq-' + n + '" onclick="setIQ(' + n + ',this)" style="cursor:pointer;flex:1;padding:8px;border-radius:10px;border:1.5px solid ' + (on ? 'var(--accent)' : 'var(--bord)') + ';background:' + (on ? 'var(--accent-l)' : 'transparent') + ';color:' + (on ? 'var(--accent)' : 'var(--mu)') + ';font-weight:700;font-family:var(--fb);font-size:13px">' + n + '</button>';
  };
  document.getElementById('interro-ai-content').innerHTML =
    '<label class="rev-topic-lbl">Sujet</label>' +
    '<input id="interro-topic" class="rev-topic-inp" placeholder="ex : La Révolution française, les fonctions..." style="margin-bottom:10px" oninput="this.classList.remove(\'err\')" onkeydown="if(event.key===\'Enter\')startInterroAI()">' +
    '<label class="rev-topic-lbl">Nombre de questions</label>' +
    '<div style="display:flex;gap:8px;margin-bottom:14px">' + bouton(5, true) + bouton(8, false) + bouton(10, false) + '</div>' +
    '<div class="vc-hint" style="margin:-4px 0 4px">L\'interrogation se fait dans le chat : QCM à toucher ou réponse à écrire, correction après chaque question, puis ton bilan.</div>' +
    '<button class="rev-go-btn" onclick="startInterroAI()">' +
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
      'Lancer l\'interrogation' +
    '</button>';
  window._interroNb = 5;
  setTimeout(function() { var i = document.getElementById('interro-topic'); if (i) i.focus(); }, 200);
}
function setIQ(n, el) {
  window._interroNb = n;
  document.querySelectorAll('#iq-5,#iq-8,#iq-10').forEach(function(b){
    b.style.borderColor='var(--bord)'; b.style.background='transparent'; b.style.color='var(--mu)';
  });
  el.style.borderColor='var(--accent)'; el.style.background='var(--accent-l)'; el.style.color='var(--accent)';
}
function startInterroAI() {
  var inp = document.getElementById('interro-topic');
  var topic = inp ? inp.value.trim() : '';
  if (!topic) { if (inp) { inp.classList.add('err'); inp.focus(); } return; }
  if (_cq) { toast('Une interrogation est déjà en cours dans le chat'); return; }
  if (_chatBusy) { toast('Attends la fin de la réponse dans le chat…'); return; }
  closeInterroAI();
  goSec('s-chat', document.querySelector('.nav-btn[onclick*="s-chat"]'));
  collapseShortcuts();
  var demande = 'Interroge-moi sur ' + topic;
  addMsg(demande, 'user');
  cqStart({ sujet: topic, nb_questions: window._interroNb || 5 }, addMsg('', 'ai thinking'), demande);
}

/* ══════════════════════════════════════════════
   SCANNER DE COURS
══════════════════════════════════════════════ */
var scanImageData=null;

function openScanCours() { document.getElementById('scan-modal').classList.add('open'); }
function closeScanCours() {
  document.getElementById('scan-modal').classList.remove('open');
  scanImageData=null; _scanNum++;
  var prev=document.getElementById('scan-preview'); if(prev){prev.style.display='none';prev.src='';}
  var res=document.getElementById('scan-result'); if(res) res.innerHTML='';
  var acts=document.getElementById('scan-actions'); if(acts) acts.style.display='none';
  var choice=document.getElementById('scan-choice'); if(choice) choice.style.display='grid';
  var camInp=document.getElementById('scan-file-cam'); if(camInp) camInp.value='';
  var galInp=document.getElementById('scan-file-gal'); if(galInp) galInp.value='';
}
/* Reduit une photo (souvent 3-5 Mo sur telephone) : max 2000 px, JPEG 0,85.
   Reste tres lisible pour l'IA et passe sous la limite d'image de Groq. */
function imageReduite(file, cb) {
  var url = URL.createObjectURL(file);
  var img = new Image();
  img.onload = function() {
    var max = 2000, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
    var cv = document.createElement('canvas');
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url);
    cb(cv.toDataURL('image/jpeg', 0.85));
  };
  img.onerror = function() { URL.revokeObjectURL(url); cb(null); };
  img.src = url;
}
/* Meme chose en promesse : var dataUrl = await imageReduiteP(fichier) (null si illisible) */
function imageReduiteP(file) { return new Promise(function(r) { imageReduite(file, r); }); }
function handleScanFile(file) {
  if(!file) return;
  imageReduite(file, function(dataUrl){
    if(!dataUrl){ toast('Impossible de lire cette image'); return; }
    var prev=document.getElementById('scan-preview');
    if(prev){prev.src=dataUrl;prev.style.display='block';}
    scanImageData={b64:dataUrl.split(',')[1],mime:'image/jpeg',full:dataUrl};
    var acts=document.getElementById('scan-actions'); if(acts) acts.style.display='block';
  });
}
/* Scanner -> transcription fidele, sauvegardee dans « Mes cours » */
async function scanTranscrire() {
  if(!scanImageData){toast('Charge une image d\'abord');return;}
  var res=document.getElementById('scan-result');
  var acts=document.getElementById('scan-actions'); if(acts) acts.style.display='none';
  res.innerHTML='<div class="rev-loading" style="padding:30px 0"><div class="rev-spin"></div><div class="rev-loading-txt">ScolarIA recopie ton cours...</div><div class="rev-loading-sub">Environ 10 secondes</div></div>';
  try {
    var t = await mcTranscrire(scanImageData.full);
    var c = mcDepuisScan(t);
    closeScanCours();
    openMesCours(c.id);
    toast('Cours sauvegardé dans « Mes cours »');
  } catch(e) {
    res.innerHTML='<div class="rev-err-box">'+esc(e.message)+'<br><button onclick="scanTranscrire()">Réessayer</button></div>';
    if(acts)acts.style.display='block';
  }
}
/* Galerie : une photo -> choix (transcrire, fiche, flashcards) ; plusieurs -> un cours de plusieurs pages */
function scanFichiers(files) {
  if (!files || !files.length) return;
  if (files.length > 1) scanTranscrirePlusieurs(files); else handleScanFile(files[0]);
}
async function scanTranscrirePlusieurs(files) {
  files = Array.prototype.slice.call(files).filter(function(f) { return /^image\//.test(f.type); });
  var res = document.getElementById('scan-result'), c = null, erreur = '';
  for (var i = 0; i < files.length; i++) {
    res.innerHTML = '<div class="rev-loading" style="padding:30px 0"><div class="rev-spin"></div><div class="rev-loading-txt">ScolarIA recopie la page ' + (i + 1) + ' / ' + files.length + '…</div><div class="rev-loading-sub">Environ 10 secondes par page</div></div>';
    try {
      var dataUrl = await imageReduiteP(files[i]);
      if (!dataUrl) throw new Error('Image illisible');
      var t = await mcTranscrire(dataUrl);
      if (!c) c = mcDepuisScan(t);
      else { c = mcGet(c.id); var pages = mcPagesDe(c); pages.push(mcMd(t.texte)); mcFixerPages(c, pages); mcPut(c); }
    } catch(e) { erreur = e.message; }
  }
  if (!c) {
    res.innerHTML = '<div class="rev-err-box">' + esc(erreur || 'Aucune image lisible') + '</div>';
    var ch = document.getElementById('scan-choice'); if (ch) ch.style.display = 'grid';
    return;
  }
  closeScanCours();
  openMesCours(c.id);
  toast('Cours de ' + mcPagesDe(mcGet(c.id)).length + ' pages sauvegardé' + (erreur ? ' (une photo n\'a pas pu être lue)' : ''), 3500);
}
