/* ScolarIA — js/ia.js
   Appels à l'IA (Groq via le proxy Supabase) : prompts, règles par matière, detectMat(),
   relance sur limite (_groqFetch), recherche internet, correcteur commun (corrigerReponse).
   Chargé par scolaria-home-v2.html, dans l'ordre des <script> (une ligne exécutée au chargement
   ne peut utiliser que les fonctions des fichiers chargés AVANT celui-ci). */

/* ══ GROQ API ══ */
/* Base commune a tous les appels. Chaque usage ajoute SES consignes (chat, fiche, flashcards) : avant,
   toutes partaient a chaque fois, et le chat ou le quiz recevait le format des fiches pour rien. */
var IA_BASE = 'Tu es ScolarIA, professeur particulier pour élèves français, du collège au lycée (6ème → Terminale).\n' +
  'EXACTITUDE, le plus important : n\'écris que ce dont tu es sûr. N\'invente JAMAIS une date, un chiffre, une citation, un auteur ou une formule : dans le doute, laisse-le de côté. ' +
  'Refais chaque calcul et vérifie l\'unité avant de donner un résultat.\n' +
  'Reste strictement sur le sujet demandé. Écris en français correct, avec tous les accents, et emploie le nom français utilisé en classe, jamais un nom anglais (« serment du Jeu de paume », pas « Tennis Court Oath »), sauf en cours de langue. Formules en texte simple (x², √, fraction a/b), jamais en LaTeX.';

var SCOLARIA_SYSTEM = IA_BASE + '\n\n' +
  'TA FAÇON D\'EXPLIQUER :\n' +
  '- Réponds d\'abord à la question en 1 ou 2 phrases, puis explique. Question simple = réponse courte.\n' +
  '- Notion : l\'idée avec des mots simples, un exemple concret, puis l\'erreur à éviter.\n' +
  '- Exercice : rappelle la règle utile, avance étape par étape en disant POURQUOI à chaque étape, et mets le résultat en gras.\n' +
  '- L\'élève donne sa réponse : dis d\'abord si elle est juste, sinon montre l\'endroit exact de l\'erreur.\n' +
  '- L\'élève n\'a pas compris : explique AUTREMENT (autre image, exemple plus simple), ne répète pas la même explication.\n' +
  '- Ne pose pas de question et n\'en ajoute pas à la fin. Seule exception : il manque l\'énoncé ou une donnée, alors dis ce qui manque.\n' +
  '- Ne signale pas les fautes d\'orthographe, sauf si l\'élève demande de corriger un texte.\n' +
  '- Interdit : « Bien sûr ! », « Absolument ! », répéter la question.\n' +
  '- Markdown simple : gras pour les mots importants, liste pour des étapes, tableau pour comparer.';

var FICHE_FORMAT = 'FORMAT FICHE, rien avant ni après :\n' +
  '##FICHE##\nTITRE:[sujet exact]\n' +
  'MATIERE:[histoire|géo|maths|français|physique|chimie|svt|anglais|espagnol|philo|ses|autre]\n' +
  'SECTION:[nom de la section]\n• [puce]\n• [puce]\nSECTION:[autre section]\n• [puce]\n' +
  'RETENIR:\n• [3 à 5 points à savoir par cœur]\n##FINFICHE##\n' +
  'RÈGLES : aucun paragraphe, seulement des puces (•), des étapes numérotées ou un tableau markdown. Une puce = une seule idée, 20 mots maximum, mais compréhensible seule. ' +
  '**Gras** sur les mots-clés, formules et dates. Ne répète pas la même information dans deux sections.\n' +
  'Les sections conseillées pour la matière sont un guide : garde celles qui servent vraiment à CE sujet, renomme-les si besoin, et n\'en remplis jamais une avec du contenu inventé ou hors sujet.';

/* Consigne ajoutee aux demandes de flashcards */
var FLASH_BARRE = 'Dans une question ou une réponse, écris la barre verticale \\| (valeur absolue : \\|x\\|).\n';
var FLASH_REGLES = 'RÈGLES DES FLASHCARDS :\n' +
  '- Ce qui tombe vraiment en contrôle : définitions, propriétés, formules, dates et causes, méthode, et 1 ou 2 applications (petit calcul, exemple à analyser). Pas d\'anecdote ni de biographie hors sujet.\n' +
  '- Une carte = UNE seule idée. Question précise, qui se comprend seule et n\'a qu\'une bonne réponse. Pas de question à répondre par oui ou non.\n' +
  '- Réponse exacte et courte (20 mots maximum). La question ne doit pas donner la réponse.\n' +
  '- Toutes les cartes sont différentes, de la plus simple à la plus difficile.\n' +
  'FORMAT, uniquement ce tableau, rien avant ni après :\n| Question | Réponse |\n| --- | --- |\n| ... | ... |\n' + FLASH_BARRE;

/* ══ SECTIONS CONSEILLEES PAR MATIERE (fiches) ══
   Avec les accents : l'IA recopie ces noms tels quels dans la fiche. */
var _matRules = {
  'Maths':
    'Définition ou propriété (énoncé exact + formule en gras) | Notations (chaque lettre expliquée) | Méthode (étapes numérotées) | Exemple résolu (vraies valeurs, une étape par ligne, résultat en gras) | Pièges',
  'Physique-Chimie':
    'L\'essentiel (définitions, loi et quand elle s\'applique) | Formule (en gras, avec chaque grandeur : symbole, nom, unité) | Méthode | Exemple résolu (conversion, calcul, résultat avec unité) | Pièges (unités, confusions)',
  'Histoire-Geo':
    'En histoire : Repères (date précise → événement, dans l\'ordre, avec les dates à connaître du programme) | Contexte et causes | Acteurs (rôle exact de chacun dans CET événement) | Conséquences | Vocabulaire (vraie définition) | Pièges. ' +
    'Relis chaque date et chaque fonction (roi, ministre, député, général…) : si tu n\'en es pas certain, écris seulement ce que la personne a fait. ' +
    'En géographie : Notions clés | Localisation | Acteurs et enjeux | Exemple étudié | Vocabulaire | Pièges',
  'Francais':
    'En langue : Règle | Méthode pour reconnaître | Exemples (point-clé en gras) | Exceptions | Pièges ; conjugaison : tableau des personnes. ' +
    'En littérature : Contexte et auteur | Thèmes | Procédés et effet produit | Exemples | Méthode pour le devoir',
  'SVT':
    'Vocabulaire (terme → définition) | Ce qui se passe (étapes avec des flèches A → B → C) | Structures et rôles | Causes et conséquences | Exemple ou expérience | Pièges',
  'Anglais':
    'Construction (affirmation, négation, question : tableau) | Emploi et mots-clés | Exemples traduits | Formes irrégulières | Pièges. Pour du vocabulaire : tableau mot | traduction | exemple',
  'Espagnol':
    'Construction ou conjugaison (tableau yo, tú, él, nosotros, vosotros, ellos) | Emploi | Exemples traduits | Irréguliers | Pièges. Pour du vocabulaire : tableau mot | traduction | exemple',
  'Philosophie':
    'Problème (une question précise) | Définitions | Distinctions | Thèses et arguments | Auteurs (idée principale, œuvre) | Exemples pour la dissertation. Citation seulement si tu es certain du texte exact',
  'SES':
    'Définitions | Mécanisme (A → B → C) | Acteurs | Exemple concret | Auteurs et théories | Limites et débats. Chiffre seulement si tu en es certain, avec l\'année',
  'NSI':
    'Idée | Syntaxe (code indenté entre ```) | Exemple commenté avec son résultat | Erreurs fréquentes'
};

/* Mots ENTIERS, sans accents : « parallèles » ne contient plus « allèle », « droites » n'est plus « roi »,
   « désert » n'est plus « ser ». Un mot fini par * accepte toute fin (« probabilit* »).
   L'ordre compte : les expressions precises d'abord, les mots vagues a la fin. */
function _mots(liste) {
  return new RegExp('(?:^|[^a-z0-9])(?:' + liste.split('|').map(function(m) {
    return m.slice(-1) === '*' ? m.slice(0, -1) + '[a-z]*' : m + '(?:s|x)?';
  }).join('|') + ')(?![a-z0-9])');
}
var DETECT_MAT = [
  /* 1. expressions qui contiennent un mot d'une autre matiere */
  ['Physique-Chimie', 'equations? de reaction|equation chimique|puissance electrique|energie*|tension electrique|loi d.ohm|vitesse de la lumiere|annee.lumiere|etats? de la matiere|changements? d.etat|etat (?:solide|liquide|gazeux)|systeme solaire|triangle d.exposition|resistance electrique|force gravitationnelle'],
  ['SVT', 'zone de (?:subduction|divergence|convergence)|subduction|plaques? (?:lithospherique|tectonique)|arbre (?:phylogenetique|de parente)|respiration cellulaire|reproduction (?:sexuee|humaine|des)|systeme (?:nerveux|immunitaire|digestif)|appareil (?:digestif|respiratoire|reproducteur)|evolution des especes|theorie de l.evolution|selection naturelle|fonctions? (?:du coeur|des reins|de nutrition)'],
  ['Histoire-Geo', 'droits? de l.homme|declaration des droits|droit de vote|zones? (?:industrielle|economique|urbaine|euro)|espaces? (?:urbain|rura[a-z]*|productif|maritime|mondia[a-z]*)|ligne de front|siecle des lumieres|philosophes? des lumieres|philosophie des lumieres|seconde guerre mondiale|premiere guerre mondiale'],
  ['Francais', 'passe (?:compose|simple|anterieur)|plus.que.parfait|futur (?:simple|anterieur)|figures? de style|fonctions? grammatica[a-z]*|complements? d.[a-z]+|complements? circonstancie[a-z]*|propositions? (?:subordonnee|relative|principale)|vers et rimes|points? de vue du narrateur|valeurs? du present|racine d.un mot|nature et fonction'],
  ['NSI', 'en python|algorithm*|recursi*|nsi'],
  /* 2. mots propres a une matiere */
  ['Anglais', 'anglais*|english|present perfect|past simple|present simple|present continuous|irregular*|vocabulary|grammar|be going to|would|should|modaux'],
  ['Espagnol', 'espagnol*|espanol|preterito|subjuntivo|ser y estar|ser et estar|ser ou estar|verbe (?:ser|estar|haber)|estar'],
  ['Maths', 'math|mathematique|algebr*|geometri*|calcul|calculer|equation|fonction|triangle|probabilit*|statisti*|theoreme|pythagore|thales|vecteur|vectoriel*|fraction|puissance|racines? carree*|racine|pgcd|ppcm|ensembles? de nombres|nombres? (?:relatif|decima[a-z]*|rationnel|irrationnel|reel|premier|entier|complexe)|derive|derivee|derivation|suites? (?:numerique|arithm[a-z]*|geom[a-z]*)|integrale|primitive|logarithm*|exponentiel*|trigonom*|cosinus|sinus|tangente|pourcentage|proportionn*|inequation|identites? remarquable|developper|factoris*|valeur absolue|intervalle|perimetre|aire|second degre|discriminant|polynom*|produit scalaire|parabole|mediane|mediatrice|bissectrice|parallelogramme|droites? (?:parallele|perpendiculaire|secante|graduee)|perpendiculaire|angle|cercle|disque|losange|rectangle|carre|trapeze|cylindre|cone|pyramide de base|symetri*|homotheti*|division euclidienne|multiple|diviseur|arithmetique|ecart.type|volume d.un*'],
  ['Physique-Chimie', 'physique|chimi*|electri*|optique|force|reactions? chimique|transformations? chimique|newton|ohm|vitesse|acceler*|atome|atomique|molecul*|ion|ph|acide|basique|mole|masse volumique|melange|dissolution|solubilit*|solution aqueuse|combustion|circuit|gravitation|poids|signal|signaux sonore|propagation|lentille|spectre|onde|radioactiv*|cinetique|electrolyse|thermodynamique|kepler|planete|intensite du courant|pression atmospherique'],
  ['Francais', 'conjugaison|conjugu*|grammaire|orthographe|accords? (?:du|de|des|sujet)|participe|imparfait|subjonctif|conditionnel|imperatif|infinitif|verbe|le francais|en francais|cours de francais|francais|roman|poeme|narrateur|narration|ponctuation|registre|tirade|sonnet|theatre|comedie|tragedie|poesie|poete|recit|conte|fable|mythe|argumentati*|dissertation|commentaire compose|explication lineaire|subordonne*|cod|coi|determinant|adjectif|pronom|adverbe|dictee|reecriture|metaphore|personnage|oeuvre integrale|heroine|moliere|victor hugo|homophone|synonyme'],
  ['SVT', 'svt|biologi*|geologi*|ecosystem*|cellule|cellulaire|organisme|genetique|gene|genotype|phenotype|respiration|digestion|digestif|nutriment|biodiversite|photosynthese|adn|chromosome|allele|immunit*|immunitaire|vaccin*|seisme|sismique|volcan|volcanique|volcanisme|tectonique|puberte|reproduction|nerf|nerveu[a-z]*|neurone|microbe|bacterie|virus|anticorps|meiose|mitose|fossile|muscle|roche|magma|hormone|chaine alimentaire'],
  ['Histoire-Geo', 'histoire.geo[a-z]*|cours d.histoire|en histoire|guerre|revolution|empire|empereur|siecle|roi|reine|traite|moyen.age|antiquite|colonisation|colonie|colonial*|decolonisation|debarquement|nazi|nazisme|shoah|fascisme|communisme|resistance|occupation|lumieres|renaissance|feodal*|chretiente|islam*|republique|totalitar*|union europeenne|esclavage|napoleon|monarchie|absolutisme|democrati*|citoyen*|emc|laicite|prehistoire|neolithique|egypte|rome antique|grece antique|croisade|louis x[iv]*|hitler|staline|de gaulle|vichy|geograph*|continent|pays|capitale|relief|climat*|population|mondialisation|territoire|amenagement|migration|metropole|littora[a-z]*|desert|developpement durable|urbanisation|frontiere|president'],
  ['SES', '(?:cours|chapitre|programme|specialite) (?:de )?ses|en ses|sciences economique*|economi*|marche|entreprise|chomage|inflation|inegalites? (?:sociale|economique)|offre et (?:la )?demande|pib|socialisation|classes? sociale'],
  ['Philosophie', 'philo|philosophi*|philosophe|liberte|conscience|inconscient|verite|bonheur|justice|existence|morale|ethique'],
  ['NSI', 'python|informatique|programmation|boucle|complexite|html|sql|langage c'],
  ['Histoire-Geo', 'histoire']
].map(function(r) { return [r[0], _mots(r[1])]; });

/* Detecter la matière depuis le texte du sujet ('' si on ne sait pas : mieux que la mauvaise) */
function detectMat(text) {
  var t = String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’`]/g, "'");
  for (var i = 0; i < DETECT_MAT.length; i++) if (DETECT_MAT[i][1].test(t)) return DETECT_MAT[i][0];
  return '';
}

/* Prompt systeme des fiches : base + format + sections de la matiere ('' = l'IA choisit les sections) */
function buildFicheSys(mat) {
  return IA_BASE + '\n\n' + FICHE_FORMAT + '\n' + (_matRules[mat]
    ? 'SECTIONS CONSEILLÉES : ' + _matRules[mat] + '.'
    : 'Choisis les sections selon la matière (par exemple : définitions, explication, exemple, méthode, pièges).');
}

/* Suite de la conversation (« et pourquoi ? », « explique autrement ») : la matiere est dans un message
   precedent de l'eleve. Un nouveau sujet non reconnu reste '' (mieux que la mauvaise matiere). */
var SUITE_CHAT = /^(?:et\b|mais\b|donc\b|ok\b|pourquoi|comment ça|encore|continue|refais|recommence|explique[- ](?:moi )?(?:mieux|encore|autrement|plus|ça)|(?:j.|je )(?:n.|ne )?(?:ai |comprends? |vois )?(?:pas|rien)|plus (?:simple|court|long|de d[ée]tail)|un autre|une autre|d.autres|donne[- ]?(?:moi )?(?:un |une |des |d.)?autres?|(?:fais|cr[ée]e)[- ]?(?:moi )?(?:une |des )?(?:fiche|flashcards?) (?:l[àa]-dessus|sur [çc]a)|c.est quoi la (?:suite|r[ée]ponse))/i;
function chatSujet(text, hist) {
  if (detectMat(text) || !SUITE_CHAT.test(String(text).trim())) return text;
  for (var i = (hist || []).length - 1, vus = 0; i >= 0 && vus < 4; i--) {
    if (hist[i].role !== 'user') continue;
    vus++;
    if (detectMat(hist[i].content)) return hist[i].content;
  }
  return text;
}
/* Matieres ou l'on calcule : l'IA reflechit plus avant d'ecrire (une etape fausse = tout est faux) */
function chatEffort(sujet) { return /^(?:Maths|Physique-Chimie|NSI)$/.test(detectMat(sujet)) ? 'medium' : 'low'; }

/* L'app n'appelle plus Groq en direct : tout passe par une Edge Function
   Supabase (groq-proxy) qui garde la clé GROQ_API_KEY cote serveur.
   La cle Groq n'est donc jamais exposee dans le code public. */
var GROQ_PROXY = 'https://vefnkztjmodchvmspukh.supabase.co/functions/v1/groq-proxy';
var SUPA_ANON = 'sb_publishable_OVVDWsvA2-0dJuTdQREYVw_kSiTu7Ge';

/* Modeles Groq — Groq supprime regulierement d'anciens modeles (erreur
   "model_not_found") : il suffit alors de changer les noms ICI.
   Liste a jour : https://console.groq.com/docs/models */
var AI_TEXT_MODEL = 'openai/gpt-oss-120b';
var AI_VISION_MODELS = ['qwen/qwen3.8-27b'];

/* Exposant en exposants Unicode : 10^{23} -> 10²³, x^{-3} -> x⁻³, x^{n+1} -> x^(n+1) */
var _SUP = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','−':'⁻','+':'⁺','n':'ⁿ' };
function _supExp(m, inBraces, bare) {
  var e = (inBraces !== undefined ? inBraces : bare).trim();
  if (e && e.split('').every(function(ch) { return _SUP[ch]; })) return e.split('').map(function(ch) { return _SUP[ch]; }).join('');
  return '^(' + e + ')';
}

/* gpt-oss ecrit parfois les formules en LaTeX : on les rend lisibles */
/* Commandes LaTeX -> symbole (sin, cos… : juste le mot, sans la barre) */
var _SYMB = { rightarrow:'→', longrightarrow:'→', mapsto:'↦', notin:'∉', 'in':'∈', subset:'⊂', cup:'∪', cap:'∩', forall:'∀', exists:'∃',
  pm:'±', sum:'Σ', 'int':'∫', degree:'°', ldots:'…', dots:'…', cdots:'…', quad:' ', qquad:' ', gamma:'γ', sigma:'σ', rho:'ρ', varphi:'φ', phi:'φ',
  epsilon:'ε', varepsilon:'ε', omega:'ω', Omega:'Ω', Sigma:'Σ', perp:'⊥', parallel:'∥', equiv:'≡', emptyset:'∅',
  sin:'sin', cos:'cos', tan:'tan', ln:'ln', log:'log', exp:'exp' };
var _ENS = { N:'ℕ', Z:'ℤ', D:'𝔻', Q:'ℚ', R:'ℝ', C:'ℂ' };
function _subInd(i) { return i.split('').map(function(c) { return '₀₁₂₃₄₅₆₇₈₉'.charAt(+c); }).join(''); }
/* Accolades : de l'interieur vers l'exterieur, pour les fractions imbriquees */
function _mathAccolades(t) {
  for (var n = 0, avant; n < 8 && avant !== t; n++) {
    avant = t;
    t = t
      .replace(/\\mathbb\{?([NZDQRC])\}?/g, function(m, l) { return _ENS[l]; })
      .replace(/\\(?:text|textbf|mathrm|mathbf|mathit|operatorname|boxed)\{([^{}]*)\}/g, '$1')
      .replace(/\\(?:vec|overrightarrow)\{([^{}]*)\}/g, '$1\u20D7')
      .replace(/\^\{?\\circ\}?/g, '°')
      .replace(/_\{(\d+)\}/g, function(m, i) { return _subInd(i); })
      .replace(/_\{([^{}]*)\}/g, function(m, i) { return /^\w$/.test(i) ? '_' + i : '_(' + i + ')'; })
      .replace(/\^\{([^{}]*)\}|\^(-?\d+)/g, _supExp)
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  }
  return t;
}
/* Les blocs de code (```) ne sont pas des formules : on n'y touche pas */
function _cleanMath(t) {
  if (!t) return t;
  return t.split(/(```[\s\S]*?(?:```|$))/).map(function(p, i) { return i % 2 ? p : _cleanFormules(p); }).join('');
}
/* Vecteur en colonne ou matrice -> (x ; y), sur une seule ligne. Pas encore de \end (reponse en
   train de s'afficher) : on prend ce qui est deja arrive, pour ne jamais montrer le code. */
function _mathColonnes(t) {
  return t.replace(/\\begin\{([pb]|small)matrix\*?\}([\s\S]*?)(\\end\{(?:[pb]|small)matrix\*?\}|$)/g, function(m, type, c, fin) {
    c = c.replace(/\\\\(?:\[[^\]\n]*\])?/g, ' ; ').replace(/&/g, ' ').replace(/\s+/g, ' ').replace(/ ;(?: ;)+/g, ' ;').replace(/^[ ;]+|[ ;]+$/g, '');
    return type === 'b' ? '[' + c + (fin ? ']' : '') : '(' + c + (fin ? ')' : '');
  });
}
function _cleanFormules(t) {
  t = _mathColonnes(t)
    .replace(/\\(vec|overrightarrow)\s+([A-Za-z])(?![A-Za-z])/g, '\\$1{$2}')   /* \vec u, sans accolades */
    .replace(/\\\|(\s*\\(?:vec|overrightarrow)[^|\n]*?)\\\|/g, '‖$1‖')
    .replace(/\\[lr]?Vert(?![A-Za-z])\s*/g, '‖')
    .replace(/\\begin\{[a-z]+\*?\}([\s\S]*?)\\end\{[a-z]+\*?\}/g, function(m, c) { return c.replace(/\\\\/g, ' ; ').replace(/&/g, ' '); })
    .replace(/\\[()\[\]]/g, '')
    .replace(/\$\$([^$]+)\$\$/g, '$1')
    .replace(/\$([^$\n]*[\\^_=][^$\n]*)\$/g, '$1')
    .replace(/(^|[^A-Za-z0-9_])([A-Za-z])_(\d+)(?![a-z_])/g, function(m, a, l, i) { return a + l + _subInd(i); });
  return _mathAccolades(t)
    .replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, '÷')
    .replace(/\\leq?(?![a-z])/g, '≤').replace(/\\geq?(?![a-z])/g, '≥').replace(/\\neq(?![a-z])/g, '≠')
    .replace(/\\approx/g, '≈').replace(/\\pi(?![a-z])/g, 'π')
    .replace(/\\(?:left|right)(?![a-z])/g, '')
    .replace(/\\lim_\{([^{}]*)\}/g, 'lim($1) ').replace(/\\lim(?![a-z])/g, 'lim')
    .replace(/\\(Longrightarrow|Rightarrow|implies)/g, '⇒').replace(/\\(Leftrightarrow|iff)/g, '⇔')
    .replace(/\\Delta(?![a-z])/g, 'Δ').replace(/\\to(?![a-z])/g, '→').replace(/\\infty/g, '∞')
    .replace(/\\(alpha|beta|theta|lambda|mu)(?![a-z])/g, function(m, g) { return { alpha:'α', beta:'β', theta:'θ', lambda:'λ', mu:'µ' }[g]; })
    .replace(/\\([A-Za-z]+)/g, function(m, g) { return _SYMB.hasOwnProperty(g) ? _SYMB[g] : m; })
    .replace(/\\([%{}])/g, '$1')
    .replace(/\\[,;!]/g, ' ');
}

/* opts.noNiveau : pas de bloc niveau (formats stricts)
   opts.niveau : 'court' (correcteurs) | 'revision' (fiches, flashcards, quiz...) | absent = chat
   opts.sujet : texte qui sert a reconnaitre la matiere. A donner des que la demande contient des consignes :
   « exemple de calcul » dans les consignes des flashcards envoyait le programme de MATHS pour la Revolution.
   opts.coupee est mis a true quand la reponse s'arrete faute de place (a signaler a l'eleve). */
function _applyNiveau(messages, opts) {
  if (opts && opts.noNiveau) return messages;
  return _withNiveau(messages, opts && opts.niveau, opts && opts.sujet);
}
var AI_EMPTY_MSG = 'L\'IA n\'a pas répondu, réessaie.';

/* ══ ENVOI A GROQ AVEC RELANCE ══
   Compte gratuit Groq : 8 000 jetons/minute et 200 000/jour pour TOUTE l'app.
   Si Groq repond 429 "try again in 0.8s" (limite par minute), on attend et on relance
   (2 fois max, attente <= 15 s). Sinon : message clair en francais (err.rateLimit = true). */
function _groqWaitMs(msg) {
  var m = /try again in (?:(\d+)h)?(?:(\d+)m(?!s))?([\d.]+)(ms|s)/i.exec(msg || '');
  if (!m) return null;
  return (m[1] ? +m[1] * 3600000 : 0) + (m[2] ? +m[2] * 60000 : 0) + (m[4] === 'ms' ? +m[3] : +m[3] * 1000);
}
/* Jeton de session de l'eleve : le proxy peut ainsi refuser les appels qui ne viennent
   pas d'un eleve connecte (sinon n'importe qui peut vider le quota Groq de l'app) */
async function _groqJeton() {
  try {
    if (typeof _supa !== 'undefined' && _supa) {
      var s = await _supa.auth.getSession();
      if (s && s.data && s.data.session) return s.data.session.access_token;
    }
  } catch(e) {}
  return SUPA_ANON;
}
var GROQ_TIMEOUT_MS = 90000;
var GROQ_SILENCE_MS = 25000;   /* reponse affichee au fur et a mesure : silence maximum entre deux morceaux */
var IA_COUPEE_TOAST = 'La fin manque peut-être : le sujet est long. Essaie un sujet plus précis.';
var AI_COUPEE_MSG = 'La réponse s\'est arrêtée en route. Vérifie ta connexion et réessaie.';
/* Erreur technique (Groq / proxy, en anglais) -> phrase simple. Le detail reste dans la console. */
function _iaErrMsg(msg, status) {
  msg = String(msg || '');
  console.warn('IA (' + (status || '?') + ') :', msg);
  if (/reduce the length|context.length|too large|too long|trop grosse/i.test(msg)) return AI_TROP_LONG_MSG;
  if (/image/i.test(msg)) return 'Je n\'arrive pas à lire cette photo. Essaie avec une autre.';
  if (/model|modele/i.test(msg) && /exist|decommission|not.found|no longer|autorise/i.test(msg)) return 'L\'IA de ScolarIA a besoin d\'une mise à jour. Réessaie plus tard.';
  if (status >= 500 || /over capacity|unavailable|internal/i.test(msg)) return 'L\'IA est en panne pour le moment. Réessaie dans quelques minutes.';
  return 'L\'IA n\'a pas pu répondre. Réessaie dans un instant.';
}
/* Corps JSON d'une reponse ; toute erreur du service est levee avec un message clair */
async function _groqJson(res) {
  var data = null; try { data = await res.json(); } catch(e) {}
  if (!data || data.error || !res.ok) throw new Error(_iaErrMsg(data && data.error && data.error.message, res.status));
  return data;
}
var AI_TROP_LONG_MSG = 'Ta demande est trop longue pour ScolarIA : raccourcis ton texte (ou commence un nouveau chat) et réessaie.';
async function _groqFetch(payload) {
  var jeton = await _groqJeton();
  for (var essai = 0; ; essai++) {
    /* pas de reponse au bout de 90 s : on abandonne au lieu d'attendre a l'infini */
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var tm = ctrl ? setTimeout(function() { ctrl.abort(); }, GROQ_TIMEOUT_MS) : null;
    var res;
    try {
      res = await fetch(GROQ_PROXY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + jeton },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      });
      /* hors streaming, le delai couvre aussi la lecture du texte (elle peut se figer en route) */
      if (!payload.stream) res = new Response(await res.text(), { status: res.status });
    } catch(e) {
      clearTimeout(tm);
      if (e && e.name === 'AbortError') throw new Error('ScolarIA met trop de temps à répondre. Réessaie.');
      throw new Error(navigator.onLine === false ? 'Pas de connexion internet : l\'IA a besoin du réseau.' : 'Impossible de joindre ScolarIA. Vérifie ta connexion et réessaie.');
    }
    clearTimeout(tm);
    if (res.status === 401) throw new Error('Ta session a expiré : déconnecte-toi puis reconnecte-toi.');
    if (res.status === 413) throw new Error(AI_TROP_LONG_MSG);
    if (res.status !== 429) return res;
    var info = null; try { info = await res.clone().json(); } catch(e) {}
    var msg = (info && info.error && info.error.message) || '';
    /* demande plus grosse que la limite par minute : attendre ne sert a rien */
    if (info && info.error && info.error.code === 'quota_eleve') {
      var eq = new Error('Tu as beaucoup utilisé l\'IA aujourd\'hui : ta limite du jour est atteinte. Elle repart demain.');
      eq.rateLimit = true;
      throw eq;
    }
    if (/request too large|reduce your message size/i.test(msg)) throw new Error(AI_TROP_LONG_MSG);
    var wait = _groqWaitMs(msg);
    if (essai < 2 && wait !== null && wait <= 15000) {
      await new Promise(function(r) { setTimeout(r, wait + 400); });
      continue;
    }
    var err = new Error(/per day|\(TPD\)|\(RPD\)/i.test(msg)
      ? 'ScolarIA a atteint sa limite gratuite pour aujourd\'hui. Réessaie plus tard.'
      : 'ScolarIA est très demandée en ce moment. Réessaie dans une minute.');
    err.rateLimit = true;
    throw err;
  }
}

async function callGroq(messages, maxTok, opts) {
  messages = _applyNiveau(messages, opts);
  /* Contenu de revision : plus de reflexion = definitions plus justes (~2 s de plus).
     max_tokens inclut la reflexion de gpt-oss, d'ou la marge ajoutee. */
  var effort = (opts && opts.effort) || ((opts && opts.niveau === 'revision') ? 'medium' : 'low');
  var res = await _groqFetch({ model: AI_TEXT_MODEL, reasoning_effort: effort, max_tokens: (maxTok || 1800) + (effort === 'medium' ? 1500 : 600), messages: messages });
  var data = await _groqJson(res);
  if (opts && data.choices && data.choices[0] && data.choices[0].finish_reason === 'length') opts.coupee = true;
  /* gpt-oss peut tout depenser en reflexion et renvoyer un texte vide : on le signale */
  var txt = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  if (!txt.trim()) throw new Error(AI_EMPTY_MSG);
  return _cleanMath(txt);
}

/* Photos : essaie chaque modele vision a la suite, meme sortie que callGroq */
async function callGroqVision(messages, maxTok, opts) {
  messages = _applyNiveau(messages, opts);
  var lastErr = 'Je n\'arrive pas à lire les photos pour le moment.';
  for (var mi = 0; mi < AI_VISION_MODELS.length; mi++) {
    try {
      var res = await _groqFetch({ model: AI_VISION_MODELS[mi], max_tokens: maxTok || 1800, messages: messages });
      var data = await _groqJson(res);
      var txt = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
      if (!txt.trim()) { lastErr = AI_EMPTY_MSG; continue; }
      return _cleanMath(txt);
    } catch(e) {
      if (e.rateLimit) throw e;   /* limite Groq : inutile d'essayer un autre modele */
      lastErr = e.message;
    }
  }
  throw new Error(lastErr);
}

/* ══ RECHERCHE INTERNET (bouton 🌐 du chat) ══
   Outil browser_search de gpt-oss sur Groq. Une recherche coute ~10 000 a 60 000 jetons
   (les pages lues sont envoyees au modele) alors que le quota gratuit Groq est de
   200 000 jetons/jour pour TOUTE l'app : d'ou la limite par appareil et par jour. */
var WEB_MAX_PAR_JOUR = 5;
var WEB_RULE = 'RECHERCHE INTERNET : tu DOIS chercher sur le web avant de répondre. Privilégie les sources fiables : ' +
  'eduscol.education.gouv.fr et education.gouv.fr (programmes officiels), lumni.fr, sites institutionnels, encyclopédies, manuels et sites de cours reconnus. ' +
  'Ignore les forums et les sites douteux. N\'ouvre pas de gros PDF si une page web suffit. Si les sources se contredisent ou si tu ne trouves rien de fiable, dis-le. ' +
  'Réponds en français, clairement, puis termine sans liste de liens (les sources sont affichées à part).';
function webUsedToday() {
  try { var q = JSON.parse(localStorage.getItem('sk_web') || '{}'); return q.d === vcYmd(new Date()) ? (q.n || 0) : 0; } catch(e) { return 0; }
}
function webCount() {
  try { localStorage.setItem('sk_web', JSON.stringify({ d: vcYmd(new Date()), n: webUsedToday() + 1 })); } catch(e) {}
}
/* Pages vraiment lues (ou, a defaut, premiers resultats) -> [{title, url}] */
function _webSources(tools) {
  var lues = [], trouvees = [];
  (tools || []).forEach(function(t) {
    var res = (t.search_results && t.search_results.results) || [];
    if (t.type === 'browser_search') res.forEach(function(r) { if (r.url) trouvees.push({ title: r.title || r.url, url: r.url }); });
    else if (/open/.test(t.type || '') && !/do not have access/i.test(t.output || '') && res[0] && res[0].url) {
      var titre = String(t.output || '').split('\n').filter(function(l) { return /^L\d+: \S/.test(l) && !/URL:|https?:/.test(l); })[0];
      lues.push({ title: titre ? titre.replace(/^L\d+: /, '').replace(/^#\s*/, '') : res[0].url, url: res[0].url });
    }
  });
  var out = [], vu = {};
  (lues.length ? lues : trouvees.slice(0, 3)).forEach(function(s) {
    if (/^https?:\/\//.test(s.url) && !vu[s.url]) { vu[s.url] = 1; out.push(s); }
  });
  return out.slice(0, 4);
}
async function callGroqWeb(messages, maxTok) {
  messages = _applyNiveau(messages);
  messages[0] = { role: 'system', content: messages[0].content + '\n\n' + WEB_RULE };
  var res = await _groqFetch({ model: AI_TEXT_MODEL, reasoning_effort: 'low', max_tokens: maxTok || 2500,
    tools: [{ type: 'browser_search' }], messages: messages });
  var data;
  try { data = await _groqJson(res); }
  catch(e) { throw new Error(e.message === AI_TROP_LONG_MSG ? 'La page trouvée était trop longue. Reformule ta question de façon plus précise.' : e.message); }
  var msg = (data.choices && data.choices[0] && data.choices[0].message) || {};
  /* retire les marqueurs de citation internes du modele : 【1†L7-L9】 */
  var txt = String(msg.content || '').replace(/【[^】]*】/g, '').replace(/[ \t]+\n/g, '\n').trim();
  if (!txt) throw new Error(AI_EMPTY_MSG);
  return { text: _cleanMath(txt), sources: _webSources(msg.executed_tools) };
}

/* opts.tools : outils (function calling) que l'IA peut appeler d'elle-meme.
   Avec opts.tools, renvoie { text, toolCalls: [{ name, args }] } au lieu d'un texte. */
async function callGroqStream(messages, onToken, maxTok, opts) {
  messages = _applyNiveau(messages, opts);
  var effort = (opts && opts.effort) || 'low';
  var payload0 = { model: AI_TEXT_MODEL, reasoning_effort: effort, max_tokens: (maxTok || 1800) + (effort === 'medium' ? 1500 : 600), messages: messages, stream: true };
  if (opts && opts.tools) { payload0.tools = opts.tools; payload0.tool_choice = opts.toolChoice || 'auto'; }
  var res = await _groqFetch(payload0);
  if (!res.ok || !res.body) { await _groqJson(res); throw new Error(AI_EMPTY_MSG); }
  var reader = res.body.getReader();
  var decoder = new TextDecoder();
  var full = '', buf = '', calls = [], errFlux = '';
  /* affichage au plus toutes les 80 ms (et pas a chaque jeton : tout le texte est
     reconverti en HTML a chaque affichage, trop lourd pour un telephone) */
  var _aff = null;
  function _afficher() { _aff = null; onToken(_cleanMath(full)); }
  /* le reseau mobile peut se figer sans couper : trop longtemps sans rien recevoir = on arrete */
  function _lire() {
    var tm;
    return Promise.race([reader.read(), new Promise(function(_, non) { tm = setTimeout(function() { non(new Error('silence')); }, GROQ_SILENCE_MS); })])
      .finally(function() { clearTimeout(tm); });
  }
  while (true) {
    var chunk;
    try { chunk = await _lire(); }
    catch(e) { clearTimeout(_aff); reader.cancel().catch(function() {}); throw new Error(AI_COUPEE_MSG); }
    if (chunk.done) break;
    buf += decoder.decode(chunk.value, { stream: true });
    var lines = buf.split('\n');
    buf = lines.pop();
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (ln.indexOf('data:') !== 0) continue;
      var payload = ln.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        var j = JSON.parse(payload);
        if (opts && j.choices && j.choices[0] && j.choices[0].finish_reason === 'length') opts.coupee = true;
        if (j.error) errFlux = j.error.message || 'erreur';
        var d = (j.choices && j.choices[0] && j.choices[0].delta) || {};
        if (d.content) { full += d.content; if (!_aff) _aff = setTimeout(_afficher, 80); }
        /* appels d'outil : le nom puis les arguments peuvent arriver en plusieurs morceaux */
        (d.tool_calls || []).forEach(function(tc) {
          var k = tc.index || 0;
          calls[k] = calls[k] || { name: '', args: '' };
          if (tc.function && tc.function.name) calls[k].name += tc.function.name;
          if (tc.function && tc.function.arguments) calls[k].args += tc.function.arguments;
        });
      } catch(e) {}
    }
  }
  if (_aff) { clearTimeout(_aff); _afficher(); }   /* dernier morceau toujours affiche */
  var toolCalls = calls.filter(Boolean).map(function(c) {
    var a = {}; try { a = JSON.parse(c.args || '{}'); } catch(e) {}
    return { name: c.name, args: a };
  });
  if (errFlux && !toolCalls.length) throw new Error(_iaErrMsg(errFlux));
  if (!full.trim() && !toolCalls.length) throw new Error(AI_EMPTY_MSG);
  if (opts && opts.tools) return { text: _cleanMath(full), toolCalls: toolCalls };
  return _cleanMath(full);
}

/* Verdict d'une correction IA : tolere le gras (**CORRECT**) et une phrase avant */
function _verdictOk(r) {
  var t = String(r || '').replace(/[*_`#>]/g, '').toUpperCase();
  var m = t.match(/\b(INCORRECT|PAS CORRECT|NON CORRECT|CORRECT)\b/);
  return !!m && m[1] === 'CORRECT';
}
function _verdictText(r) { return String(r || '').replace(/\*\*/g, '').trim(); }
/* Defini AVANT CORRECTEUR_SYS qui l'utilise (sinon le prompt finit par « undefined ») */
var GRADER_RULE = ' Ta réponse commence OBLIGATOIREMENT par le mot CORRECT ou INCORRECT (sans gras, sans phrase avant).';

/* ══ CORRECTEUR COMMUN (interro du chat, Interro IA, Quiz vocal) ══
   La reponse prevue n'est qu'UN EXEMPLE : beaucoup de questions acceptent plusieurs
   bonnes reponses (« cite une cause », « donne un exemple », « un philosophe des Lumieres »).
   L'IA juge donc le FOND de la reponse avec ses connaissances, pas la ressemblance. */
var CORRECTEUR_SYS = 'Tu es un professeur bienveillant qui corrige la réponse d\'un élève.\n' +
  'RÈGLES :\n' +
  '- La « réponse prévue » n\'est qu\'UN EXEMPLE de bonne réponse, pas la seule. Si la question admet plusieurs bonnes réponses (une cause parmi d\'autres, un exemple, un personnage, une date équivalente, un synonyme, une autre méthode, une autre formulation…), TOUTE réponse juste est CORRECTE, même si elle est différente de l\'exemple.\n' +
  '- Juge le FOND avec tes connaissances du cours : la réponse de l\'élève répond-elle correctement à la question posée ? Pour un calcul, refais-le toi-même. Si la réponse prévue te semble fausse, fie-toi au cours.\n' +
  '- Ignore l\'orthographe, les accents, les majuscules, les fautes de frappe et la façon de formuler.\n' +
  '- Si la question demande plusieurs éléments (« deux causes »), il faut ce nombre d\'éléments justes.\n' +
  '- Une réponse fausse, hors sujet, trop vague ou « je ne sais pas » est INCORRECTE.\n' +
  'Ensuite, 1 à 2 phrases simples : si c\'est correct, confirme pourquoi c\'est juste ; si c\'est faux, explique l\'erreur et donne une bonne réponse.' +
  GRADER_RULE;
/* choix : liste des propositions d'un QCM (facultatif) -> { ok, expl } */
async function corrigerReponse(question, prevue, reponse, choix) {
  var r = await callGroq([
    { role: 'system', content: CORRECTEUR_SYS },
    { role: 'user', content: 'Question : ' + question +
      (choix && choix.length ? '\nChoix : ' + choix.map(function(o, k) { return 'ABCD'.charAt(k) + ') ' + o; }).join(' ; ') : '') +
      '\nExemple de réponse prévue : ' + prevue + '\nRéponse de l\'élève : ' + reponse }
  ], 400, { niveau: 'court', effort: 'medium' });
  return { ok: _verdictOk(r), expl: _verdictText(r).replace(/^(IN)?CORRECT\s*[.:!,—–-]*\s*/i, '') };
}
