# PROMPT CLAUDE CODE — PROJET SCOLARIA

## Contexte du projet

Tu travailles sur **ScolarIA**, une application scolaire pour élèves français **du collège au lycée (6ème → Terminale)** développée par Gabriel. L'élève choisit sa classe et l'IA s'adapte (programme, façon de parler). Une version primaire est envisagée plus tard. C'est une **Single Page Application HTML** sans framework, sans build system — juste du HTML/CSS/JS pur. Cible : **smartphone Android (Chrome)**, installable en PWA. Toujours parler en français avec Gabriel.

**ScolarIA = une seule app** : `scolaria-home-v2.html`. L'ancienne idée de « modes » séparés (Langues, Sciences, Histoire…) est abandonnée ; ces fichiers sont dans `archive/` (non déployé, ne pas modifier, ne pas les remettre dans l'app sauf demande explicite).

### Fichiers
| Fichier | Rôle |
|---------|------|
| `scolaria-home-v2.html` | **L'app** : seulement le HTML (~1200 lignes : écrans, fenêtres) + les `<link>`/`<script>` ci-dessous. Servi par défaut (`index.html` / `vercel.json`). |
| `css/app.css` | Tous les styles de l'app (chercher « ── X ── »). |
| `js/*.js` | Le JavaScript, **un fichier par fonctionnalité**, chargé dans CET ordre : `base` (thème, navigation, bouton retour, esc/toast) → `devoirs` → `accueil` → `revisions` → `chat` (chat IA, interro du chat `cq*`, recherche 🌐) → `historique` → `niveau` (NIVEAUX, programmes 2026-2027) → `ia` (callGroq…, detectMat, correcteur) → `outils` (Pomodoro, calculatrice, conjugueur, moyenne, quiz vocal, scanner) → `cours` (Mes cours) → `veille` → `profil` (profil, série, progression) → `demarrage` (initApp) → `fusion` (fusion téléphone/cloud) → `compte` (Supabase, synchro, onboarding, hors connexion) → `annales`. Scripts classiques (pas de module) : toutes les fonctions restent globales. |
| `annales-data.js` | Banque d'exos type brevet (`window.ANNALES`, Maths + PC, 280 exos). Strings en "double quotes", SVG en backticks. Textes **avec les accents** (vérifié par les tests). **Chargé seulement à l'ouverture des Annales** (`annCharger()`), pas au démarrage. |
| `sons/` | Sonnerie du Pomodoro (`fanfare.mp3`, CC0, origine et format dans `DOCUMENTATION.md` § Sonneries). Format imposé par `poPiste()`. **Un son trouvé sur internet : vérifier que l'auteur est bien celui qui donne la licence.** |
| `reset-password.html` | Réinitialisation mot de passe (code OTP Supabase). |
| `manifest.json` + `sw.js` | PWA. Précache **tout ou rien** de `APP_FILES` (HTML, CSS, JS). **Bumper `CACHE` dans `sw.js`** quand on ajoute un fichier au précache. Une page servie depuis le cache prend aussi ses JS/CSS dans le cache (jamais deux versions mélangées). |
| `supabase/functions/groq-proxy/index.ts` | Edge Function qui relaie les appels IA vers Groq (clé côté serveur). Version durcie (oct. 2026) : seuls les élèves connectés (jeton de session vérifié), `max_tokens` ≤ 8000, outils limités. Modèles autorisés (`MODELES`) et **limite par élève et par jour** (`QUOTA_ELEVE`, 100 000 jetons estimés, table `ia_usage` créée par `supabase/sql/ia_usage.sql`). **Ne se déploie pas avec git push** : dashboard Supabase → Edge Functions → groq-proxy → coller le code → Deploy. |
| `supabase/functions/supprimer-compte/index.ts` | Edge Function **« Supprimer mon compte »** (RGPD) : vérifie le jeton de session de l'élève, efface sa ligne `user_data` puis son compte Auth (clé service fournie par Supabase, jamais dans l'app). Bouton Profil → Données → fenêtre `#suppr-modal` (mot de passe redemandé, `supprimerCompte()` dans `js/compte.js`), puis `logout({ compteSupprime: true })` (rien n'est renvoyé au cloud). **Déploiement manuel** comme groq-proxy (Verify JWT OFF). |
| `archive/` | Ancien projet (Langues, Sciences, anciens plans). Exclu du déploiement via `.vercelignore`. |
| `DOCUMENTATION.md` | Doc complète (architecture, connexions, fonctionnalités, données). |
| `CONTEXTE-PROMPT.md` | Prompt de contexte à copier-coller dans une autre IA. |
| `RECAP_SESSION.md` | **Objectifs / feuille de route** + checklist de session. |
| `tests/run.mjs` | **Tests automatiques** (164 tests, ~1 min, sans dépendance : Node + Chrome du PC, Supabase et IA simulés). `node tests/run.mjs` après CHAQUE modif. Non déployé (`.vercelignore`). Détail : `DOCUMENTATION.md` § 8 bis. |

### Connexions externes
- **Supabase** (`vefnkztjmodchvmspukh`) : auth email/mdp, sync cloud (table `user_data`), Edge Function `groq-proxy`. ⚠️ Projet gratuit : **mis en pause après ~7 jours d'inactivité** → connexion ET IA cassées. **Évité par la tâche GitHub Actions `.github/workflows/supabase-reveil.yml`** (requête quotidienne + vérif auth, proxy IA et fonction supprimer-compte ; si ça ne répond pas, la tâche échoue et GitHub envoie un e-mail). Si l'adresse `*.supabase.co` ne répond plus : dashboard Supabase → Restore project.
- **Groq** : jamais appelé en direct, toujours via `GROQ_PROXY` (`callGroq` / `callGroqStream`). Modèles dans `AI_TEXT_MODEL` / `AI_VISION_MODELS`. Si l'IA renvoie `model_not_found`, Groq a retiré le modèle : changer le nom là **et dans `MODELES` de `groq-proxy`** (à redéployer), sinon le proxy refuse le nouveau modèle (ce n'est pas un problème de clé).
- **Vercel** : redéploiement automatique à chaque `git push` sur `main`.

⚠️ **Ne JAMAIS écrire une clé Groq dans le code client.** Elle vit uniquement dans le secret Supabase `GROQ_API_KEY`.

---

## Niveau scolaire (6ème → Terminale)
- L'élève choisit sa classe (onboarding + profil, `userProfile.classe`). `getClasse()` la renvoie (défaut : 3ème).
- `NIVEAUX` (dans `js/niveau.js`) : pour chaque classe → cycle, examen, **façon de parler**, **programme officiel**.
- `niveauPrompt()` construit le bloc envoyé à l'IA ; `_withNiveau(messages)` l'ajoute au prompt système.
- **`callGroq` / `callGroqStream` / `callGroqVision` l'ajoutent automatiquement à CHAQUE appel.** Options (3e argument, 4e pour `callGroqStream`) : `{ noNiveau: true }` pour les formats stricts (conjugueur JSON, scan d'agenda, génération d'exo d'annales) ; `{ niveau: 'court' }` pour les petits appels (correcteurs CORRECT/INCORRECT) : une ligne au lieu de ~400 jetons ; **`{ niveau: 'revision' }` pour TOUT contenu généré** (fiches, flashcards, quiz, interros, résumés, planning, scanner de cours) : contenu strictement de la classe, aucune notation d'une classe supérieure, jamais « vu en seconde » ; réflexion `medium` (définitions plus justes, ~2 s). Sans option = mode chat (une notion d'une autre année est expliquée et signalée).
- **`PROG_MATIERES`** (maths, physique-chimie, SVT, histoire-géo, français, philosophie) : programme officiel **en vigueur en 2026-2027** pour chaque classe (`prog` + `pas` = pas encore au programme + `note`), sources en commentaire. `detectMat()` choisit la matière d'après le dernier message de l'élève ; seul le programme de CETTE matière est envoyé (sinon résumé général `NIVEAUX[c].prog` + `NIVEAU_REPERES`). En physique-chimie et SVT au collège, le programme est sur le cycle 4 (ordre libre selon le prof) : ne jamais dire qu'une notion du cycle 4 n'est pas au programme. Si l'IA utilise une notion d'une classe supérieure, l'ajouter explicitement dans `pas` (ex. H₃O⁺ et pH = −log au collège). **À mettre à jour à la rentrée 2027 (maths/français 4ème, maths Terminale) et 2028 (3ème)**.
- `detectMat()` : table `DETECT_MAT` (`js/ia.js`), **mots entiers sans accents** (`*` à la fin = toute terminaison), les expressions précises d'abord. Attention aux mots ambigus (« Résistance » 1940 vs résistance électrique, « Lumières »). Dans le doute, renvoyer '' plutôt qu'une mauvaise matière. Tester avec des sujets réels après chaque modif.
- **Limites Groq gratuites : 8 000 jetons/minute et 200 000/jour pour toute l'app.** Tous les appels passent par `_groqFetch()` : sur un 429 « try again in Xs » (≤ 15 s) il attend et relance (2 fois max), sinon message clair en français (`err.rateLimit`). Garder les prompts courts.
- **Chat** : `_chatConv` numérote la conversation ; après chaque `await`, une réponse d'une ancienne conversation est ignorée (`if (conv !== _chatConv) return`). Flux muet pendant `GROQ_SILENCE_MS` (25 s) = erreur. Échec → `chatRendreTexte()` rend le texte à l'élève. Cartes fiche/flashcards : `chatCarte(el, {type, topic, reply})`, contenu gardé sur chaque carte, marqueur `carte` dans `chatHistory`.
- **Erreurs** : ne jamais montrer un message brut de Groq ou de Supabase → `_iaErrMsg()` / `_supaErrMsg()`.
- **Outils de l'IA du chat (function calling)** : `CHAT_TOOLS` est passé à `callGroqStream(..., { tools, toolChoice })`, qui renvoie alors `{ text, toolCalls }`. Outil actuel : `lancer_interrogation(sujet, nb_questions, format)` → interro interactive dans le chat (fonctions `cq*`, CSS `.cq-`, état `_cq`). L'IA décide seule (`tool_choice: auto`) ; une demande explicite (`CQ_DEMANDE` : « interroge-moi », « quiz », « QCM », « teste-moi »…) impose l'outil. Pendant une interro, `sendChat` envoie le texte à `cqRepondreTexte` (« stop » arrête). Pour ajouter un outil : l'ajouter à `CHAT_TOOLS` + gérer son nom après l'appel dans `sendChat`.
- **Recherche internet** : bouton 🌐 du chat → `callGroqWeb()` (outil `browser_search` de gpt-oss, sources affichées). Une recherche coûte 10 000 à 60 000 jetons alors que le quota gratuit Groq est de **200 000 jetons/jour pour toute l'app** : limite `WEB_MAX_PAR_JOUR` (5) par appareil (`sk_web`, non synchronisé). Ne JAMAIS l'activer automatiquement sur toutes les requêtes.
- `NIVEAU_REPERES` dit dans quelle classe chaque notion **et sa notation** apparaissent (ex. ℕ ℤ ℚ ℝ en 2nde, ℂ en Terminale) : le compléter si l'IA attribue une notion à la mauvaise classe.
- **Photos : toujours `callGroqVision(messages, maxTok, opts)`** (essaie chaque modèle de `AI_VISION_MODELS`), jamais un `fetch` direct.
- Les trois fonctions **lèvent une erreur si l'IA renvoie un texte vide** (`AI_EMPTY_MSG`) : chaque appel doit être dans un `try/catch` ou avoir un `.catch`.
- **Corriger une réponse d'élève : toujours `corrigerReponse(question, prevue, reponse, choix)`** → `{ ok, expl }` (utilisé par l'interro du chat et le Quiz vocal ; l'outil « Interro IA » de l'accueil lance l'interro du chat, il n'a plus son propre système). La réponse prévue n'est qu'UN EXEMPLE : toute réponse juste est acceptée (une autre cause, un autre exemple…), l'orthographe est ignorée. Réflexion `medium` (~0,8 s). Afficher « Exemple de bonne réponse » pour une question ouverte.
- **Consignes de l'IA (janv. 2027)** : `IA_BASE` (exactitude, français) + les consignes de l'usage seulement : `SCOLARIA_SYSTEM` = chat, `buildFicheSys(mat)` = fiches (sections **conseillées**, `_matRules`, avec les accents : l'IA les recopie), `FLASH_REGLES` = toutes les flashcards. Toujours passer **`sujet`** dans les options quand la demande contient des consignes (sinon `detectMat()` lit les consignes et envoie le programme de la mauvaise matière). Chat : `chatSujet()` retrouve la matière d'une suite (« explique autrement »), `chatEffort()` = réflexion `medium` en maths, physique-chimie et NSI. `opts.coupee` = réponse arrêtée faute de place, à signaler. QCM : choix mélangés par `cqMelange()`. Histoire : `HIST_REPERES` (`js/niveau.js`) envoie des dates et rôles vérifiés quand le sujet en parle ; si l'IA se trompe sur un fait, le corriger là (date vérifiée) plutôt que d'allonger les consignes.
- Correcteurs : lire le verdict avec `_verdictOk(r)` (tolère le gras et une phrase avant), afficher avec `_verdictText(r)`, ajouter `GRADER_RULE` au prompt.
- Règle IA : un sujet d'une autre année est **toujours expliqué** (signalé en 1re phrase, puis adapté au niveau de l'élève).
- Ne JAMAIS réécrire « 3ème » ou « brevet » en dur dans un prompt : utiliser `getClasse()` et `examLabel()` (brevet/bac).

---

## Règles absolues — NE JAMAIS violer

### 1. Avant toute modification
- **Lire la section concernée** avant de commencer (trouver le bon fichier `js/…` dans le tableau des fichiers, lire ce qui est pertinent)
- **Nouveau fichier JS** : l'ajouter dans `scolaria-home-v2.html` à la bonne place (une ligne exécutée au chargement ne peut utiliser que les fonctions des fichiers chargés AVANT) **et** dans `APP_FILES` de `sw.js` + changer `CACHE` (sinon cassé hors ligne : les tests le vérifient). Une fonction appelée par un `onclick` doit rester globale (pas de `type="module"`).
- **Lancer les tests** après chaque modif : tout doit être ✅ avant de commiter

### 2. Le JS doit toujours être valide : les tests
```bash
node tests/run.mjs            # tout (~1 min) : code, démarrage, synchro, écrans, fonctions
node tests/run.mjs --rapide   # syntaxe JS, <div>/<script> équilibrés, sécurité… (2 s, sans navigateur)
node tests/run.mjs synchro    # un seul groupe (démarrage, synchro, écrans, fonctions, code)
```
- Ils vérifient la syntaxe JS et l'équilibre des `<div` (HTML hors scripts : doit être égal), plus le comportement réel de l'app dans Chrome taille téléphone.
- **Nouvelle fenêtre/panneau** → l'ajouter à `FENETRES` dans `tests/run.mjs` (vérifie que le bouton retour la ferme). **Nouvelle fonctionnalité** → ajouter son test. Comportement changé exprès → mettre le test à jour (jamais le supprimer pour « faire passer »).
- Pas d'apostrophes (`'`) non échappées dans les strings JS délimitées par `'`
  - ❌ `'onclick="this.classList.toggle('on')"'`
  - ✅ `'onclick="toggleClass(this)"'` — passer par une fonction
- Pas de template literals (backticks) dans les attributs HTML inline
- Quand on génère du HTML dans du JS, échapper les valeurs (`esc()` / `_esc()`) contre le XSS

### 3. Structure HTML
- Les `<script>` doivent être fermés avec `</script>` — compter les deux
- Toujours terminer avec `</body></html>`

### 4. Modifications sûres
- Faire les changements **section par section**, pas tout d'un coup
- Préfixer les nouvelles fonctionnalités (ex. Annales : fonctions `ann*`, CSS `.ann-`, section `#s-annales`)
- Données localStorage : préfixe `sk_`. Si elles doivent suivre l'utilisateur sur ses appareils, les ajouter à `SYNC_KEYS` **et appeler `scheduleSync()` après chaque écriture** (sinon la modif n'est pas protégée contre l'écrasement par le cloud). Clés `sk__…` (deux tirets) = techniques, jamais copiées depuis le cloud.

### 5. Règles ajoutées par l'audit d'octobre 2026
- **Synchro** : `sk__modif` (dernière modif locale, toujours croissante) / `sk__envoi` (dernière version bien enregistrée dans le cloud) ; le cloud garde `__modif`. Le cloud est **fusionné** élément par élément (`js/fusion.js`, dernière version commune dans `sk__base`), jamais remplacé en bloc ; envoi sans réponse = `sk__tente` + `__appareils` du cloud (l'envoi est peut-être arrivé) ; envoi raté = `_syncReprise()` ; `syncToCloud` n'écrit que si le cloud est toujours à la version `sk__envoi`, sinon il relit et fusionne. Nouvelle liste synchronisée → objets avec un `id` unique (basé sur `Date.now()`) et l'ajouter à `FUSION_LISTES`. `syncFromCloud()` renvoie `{ ok, recu }` : `ok: false` ≠ compte vide (ne jamais lancer l'onboarding dans ce cas). `sk__proprio` = compte propriétaire des données du téléphone. Écrire une donnée d'élève avec `skEcrire()` (prévient si la mémoire est pleine). Ne jamais faire `localStorage.clear()` ailleurs que dans `logout()` (qui envoie d'abord les modifs en attente). Réinitialiser = `resetDonnees()` (téléphone ET cloud).
- **Session** : `onAuthStateChange` ne démarre l'app qu'une fois (`_appDemarre`) ; un `TOKEN_REFRESHED` ne recharge rien. Sans réseau, `_demarrageHorsLigne()` ouvre l'app avec les données du téléphone (tout de suite en mode avion, au bout de 6 s si le réseau ne répond pas) ; `_demarrerSession()` n'attend jamais le cloud plus de 8 s. Dans `sw.js`, un réseau qui ne répond pas en 4 s (`RESEAU_MAX`) → copie en cache.
- **Révisions** : `type`, durée et nom sont notés au lancement ; après l'attente, `revAttend(gen)` dit si l'élève regarde encore (sinon : enregistrer + toast, sans changer d'écran). Cours source : `revDepuisCours()` / `revOublierCours()`. Paquets : `saveRevDeck()` ne remplace et ne supprime jamais rien (« Nom (2) »). Lignes de tableau : `tabCellules()`, jamais `split('|')` (cartes avec |x|) ; ajouter `FLASH_BARRE` aux prompts de flashcards. `compterFiche()` à la création seulement.
- **Révision espacée** (`rs*` dans `js/revisions.js`) : l'état est sur chaque carte de `sk_decks` (`n`, `due`, `vu`), jamais ailleurs ; sans `due` = jamais revue (anciens paquets). Calcul dans `rsSuivant()`, paliers `RS_PALIERS`. Ouvrir une séance : `revStartSession(cartes, idPaquet)`, sinon les réponses ne sont pas notées. Fusion carte par carte : `_fuPaquet()`.
- **Suppressions** : `toastAnnuler(msg, annuler)` (bouton Annuler 5 s) ou `confirm()`. Jamais de suppression muette.
- **Affichage** : bouton à texte blanc → fond `var(--accent-f)` (pas `--accent`, trop clair en mode nuit) ; texte rouge/vert → `--danger` / `--success` ; contraste ≥ 4,5 ; zone tactile ≥ 40 × 40 px. Le zoom à deux doigts est permis : tout calcul avec `visualViewport` doit ignorer `scale > 1.01` (ce n'est pas le clavier).
- **Modifier** : `openMo(id)` (devoir) et `vcShowForm(id)` (contrôle) réutilisent les formulaires de création ; relire l'élément par son `id` à l'enregistrement (la synchro a pu recharger la liste).
- **Mot de passe** : jamais de `trim()` ; une espace au bord est signalée (`mdpEspaces()`). Session perdue, app ouverte → bandeau `#session-bar` (`_sessionPerdue()`).
- **Clavier du téléphone** : un seul endroit décide, `clavierMaj()` (`js/base.js`) → `body.clavier` : `#nav` caché, `#app` s'arrête au-dessus du clavier (`--vv-haut` / `--vv-bas`). Ne jamais déplacer une barre à la main (`transform`, `visualViewport`) ; Mes cours garde sa propre hauteur (`mcAjusterHauteur`). Barre du chat : hauteurs dans le CSS, `autoResize()` après chaque `value =`.
- **Bouton retour Android** : toute nouvelle fenêtre/panneau doit être ajoutée à `navOuvert()` ET `navFermerHaut()` (sinon le retour ferme l'app). Mes cours garde son propre historique (`mcSyncHistorique`).
- **Devoirs** : vraie date `due` (`AAAA-MM-JJ`) ; libellé (« Demain »…) et urgence calculés chaque jour (`dvGroupe`, `dvUrg`). Ne plus stocker de date en texte relatif.
- **Série (streak)** : `markActivity()` seulement quand l'élève travaille vraiment ; `updateStreak()` ne fait qu'afficher. Dates locales (`vcYmd`), jamais `toISOString()` (UTC).
- **Photos** : toujours réduire avec `imageReduite` / `await imageReduiteP(file)` avant un appel vision (une photo brute dépasse la limite Groq de 4 Mo).
- **Historique du chat envoyé à l'IA** : toujours `chatHistIA(n)` (budget ~6 000 caractères), jamais `chatHistory` brut (sinon la limite de 8 000 jetons/minute casse le chat). Textes collés par l'élève : les tronquer (Révisions : 7 000 caractères).
- **Calculatrice** : `_calcLire()` analyse les touches (`calcTouches`, symboles affichés) ; ne jamais exécuter la saisie comme du code. Angles en degrés par défaut (`calcDeg`).
- **Moyenne et Pomodoro** : gardés sur le téléphone seulement (`sk_moy`, `sk_pomo`, non synchronisés) ; appeler `moySauver()` / `poSauver()` après chaque changement. « Passer » (`poEnd(true)`) ne compte pas.
- **Annales** : une réponse de l'IA qui arrive après un changement d'exercice ou de page est ignorée (`annEnvoi`, `attente`).
- **Minuteurs** : calculer le temps restant depuis une heure de fin (`Date.now()`), jamais en décrémentant dans `setInterval` (gelé quand l'écran est verrouillé).
- **Alarme du Pomodoro** : téléphone verrouillé, Android gèle le JavaScript. C'est une piste audio (`poPiste` : trames MP3 de silence, puis `sons/fanfare.mp3`) qui sonne, lancée par `poSonLance()` à chaque départ et coupée par `poSonStop()`. Toujours active, sans réglage (choix de Gabriel). `pomoAlert()` ne sert que si la piste n'a pas joué.
- **CSP** (`vercel.json`) : seuls les sites listés peuvent être chargés. Nouveau site externe (script, police, API) → l'ajouter à la CSP, **et à `connect-src`** (sw.js le télécharge aussi). Les tests servent l'app avec ces mêmes en-têtes.
- **Droits de la base** : `supabase/sql/droits.sql` (à lancer à la main). Garder la lecture de `user_data` pour `anon` : la tâche « Réveil Supabase » en a besoin (la règle `own_data` ne lui renvoie rien).
- `initDvSwipe` et `initTheme` s'exécutent toutes seules au chargement : ne pas les supprimer.
- **supabase-js figée en 2.118.0** (même URL dans `scolaria-home-v2.html`, `reset-password.html` et `sw.js`, avec `crossorigin="anonymous"` pour le cache hors ligne). Pour monter de version : changer les 3 + bumper `CACHE`.

---

## Workflow recommandé pour chaque tâche

1. Lire la section concernée du fichier
2. Faire la modification
3. `node tests/run.mjs` : tout doit être ✅ (ajouter/mettre à jour les tests de la fonctionnalité)
4. Changement visuel : vérifier aussi à l'œil (preview 390px, ou `node tests/run.mjs --captures` → `tests/.out/`)
5. Commiter et pusher → Vercel se redéploie automatiquement
6. Mettre à jour `RECAP_SESSION.md` (objectifs) et `DOCUMENTATION.md` si une fonctionnalité change
7. Confirmer à Gabriel

## Ce que Gabriel veut
- Que l'app fonctionne bien sur **smartphone Android (Chrome)**
- Pas de framework, pas de build — HTML + CSS + JavaScript classiques, servis tels quels (découpés par fonctionnalité depuis oct. 2026)
- Contenu adapté **à la classe de l'élève** (programme officiel, façon de parler, pièges brevet/bac), et l'IA doit toujours pouvoir expliquer un sujet d'une autre année
- Les objectifs à jour sont dans `RECAP_SESSION.md`
