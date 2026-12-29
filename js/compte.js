/* ScolarIA — js/compte.js
   Compte Supabase : connexion / inscription, synchro cloud sans perte, onboarding,
   démarrage de session, mode hors connexion.
   Chargé par scolaria-home-v2.html, dans l'ordre des <script> (une ligne exécutée au chargement
   ne peut utiliser que les fonctions des fichiers chargés AVANT celui-ci). */

/* ══ SUPABASE AUTH + SYNC ══ */
/* Si la librairie Supabase n'a pas pu se charger (hors ligne, CDN bloque), l'app
   demarre quand meme avec les donnees du telephone (voir _demarrageHorsLigne). */
var _supa = (typeof supabase !== 'undefined') ? supabase.createClient(
  'https://vefnkztjmodchvmspukh.supabase.co',
  'sb_publishable_OVVDWsvA2-0dJuTdQREYVw_kSiTu7Ge'
) : null;
var currentUser = null;
var _syncTimer  = null;
var _appDemarre = false;   /* initApp deja lance : un simple renouvellement de session ne recharge plus rien */

var SYNC_KEYS = [
  'sk_dv','sk_prof','sk_decks','sk_hist','sk_chat',
  'sk_fiche_count','sk_flash_stats','sk_quiz_stats','sk_streak','sk_ctrl','sk_cours','sk_cahiers','sk_ann_seen'
];

/* ── Sync ──
   sk__modif = date de la derniere modification locale ; sk__envoi = date de la derniere
   version bien enregistree dans le cloud. sk__modif > sk__envoi : des changements ne sont
   pas encore dans le cloud (hors ligne, app fermee trop vite, erreur reseau...) : le cloud
   ne doit JAMAIS les ecraser. Le cloud garde __modif = numero de sa version.
   sk__base = empreintes de la version sk__envoi : permet de fusionner element par element quand
   un autre appareil a aussi enregistre (js/fusion.js). sk__proprio = compte a qui sont ces donnees.
   (cles sk__ = techniques, jamais copiees depuis le cloud) */
function _syncNum(k) { return +(localStorage.getItem(k) || 0) || 0; }
function _syncEnAttente() { return _syncNum('sk__modif') > _syncNum('sk__envoi'); }
function scheduleSync() {
  /* toujours > derniere version connue, meme si l'horloge d'un autre appareil etait en avance */
  var m = Math.max(Date.now(), _syncNum('sk__envoi') + 1, _syncNum('sk__modif') + 1);
  try { localStorage.setItem('sk__modif', String(m)); } catch(e) {}
  if (!currentUser) return;
  clearTimeout(_syncTimer);
  _syncTimer = setTimeout(syncToCloud, 3000);
}

/* ── Donnees rattachees a UN compte ──
   sk__proprio = identifiant du compte a qui sont les donnees du telephone. Si un AUTRE eleve se
   connecte (session du premier expiree), ses donnees ne sont ni montrees ni envoyees : elles sont
   retirees, ou mises de cote (sk__isole_<compte>) si elles n'etaient pas encore dans le cloud. */
function _syncPret(uid) {
  return !!(_supa && currentUser && (!uid || currentUser.id === uid) && localStorage.getItem('sk__proprio') === currentUser.id);
}
function _clesEleve() {
  return Object.keys(localStorage).filter(function(k) { return k.indexOf('sk_') === 0 && k !== 'sk_theme' && k.indexOf('sk__isole_') !== 0; });
}
function _isolerDonnees(id) {
  var garde = _syncEnAttente() ? {} : null;
  _clesEleve().forEach(function(k) { if (garde) garde[k] = localStorage.getItem(k); localStorage.removeItem(k); });
  if (garde) { try { localStorage.setItem('sk__isole_' + id, JSON.stringify(garde)); } catch(e) {} }
  try { if ('caches' in window) caches.delete('scolaria-data').catch(function() {}); } catch(e) {}   /* rappels de controles */
}
/* renvoie true si les donnees du telephone ont change de proprietaire */
function _verifierProprio(user) {
  var p = localStorage.getItem('sk__proprio'), change = false;
  if (p === user.id) return false;
  if (p) { _isolerDonnees(p); change = true; }
  else if (window._fbConnexion && SYNC_KEYS.some(function(k) { return localStorage.getItem(k) !== null; })) {
    /* donnees d'avant cette version : on ne sait pas a qui elles sont, on demande */
    var prof = _fuJson(localStorage.getItem('sk_prof')) || {};
    if (!confirm('Ce téléphone contient déjà des cours et devoirs' + (prof.prenom ? ' de « ' + prof.prenom + ' »' : '') + '. Sont-ils à toi ?\n\nOK : on les garde dans ton compte.\nAnnuler : ils sont retirés, tu ne verras que les tiens.')) {
      _isolerDonnees('inconnu'); change = true;
    }
  }
  var cle = 'sk__isole_' + user.id, repris = _fuJson(localStorage.getItem(cle));
  if (_fuObjet(repris)) {
    localStorage.removeItem(cle);
    Object.keys(repris).forEach(function(k) { try { localStorage.setItem(k, repris[k]); } catch(e) {} });
  }
  try { localStorage.setItem('sk__proprio', user.id); } catch(e) {}
  return change;
}

/* ── Acces au cloud ── */
/* un reseau fige ne doit pas bloquer la file : au bout de 20 s, c'est un echec (on reessaiera) */
function _syncDelai(p) {
  var t;
  return Promise.race([p, new Promise(function(_, non) { t = setTimeout(function() { non(new Error('le cloud ne répond pas')); }, 20000); })])
    .finally(function() { clearTimeout(t); });
}
function _syncDonnees() {
  var data = { __modif: _syncNum('sk__modif') };
  SYNC_KEYS.concat(Object.keys(localStorage).filter(function(k) { return k.indexOf('sk_day_') === 0; }))
    .forEach(function(k) { var v = localStorage.getItem(k); if (v !== null) data[k] = v; });
  return data;
}
function _syncNoterBase(data, version) {
  /* le cloud a change de version : les envois restes sans reponse ne peuvent plus y arriver */
  if (version !== _syncNum('sk__envoi')) localStorage.removeItem('sk__tente');
  try { localStorage.setItem('sk__appareils', JSON.stringify(_fuObjet(data.__appareils) ? data.__appareils : {})); } catch(e) {}
  try { localStorage.setItem('sk__envoi', String(version)); } catch(e) {}
  try { localStorage.setItem('sk__base', JSON.stringify(fusionBase(data))); }
  catch(e) { localStorage.removeItem('sk__base'); }   /* sans base : la fusion garde tout */
}
/* ── Envoi dont la reponse s'est perdue (reseau coupe) ──
   Le cloud a peut-etre enregistre, sans que le telephone le sache. Avant chaque envoi, sk__tente
   garde donc { version: empreintes }, et le cloud note dans __appareils la derniere version recue
   de chaque appareil (elle y reste quand un autre appareil enregistre ensuite). A la lecture
   suivante, on sait si l'envoi est arrive : c'est alors LUI la version commune pour la fusion. */
function _syncAppareil() {
  var id = localStorage.getItem('sk__appareil');
  if (!id) {
    id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { localStorage.setItem('sk__appareil', id); } catch(e) {}
  }
  return id;
}
function _syncNoterTente(data) {
  var vus = _fuJson(localStorage.getItem('sk__appareils')), t = _fuJson(localStorage.getItem('sk__tente'));
  if (!_fuObjet(vus)) vus = {};
  if (!_fuObjet(t)) t = {};
  vus[_syncAppareil()] = data.__modif;
  data.__appareils = {};   /* les 10 appareils les plus recents suffisent */
  Object.keys(vus).sort(function(a, b) { return vus[b] - vus[a]; }).slice(0, 10).forEach(function(a) { data.__appareils[a] = vus[a]; });
  t[data.__modif] = fusionBase(data);
  Object.keys(t).sort(function(a, b) { return b - a; }).slice(5).forEach(function(v) { delete t[v]; });
  try { localStorage.setItem('sk__tente', JSON.stringify(t)); } catch(e) {}
}
/* empreintes de l'envoi sans reponse que le cloud a bien recu ; undefined s'il n'y en a pas */
function _syncTenteRecue(lu) {
  var t = _fuJson(localStorage.getItem('sk__tente')), vus = lu.data.__appareils;
  return _fuObjet(t) && _fuObjet(vus) ? t[vus[_syncAppareil()]] : undefined;
}
/* → { data, version } ; null si le compte n'a encore rien ; leve une erreur si la lecture echoue
   (supabase-js ne leve pas d'exception : l'erreur est dans le resultat) */
async function _cloudLire(uid) {
  var r = await _syncDelai(_supa.from('user_data').select('data').eq('user_id', uid).maybeSingle());
  if (r.error) throw new Error(r.error.message);
  if (!r.data) return null;
  var d = _fuObjet(r.data.data) ? r.data.data : {};
  return { data: d, version: d.__modif === undefined || d.__modif === null ? null : +d.__modif };
}
/* Ecrit SEULEMENT si le cloud est toujours a la version attendue → false si un autre appareil est
   passe entre-temps. version : nombre, null (ligne sans __modif), false (pas encore de ligne). */
async function _cloudEcrire(uid, data, version) {
  var t = _supa.from('user_data'), r;
  if (version === false) {
    r = await _syncDelai(t.insert({ user_id: uid, data: data }));
    if (r.error && r.error.code === '23505') return false;
    if (r.error) throw new Error(r.error.message);
    return true;
  }
  var q = t.update({ data: data }).eq('user_id', uid);
  q = version === null ? q.is('data->>__modif', null) : q.eq('data->>__modif', String(version));
  r = await _syncDelai(q.select('user_id'));
  if (r.error) throw new Error(r.error.message);
  return !!(r.data && r.data.length);
}

/* Fusionne ce qui vient du cloud dans le telephone (sans aucune attente : rien ne peut changer
   entre-temps). Renvoie les cles modifiees sur le telephone. */
function _syncFusionner(lu) {
  mcEnregistrer();   /* le texte du cours ouvert doit etre dans la comparaison */
  var local = _syncDonnees(), envoi = _syncNum('sk__envoi');
  var base = _syncTenteRecue(lu) || _fuJson(localStorage.getItem('sk__base'));
  if (!_fuObjet(base)) base = _syncEnAttente() || !envoi ? (envoi && envoi === lu.version ? fusionBase(lu.data) : {}) : fusionBase(local);
  var cles = {}, ecrire = {}, aEnvoyer = false;
  Object.keys(local).concat(Object.keys(lu.data)).forEach(function(k) { if (k.indexOf('sk_') === 0 && k.indexOf('sk__') !== 0) cles[k] = 1; });
  Object.keys(cles).forEach(function(k) {
    var l = k in local ? local[k] : null, r = typeof lu.data[k] === 'string' ? lu.data[k] : null;
    var m = fusionCle(k, l, r, base[k]);
    if (m !== l) ecrire[k] = m;
    if (m !== r && k !== 'sk_streak') aEnvoyer = true;
  });
  var liste = Object.keys(ecrire), poser = function(v) {
    liste.forEach(function(k) { localStorage.removeItem(k); });
    liste.forEach(function(k) { if (v(k) !== null) localStorage.setItem(k, v(k)); });
  };
  try { poser(function(k) { return ecrire[k]; }); }
  catch(e) {
    /* memoire pleine : tout ou rien (une fusion a moitie ecrite passerait pour des suppressions) */
    try { poser(function(k) { return k in local ? local[k] : null; }); } catch(e2) {}
    skMemoirePleine();
    var pleine = new Error('mémoire du téléphone pleine');
    pleine.sansReprise = true;   /* reessayer tout seul ne ferait que repeter le message */
    throw pleine;
  }
  var v = lu.version || 0;
  try { localStorage.setItem('sk__modif', String(aEnvoyer ? Math.max(Date.now(), v + 1, _syncNum('sk__modif')) : v)); } catch(e) {}
  _syncNoterBase(lu.data, v);
  if (liste.length) _syncRafraichir(liste);
  return liste;
}
/* L'app est ouverte : on relit a l'ecran ce qui vient de changer */
function _syncRafraichir(cles) {
  if (!_appDemarre) return;
  var a = function(k) { return cles.indexOf(k) !== -1; };
  if (a('sk_prof')) {
    if (!(_fuJson(localStorage.getItem('sk_prof')) || {}).prenom) { location.reload(); return; }   /* reinitialise ailleurs */
    loadProfile();
  }
  if (a('sk_dv')) loadDevoirs();
  if (a('sk_dv') || a('sk_ctrl')) renderDevoirs();
  if (a('sk_hist')) { renderHist(); renderFavs(); }
  if (a('sk_chat') && !_chatBusy && !_cq) {
    var h = _fuJson(localStorage.getItem('sk_chat')) || [];
    if (h.length) loadChatLS();
    else { chatHistory = []; var m = document.getElementById('chat-msgs'); if (m) m.innerHTML = _chatWelcomeHTML; resetShortcuts(); }
  }
  if (a('sk_decks')) renderRevDecks();
  if (a('sk_cours') || a('sk_cahiers')) mcRafraichir();
  if (a('sk_ctrl')) {
    vcUpdateHome(); vcCheckNow();
    if (vcCurId && document.getElementById('vc-modal').classList.contains('open')) vcShowDetail(vcCurId);
  }
  updateHomeStats();
  updateStreak();
  updateHomeProgression();
}

/* Une seule synchro a la fois, dans l'ordre */
var _syncFile = Promise.resolve();
function _syncEnFile(f) { var p = _syncFile.then(f); _syncFile = p.catch(function() {}); return p; }

/* Envoi rate : on reessaie tout seul, de moins en moins souvent. Rien a faire en mode avion
   (« online » relancera) ni si un envoi est deja prevu (nouvelle modif). */
var SYNC_REPRISES = [5, 15, 30, 60, 120, 300];   /* secondes */
var _syncEchecs = 0;
function _syncReprise(e) {
  if (e && e.sansReprise) return;
  if (_syncTimer || navigator.onLine === false || !_syncPret() || !_syncEnAttente()) return;
  _syncTimer = setTimeout(syncToCloud, SYNC_REPRISES[Math.min(_syncEchecs++, SYNC_REPRISES.length - 1)] * 1000);
}

function syncToCloud() {
  clearTimeout(_syncTimer); _syncTimer = null;
  if (!_syncPret()) return Promise.resolve(false);
  return _syncEnFile(async function() {
    try {
      var ok = await _syncEnvoyer();
      if (ok) _syncEchecs = 0; else _syncReprise();
      return ok;
    }
    catch(e) { console.warn('syncToCloud échoué:', e.message); _syncReprise(e); return false; }
  });
}
async function _syncEnvoyer() {
  if (!_syncPret()) return false;
  var uid = currentUser.id, version = _syncNum('sk__envoi') || undefined;
  /* 1er essai sans relire le cloud (cas normal : une seule requete). Refuse = un autre appareil a
     enregistre entre-temps : on relit, on fusionne, et on recommence. Apres un envoi reste sans
     reponse (sk__tente), on relit d'abord : il est peut-etre arrive. */
  for (var essai = 0; essai < 5; essai++) {
    var reset = localStorage.getItem('sk__reset');
    if (!reset && (version === undefined || essai > 0 || localStorage.getItem('sk__tente'))) {
      var lu = await _cloudLire(uid);
      if (!_syncPret(uid)) return false;
      if (localStorage.getItem('sk__reset')) continue;   /* reinitialise pendant la lecture : ne rien remettre */
      if (lu) _syncFusionner(lu);
      version = lu ? lu.version : false;
    }
    if (!_syncEnAttente()) return true;
    mcEnregistrer();
    var data = _syncDonnees(), ok = true;
    if (reset) {   /* « Reinitialiser » : le cloud est remplace, surtout pas fusionne */
      var r = await _syncDelai(_supa.from('user_data').upsert({ user_id: uid, data: data }, { onConflict: 'user_id' }));
      if (r.error) throw new Error(r.error.message);
    } else {
      _syncNoterTente(data);
      ok = await _cloudEcrire(uid, data, version);
    }
    if (!_syncPret(uid)) return false;
    if (ok) {
      /* une modif faite pendant l'envoi garde sk__modif > sk__envoi : elle partira au prochain envoi */
      if (reset) localStorage.removeItem('sk__reset');
      _syncNoterBase(data, data.__modif);
      return true;
    }
  }
  return false;
}

/* → { ok: le cloud a bien ete lu, recu: des donnees ont change sur le telephone }.
   ok = false ne veut PAS dire « compte vide » : ne rien proposer qui ecrase le compte. */
function syncFromCloud() {
  if (!_syncPret()) return Promise.resolve({ ok: false, recu: false });
  return _syncEnFile(async function() {
    var uid = currentUser && currentUser.id, recu = false;
    try {
      if (!localStorage.getItem('sk__reset')) {
        var lu = await _cloudLire(uid);
        if (!_syncPret(uid)) return { ok: false, recu: false };
        /* « Reinitialiser » pendant cette lecture : ce qui a ete lu ne doit pas revenir (l'envoi suit) */
        if (localStorage.getItem('sk__reset')) return { ok: false, recu: false };
        /* deja a jour (rien de nouveau dans le cloud) : on ne reecrit rien */
        if (lu && lu.version && lu.version === _syncNum('sk__envoi')) { if (!localStorage.getItem('sk__base')) _syncNoterBase(lu.data, lu.version); }
        else if (lu) recu = _syncFusionner(lu).length > 0;
      } else if (!(await _syncEnvoyer())) { _syncReprise(); return { ok: false, recu: false }; }
    } catch(e) {
      console.warn('syncFromCloud échoué:', e.message);
      _syncReprise(e);
      return { ok: false, recu: false };
    }
    if (_syncEnAttente()) {
      try { if (!(await _syncEnvoyer())) _syncReprise(); }
      catch(e) { console.warn('syncToCloud échoué:', e.message); _syncReprise(e); }
    }
    return { ok: true, recu: recu };
  });
}

/* Retour dans l'app (ou du reseau) : un autre appareil a-t-il enregistre quelque chose ?
   On ne lit d'abord que le numero de version (quelques octets). */
var _syncVuLe = 0;
async function _syncAuRetour() {
  if (!_syncPret() || !_appDemarre) return;
  if (_syncEnAttente()) await syncToCloud();
  if (Date.now() - _syncVuLe < 5000 || !_syncPret()) return;
  _syncVuLe = Date.now();
  try {
    var r = await _syncDelai(_supa.from('user_data').select('version:data->>__modif').eq('user_id', currentUser.id).maybeSingle());
    if (!r.error && r.data && (+r.data.version || 0) !== _syncNum('sk__envoi')) await syncFromCloud();
  } catch(e) {}
}
/* Envoi immediat quand on quitte l'app (Android peut la geler avant les 3 s) */
document.addEventListener('visibilitychange', function() {
  if (!document.hidden) _syncAuRetour();
  else if (_syncEnAttente()) syncToCloud();
});
window.addEventListener('online', function() { _syncEchecs = 0; _syncAuRetour(); });

/* « Réinitialiser toutes mes données » : efface le telephone ET le cloud
   (avant : seul le telephone etait vide, et le cloud remettait tout a la connexion suivante) */
async function resetDonnees() {
  if (!confirm('Effacer TOUTES tes données ScolarIA (devoirs, cours, flashcards, historique, contrôles…) sur ce téléphone et dans ton compte ? C\'est définitif.')) return;
  _mc.cours = null;   /* un cours ouvert ne doit pas se reenregistrer */
  var modif = Math.max(Date.now(), _syncNum('sk__modif'), _syncNum('sk__envoi')) + 1;
  _clesEleve().forEach(function(k) { if (k !== 'sk__proprio') localStorage.removeItem(k); });
  try { localStorage.setItem('sk__modif', String(modif)); localStorage.setItem('sk__reset', '1'); } catch(e) {}
  if (currentUser) await syncToCloud();
  try { if ('caches' in window) await caches.delete('scolaria-data'); } catch(e) {}
  location.reload();
}

/* ── Messages d'erreur Supabase → français ── */
function _supaErrMsg(msg) {
  if (!msg) return 'Une erreur est survenue.';
  if (msg.indexOf('already registered') !== -1 || msg.indexOf('already been registered') !== -1) return 'Cet email est déjà utilisé.';
  if (msg.indexOf('Password should be at least') !== -1) return 'Mot de passe trop court (6 caractères minimum).';
  if (msg.indexOf('Invalid login credentials') !== -1 || msg.indexOf('invalid_credentials') !== -1) return 'Email ou mot de passe incorrect.';
  if (msg.indexOf('User not found') !== -1) return 'Aucun compte avec cet email.';
  if (msg.indexOf('invalid email') !== -1 || msg.indexOf('Invalid email') !== -1) return 'Adresse email invalide.';
  if (msg.indexOf('Too many') !== -1 || msg.indexOf('rate limit') !== -1) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if (/network|fetch/i.test(msg)) return 'Erreur réseau. Vérifie ta connexion.';
  if (/different from the old/i.test(msg)) return 'Choisis un mot de passe différent de l\'ancien.';
  if (/weak|easy to guess|should contain/i.test(msg)) return 'Mot de passe trop facile à deviner : choisis-en un plus long, avec des chiffres.';
  if (/not confirmed/i.test(msg)) return 'Confirme d\'abord ton adresse avec le lien reçu par email.';
  if (/validate email|email address/i.test(msg)) return 'Adresse email invalide.';
  if (/security purposes/i.test(msg)) return 'Trop de tentatives. Réessaie dans une minute.';
  if (/reauthentication|session|jwt|token/i.test(msg)) return 'Ta session a expiré : déconnecte-toi puis reconnecte-toi.';
  console.warn('Supabase :', msg);   /* detail technique : pour nous, pas pour l'eleve */
  return 'Une erreur est survenue. Réessaie dans un instant.';
}

/* ── Helpers UI ── */
function _fbSetLoading(on) {
  var sub = document.getElementById('fb-submit');
  if (sub) { sub.disabled = on; sub.textContent = on ? 'Chargement…' : (window._fbMode === 'register' ? 'Créer le compte' : 'Se connecter'); }
}

function _fbShowErr(msg) {
  var el = document.getElementById('fb-login-err');
  if (!el) return;
  el.textContent = typeof msg === 'string' ? msg : _supaErrMsg((msg && msg.message) || '');
  el.style.color = '';
  el.style.display = 'block';
}

function _fbHideErr() {
  var el = document.getElementById('fb-login-err');
  if (el) el.style.display = 'none';
}

/* ── Afficher/cacher le mot de passe ── */
function togglePwVis(inputId, btn) {
  var inp = document.getElementById(inputId);
  if (!inp) return;
  var show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  btn.innerHTML = show
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
}

/* ── Mode connexion / inscription ── */
window._fbMode = 'login';
function switchFbMode(mode) {
  window._fbMode = mode;
  document.getElementById('fb-tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('fb-tab-reg').classList.toggle('active', mode === 'register');
  var pass2  = document.getElementById('fb-pass2-wrap');
  var forgot = document.getElementById('fb-forgot');
  var sub    = document.getElementById('fb-submit');
  if (pass2)  pass2.style.display  = mode === 'register' ? '' : 'none';
  if (forgot) forgot.style.display = mode === 'login'    ? '' : 'none';
  if (sub)    sub.textContent      = mode === 'register' ? 'Créer le compte' : 'Se connecter';
  _fbHideErr();
}

/* Le clavier du telephone ajoute souvent une espace au bout : on la signale au moment de CHOISIR un
   mot de passe (jamais retiree en cachette, sinon la connexion suivante est refusee) */
function mdpEspaces(p) { return p !== p.trim(); }
var MDP_ESPACES = 'Enlève l\'espace au début ou à la fin du mot de passe.';

/* ── Inscription / Connexion email+password ── */
async function submitFbAuth() {
  _fbHideErr();
  var email = (document.getElementById('fb-email').value || '').trim();
  var pass  = document.getElementById('fb-pass').value || '';
  if (!email || !pass) { _fbShowErr('Remplis tous les champs.'); return; }
  if (!_supa) { _fbShowErr('Connexion impossible : vérifie ta connexion internet puis recharge la page.'); return; }
  _fbSetLoading(true);

  if (window._fbMode === 'register') {
    var pass2 = document.getElementById('fb-pass2').value || '';
    if (mdpEspaces(pass)) { _fbSetLoading(false); _fbShowErr(MDP_ESPACES); return; }
    if (pass !== pass2) { _fbSetLoading(false); _fbShowErr('Les mots de passe ne correspondent pas.'); return; }
    var res = await _supa.auth.signUp({ email: email, password: pass });
    if (res.error) { _fbSetLoading(false); _fbShowErr(res.error); return; }
    /* Supabase envoie un email de confirmation — informer l'utilisateur */
    var el = document.getElementById('fb-login-err');
    if (el) { el.textContent = 'Compte créé ! Vérifie ton email pour confirmer.'; el.style.color = 'var(--success)'; el.style.display = 'block'; }
    _fbSetLoading(false);
  } else {
    window._fbConnexion = true;   /* connexion par le formulaire (et non session retrouvee) */
    var res = await _supa.auth.signInWithPassword({ email: email, password: pass });
    if (res.error) {
      _fbSetLoading(false);
      _fbShowErr(mdpEspaces(pass) && /invalid/i.test(res.error.message || '') ? 'Email ou mot de passe incorrect. Il y a une espace au début ou à la fin : essaie sans.' : res.error);
      return;
    }
    /* onAuthStateChange va prendre le relais */
  }
}


/* ── Déconnexion ── */
/* opts.compteSupprime : le compte vient d'etre supprime, on efface tout SANS rien renvoyer au cloud */
var _deconnexion = false;   /* deconnexion voulue : pas de bandeau « reconnecte-toi » */
async function logout(opts) {
  var supprime = !!(opts && opts.compteSupprime);
  /* changements pas encore dans le cloud : on les envoie avant de tout effacer */
  if (!supprime && currentUser && _syncEnAttente()) await syncToCloud();
  if (!supprime && _syncEnAttente() && !confirm('Tes dernières modifications ne sont pas encore sauvegardées dans ton compte (pas de connexion). Te déconnecter quand même ? Elles seront perdues.')) return;
  _deconnexion = true;
  /* compte supprime : sa session n'existe plus sur le serveur, on l'oublie seulement ici */
  if (_supa) { try { await _supa.auth.signOut(supprime ? { scope: 'local' } : undefined); } catch(e) {} }
  /* Plus de rappels de controles pour ce compte : copie du service worker + verif en arriere-plan */
  try { if ('caches' in window) await caches.delete('scolaria-data'); } catch(e) {}
  try {
    if ('serviceWorker' in navigator) {
      var reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.periodicSync) await reg.periodicSync.unregister('ctrl-reminders');
    }
  } catch(e) {}
  /* gardes : le theme, et les modifs non envoyees d'un AUTRE eleve qui partage ce telephone */
  var garde = {};
  Object.keys(localStorage).forEach(function(k) { if (k === 'sk_theme' || k.indexOf('sk__isole_') === 0) garde[k] = localStorage.getItem(k); });
  localStorage.clear();
  Object.keys(garde).forEach(function(k) { localStorage.setItem(k, garde[k]); });
  if (supprime) { try { sessionStorage.setItem('scolaria_msg', 'Ton compte et toutes tes données ont été supprimés.'); } catch(e) {} }
  window.location.reload();
}

/* ── Supprimer mon compte (RGPD : droit a l'effacement, eleves mineurs) ──
   Efface les donnees du cloud (user_data) ET le compte via l'Edge Function « supprimer-compte »
   (la cle service reste cote serveur), puis tout ce qui est sur le telephone. Le mot de passe
   est redemande : un telephone prete ou laisse ouvert ne suffit pas a supprimer un compte. */
var SUPPR_URL = 'https://vefnkztjmodchvmspukh.supabase.co/functions/v1/supprimer-compte';
function openSupprCompte() {
  if (!currentUser || !_supa) {
    toast(navigator.onLine === false ? 'Il faut une connexion internet pour supprimer ton compte.' : 'Connecte-toi à ton compte pour pouvoir le supprimer.', 4000);
    return;
  }
  document.getElementById('suppr-email').textContent = currentUser.email || '';
  var p = document.getElementById('suppr-pass');
  p.value = ''; p.classList.remove('err');
  _supprMsg('');
  _supprBouton(false);
  document.getElementById('suppr-modal').classList.add('open');
}
function closeSupprCompte() { document.getElementById('suppr-modal').classList.remove('open'); }
/* message d'erreur ; champ du mot de passe en rouge si c'est lui le probleme */
function _supprMsg(t, champ) {
  var m = document.getElementById('suppr-msg');
  m.textContent = t; m.style.display = t ? 'block' : 'none';
  if (champ) document.getElementById('suppr-pass').classList.add('err');
}
function _supprBouton(occupe) {
  document.getElementById('suppr-btn').disabled = occupe;
  document.getElementById('suppr-btn-t').textContent = occupe ? 'Suppression…' : 'Supprimer';
}
async function supprimerCompte() {
  var mdp = document.getElementById('suppr-pass').value;
  if (!mdp) { _supprMsg('Entre ton mot de passe pour confirmer.', true); return; }
  if (!currentUser || !_supa) { _supprMsg('Tu n\'es plus connecté : reconnecte-toi puis réessaie.'); return; }
  if (navigator.onLine === false) { _supprMsg('Pas de connexion internet : réessaie quand tu as du réseau.'); return; }
  _supprMsg('');
  _supprBouton(true);
  try {
    /* 1. c'est bien l'eleve : on verifie son mot de passe */
    var v = await _supa.auth.signInWithPassword({ email: currentUser.email, password: mdp });
    if (v.error) throw new Error(/invalid login|invalid_credentials/i.test(v.error.message || '') ? 'Mot de passe incorrect.' : _supaErrMsg(v.error.message));
    var jeton = v.data && v.data.session && v.data.session.access_token;
    /* 2. suppression dans le cloud (donnees puis compte) */
    var r;
    try {
      r = await fetch(SUPPR_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + jeton }, body: '{}' });
    } catch(e) { throw new Error('Impossible de joindre ScolarIA. Vérifie ta connexion et réessaie.'); }
    var j = null; try { j = await r.json(); } catch(e) {}
    if (r.status === 404 && !(j && j.error)) throw new Error('La suppression de compte n\'est pas encore activée sur le serveur. Réessaie plus tard.');
    if (!r.ok || !j || !j.ok) throw new Error((j && j.error && j.error.message) || 'La suppression a échoué (erreur ' + r.status + '). Réessaie.');
  } catch(e) {
    _supprMsg(e.message, e.message === 'Mot de passe incorrect.');
    _supprBouton(false);
    return;
  }
  /* 3. le compte n'existe plus : plus aucun envoi vers le cloud, puis on efface le telephone */
  currentUser = null;
  clearTimeout(_syncTimer);
  await logout({ compteSupprime: true });
}
/* apres la suppression (la page a ete rechargee) : on le confirme a l'eleve */
document.addEventListener('DOMContentLoaded', function() {
  var m = null; try { m = sessionStorage.getItem('scolaria_msg'); sessionStorage.removeItem('scolaria_msg'); } catch(e) {}
  if (m) setTimeout(function() { toast(m, 6000); }, 600);
});

/* ── Mise à jour de l'avatar dans le drawer ── */
function _updateDrawerUser(user) {
  var info = document.getElementById('drawer-user-info');
  var sub  = document.getElementById('drawer-sub');
  if (!info || !user) return;
  var meta = (user.user_metadata) || {};
  var av = info.querySelector('.drawer-user-avatar');
  var nm = info.querySelector('.drawer-user-name');
  var em = info.querySelector('.drawer-user-email');
  if (av) { av.src = meta.avatar_url || meta.picture || ''; av.style.display = (meta.avatar_url || meta.picture) ? '' : 'none'; }
  if (nm) nm.textContent = meta.full_name || meta.name || 'Mon compte';
  if (em) em.textContent = user.email || '';
  info.style.display = 'block';
  if (sub) sub.style.display = 'none';
}

/* ══ ONBOARDING ══ */
var _obStep = 0;
var _obAnswers = { prenom:'', classe:'', objectif:'', avatar:'🎓' };
var _obSteps = [
  { type:'text',   mascot:'👋', q:'Comment tu t\'appelles ?',      sub:'Ton prénom pour personnaliser ScolarIA', placeholder:'Ton prénom…' },
  { type:'cards',  mascot:'🏫', q:'Tu es en quelle classe ?',       sub:'Choisis ton niveau', options:[
    { icon:'🟢', label:'6ème', val:'6ème' },
    { icon:'🔵', label:'5ème', val:'5ème' },
    { icon:'🟠', label:'4ème', val:'4ème' },
    { icon:'🔴', label:'3ème', val:'3ème' },
    { icon:'🟣', label:'2nde', val:'2nde' },
    { icon:'🟤', label:'1ère', val:'1ère' },
    { icon:'⚫', label:'Terminale', val:'Terminale' }
  ]},
  { type:'cards',  mascot:'🎯', q:'Quel est ton objectif ?',        sub:'On adapte ScolarIA pour toi', options:[
    { icon:'⭐', label:'Avoir de bonnes notes',   val:'bonnes-notes' },
    { icon:'📜', label:'Réussir le brevet',        val:'brevet' },
    { icon:'📈', label:'Me remettre à niveau',     val:'niveau' },
    { icon:'🚀', label:'Progresser chaque jour',   val:'progresser' }
  ]},
  { type:'avatar', mascot:'😎', q:'Choisis ton avatar',             sub:'Tu pourras le changer plus tard' },
  { type:'finish', mascot:'🎉', q:'',                                sub:'' }
];

function startOnboarding() {
  _obStep = 0;
  _obAnswers = { prenom:'', classe:'', objectif:'', avatar:'🎓' };
  var el = document.getElementById('onboarding');
  if (el) el.style.display = 'flex';
  _obRender();
}

function _obRender() {
  var step  = _obSteps[_obStep];
  var total = _obSteps.length - 1;
  var pct   = Math.round((_obStep / total) * 100);
  var fill  = document.getElementById('ob-bar-fill');
  var back  = document.getElementById('ob-back-btn');
  var btn   = document.getElementById('ob-next-btn');
  var body  = document.getElementById('ob-body');
  var foot  = document.getElementById('ob-footer');
  if (fill) fill.style.width = pct + '%';
  if (back) back.style.visibility = _obStep > 0 ? 'visible' : 'hidden';

  if (step.type === 'finish') {
    if (btn)  btn.style.display = 'none';
    if (foot) foot.style.display = 'none';
    body.innerHTML =
      '<div class="ob-finish-wrap">' +
        '<div class="ob-mascot">🎉</div>' +
        '<div class="ob-q">C\'est parti, ' + _esc(_obAnswers.prenom) + ' !</div>' +
        '<div class="ob-sub">Ton espace ScolarIA est prêt</div>' +
        '<button class="ob-btn ob-btn-primary" style="margin-top:20px;max-width:320px;width:100%" onclick="obFinish()">Commencer ScolarIA 🚀</button>' +
      '</div>';
    return;
  }

  if (foot) foot.style.display = '';
  if (btn)  btn.style.display  = '';

  var html = '<div class="ob-mascot">' + step.mascot + '</div>' +
             '<div class="ob-q">' + step.q + '</div>' +
             '<div class="ob-sub">' + step.sub + '</div>';

  if (step.type === 'text') {
    html += '<input class="ob-inp" id="ob-inp" type="text" placeholder="' + step.placeholder + '" maxlength="20" oninput="_obCheckBtn()" onkeydown="if(event.key===\'Enter\')obNext()">';
    body.innerHTML = html;
    var inp = document.getElementById('ob-inp');
    if (inp) { inp.value = _obAnswers.prenom; inp.focus(); }
    _obCheckBtn();
  } else if (step.type === 'cards') {
    html += '<div class="ob-cards' + (_obStep === 1 ? ' ob-cards-2' : '') + '">';
    var obLycee = NIVEAUX[_obAnswers.classe] && NIVEAUX[_obAnswers.classe].cycle === 'lycée';
    step.options.forEach(function(opt) {
      var sel = (_obStep === 1 ? _obAnswers.classe : _obAnswers.objectif) === opt.val;
      /* L'objectif "examen" devient le bac pour un lyceen */
      var lab = (opt.val === 'brevet' && obLycee) ? 'Réussir le bac' : opt.label;
      html += '<div class="ob-card' + (sel ? ' selected' : '') + '" onclick="_obSelectCard(this,\'' + opt.val + '\')">' +
        '<span class="ob-card-icon">' + opt.icon + '</span>' +
        '<span class="ob-card-label">' + lab + '</span>' +
        '<span class="ob-card-check">' + (sel ? '✓' : '') + '</span>' +
        '</div>';
    });
    html += '</div>';
    body.innerHTML = html;
    _obCheckBtn();
  } else if (step.type === 'avatar') {
    var avs = ['🎓','😎','🦊','🐼','🦁','🐸','🚀','⭐','🎮','🎵','⚽','🍕'];
    html += '<div class="ob-avatar-grid">';
    avs.forEach(function(av) {
      html += '<div class="ob-av' + (av === _obAnswers.avatar ? ' selected' : '') + '" onclick="_obSelectAv(this,\'' + av + '\')">' + av + '</div>';
    });
    html += '</div>';
    body.innerHTML = html;
    if (btn) { btn.disabled = false; }
  }
}

function _esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function _obCheckBtn() {
  var btn  = document.getElementById('ob-next-btn');
  var step = _obSteps[_obStep];
  if (!btn) return;
  if (step.type === 'text') {
    var v = (document.getElementById('ob-inp') || {}).value || '';
    btn.disabled = v.trim().length < 1;
  } else if (step.type === 'cards') {
    var val = _obStep === 1 ? _obAnswers.classe : _obAnswers.objectif;
    btn.disabled = !val;
  } else {
    btn.disabled = false;
  }
}

function _obSelectCard(el, val) {
  var cards = el.parentNode.querySelectorAll('.ob-card');
  cards.forEach(function(c) { c.classList.remove('selected'); c.querySelector('.ob-card-check').textContent = ''; });
  el.classList.add('selected');
  el.querySelector('.ob-card-check').textContent = '✓';
  if (_obStep === 1) _obAnswers.classe    = val;
  else               _obAnswers.objectif  = val;
  _obCheckBtn();
}

function _obSelectAv(el, av) {
  var avs = el.parentNode.querySelectorAll('.ob-av');
  avs.forEach(function(a) { a.classList.remove('selected'); });
  el.classList.add('selected');
  _obAnswers.avatar = av;
}

function obNext() {
  var step = _obSteps[_obStep];
  if (step.type === 'text') {
    var v = ((document.getElementById('ob-inp') || {}).value || '').trim();
    if (!v) return;
    _obAnswers.prenom = v;
  }
  _obStep++;
  _obRender();
}

function obBack() {
  if (_obStep > 0) { _obStep--; _obRender(); }
}

function obFinish() {
  userProfile.prenom   = _obAnswers.prenom;
  userProfile.classe   = _obAnswers.classe;
  userProfile.avatar   = _obAnswers.avatar;
  userProfile.objectif = _obAnswers.objectif;
  skEcrire('sk_prof', JSON.stringify(userProfile));
  scheduleSync();
  var el = document.getElementById('onboarding');
  if (el) el.style.display = 'none';
  initApp();
}

/* ── Session expiree, app ouverte ── bandeau ; les donnees restent sur le telephone et partiront
   apres la reconnexion (sk__modif > sk__envoi) */
function _sessionPerdue(oui) { document.body.classList.toggle('session-perdue', oui); }
function reconnexion() { mcEnregistrer(); location.reload(); }

/* ── Écoute des changements de session ── */
function _demarrerSession(user) {
  if (_verifierProprio(user) && _appDemarre) { location.reload(); return; }
  _updateDrawerUser(user);
  /* Jamais plus de 8 s d'attente du cloud (sans reseau, Supabase peut essayer longtemps de
     renouveler la session : l'app restait bloquee sur le logo). Hors ligne : pas d'attente du tout. */
  if (navigator.onLine === false) { _ouvrirApp('echec'); return; }
  var tard = setTimeout(function() { _ouvrirApp('lent'); }, 8000);
  syncFromCloud().then(function(r) {
    clearTimeout(tard);
    /* app deja ouverte (hors connexion ou reseau lent) : la fusion a deja rafraichi l'ecran */
    if (_appDemarre) { if (r.recu) toast('Tes données ont été mises à jour depuis ton compte'); }
    else _ouvrirApp(r.ok ? 'ok' : 'echec');
  });
}
/* etat : 'ok' (cloud lu), 'lent' ou 'echec'. Sans profil sur le telephone, l'accueil des nouveaux
   eleves n'est propose QUE si le cloud a vraiment ete lu : sinon le compte existe peut-etre. */
function _ouvrirApp(etat) {
  if (_appDemarre) return;
  var prof = _fuJson(localStorage.getItem('sk_prof'));
  var connu = !!(prof && prof.prenom);
  if (!connu && etat !== 'ok') { _ecranCloudAbsent(etat); return; }
  var overlay = document.getElementById('fb-login');
  if (overlay) overlay.style.display = 'none';
  if (connu) initApp(); else startOnboarding();
  _appDemarre = true;
}
function _ecranCloudAbsent(etat) {
  var st = document.getElementById('fb-login-status'), forms = document.getElementById('fb-auth-forms');
  if (forms) forms.style.display = 'none';
  if (!st) return;
  st.className = 'fb-cloud-absent';
  st.style.display = 'flex';
  st.innerHTML = '<b>' + (etat === 'lent' ? 'Ton compte met du temps à répondre…' : 'Impossible de charger tes données') + '</b>' +
    '<span>' + (etat === 'lent' ? 'L\'app s\'ouvrira toute seule dès qu\'elles arrivent.' : 'Elles ne sont pas effacées. Vérifie ta connexion internet, puis réessaie.') + '</span>' +
    '<button type="button" class="fb-submit" onclick="location.reload()">Réessayer</button>';
  window.addEventListener('online', function() { if (!_appDemarre) location.reload(); }, { once: true });
}
if (_supa) _supa.auth.onAuthStateChange(function(event, session) {
  if (session && session.user) {
    var memeCompte = currentUser && currentUser.id === session.user.id;
    currentUser = session.user;
    _sessionPerdue(false);
    /* TOKEN_REFRESHED (environ toutes les heures, et au retour dans l'app), USER_UPDATED... :
       surtout NE PAS recharger le cloud par-dessus le travail en cours (interro, cours, devoirs) */
    if (memeCompte && _appDemarre) return;
    /* recommandation Supabase : aucun appel Supabase directement dans ce callback ;
       et on attend que toute la page (modales en bas du fichier) soit chargee */
    setTimeout(function() {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { _demarrerSession(session.user); });
      else _demarrerSession(session.user);
    }, 0);
  } else {
    currentUser = null;
    if (_appDemarre) {   /* app deja ouverte : on y reste, mais plus rien ne part dans le compte */
      if (!_deconnexion && !_aSessionLocale()) _sessionPerdue(true);   /* reseau en panne : la session est gardee, rien a dire */
      return;
    }
    var status = document.getElementById('fb-login-status');
    var forms  = document.getElementById('fb-auth-forms');
    if (status) status.style.display = 'none';
    if (forms)  forms.style.display  = 'flex';
  }
});

/* ── Mode hors connexion ──
   Sans reseau, la session ne peut pas etre verifiee : au lieu d'un chargement sans fin,
   l'app s'ouvre avec les donnees du telephone (elles partiront dans le cloud au retour du reseau). */
function _aSessionLocale() {
  try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.+-auth-token$/.test(localStorage.key(i) || '')) return true; } catch(e) {}
  return false;
}
function _demarrageHorsLigne() {
  if (_appDemarre) return;
  var prof = null;
  try { prof = JSON.parse(localStorage.getItem('sk_prof') || 'null'); } catch(e) {}
  if (!prof || !prof.prenom) {
    var st = document.querySelector('#fb-login-status span');
    if (st && !_supa) st.textContent = 'Connexion impossible : vérifie ta connexion internet puis recharge la page.';
    return;
  }
  var overlay = document.getElementById('fb-login');
  if (overlay) overlay.style.display = 'none';
  initApp();
  _appDemarre = true;
  toast('Hors connexion : tes données restent sur ce téléphone', 4000);
}
if (!_supa) document.addEventListener('DOMContentLoaded', _demarrageHorsLigne);
else if (navigator.onLine === false) {
  /* mode avion : rien a attendre, on ouvre des que la page est chargee */
  var _hlDirect = function() { if (_aSessionLocale()) _demarrageHorsLigne(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _hlDirect);
  else _hlDirect();
}
else setTimeout(function() { if (_aSessionLocale()) _demarrageHorsLigne(); }, 6000);
