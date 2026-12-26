/* ScolarIA — js/fusion.js
   Fusion des données du téléphone et du cloud, élément par élément (aucun accès réseau ici).
   Chargé par scolaria-home-v2.html, dans l'ordre des <script> (une ligne exécutée au chargement
   ne peut utiliser que les fonctions des fichiers chargés AVANT celui-ci). */

/* ══ FUSION A TROIS ══
   On compare trois versions : le telephone (l), le cloud (r) et la derniere version COMMUNE aux
   deux (la « base », gardee dans sk__base sous forme d'empreintes courtes) :
   - change d'un seul cote            → on garde ce changement (ajout, modification OU suppression) ;
   - supprime d'un cote, modifie de l'autre → on garde l'element ;
   - modifie des deux cotes           → le telephone gagne ; pour un cours, l'autre version est
                                        gardee en copie (jamais de texte perdu) ; pour un paquet de
                                        flashcards, la reponse la plus recente de chaque carte ;
   - base inconnue                    → on ne supprime rien, on garde tout. */

/* listes d'objets { id } ; valeur = ou vont les elements presents seulement sur le telephone */
var FUSION_LISTES = { sk_dv: 'fin', sk_cours: 'debut', sk_cahiers: 'fin', sk_decks: 'debut', sk_hist: 'debut', sk_ctrl: 'fin' };
var FUSION_OBJETS = { sk_prof: 1, sk_ann_seen: 1 };                                /* fusion champ par champ */
var FUSION_COMPTEURS = { sk_fiche_count: 1, sk_flash_stats: 1, sk_quiz_stats: 1 }; /* les progres s'additionnent */

function _fuJson(s) { try { return JSON.parse(s); } catch(e) { return undefined; } }
function _fuObjet(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function _fuListe(s) {
  if (s === null) return [];
  var t = _fuJson(s);
  return Array.isArray(t) && t.every(function(x) { return _fuObjet(x) && x.id !== undefined; }) ? t : null;
}
/* empreinte courte d'un texte (longueur + 2 hachages de 32 bits) */
function _fuEmpreinte(s) {
  var a = 5381, b = 52711;
  for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 33) ^ c; a |= 0; b |= 0; }
  return s.length.toString(36) + '.' + (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
/* Un cours est compare sur son TEXTE : ouvrir un cours sur une tablette refait les pages
   (ecran plus large) sans que l'eleve ait rien change. */
function _fuEmpreinteItem(k, x) {
  return _fuEmpreinte(k === 'sk_cours'
    ? JSON.stringify([x.titre || '', x.mat || '', x.cahier || '', String(x.texte || '').replace(/[\s-]+/g, '')])
    : JSON.stringify(x));
}

/* Empreintes d'une version complete ({ cle: valeur texte }) : c'est la « base » */
function fusionBase(donnees) {
  var base = {};
  Object.keys(donnees).forEach(function(k) {
    var v = donnees[k];
    if (k.indexOf('sk_') !== 0 || k.indexOf('sk__') === 0 || typeof v !== 'string') return;
    if (FUSION_COMPTEURS[k]) { base[k] = v; return; }
    var l = FUSION_LISTES[k] ? _fuListe(v) : null, o = FUSION_OBJETS[k] ? _fuJson(v) : null, m = {};
    if (l) { l.forEach(function(x) { m[x.id] = _fuEmpreinteItem(k, x); }); base[k] = m; }
    else if (_fuObjet(o)) { Object.keys(o).forEach(function(c) { m[c] = _fuEmpreinte(JSON.stringify(o[c])); }); base[k] = m; }
    else base[k] = _fuEmpreinte(v);
  });
  return base;
}

/* l, r : valeur (texte) sur le telephone / dans le cloud, null si absente. Renvoie la valeur fusionnee. */
function fusionCle(k, l, r, b) {
  if (l === r) return r;
  if (k === 'sk_streak') return l !== null ? l : r;   /* recalcule a partir des sk_day_ */
  if (FUSION_COMPTEURS[k]) return _fuCompteur(l, r, b);
  if (FUSION_LISTES[k]) {
    var L = _fuListe(l), R = _fuListe(r);
    if (!R) return L ? l : r;
    if (!L) return r;
    return _fuTexte(_fuFusionListe(k, L, R, _fuObjet(b) ? b : {}), L, R, l, r);
  }
  if (FUSION_OBJETS[k]) {
    var ol = l === null ? {} : _fuJson(l), or = r === null ? {} : _fuJson(r);
    if (!_fuObjet(or)) return _fuObjet(ol) ? l : r;
    if (!_fuObjet(ol)) return r;
    return _fuTexte(_fuFusionObjet(ol, or, _fuObjet(b) ? b : {}), ol, or, l, r);
  }
  var hl = l === null ? undefined : _fuEmpreinte(l), hr = r === null ? undefined : _fuEmpreinte(r);
  if (hl === b) return r;
  if (hr === b) return l;
  return l !== null ? l : r;
}
/* rend le texte d'origine quand rien n'a change (pour ne pas renvoyer pour rien) */
function _fuTexte(res, L, R, l, r) {
  var s = JSON.stringify(res);
  if (r !== null && s === JSON.stringify(R)) return r;
  if (r === null && (s === '[]' || s === '{}')) return null;
  return s === JSON.stringify(L) && l !== null ? l : s;
}
function _fuCompteur(l, r, b) {
  var L = l === null ? 0 : _fuJson(l), R = r === null ? 0 : _fuJson(r), B = b === undefined ? undefined : _fuJson(b);
  var calc = function(x, y, z) { x = +x || 0; y = +y || 0; return b === undefined ? Math.max(x, y) : Math.max(0, x + y - (+z || 0)); };
  if (r === null && l === b) return null;
  if (!_fuObjet(L) && !_fuObjet(R)) return String(calc(L, R, B));
  var res = {};
  Object.keys(Object.assign({}, _fuObjet(R) ? R : {}, _fuObjet(L) ? L : {})).forEach(function(c) { res[c] = calc(L && L[c], R && R[c], B && B[c]); });
  return JSON.stringify(res);
}
function _fuFusionObjet(L, R, b) {
  var res = {};
  Object.keys(Object.assign({}, R, L)).forEach(function(c) {
    var hl = c in L ? _fuEmpreinte(JSON.stringify(L[c])) : undefined, hr = c in R ? _fuEmpreinte(JSON.stringify(R[c])) : undefined;
    var src = hl === hr || hl === b[c] ? R : hr === b[c] ? L : (c in L ? L : R);
    if (c in src) res[c] = src[c];
  });
  return res;
}
var _fuNum = 0;
function _fuNouvelId(k) { var n = Date.now() + (++_fuNum); return k === 'sk_dv' || k === 'sk_decks' || k === 'sk_hist' ? n : (k === 'sk_cours' ? 'm' : k === 'sk_ctrl' ? 'c' : 'k') + n; }
/* Paquet revise sur deux appareils : pour chaque carte, la reponse la plus recente gagne */
function _fuPaquet(y, x) {
  if (!Array.isArray(y.cards) || !Array.isArray(x.cards)) return y;
  return Object.assign({}, y, { cards: y.cards.map(function(c, i) {
    var a = x.cards[i];
    return c && a && a.q === c.q && a.a === c.a && (+a.vu || 0) > (+c.vu || 0) ? a : c;
  }) });
}
function _fuFusionListe(k, L, R, b) {
  var parId = {}, vus = {}, res = [], plus = [];
  L.forEach(function(x) { parId[x.id] = x; });
  R.forEach(function(x) {
    var y = parId[x.id], hr = _fuEmpreinteItem(k, x), hb = b[x.id];
    vus[x.id] = 1;
    if (!y) { if (hb !== hr) res.push(x); return; }                       /* supprime ici (hb === hr) ou ajoute ailleurs */
    var hl = _fuEmpreinteItem(k, y);
    if (hl === hr) { res.push((+y.maj || 0) > (+x.maj || 0) ? y : x); return; }
    if (hl === hb) { res.push(x); return; }
    if (hr === hb) { res.push(y); return; }
    /* change des deux cotes */
    if (k === 'sk_cours') {
      var recent = (+y.maj || 0) >= (+x.maj || 0) ? y : x, autre = recent === y ? x : y;
      res.push(recent);
      plus.push(Object.assign({}, autre, { id: _fuNouvelId(k), titre: (autre.titre || 'Cours') + ' (copie d\'un autre appareil)' }));
    } else if (k === 'sk_dv' && hb === undefined && (x.mat !== y.mat || x.desc !== y.desc)) {
      /* anciens numeros 1, 2, 3… : deux devoirs differents peuvent porter le meme → on garde les deux */
      res.push(x);
      plus.push(Object.assign({}, y, { id: _fuNouvelId(k) }));
    } else res.push(k === 'sk_decks' ? _fuPaquet(y, x) : y);
  });
  L.forEach(function(x) { if (!vus[x.id] && b[x.id] !== _fuEmpreinteItem(k, x)) plus.push(x); });   /* sinon : supprime ailleurs */
  res = FUSION_LISTES[k] === 'debut' ? plus.concat(res) : res.concat(plus);
  if (k === 'sk_hist' && plus.length) res.sort(function(x, y) { return (+y.id || 0) - (+x.id || 0); });
  return res;
}
