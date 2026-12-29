/*
  annales-data.js — Bibliotheque d'exercices type Brevet (DNB) pour ScolarIA
  ------------------------------------------------------------------------------
  Fichier de DONNEES uniquement (aucune logique d'app ici).
  Charge dans le HTML avec : <script src="annales-data.js"></script>
  Puis disponible via la variable globale ANNALES.

  STRUCTURE
  ANNALES = {
    pc: {                         // code matiere (pc = physique-chimie)
      nom: "Physique-Chimie",
      icone: "flask",
      themes: [
        {
          id: "ions_ph",          // identifiant unique du theme
          titre: "Les ions et le pH",
          exos: [                 // liste d'exercices du theme
            {
              id: "pc_ions_01",   // identifiant unique de l'exo (jamais en double)
              titre: "...",       // titre court
              diff: "moyen",      // facile | moyen | difficile
              enonce: "...",      // texte de l'enonce
              table: [ [..], [..] ], // OPTIONNEL : tableau (1re ligne = en-tete)
              schema: "<svg>...",    // OPTIONNEL : schema SVG (string)
              questions: ["...", "..."],   // les questions, dans l'ordre
              correction: ["...", "..."],  // la correction, question par question
              piege: "..."        // le petit "piege brevet" a retenir
            }
          ]
        }
      ]
    }
  }

  REGLES DE REDACTION (pour les prochains ajouts) :
  - Strings en "double quotes" : les apostrophes francaises (l', d', qu') passent sans echappement.
  - Pas de guillemets droits " a l'interieur du texte : utiliser les guillemets « ».
  - Le champ schema (SVG, qui contient des guillemets doubles) est en backticks `...`.
  - Verifier les calculs : un exo faux est pire que pas d'exo.
  - 10 themes du programme officiel de 3eme couverts (voir ci-dessous).

  Themes officiels (4 grands themes du programme -> 10 sous-themes ici) :
   - Organisation et transformation de la matiere : ions_ph, atomes_molecules,
     masse_conservation, combustions, masse_volumique
   - Mouvements et interactions : mouvement_vitesse, gravitation
   - L'energie et ses conversions : circuits_ohm, energie_puissance
   - Des signaux pour observer et communiquer : signaux
*/

const ANNALES = {
  pc: {
    nom: "Physique-Chimie",
    icone: "flask",
    themes: [

      /* ================= THEME 1 : LES IONS ET LE pH ================= */
      {
        id: "ions_ph",
        titre: "Les ions et le pH",
        exos: [
          {
            id: "pc_ions_01",
            titre: "Analyse de trois solutions",
            diff: "moyen",
            enonce: "Au laboratoire, Lina analyse trois solutions incolores A, B et C. Elle réalise les tests rassemblés dans le tableau suivant.",
            table: [
              ["Sol.", "Test à la soude", "Nitrate d'argent", "pH"],
              ["A", "précipité bleu", "—", "5"],
              ["B", "précipité rouille", "—", "7"],
              ["C", "aucun précipité", "précipité blanc qui noircit", "9"]
            ],
            questions: [
              "Identifie l'ion métallique présent dans A et dans B.",
              "Quel ion le nitrate d'argent révèle-t-il dans C ? Donne sa formule.",
              "La solution A est-elle acide, neutre ou basique ? Contient-elle plus d'ions H+ ou OH- ?",
              "Range A, B et C de la plus acide à la plus basique."
            ],
            correction: [
              "Précipité bleu -> ion cuivre Cu2+ ; précipité rouille -> ion fer III Fe3+.",
              "Précipité blanc qui noircit à la lumière -> ion chlorure, formule Cl-.",
              "pH 5 < 7 -> A est acide -> elle contient plus d'ions H+ que d'ions OH-.",
              "A (pH 5) < B (pH 7) < C (pH 9)."
            ],
            piege: "Couleur des précipités à la soude : bleu = cuivre, vert = fer II, rouille = fer III. Ne pas confondre."
          },
          {
            id: "pc_ions_02",
            titre: "Sulfate de cuivre et soude",
            diff: "facile",
            enonce: "Hugo dispose d'une solution de sulfate de cuivre. Le papier pH y indique pH = 4. Il ajoute ensuite de la soude (hydroxyde de sodium) goutte à goutte.",
            questions: [
              "La solution de départ est-elle acide ou basique ?",
              "Quel précipité observe-t-on ? La présence de quel ion prouve-t-il ?",
              "Donne la formule de l'ion cuivre.",
              "Comment évolue le pH si on continue d'ajouter de la soude ?"
            ],
            correction: [
              "pH 4 < 7 -> la solution est acide.",
              "Un précipité bleu apparaît -> il prouve la présence d'ions cuivre Cu2+.",
              "Cu2+.",
              "La soude est une base : le pH augmente (il se rapproche de 7 puis dépasse 7)."
            ],
            piege: "Ajouter une base fait MONTER le pH ; ajouter un acide le fait BAISSER."
          },
          {
            id: "pc_ions_03",
            titre: "Du citron à l'eau savonneuse",
            diff: "facile",
            enonce: "Devant Clara, trois béchers contiennent : du jus de citron (pH 2), de l'eau pure (pH 7) et de l'eau savonneuse (pH 9).",
            questions: [
              "Classe les trois liquides du plus acide au plus basique.",
              "Lequel contient le plus d'ions H+ ?",
              "On dilue le jus de citron avec beaucoup d'eau : son pH se rapproche-t-il de 7 ou s'en éloigne-t-il ?",
              "Quelle précaution prendre pour manipuler un acide concentré ?"
            ],
            correction: [
              "citron (pH 2) < eau pure (pH 7) < eau savonneuse (pH 9).",
              "Le plus acide -> le jus de citron contient le plus d'ions H+.",
              "Diluer un acide rapproche son pH de 7.",
              "Porter des lunettes et des gants (un acide concentré est corrosif)."
            ],
            piege: "Diluer un acide ou une base rapproche toujours le pH de 7 (neutre)."
          },
          {
            id: "pc_ions_04",
            titre: "Le précipité vert",
            diff: "facile",
            enonce: "Sami verse de la soude (hydroxyde de sodium) dans une solution : il se forme un précipité vert (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 170 190" role="img" xmlns="http://www.w3.org/2000/svg"><title>Précipité vert</title><desc>La soude fait apparaître un précipité vert.</desc><path d="M65,30 L65,140 A15 9 0 0 0 95,140 L95,30" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="67,128 93,128 89,144 71,144" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.2"/><text x="100" y="138" font-size="11" fill="currentColor" font-family="sans-serif">précipité vert</text></svg>`,
            questions: [
              "Quel ion métallique est présent dans la solution ?",
              "Donne la formule de cet ion.",
              "Quelle couleur de précipité obtiendrait-on avec des ions cuivre ?",
              "Le test à la soude permet-il d'identifier les ions chlorure ?"
            ],
            correction: [
              "Un précipité vert indique la présence d'ions fer II.",
              "Fe2+.",
              "Un précipité bleu.",
              "Non : les ions chlorure s'identifient au nitrate d'argent (précipité blanc)."
            ],
            piege: "Précipités à la soude : vert = fer II, rouille = fer III, bleu = cuivre."
          },
          {
            id: "pc_ions_05",
            titre: "Le pH des produits du quotidien",
            diff: "facile",
            enonce: "Pour un TP, Emma mesure le pH de produits courants : Coca (pH 2,5), lait (pH 6,5), eau de Javel (pH 11).",
            questions: [
              "Lesquels sont acides ?",
              "Lequel est basique ?",
              "Classe-les du plus acide au plus basique.",
              "Lequel est le plus dangereux pour la peau, et pourquoi ?"
            ],
            correction: [
              "Le Coca (2,5) et le lait (6,5) ont un pH inférieur à 7 : ils sont acides.",
              "L'eau de Javel (pH 11 > 7) est basique.",
              "Coca (2,5) < lait (6,5) < eau de Javel (11).",
              "L'eau de Javel : une base forte (pH élevé) est corrosive."
            ],
            piege: "Plus le pH s'éloigne de 7 (vers 0 ou vers 14), plus la solution est agressive."
          },
          {
            id: "pc_ions_06",
            titre: "Pourquoi l'eau salée conduit le courant",
            diff: "moyen",
            enonce: "Yanis remarque que l'eau distillée conduit très mal le courant électrique, alors que l'eau salée le conduit bien.",
            questions: [
              "Qu'est-ce qui permet à l'eau salée de conduire le courant ?",
              "L'eau distillée contient-elle beaucoup d'ions ?",
              "Que se passe-t-il si on ajoute du sel dans l'eau distillée ?",
              "Cite un danger d'utiliser un appareil électrique près de l'eau."
            ],
            correction: [
              "La présence d'ions (des charges électriques mobiles) dans la solution.",
              "Non, très peu d'ions : c'est pour cela qu'elle conduit mal.",
              "Le sel se dissocie en ions : l'eau devient conductrice.",
              "L'eau (surtout salée ou savonneuse) conduit le courant : risque d'électrocution."
            ],
            piege: "Ce sont les IONS, et non l'eau elle-même, qui conduisent le courant."
          },
          {
            id: "pc_ions_07",
            titre: "Neutraliser un acide",
            diff: "moyen",
            enonce: "Nathan mélange un acide (pH 3) avec une base (pH 11) en quantités adaptées. Le pH final mesuré est 7.",
            questions: [
              "Comment qualifie-t-on la solution finale ?",
              "Que s'est-il passé entre l'acide et la base ?",
              "Une solution de pH 7 contient-elle plus d'ions H+ ou OH- ?",
              "Donne un exemple de neutralisation dans la vie courante."
            ],
            correction: [
              "Elle est neutre (pH = 7).",
              "L'acide et la base se sont neutralisés (réaction acide-base).",
              "Autant d'ions H+ que d'ions OH-.",
              "Par exemple un médicament qui neutralise l'acidité de l'estomac, ou une base qui soulage une piqûre."
            ],
            piege: "pH 7 = neutre = autant d'ions H+ que d'ions OH-."
          },
          {
            id: "pc_ions_08",
            titre: "Deux tests sur une eau",
            diff: "moyen",
            enonce: "Sur une eau de source, Sarah ajoute du nitrate d'argent a un échantillon : précipité blanc. Sur un autre échantillon, elle ajoute de la soude : précipité bleu.",
            questions: [
              "Quel ion le nitrate d'argent révèle-t-il ?",
              "Quel ion la soude révèle-t-elle ici ?",
              "Donne les formules de ces deux ions.",
              "Cette eau est-elle un corps pur ?"
            ],
            correction: [
              "L'ion chlorure (précipité blanc).",
              "L'ion cuivre (précipité bleu).",
              "Cl- et Cu2+.",
              "Non : elle contient plusieurs ions dissous, c'est un mélange."
            ],
            piege: "Chaque test révèle un ion précis : nitrate d'argent -> chlorure, soude -> ion métallique."
          },
          {
            id: "pc_ions_09",
            titre: "L'échelle de pH",
            diff: "facile",
            enonce: "Le professeur rappelle à Tom que l'échelle de pH va de 0 à 14 (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 260 110" role="img" xmlns="http://www.w3.org/2000/svg"><title>Échelle de pH</title><desc>De 0 à 14 : acide avant 7, neutre à 7, basique après 7.</desc><rect x="30" y="42" width="200" height="22" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="130" y1="42" x2="130" y2="64" stroke="currentColor" stroke-width="1.5"/><g stroke="currentColor" stroke-width="1"><line x1="30" y1="64" x2="30" y2="70"/><line x1="130" y1="64" x2="130" y2="70"/><line x1="230" y1="64" x2="230" y2="70"/></g><text x="26" y="84" font-size="11" fill="currentColor" font-family="sans-serif">0</text><text x="126" y="84" font-size="11" fill="currentColor" font-family="sans-serif">7</text><text x="222" y="84" font-size="11" fill="currentColor" font-family="sans-serif">14</text><text x="54" y="34" font-size="11" fill="currentColor" font-family="sans-serif">acide</text><text x="111" y="34" font-size="11" fill="currentColor" font-family="sans-serif">neutre</text><text x="165" y="34" font-size="11" fill="currentColor" font-family="sans-serif">basique</text></svg>`,
            questions: [
              "Quelle valeur correspond à une solution neutre ?",
              "Un pH de 0 à 7 correspond à quoi ? de 7 à 14 ?",
              "Une solution de pH 1 est-elle plus ou moins acide qu'une solution de pH 3 ?",
              "Avec quoi mesure-t-on rapidement un pH en classe ?"
            ],
            correction: [
              "pH 7.",
              "0 à 7 : acide ; 7 à 14 : basique.",
              "pH 1 est plus acide que pH 3 (plus on se rapproche de 0, plus c'est acide).",
              "Avec du papier pH (ou un pH-mètre)."
            ],
            piege: "Plus le pH est petit, plus c'est acide ; plus il est grand, plus c'est basique."
          },
          {
            id: "pc_ions_10",
            titre: "Les pluies acides",
            diff: "facile",
            enonce: "Maxime s'intéresse aux pluies acides, dont le pH est inférieur à celui d'une pluie normale (environ 5,5).",
            questions: [
              "Une pluie de pH 4 est-elle acide ?",
              "Est-elle plus ou moins acide qu'une pluie de pH 5,5 ?",
              "Cite une conséquence des pluies acides.",
              "Une pluie de pH 7 serait-elle acide ?"
            ],
            correction: [
              "Oui (pH 4 < 7).",
              "Plus acide (4 < 5,5).",
              "Elles abîment les bâtiments, les forêts, et acidifient les lacs.",
              "Non, elle serait neutre."
            ],
            piege: "Pour comparer l'acidité, on compare les pH : le plus petit est le plus acide."
          },
          {
            id: "pc_ions_11",
            titre: "Manipuler un acide en sécurité",
            diff: "moyen",
            enonce: "Au laboratoire, Jade manipule un acide concentré et une base concentrée.",
            questions: [
              "Ces produits sont-ils dangereux ? Pourquoi ?",
              "Cite deux équipements de protection.",
              "Que faut-il faire en cas de projection sur la peau ?",
              "Pour diluer, verse-t-on l'eau dans l'acide ou l'acide dans l'eau ?"
            ],
            correction: [
              "Oui : ils sont corrosifs (ils attaquent la peau et les yeux).",
              "Des lunettes de protection et des gants (et une blouse).",
              "Rincer abondamment à l'eau et prévenir un adulte.",
              "On verse l'acide dans l'eau, jamais l'eau dans l'acide."
            ],
            piege: "« L'acide dans l'eau » : l'inverse peut provoquer des projections dangereuses."
          },
          {
            id: "pc_ions_12",
            titre: "Analyse complète d'une solution",
            diff: "difficile",
            enonce: "Inès analyse une solution S qui contient des ions cuivre et des ions chlorure. Elle prélève un échantillon : le papier pH indique pH = 5. En ajoutant de la soude, un précipité bleu apparaît. Sur un autre prélèvement, le nitrate d'argent donne un précipité blanc.",
            questions: [
              "Identifie les deux ions présents et donne leurs formules.",
              "La solution S est-elle acide, neutre ou basique ?",
              "On dilue 10 fois la solution S. Le test à la soude donne-t-il encore un précipité bleu ? Justifie.",
              "Après cette dilution, le pH se rapproche-t-il ou s'éloigne-t-il de 7 ?"
            ],
            correction: [
              "Précipité bleu à la soude -> ion cuivre Cu2+ ; précipité blanc au nitrate d'argent -> ion chlorure Cl-.",
              "pH 5 < 7 -> la solution est acide.",
              "Oui : les ions cuivre sont toujours présents (seulement moins concentrés), le test reste positif.",
              "Diluer un acide rapproche son pH de 7 (le pH augmente)."
            ],
            piege: "Diluer réduit la concentration mais ne fait pas disparaître les ions : les tests restent positifs."
          },
          {
            id: "pc_ions_13",
            titre: "Le pH d'une piscine",
            diff: "expert",
            enonce: "L'eau de la piscine de Rayan doit avoir un pH compris entre 7,0 et 7,4. Un technicien mesure pH = 6,2 : l'eau est trop acide. Pour corriger, il ajoute un produit basique, puis remesure : pH = 7,2.",
            questions: [
              "À pH 6,2, l'eau contient-elle plus d'ions H+ ou d'ions OH- ?",
              "Pourquoi l'ajout d'une base permet-il de faire remonter le pH ?",
              "Après traitement, le pH vaut 7,2. Est-il conforme à la norme ?",
              "Si le technicien avait ajouté un acide par erreur, comment aurait évolue le pH ? L'eau aurait-elle été conforme ?",
              "Un baigneur affirme que l'eau salée conduit mieux le courant. A-t-il raison ? Explique avec la notion d'ions."
            ],
            correction: [
              "pH 6,2 < 7 -> plus d'ions H+ que d'ions OH-.",
              "Une base apporte des ions OH- qui neutralisent une partie des ions H+ : le pH augmente.",
              "Oui : 7,2 est bien compris entre 7,0 et 7,4.",
              "Le pH aurait diminue (en dessous de 6,2), l'eau aurait été encore plus acide : non conforme.",
              "Oui : le sel se dissocie en ions, et ce sont les ions qui rendent l'eau conductrice."
            ],
            piege: "Une base fait monter le pH (apporte des OH-) ; un acide le fait baisser (apporte des H+)."
          },
          {
            id: "pc_ions_14",
            titre: "Trois précipités à la soude",
            diff: "moyen",
            enonce: "Adam verse de la soude dans trois tubes A, B et C (voir figure). Tube A : précipité bleu. Tube B : précipité vert. Tube C : précipité rouille.",
            schema: `<svg width="100%" viewBox="0 0 260 185" role="img" xmlns="http://www.w3.org/2000/svg"><title>Trois précipités à la soude</title><desc>Tube A précipité bleu, tube B vert, tube C rouille.</desc><path d="M45,35 L45,125 A13 8 0 0 0 71,125 L71,35" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="47,114 69,114 66,128 50,128" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.2"/><text x="54" y="28" font-size="13" fill="currentColor" font-family="sans-serif">A</text><text x="40" y="150" font-size="10" fill="currentColor" font-family="sans-serif">bleu</text><path d="M110,35 L110,125 A13 8 0 0 0 136,125 L136,35" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="112,114 134,114 131,128 115,128" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.2"/><text x="119" y="28" font-size="13" fill="currentColor" font-family="sans-serif">B</text><text x="111" y="150" font-size="10" fill="currentColor" font-family="sans-serif">vert</text><path d="M175,35 L175,125 A13 8 0 0 0 201,125 L201,35" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="177,114 199,114 196,128 180,128" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.2"/><text x="184" y="28" font-size="13" fill="currentColor" font-family="sans-serif">C</text><text x="172" y="150" font-size="10" fill="currentColor" font-family="sans-serif">rouille</text></svg>`,
            questions: [
              "Identifie l'ion métallique présent dans chaque tube.",
              "Donne la formule de l'ion du tube A.",
              "Lequel des trois tubes contient des ions fer III ?",
              "Quel réactif faut-il utiliser pour tester la présence d'ions chlorure ?"
            ],
            correction: [
              "A : ion cuivre ; B : ion fer II ; C : ion fer III.",
              "Cu2+.",
              "Le tube C (précipité rouille).",
              "Le nitrate d'argent (il donne un précipité blanc avec les ions chlorure)."
            ],
            piege: "À la soude : bleu = cuivre, vert = fer II, rouille = fer III."
          }
        ]
      },

      /* ============== THEME 2 : ATOMES ET MOLECULES ============== */
      {
        id: "atomes_molecules",
        titre: "Atomes et molécules",
        exos: [
          {
            id: "pc_atom_01",
            titre: "Lire une formule chimique",
            diff: "facile",
            enonce: "Pour réviser, Léa écrit deux formules : la molécule d'eau H2O et la molécule de dioxyde de carbone CO2 (voir les modèles).",
            schema: `<svg width="100%" viewBox="0 0 240 150" role="img" xmlns="http://www.w3.org/2000/svg"><title>Modèles de molécules</title><desc>Modèle de l'eau H2O et du dioxyde de carbone CO2.</desc><g stroke="currentColor" stroke-width="2"><line x1="60" y1="72" x2="38" y2="52"/><line x1="60" y1="72" x2="82" y2="52"/></g><circle cx="60" cy="72" r="16" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/><text x="60" y="77" text-anchor="middle" font-size="13" fill="currentColor" font-family="sans-serif">O</text><circle cx="36" cy="50" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="36" y="54" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">H</text><circle cx="84" cy="50" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="84" y="54" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">H</text><text x="60" y="112" text-anchor="middle" font-size="11" fill="currentColor" font-family="sans-serif">H2O</text><g stroke="currentColor" stroke-width="1.6"><line x1="142" y1="68" x2="160" y2="68"/><line x1="142" y1="76" x2="160" y2="76"/><line x1="180" y1="68" x2="198" y2="68"/><line x1="180" y1="76" x2="198" y2="76"/></g><circle cx="170" cy="72" r="15" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/><text x="170" y="77" text-anchor="middle" font-size="13" fill="currentColor" font-family="sans-serif">C</text><circle cx="130" cy="72" r="13" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="130" y="76" text-anchor="middle" font-size="11" fill="currentColor" font-family="sans-serif">O</text><circle cx="210" cy="72" r="13" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="210" y="76" text-anchor="middle" font-size="11" fill="currentColor" font-family="sans-serif">O</text><text x="170" y="112" text-anchor="middle" font-size="11" fill="currentColor" font-family="sans-serif">CO2</text></svg>`,
            questions: [
              "Combien d'atomes, et de quels éléments, compte une molécule d'eau ?",
              "Combien d'atomes au total compte une molécule de CO2 ?",
              "Toutes les molécules d'un corps pur sont-elles identiques ?",
              "Quelle est la différence entre un atome et une molécule ?"
            ],
            correction: [
              "2 atomes d'hydrogène (H) + 1 atome d'oxygène (O) = 3 atomes.",
              "1 atome de carbone + 2 atomes d'oxygène = 3 atomes.",
              "Oui : dans un corps pur, toutes les molécules sont identiques.",
              "Un atome est la plus petite partie d'un élément ; une molécule est un assemblage de plusieurs atomes liés."
            ],
            piege: "L'indice (petit chiffre) ne compte que l'atome écrit juste avant lui."
          },
          {
            id: "pc_atom_02",
            titre: "La structure de l'atome",
            diff: "moyen",
            enonce: "Le professeur explique à Tom qu'un atome est formé d'un noyau (protons et neutrons) entouré d'électrons, et qu'il est électriquement neutre (voir schéma).",
            schema: `<svg width="100%" viewBox="0 0 230 185" role="img" xmlns="http://www.w3.org/2000/svg"><title>Structure d'un atome</title><desc>Un noyau central entouré d'électrons en mouvement.</desc><ellipse cx="115" cy="90" rx="85" ry="34" fill="none" stroke="currentColor" stroke-width="1"/><ellipse cx="115" cy="90" rx="34" ry="85" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="115" cy="90" r="16" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/><text x="115" y="95" text-anchor="middle" font-size="14" fill="currentColor" font-family="sans-serif">+</text><circle cx="200" cy="90" r="4.5" fill="currentColor"/><circle cx="115" cy="5" r="4.5" fill="currentColor"/><circle cx="30" cy="90" r="4.5" fill="currentColor"/><text x="150" y="150" font-size="11" fill="currentColor" font-family="sans-serif">noyau (+)</text><text x="150" y="166" font-size="11" fill="currentColor" font-family="sans-serif">électrons (-)</text></svg>`,
            questions: [
              "Quelles particules portent une charge positive ? une charge négative ?",
              "Pourquoi l'atome est-il électriquement neutre ?",
              "Un atome perd un électron : obtient-on un ion positif ou négatif ?",
              "Comment appelle-t-on un ion positif ? un ion négatif ?"
            ],
            correction: [
              "Les protons sont positifs (+), les électrons sont négatifs (-). Les neutrons n'ont pas de charge.",
              "Il y a autant de protons (+) que d'électrons (-) : les charges se compensent.",
              "Il manque une charge négative -> on obtient un ion positif.",
              "Un ion positif est un cation, un ion négatif est un anion."
            ],
            piege: "Perdre des électrons -> ion positif ; en gagner -> ion négatif (c'est contre-intuitif)."
          },
          {
            id: "pc_atom_03",
            titre: "L'atome de lithium",
            diff: "moyen",
            enonce: "Hugo étudie la composition d'un atome de lithium : 3 protons, 4 neutrons et 3 électrons.",
            questions: [
              "Combien de particules le noyau contient-il ?",
              "L'atome est-il électriquement neutre ? Justifie.",
              "Si cet atome perd un électron, écris la formule de l'ion formé.",
              "La masse de l'atome est-elle surtout dans le noyau ou dans les électrons ?"
            ],
            correction: [
              "Le noyau contient les protons et les neutrons : 3 + 4 = 7 particules.",
              "Oui : 3 protons (+) et 3 électrons (-), les charges se compensent.",
              "Li+ (il manque une charge négative).",
              "Dans le noyau : protons et neutrons sont bien plus lourds que les électrons."
            ],
            piege: "La masse des électrons est négligeable : presque toute la masse est dans le noyau."
          },
          {
            id: "pc_atom_04",
            titre: "Corps pur ou mélange ?",
            diff: "facile",
            enonce: "Pour un TP, Clara observe trois échantillons : (a) de l'eau distillée, (b) de l'eau minérale, (c) du dioxygène O2.",
            questions: [
              "Lesquels sont des corps purs ?",
              "L'eau minérale est-elle un corps pur ? Pourquoi ?",
              "Combien d'atomes une molécule de O2 contient-elle ?",
              "Le dioxygène est-il un corps simple ou compose ?"
            ],
            correction: [
              "L'eau distillée et le dioxygène sont des corps purs.",
              "Non : elle contient de l'eau et des sels minéraux dissous, c'est un mélange.",
              "2 atomes d'oxygène.",
              "Un corps simple (un seul type d'atome)."
            ],
            piege: "Corps simple = un seul élément (O2) ; corps compose = plusieurs éléments (H2O)."
          },
          {
            id: "pc_atom_05",
            titre: "L'atome est surtout du vide",
            diff: "moyen",
            enonce: "Nina apprend qu'un atome a un diamètre de l'ordre de 0,1 nanomètre, et que son noyau est environ 100 000 fois plus petit que l'atome.",
            questions: [
              "L'atome est-il plein de matière ou surtout du vide ?",
              "Où se concentre la masse de l'atome ?",
              "Que trouve-t-on entre le noyau et les électrons ?",
              "Range du plus petit au plus grand : atome, noyau, molécule."
            ],
            correction: [
              "L'atome est essentiellement constitué de vide.",
              "Dans le noyau.",
              "Du vide (les électrons s'y déplacent).",
              "Noyau < atome < molécule."
            ],
            piege: "L'atome est surtout du vide ; sa masse est concentrée dans un noyau minuscule."
          },
          {
            id: "pc_atom_06",
            titre: "Les gaz de l'air",
            diff: "facile",
            enonce: "Sami doit identifier trois molécules à partir de leurs formules : H2 (dihydrogène), N2 (diazote) et H2O (eau).",
            questions: [
              "Combien d'atomes une molécule de dihydrogène contient-elle ?",
              "Le diazote est-il un corps simple ou compose ?",
              "L'eau est-elle un corps simple ou compose ?",
              "Quel gaz est majoritaire dans l'air que nous respirons ?"
            ],
            correction: [
              "2 atomes d'hydrogène.",
              "Un corps simple (un seul élément : l'azote).",
              "Un corps compose (hydrogène + oxygène).",
              "Le diazote N2 (environ 78 % de l'air)."
            ],
            piege: "L'air est surtout du diazote (78 %) ; le dioxygène ne représente que 21 %."
          },
          {
            id: "pc_atom_07",
            titre: "Former l'ion sodium",
            diff: "moyen",
            enonce: "Emma étudie l'atome de sodium : il possède 11 protons et 11 électrons, et peut perdre 1 électron.",
            questions: [
              "L'atome de sodium est-il électriquement neutre ?",
              "Après avoir perdu 1 électron, combien d'électrons reste-t-il ?",
              "Écris la formule de l'ion sodium.",
              "Cet ion est-il un cation ou un anion ?"
            ],
            correction: [
              "Oui : 11 protons (+) et 11 électrons (-).",
              "10 électrons.",
              "Na+.",
              "Un cation (ion positif)."
            ],
            piege: "Le nombre de protons ne change jamais ; seul le nombre d'électrons varie pour former un ion."
          },
          {
            id: "pc_atom_08",
            titre: "Compter les atomes du glucose",
            diff: "moyen",
            enonce: "Maxime cherche la composition du glucose, de formule C6H12O6.",
            questions: [
              "Combien d'atomes de carbone contient-il ?",
              "Combien d'atomes d'hydrogène ?",
              "Combien d'atomes au total dans une molécule de glucose ?",
              "Le glucose est-il un corps simple ou compose ?"
            ],
            correction: [
              "6 atomes de carbone.",
              "12 atomes d'hydrogène.",
              "6 + 12 + 6 = 24 atomes.",
              "Compose (3 éléments différents : C, H et O)."
            ],
            piege: "Pour le total d'atomes, on additionne tous les indices de la formule."
          },
          {
            id: "pc_atom_09",
            titre: "Le modèle de la molécule d'eau",
            diff: "facile",
            enonce: "Pour mieux comprendre, Sarah représente la molécule d'eau par un modèle : une boule (oxygène) reliée à deux boules (hydrogène), voir figure.",
            schema: `<svg width="100%" viewBox="0 0 220 160" role="img" xmlns="http://www.w3.org/2000/svg"><title>Modèle de la molécule d'eau</title><desc>Un atome d'oxygène relie à deux atomes d'hydrogène.</desc><g stroke="currentColor" stroke-width="2.5"><line x1="110" y1="95" x2="72" y2="62"/><line x1="110" y1="95" x2="148" y2="62"/></g><circle cx="110" cy="95" r="24" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/><text x="110" y="101" text-anchor="middle" font-size="16" fill="currentColor" font-family="sans-serif">O</text><circle cx="68" cy="58" r="15" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="68" y="63" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">H</text><circle cx="152" cy="58" r="15" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="152" y="63" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">H</text></svg>`,
            questions: [
              "Combien de liaisons relient les atomes ?",
              "Que représente la boule rouge ?",
              "La formule H2O correspond-elle bien à ce modèle ?",
              "Pourquoi utilise-t-on des modèles moléculaires ?"
            ],
            correction: [
              "2 liaisons (oxygène-hydrogène).",
              "L'atome d'oxygène.",
              "Oui : 2 atomes H et 1 atome O.",
              "Pour visualiser la disposition des atomes dans la molécule."
            ],
            piege: "La formule indique le nombre d'atomes ; le modèle montre leur arrangement."
          },
          {
            id: "pc_atom_10",
            titre: "Les atomes pendant une réaction",
            diff: "moyen",
            enonce: "Le professeur explique à Adam qu'au cours d'une réaction chimique, les molécules sont cassées et les atomes se réorganisent.",
            questions: [
              "Les atomes sont-ils conservés pendant la réaction ?",
              "Les molécules sont-elles les mêmes avant et après ?",
              "Qu'est-ce qui explique la conservation de la masse ?",
              "Peut-on créer un atome lors d'une réaction chimique ?"
            ],
            correction: [
              "Oui, ils sont tous conservés.",
              "Non : de nouvelles molécules se forment.",
              "Les atomes sont conservés (ni créés ni détruits), donc la masse se conserve.",
              "Non : on ne peut ni créer ni détruire d'atomes en chimie."
            ],
            piege: "Les MOLÉCULES changent, mais les ATOMES sont conservés."
          },
          {
            id: "pc_atom_11",
            titre: "Former l'ion chlorure",
            diff: "moyen",
            enonce: "Inès étudie l'atome de chlore : il possède 17 protons et 17 électrons, et peut gagner 1 électron.",
            questions: [
              "L'atome de chlore est-il électriquement neutre ?",
              "Après avoir gagné 1 électron, combien d'électrons possède-t-il ?",
              "Écris la formule de l'ion chlorure.",
              "Cet ion est-il un cation ou un anion ?"
            ],
            correction: [
              "Oui : 17 protons (+) et 17 électrons (-).",
              "18 électrons.",
              "Cl-.",
              "Un anion (ion négatif)."
            ],
            piege: "Gagner un électron ajoute une charge négative : on obtient un ion négatif (anion)."
          },
          {
            id: "pc_atom_12",
            titre: "Atome ou ion ?",
            diff: "difficile",
            enonce: "Pour un exercice, Nathan compare trois entités. X : 8 protons et 8 électrons. Y : 8 protons et 10 électrons. Z : 11 protons et 10 électrons.",
            questions: [
              "Laquelle de ces entités est un atome ? Lesquelles sont des ions ?",
              "Justifie que X est électriquement neutre.",
              "Y a-t-il gagné ou perdu des électrons ? Quelle est sa charge ?",
              "Z a-t-il gagné ou perdu des électrons ? Donne le signe de sa charge."
            ],
            correction: [
              "X est un atome (autant de protons que d'électrons). Y et Z sont des ions (nombres différents).",
              "8 protons (+) et 8 électrons (-) : les charges se compensent, l'atome est neutre.",
              "Y a 10 électrons pour 8 protons : il a GAGNÉ 2 électrons -> charge 2- (ion négatif).",
              "Z a 10 électrons pour 11 protons : il a PERDU 1 électron -> charge positive (ion positif)."
            ],
            piege: "On compare protons et électrons : plus d'électrons -> ion négatif ; moins -> ion positif."
          },
          {
            id: "pc_atom_13",
            titre: "Atomes et combustion du méthane",
            diff: "expert",
            enonce: "Chloé étudie la combustion du méthane, qui s'écrit : CH4 + 2 O2 -> CO2 + 2 H2O.",
            questions: [
              "Combien d'atomes au total dans une molécule de CH4 ? dans une molécule de CO2 ?",
              "Compte les atomes de chaque élément à gauche de l'équation, puis à droite.",
              "Montre que tous les atomes sont conservés.",
              "En déduire pourquoi la masse totale se conserve au cours de la réaction.",
              "La combustion transforme-t-elle les atomes de carbone en un autre élément ? Justifie."
            ],
            correction: [
              "CH4 : 1 + 4 = 5 atomes. CO2 : 1 + 2 = 3 atomes.",
              "À gauche : C = 1, H = 4, O = 2 x 2 = 4. À droite : C = 1, H = 2 x 2 = 4, O = 2 + 2 = 4.",
              "C : 1 = 1 ; H : 4 = 4 ; O : 4 = 4 -> tous les atomes sont conservés.",
              "Les atomes ne sont ni créés ni détruits, seulement réorganisés : la masse totale reste identique.",
              "Non : un atome de carbone reste un atome de carbone (en chimie, les éléments ne changent pas de nature)."
            ],
            piege: "En chimie, les atomes se réorganisent mais ne changent jamais de nature."
          },
          {
            id: "pc_atom_14",
            titre: "Lire deux formules",
            diff: "moyen",
            enonce: "Jade doit analyser deux molécules : le dioxyde de soufre SO2 et l'ammoniac NH3.",
            questions: [
              "Combien d'atomes au total dans une molécule de SO2 ? dans une molécule de NH3 ?",
              "Ces deux molécules sont-elles des corps simples ou composés ?",
              "Cite les éléments présents dans la molécule de NH3.",
              "La molécule de dioxygène O2 est-elle un corps simple ? Pourquoi ?"
            ],
            correction: [
              "SO2 : 1 + 2 = 3 atomes ; NH3 : 1 + 3 = 4 atomes.",
              "Des corps composés (elles contiennent plusieurs éléments différents).",
              "L'azote (N) et l'hydrogène (H).",
              "Oui : elle ne contient qu'un seul type d'atome (l'oxygène)."
            ],
            piege: "Corps compose = plusieurs éléments ; corps simple = un seul type d'atome."
          }
        ]
      },

      /* ====== THEME 3 : CONSERVATION DE LA MASSE / REACTIONS ====== */
      {
        id: "masse_conservation",
        titre: "Conservation de la masse",
        exos: [
          {
            id: "pc_masse_01",
            titre: "La bougie qui brûle",
            diff: "moyen",
            enonce: "Pour un exercice, Lucas fait réagir 4 g de méthane avec 16 g de dioxygène. Il se forme du dioxyde de carbone et de l'eau.",
            questions: [
              "Énonce le principe de conservation de la masse.",
              "Quelle est la masse totale des produits formes ?",
              "Les atomes sont-ils créés ou détruits pendant une réaction chimique ?",
              "Pourquoi une bougie qui brûle semble-t-elle « perdre » de la masse ?"
            ],
            correction: [
              "La masse totale se conserve : masse des réactifs = masse des produits.",
              "4 + 16 = 20 g de produits.",
              "Ni créés ni détruits : les atomes sont seulement réarrangés.",
              "Les produits (CO2, vapeur d'eau) s'échappent dans l'air et ne sont pas pesés."
            ],
            piege: "Rien ne se perd : les gaz produits partent simplement dans l'air."
          },
          {
            id: "pc_masse_02",
            titre: "Fer et soufre en tube fermé",
            diff: "moyen",
            enonce: "Emma fait réagir du fer avec du soufre dans un tube fermé. Avant la réaction : 5,6 g de fer et 3,2 g de soufre.",
            questions: [
              "Quelle masse de sulfure de fer obtient-on si tout réagit ?",
              "Pourquoi le tube doit-il être fermé pour vérifier la conservation ?",
              "Un système fermé échange-t-il de la matière avec l'extérieur ?",
              "Si on mesurait 8,5 g, l'expérience respecterait-elle la conservation ?"
            ],
            correction: [
              "5,6 + 3,2 = 8,8 g de sulfure de fer.",
              "Pour qu'aucun gaz ne s'échappe (sinon la masse mesurée diminuerait).",
              "Non : un système fermé n'échange pas de matière avec l'extérieur.",
              "Non : 8,5 g n'est pas égal à 8,8 g -> il manquerait de la masse (fuite ou erreur de mesure)."
            ],
            piege: "La conservation ne se vérifie qu'en système FERMÉ."
          },
          {
            id: "pc_masse_03",
            titre: "Équilibrer une équation",
            diff: "facile",
            enonce: "Le professeur écrit au tableau la combustion du carbone : C + O2 -> CO2.",
            questions: [
              "Compte les atomes de chaque élément à gauche, puis à droite.",
              "L'équation est-elle équilibrée ?",
              "Que représente la flèche ?",
              "Cite les réactifs et le produit."
            ],
            correction: [
              "À gauche : 1 C et 2 O. À droite : 1 C et 2 O.",
              "Oui : il y a autant d'atomes de chaque élément des deux côtés.",
              "Elle indique le sens de la transformation : réactifs -> produits.",
              "Réactifs : carbone C et dioxygène O2 ; produit : dioxyde de carbone CO2."
            ],
            piege: "Équilibrer = même nombre d'atomes de chaque élément à gauche et à droite."
          },
          {
            id: "pc_masse_04",
            titre: "Dissoudre du sucre",
            diff: "facile",
            enonce: "Clara dissout 5 g de sucre dans 95 g d'eau, dans un bécher posé sur une balance.",
            questions: [
              "Quelle masse la balance indique-t-elle après dissolution ?",
              "Le sucre a-t-il disparu ?",
              "La dissolution est-elle une transformation physique ou chimique ?",
              "Comment récupérer le sucre ?"
            ],
            correction: [
              "5 + 95 = 100 g : la masse se conserve.",
              "Non, il est dissous (mélange homogène).",
              "Physique : aucune nouvelle espèce chimique n'est créée.",
              "Par évaporation de l'eau."
            ],
            piege: "Dissoudre ne fait pas disparaître la matière : la masse totale reste la même."
          },
          {
            id: "pc_masse_05",
            titre: "La synthèse de l'eau",
            diff: "moyen",
            enonce: "Tom étudie la synthèse de l'eau, qui s'écrit : 2 H2 + O2 -> 2 H2O.",
            questions: [
              "Combien d'atomes d'hydrogène à gauche ? à droite ?",
              "Combien d'atomes d'oxygène à gauche ? à droite ?",
              "L'équation est-elle équilibrée ?",
              "À quoi servent les nombres places devant les molécules ?"
            ],
            correction: [
              "À gauche : 2 x 2 = 4 H ; à droite : 2 x 2 = 4 H.",
              "À gauche : 2 O ; à droite : 2 x 1 = 2 O.",
              "Oui : autant d'atomes de chaque élément des deux côtés.",
              "Ce sont les coefficients : ils équilibrent l'équation (nombre de molécules)."
            ],
            piege: "Le grand nombre devant multiplie TOUTE la molécule ; l'indice ne multiplie qu'un atome."
          },
          {
            id: "pc_masse_06",
            titre: "Physique ou chimique ?",
            diff: "moyen",
            enonce: "Nina observe deux transformations : (a) de la glace qui fond, (b) du bois qui brûle.",
            questions: [
              "Laquelle est une transformation physique ? Pourquoi ?",
              "Laquelle est une transformation chimique ? Pourquoi ?",
              "Dans les deux cas, la masse totale est-elle conservée ?",
              "Comment reconnaît-on qu'une transformation est chimique ?"
            ],
            correction: [
              "La fonte de la glace : c'est de l'eau avant et après (simple changement d'état).",
              "La combustion du bois : de nouvelles substances apparaissent (cendres, gaz).",
              "Oui : dans les deux cas la masse totale se conserve.",
              "Quand de nouvelles espèces chimiques se forment (changement de couleur, gaz, chaleur...)."
            ],
            piege: "Changement d'état = physique ; apparition de nouvelles substances = chimique."
          },
          {
            id: "pc_masse_07",
            titre: "Retrouver une masse manquante",
            diff: "moyen",
            enonce: "Lors d'une réaction étudiée par Adam, 12 g de carbone réagissent avec du dioxygène pour former 44 g de dioxyde de carbone.",
            questions: [
              "Écris l'égalité des masses (conservation).",
              "Quelle masse de dioxygène a réagi ?",
              "Cette réaction est-elle une combustion ?",
              "Le dioxygène est-il un réactif ou un produit ?"
            ],
            correction: [
              "masse(carbone) + masse(dioxygène) = masse(dioxyde de carbone).",
              "44 - 12 = 32 g de dioxygène.",
              "Oui : du carbone qui brûle dans le dioxygène.",
              "Un réactif (il est consommé)."
            ],
            piege: "On retrouve une masse manquante grâce à la conservation : produits - réactif connu."
          },
          {
            id: "pc_masse_08",
            titre: "Le clou qui rouille",
            diff: "moyen",
            enonce: "Sami remarque qu'un clou en fer rouille à l'air libre : sa masse augmente au fil des semaines.",
            questions: [
              "Avec quel gaz le fer réagit-il pour rouiller ?",
              "Pourquoi la masse du clou augmente-t-elle ?",
              "La conservation de la masse est-elle respectée ?",
              "Comment empêcher un objet en fer de rouiller ?"
            ],
            correction: [
              "Le dioxygène de l'air (en présence d'eau).",
              "Le fer capte des atomes d'oxygène, donc sa masse augmente.",
              "Oui, si on compte le dioxygène consommé.",
              "En le peignant, le graissant ou en le recouvrant (galvanisation)."
            ],
            piege: "La rouille fait GAGNER de la masse au fer (il capte de l'oxygène)."
          },
          {
            id: "pc_masse_09",
            titre: "Lire l'équation du méthane",
            diff: "moyen",
            enonce: "Maxime analyse l'équation : CH4 + 2 O2 -> CO2 + 2 H2O.",
            questions: [
              "Combien d'atomes de carbone de chaque côté ?",
              "Combien d'atomes d'hydrogène de chaque côté ?",
              "L'équation respecte-t-elle la conservation des atomes ?",
              "Que devient le nombre total d'atomes au cours de la réaction ?"
            ],
            correction: [
              "1 atome C à gauche (CH4), 1 atome C à droite (CO2).",
              "4 atomes H à gauche (CH4), 4 atomes H à droite (2 H2O).",
              "Oui : autant d'atomes de chaque élément des deux côtés.",
              "Il reste constant (les atomes sont conservés)."
            ],
            piege: "Une équation équilibrée traduit la conservation des atomes."
          },
          {
            id: "pc_masse_10",
            titre: "Le ballon qui gonfle",
            diff: "moyen",
            enonce: "Sarah fait réagir du vinaigre avec du bicarbonate dans une bouteille fermée par un ballon. Un gaz se forme et gonfle le ballon (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 200 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Bouteille fermée par un ballon</title><desc>Le gaz formé gonfle le ballon, en système fermé.</desc><rect x="78" y="95" width="60" height="88" rx="7" fill="none" stroke="currentColor" stroke-width="2"/><rect x="99" y="72" width="18" height="26" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="108" cy="46" rx="24" ry="28" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/><line x1="78" y1="150" x2="138" y2="150" stroke="currentColor" stroke-width="1.2"/><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="100" cy="135" r="2.5"/><circle cx="116" cy="125" r="2.5"/><circle cx="108" cy="114" r="2"/></g><text x="143" y="46" font-size="11" fill="currentColor" font-family="sans-serif">ballon</text></svg>`,
            questions: [
              "La masse totale du système (bouteille + ballon) change-t-elle ?",
              "Pourquoi le ballon gonfle-t-il ?",
              "Sans le ballon, observerait-on une perte de masse ?",
              "Quel gaz est probablement produit ?"
            ],
            correction: [
              "Non : en système fermé, la masse totale se conserve.",
              "Un gaz se forme et vient occuper le ballon.",
              "Oui : le gaz s'échapperait et la masse mesurée diminuerait.",
              "Du dioxyde de carbone CO2."
            ],
            piege: "En système fermé, même s'il se forme un gaz, la masse totale ne change pas."
          },
          {
            id: "pc_masse_11",
            titre: "Former de l'oxyde de cuivre",
            diff: "moyen",
            enonce: "Inès chauffe 8 g de cuivre avec 2 g de dioxygène. Tout réagit et forme de l'oxyde de cuivre.",
            questions: [
              "Quelle masse d'oxyde de cuivre obtient-on ?",
              "Quelle loi utilises-tu ?",
              "Le cuivre et le dioxygène sont-ils des réactifs ou des produits ?",
              "Cette transformation est-elle physique ou chimique ?"
            ],
            correction: [
              "8 + 2 = 10 g d'oxyde de cuivre.",
              "La conservation de la masse.",
              "Des réactifs.",
              "Chimique : une nouvelle substance (l'oxyde de cuivre) se forme."
            ],
            piege: "Masse des produits = somme des masses des réactifs (en système fermé)."
          },
          {
            id: "pc_masse_12",
            titre: "Combustion et masse des gaz",
            diff: "difficile",
            enonce: "Pour un exercice, Nathan brûle 24 g de carbone. La combustion complète consommé 64 g de dioxygène et produit du dioxyde de carbone, dans un système fermé.",
            questions: [
              "Écris la relation de conservation des masses pour cette réaction.",
              "Calcule la masse de dioxyde de carbone produite.",
              "Si la combustion avait lieu à l'air libre sur une balance, celle-ci indiquerait-elle cette masse ? Pourquoi ?",
              "Le carbone se transforme-t-il en un autre élément ? Justifie."
            ],
            correction: [
              "m(carbone) + m(dioxygène) = m(dioxyde de carbone).",
              "24 + 64 = 88 g de dioxyde de carbone.",
              "Non : le CO2 est un gaz qui s'échappe, la balance ne le pèse pas (masse mesurée plus faible).",
              "Non : les atomes de carbone se retrouvent dans le CO2, ils ne changent pas de nature."
            ],
            piege: "La conservation n'est vraie qu'en comptant TOUS les réactifs et produits, gaz compris."
          },
          {
            id: "pc_masse_13",
            titre: "Vérifier la conservation de la masse",
            diff: "expert",
            enonce: "Chloé chauffe dans un tube fermé 5,6 g de fer avec 3,2 g de soufre (voir figure). La réaction forme du sulfure de fer (un solide). Elle pèse le tube et son contenu avant et après la réaction.",
            schema: `<svg width="100%" viewBox="0 0 230 175" role="img" xmlns="http://www.w3.org/2000/svg"><title>Tube fermé sur une balance</title><desc>En système fermé, la masse totale ne change pas.</desc><path d="M60,150 L70,120 L160,120 L170,150 Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="78" y1="120" x2="152" y2="120" stroke="currentColor" stroke-width="2"/><rect x="80" y="100" width="70" height="18" rx="9" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="118" y="130" width="34" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="82" y="95" font-size="10" fill="currentColor" font-family="sans-serif">tube fermé</text></svg>`,
            questions: [
              "Quelle masse de sulfure de fer obtient-on si tout réagit ?",
              "La masse totale du tube change-t-elle pendant la réaction ? Justifie.",
              "Si on ouvre le tube après réaction, la masse mesurée change-t-elle ? Pourquoi le sulfure de fer ne produit-il pas de gaz ?",
              "On refait l'expérience avec un tube fissure (non étanche). La conservation est-elle vérifiable ? Explique.",
              "Conclure : à quelle condition peut-on vérifier expérimentalement la conservation de la masse ?"
            ],
            correction: [
              "5,6 + 3,2 = 8,8 g de sulfure de fer.",
              "Non : aucun échange avec l'extérieur (système fermé), la masse totale reste constante.",
              "Non : le sulfure de fer est un solide, aucun gaz ne se forme ni ne s'échappe -> la masse ne change pas.",
              "Non : par la fissure, de la matière (gaz, air) pourrait entrer ou sortir, ce qui fausserait la mesure.",
              "Il faut un système fermé (étanche), pour qu'aucune matière n'échange avec l'extérieur."
            ],
            piege: "La conservation de la masse ne se vérifie que dans un système parfaitement fermé."
          },
          {
            id: "pc_masse_14",
            titre: "Le comprimé effervescent",
            diff: "difficile",
            enonce: "Jade dissout un comprimé effervescent dans l'eau, dans un bécher ouvert posé sur une balance (voir figure). Des bulles de gaz se forment et la masse affichée diminue.",
            schema: `<svg width="100%" viewBox="0 0 230 180" role="img" xmlns="http://www.w3.org/2000/svg"><title>Bécher ouvert sur une balance</title><desc>Le gaz s'échappe : la masse mesurée diminue.</desc><path d="M60,155 L70,125 L160,125 L170,155 Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="78" y1="125" x2="152" y2="125" stroke="currentColor" stroke-width="2"/><path d="M95,95 L99,123 L131,123 L135,95" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="97" y1="108" x2="133" y2="108" stroke="currentColor" stroke-width="1"/><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="108" cy="100" r="2"/><circle cx="120" cy="92" r="2"/><circle cx="114" cy="84" r="1.6"/></g><path d="M192,116 l0,26 m-6,-8 l6,8 l6,-8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><text x="176" y="110" font-size="10" fill="currentColor" font-family="sans-serif">masse</text></svg>`,
            questions: [
              "Pourquoi la masse affichée diminue-t-elle ?",
              "La conservation de la masse est-elle réellement violée ?",
              "Comment faudrait-il réaliser l'expérience pour vérifier la conservation ?",
              "Quel gaz s'échappe le plus souvent dans ce type de réaction ?"
            ],
            correction: [
              "Un gaz se forme et s'échappe dans l'air : la balance ne le pèse plus.",
              "Non : si on comptait le gaz parti, la masse totale serait conservée.",
              "En système fermé (récipient bouche), pour retenir le gaz formé.",
              "Du dioxyde de carbone CO2."
            ],
            piege: "En système ouvert, le gaz qui s'échappe fait baisser la masse mesurée, sans violer la conservation."
          }
        ]
      },

      /* ================= THEME 4 : COMBUSTIONS ================= */
      {
        id: "combustions",
        titre: "Les combustions",
        exos: [
          {
            id: "pc_comb_01",
            titre: "Combustion du carbone",
            diff: "facile",
            enonce: "Pour son TP, Lucas réalise la combustion complète du carbone dans le dioxygène. Le gaz formé trouble l'eau de chaux (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 210 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Test à l'eau de chaux</title><desc>Le gaz formé trouble l'eau de chaux.</desc><path d="M75,45 L75,165 A18 12 0 0 0 111,165 L111,45" fill="none" stroke="currentColor" stroke-width="2"/><line x1="75" y1="98" x2="111" y2="98" stroke="currentColor" stroke-width="1.2"/><g fill="currentColor" fill-opacity="0.3"><circle cx="86" cy="122" r="3"/><circle cx="99" cy="138" r="3"/><circle cx="92" cy="152" r="2.5"/><circle cx="103" cy="118" r="2.5"/></g><path d="M38,32 L93,32 L93,82" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="93" cy="90" r="2"/><circle cx="93" cy="104" r="2"/></g><text x="118" y="128" font-size="10" fill="currentColor" font-family="sans-serif">eau de chaux</text><text x="118" y="142" font-size="10" fill="currentColor" font-family="sans-serif">qui se trouble</text></svg>`,
            questions: [
              "Quel gaz se forme ? Comment le test à l'eau de chaux le prouve-t-il ?",
              "Quels sont les deux réactifs ?",
              "Que se passe-t-il s'il manque de dioxygène ?",
              "Pourquoi parle-t-on de réaction exothermique ?"
            ],
            correction: [
              "Du dioxyde de carbone CO2 : l'eau de chaux se trouble (devient blanche laiteuse).",
              "Le carbone et le dioxygène.",
              "La combustion est incomplète : elle peut produire du monoxyde de carbone CO, un gaz toxique.",
              "Parce qu'elle libère de la chaleur (exo = vers l'extérieur)."
            ],
            piege: "Combustion incomplète -> monoxyde de carbone CO, gaz inodore et mortel."
          },
          {
            id: "pc_comb_02",
            titre: "Combustion du méthane",
            diff: "moyen",
            enonce: "Le professeur écrit au tableau la combustion du méthane (gaz de ville) : CH4 + 2 O2 -> CO2 + 2 H2O.",
            questions: [
              "Cite le combustible et le comburant.",
              "Quels sont les produits de cette combustion ?",
              "Vérifie que l'équation est équilibrée pour l'oxygène (O).",
              "Pourquoi faut-il aérer une pièce où fonctionne une chaudière à gaz ?"
            ],
            correction: [
              "Combustible : méthane CH4 ; comburant : dioxygène O2.",
              "Du dioxyde de carbone CO2 et de l'eau H2O.",
              "À gauche : 2 x 2 = 4 atomes O. À droite : 2 (dans CO2) + 2 (dans les 2 H2O) = 4 atomes O. C'est équilibré.",
              "Pour apporter assez de dioxygène et éviter la combustion incomplète (CO toxique)."
            ],
            piege: "Le triangle du feu : combustible + comburant + énergie d'activation."
          },
          {
            id: "pc_comb_03",
            titre: "La laine de fer qui brûle",
            diff: "difficile",
            enonce: "Emma enflamme de la laine de fer (paille de fer) à l'air libre, posée sur une balance. Elle observe que sa masse augmente (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 230 170" role="img" xmlns="http://www.w3.org/2000/svg"><title>Pesée de la laine de fer</title><desc>La masse mesurée augmente pendant la combustion.</desc><path d="M60,150 L70,120 L160,120 L170,150 Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="78" y1="120" x2="152" y2="120" stroke="currentColor" stroke-width="2"/><line x1="115" y1="120" x2="115" y2="106" stroke="currentColor" stroke-width="1.5"/><line x1="92" y1="106" x2="138" y2="106" stroke="currentColor" stroke-width="2"/><path d="M104,106 q4,-12 13,-6 q11,-4 7,8 Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/><rect x="120" y="130" width="34" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M192,118 l0,-24 m-6,8 l6,-8 l6,8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><text x="178" y="138" font-size="10" fill="currentColor" font-family="sans-serif">masse</text></svg>`,
            questions: [
              "Avec quel gaz de l'air le fer réagit-il ?",
              "Pourquoi la masse du solide augmente-t-elle alors que le fer brûle ?",
              "Cela contredit-il la conservation de la masse ?",
              "Nomme le produit formé."
            ],
            correction: [
              "Avec le dioxygène O2 de l'air.",
              "Le fer fixe les atomes d'oxygène de l'air : la masse du solide augmente d'autant.",
              "Non : si on comptait aussi le dioxygène consommé, la masse totale se conserve.",
              "De l'oxyde de fer."
            ],
            piege: "Le solide gagne la masse de l'oxygène capté ; rien n'est créé, tout se conserve."
          },
          {
            id: "pc_comb_04",
            titre: "Le triangle du feu",
            diff: "facile",
            enonce: "Le professeur rappelle à Tom que, pour qu'un feu existe, il faut réunir trois éléments : un combustible, un comburant et une source de chaleur.",
            questions: [
              "Comment s'appelle le schéma de ces trois éléments ?",
              "Quel est le comburant le plus courant ?",
              "Pour éteindre un feu, que peut-on retirer ?",
              "Pourquoi souffler peut-il éteindre une petite flamme mais attiser un grand feu ?"
            ],
            correction: [
              "Le triangle du feu.",
              "Le dioxygène de l'air.",
              "L'un des trois : le combustible, le comburant (étouffer) ou la chaleur (refroidir).",
              "Souffler retire la chaleur d'une petite flamme ; sur un grand feu, on apporte surtout du dioxygène qui l'alimente."
            ],
            piege: "Retirer UN seul côté du triangle du feu suffit à éteindre le feu."
          },
          {
            id: "pc_comb_05",
            titre: "Le réchaud à butane",
            diff: "moyen",
            enonce: "En camping, Sarah utilise un réchaud à butane. La combustion complète produit du dioxyde de carbone et de l'eau.",
            questions: [
              "Quel gaz, teste à l'eau de chaux, prouve la formation de CO2 ?",
              "Comment mettre en évidence la formation d'eau ?",
              "Qu'est-ce qui différencie une combustion complète d'une incomplète ?",
              "Quel danger représente une combustion incomplète dans une pièce fermée ?"
            ],
            correction: [
              "Le dioxyde de carbone : il trouble l'eau de chaux.",
              "Avec du sulfate de cuivre anhydre (blanc) qui bleuit en présence d'eau, ou la buée qui se dépose.",
              "Complète : assez de dioxygène (flamme bleue) ; incomplète : manque de dioxygène (flamme jaune, suie).",
              "La formation de monoxyde de carbone CO, un gaz toxique et mortel."
            ],
            piege: "Flamme bleue = combustion complète ; flamme jaune et suie = incomplète (danger CO)."
          },
          {
            id: "pc_comb_06",
            titre: "Brûler de l'éthanol",
            diff: "moyen",
            enonce: "Nathan brûle de l'éthanol. La masse d'éthanol diminue et il se forme des gaz.",
            questions: [
              "Une combustion est-elle une transformation physique ou chimique ?",
              "Cite les réactifs.",
              "Pourquoi la masse d'éthanol semble-t-elle diminuer ?",
              "La masse totale (en comptant les gaz) est-elle conservée ?"
            ],
            correction: [
              "Chimique : de nouvelles substances (CO2, eau) se forment.",
              "L'éthanol (combustible) et le dioxygène (comburant).",
              "Parce que les produits formes sont des gaz qui s'échappent.",
              "Oui : en comptant tous les réactifs et tous les produits, la masse se conserve."
            ],
            piege: "La masse du combustible « disparaît » dans les gaz produits, mais rien n'est perdu."
          },
          {
            id: "pc_comb_07",
            titre: "Le danger du monoxyde de carbone",
            diff: "moyen",
            enonce: "La chaudière à gaz de la maison de Léa, mal réglée, produit une flamme jaune au lieu d'une flamme bleue.",
            questions: [
              "Que révèle une flamme jaune ?",
              "Quel gaz dangereux peut alors se former ?",
              "Pourquoi ce gaz est-il particulièrement dangereux ?",
              "Quel appareil installe-t-on pour s'en protéger ?"
            ],
            correction: [
              "Une combustion incomplète (manque de dioxygène).",
              "Du monoxyde de carbone CO.",
              "Il est inodore, incolore et toxique : on ne le détecte pas sans appareil.",
              "Un détecteur de monoxyde de carbone."
            ],
            piege: "Le CO est mortel et indétectable par l'odorat : un détecteur est indispensable."
          },
          {
            id: "pc_comb_08",
            titre: "Le fer dans le dioxygène pur",
            diff: "moyen",
            enonce: "Sami plonge de la laine de fer incandescente dans un flacon de dioxygène pur : elle brûle vivement avec des étincelles.",
            questions: [
              "Pourquoi la combustion est-elle plus vive dans le dioxygène pur que dans l'air ?",
              "Quel est le comburant ?",
              "Le fer est-il le combustible ou le comburant ?",
              "Quel solide se forme ?"
            ],
            correction: [
              "L'air ne contient que 21 % de dioxygène ; dans le dioxygène pur, il y en a beaucoup plus.",
              "Le dioxygène.",
              "Le combustible.",
              "De l'oxyde de fer."
            ],
            piege: "Plus il y a de comburant (dioxygène), plus la combustion est vive."
          },
          {
            id: "pc_comb_09",
            titre: "Le barbecue dans un garage",
            diff: "facile",
            enonce: "Karim sait qu'on ne doit jamais utiliser un barbecue au charbon dans un local fermé.",
            questions: [
              "Quel gaz dangereux peut s'accumuler ?",
              "Pourquoi ce gaz se forme-t-il ?",
              "Pourquoi le local fermé aggrave-t-il le danger ?",
              "Que ressent une personne intoxiquée au départ ?"
            ],
            correction: [
              "Le monoxyde de carbone CO.",
              "Par combustion incomplète du charbon (manque de dioxygène).",
              "Le dioxygène s'épuise et le CO s'accumule sans pouvoir s'évacuer.",
              "Des maux de tête, des nausées, de la fatigue (signes d'intoxication)."
            ],
            piege: "Jamais de combustion (barbecue, brasero) dans un local fermé : risque de CO."
          },
          {
            id: "pc_comb_10",
            titre: "Identifier les produits d'une combustion",
            diff: "difficile",
            enonce: "Pour son TP, Inès recueille les gaz d'une combustion d'hydrocarbure. Un test trouble l'eau de chaux ; un autre fait bleuir le sulfate de cuivre anhydre.",
            questions: [
              "Que prouve le trouble de l'eau de chaux ?",
              "Que prouve le bleuissement du sulfate de cuivre anhydre ?",
              "Quels sont donc les deux produits formes ?",
              "De quels éléments l'hydrocarbure de départ est-il formé ?"
            ],
            correction: [
              "La présence de dioxyde de carbone CO2.",
              "La présence d'eau H2O.",
              "Du dioxyde de carbone et de l'eau.",
              "De carbone et d'hydrogène (on retrouve C dans CO2 et H dans H2O)."
            ],
            piege: "Eau de chaux troublée -> CO2 ; sulfate de cuivre anhydre qui bleuit -> eau."
          },
          {
            id: "pc_comb_11",
            titre: "Une réaction qui chauffe",
            diff: "facile",
            enonce: "Maxime observe que la combustion du gaz libère de la chaleur et de la lumière.",
            questions: [
              "Une combustion est-elle exothermique ou endothermique ?",
              "Que signifie « exothermique » ?",
              "Donne une application qui utilise la chaleur d'une combustion.",
              "Faut-il un apport d'énergie pour démarrer une combustion ?"
            ],
            correction: [
              "Exothermique.",
              "Qui libère de la chaleur vers l'extérieur.",
              "Le chauffage, la cuisson, les moteurs thermiques...",
              "Oui : une source de chaleur (étincelle, flamme) pour atteindre la température d'inflammation."
            ],
            piege: "La combustion LIBÈRE de l'énergie, mais il en faut un peu pour la démarrer."
          },
          {
            id: "pc_comb_12",
            titre: "Combustion du carbone et masse",
            diff: "difficile",
            enonce: "Pour un exercice, Adam étudie la combustion du carbone : C + O2 -> CO2. Il fait brûler 3 g de carbone dans un flacon contenant 8 g de dioxygène. Tout réagit.",
            questions: [
              "Cite le combustible et le comburant.",
              "Quel test permet d'identifier le gaz produit ? Quel résultat attend-on ?",
              "Calcule la masse de dioxyde de carbone formée (conservation de la masse).",
              "Pourquoi, dans un espace clos, la combustion finit-elle par s'arrêter ?"
            ],
            correction: [
              "Combustible : le carbone ; comburant : le dioxygène.",
              "Le test à l'eau de chaux : elle se trouble (devient blanche) en présence de dioxyde de carbone.",
              "3 + 8 = 11 g de dioxyde de carbone.",
              "Le dioxygène s'épuise : sans comburant, la combustion s'arrête."
            ],
            piege: "Sans dioxygène, pas de combustion : elle cesse quand le comburant est consommé."
          },
          {
            id: "pc_comb_13",
            titre: "Sécurité d'une chaudière à gaz",
            diff: "expert",
            enonce: "La chaudière de l'immeuble de Chloé brûle du gaz naturel (méthane). Mal entretenue, elle produit une flamme jaune. La combustion complète s'écrit : CH4 + 2 O2 -> CO2 + 2 H2O.",
            questions: [
              "Identifie le combustible et le comburant.",
              "Vérifie que l'équation est équilibrée pour le carbone, l'hydrogène et l'oxygène.",
              "Que révèle une flamme jaune au lieu d'une flamme bleue ?",
              "Quel gaz dangereux peut alors se former ? Pourquoi est-il indétectable par l'odorat ?",
              "Cite deux mesures de sécurité pour éviter une intoxication."
            ],
            correction: [
              "Combustible : méthane CH4 ; comburant : dioxygène O2.",
              "C : 1 = 1 ; H : 4 = 4 ; O : 2 x 2 = 4 à gauche et 2 + 2 = 4 à droite -> équilibrée.",
              "Une combustion incomplète (le dioxygène est en quantité insuffisante).",
              "Du monoxyde de carbone CO ; il est inodore et incolore, donc l'odorat ne le détecte pas.",
              "Aérer la pièce, faire entretenir la chaudière, installer un détecteur de monoxyde de carbone."
            ],
            piege: "Flamme jaune = combustion incomplète = risque de monoxyde de carbone (mortel)."
          },
          {
            id: "pc_comb_14",
            titre: "La bougie sous un bocal",
            diff: "facile",
            enonce: "Eva compare la combustion d'une bougie à l'air libre et sous un bocal retourné qui l'enferme (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 200 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Bougie sous un bocal</title><desc>Un bocal retourné enferme une bougie allumée.</desc><line x1="30" y1="172" x2="170" y2="172" stroke="currentColor" stroke-width="2"/><path d="M55,172 L55,82 Q55,45 100,45 Q145,45 145,82 L145,172" fill="none" stroke="currentColor" stroke-width="2"/><rect x="92" y="120" width="16" height="48" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="100" y1="120" x2="100" y2="110" stroke="currentColor" stroke-width="1.5"/><path d="M100,94 q8,11 0,22 q-8,-11 0,-22 Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.4"/><text x="150" y="60" font-size="11" fill="currentColor" font-family="sans-serif">bocal</text></svg>`,
            questions: [
              "Sous le bocal, que devient la flamme au bout d'un moment ?",
              "Pourquoi s'éteint-elle ?",
              "Quel gaz a été consommé sous le bocal ?",
              "À l'air libre, pourquoi la bougie continue-t-elle de brûler ?"
            ],
            correction: [
              "Elle s'éteint.",
              "Le dioxygène enfermé sous le bocal s'épuise.",
              "Le dioxygène.",
              "L'air apporte en permanence du dioxygène neuf."
            ],
            piege: "Sans renouvellement de dioxygène, la combustion finit par s'arrêter."
          }
        ]
      },

      /* =========== THEME 5 : MASSE VOLUMIQUE ET CONCENTRATION =========== */
      {
        id: "masse_volumique",
        titre: "Masse volumique et concentration",
        exos: [
          {
            id: "pc_mv_01",
            titre: "La masse volumique du cuivre",
            diff: "moyen",
            enonce: "Pour son TP, Léa pèse un échantillon de cuivre : il a une masse de 89 g et un volume de 10 cm3.",
            questions: [
              "Rappelle la formule de la masse volumique.",
              "Calcule la masse volumique du cuivre en g/cm3.",
              "L'eau a une masse volumique de 1 g/cm3 : le cuivre coule-t-il dans l'eau ?",
              "Quel volume occuperaient 178 g de ce cuivre ?"
            ],
            correction: [
              "rho = m / V (masse volumique = masse divisée par volume).",
              "rho = 89 / 10 = 8,9 g/cm3.",
              "8,9 > 1 -> le cuivre est plus dense que l'eau, donc il coule.",
              "V = m / rho = 178 / 8,9 = 20 cm3."
            ],
            piege: "Garder des unités cohérentes : des g et des cm3 donnent des g/cm3."
          },
          {
            id: "pc_mv_02",
            titre: "Concentration d'eau salée",
            diff: "facile",
            enonce: "Maxime dissout 20 g de sel dans 250 mL d'eau.",
            questions: [
              "Donne la formule de la concentration en masse.",
              "Calcule la concentration en g/L.",
              "Le sel dissous est-il encore présent dans l'eau ?",
              "Comment récupérer le sel sans le jeter ?"
            ],
            correction: [
              "c = m / V (concentration = masse de solute divisée par volume de solution).",
              "250 mL = 0,25 L, donc c = 20 / 0,25 = 80 g/L.",
              "Oui : il est dissous (mélange homogène), il n'a pas disparu.",
              "Par évaporation de l'eau : le sel reste au fond."
            ],
            piege: "Convertir les mL en L avant de calculer une concentration en g/L."
          },
          {
            id: "pc_mv_03",
            titre: "Huile et eau",
            diff: "moyen",
            enonce: "Sofia verse 1,5 L d'huile, de masse volumique 0,92 g/mL, dans une bouteille.",
            questions: [
              "Convertis le volume en mL.",
              "Calcule la masse d'huile.",
              "L'huile flotte-t-elle sur l'eau ? Justifie.",
              "Pourquoi l'huile et l'eau ne se mélangent-elles pas ?"
            ],
            correction: [
              "1,5 L = 1500 mL.",
              "m = rho x V = 0,92 x 1500 = 1380 g = 1,38 kg.",
              "0,92 < 1 (masse volumique de l'eau) -> l'huile flotte sur l'eau.",
              "Ce sont deux liquides non miscibles : ils forment un mélange hétérogène."
            ],
            piege: "m = rho x V. Moins dense que l'eau -> flotte ; plus dense -> coule."
          },
          {
            id: "pc_mv_04",
            titre: "Or ou argent ?",
            diff: "moyen",
            enonce: "Un bijoutier examine un bijou de masse 96,5 g et de volume 5 cm3. Il hésite entre l'argent (10,5 g/cm3) et l'or (19,3 g/cm3).",
            questions: [
              "Calcule la masse volumique du bijou.",
              "De quel métal s'agit-il ?",
              "La masse volumique dépend-elle de la taille de l'échantillon ?",
              "Comment mesurer le volume d'un objet de forme compliquée ?"
            ],
            correction: [
              "rho = m / V = 96,5 / 5 = 19,3 g/cm3.",
              "De l'or (rho = 19,3 g/cm3).",
              "Non : c'est une propriété du matériau, elle ne dépend pas de la quantité.",
              "Par déplacement d'eau dans une éprouvette graduée."
            ],
            piege: "La masse volumique identifie un matériau, quelle que soit la taille de l'échantillon."
          },
          {
            id: "pc_mv_05",
            titre: "Convertir les unités",
            diff: "moyen",
            enonce: "Yanis sait que l'eau a une masse volumique de 1000 kg/m3 et veut convertir cette valeur.",
            questions: [
              "À combien de g/cm3 cela correspond-il ?",
              "Quelle est la masse de 1 L d'eau ?",
              "Quelle est la masse de 1 m3 d'eau ?",
              "Pour un même volume, l'eau (1 kg/L) ou l'huile (0,92 kg/L) : lequel est le plus lourd ?"
            ],
            correction: [
              "1000 kg/m3 = 1 g/cm3.",
              "1 L d'eau a une masse de 1 kg (1000 g).",
              "1 m3 = 1000 L, soit 1000 kg (1 tonne).",
              "L'eau (1 kg) est plus lourde que l'huile (0,92 kg) pour le même volume."
            ],
            piege: "À retenir : 1 g/cm3 = 1000 kg/m3, et 1 L d'eau = 1 kg."
          },
          {
            id: "pc_mv_06",
            titre: "Une boisson sucrée",
            diff: "facile",
            enonce: "Clara prépare une boisson en dissolvant 30 g de sucre dans 0,5 L d'eau.",
            questions: [
              "Calcule la concentration en sucre (en g/L).",
              "Si on ajoute encore de l'eau, la concentration augmente-t-elle ou diminue-t-elle ?",
              "Que signifie « solution saturée » ?",
              "Le solute est-il l'eau ou le sucre ?"
            ],
            correction: [
              "c = m / V = 30 / 0,5 = 60 g/L.",
              "Elle diminue : la même masse de sucre est répartie dans plus d'eau.",
              "Une solution qui ne peut plus dissoudre de solute (le surplus se dépose).",
              "Le solute est le sucre ; l'eau est le solvant."
            ],
            piege: "Solute = ce qu'on dissout ; solvant = ce qui dissout (souvent l'eau)."
          },
          {
            id: "pc_mv_07",
            titre: "Flotte ou coule ?",
            diff: "facile",
            enonce: "Pour son TP, Adam place dans l'eau (1 g/cm3) trois matériaux : du liège (0,24 g/cm3), de la glace (0,92 g/cm3) et du fer (7,9 g/cm3).",
            questions: [
              "Lesquels flottent sur l'eau ?",
              "Lequel coule ?",
              "Pourquoi un glaçon flotte-t-il en dépassant un peu de l'eau ?",
              "Énonce la règle générale."
            ],
            correction: [
              "Le liège et la glace (masse volumique inférieure à 1 g/cm3) flottent.",
              "Le fer (7,9 > 1) coule.",
              "La glace est légèrement moins dense que l'eau : elle flotte presque au ras de la surface.",
              "Un matériau moins dense que l'eau flotte ; plus dense, il coule."
            ],
            piege: "Comparer la masse volumique du matériau à celle du liquide (ici l'eau = 1 g/cm3)."
          },
          {
            id: "pc_mv_08",
            titre: "Mesurer un volume par déplacement",
            diff: "moyen",
            enonce: "Lina remplit une éprouvette avec 50 mL d'eau. Elle y plonge un caillou : le niveau monte à 65 mL (voir figure). Le caillou a une masse de 40 g.",
            schema: `<svg width="100%" viewBox="0 0 200 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Mesure d'un volume par déplacement d'eau</title><desc>Un objet plongé dans l'éprouvette fait monter le niveau d'eau.</desc><path d="M70,30 L70,155 A22 12 0 0 0 114,155 L114,30" fill="none" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-width="1"><line x1="70" y1="55" x2="80" y2="55"/><line x1="70" y1="80" x2="80" y2="80"/><line x1="70" y1="105" x2="80" y2="105"/><line x1="70" y1="130" x2="80" y2="130"/></g><line x1="70" y1="70" x2="114" y2="70" stroke="currentColor" stroke-width="1.5"/><polygon points="80,135 98,126 108,140 92,152" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5"/><text x="120" y="68" font-size="11" fill="currentColor" font-family="sans-serif">niveau d'eau</text><text x="120" y="142" font-size="11" fill="currentColor" font-family="sans-serif">objet</text></svg>`,
            questions: [
              "Quel est le volume du caillou ?",
              "Calcule sa masse volumique.",
              "Le caillou coule-t-il dans l'eau ?",
              "Comment s'appelle cette méthode de mesure du volume ?"
            ],
            correction: [
              "65 - 50 = 15 mL, soit 15 cm3.",
              "rho = 40 / 15 = 2,7 g/cm3 (environ).",
              "Oui : 2,7 > 1, il coule.",
              "La méthode par déplacement d'eau."
            ],
            piege: "Volume de l'objet = volume final - volume initial d'eau."
          },
          {
            id: "pc_mv_09",
            titre: "L'air a-t-il une masse ?",
            diff: "difficile",
            enonce: "Noa se demande si l'air a une masse. On donne la masse volumique de l'air : environ 1,2 g/L.",
            questions: [
              "L'air a-t-il une masse ?",
              "Quelle est la masse de l'air contenu dans une pièce de 30 m3 ? (1 m3 = 1000 L)",
              "Compare à la masse volumique de l'eau (1000 g/L).",
              "Pourquoi un ballon d'hélium s'envole-t-il ?"
            ],
            correction: [
              "Oui : même s'il est léger, l'air a une masse.",
              "30 m3 = 30 000 L ; m = 1,2 x 30 000 = 36 000 g = 36 kg.",
              "L'air (1,2 g/L) est bien moins dense que l'eau (1000 g/L).",
              "L'hélium est moins dense que l'air : le ballon est poussé vers le haut."
            ],
            piege: "Même un gaz a une masse ; l'air d'une pièce pèse plusieurs dizaines de kg."
          },
          {
            id: "pc_mv_10",
            titre: "Eau potable et nitrates",
            diff: "moyen",
            enonce: "Une eau est potable si sa concentration en nitrates ne dépasse pas 50 mg/L. Le laboratoire où travaille Sarah mesure 30 mg de nitrates dans 0,5 L d'eau.",
            questions: [
              "Calcule la concentration en nitrates (en mg/L).",
              "Cette eau est-elle potable selon ce critère ?",
              "Que se passerait-il si on évaporait la moitié de l'eau ?",
              "La concentration dépend-elle du volume de solution ?"
            ],
            correction: [
              "c = 30 / 0,5 = 60 mg/L.",
              "Non : 60 mg/L dépasse la limite de 50 mg/L.",
              "Moins d'eau pour la même masse : la concentration augmenterait.",
              "Oui : c = m / V dépend du volume."
            ],
            piege: "Concentration = masse / volume ; réduire le volume augmente la concentration."
          },
          {
            id: "pc_mv_11",
            titre: "Trois liquides en couches",
            diff: "facile",
            enonce: "Au labo, Eva verse doucement dans un tube du miel (1,4 g/mL), de l'eau (1,0 g/mL), puis de l'huile (0,9 g/mL). Trois couches se forment (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 180 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Trois liquides non miscibles</title><desc>Miel au fond, eau au milieu, huile au-dessus.</desc><path d="M68,30 L68,160 A18 10 0 0 0 104,160 L104,30" fill="none" stroke="currentColor" stroke-width="2"/><line x1="68" y1="120" x2="104" y2="120" stroke="currentColor" stroke-width="1.5"/><line x1="68" y1="90" x2="104" y2="90" stroke="currentColor" stroke-width="1.5"/><text x="110" y="148" font-size="11" fill="currentColor" font-family="sans-serif">miel</text><text x="110" y="108" font-size="11" fill="currentColor" font-family="sans-serif">eau</text><text x="110" y="76" font-size="11" fill="currentColor" font-family="sans-serif">huile</text></svg>`,
            questions: [
              "Quel liquide se place tout en bas ?",
              "Quel liquide se place tout en haut ?",
              "Dans quel ordre se rangent-ils, du bas vers le haut ?",
              "Pourquoi forment-ils des couches séparées ?"
            ],
            correction: [
              "Le miel (le plus dense, 1,4 g/mL).",
              "L'huile (la moins dense, 0,9 g/mL).",
              "Miel (en bas), eau (au milieu), huile (en haut).",
              "Ce sont des liquides non miscibles : ils se classent par masse volumique."
            ],
            piege: "Le plus dense va au fond, le moins dense remonte à la surface."
          },
          {
            id: "pc_mv_12",
            titre: "La couronne en or",
            diff: "difficile",
            enonce: "Un antiquaire confie à Rayan une couronne de masse 579 g, qui semble en or. Plongée dans une éprouvette, le niveau d'eau passe de 100 mL à 130 mL. Masse volumique de l'or pur : 19,3 g/cm3.",
            questions: [
              "Quel est le volume de la couronne ?",
              "Calcule sa masse volumique.",
              "La couronne est-elle en or pur ? Justifie.",
              "Si la masse volumique mesurée avait été plus faible, qu'aurait-on pu en conclure ?"
            ],
            correction: [
              "130 - 100 = 30 mL, soit 30 cm3.",
              "rho = 579 / 30 = 19,3 g/cm3.",
              "Oui : 19,3 g/cm3 correspond exactement à la masse volumique de l'or pur.",
              "Que la couronne contient un autre métal, moins dense, mélangé à l'or (un alliage)."
            ],
            piege: "La masse volumique permet d'identifier un matériau et de détecter un alliage."
          },
          {
            id: "pc_mv_13",
            titre: "Identifier un métal inconnu",
            diff: "expert",
            enonce: "Chloé cherche à identifier un métal. Son échantillon a une masse de 212,5 g. Plongé dans 50 mL d'eau, le niveau monte à 75 mL (voir figure). Données : aluminium 2,7 g/cm3 ; fer 7,9 g/cm3 ; cuivre 8,5 g/cm3.",
            schema: `<svg width="100%" viewBox="0 0 200 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Mesure d'un volume par déplacement d'eau</title><desc>L'échantillon plongé fait monter le niveau de 50 à 75 mL.</desc><path d="M70,30 L70,155 A22 12 0 0 0 114,155 L114,30" fill="none" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-width="1"><line x1="70" y1="60" x2="80" y2="60"/><line x1="70" y1="85" x2="80" y2="85"/><line x1="70" y1="110" x2="80" y2="110"/><line x1="70" y1="135" x2="80" y2="135"/></g><line x1="70" y1="72" x2="114" y2="72" stroke="currentColor" stroke-width="1.5"/><polygon points="82,132 100,124 109,138 93,150" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5"/><text x="120" y="70" font-size="11" fill="currentColor" font-family="sans-serif">75 mL</text><text x="120" y="142" font-size="11" fill="currentColor" font-family="sans-serif">métal</text></svg>`,
            questions: [
              "Calcule le volume de l'échantillon.",
              "Calcule sa masse volumique.",
              "De quel métal s'agit-il ?",
              "Un second échantillon du même métal a une masse de 425 g. Calcule son volume sans nouvelle mesure.",
              "Ce métal coule-t-il dans l'eau (1 g/cm3) ? Flotte-t-il sur le mercure (13,6 g/cm3) ? Justifie."
            ],
            correction: [
              "75 - 50 = 25 mL, soit 25 cm3.",
              "rho = 212,5 / 25 = 8,5 g/cm3.",
              "Du cuivre (8,5 g/cm3).",
              "Même masse volumique : V = m / rho = 425 / 8,5 = 50 cm3.",
              "Il coule dans l'eau (8,5 > 1) ; il flotte sur le mercure (8,5 < 13,6)."
            ],
            piege: "La masse volumique caractérise le métal : elle ne dépend pas de la quantité."
          },
          {
            id: "pc_mv_14",
            titre: "La masse d'un liquide",
            diff: "difficile",
            enonce: "Un récipient vide pesé par Nathan a une masse de 120 g. Rempli de 200 mL d'un liquide, l'ensemble a une masse de 280 g.",
            questions: [
              "Quelle est la masse du liquide seul ?",
              "Calcule la masse volumique du liquide (en g/mL).",
              "Ce liquide est-il plus ou moins dense que l'eau (1 g/mL) ?",
              "Quelle serait la masse de 1 L de ce liquide ?"
            ],
            correction: [
              "280 - 120 = 160 g.",
              "rho = m / V = 160 / 200 = 0,8 g/mL.",
              "Moins dense que l'eau (0,8 < 1).",
              "1 L = 1000 mL, donc m = 0,8 x 1000 = 800 g."
            ],
            piege: "Masse du liquide = masse de l'ensemble plein - masse du récipient vide."
          }
        ]
      },

      /* ========== THEME 6 : CIRCUITS ELECTRIQUES ET LOI D'OHM ========== */
      {
        id: "circuits_ohm",
        titre: "Circuits et loi d'Ohm",
        exos: [
          {
            id: "pc_ohm_01",
            titre: "Étude d'une résistance",
            diff: "moyen",
            enonce: "On mesure la tension U aux bornes d'une résistance R et l'intensité I qui la traverse. Le montage est représenté par le schéma ci-dessous.",
            schema: `<svg width="100%" viewBox="0 0 380 220" role="img" xmlns="http://www.w3.org/2000/svg"><title>Circuit avec générateur, résistance, ampèremètre en série et voltmètre en dérivation</title><desc>Circuit en série : générateur, résistance R, ampèremètre A ; voltmètre V branché aux bornes de R.</desc><g stroke="#888780" stroke-width="2" fill="none" stroke-linecap="round"><line x1="70" y1="80" x2="150" y2="80"/><line x1="230" y1="80" x2="310" y2="80"/><line x1="70" y1="80" x2="70" y2="124"/><line x1="70" y1="136" x2="70" y2="190"/><line x1="70" y1="190" x2="310" y2="190"/><line x1="310" y1="80" x2="310" y2="114"/><line x1="310" y1="146" x2="310" y2="190"/></g><rect x="150" y="69" width="80" height="22" rx="3" fill="none" stroke="#888780" stroke-width="2"/><text x="190" y="84" text-anchor="middle" font-size="13" font-weight="500" fill="#888780" font-family="sans-serif">R</text><g stroke="#888780" stroke-width="2" stroke-linecap="round"><line x1="52" y1="124" x2="88" y2="124"/><line x1="62" y1="136" x2="78" y2="136"/></g><circle cx="310" cy="130" r="16" fill="none" stroke="#888780" stroke-width="2"/><text x="310" y="135" text-anchor="middle" font-size="14" font-weight="500" fill="#888780" font-family="sans-serif">A</text><circle cx="190" cy="34" r="16" fill="none" stroke="#378ADD" stroke-width="2"/><text x="190" y="39" text-anchor="middle" font-size="14" font-weight="500" fill="#378ADD" font-family="sans-serif">V</text><g stroke="#378ADD" stroke-width="1.5" fill="none" stroke-dasharray="3 3"><line x1="150" y1="80" x2="176" y2="46"/><line x1="230" y1="80" x2="204" y2="46"/></g><text x="40" y="118" text-anchor="middle" font-size="12" fill="#888780" font-family="sans-serif">G</text></svg>`,
            table: [
              ["U (V)", "0", "1,5", "3,0", "4,5", "6,0"],
              ["I (A)", "0", "0,03", "0,06", "0,09", "0,12"]
            ],
            questions: [
              "Comment sont branchés le voltmètre (V) et l'ampèremètre (A) ?",
              "Montre que U est proportionnelle à I.",
              "Calcule la valeur de la résistance R.",
              "Quelle intensité traverse R si U = 2,4 V ?"
            ],
            correction: [
              "Le voltmètre est branché en dérivation (en parallèle) aux bornes de R ; l'ampèremètre est branché en série dans le circuit.",
              "U / I = 1,5/0,03 = 50 ; 3,0/0,06 = 50 ; 4,5/0,09 = 50. Le rapport est constant -> U et I sont proportionnelles.",
              "Loi d'Ohm : U = R x I, donc R = U / I = 1,5 / 0,03 = 50 ohms.",
              "I = U / R = 2,4 / 50 = 0,048 A = 48 mA."
            ],
            piege: "U en volts, I en ampères -> R en ohms. Penser à convertir les mA en A."
          },
          {
            id: "pc_ohm_02",
            titre: "Appliquer la loi d'Ohm",
            diff: "facile",
            enonce: "Pour son TP, Hugo branche une résistance de 220 ohms en série avec un ampèremètre. Un courant d'intensité 0,02 A la traverse (voir le schéma du circuit).",
            schema: `<svg width="100%" viewBox="0 0 240 150" role="img" xmlns="http://www.w3.org/2000/svg"><title>Circuit en série</title><desc>Générateur, résistance R et ampèremètre A en série.</desc><g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><line x1="50" y1="40" x2="120" y2="40"/><line x1="160" y1="40" x2="190" y2="40"/><line x1="50" y1="40" x2="50" y2="74"/><line x1="50" y1="86" x2="50" y2="120"/><line x1="50" y1="120" x2="190" y2="120"/><line x1="190" y1="40" x2="190" y2="67"/><line x1="190" y1="93" x2="190" y2="120"/></g><rect x="120" y="29" width="40" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><text x="140" y="44" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">R</text><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="34" y1="74" x2="66" y2="74"/><line x1="42" y1="86" x2="58" y2="86"/></g><circle cx="190" cy="80" r="13" fill="none" stroke="currentColor" stroke-width="2"/><text x="190" y="84" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">A</text></svg>`,
            questions: [
              "Énonce la loi d'Ohm.",
              "Calcule la tension aux bornes de la résistance.",
              "Si on double l'intensité, que devient la tension ?",
              "Donne les unités de U, I et R."
            ],
            correction: [
              "La tension est proportionnelle à l'intensité : U = R x I.",
              "U = 220 x 0,02 = 4,4 V.",
              "Elle double aussi (proportionnalité) : 8,8 V.",
              "U en volts (V), I en ampères (A), R en ohms (symbole oméga)."
            ],
            piege: "U = R x I : si l'intensité double, la tension double."
          },
          {
            id: "pc_ohm_03",
            titre: "Série ou dérivation ?",
            diff: "moyen",
            enonce: "En classe, Léa compare deux montages. Dans le premier, une pile alimente deux lampes identiques en série. Dans le second, les deux lampes sont branchées en dérivation.",
            questions: [
              "Dans le circuit en série, qu'arrive-t-il si une lampe grille ?",
              "Et dans le circuit en dérivation ?",
              "Dans quel montage l'intensité est-elle la même partout ?",
              "Pourquoi les installations des maisons sont-elles en dérivation ?"
            ],
            correction: [
              "L'autre lampe s'éteint aussi : le circuit est ouvert.",
              "L'autre lampe continue de briller : chaque branche est indépendante.",
              "Dans le circuit en série (une seule boucle) : l'intensité est la même partout.",
              "Pour que chaque appareil fonctionne indépendamment et sous la même tension."
            ],
            piege: "En série : même intensité partout. En dérivation : même tension sur chaque branche."
          },
          {
            id: "pc_ohm_04",
            titre: "Calculer une résistance",
            diff: "facile",
            enonce: "Lors d'un TP, Tom mesure aux bornes d'une résistance : U = 9 V quand l'intensité vaut I = 0,045 A.",
            questions: [
              "Calcule la résistance R.",
              "Donne le résultat en ohms.",
              "Que vaut U si I = 0,090 A (résistance inchangée) ?",
              "La caractéristique d'une résistance est-elle une droite ?"
            ],
            correction: [
              "R = U / I = 9 / 0,045 = 200.",
              "R = 200 ohms.",
              "I a doublé, donc U double : U = 18 V.",
              "Oui : une droite passant par l'origine (U proportionnelle à I)."
            ],
            piege: "Pour une résistance, la caractéristique U = f(I) est une droite passant par l'origine."
          },
          {
            id: "pc_ohm_05",
            titre: "Mesurer une intensité",
            diff: "facile",
            enonce: "Nina veut mesurer l'intensité du courant qui traverse une lampe, dans un circuit en série.",
            questions: [
              "Quel appareil utilise-t-on ?",
              "Comment doit-il être branché ?",
              "Quelle est l'unité de l'intensité ?",
              "Dans un circuit série, l'intensité est-elle la même dans la lampe et dans la pile ?"
            ],
            correction: [
              "Un ampèremètre.",
              "En série, dans la branche où l'on veut mesurer l'intensité.",
              "L'ampère (A).",
              "Oui : dans un circuit série (une seule boucle), l'intensité est la même partout."
            ],
            piege: "Ampèremètre = en série ; voltmètre = en dérivation. Ne pas inverser."
          },
          {
            id: "pc_ohm_06",
            titre: "Le court-circuit",
            diff: "moyen",
            enonce: "Par mégarde, Sami relie directement les deux bornes d'une pile par un fil de très faible résistance (voir schéma).",
            schema: `<svg width="100%" viewBox="0 0 240 150" role="img" xmlns="http://www.w3.org/2000/svg"><title>Court-circuit</title><desc>Les deux bornes de la pile sont reliées par un simple fil de faible résistance.</desc><g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><line x1="60" y1="50" x2="180" y2="50"/><line x1="60" y1="50" x2="60" y2="84"/><line x1="60" y1="96" x2="60" y2="120"/><line x1="60" y1="120" x2="180" y2="120"/><line x1="180" y1="50" x2="180" y2="120"/></g><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="44" y1="84" x2="76" y2="84"/><line x1="52" y1="96" x2="68" y2="96"/></g><path d="M150 72 l9 13 l-7 0 l9 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><text x="120" y="40" text-anchor="middle" font-size="11" fill="currentColor" font-family="sans-serif">fil de faible résistance</text></svg>`,
            questions: [
              "Comment appelle-t-on cette situation ?",
              "Que devient l'intensité du courant ?",
              "Quel risque cela présente-t-il ?",
              "Pourquoi place-t-on des fusibles ou des disjoncteurs dans une installation ?"
            ],
            correction: [
              "Un court-circuit.",
              "L'intensité devient très grande (la résistance est quasi nulle).",
              "Un fort échauffement des fils, avec risque d'incendie.",
              "Pour couper le courant automatiquement en cas de surintensité."
            ],
            piege: "Une faible résistance donne une très forte intensité (loi d'Ohm : I = U / R)."
          },
          {
            id: "pc_ohm_07",
            titre: "Reconnaître les dipôles",
            diff: "facile",
            enonce: "Le professeur demande à Manon de classer cinq dipôles : une pile, une lampe, une résistance, un interrupteur et un moteur.",
            questions: [
              "Lequel est un générateur ?",
              "Cite deux récepteurs.",
              "À quoi sert l'interrupteur ?",
              "Que faut-il pour qu'un courant circule dans un circuit ?"
            ],
            correction: [
              "La pile (elle fournit l'énergie électrique).",
              "La lampe, le moteur, la résistance (ils consomment l'énergie).",
              "A ouvrir ou fermer le circuit (laisser passer ou couper le courant).",
              "Un générateur et un circuit fermé (une boucle complète)."
            ],
            piege: "Générateur = fournit l'énergie ; récepteur = la consomme."
          },
          {
            id: "pc_ohm_08",
            titre: "La tension d'une pile",
            diff: "facile",
            enonce: "La pile utilisée par Lucas porte l'indication 4,5 V. Il la branche à une lampe.",
            questions: [
              "Que signifie l'indication 4,5 V ?",
              "Avec quel appareil mesure-t-on une tension ?",
              "Comment branche-t-on cet appareil ?",
              "Que mesure-t-on aux bornes d'une pile quand le circuit est ouvert ?"
            ],
            correction: [
              "La tension fournie par la pile est de 4,5 volts.",
              "Un voltmètre.",
              "En dérivation (en parallèle) aux bornes du dipôle.",
              "Environ 4,5 V (la tension de la pile)."
            ],
            piege: "Le voltmètre se branche en dérivation ; il mesure une tension en volts."
          },
          {
            id: "pc_ohm_09",
            titre: "Calculer une intensité",
            diff: "moyen",
            enonce: "Dans son montage, Emma soumet une résistance de 100 ohms a une tension de 5 V.",
            questions: [
              "Quelle formule relie I, U et R ?",
              "Calcule l'intensité du courant.",
              "Donne le résultat en mA.",
              "Si on augmente R sans changer U, l'intensité augmente-t-elle ?"
            ],
            correction: [
              "I = U / R (à partir de U = R x I).",
              "I = 5 / 100 = 0,05 A.",
              "0,05 A = 50 mA.",
              "Non : si R augmente (U constant), I diminue."
            ],
            piege: "I = U / R ; à tension fixe, plus R est grande, plus I est petite."
          },
          {
            id: "pc_ohm_10",
            titre: "Lampe sous trop de tension",
            diff: "facile",
            enonce: "Théo branche par erreur une lampe prévue pour 6 V sur une pile de 9 V.",
            questions: [
              "La tension reçue est-elle supérieure ou inférieure à sa valeur nominale ?",
              "Que risque-t-il d'arriver à la lampe ?",
              "Et si on la branchait sur une pile de 3 V ?",
              "Que représente la valeur nominale d'une lampe ?"
            ],
            correction: [
              "Supérieure (9 V > 6 V).",
              "Elle risque de griller (surtension).",
              "Elle brillerait faiblement (sous-tension).",
              "La tension pour laquelle elle fonctionne normalement."
            ],
            piege: "Trop de tension fait griller la lampe ; pas assez, elle brille faiblement."
          },
          {
            id: "pc_ohm_11",
            titre: "Conducteur ou isolant ?",
            diff: "facile",
            enonce: "Pour son TP, Jade intercale différents matériaux dans un circuit avec une lampe : fer, cuivre, plastique, bois sec et verre.",
            questions: [
              "Lesquels laissent briller la lampe (conducteurs) ?",
              "Lesquels sont des isolants ?",
              "Pourquoi entoure-t-on les fils électriques de plastique ?",
              "Les métaux sont-ils en général conducteurs ou isolants ?"
            ],
            correction: [
              "Le fer et le cuivre (les métaux) sont conducteurs.",
              "Le plastique, le bois sec et le verre sont isolants.",
              "Le plastique est isolant : il protège de l'électrisation.",
              "En général conducteurs."
            ],
            piege: "Les métaux conduisent le courant ; plastique, verre et bois sec sont isolants."
          },
          {
            id: "pc_ohm_12",
            titre: "Exploiter une caractéristique",
            diff: "difficile",
            enonce: "Inès relève la caractéristique d'une résistance. Pour U = 4 V, elle mesure I = 0,016 A ; pour U = 6 V, elle mesure I = 0,024 A.",
            questions: [
              "Calcule le rapport U/I pour chaque mesure. Que constates-tu ?",
              "En déduire la valeur de la résistance R.",
              "Quelle tension faut-il appliquer pour obtenir I = 0,030 A ?",
              "La caractéristique U = f(I) est-elle une droite ? Passe-t-elle par l'origine ?"
            ],
            correction: [
              "4 / 0,016 = 250 ; 6 / 0,024 = 250. Le rapport U/I est constant.",
              "R = 250 ohms.",
              "U = R x I = 250 x 0,030 = 7,5 V.",
              "Oui : une droite passant par l'origine (U est proportionnelle à I)."
            ],
            piege: "Rapport U/I constant -> résistance ohmique -> caractéristique = droite par l'origine."
          },
          {
            id: "pc_ohm_13",
            titre: "Guirlande en série",
            diff: "expert",
            enonce: "La guirlande de Noël de Gabriel comporte un générateur de 12 V et une résistance R, en série avec un ampèremètre (voir schéma). Il mesure I = 0,05 A.",
            schema: `<svg width="100%" viewBox="0 0 240 150" role="img" xmlns="http://www.w3.org/2000/svg"><title>Circuit en série de la guirlande</title><desc>Générateur 12 V, résistance R et ampèremètre A en série.</desc><g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><line x1="50" y1="40" x2="120" y2="40"/><line x1="160" y1="40" x2="190" y2="40"/><line x1="50" y1="40" x2="50" y2="74"/><line x1="50" y1="86" x2="50" y2="120"/><line x1="50" y1="120" x2="190" y2="120"/><line x1="190" y1="40" x2="190" y2="67"/><line x1="190" y1="93" x2="190" y2="120"/></g><rect x="120" y="29" width="40" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><text x="140" y="44" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">R</text><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="34" y1="74" x2="66" y2="74"/><line x1="42" y1="86" x2="58" y2="86"/></g><text x="22" y="104" font-size="11" fill="currentColor" font-family="sans-serif">12 V</text><circle cx="190" cy="80" r="13" fill="none" stroke="currentColor" stroke-width="2"/><text x="190" y="84" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">A</text></svg>`,
            questions: [
              "Énonce la loi d'Ohm et calcule la valeur de R.",
              "La puissance reçue par R vaut P = U x I. Calcule-la.",
              "Quelle énergie la guirlande consomme-t-elle en 2 heures (en Wh) ?",
              "On remplace R par une résistance deux fois plus grande (même générateur). L'intensité augmente-t-elle ou diminue-t-elle ? Calcule la nouvelle intensité.",
              "Dans ce montage en série, si une lampe grille, que se passe-t-il pour les autres ?"
            ],
            correction: [
              "Loi d'Ohm : U = R x I, donc R = U / I = 12 / 0,05 = 240 ohms.",
              "P = U x I = 12 x 0,05 = 0,6 W.",
              "E = P x t = 0,6 x 2 = 1,2 Wh.",
              "I diminue : avec R = 480 ohms, I = 12 / 480 = 0,025 A (l'intensité est divisée par 2).",
              "Le circuit est ouvert : toutes les lampes s'éteignent (montage en série)."
            ],
            piege: "En série, I = U/R : doubler R divise I par 2 ; et une seule lampe grillée coupe tout."
          },
          {
            id: "pc_ohm_14",
            titre: "Choisir la bonne tension",
            diff: "moyen",
            enonce: "Karim dispose d'un conducteur ohmique de résistance R = 150 ohms.",
            questions: [
              "Quelle formule relie U, R et I ?",
              "Quelle tension faut-il appliquer pour obtenir une intensité de 0,04 A ?",
              "Si on applique 9 V à ce conducteur, quelle intensité le traverse ?",
              "Quelle est l'unité de la résistance ?"
            ],
            correction: [
              "U = R x I (et donc I = U / R).",
              "U = 150 x 0,04 = 6 V.",
              "I = U / R = 9 / 150 = 0,06 A.",
              "L'ohm."
            ],
            piege: "Selon ce qu'on cherche : U = R x I ou I = U / R."
          }
        ]
      },

      /* ========== THEME 7 : ENERGIE ET PUISSANCE ELECTRIQUE ========== */
      {
        id: "energie_puissance",
        titre: "Énergie et puissance",
        exos: [
          {
            id: "pc_ener_01",
            titre: "Le radiateur électrique",
            diff: "moyen",
            enonce: "Le radiateur électrique de la chambre de Lucas porte l'indication 1500 W. Il fonctionne pendant 2 heures.",
            questions: [
              "Que représente la puissance, en watts ?",
              "Calcule l'énergie consommée en watt-heures (Wh), puis en kWh.",
              "Si 1 kWh coûte 0,20 euro, quel est le coût du fonctionnement ?",
              "Donne la formule reliant énergie, puissance et durée."
            ],
            correction: [
              "La puissance est l'énergie consommée (ou fournie) chaque seconde.",
              "E = P x t = 1500 x 2 = 3000 Wh = 3 kWh.",
              "3 x 0,20 = 0,60 euro.",
              "E = P x t."
            ],
            piege: "1 kWh = 1000 Wh. Utiliser des heures pour obtenir des Wh."
          },
          {
            id: "pc_ener_02",
            titre: "Puissance d'une lampe",
            diff: "moyen",
            enonce: "Emma branche une lampe sous une tension de 230 V ; elle est traversée par une intensité de 0,26 A.",
            questions: [
              "Donne la formule de la puissance électrique en fonction de U et I.",
              "Calcule la puissance de la lampe (arrondis à l'unité).",
              "Cette lampe est-elle plus ou moins puissante qu'un four de 2000 W ?",
              "Quelle grandeur mesure-t-on en joules ?"
            ],
            correction: [
              "P = U x I.",
              "P = 230 x 0,26 = 59,8, soit environ 60 W.",
              "Bien moins puissante : 60 W est très inférieur à 2000 W.",
              "L'énergie se mesure en joules (J)."
            ],
            piege: "P = U x I en watts. L'énergie, elle, se mesure en joules (ou en Wh)."
          },
          {
            id: "pc_ener_03",
            titre: "La centrale hydroélectrique",
            diff: "facile",
            enonce: "Lors d'une sortie, Tom visite une centrale hydroélectrique : l'eau retenue par un barrage tombe et fait tourner une turbine reliée à un alternateur (voir schéma).",
            schema: `<svg width="100%" viewBox="0 0 240 165" role="img" xmlns="http://www.w3.org/2000/svg"><title>Centrale hydroélectrique</title><desc>L'eau du barrage tombe et fait tourner une turbine reliée à un alternateur.</desc><line x1="20" y1="140" x2="220" y2="140" stroke="currentColor" stroke-width="2"/><path d="M30,72 L120,72 L120,140 L30,140 Z" fill="currentColor" fill-opacity="0.1" stroke="none"/><line x1="30" y1="72" x2="120" y2="72" stroke="currentColor" stroke-width="1.2"/><path d="M120,55 L133,55 L127,140 L120,140 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M129,95 C134,110 131,126 133,138" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><circle cx="162" cy="128" r="14" fill="none" stroke="currentColor" stroke-width="2"/><line x1="162" y1="114" x2="162" y2="142" stroke="currentColor" stroke-width="1"/><line x1="148" y1="128" x2="176" y2="128" stroke="currentColor" stroke-width="1"/><text x="58" y="104" font-size="11" fill="currentColor" font-family="sans-serif">eau</text><text x="146" y="106" font-size="10" fill="currentColor" font-family="sans-serif">turbine</text></svg>`,
            questions: [
              "Quelle est la source d'énergie au départ ?",
              "Cite la chaîne de conversions d'énergie.",
              "L'énergie est-elle créée dans la centrale ?",
              "Cette source d'énergie est-elle renouvelable ?"
            ],
            correction: [
              "L'énergie de position (potentielle) de l'eau retenue en hauteur.",
              "Énergie de position -> énergie de mouvement de l'eau -> énergie mécanique de la turbine -> énergie électrique de l'alternateur.",
              "Non : elle est seulement convertie d'une forme à une autre, jamais créée.",
              "Oui : l'eau et son cycle se renouvellent en permanence."
            ],
            piege: "L'énergie se conserve et se convertit : elle ne se crée pas et ne disparaît pas."
          },
          {
            id: "pc_ener_04",
            titre: "L'énergie en joules",
            diff: "moyen",
            enonce: "Un appareil utilisé par Clara a une puissance de 60 W et fonctionne pendant 5 minutes.",
            questions: [
              "Convertis la durée en secondes.",
              "Calcule l'énergie consommée en joules (E = P x t, avec t en secondes).",
              "Quelle est l'unité de l'énergie dans le système international ?",
              "À combien de joules correspond 1 Wh ?"
            ],
            correction: [
              "5 min = 5 x 60 = 300 s.",
              "E = 60 x 300 = 18 000 J.",
              "Le joule (J).",
              "1 Wh = 3600 J."
            ],
            piege: "Pour des joules, la durée doit être en secondes ; pour des Wh, en heures."
          },
          {
            id: "pc_ener_05",
            titre: "La facture d'électricité",
            diff: "moyen",
            enonce: "La famille de Sami consomme 900 kWh en deux mois. Le prix est de 0,20 euro par kWh.",
            questions: [
              "Que représente le kWh ?",
              "Calcule le montant de la facture.",
              "Un appareil de 100 W allumé 10 h consomme combien de kWh ?",
              "Cite une façon de réduire sa consommation."
            ],
            correction: [
              "Une unité d'énergie (l'énergie consommée).",
              "900 x 0,20 = 180 euros.",
              "E = P x t = 100 x 10 = 1000 Wh = 1 kWh.",
              "Éteindre les appareils inutiles, choisir des appareils basse consommation, limiter le chauffage..."
            ],
            piege: "Le kWh est une unité d'ÉNERGIE : puissance (kW) x durée (h) = énergie (kWh)."
          },
          {
            id: "pc_ener_06",
            titre: "Renouvelable ou fossile ?",
            diff: "facile",
            enonce: "Pour un exposé, Nina classe des sources d'énergie : soleil, charbon, vent, pétrole, eau des barrages.",
            questions: [
              "Lesquelles sont renouvelables ?",
              "Lesquelles sont non renouvelables (fossiles) ?",
              "Pourquoi les énergies fossiles posent-elles problème ?",
              "Cite un avantage des énergies renouvelables."
            ],
            correction: [
              "Le soleil, le vent et l'eau des barrages.",
              "Le charbon et le pétrole (énergies fossiles).",
              "Elles s'épuisent et leur combustion rejette du CO2 (gaz à effet de serre).",
              "Elles ne s'épuisent pas et polluent peu pendant leur fonctionnement."
            ],
            piege: "Renouvelable = qui se reconstitue à l'échelle humaine (soleil, vent, eau)."
          },
          {
            id: "pc_ener_07",
            titre: "L'énergie d'une lampe",
            diff: "moyen",
            enonce: "Nathan étudie une lampe à incandescence qui transforme l'énergie électrique qu'elle reçoit (voir schéma).",
            schema: `<svg width="100%" viewBox="0 0 240 140" role="img" xmlns="http://www.w3.org/2000/svg"><title>Conversion d'énergie d'une lampe</title><desc>L'énergie électrique devient de la lumière et de la chaleur.</desc><rect x="14" y="55" width="68" height="34" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="48" y="69" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">énergie</text><text x="48" y="82" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">électrique</text><line x1="84" y1="72" x2="116" y2="72" stroke="currentColor" stroke-width="1.5"/><polygon points="116,72 108,68 108,76" fill="currentColor"/><circle cx="140" cy="72" r="15" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="134" y="85" width="12" height="6" fill="none" stroke="currentColor" stroke-width="1.2"/><line x1="156" y1="62" x2="184" y2="48" stroke="currentColor" stroke-width="1.5"/><polygon points="184,48 175,49 180,56" fill="currentColor"/><line x1="156" y1="83" x2="184" y2="97" stroke="currentColor" stroke-width="1.5"/><polygon points="184,97 175,90 180,97" fill="currentColor"/><text x="188" y="48" font-size="10" fill="currentColor" font-family="sans-serif">lumière</text><text x="188" y="100" font-size="10" fill="currentColor" font-family="sans-serif">chaleur</text></svg>`,
            questions: [
              "En quelles formes d'énergie la convertit-elle ?",
              "Quelle forme est utile ? Laquelle est perdue ?",
              "Une lampe LED est-elle plus économe ? Pourquoi ?",
              "L'énergie totale est-elle conservée lors de cette conversion ?"
            ],
            correction: [
              "En énergie lumineuse et en énergie thermique (chaleur).",
              "La lumière est utile ; la chaleur est en grande partie perdue.",
              "Oui : la LED produit beaucoup de lumière et très peu de chaleur (meilleur rendement).",
              "Oui : l'énergie se conserve (lumière + chaleur = électricité reçue)."
            ],
            piege: "Une lampe à incandescence gaspille beaucoup d'énergie sous forme de chaleur."
          },
          {
            id: "pc_ener_08",
            titre: "Comparer deux appareils",
            diff: "moyen",
            enonce: "Sarah compare deux appareils : un sèche-cheveux (1800 W) et une lampe (15 W).",
            questions: [
              "Lequel consomme le plus d'énergie pour une même durée ?",
              "Calcule l'énergie consommée par le sèche-cheveux en 10 min (en Wh).",
              "Calcule l'énergie consommée par la lampe en 10 min (en Wh).",
              "En quelle unité mesure-t-on la puissance ?"
            ],
            correction: [
              "Le sèche-cheveux (1800 W, bien plus que 15 W).",
              "10 min = 1/6 h ; E = 1800 x (1/6) = 300 Wh.",
              "E = 15 x (1/6) = 2,5 Wh.",
              "En watts (W)."
            ],
            piege: "À durée égale, plus la puissance est grande, plus l'énergie consommée est grande."
          },
          {
            id: "pc_ener_09",
            titre: "Calculer une tension",
            diff: "moyen",
            enonce: "Le moteur étudie par Maxime a une puissance de 24 W et est traversé par une intensité de 2 A.",
            questions: [
              "Quelle formule relie P, U et I ?",
              "Calcule la tension aux bornes du moteur.",
              "Donne l'unité de la puissance et celle de la tension.",
              "Si l'intensité double à tension constante, que devient la puissance ?"
            ],
            correction: [
              "P = U x I.",
              "U = P / I = 24 / 2 = 12 V.",
              "Puissance en watts (W), tension en volts (V).",
              "Elle double aussi (P = U x I)."
            ],
            piege: "On isole la tension avec U = P / I."
          },
          {
            id: "pc_ener_10",
            titre: "L'effet Joule",
            diff: "facile",
            enonce: "Inès observe que, quand un courant traverse une résistance, elle chauffe : c'est l'effet Joule (voir schéma).",
            schema: `<svg width="100%" viewBox="0 0 220 120" role="img" xmlns="http://www.w3.org/2000/svg"><title>Effet Joule</title><desc>La résistance chauffe quand le courant la traverse.</desc><line x1="20" y1="85" x2="70" y2="85" stroke="currentColor" stroke-width="2"/><rect x="70" y="73" width="60" height="24" fill="none" stroke="currentColor" stroke-width="2"/><line x1="130" y1="85" x2="200" y2="85" stroke="currentColor" stroke-width="2"/><text x="100" y="89" text-anchor="middle" font-size="12" fill="currentColor" font-family="sans-serif">R</text><g stroke="currentColor" stroke-width="1.5" fill="none"><path d="M82,66 q4,-7 8,0 q4,7 8,0"/><path d="M106,66 q4,-7 8,0 q4,7 8,0"/></g><text x="100" y="40" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">chaleur</text></svg>`,
            questions: [
              "En quelle forme d'énergie l'énergie électrique est-elle convertie ?",
              "Cite un appareil qui utilise volontairement l'effet Joule.",
              "Dans un ordinateur, l'effet Joule est-il utile ou gênant ?",
              "Pourquoi les appareils chauffent-ils quand ils fonctionnent longtemps ?"
            ],
            correction: [
              "En énergie thermique (chaleur).",
              "Un radiateur électrique, un grille-pain, un fer à repasser, une bouilloire...",
              "Gênant : la chaleur produite doit être évacuée (ventilateur).",
              "À cause de l'effet Joule dans leurs composants."
            ],
            piege: "L'effet Joule transforme l'électricité en chaleur (utile ou gênante selon l'appareil)."
          },
          {
            id: "pc_ener_11",
            titre: "Incandescence ou LED ?",
            diff: "moyen",
            enonce: "Jade compare une ampoule à incandescence de 60 W et une LED de 8 W qui éclairent autant.",
            questions: [
              "Laquelle consomme le moins d'énergie ?",
              "Calcule l'énergie consommée par chacune en 5 h (en Wh).",
              "Quelle économie d'énergie la LED permet-elle sur 5 h ?",
              "Pourquoi conseille-t-on de remplacer les ampoules à incandescence ?"
            ],
            correction: [
              "La LED (8 W, contre 60 W).",
              "Incandescence : 60 x 5 = 300 Wh ; LED : 8 x 5 = 40 Wh.",
              "300 - 40 = 260 Wh économisés.",
              "Elles gaspillent beaucoup d'énergie en chaleur ; les LED sont bien plus économes."
            ],
            piege: "À éclairage égal, la LED consomme bien moins (moins de pertes en chaleur)."
          },
          {
            id: "pc_ener_12",
            titre: "Le coût du chauffe-eau",
            diff: "difficile",
            enonce: "Le chauffe-eau de la maison d'Adam a une puissance de 2000 W et fonctionne 3 h par jour. Le prix de l'énergie est de 0,20 euro par kWh.",
            questions: [
              "Calcule l'énergie consommée par jour (en kWh).",
              "Calcule le coût de fonctionnement par jour.",
              "Calcule le coût sur 30 jours.",
              "On le remplace par un modèle de 1500 W (même durée). Quelle économie d'énergie réalise-t-on par jour (en kWh) ?"
            ],
            correction: [
              "E = P x t = 2000 x 3 = 6000 Wh = 6 kWh.",
              "6 x 0,20 = 1,20 euro par jour.",
              "1,20 x 30 = 36 euros.",
              "Nouveau modèle : 1500 x 3 = 4500 Wh = 4,5 kWh. Économie = 6 - 4,5 = 1,5 kWh par jour."
            ],
            piege: "Énergie (kWh) = puissance (kW) x durée (h) ; bien convertir les W en kW."
          },
          {
            id: "pc_ener_13",
            titre: "Maison alimentée au solaire",
            diff: "expert",
            enonce: "Une installation solaire alimente la maison de Chloé. Un radiateur de 1000 W et 5 lampes LED de 10 W chacune fonctionnent ensemble pendant 4 h.",
            questions: [
              "Calcule la puissance totale des 5 lampes.",
              "Calcule la puissance totale installée (radiateur + lampes).",
              "Calcule l'énergie consommée en 4 h (en Wh puis en kWh).",
              "Le radiateur transforme l'électricité surtout en quelle forme d'énergie ? Comment s'appelle ce phénomène dans une résistance ?",
              "L'énergie solaire est-elle renouvelable ? L'énergie est-elle créée dans l'installation ?"
            ],
            correction: [
              "5 x 10 = 50 W.",
              "1000 + 50 = 1050 W.",
              "E = 1050 x 4 = 4200 Wh = 4,2 kWh.",
              "Surtout en chaleur (énergie thermique) ; ce phénomène s'appelle l'effet Joule.",
              "Oui, le soleil est une source renouvelable ; non, l'énergie n'est pas créée, elle est convertie (lumière -> électricité)."
            ],
            piege: "Les puissances s'additionnent ; énergie (Wh) = puissance totale (W) x durée (h)."
          },
          {
            id: "pc_ener_14",
            titre: "L'énergie de la bouilloire",
            diff: "difficile",
            enonce: "La bouilloire de Hugo, de puissance 2200 W, chauffe de l'eau pendant 3 minutes.",
            questions: [
              "Convertis la durée en secondes.",
              "Calcule l'énergie consommée en joules (E = P x t).",
              "Convertis cette énergie en watt-heures (1 Wh = 3600 J).",
              "En quelle forme d'énergie l'électricité est-elle transformée dans la bouilloire ?"
            ],
            correction: [
              "3 min = 3 x 60 = 180 s.",
              "E = 2200 x 180 = 396 000 J.",
              "396 000 / 3600 = 110 Wh.",
              "En chaleur (énergie thermique) qui chauffe l'eau : c'est l'effet Joule."
            ],
            piege: "Pour des joules, la durée doit être en secondes : E = P x t."
          }
        ]
      },

      /* ============== THEME 8 : MOUVEMENTS ET VITESSE ============== */
      {
        id: "mouvement_vitesse",
        titre: "Mouvements et vitesse",
        exos: [
          {
            id: "pc_mvt_01",
            titre: "Le trajet du TGV",
            diff: "facile",
            enonce: "Un TGV emprunté par Léa parcourt 420 km entre deux gares en 1 h 30 min, sans s'arrêter.",
            questions: [
              "Convertis la durée du trajet en heures.",
              "Calcule la vitesse moyenne du TGV en km/h.",
              "Convertis cette vitesse en m/s (arrondis à l'unité).",
              "Dans le référentiel du sol, un voyageur assis est-il en mouvement ou immobile ?"
            ],
            correction: [
              "1 h 30 min = 1 + 30/60 = 1,5 h.",
              "v = d / t = 420 / 1,5 = 280 km/h.",
              "280 / 3,6 = 77,8, soit environ 78 m/s.",
              "Dans le référentiel du sol, le voyageur se déplace avec le train : il est en mouvement."
            ],
            piege: "Pour passer de km/h à m/s, on divise par 3,6. Le mouvement dépend du référentiel."
          },
          {
            id: "pc_mvt_02",
            titre: "Le sprint du coureur",
            diff: "facile",
            enonce: "Hugo, lors d'une course, parcourt 100 m en 12,5 s.",
            questions: [
              "Rappelle la formule de la vitesse moyenne.",
              "Calcule sa vitesse moyenne en m/s.",
              "Convertis cette vitesse en km/h.",
              "Sa vitesse est-elle constante pendant toute la course ?"
            ],
            correction: [
              "v = d / t.",
              "v = 100 / 12,5 = 8 m/s.",
              "8 x 3,6 = 28,8 km/h.",
              "Non : c'est une vitesse MOYENNE ; il accélère au départ puis ralentit (mouvement non uniforme)."
            ],
            piege: "Pour passer de m/s à km/h, on multiplie par 3,6."
          },
          {
            id: "pc_mvt_03",
            titre: "Immobile ou en mouvement ?",
            diff: "moyen",
            enonce: "Dans un train qui roule, Léa est assise à sa place et son voisin marche dans le couloir.",
            questions: [
              "Léa est-elle en mouvement par rapport au sol ?",
              "Léa est-elle en mouvement par rapport au train ?",
              "Qu'appelle-t-on le « référentiel » ?",
              "Le mouvement d'un objet dépend-il du point de vue choisi ?"
            ],
            correction: [
              "Oui : elle avance avec le train par rapport au sol.",
              "Non : elle est immobile par rapport au train.",
              "C'est l'objet (ou le lieu) par rapport auquel on étudie le mouvement.",
              "Oui : le mouvement est relatif, il dépend du référentiel choisi."
            ],
            piege: "Toujours préciser le référentiel avant de dire « en mouvement » ou « immobile »."
          },
          {
            id: "pc_mvt_04",
            titre: "La distance parcourue",
            diff: "moyen",
            enonce: "La voiture de la mère de Tom roule à la vitesse constante de 90 km/h pendant 20 minutes.",
            questions: [
              "Convertis la durée en heures.",
              "Calcule la distance parcourue (d = v x t).",
              "Convertis 90 km/h en m/s.",
              "Le mouvement est-il uniforme ? Pourquoi ?"
            ],
            correction: [
              "20 min = 20/60 h, soit environ 0,33 h.",
              "d = 90 x (20/60) = 30 km.",
              "90 / 3,6 = 25 m/s.",
              "Oui : la vitesse est constante (mouvement uniforme)."
            ],
            piege: "d = v x t ; mettre la durée en heures avec une vitesse en km/h."
          },
          {
            id: "pc_mvt_05",
            titre: "Les trajectoires",
            diff: "facile",
            enonce: "Nina observe trois mouvements : une bille qui tombe tout droit, une voiture sur un rond-point, une nacelle de grande roue (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 240 150" role="img" xmlns="http://www.w3.org/2000/svg"><title>Types de trajectoires</title><desc>Une trajectoire rectiligne et une trajectoire circulaire.</desc><line x1="20" y1="50" x2="105" y2="50" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/><g fill="currentColor"><circle cx="30" cy="50" r="3"/><circle cx="50" cy="50" r="3"/><circle cx="70" cy="50" r="3"/><circle cx="90" cy="50" r="3"/></g><text x="38" y="78" font-size="10" fill="currentColor" font-family="sans-serif">rectiligne</text><circle cx="178" cy="72" r="38" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/><g fill="currentColor"><circle cx="178" cy="34" r="3"/><circle cx="211" cy="63" r="3"/><circle cx="199" cy="102" r="3"/><circle cx="157" cy="102" r="3"/><circle cx="145" cy="63" r="3"/></g><text x="152" y="130" font-size="10" fill="currentColor" font-family="sans-serif">circulaire</text></svg>`,
            questions: [
              "Quelle est la trajectoire de la bille qui tombe ?",
              "Quelle est la trajectoire de la voiture sur le rond-point ?",
              "La nacelle de grande roue a-t-elle une trajectoire circulaire ?",
              "Qu'est-ce que la trajectoire d'un objet ?"
            ],
            correction: [
              "Rectiligne (une ligne droite).",
              "Circulaire (un cercle).",
              "Oui, circulaire.",
              "C'est l'ensemble des positions occupées par l'objet au cours du temps."
            ],
            piege: "Rectiligne = ligne droite ; circulaire = cercle ; curviligne = courbe quelconque."
          },
          {
            id: "pc_mvt_06",
            titre: "Vitesse moyenne d'un cycliste",
            diff: "moyen",
            enonce: "Sami, à vélo, parcourt 30 km en 1 h, puis 10 km en 30 min.",
            questions: [
              "Quelle distance totale a-t-il parcourue ?",
              "Quelle durée totale a-t-il mis ?",
              "Calcule sa vitesse moyenne sur tout le trajet (en km/h).",
              "Cette vitesse moyenne est-elle sa vitesse à chaque instant ?"
            ],
            correction: [
              "30 + 10 = 40 km.",
              "1 h + 0,5 h = 1,5 h.",
              "v = 40 / 1,5 = 26,7 km/h (environ).",
              "Non : la vitesse moyenne ne dit rien des variations à chaque instant."
            ],
            piege: "La vitesse moyenne se calcule sur la distance TOTALE et la durée TOTALE."
          },
          {
            id: "pc_mvt_07",
            titre: "Accéléré, uniforme, ralenti",
            diff: "facile",
            enonce: "Emma étudie un objet : phase 1 sa vitesse augmente, phase 2 sa vitesse reste constante, phase 3 sa vitesse diminue.",
            questions: [
              "Comment qualifie-t-on le mouvement en phase 1 ?",
              "En phase 2 ?",
              "En phase 3 ?",
              "Donne un exemple concret pour la phase 3."
            ],
            correction: [
              "Mouvement accéléré.",
              "Mouvement uniforme.",
              "Mouvement ralenti (décéléré).",
              "Une voiture qui freine à l'approche d'un feu rouge."
            ],
            piege: "Accéléré = vitesse augmente ; uniforme = vitesse constante ; ralenti = vitesse diminue."
          },
          {
            id: "pc_mvt_08",
            titre: "La distance de réaction",
            diff: "moyen",
            enonce: "La voiture de Maxime roule à 72 km/h. Le conducteur met 1 s à réagir avant de freiner.",
            questions: [
              "Convertis 72 km/h en m/s.",
              "Quelle distance la voiture parcourt-elle pendant la seconde de réaction ?",
              "Pourquoi la distance d'arrêt augmente-t-elle avec la vitesse ?",
              "Que conseille-t-on aux conducteurs pour limiter ce risque ?"
            ],
            correction: [
              "72 / 3,6 = 20 m/s.",
              "d = v x t = 20 x 1 = 20 m.",
              "Plus on va vite, plus on parcourt de distance avant de s'arrêter.",
              "Respecter les limitations de vitesse et garder ses distances de sécurité."
            ],
            piege: "72 km/h = 20 m/s ; en 1 s on parcourt déjà 20 m sans avoir freiné."
          },
          {
            id: "pc_mvt_09",
            titre: "Mouvement rectiligne uniforme",
            diff: "facile",
            enonce: "Un objet observé par Clara se déplace en ligne droite et parcourt 10 m chaque seconde, régulièrement.",
            questions: [
              "Sa vitesse est-elle constante ?",
              "Quelle est sa vitesse en m/s ?",
              "Comment qualifie-t-on ce mouvement ?",
              "Quelle distance aura-t-il parcourue au bout de 6 s ?"
            ],
            correction: [
              "Oui : il parcourt la même distance à chaque seconde.",
              "10 m/s.",
              "Un mouvement rectiligne uniforme.",
              "d = v x t = 10 x 6 = 60 m."
            ],
            piege: "Rectiligne uniforme = trajectoire droite ET vitesse constante."
          },
          {
            id: "pc_mvt_10",
            titre: "Le feu d'artifice",
            diff: "moyen",
            enonce: "Lors d'un feu d'artifice, Sarah sait que le son se propage à 340 m/s et la lumière à 300 000 km/s.",
            questions: [
              "Convertis 300 000 km/s en m/s.",
              "Combien de fois la lumière est-elle plus rapide que le son (ordre de grandeur) ?",
              "Pourquoi voit-on un feu d'artifice exploser avant d'entendre la détonation ?",
              "Le son a-t-il besoin d'un milieu pour se propager ?"
            ],
            correction: [
              "300 000 km/s = 300 000 000 m/s, soit 3 x 10^8 m/s.",
              "Environ un million de fois plus rapide.",
              "La lumière arrive quasi instantanement, le son met du temps à parcourir la distance.",
              "Oui (air, eau, solide) ; il ne se propage pas dans le vide."
            ],
            piege: "Lumière quasi instantanée ; le son, lui, met un temps perceptible à arriver."
          },
          {
            id: "pc_mvt_11",
            titre: "Le référentiel terrestre",
            diff: "facile",
            enonce: "Pour étudier le mouvement d'une voiture sur une route, Adam choisit le sol comme référence.",
            questions: [
              "Comment appelle-t-on ce choix de référence ?",
              "Par rapport au sol, le conducteur est-il en mouvement ?",
              "Par rapport à sa voiture, le conducteur est-il en mouvement ?",
              "Le Soleil semble se déplacer dans le ciel : dans quel référentiel ?"
            ],
            correction: [
              "Le référentiel (ici le référentiel terrestre).",
              "Oui, il avance avec la voiture.",
              "Non, il est immobile par rapport à la voiture.",
              "Dans le référentiel terrestre (en réalité, c'est la Terre qui tourne)."
            ],
            piege: "Un même objet peut être en mouvement ou immobile selon le référentiel choisi."
          },
          {
            id: "pc_mvt_12",
            titre: "Vitesse moyenne d'un train",
            diff: "difficile",
            enonce: "Le train pris par Inès doit parcourir 240 km. Il roule pendant la première heure à 80 km/h, puis effectue le reste du trajet à 100 km/h.",
            questions: [
              "Quelle distance parcourt-il pendant la première heure ?",
              "Quelle distance lui reste-t-il à parcourir ?",
              "Combien de temps met-il pour la deuxième partie du trajet ?",
              "Calcule sa vitesse moyenne sur l'ensemble du trajet."
            ],
            correction: [
              "d = v x t = 80 x 1 = 80 km.",
              "240 - 80 = 160 km.",
              "t = d / v = 160 / 100 = 1,6 h.",
              "Durée totale = 1 + 1,6 = 2,6 h ; v = 240 / 2,6 = 92,3 km/h (environ)."
            ],
            piege: "La vitesse moyenne n'est PAS la moyenne des vitesses : c'est distance totale / durée totale."
          },
          {
            id: "pc_mvt_13",
            titre: "Distance d'arrêt d'une voiture",
            diff: "expert",
            enonce: "Sécurité routière : la voiture de Nathan roule à 50 km/h. Le temps de réaction du conducteur est de 1 s. La distance d'arrêt = distance de réaction + distance de freinage (voir figure). On donne la distance de freinage : 14 m.",
            schema: `<svg width="100%" viewBox="0 0 250 130" role="img" xmlns="http://www.w3.org/2000/svg"><title>Distance d'arrêt</title><desc>Distance de réaction puis distance de freinage.</desc><rect x="20" y="55" width="40" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="30" y="46" width="20" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="30" cy="76" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="52" cy="76" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="70" y1="95" x2="150" y2="95" stroke="currentColor" stroke-width="1.5"/><line x1="150" y1="95" x2="235" y2="95" stroke="currentColor" stroke-width="1.5"/><g stroke="currentColor" stroke-width="1"><line x1="70" y1="90" x2="70" y2="100"/><line x1="150" y1="90" x2="150" y2="100"/><line x1="235" y1="90" x2="235" y2="100"/></g><text x="82" y="113" font-size="9" fill="currentColor" font-family="sans-serif">réaction</text><text x="170" y="113" font-size="9" fill="currentColor" font-family="sans-serif">freinage</text><text x="96" y="42" font-size="9" fill="currentColor" font-family="sans-serif">50 km/h</text></svg>`,
            questions: [
              "Convertis 50 km/h en m/s.",
              "Calcule la distance parcourue pendant le temps de réaction (1 s).",
              "En déduire la distance d'arrêt totale.",
              "À 90 km/h (soit 25 m/s), quelle serait la distance parcourue pendant la réaction ? Pourquoi la distance d'arrêt augmente-t-elle fortement avec la vitesse ?",
              "Dans quel référentiel étudie-t-on le mouvement de la voiture ?"
            ],
            correction: [
              "50 / 3,6 = 13,9 m/s (environ 14 m/s).",
              "d = v x t = 13,9 x 1 = 13,9 m (environ 14 m).",
              "Distance d'arrêt = 14 (réaction) + 14 (freinage) = 28 m environ.",
              "25 x 1 = 25 m pendant la réaction. Plus on roule vite, plus la distance parcourue (réaction ET freinage) est grande.",
              "Le référentiel terrestre (la route, le sol)."
            ],
            piege: "À 50 km/h on roule à ~14 m/s : en 1 s de réaction, on parcourt déjà ~14 m avant même de freiner."
          },
          {
            id: "pc_mvt_14",
            titre: "La vitesse de l'avion",
            diff: "moyen",
            enonce: "L'avion pris par Jade vole à vitesse constante et parcourt 900 km en 1 h 15 min.",
            questions: [
              "Convertis la durée du trajet en heures.",
              "Calcule sa vitesse moyenne en km/h.",
              "Convertis cette vitesse en m/s (arrondis à l'unité).",
              "Le mouvement de l'avion est-il uniforme ?"
            ],
            correction: [
              "1 h 15 min = 1 + 15/60 = 1,25 h.",
              "v = d / t = 900 / 1,25 = 720 km/h.",
              "720 / 3,6 = 200 m/s.",
              "Oui : la vitesse est constante, le mouvement est uniforme."
            ],
            piege: "15 min = 0,25 h, donc 1 h 15 = 1,25 h (et non 1,15 h)."
          }
        ]
      },

      /* ============ THEME 9 : GRAVITATION, POIDS ET MASSE ============ */
      {
        id: "gravitation",
        titre: "Gravitation, poids et masse",
        exos: [
          {
            id: "pc_grav_01",
            titre: "Masse et poids",
            diff: "moyen",
            enonce: "Sur Terre, l'intensité de la pesanteur vaut g = 10 N/kg. Lucas étudie un objet de masse 3 kg.",
            questions: [
              "Quelle est la différence entre la masse et le poids ?",
              "Donne la formule reliant le poids P et la masse m.",
              "Calcule le poids de l'objet sur Terre.",
              "Sa masse change-t-elle sur la Lune ? Et son poids ?"
            ],
            correction: [
              "La masse (en kg) est la quantité de matière, elle est constante ; le poids (en N) est une force d'attraction, qui dépend de l'astre.",
              "P = m x g.",
              "P = 3 x 10 = 30 N.",
              "La masse ne change pas (3 kg) ; le poids diminue car g est plus faible sur la Lune."
            ],
            piege: "La masse est en kilogrammes (kg), le poids en newtons (N). Ne pas confondre."
          },
          {
            id: "pc_grav_02",
            titre: "Un astronaute sur la Lune",
            diff: "moyen",
            enonce: "Un astronaute dont Tom suit la mission a une masse de 70 kg. Sur la Lune, l'intensité de la pesanteur vaut g = 1,6 N/kg.",
            questions: [
              "Calcule son poids sur Terre (g = 10 N/kg).",
              "Calcule son poids sur la Lune.",
              "Combien de fois son poids est-il plus faible sur la Lune ?",
              "Pourquoi peut-il faire de grands bonds sur la Lune ?"
            ],
            correction: [
              "P = 70 x 10 = 700 N.",
              "P = 70 x 1,6 = 112 N.",
              "700 / 112 = 6,25, soit environ 6 fois plus faible.",
              "Son poids est bien plus faible : l'attraction de la Lune le retient moins."
            ],
            piege: "Même masse partout, mais un poids différent selon l'astre (à cause de g)."
          },
          {
            id: "pc_grav_03",
            titre: "La gravitation dans l'Univers",
            diff: "facile",
            enonce: "Le professeur explique à Clara que la gravitation est l'attraction mutuelle qui s'exerce entre deux corps possédant une masse.",
            questions: [
              "De quoi dépend la force de gravitation entre deux corps ?",
              "Qu'est-ce qui maintient la Terre en orbite autour du Soleil ?",
              "La gravitation agit-elle seulement sur Terre ?",
              "Pourquoi la Lune tourne-t-elle autour de la Terre ?"
            ],
            correction: [
              "De leurs masses (plus elles sont grandes, plus la force est grande) et de leur distance (plus ils sont proches, plus la force est grande).",
              "L'attraction gravitationnelle exercée par le Soleil.",
              "Non : elle agit dans tout l'Univers, entre tous les corps qui ont une masse.",
              "Parce que la Terre l'attire par gravitation."
            ],
            piege: "La gravitation augmente avec la masse et diminue avec la distance."
          },
          {
            id: "pc_grav_04",
            titre: "Le poids sur différentes planètes",
            diff: "moyen",
            enonce: "Nina étudie un objet de masse 50 kg. On donne g : Terre 10 N/kg, Mars 3,7 N/kg, Jupiter 25 N/kg.",
            questions: [
              "Calcule son poids sur Terre.",
              "Calcule son poids sur Mars.",
              "Calcule son poids sur Jupiter.",
              "Sur quelle planète l'objet est-il le plus « lourd » ?"
            ],
            correction: [
              "P = 50 x 10 = 500 N.",
              "P = 50 x 3,7 = 185 N.",
              "P = 50 x 25 = 1250 N.",
              "Sur Jupiter (g le plus grand donne le poids le plus grand)."
            ],
            piege: "La masse (50 kg) ne change pas ; seul le poids varie selon g."
          },
          {
            id: "pc_grav_05",
            titre: "La pomme qui tombe",
            diff: "facile",
            enonce: "Sami lâche une pomme : elle tombe vers le sol (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 180 190" role="img" xmlns="http://www.w3.org/2000/svg"><title>Une pomme qui tombe</title><desc>Le poids attire la pomme verticalement vers le sol.</desc><circle cx="90" cy="50" r="16" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/><line x1="90" y1="34" x2="94" y2="26" stroke="currentColor" stroke-width="1.5"/><line x1="90" y1="70" x2="90" y2="125" stroke="currentColor" stroke-width="2"/><polygon points="90,133 83,120 97,120" fill="currentColor"/><text x="100" y="104" font-size="11" fill="currentColor" font-family="sans-serif">poids</text><line x1="30" y1="160" x2="150" y2="160" stroke="currentColor" stroke-width="2"/></svg>`,
            questions: [
              "Quelle force fait tomber la pomme ?",
              "Cette force est-elle dirigée vers le haut ou vers le bas ?",
              "Comment s'appelle le point où s'applique le poids ?",
              "Sur la Lune, la pomme tomberait-elle plus vite ou moins vite ?"
            ],
            correction: [
              "Le poids (l'attraction de la Terre).",
              "Vers le bas (vers le centre de la Terre).",
              "Le centre de gravité de l'objet.",
              "Moins vite : la pesanteur y est plus faible (g = 1,6 N/kg)."
            ],
            piege: "Le poids est une force verticale, dirigée vers le bas, appliquée au centre de gravité."
          },
          {
            id: "pc_grav_06",
            titre: "Retrouver l'intensité de pesanteur",
            diff: "moyen",
            enonce: "Sur une planète inconnue explorée par Emma, un objet de masse 8 kg a un poids de 24 N.",
            questions: [
              "Donne la formule reliant P, m et g.",
              "Calcule l'intensité de la pesanteur g sur cette planète.",
              "Cette planète a-t-elle une pesanteur plus faible que la Terre ?",
              "Sur cette planète, la masse de l'objet est-elle toujours 8 kg ?"
            ],
            correction: [
              "P = m x g.",
              "g = P / m = 24 / 8 = 3 N/kg.",
              "Oui : 3 N/kg est inférieur à 10 N/kg (Terre).",
              "Oui : la masse ne dépend pas de la planète."
            ],
            piege: "On isole g avec g = P / m."
          },
          {
            id: "pc_grav_07",
            titre: "Le système solaire",
            diff: "facile",
            enonce: "Maxime apprend que les planètes du système solaire tournent autour du Soleil (voir schéma).",
            schema: `<svg width="100%" viewBox="0 0 230 170" role="img" xmlns="http://www.w3.org/2000/svg"><title>Le système solaire</title><desc>Une planète tourne autour du Soleil sous l'effet de la gravitation.</desc><ellipse cx="115" cy="85" rx="85" ry="50" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4"/><circle cx="115" cy="85" r="18" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/><text x="115" y="89" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">Soleil</text><circle cx="200" cy="85" r="7" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><text x="172" y="74" font-size="10" fill="currentColor" font-family="sans-serif">planète</text></svg>`,
            questions: [
              "Quelle force les maintient en orbite ?",
              "Pourquoi le Soleil attire-t-il fortement les planètes ?",
              "Une planète proche du Soleil est-elle plus ou moins attirée qu'une planète lointaine ?",
              "La gravitation existe-t-elle aussi entre deux planètes ?"
            ],
            correction: [
              "La force de gravitation (l'attraction du Soleil).",
              "Parce que sa masse est énorme (plus la masse est grande, plus l'attraction est forte).",
              "Plus attirée : la force augmente quand la distance diminue.",
              "Oui, mais elle est faible car leurs masses sont petites devant celle du Soleil."
            ],
            piege: "L'attraction est plus forte si la masse est grande ET si la distance est petite."
          },
          {
            id: "pc_grav_08",
            titre: "Le poids change-t-il en altitude ?",
            diff: "moyen",
            enonce: "Sarah lit que l'intensité de la pesanteur g diminue très légèrement quand on s'éloigne du centre de la Terre.",
            questions: [
              "Le poids d'un objet est-il exactement le même au sommet d'une montagne et au niveau de la mer ?",
              "La masse de l'objet change-t-elle avec l'altitude ?",
              "Quelle grandeur dépend de g : la masse ou le poids ?",
              "Sur Terre, quelle valeur de g utilise-t-on en général ?"
            ],
            correction: [
              "Non : il est très légèrement plus faible en altitude.",
              "Non, la masse ne change pas.",
              "Le poids (P = m x g).",
              "Environ g = 10 N/kg (valeur précise : 9,8 N/kg)."
            ],
            piege: "La masse est constante ; seul le poids varie (avec g)."
          },
          {
            id: "pc_grav_09",
            titre: "Retrouver une masse",
            diff: "moyen",
            enonce: "Sur Terre (g = 10 N/kg), un objet pesé par Inès a un poids de 250 N.",
            questions: [
              "Donne la formule reliant m, P et g.",
              "Calcule la masse de l'objet.",
              "Donne le résultat en kg.",
              "Sur la Lune, cette masse serait-elle différente ?"
            ],
            correction: [
              "m = P / g.",
              "m = 250 / 10 = 25.",
              "25 kg.",
              "Non, la masse reste 25 kg partout."
            ],
            piege: "On isole la masse avec m = P / g."
          },
          {
            id: "pc_grav_10",
            titre: "La Terre et la Lune",
            diff: "facile",
            enonce: "Adam apprend que la Terre attire la Lune, et que la Lune attire la Terre.",
            questions: [
              "L'attraction est-elle à sens unique ou mutuelle ?",
              "Pourquoi est-ce la Lune qui tourne autour de la Terre, et pas l'inverse ?",
              "Cette attraction influence-t-elle les océans ?",
              "La gravitation diminue-t-elle si la distance augmente ?"
            ],
            correction: [
              "Mutuelle : les deux corps s'attirent l'un l'autre.",
              "Parce que la Terre est beaucoup plus massive que la Lune.",
              "Oui : elle est responsable des marées.",
              "Oui : plus la distance est grande, plus la gravitation est faible."
            ],
            piege: "L'attraction gravitationnelle est toujours mutuelle (les deux corps s'attirent)."
          },
          {
            id: "pc_grav_11",
            titre: "La chute libre dans le vide",
            diff: "difficile",
            enonce: "Dans le vide, Nathan lâche ensemble une plume et une bille : elles tombent exactement à la même vitesse (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 200 190" role="img" xmlns="http://www.w3.org/2000/svg"><title>Chute libre dans le vide</title><desc>La plume et la bille tombent à la même vitesse dans le vide.</desc><rect x="40" y="25" width="120" height="140" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="100" y="42" text-anchor="middle" font-size="10" fill="currentColor" font-family="sans-serif">vide</text><line x1="55" y1="95" x2="145" y2="95" stroke="currentColor" stroke-width="0.8" stroke-dasharray="3 3"/><circle cx="75" cy="90" r="9" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/><text x="75" y="118" text-anchor="middle" font-size="9" fill="currentColor" font-family="sans-serif">bille</text><path d="M125,82 q8,6 0,18 q-8,-6 0,-18 Z" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="125" y="118" text-anchor="middle" font-size="9" fill="currentColor" font-family="sans-serif">plume</text><g stroke="currentColor" stroke-width="1.5"><line x1="75" y1="128" x2="75" y2="142"/><line x1="125" y1="128" x2="125" y2="142"/></g><polygon points="75,148 70,138 80,138" fill="currentColor"/><polygon points="125,148 120,138 130,138" fill="currentColor"/></svg>`,
            questions: [
              "Qu'est-ce qui ralentit la plume dans l'air ?",
              "Dans le vide, pourquoi tombent-elles ensemble ?",
              "La masse influence-t-elle la vitesse de chute dans le vide ?",
              "Quelle force agit sur les objets en chute ?"
            ],
            correction: [
              "La résistance de l'air (les frottements).",
              "Il n'y a plus de frottements de l'air dans le vide.",
              "Non : dans le vide, tous les objets tombent de la même façon.",
              "Le poids (l'attraction de la Terre)."
            ],
            piege: "Sans air, tous les objets tombent à la même vitesse, quelle que soit leur masse."
          },
          {
            id: "pc_grav_12",
            titre: "Même objet, Terre et Lune",
            diff: "difficile",
            enonce: "Jade étudie un objet de masse 6 kg. On donne l'intensité de la pesanteur : g = 10 N/kg sur Terre et g = 1,6 N/kg sur la Lune.",
            questions: [
              "Calcule le poids de l'objet sur Terre.",
              "Calcule son poids sur la Lune.",
              "Par combien le poids est-il divisé entre la Terre et la Lune (arrondis à l'unité) ?",
              "La masse de l'objet est-elle la même sur la Lune ? Justifie."
            ],
            correction: [
              "P = m x g = 6 x 10 = 60 N.",
              "P = 6 x 1,6 = 9,6 N.",
              "60 / 9,6 = 6,25, soit environ 6 fois plus faible.",
              "Oui, 6 kg : la masse ne dépend pas de l'astre, seul le poids change (à cause de g)."
            ],
            piege: "La masse (kg) est invariable ; le poids (N) dépend de l'intensité de pesanteur g."
          },
          {
            id: "pc_grav_13",
            titre: "Mission sur Mars",
            diff: "expert",
            enonce: "Un astronaute et son équipement, dont Chloé suit la mission, ont une masse totale de 120 kg. On donne g : 10 N/kg sur Terre et 3,7 N/kg sur Mars.",
            questions: [
              "Calcule le poids de l'ensemble sur Terre.",
              "Calcule son poids sur Mars.",
              "Sur Mars, un autre matériel a un poids de 444 N. Quelle est sa masse ?",
              "Pourquoi un astronaute peut-il faire de grands bonds sur Mars alors qu'il ne le pourrait pas sur Terre ?",
              "Qu'est-ce qui maintient Mars en orbite autour du Soleil ?"
            ],
            correction: [
              "P = 120 x 10 = 1200 N.",
              "P = 120 x 3,7 = 444 N.",
              "m = P / g = 444 / 3,7 = 120 kg.",
              "La pesanteur sur Mars (3,7 N/kg) est bien plus faible : le poids le retient moins.",
              "La force de gravitation exercée par le Soleil (du fait de sa très grande masse)."
            ],
            piege: "P = m x g dans les deux sens : g = P/m permet de retrouver une masse à partir d'un poids."
          },
          {
            id: "pc_grav_14",
            titre: "Retrouver une masse, puis un poids",
            diff: "moyen",
            enonce: "Sur Terre, l'intensité de la pesanteur vaut g = 10 N/kg. Le sac de Hugo a un poids de 80 N.",
            questions: [
              "Donne la formule reliant le poids P, la masse m et g.",
              "Calcule la masse du sac.",
              "Sur la Lune (g = 1,6 N/kg), quel serait son poids ?",
              "Sa masse change-t-elle entre la Terre et la Lune ?"
            ],
            correction: [
              "P = m x g, donc m = P / g.",
              "m = 80 / 10 = 8 kg.",
              "P = 8 x 1,6 = 12,8 N.",
              "Non : la masse reste 8 kg, seul le poids change."
            ],
            piege: "On passe du poids à la masse avec m = P / g, et inversement avec P = m x g."
          }
        ]
      },

      /* ============== THEME 10 : LES SIGNAUX (SON ET LUMIERE) ============== */
      {
        id: "signaux",
        titre: "Les signaux : son et lumière",
        exos: [
          {
            id: "pc_sig_01",
            titre: "L'orage",
            diff: "moyen",
            enonce: "Pendant un orage, on voit l'éclair puis on entend le tonnerre 6 secondes plus tard. Le son se déplace à 340 m/s dans l'air.",
            questions: [
              "Pourquoi voit-on l'éclair avant d'entendre le tonnerre ?",
              "Calcule la distance qui nous sépare de l'orage.",
              "La lumière est-elle plus rapide que le son ?",
              "Donne l'ordre de grandeur de la vitesse de la lumière."
            ],
            correction: [
              "La lumière va beaucoup plus vite que le son : elle nous parvient presque instantanement.",
              "d = v x t = 340 x 6 = 2040 m, soit environ 2 km.",
              "Oui : la lumière est bien plus rapide que le son.",
              "Environ 300 000 km/s (soit 3 x 10^8 m/s)."
            ],
            piege: "d = v x t. À notre échelle, la lumière est quasi instantanée."
          },
          {
            id: "pc_sig_02",
            titre: "La propagation du son",
            diff: "facile",
            enonce: "Un son est produit par la vibration d'un objet (corde, haut-parleur, voix...).",
            questions: [
              "Le son a-t-il besoin d'un milieu pour se propager ?",
              "Le son peut-il se propager dans le vide ?",
              "Cite un milieu où le son va plus vite que dans l'air.",
              "Pourquoi faut-il protéger ses oreilles des sons trop forts ?"
            ],
            correction: [
              "Oui : il a besoin d'un milieu matériel (air, eau, solide) pour se propager.",
              "Non : dans le vide il n'y a pas de matière à faire vibrer, donc pas de son.",
              "Dans l'eau ou dans un solide (le métal par exemple), le son va plus vite que dans l'air.",
              "Un son trop fort peut endommager l'audition de façon irréversible."
            ],
            piege: "Le son ne se propage PAS dans le vide, contrairement à la lumière."
          },
          {
            id: "pc_sig_03",
            titre: "Fréquence d'un son",
            diff: "difficile",
            enonce: "Un haut-parleur émet un son dont la période vaut T = 0,004 s.",
            questions: [
              "Que représente la fréquence d'un son ?",
              "Calcule la fréquence (f = 1 / T) en hertz.",
              "Un son aigu a-t-il une fréquence plus grande ou plus petite qu'un son grave ?",
              "Donne l'unité de la fréquence."
            ],
            correction: [
              "Le nombre de vibrations par seconde.",
              "f = 1 / T = 1 / 0,004 = 250 Hz.",
              "Plus grande : un son aigu a une fréquence élevée.",
              "Le hertz (Hz)."
            ],
            piege: "f = 1 / T. Aigu -> fréquence haute ; grave -> fréquence basse."
          },
          {
            id: "pc_sig_04",
            titre: "Le sonar",
            diff: "difficile",
            enonce: "Un sonar émet un son vers le fond marin. L'écho revient 0,4 s après l'émission. Le son se propage à 1500 m/s dans l'eau.",
            questions: [
              "Quelle distance le son parcourt-il en tout (aller-retour) ?",
              "Quelle est la profondeur du fond marin ?",
              "Le son va-t-il plus vite dans l'eau ou dans l'air ?",
              "Pourquoi divise-t-on la distance par 2 ?"
            ],
            correction: [
              "d = v x t = 1500 x 0,4 = 600 m (aller-retour).",
              "Profondeur = 600 / 2 = 300 m.",
              "Plus vite dans l'eau (1500 m/s) que dans l'air (340 m/s).",
              "Parce que le son fait l'aller ET le retour : la profondeur est la moitié de la distance."
            ],
            piege: "Pour un écho, la distance réelle est la moitié de la distance parcourue (aller-retour)."
          },
          {
            id: "pc_sig_05",
            titre: "Voir un objet",
            diff: "facile",
            enonce: "On ne peut voir un objet que si de la lumière venant de cet objet entre dans notre œil.",
            questions: [
              "Un objet non lumineux peut-il être vu dans le noir total ?",
              "Comment voit-on un objet éclairé (une chaise par exemple) ?",
              "Quelle est la différence entre une source primaire et un objet diffusant ?",
              "Cite une source primaire de lumière."
            ],
            correction: [
              "Non : sans lumière, aucun rayon n'entre dans l'œil.",
              "Il reçoit la lumière d'une source et la renvoie (la diffuse) vers notre œil.",
              "Une source primaire produit sa propre lumière ; un objet diffusant renvoie la lumière reçue.",
              "Le Soleil, une lampe, une flamme, une étoile."
            ],
            piege: "La Lune n'est pas une source primaire : elle diffuse la lumière du Soleil."
          },
          {
            id: "pc_sig_06",
            titre: "La vitesse de la lumière",
            diff: "moyen",
            enonce: "La lumière se propage à environ 300 000 km/s. Une étoile est très éloignée.",
            questions: [
              "La lumière a-t-elle besoin d'un milieu pour se propager ?",
              "Si la lumière du Soleil met 500 s à nous parvenir, à combien de minutes cela correspond-il ?",
              "Que signifie « voir une étoile, c'est voir le passé » ?",
              "Compare la vitesse de la lumière et celle du son."
            ],
            correction: [
              "Non : la lumière se propage même dans le vide (contrairement au son).",
              "500 s, soit environ 8 minutes.",
              "La lumière a mis du temps à venir : on voit l'étoile telle qu'elle était quand la lumière est partie.",
              "La lumière (300 000 km/s) est environ un million de fois plus rapide que le son (340 m/s)."
            ],
            piege: "La lumière se propage dans le vide, le son non."
          },
          {
            id: "pc_sig_07",
            titre: "Communiquer avec des signaux",
            diff: "facile",
            enonce: "Les informations (télévision, téléphone, internet) sont transportées par des signaux.",
            questions: [
              "Cite deux types de signaux utilisés pour communiquer.",
              "La fibre optique utilise quel type de signal ?",
              "Un signal sonore peut-il se propager dans le vide de l'espace ?",
              "Pourquoi les satellites utilisent-ils des ondes et non du son ?"
            ],
            correction: [
              "Les signaux lumineux et les signaux électriques.",
              "Un signal lumineux (de la lumière guidée dans la fibre).",
              "Non : le son ne se propage pas dans le vide.",
              "Parce que dans le vide de l'espace, seuls les signaux lumineux ou radio se propagent, pas le son."
            ],
            piege: "Dans l'espace (vide), on communique par signaux lumineux ou radio, jamais par le son."
          },
          {
            id: "pc_sig_08",
            titre: "Période et fréquence",
            diff: "moyen",
            enonce: "Un son a une fréquence de 500 Hz.",
            questions: [
              "Que représente une fréquence de 500 Hz ?",
              "Calcule la période de ce son (T = 1 / f).",
              "Un son de 1000 Hz est-il plus aigu ou plus grave que celui-ci ?",
              "L'oreille humaine entend de 20 Hz à 20 000 Hz : ce son est-il audible ?"
            ],
            correction: [
              "500 vibrations par seconde.",
              "T = 1 / 500 = 0,002 s.",
              "Plus aigu (fréquence plus élevée).",
              "Oui : 500 Hz est dans l'intervalle audible."
            ],
            piege: "T = 1 / f ; une fréquence élevée correspond à un son aigu."
          },
          {
            id: "pc_sig_09",
            titre: "Le niveau sonore",
            diff: "facile",
            enonce: "Le niveau sonore se mesure en décibels (dB). Un concert peut atteindre 100 dB.",
            questions: [
              "À partir de quel niveau le son devient-il dangereux (ordre de grandeur) ?",
              "Quel risque court-on à écouter de la musique trop forte ?",
              "Cite un moyen de se protéger en concert.",
              "Le danger dépend-il aussi de la durée d'exposition ?"
            ],
            correction: [
              "À partir d'environ 85 dB, le son peut devenir dangereux.",
              "Une perte d'audition, parfois irréversible, et des acouphènes.",
              "Porter des bouchons d'oreille (et s'éloigner des enceintes).",
              "Oui : plus l'exposition est longue, plus le risque augmente."
            ],
            piege: "Au-delà d'environ 85 dB, surtout longtemps, l'audition est en danger."
          },
          {
            id: "pc_sig_10",
            titre: "La lumière blanche",
            diff: "facile",
            enonce: "La lumière blanche du Soleil peut être décomposée par un prisme en plusieurs couleurs.",
            questions: [
              "Comment appelle-t-on l'ensemble des couleurs obtenues ?",
              "La lumière blanche est-elle une lumière simple ou composée ?",
              "Cite un phénomène naturel qui décompose la lumière.",
              "De quelle couleur apparaît un objet qui renvoie surtout la lumière rouge ?"
            ],
            correction: [
              "Le spectre (de la lumière blanche).",
              "Composée : elle contient plusieurs couleurs.",
              "L'arc-en-ciel.",
              "Rouge."
            ],
            piege: "La lumière blanche est composée de toutes les couleurs du spectre."
          },
          {
            id: "pc_sig_11",
            titre: "La lumière va tout droit",
            diff: "facile",
            enonce: "Dans un milieu transparent et homogène, la lumière se propage en ligne droite.",
            questions: [
              "Comment se propage la lumière dans l'air homogène ?",
              "Qu'est-ce qui prouve que la lumière va en ligne droite ?",
              "Comment modélise-t-on un trajet de lumière ?",
              "La lumière peut-elle contourner un obstacle opaque ?"
            ],
            correction: [
              "En ligne droite.",
              "La formation d'ombres nettes derrière les objets opaques.",
              "Par un rayon de lumière (une ligne droite fléchée).",
              "Non : elle est arrêtée, ce qui crée une ombre."
            ],
            piege: "La lumière se propage en ligne droite : elle ne contourne pas les obstacles (d'où les ombres)."
          },
          {
            id: "pc_sig_12",
            titre: "À quelle distance est l'orage ?",
            diff: "difficile",
            enonce: "Pendant un orage, on voit l'éclair puis on entend le tonnerre 9 s plus tard. Le son se propage à 340 m/s ; la lumière à environ 300 000 km/s.",
            questions: [
              "Pourquoi peut-on considérer que l'on voit l'éclair instantanement ?",
              "Calcule la distance qui nous sépare de l'orage.",
              "Si le délai passe à 3 s, l'orage se rapproche-t-il ou s'éloigne-t-il ? Calcule la nouvelle distance.",
              "Conclure : comment le délai entre l'éclair et le tonnerre renseigne-t-il sur la distance de l'orage ?"
            ],
            correction: [
              "La lumière va environ un million de fois plus vite que le son : son temps de trajet est négligeable.",
              "d = v x t = 340 x 9 = 3060 m, soit environ 3 km.",
              "Le délai est plus court -> l'orage se rapproche ; d = 340 x 3 = 1020 m, soit environ 1 km.",
              "Plus le délai est court, plus l'orage est proche (distance = vitesse du son x délai)."
            ],
            piege: "Distance = vitesse du son x délai ; la lumière, elle, arrive quasi instantanement."
          },
          {
            id: "pc_sig_13",
            titre: "Le sonar du bateau",
            diff: "expert",
            enonce: "Un bateau mesure la profondeur avec un sonar : il émet un signal sonore vers le fond, et l'écho revient 0,2 s après l'émission. Vitesse du son dans l'eau : 1500 m/s.",
            questions: [
              "Quelle distance le son parcourt-il au total entre l'émission et la réception de l'écho ?",
              "En déduire la profondeur sous le bateau.",
              "Le son se propage-t-il plus vite dans l'eau ou dans l'air ? Donne les deux valeurs.",
              "Le sonar pourrait-il fonctionner dans le vide de l'espace ? Justifie.",
              "Pour un autre fond, l'écho met 0,3 s. La profondeur est-elle plus grande ? Calcule-la."
            ],
            correction: [
              "d = v x t = 1500 x 0,2 = 300 m (c'est l'aller-retour).",
              "Profondeur = 300 / 2 = 150 m.",
              "Plus vite dans l'eau : 1500 m/s, contre 340 m/s dans l'air.",
              "Non : dans le vide, il n'y a pas de matière pour propager le son.",
              "Oui, plus grande : d = 1500 x 0,3 = 450 m -> profondeur = 225 m."
            ],
            piege: "Pour un écho, profondeur = (vitesse x temps) / 2, car le son fait l'aller-retour."
          },
          {
            id: "pc_sig_14",
            titre: "Voir avant d'entendre",
            diff: "moyen",
            enonce: "Dans un stade, un spectateur éloigné voit le joueur frapper le ballon, puis entend le choc un court instant après. Le son se propage à 340 m/s.",
            questions: [
              "Pourquoi voit-il l'action avant de l'entendre ?",
              "Le délai entre l'image et le son est de 0,5 s. À quelle distance se trouve-t-il du joueur ?",
              "La lumière a-t-elle besoin d'un milieu pour se propager ?",
              "Le son peut-il se propager dans le vide ?"
            ],
            correction: [
              "La lumière va beaucoup plus vite que le son : l'image arrive quasi instantanement.",
              "d = v x t = 340 x 0,5 = 170 m.",
              "Non : la lumière se propage même dans le vide.",
              "Non : le son a besoin d'un milieu matériel pour se propager."
            ],
            piege: "Distance = vitesse du son x délai ; la lumière, elle, arrive quasi instantanement."
          }
        ]
      }

    ]
  },

  maths: {
    nom: "Mathématiques",
    icone: "shapes",
    themes: [

      /* ================= THEME 1 : THEOREME DE PYTHAGORE ================= */
      {
        id: "pythagore",
        titre: "Théorème de Pythagore",
        exos: [
          {
            id: "m_pyth_01",
            titre: "Calculer l'hypoténuse",
            diff: "facile",
            enonce: "Le triangle ABC est rectangle en A. On donne AB = 3 cm et AC = 4 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle ABC rectangle en A</title><desc>Triangle rectangle en A, AB = 3 cm, AC = 4 cm.</desc><polygon points="55,165 55,55 225,165" fill="none" stroke="currentColor" stroke-width="2"/><rect x="55" y="151" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="44" y="182" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="44" y="50" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="231" y="182" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="20" y="114" font-size="13" fill="currentColor" font-family="sans-serif">3 cm</text><text x="120" y="184" font-size="13" fill="currentColor" font-family="sans-serif">4 cm</text><text x="150" y="100" font-size="13" fill="currentColor" font-family="sans-serif">? cm</text></svg>`,
            questions: [
              "Quel côté est l'hypoténuse de ce triangle ?",
              "Énonce le théorème de Pythagore pour ce triangle.",
              "Calcule la longueur BC.",
              "La valeur trouvée est-elle exacte ou approchée ?"
            ],
            correction: [
              "L'hypoténuse est le côté [BC], opposé à l'angle droit.",
              "BC^2 = AB^2 + AC^2.",
              "BC^2 = 3^2 + 4^2 = 9 + 16 = 25, donc BC = 5 cm.",
              "Exacte : BC = 5 cm (racine de 25 tombe juste)."
            ],
            piege: "L'hypoténuse est toujours le côté opposé à l'angle droit (et le plus long)."
          },
          {
            id: "m_pyth_02",
            titre: "Calculer un côté de l'angle droit",
            diff: "moyen",
            enonce: "Le triangle DEF est rectangle en E. On donne l'hypoténuse DF = 13 cm et le côté DE = 5 cm.",
            questions: [
              "Le côté cherche EF est-il l'hypoténuse ou un côté de l'angle droit ?",
              "Écris l'égalité de Pythagore pour ce triangle.",
              "Calcule EF.",
              "Vérifie : 5, 12, 13 forment-ils bien un triangle rectangle ?"
            ],
            correction: [
              "EF est un côté de l'angle droit (l'hypoténuse est DF).",
              "DF^2 = DE^2 + EF^2.",
              "13^2 = 5^2 + EF^2 -> 169 = 25 + EF^2 -> EF^2 = 144 -> EF = 12 cm.",
              "Oui : 5^2 + 12^2 = 25 + 144 = 169 = 13^2."
            ],
            piege: "Pour un côté de l'angle droit, on SOUSTRAIT : EF^2 = DF^2 - DE^2."
          },
          {
            id: "m_pyth_03",
            titre: "Le triangle est-il rectangle ?",
            diff: "difficile",
            enonce: "Un triangle GHI a pour côtés GH = 6 cm, HI = 8 cm et GI = 10 cm. On veut savoir s'il est rectangle.",
            questions: [
              "Quel est le côté le plus long ?",
              "Calcule GI^2 d'une part, puis GH^2 + HI^2 d'autre part.",
              "Compare les deux résultats : le triangle est-il rectangle ?",
              "Si oui, en quel sommet se trouve l'angle droit ?"
            ],
            correction: [
              "Le côté le plus long est [GI] = 10 cm.",
              "GI^2 = 100 ; GH^2 + HI^2 = 36 + 64 = 100.",
              "Les deux sont égaux : d'après la réciproque de Pythagore, le triangle est rectangle.",
              "En H, le sommet opposé au plus grand côté [GI]."
            ],
            piege: "Réciproque : si (grand côté)^2 = somme des carrés des deux autres -> triangle rectangle."
          },
          {
            id: "m_pyth_04",
            titre: "La diagonale d'un terrain",
            diff: "moyen",
            enonce: "Un terrain rectangulaire ABCD a une longueur AB = 12 m et une largeur BC = 9 m. On veut calculer la longueur de la diagonale AC (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Rectangle ABCD et sa diagonale AC</title><desc>Rectangle de longueur 12 m et largeur 9 m.</desc><polygon points="45,45 215,45 215,150 45,150" fill="none" stroke="currentColor" stroke-width="2"/><line x1="45" y1="45" x2="215" y2="150" stroke="currentColor" stroke-width="2"/><rect x="201" y="45" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="34" y="42" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="220" y="42" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="220" y="164" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="34" y="164" font-size="14" fill="currentColor" font-family="sans-serif">D</text><text x="112" y="38" font-size="12" fill="currentColor" font-family="sans-serif">12 m</text><text x="222" y="102" font-size="12" fill="currentColor" font-family="sans-serif">9 m</text><text x="118" y="108" font-size="12" fill="currentColor" font-family="sans-serif">? m</text></svg>`,
            questions: [
              "Dans quel triangle peut-on appliquer le théorème de Pythagore ? Est-il rectangle, et en quel point ?",
              "Écris l'égalité de Pythagore.",
              "Calcule la longueur de la diagonale AC."
            ],
            correction: [
              "Dans le triangle ABC, rectangle en B (c'est un angle du rectangle).",
              "AC^2 = AB^2 + BC^2.",
              "AC^2 = 12^2 + 9^2 = 144 + 81 = 225, donc AC = 15 m."
            ],
            piege: "La diagonale d'un rectangle se calcule avec Pythagore (les angles du rectangle sont droits)."
          },
          {
            id: "m_pyth_05",
            titre: "L'échelle contre le mur",
            diff: "moyen",
            enonce: "Une échelle de 2,5 m est appuyée contre un mur vertical. Le pied de l'échelle est à 0,7 m du mur. On cherche la hauteur h atteinte sur le mur.",
            questions: [
              "L'échelle correspond à quel côté du triangle rectangle ?",
              "Écris l'égalité de Pythagore.",
              "Calcule la hauteur h atteinte."
            ],
            correction: [
              "L'échelle est l'hypoténuse (2,5 m).",
              "2,5^2 = 0,7^2 + h^2.",
              "6,25 = 0,49 + h^2 -> h^2 = 5,76 -> h = 2,4 m."
            ],
            piege: "L'hypoténuse (l'échelle) au carré = somme des carrés des deux autres côtés."
          },
          {
            id: "m_pyth_06",
            titre: "Une valeur non entière",
            diff: "difficile",
            enonce: "Le triangle KLM est rectangle en L. On donne KL = 7 cm et LM = 4 cm. On cherche l'hypoténuse KM.",
            questions: [
              "Écris l'égalité de Pythagore pour ce triangle.",
              "Calcule KM^2.",
              "Donne la valeur exacte, puis la valeur arrondie au dixième de KM."
            ],
            correction: [
              "KM^2 = KL^2 + LM^2.",
              "KM^2 = 7^2 + 4^2 = 49 + 16 = 65.",
              "Valeur exacte : KM = racine de 65. Valeur approchée : KM = 8,1 cm environ."
            ],
            piege: "Si le carré ne tombe pas juste, on garde la racine (valeur exacte) ou on arrondit."
          },
          {
            id: "m_pyth_07",
            titre: "La longueur d'un câble",
            diff: "moyen",
            enonce: "Un mat vertical [AB] mesure 6 m. Un câble relie le sommet B à un point C du sol, situé à 8 m du pied A du mat. Le triangle ABC est rectangle en A. On cherche la longueur du câble BC.",
            questions: [
              "Quel côté du triangle représente le câble ?",
              "Écris l'égalité de Pythagore.",
              "Calcule la longueur du câble BC."
            ],
            correction: [
              "Le câble est l'hypoténuse [BC] (opposé à l'angle droit).",
              "BC^2 = AB^2 + AC^2.",
              "BC^2 = 6^2 + 8^2 = 36 + 64 = 100, donc BC = 10 m."
            ],
            piege: "L'hypoténuse (le câble) au carré = somme des carrés des deux autres côtés."
          },
          {
            id: "m_pyth_08",
            titre: "Triangle rectangle ou non ?",
            diff: "difficile",
            enonce: "Un triangle RST a pour côtés RS = 5 cm, ST = 6 cm et RT = 8 cm. On veut savoir s'il est rectangle.",
            questions: [
              "Quel est le côté le plus long ?",
              "Calcule RT^2 d'une part, puis RS^2 + ST^2 d'autre part.",
              "Compare et conclus."
            ],
            correction: [
              "Le côté le plus long est [RT] = 8 cm.",
              "RT^2 = 64 ; RS^2 + ST^2 = 25 + 36 = 61.",
              "64 n'est pas égal à 61 : d'après la réciproque (contraposée) de Pythagore, le triangle n'est PAS rectangle."
            ],
            piege: "Si (grand côté)^2 n'est pas égal à la somme des carrés des deux autres, le triangle n'est pas rectangle."
          },
          {
            id: "m_pyth_09",
            titre: "La diagonale d'un carré",
            diff: "moyen",
            enonce: "Un carré ABCD a un côté de 5 cm. On cherche la longueur de sa diagonale AC (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 220 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Carré ABCD et sa diagonale</title><desc>Carré de côté 5 cm.</desc><polygon points="55,45 155,45 155,145 55,145" fill="none" stroke="currentColor" stroke-width="2"/><line x1="55" y1="45" x2="155" y2="145" stroke="currentColor" stroke-width="2"/><rect x="141" y="45" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="44" y="42" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="160" y="42" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="160" y="159" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="44" y="159" font-size="14" fill="currentColor" font-family="sans-serif">D</text><text x="92" y="38" font-size="12" fill="currentColor" font-family="sans-serif">5 cm</text><text x="58" y="104" font-size="12" fill="currentColor" font-family="sans-serif">? cm</text></svg>`,
            questions: [
              "La diagonale partage le carré en deux triangles rectangles. Écris l'égalité de Pythagore dans le triangle ABC.",
              "Calcule le carré de la diagonale AC.",
              "Donne la longueur de la diagonale (arrondie au dixième)."
            ],
            correction: [
              "AC^2 = AB^2 + BC^2 = 5^2 + 5^2.",
              "AC^2 = 25 + 25 = 50.",
              "AC = racine de 50 = 7,1 cm environ."
            ],
            piege: "La diagonale d'un carré de côté c vaut c x racine de 2 (elle n'est jamais un nombre entier)."
          },
          {
            id: "m_pyth_10",
            titre: "Montrer qu'un triangle est rectangle",
            diff: "difficile",
            enonce: "Sur la figure, on donne AB = 6 cm, AC = 8 cm et BC = 10 cm.",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle ABC</title><desc>AB = 6 cm, AC = 8 cm, BC = 10 cm.</desc><polygon points="55,160 55,60 205,160" fill="none" stroke="currentColor" stroke-width="2"/><rect x="55" y="146" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="44" y="176" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="44" y="56" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="211" y="176" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="20" y="112" font-size="12" fill="currentColor" font-family="sans-serif">6 cm</text><text x="118" y="178" font-size="12" fill="currentColor" font-family="sans-serif">8 cm</text><text x="138" y="104" font-size="12" fill="currentColor" font-family="sans-serif">10 cm</text></svg>`,
            questions: [
              "Montrer que le triangle ABC est rectangle en A.",
              "En déduire l'aire du triangle ABC."
            ],
            correction: [
              "Le plus grand côté est [BC]. BC^2 = 10^2 = 100. AB^2 + AC^2 = 6^2 + 8^2 = 36 + 64 = 100. Comme BC^2 = AB^2 + AC^2, d'après la réciproque de Pythagore, ABC est rectangle en A.",
              "Les côtés de l'angle droit servent de base et de hauteur : aire = (AB x AC) / 2 = (6 x 8) / 2 = 24 cm^2."
            ],
            piege: "Pour « montrer que c'est rectangle », on compare (grand côté)^2 et la somme des carrés des deux autres."
          },
          {
            id: "m_pyth_11",
            titre: "QCM Pythagore",
            diff: "moyen",
            enonce: "QCM : pour chaque question, une seule réponse est correcte. Un triangle est rectangle ; les deux côtés de l'angle droit mesurent 9 cm et 12 cm.",
            questions: [
              "L'hypoténuse mesure : a) 15 cm   b) 21 cm   c) 225 cm",
              "Le périmètre du triangle vaut : a) 36 cm   b) 30 cm   c) 21 cm"
            ],
            correction: [
              "Hypoténuse^2 = 9^2 + 12^2 = 81 + 144 = 225, donc hypoténuse = 15 cm. Réponse a).",
              "Périmètre = 9 + 12 + 15 = 36 cm. Réponse a)."
            ],
            piege: "Dans un QCM, on calcule vraiment : on ne choisit pas au hasard."
          },
          {
            id: "m_pyth_12",
            titre: "Retrouver la largeur",
            diff: "difficile",
            enonce: "Un rectangle a une longueur de 24 cm et une diagonale de 25 cm. On cherche sa largeur.",
            questions: [
              "Le triangle formé par la longueur, la largeur et la diagonale est rectangle. Écris l'égalité de Pythagore.",
              "Calcule la largeur du rectangle."
            ],
            correction: [
              "diagonale^2 = longueur^2 + largeur^2, soit 25^2 = 24^2 + largeur^2.",
              "625 = 576 + largeur^2 -> largeur^2 = 49 -> largeur = 7 cm."
            ],
            piege: "La diagonale est l'hypoténuse : pour un côté, on SOUSTRAIT les carrés."
          },
          {
            id: "m_pyth_13",
            titre: "Vrai ou faux : triangle rectangle",
            diff: "moyen",
            enonce: "Un triangle a pour côtés 7 cm, 24 cm et 25 cm. Affirmation : ce triangle est rectangle.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie par un calcul."
            ],
            correction: [
              "Plus grand côté : 25. 25^2 = 625. 7^2 + 24^2 = 49 + 576 = 625. Les deux sont égaux : d'après la réciproque de Pythagore, l'affirmation est VRAIE, le triangle est rectangle."
            ],
            piege: "Pour justifier, on compare toujours (grand côté)^2 à la somme des carrés des deux autres."
          },
          {
            id: "m_pyth_14",
            titre: "La distance à vol d'oiseau",
            diff: "moyen",
            enonce: "Un bateau quitte le port, navigue 9 km vers l'est, puis 12 km vers le nord. On cherche la distance directe (à vol d'oiseau) entre le bateau et le port.",
            questions: [
              "Pourquoi le trajet forme-t-il un angle droit ?",
              "Calcule la distance à vol d'oiseau."
            ],
            correction: [
              "L'est et le nord sont des directions perpendiculaires : elles forment un angle droit.",
              "d^2 = 9^2 + 12^2 = 81 + 144 = 225, donc d = 15 km."
            ],
            piege: "Deux directions perpendiculaires (est/nord) forment un angle droit : on peut utiliser Pythagore."
          }
        ]
      },

      /* ================= THEME 2 : THEOREME DE THALES ================= */
      {
        id: "thales",
        titre: "Théorème de Thales",
        exos: [
          {
            id: "m_thal_01",
            titre: "Calculer une longueur",
            diff: "moyen",
            enonce: "Les droites (BC) et (DE) sont parallèles. Les points A, B, D sont alignés, ainsi que A, C, E. On donne AB = 4 cm, AD = 6 cm et BC = 5 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 280 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Configuration de Thales</title><desc>Triangle ADE avec (BC) parallèle à (DE).</desc><polygon points="140,30 45,170 235,170" fill="none" stroke="currentColor" stroke-width="2"/><line x1="77" y1="123" x2="203" y2="123" stroke="currentColor" stroke-width="2"/><text x="134" y="24" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="58" y="126" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="208" y="126" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="32" y="184" font-size="14" fill="currentColor" font-family="sans-serif">D</text><text x="238" y="184" font-size="14" fill="currentColor" font-family="sans-serif">E</text><text x="86" y="74" font-size="12" fill="currentColor" font-family="sans-serif">4</text><text x="44" y="152" font-size="12" fill="currentColor" font-family="sans-serif">6</text><text x="132" y="116" font-size="12" fill="currentColor" font-family="sans-serif">5</text><text x="128" y="188" font-size="12" fill="currentColor" font-family="sans-serif">?</text></svg>`,
            questions: [
              "Pourquoi peut-on appliquer le théorème de Thales ?",
              "Écris les rapports égaux donnés par le théorème.",
              "Calcule la longueur DE.",
              "Le triangle ADE est-il un agrandissement du triangle ABC ? De quel rapport ?"
            ],
            correction: [
              "Car (BC) // (DE) et les points sont alignés : A, B, D d'une part, A, C, E d'autre part.",
              "AB/AD = AC/AE = BC/DE.",
              "AB/AD = BC/DE -> 4/6 = 5/DE -> DE = 5 x 6 / 4 = 7,5 cm.",
              "Oui : rapport AD/AB = 6/4 = 1,5 (agrandissement de coefficient 1,5)."
            ],
            piege: "On place les longueurs correspondantes dans le même ordre dans chaque rapport."
          },
          {
            id: "m_thal_02",
            titre: "Thales avec deux droites sécantes",
            diff: "difficile",
            enonce: "Les droites (MN) et (PQ) sont parallèles. A est le point d'intersection des droites (MP) et (NQ). On donne AM = 3 cm, AP = 7,5 cm et AN = 4 cm.",
            questions: [
              "Écris l'égalité des rapports de Thales.",
              "Calcule AQ.",
              "Sachant que MN = 2,4 cm, calcule PQ."
            ],
            correction: [
              "AM/AP = AN/AQ = MN/PQ.",
              "AM/AP = AN/AQ -> 3/7,5 = 4/AQ -> AQ = 4 x 7,5 / 3 = 10 cm.",
              "AM/AP = MN/PQ -> 3/7,5 = 2,4/PQ -> PQ = 2,4 x 7,5 / 3 = 6 cm."
            ],
            piege: "Les rapports se lisent dans le même ordre : petit triangle / grand triangle."
          },
          {
            id: "m_thal_03",
            titre: "Les droites sont-elles parallèles ?",
            diff: "difficile",
            enonce: "Les points A, B, C sont alignés dans cet ordre, ainsi que A, D, E. On donne AB = 2 cm, AC = 5 cm, AD = 3 cm et AE = 7 cm. On veut savoir si (BD) et (CE) sont parallèles.",
            questions: [
              "Calcule le rapport AB/AC.",
              "Calcule le rapport AD/AE.",
              "Compare les deux rapports. Les droites (BD) et (CE) sont-elles parallèles ?"
            ],
            correction: [
              "AB/AC = 2/5 = 0,4.",
              "AD/AE = 3/7 = 0,43 environ.",
              "0,4 n'est pas égal à 0,43 : les rapports sont différents, donc les droites ne sont PAS parallèles."
            ],
            piege: "Si les rapports sont différents, les droites ne sont pas parallèles (contraposée de Thales)."
          },
          {
            id: "m_thal_04",
            titre: "Configuration papillon",
            diff: "moyen",
            enonce: "Les segments [AD] et [BC] se coupent en O. Les droites (AB) et (CD) sont parallèles. On donne OA = 3 cm, OB = 4 cm et OD = 6 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Configuration papillon de Thales</title><desc>Deux triangles opposés par le sommet O, (AB) parallèle à (CD).</desc><line x1="45" y1="40" x2="215" y2="160" stroke="currentColor" stroke-width="2"/><line x1="215" y1="40" x2="45" y2="160" stroke="currentColor" stroke-width="2"/><line x1="45" y1="40" x2="215" y2="40" stroke="currentColor" stroke-width="2"/><line x1="45" y1="160" x2="215" y2="160" stroke="currentColor" stroke-width="2"/><circle cx="130" cy="100" r="2.5" fill="currentColor"/><text x="36" y="38" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="220" y="38" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="34" y="170" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="220" y="170" font-size="14" fill="currentColor" font-family="sans-serif">D</text><text x="136" y="104" font-size="13" fill="currentColor" font-family="sans-serif">O</text><text x="80" y="66" font-size="12" fill="currentColor" font-family="sans-serif">3</text><text x="172" y="66" font-size="12" fill="currentColor" font-family="sans-serif">4</text><text x="172" y="138" font-size="12" fill="currentColor" font-family="sans-serif">6</text><text x="80" y="138" font-size="12" fill="currentColor" font-family="sans-serif">?</text></svg>`,
            questions: [
              "Pourquoi peut-on appliquer le théorème de Thales (configuration papillon) ?",
              "Écris les rapports égaux.",
              "Calcule la longueur OC."
            ],
            correction: [
              "Car (AB) // (CD), et les points A, O, D d'une part, B, O, C d'autre part, sont alignés.",
              "OA/OD = OB/OC = AB/CD.",
              "OA/OD = OB/OC -> 3/6 = 4/OC -> OC = 4 x 6 / 3 = 8 cm."
            ],
            piege: "Configuration papillon : O est entre les deux triangles, mais Thales s'applique de la même façon."
          },
          {
            id: "m_thal_05",
            titre: "La hauteur d'un arbre",
            diff: "moyen",
            enonce: "Pour mesurer un arbre, on plante un piquet de 1 m qui projette une ombre de 1,5 m. Au même instant, l'arbre projette une ombre de 9 m. Les rayons du soleil forment des triangles semblables.",
            questions: [
              "Écris la relation de proportionnalité entre les hauteurs et les ombres.",
              "Calcule la hauteur de l'arbre.",
              "Vérifie en comparant le rapport hauteur/ombre dans les deux cas."
            ],
            correction: [
              "hauteur du piquet / ombre du piquet = hauteur de l'arbre / ombre de l'arbre -> 1 / 1,5 = H / 9.",
              "H = 9 x 1 / 1,5 = 6 m.",
              "Piquet : 1/1,5 = 0,67 ; arbre : 6/9 = 0,67 : même rapport."
            ],
            piege: "Les hauteurs sont proportionnelles aux ombres (triangles semblables, théorème de Thales)."
          },
          {
            id: "m_thal_06",
            titre: "Thales et agrandissement",
            diff: "difficile",
            enonce: "Les droites (RS) et (TU) sont parallèles. Les points O, R, T sont alignés, ainsi que O, S, U. On donne OR = 4 cm, OT = 10 cm et RS = 3 cm.",
            questions: [
              "Écris les rapports égaux du théorème de Thales.",
              "Calcule la longueur TU.",
              "Le triangle OTU est l'agrandissement du triangle ORS : de quel coefficient ?"
            ],
            correction: [
              "OR/OT = OS/OU = RS/TU.",
              "OR/OT = RS/TU -> 4/10 = 3/TU -> TU = 3 x 10 / 4 = 7,5 cm.",
              "Coefficient = OT/OR = 10/4 = 2,5."
            ],
            piege: "Le coefficient d'agrandissement = grand côté / petit côté correspondant."
          },
          {
            id: "m_thal_07",
            titre: "Droite parallèle dans un triangle",
            diff: "moyen",
            enonce: "Dans le triangle ABC, M est un point de [AB] et N un point de [AC] tels que (MN) // (BC). On donne AM = 2 cm, AB = 6 cm et MN = 3 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle ABC avec (MN) parallèle à (BC)</title><desc>M sur AB, N sur AC, (MN) parallèle à (BC).</desc><polygon points="120,30 45,165 195,165" fill="none" stroke="currentColor" stroke-width="2"/><line x1="95" y1="75" x2="145" y2="75" stroke="currentColor" stroke-width="2"/><text x="114" y="24" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="34" y="178" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="200" y="178" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="78" y="78" font-size="13" fill="currentColor" font-family="sans-serif">M</text><text x="150" y="78" font-size="13" fill="currentColor" font-family="sans-serif">N</text><text x="98" y="56" font-size="12" fill="currentColor" font-family="sans-serif">2</text><text x="62" y="128" font-size="12" fill="currentColor" font-family="sans-serif">6</text><text x="112" y="71" font-size="12" fill="currentColor" font-family="sans-serif">3</text><text x="112" y="182" font-size="12" fill="currentColor" font-family="sans-serif">?</text></svg>`,
            questions: [
              "Écris les rapports égaux du théorème de Thales.",
              "Calcule la longueur BC."
            ],
            correction: [
              "AM/AB = AN/AC = MN/BC.",
              "AM/AB = MN/BC -> 2/6 = 3/BC -> BC = 3 x 6 / 2 = 9 cm."
            ],
            piege: "On écrit les longueurs du petit triangle sur celles du grand, dans le même ordre."
          },
          {
            id: "m_thal_08",
            titre: "Calculer plusieurs longueurs",
            diff: "difficile",
            enonce: "Les points A, M, B sont alignés dans cet ordre, ainsi que A, N, C. Les droites (MN) et (BC) sont parallèles. On donne AM = 4 cm, MB = 6 cm et AN = 3 cm.",
            questions: [
              "Calcule la longueur AB.",
              "Écris le rapport de Thales et calcule AC.",
              "En déduire la longueur NC."
            ],
            correction: [
              "AB = AM + MB = 4 + 6 = 10 cm.",
              "AM/AB = AN/AC -> 4/10 = 3/AC -> AC = 3 x 10 / 4 = 7,5 cm.",
              "NC = AC - AN = 7,5 - 3 = 4,5 cm."
            ],
            piege: "Attention : AB = AM + MB (on additionne les segments avant d'appliquer Thales)."
          },
          {
            id: "m_thal_09",
            titre: "Prouver que deux droites sont parallèles",
            diff: "moyen",
            enonce: "Les points O, A, B sont alignés dans cet ordre, ainsi que O, C, D. On donne OA = 3 cm, OB = 9 cm, OC = 4 cm et OD = 12 cm. On veut savoir si (AC) et (BD) sont parallèles.",
            questions: [
              "Calcule les rapports OA/OB et OC/OD.",
              "Compare-les et conclus."
            ],
            correction: [
              "OA/OB = 3/9 = 1/3 ; OC/OD = 4/12 = 1/3.",
              "Les rapports sont égaux et les points sont alignés dans le même ordre : d'après la réciproque de Thales, (AC) // (BD)."
            ],
            piege: "Rapports égaux + bon ordre d'alignement -> droites parallèles (réciproque de Thales)."
          },
          {
            id: "m_thal_10",
            titre: "Montrer une longueur",
            diff: "difficile",
            enonce: "Sur la figure, B est un point de [AD], C un point de [AE], et (BC) // (DE). On donne AB = 5 cm, AD = 8 cm et DE = 6,4 cm.",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Configuration de Thales</title><desc>(BC) parallèle à (DE).</desc><polygon points="120,30 45,165 195,165" fill="none" stroke="currentColor" stroke-width="2"/><line x1="73" y1="114" x2="167" y2="114" stroke="currentColor" stroke-width="2"/><text x="114" y="24" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="56" y="117" font-size="13" fill="currentColor" font-family="sans-serif">B</text><text x="170" y="117" font-size="13" fill="currentColor" font-family="sans-serif">C</text><text x="34" y="178" font-size="14" fill="currentColor" font-family="sans-serif">D</text><text x="200" y="178" font-size="14" fill="currentColor" font-family="sans-serif">E</text><text x="86" y="78" font-size="12" fill="currentColor" font-family="sans-serif">5</text><text x="60" y="148" font-size="12" fill="currentColor" font-family="sans-serif">8</text><text x="110" y="182" font-size="12" fill="currentColor" font-family="sans-serif">6,4</text></svg>`,
            questions: [
              "Justifie que l'on peut appliquer le théorème de Thales.",
              "Montrer que BC = 4 cm."
            ],
            correction: [
              "Les points A, B, D sont alignés, A, C, E sont alignés, et (BC) // (DE) : on peut appliquer le théorème de Thales.",
              "AB/AD = BC/DE -> 5/8 = BC/6,4 -> BC = 5 x 6,4 / 8 = 32 / 8 = 4 cm."
            ],
            piege: "« Montrer que » : on pose le calcul de Thales et on doit retomber sur la valeur annoncée."
          },
          {
            id: "m_thal_11",
            titre: "QCM Thales",
            diff: "moyen",
            enonce: "QCM. Dans un triangle ABC, M est sur [AB], N est sur [AC] et (MN) // (BC). On donne AM = 3 cm, AB = 9 cm et AN = 4 cm.",
            questions: [
              "Le rapport AM/AB vaut : a) 1/3   b) 3   c) 1/2",
              "La longueur AC vaut : a) 12 cm   b) 6 cm   c) 7 cm"
            ],
            correction: [
              "AM/AB = 3/9 = 1/3. Réponse a).",
              "AN/AC = AM/AB -> 4/AC = 1/3 -> AC = 4 x 3 = 12 cm. Réponse a)."
            ],
            piege: "Le rapport 1/3 est une réduction ; pour AC, on multiplie AN par 3."
          },
          {
            id: "m_thal_12",
            titre: "Agrandissement et longueur",
            diff: "difficile",
            enonce: "Les points A, B, M sont alignés, ainsi que A, C, N, avec (BC) // (MN). On donne AB = 2,5 cm, AM = 7,5 cm et BC = 3 cm.",
            questions: [
              "Détermine le coefficient d'agrandissement AM/AB.",
              "Calcule la longueur MN."
            ],
            correction: [
              "AM/AB = 7,5 / 2,5 = 3.",
              "MN = BC x 3 = 3 x 3 = 9 cm."
            ],
            piege: "Le grand triangle est l'agrandissement du petit : on multiplie par le coefficient (ici 3)."
          },
          {
            id: "m_thal_13",
            titre: "Vrai ou faux : parallèles",
            diff: "moyen",
            enonce: "Les points O, A, B sont alignés dans cet ordre, ainsi que O, C, D. On donne OA = 2 cm, OB = 5 cm, OC = 3 cm et OD = 7,5 cm. Affirmation : (AC) et (BD) sont parallèles.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie."
            ],
            correction: [
              "OA/OB = 2/5 = 0,4 et OC/OD = 3/7,5 = 0,4. Les rapports sont égaux et les points alignés dans le même ordre : d'après la réciproque de Thales, l'affirmation est VRAIE, (AC) // (BD)."
            ],
            piege: "Rapports égaux + bon ordre = droites parallèles (réciproque de Thales)."
          },
          {
            id: "m_thal_14",
            titre: "La hauteur d'un bâtiment",
            diff: "moyen",
            enonce: "Pour mesurer la hauteur DE d'un bâtiment, on vise son sommet. Les points A, B, D sont alignés, A, C, E sont alignés, et (BC) // (DE). On mesure AB = 2 m, AD = 20 m et BC = 1,6 m.",
            questions: [
              "Écris l'égalité de Thales adaptée.",
              "Calcule la hauteur DE du bâtiment."
            ],
            correction: [
              "AB/AD = BC/DE.",
              "2/20 = 1,6/DE -> DE = 1,6 x 20 / 2 = 16 m."
            ],
            piege: "Le théorème de Thales permet de mesurer des hauteurs inaccessibles."
          }
        ]
      },

      /* ================= THEME 3 : TRIGONOMETRIE ================= */
      {
        id: "trigo",
        titre: "Trigonométrie",
        exos: [
          {
            id: "m_trigo_01",
            titre: "Trouver un angle avec le cosinus",
            diff: "moyen",
            enonce: "Le triangle ABC est rectangle en A. On s'intéresse à l'angle en B. On donne AB = 4 cm (côté adjacent à l'angle B) et BC = 8 cm (hypoténuse).",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle rectangle, angle en B</title><desc>Triangle rectangle en A, AB = 4 cm, BC = 8 cm.</desc><polygon points="50,165 220,165 220,55" fill="none" stroke="currentColor" stroke-width="2"/><rect x="206" y="151" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M 82 165 A 32 32 0 0 0 74 142" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="40" y="180" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="226" y="180" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="226" y="52" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="128" y="183" font-size="13" fill="currentColor" font-family="sans-serif">4 cm</text><text x="118" y="100" font-size="13" fill="currentColor" font-family="sans-serif">8 cm</text><text x="90" y="158" font-size="12" fill="currentColor" font-family="sans-serif">?</text></svg>`,
            questions: [
              "Quelle relation lie l'angle B, le côté adjacent et l'hypoténuse ?",
              "Calcule cos(B).",
              "En déduire la mesure de l'angle B (arrondie au degré)."
            ],
            correction: [
              "cos(B) = côté adjacent / hypoténuse.",
              "cos(B) = AB / BC = 4 / 8 = 0,5.",
              "B = arccos(0,5) = 60 degrés."
            ],
            piege: "SOH CAH TOA : le cosinus utilise l'adjacent et l'hypoténuse (CAH)."
          },
          {
            id: "m_trigo_02",
            titre: "Calculer un côté avec la tangente",
            diff: "difficile",
            enonce: "Le triangle DEF est rectangle en D. L'angle en E mesure 30 degrés et le côté DE = 5 cm (adjacent à l'angle E). On cherche DF, le côté opposé à l'angle E.",
            questions: [
              "Quelle relation utiliser : cosinus, sinus ou tangente ?",
              "Écris cette relation pour l'angle E.",
              "Calcule DF (arrondi au dixième). On donne tan(30) = 0,577."
            ],
            correction: [
              "On connaît l'adjacent et on cherche l'opposé : on utilise la tangente.",
              "tan(E) = DF / DE (opposé / adjacent).",
              "DF = DE x tan(30) = 5 x 0,577 = 2,9 cm environ."
            ],
            piege: "TOA : la tangente utilise l'opposé et l'adjacent (Tangente = Opposé / Adjacent)."
          },
          {
            id: "m_trigo_03",
            titre: "L'échelle contre le mur",
            diff: "moyen",
            enonce: "Une échelle de 5 m est appuyée contre un mur vertical. Elle forme un angle de 70 degrés avec le sol horizontal. On cherche la hauteur atteinte sur le mur. On donne sin(70) = 0,94.",
            questions: [
              "Dans le triangle rectangle formé, quel côté représente l'échelle ?",
              "La hauteur cherchée est-elle le côté opposé ou adjacent à l'angle de 70 degrés ?",
              "Calcule la hauteur atteinte (arrondie au dixième)."
            ],
            correction: [
              "L'échelle est l'hypoténuse du triangle rectangle.",
              "La hauteur est le côté opposé à l'angle de 70 degrés.",
              "sin(70) = hauteur / 5 -> hauteur = 5 x 0,94 = 4,7 m."
            ],
            piege: "SOH : le sinus utilise l'opposé et l'hypoténuse (Sinus = Opposé / Hypoténuse)."
          },
          {
            id: "m_trigo_04",
            titre: "Trouver un côté avec le cosinus",
            diff: "moyen",
            enonce: "Le triangle ABC est rectangle en B. L'angle en A mesure 40 degrés et l'hypoténuse AC = 10 cm. On cherche AB, le côté adjacent à l'angle A (voir figure). On donne cos(40) = 0,766.",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle rectangle en B, angle de 40 degrés en A</title><desc>Hypoténuse AC = 10 cm, on cherche AB.</desc><polygon points="50,160 220,160 220,50" fill="none" stroke="currentColor" stroke-width="2"/><rect x="206" y="146" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M 82 160 A 32 32 0 0 0 76 137" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="40" y="175" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="226" y="175" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="226" y="48" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="88" y="153" font-size="11" fill="currentColor" font-family="sans-serif">40</text><text x="128" y="178" font-size="12" fill="currentColor" font-family="sans-serif">? cm</text><text x="120" y="98" font-size="12" fill="currentColor" font-family="sans-serif">10 cm</text></svg>`,
            questions: [
              "Quelle relation lie l'angle A, le côté AB (adjacent) et l'hypoténuse AC ?",
              "Écris cette relation et isole AB.",
              "Calcule AB (arrondi au dixième)."
            ],
            correction: [
              "cos(A) = AB / AC (adjacent / hypoténuse).",
              "AB = AC x cos(A).",
              "AB = 10 x cos(40) = 10 x 0,766 = 7,7 cm."
            ],
            piege: "CAH : pour trouver le côté adjacent, on MULTIPLIE l'hypoténuse par le cosinus."
          },
          {
            id: "m_trigo_05",
            titre: "L'angle d'une rampe",
            diff: "difficile",
            enonce: "Une rampe d'accès monte de 0,5 m de hauteur sur une longueur horizontale de 4 m. On cherche l'angle d'inclinaison de la rampe avec l'horizontale.",
            questions: [
              "Quelle relation lie l'angle, la hauteur (côté opposé) et la longueur horizontale (côté adjacent) ?",
              "Calcule la tangente de cet angle.",
              "En déduire la mesure de l'angle (arrondie au degré). On donne arctan(0,125) = 7 degrés environ."
            ],
            correction: [
              "tan(angle) = côté opposé / côté adjacent = hauteur / longueur.",
              "tan(angle) = 0,5 / 4 = 0,125.",
              "angle = arctan(0,125) = 7 degrés environ."
            ],
            piege: "TOA : la tangente relie l'opposé et l'adjacent (ici la hauteur sur la longueur horizontale)."
          },
          {
            id: "m_trigo_06",
            titre: "Trouver l'hypoténuse avec le sinus",
            diff: "moyen",
            enonce: "Dans un triangle rectangle, un angle mesure 30 degrés et le côté opposé à cet angle mesure 5 cm. On cherche l'hypoténuse. On donne sin(30) = 0,5.",
            questions: [
              "Quelle relation lie l'angle, le côté opposé et l'hypoténuse ?",
              "Isole l'hypoténuse dans cette relation.",
              "Calcule la longueur de l'hypoténuse."
            ],
            correction: [
              "sin(30) = côté opposé / hypoténuse.",
              "hypoténuse = côté opposé / sin(30).",
              "hypoténuse = 5 / 0,5 = 10 cm."
            ],
            piege: "SOH : pour trouver l'hypoténuse, on DIVISE le côté opposé par le sinus."
          },
          {
            id: "m_trigo_07",
            titre: "Trouver un angle avec la tangente",
            diff: "moyen",
            enonce: "Le triangle ABC est rectangle en A. On donne AB = 3 cm et AC = 4 cm. On cherche la mesure de l'angle en B (voir figure). On donne arctan(1,33) = 53 degrés environ.",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle rectangle en A</title><desc>AB = 3 cm, AC = 4 cm, angle cherche en B.</desc><polygon points="55,160 55,55 205,160" fill="none" stroke="currentColor" stroke-width="2"/><rect x="55" y="146" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M 55 79 A 24 24 0 0 0 73 64" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="44" y="176" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="44" y="52" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="211" y="176" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="22" y="112" font-size="12" fill="currentColor" font-family="sans-serif">3 cm</text><text x="120" y="178" font-size="12" fill="currentColor" font-family="sans-serif">4 cm</text></svg>`,
            questions: [
              "Pour l'angle B, quel côté est le côté opposé ? Quel côté est le côté adjacent ?",
              "Calcule tan(B).",
              "En déduire la mesure de l'angle B (arrondie au degré)."
            ],
            correction: [
              "Opposé à B : AC = 4 cm. Adjacent à B : AB = 3 cm.",
              "tan(B) = AC / AB = 4 / 3 = 1,33 environ.",
              "B = arctan(1,33) = 53 degrés environ."
            ],
            piege: "TOA : pour un angle, bien repérer son côté opposé et son côté adjacent."
          },
          {
            id: "m_trigo_08",
            titre: "La hauteur d'un cerf-volant",
            diff: "difficile",
            enonce: "Un cerf-volant est tenu par un fil tendu de 20 m. Le fil fait un angle de 50 degrés avec le sol horizontal. On cherche la hauteur du cerf-volant. On donne sin(50) = 0,766.",
            questions: [
              "Le fil représente quel côté du triangle rectangle ? La hauteur est-elle le côté opposé ou adjacent à l'angle de 50 degrés ?",
              "Écris la relation de trigonométrie adaptée.",
              "Calcule la hauteur du cerf-volant (arrondie au dixième)."
            ],
            correction: [
              "Le fil est l'hypoténuse. La hauteur est le côté opposé à l'angle de 50 degrés.",
              "sin(50) = hauteur / 20.",
              "hauteur = 20 x sin(50) = 20 x 0,766 = 15,3 m."
            ],
            piege: "SOH : côté opposé = hypoténuse x sin(angle)."
          },
          {
            id: "m_trigo_09",
            titre: "Trouver l'hypoténuse avec le cosinus",
            diff: "moyen",
            enonce: "Dans un triangle rectangle, un angle mesure 60 degrés et le côté adjacent à cet angle mesure 8 cm. On cherche l'hypoténuse. On donne cos(60) = 0,5.",
            questions: [
              "Quelle relation lie l'angle, le côté adjacent et l'hypoténuse ?",
              "Isole l'hypoténuse.",
              "Calcule la longueur de l'hypoténuse."
            ],
            correction: [
              "cos(60) = côté adjacent / hypoténuse.",
              "hypoténuse = côté adjacent / cos(60).",
              "hypoténuse = 8 / 0,5 = 16 cm."
            ],
            piege: "CAH : pour trouver l'hypoténuse, on DIVISE le côté adjacent par le cosinus."
          },
          {
            id: "m_trigo_10",
            titre: "Pythagore puis trigonométrie",
            diff: "difficile",
            enonce: "Le triangle ABC est rectangle en A. On donne AB = 6 cm et BC = 7,5 cm (hypoténuse).",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle rectangle en A</title><desc>AB = 6 cm, hypoténuse BC = 7,5 cm.</desc><polygon points="55,160 55,65 205,160" fill="none" stroke="currentColor" stroke-width="2"/><rect x="55" y="146" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M 55 89 A 24 24 0 0 0 72 73" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="44" y="176" font-size="14" fill="currentColor" font-family="sans-serif">A</text><text x="44" y="62" font-size="14" fill="currentColor" font-family="sans-serif">B</text><text x="211" y="176" font-size="14" fill="currentColor" font-family="sans-serif">C</text><text x="20" y="116" font-size="12" fill="currentColor" font-family="sans-serif">6 cm</text><text x="128" y="106" font-size="12" fill="currentColor" font-family="sans-serif">7,5 cm</text></svg>`,
            questions: [
              "Calcule la longueur AC (théorème de Pythagore).",
              "Calcule cos de l'angle B.",
              "En déduire la mesure de l'angle B (arrondie au degré)."
            ],
            correction: [
              "AC^2 = BC^2 - AB^2 = 7,5^2 - 6^2 = 56,25 - 36 = 20,25, donc AC = 4,5 cm.",
              "cos(B) = AB / BC = 6 / 7,5 = 0,8.",
              "B = arccos(0,8) = 37 degrés environ."
            ],
            piege: "On combine Pythagore (pour un côté) et la trigonométrie (pour un angle)."
          },
          {
            id: "m_trigo_11",
            titre: "QCM trigonométrie",
            diff: "moyen",
            enonce: "QCM. Le triangle ABC est rectangle en A, l'angle B mesure 30 degrés et BC = 10 cm (hypoténuse). On donne sin(30) = 0,5 et cos(30) = 0,87.",
            questions: [
              "Le côté AC (opposé à B) vaut : a) 5 cm   b) 8,7 cm   c) 10 cm",
              "Le côté AB (adjacent à B) vaut environ : a) 5 cm   b) 8,7 cm   c) 20 cm"
            ],
            correction: [
              "AC = BC x sin(30) = 10 x 0,5 = 5 cm. Réponse a).",
              "AB = BC x cos(30) = 10 x 0,87 = 8,7 cm. Réponse b)."
            ],
            piege: "Côté opposé -> sinus ; côté adjacent -> cosinus."
          },
          {
            id: "m_trigo_12",
            titre: "Trouver un angle avec le sinus",
            diff: "moyen",
            enonce: "Dans un triangle rectangle, le côté opposé à un angle x mesure 5 cm et l'hypoténuse 13 cm. On donne arcsin(0,385) = 23 degrés environ.",
            questions: [
              "Quelle relation utiliser pour trouver l'angle x ?",
              "Calcule sin(x).",
              "Donne la mesure de l'angle x (arrondie au degré)."
            ],
            correction: [
              "sin(x) = côté opposé / hypoténuse.",
              "sin(x) = 5 / 13 = 0,385 environ.",
              "x = arcsin(0,385) = 23 degrés environ."
            ],
            piege: "Connaître le côté opposé et l'hypoténuse -> on utilise le sinus."
          },
          {
            id: "m_trigo_13",
            titre: "La pente d'un toit",
            diff: "difficile",
            enonce: "Un toit monte de 3 m de hauteur sur une longueur horizontale de 5 m. On cherche l'angle de la pente avec l'horizontale. On donne arctan(0,6) = 31 degrés environ.",
            questions: [
              "Quelle relation lie l'angle, la hauteur et la longueur horizontale ?",
              "Calcule la tangente de l'angle.",
              "Donne la mesure de l'angle de la pente (arrondie au degré)."
            ],
            correction: [
              "tan(angle) = hauteur / longueur horizontale (opposé / adjacent).",
              "tan(angle) = 3 / 5 = 0,6.",
              "angle = arctan(0,6) = 31 degrés environ."
            ],
            piege: "Une pente se calcule avec la tangente (hauteur sur longueur horizontale)."
          },
          {
            id: "m_trigo_14",
            titre: "Vrai ou faux : hypoténuse",
            diff: "moyen",
            enonce: "Dans un triangle rectangle, un angle mesure 45 degrés et le côté adjacent à cet angle mesure 4 cm. Affirmation : l'hypoténuse mesure environ 5,7 cm. On donne cos(45) = 0,707.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie par un calcul."
            ],
            correction: [
              "hypoténuse = côté adjacent / cos(45) = 4 / 0,707 = 5,66 cm, soit environ 5,7 cm. L'affirmation est VRAIE."
            ],
            piege: "CAH : hypoténuse = côté adjacent / cos(angle)."
          }
        ]
      },

      /* ================= THEME 4 : CALCUL LITTERAL ================= */
      {
        id: "calcul_litteral",
        titre: "Calcul littéral",
        exos: [
          {
            id: "m_lit_01",
            titre: "Développer avec la distributivité",
            diff: "facile",
            enonce: "On considère l'expression A = 3(x + 5).",
            questions: [
              "Développe l'expression A.",
              "Calcule la valeur de A pour x = 2.",
              "Que vaut A pour x = 0 ?"
            ],
            correction: [
              "A = 3 x x + 3 x 5 = 3x + 15.",
              "A = 3 x 2 + 15 = 6 + 15 = 21.",
              "A = 3 x 0 + 15 = 15."
            ],
            piege: "Distributivité : 3(x + 5) = 3 x x + 3 x 5 (on multiplie CHAQUE terme)."
          },
          {
            id: "m_lit_02",
            titre: "Double distributivité",
            diff: "moyen",
            enonce: "Soit l'expression B = (x + 3)(x + 2).",
            questions: [
              "Développe et réduis B.",
              "Calcule B pour x = 1.",
              "Calcule B pour x = 0."
            ],
            correction: [
              "B = x x x + x x 2 + 3 x x + 3 x 2 = x^2 + 2x + 3x + 6 = x^2 + 5x + 6.",
              "B = 1 + 5 + 6 = 12.",
              "B = 0 + 0 + 6 = 6."
            ],
            piege: "Double distributivité : chaque terme du 1er facteur multiplie chaque terme du 2e."
          },
          {
            id: "m_lit_03",
            titre: "Factoriser et résoudre",
            diff: "difficile",
            enonce: "Soit l'expression C = 5x^2 + 10x.",
            questions: [
              "Quel est le facteur commun aux deux termes ?",
              "Factorise l'expression C.",
              "Résous l'équation C = 0."
            ],
            correction: [
              "Le facteur commun est 5x (car 5x^2 = 5x x x et 10x = 5x x 2).",
              "C = 5x(x + 2).",
              "5x(x + 2) = 0 -> 5x = 0 ou x + 2 = 0 -> x = 0 ou x = -2."
            ],
            piege: "Un produit de facteurs est nul si (et seulement si) l'un des facteurs est nul."
          },
          {
            id: "m_lit_04",
            titre: "Développer et réduire",
            diff: "moyen",
            enonce: "Soit l'expression D = 2(3x - 1) + 5x.",
            questions: [
              "Développe l'expression.",
              "Réduis-la.",
              "Calcule D pour x = 3."
            ],
            correction: [
              "D = 6x - 2 + 5x.",
              "D = 11x - 2 (on regroupe 6x et 5x).",
              "D = 11 x 3 - 2 = 33 - 2 = 31."
            ],
            piege: "On regroupe les termes en x ensemble, et les nombres ensemble."
          },
          {
            id: "m_lit_05",
            titre: "Développer un produit",
            diff: "difficile",
            enonce: "Soit l'expression E = (2x + 1)(x - 3).",
            questions: [
              "Développe l'expression E.",
              "Réduis-la.",
              "Calcule E pour x = 0."
            ],
            correction: [
              "E = 2x x x + 2x x (-3) + 1 x x + 1 x (-3) = 2x^2 - 6x + x - 3.",
              "E = 2x^2 - 5x - 3.",
              "E = -3."
            ],
            piege: "Attention aux signes : 2x x (-3) = -6x."
          },
          {
            id: "m_lit_06",
            titre: "Un programme de calcul",
            diff: "moyen",
            enonce: "Programme de calcul : choisir un nombre, le multiplier par 4, puis ajouter 6. On note x le nombre choisi.",
            questions: [
              "Exprime le résultat du programme en fonction de x.",
              "Quel résultat obtient-on en choisissant x = 5 ?",
              "Quel nombre faut-il choisir pour obtenir 30 ?"
            ],
            correction: [
              "résultat = 4x + 6.",
              "4 x 5 + 6 = 20 + 6 = 26.",
              "4x + 6 = 30 -> 4x = 24 -> x = 6."
            ],
            piege: "Un programme de calcul se traduit par une expression littérale en fonction de x."
          },
          {
            id: "m_lit_07",
            titre: "Identité remarquable",
            diff: "difficile",
            enonce: "Soit l'expression F = (x + 4)^2. On rappelle l'identité : (a + b)^2 = a^2 + 2ab + b^2.",
            questions: [
              "Développe F à l'aide de l'identité remarquable.",
              "Calcule F pour x = 1.",
              "Est-il vrai que (x + 4)^2 = x^2 + 16 ?"
            ],
            correction: [
              "F = x^2 + 2 x x x 4 + 4^2 = x^2 + 8x + 16.",
              "F = 1 + 8 + 16 = 25.",
              "Non : il manque le double produit 8x. (x + 4)^2 = x^2 + 8x + 16."
            ],
            piege: "(x + 4)^2 n'est PAS x^2 + 16 : il y a le double produit 2 x x x 4 = 8x."
          },
          {
            id: "m_lit_08",
            titre: "Réduire une expression",
            diff: "moyen",
            enonce: "Soit l'expression G = 4x + 3 - x + 7.",
            questions: [
              "Regroupe les termes en x.",
              "Regroupe les nombres.",
              "Donne l'expression réduite, puis calcule G pour x = 2."
            ],
            correction: [
              "4x - x = 3x.",
              "3 + 7 = 10.",
              "G = 3x + 10 ; pour x = 2 : G = 3 x 2 + 10 = 16."
            ],
            piege: "4x - x = 3x (et non 4) : on enlève un seul x."
          },
          {
            id: "m_lit_09",
            titre: "Factoriser",
            diff: "moyen",
            enonce: "On considère deux expressions : H = 7x + 7 et K = 3x^2 - 6x.",
            questions: [
              "Quel est le facteur commun dans H ? Factorise H.",
              "Quel est le facteur commun dans K ? Factorise K."
            ],
            correction: [
              "Facteur commun de H : 7. Donc H = 7(x + 1).",
              "Facteur commun de K : 3x. Donc K = 3x(x - 2)."
            ],
            piege: "On met en facteur le plus grand facteur commun (un nombre et/ou une lettre)."
          },
          {
            id: "m_lit_10",
            titre: "Programme de calcul",
            diff: "difficile",
            enonce: "Programme de calcul : choisir un nombre ; lui ajouter 5 ; multiplier la somme par 2 ; enlever le double du nombre de départ.",
            questions: [
              "Teste ce programme avec le nombre 4. Quel résultat obtient-on ?",
              "On note x le nombre choisi. Exprime le résultat en fonction de x, puis réduis-le.",
              "Que remarque-t-on ? Démontre-le."
            ],
            correction: [
              "4 -> 4 + 5 = 9 -> 9 x 2 = 18 -> 18 - 8 = 10. On obtient 10.",
              "Résultat = 2(x + 5) - 2x = 2x + 10 - 2x = 10.",
              "Le résultat est toujours 10, quel que soit le nombre choisi (l'expression se réduit à 10, sans x)."
            ],
            piege: "Développer et réduire prouve que le résultat ne dépend pas du nombre choisi."
          },
          {
            id: "m_lit_11",
            titre: "Comparer deux programmes",
            diff: "moyen",
            enonce: "Programme A : choisir un nombre, le multiplier par 3, puis ajouter 4. Programme B : choisir un nombre, lui ajouter 1, puis multiplier par 3.",
            questions: [
              "Exprime le résultat du programme A en fonction de x.",
              "Exprime le résultat du programme B en fonction de x.",
              "Existe-t-il un nombre pour lequel les deux programmes donnent le même résultat ?"
            ],
            correction: [
              "A = 3x + 4.",
              "B = 3(x + 1) = 3x + 3.",
              "3x + 4 = 3x + 3 donne 4 = 3, ce qui est impossible : les deux programmes ne donnent JAMAIS le même résultat (A vaut toujours 1 de plus que B)."
            ],
            piege: "Si les x s'éliminent et qu'on obtient une égalité fausse, il n'y a aucune solution."
          },
          {
            id: "m_lit_12",
            titre: "Identité (a - b)^2",
            diff: "difficile",
            enonce: "Développe l'expression (3x - 2)^2. On rappelle : (a - b)^2 = a^2 - 2ab + b^2.",
            questions: [
              "Identifie a et b dans cette expression.",
              "Développe et réduis (3x - 2)^2."
            ],
            correction: [
              "a = 3x et b = 2.",
              "(3x)^2 - 2 x 3x x 2 + 2^2 = 9x^2 - 12x + 4."
            ],
            piege: "(3x)^2 = 9x^2 : on élève aussi le 3 au carré, pas seulement le x."
          },
          {
            id: "m_lit_13",
            titre: "Factoriser puis résoudre",
            diff: "moyen",
            enonce: "On considère l'expression P = x^2 - 5x.",
            questions: [
              "Factorise P (facteur commun).",
              "Résous l'équation P = 0."
            ],
            correction: [
              "P = x(x - 5).",
              "x(x - 5) = 0 -> x = 0 ou x - 5 = 0 -> x = 0 ou x = 5."
            ],
            piege: "On factorise pour transformer en équation produit nul (deux solutions)."
          },
          {
            id: "m_lit_14",
            titre: "Vrai ou faux : calcul avec un négatif",
            diff: "moyen",
            enonce: "On considère l'expression A = x^2 + 3x. Affirmation : pour x = -2, A vaut -2.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie par le calcul."
            ],
            correction: [
              "A = (-2)^2 + 3 x (-2) = 4 - 6 = -2. L'affirmation est VRAIE."
            ],
            piege: "(-2)^2 = +4 : le carré d'un nombre négatif est positif."
          }
        ]
      },

      /* ================= THEME 5 : EQUATIONS ================= */
      {
        id: "equations",
        titre: "Équations",
        exos: [
          {
            id: "m_eq_01",
            titre: "Une équation simple",
            diff: "facile",
            enonce: "Résous l'équation 2x + 3 = 11.",
            questions: [
              "Isole le terme contenant x.",
              "Trouve la valeur de x.",
              "Vérifie ta solution."
            ],
            correction: [
              "2x = 11 - 3 = 8.",
              "x = 8 / 2 = 4.",
              "2 x 4 + 3 = 8 + 3 = 11 : la solution x = 4 convient."
            ],
            piege: "On effectue la même opération des deux côtés du signe égal."
          },
          {
            id: "m_eq_02",
            titre: "Des x dans les deux membres",
            diff: "moyen",
            enonce: "Résous l'équation 5x - 7 = 2x + 8.",
            questions: [
              "Regroupe les termes en x d'un côté et les nombres de l'autre.",
              "Résous l'équation.",
              "Vérifie ta solution."
            ],
            correction: [
              "5x - 2x = 8 + 7 -> 3x = 15.",
              "x = 15 / 3 = 5.",
              "5 x 5 - 7 = 18 et 2 x 5 + 8 = 18 : égalité vérifiée."
            ],
            piege: "Quand un terme change de côté du signe égal, il change de signe."
          },
          {
            id: "m_eq_03",
            titre: "Mise en équation d'un problème",
            diff: "difficile",
            enonce: "Un rectangle a une longueur de 3 cm de plus que sa largeur. Son périmètre est de 26 cm. On cherche ses dimensions.",
            questions: [
              "On note x la largeur. Exprime la longueur en fonction de x.",
              "Écris l'équation qui traduit le périmètre.",
              "Résous l'équation et donne les dimensions du rectangle."
            ],
            correction: [
              "Longueur = x + 3.",
              "Périmètre = 2 x (longueur + largeur) = 2 x ((x + 3) + x) = 26.",
              "2(2x + 3) = 26 -> 4x + 6 = 26 -> 4x = 20 -> x = 5. Largeur 5 cm, longueur 8 cm."
            ],
            piege: "Périmètre d'un rectangle = 2 x (Longueur + largeur)."
          },
          {
            id: "m_eq_04",
            titre: "Le périmètre d'un triangle",
            diff: "moyen",
            enonce: "Un triangle a pour côtés x, x + 2 et x + 4 (en cm). Son périmètre vaut 18 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Triangle de côtés x, x+2 et x+4</title><desc>Triangle dont le périmètre vaut 18 cm.</desc><polygon points="130,40 45,165 215,165" fill="none" stroke="currentColor" stroke-width="2"/><text x="74" y="98" font-size="12" fill="currentColor" font-family="sans-serif">x</text><text x="158" y="98" font-size="12" fill="currentColor" font-family="sans-serif">x + 2</text><text x="112" y="182" font-size="12" fill="currentColor" font-family="sans-serif">x + 4</text></svg>`,
            questions: [
              "Écris l'équation qui traduit le périmètre du triangle.",
              "Résous cette équation.",
              "Donne la longueur des trois côtés."
            ],
            correction: [
              "x + (x + 2) + (x + 4) = 18.",
              "3x + 6 = 18 -> 3x = 12 -> x = 4.",
              "Les côtés mesurent 4 cm, 6 cm et 8 cm."
            ],
            piege: "Le périmètre est la somme des côtés : on additionne toutes les expressions."
          },
          {
            id: "m_eq_05",
            titre: "Un problème d'âge",
            diff: "difficile",
            enonce: "Aujourd'hui, Marie a 12 ans et sa mère 38 ans. On cherche dans combien d'années la mère aura le double de l'âge de Marie.",
            questions: [
              "On note x le nombre d'années à attendre. Exprime l'âge de Marie et de sa mère dans x années.",
              "Écris l'équation : la mère a le double de l'âge de Marie.",
              "Résous l'équation et réponds au problème."
            ],
            correction: [
              "Dans x années : Marie aura 12 + x ans, sa mère 38 + x ans.",
              "38 + x = 2 x (12 + x).",
              "38 + x = 24 + 2x -> 38 - 24 = 2x - x -> x = 14 : dans 14 ans (Marie 26 ans, mère 52 ans)."
            ],
            piege: "On traduit « le double » par une multiplication par 2 de TOUTE l'expression."
          },
          {
            id: "m_eq_06",
            titre: "Une équation produit",
            diff: "moyen",
            enonce: "Résous l'équation (x - 3)(x + 5) = 0.",
            questions: [
              "Quand un produit de deux facteurs est-il nul ?",
              "Écris les deux équations simples à résoudre.",
              "Donne toutes les solutions."
            ],
            correction: [
              "Un produit est nul quand au moins un de ses facteurs est nul.",
              "x - 3 = 0 ou x + 5 = 0.",
              "x = 3 ou x = -5."
            ],
            piege: "Une équation produit nul donne en général DEUX solutions."
          },
          {
            id: "m_eq_07",
            titre: "Longueur double de la largeur",
            diff: "moyen",
            enonce: "Un rectangle a une longueur égale au double de sa largeur. Son périmètre vaut 30 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 250 150" role="img" xmlns="http://www.w3.org/2000/svg"><title>Rectangle de largeur x et longueur 2x</title><desc>Rectangle dont le périmètre vaut 30 cm.</desc><polygon points="45,40 205,40 205,110 45,110" fill="none" stroke="currentColor" stroke-width="2"/><text x="118" y="128" font-size="13" fill="currentColor" font-family="sans-serif">2x</text><text x="24" y="80" font-size="13" fill="currentColor" font-family="sans-serif">x</text></svg>`,
            questions: [
              "On note x la largeur. Exprime la longueur en fonction de x.",
              "Écris l'équation traduisant le périmètre.",
              "Résous et donne les dimensions du rectangle."
            ],
            correction: [
              "Longueur = 2x.",
              "Périmètre = 2 x (longueur + largeur) = 2 x (2x + x) = 30.",
              "2 x 3x = 30 -> 6x = 30 -> x = 5. Largeur 5 cm, longueur 10 cm."
            ],
            piege: "Périmètre = 2 x (Longueur + largeur), avec ici Longueur = 2x."
          },
          {
            id: "m_eq_08",
            titre: "Le prix des places de cinéma",
            diff: "difficile",
            enonce: "Au cinéma, 3 places adultes et 2 places enfants coûtent 38 euros. Une place enfant coûte 4 euros. On cherche le prix d'une place adulte.",
            questions: [
              "On note x le prix d'une place adulte. Écris l'équation traduisant la situation.",
              "Résous l'équation.",
              "Donne le prix d'une place adulte."
            ],
            correction: [
              "3x + 2 x 4 = 38, soit 3x + 8 = 38.",
              "3x = 38 - 8 = 30 -> x = 10.",
              "Une place adulte coûte 10 euros."
            ],
            piege: "On traduit l'énonce mot à mot : 3 adultes (3x) + 2 enfants (2 x 4) = total."
          },
          {
            id: "m_eq_09",
            titre: "Équation avec parenthèses",
            diff: "moyen",
            enonce: "Résous l'équation 4(x - 2) = 12.",
            questions: [
              "Développe le membre de gauche.",
              "Résous l'équation.",
              "Vérifie ta solution."
            ],
            correction: [
              "4(x - 2) = 4x - 8, donc 4x - 8 = 12.",
              "4x = 20 -> x = 5.",
              "4 x (5 - 2) = 4 x 3 = 12 : la solution convient."
            ],
            piege: "On développe d'abord la parenthèse (ou on divise les deux côtés par 4)."
          },
          {
            id: "m_eq_10",
            titre: "Problème de billes",
            diff: "difficile",
            enonce: "Pierre a 3 fois plus de billes que Julie. Ensemble, ils possèdent 48 billes. On cherche combien de billes à chacun.",
            questions: [
              "On note x le nombre de billes de Julie. Exprime le nombre de billes de Pierre.",
              "Écris l'équation traduisant le total.",
              "Résous et donne le nombre de billes de chacun."
            ],
            correction: [
              "Pierre a 3x billes.",
              "x + 3x = 48.",
              "4x = 48 -> x = 12. Julie a 12 billes, Pierre en a 36."
            ],
            piege: "On choisit comme inconnue la plus petite quantité, c'est plus simple."
          },
          {
            id: "m_eq_11",
            titre: "Équation produit",
            diff: "moyen",
            enonce: "Résous l'équation (2x - 6)(x + 1) = 0.",
            questions: [
              "Écris les deux équations simples à résoudre.",
              "Résous chacune et donne les solutions."
            ],
            correction: [
              "2x - 6 = 0 ou x + 1 = 0.",
              "2x = 6 -> x = 3 ; ou x = -1. Les solutions sont 3 et -1."
            ],
            piege: "2x - 6 = 0 donne x = 3 (on ajoute 6 puis on divise par 2)."
          },
          {
            id: "m_eq_12",
            titre: "Équation avec une fraction",
            diff: "moyen",
            enonce: "Résous l'équation x/3 + 2 = 5.",
            questions: [
              "Isole le terme x/3.",
              "Trouve la valeur de x."
            ],
            correction: [
              "x/3 = 5 - 2 = 3.",
              "x = 3 x 3 = 9."
            ],
            piege: "Pour supprimer le « divise par 3 », on multiplie les deux côtés par 3."
          },
          {
            id: "m_eq_13",
            titre: "Périmètre et aire",
            diff: "difficile",
            enonce: "Un rectangle a une longueur de (x + 4) cm et une largeur de x cm. Son périmètre vaut 28 cm.",
            questions: [
              "Écris l'équation traduisant le périmètre.",
              "Résous l'équation.",
              "En déduire l'aire du rectangle."
            ],
            correction: [
              "2 x ((x + 4) + x) = 28.",
              "2(2x + 4) = 28 -> 4x + 8 = 28 -> 4x = 20 -> x = 5. Largeur 5 cm, longueur 9 cm.",
              "Aire = Longueur x largeur = 9 x 5 = 45 cm^2."
            ],
            piege: "Une fois x trouve, on n'oublie pas de calculer ce qui est demandé (ici l'aire)."
          },
          {
            id: "m_eq_14",
            titre: "QCM équations",
            diff: "moyen",
            enonce: "QCM : une seule réponse correcte par question.",
            questions: [
              "La solution de 3x - 5 = 7 est : a) x = 4   b) x = 2   c) x = -4",
              "La solution de 5x = -20 est : a) x = 4   b) x = -4   c) x = -100"
            ],
            correction: [
              "3x = 12 -> x = 4. Réponse a).",
              "x = -20 / 5 = -4. Réponse b)."
            ],
            piege: "Attention aux signes : -20 / 5 = -4."
          }
        ]
      },

      /* ================= THEME 6 : FONCTIONS ================= */
      {
        id: "fonctions",
        titre: "Fonctions",
        exos: [
          {
            id: "m_fonc_01",
            titre: "Image et fonction affine",
            diff: "moyen",
            enonce: "Soit la fonction f définie par f(x) = 3x - 1.",
            questions: [
              "Calcule l'image de 2 par f, c'est-à-dire f(2).",
              "Calcule f(0). Que représente ce nombre sur le graphique ?",
              "Quel est le coefficient directeur de la droite représentant f ?",
              "La fonction f est-elle linéaire ou affine ?"
            ],
            correction: [
              "f(2) = 3 x 2 - 1 = 5.",
              "f(0) = -1 ; c'est l'ordonnée à l'origine (la droite coupe l'axe des y en -1).",
              "Le coefficient directeur est 3.",
              "Affine : elle est de la forme ax + b avec b = -1 (différent de 0)."
            ],
            piege: "Linéaire = ax (passe par l'origine) ; affine = ax + b."
          },
          {
            id: "m_fonc_02",
            titre: "Antécédent et sens de variation",
            diff: "difficile",
            enonce: "Soit la fonction g définie par g(x) = -2x + 6.",
            questions: [
              "Calcule g(4).",
              "Détermine l'antécédent de 0 (résous g(x) = 0).",
              "La fonction g est-elle croissante ou décroissante ? Justifie."
            ],
            correction: [
              "g(4) = -2 x 4 + 6 = -8 + 6 = -2.",
              "g(x) = 0 -> -2x + 6 = 0 -> -2x = -6 -> x = 3.",
              "Décroissante : le coefficient directeur (-2) est négatif."
            ],
            piege: "Image : on donne x, on cherche g(x). Antécédent : on donne g(x), on cherche x."
          },
          {
            id: "m_fonc_03",
            titre: "Fonction linéaire et proportionnalité",
            diff: "moyen",
            enonce: "Une fonction linéaire h vérifie h(4) = 10.",
            questions: [
              "Quelle est la forme générale d'une fonction linéaire ?",
              "Détermine le coefficient a de la fonction h.",
              "Donne l'expression de h(x), puis calcule h(6)."
            ],
            correction: [
              "Une fonction linéaire s'écrit h(x) = a x.",
              "h(4) = 4a = 10 -> a = 10 / 4 = 2,5.",
              "h(x) = 2,5x, donc h(6) = 2,5 x 6 = 15."
            ],
            piege: "Une fonction linéaire traduit une proportionnalité ; a est le coefficient."
          },
          {
            id: "m_fonc_04",
            titre: "Lire un graphique",
            diff: "moyen",
            enonce: "On a tracé la droite représentant une fonction affine f (voir graphique).",
            schema: `<svg width="100%" viewBox="0 0 260 205" role="img" xmlns="http://www.w3.org/2000/svg"><title>Droite d'une fonction affine</title><desc>Droite passant par les points (0 ; 1) et (5 ; 6).</desc><g stroke="currentColor" stroke-width="0.5" opacity="0.3"><line x1="76" y1="38" x2="76" y2="170"/><line x1="112" y1="38" x2="112" y2="170"/><line x1="148" y1="38" x2="148" y2="170"/><line x1="184" y1="38" x2="184" y2="170"/><line x1="220" y1="38" x2="220" y2="170"/><line x1="40" y1="148" x2="232" y2="148"/><line x1="40" y1="126" x2="232" y2="126"/><line x1="40" y1="104" x2="232" y2="104"/><line x1="40" y1="82" x2="232" y2="82"/><line x1="40" y1="60" x2="232" y2="60"/></g><line x1="40" y1="170" x2="240" y2="170" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="170" x2="40" y2="32" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="148" x2="220" y2="38" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="148" r="3" fill="currentColor"/><circle cx="148" cy="82" r="3" fill="currentColor"/><text x="30" y="174" font-size="11" fill="currentColor" font-family="sans-serif">0</text><text x="73" y="184" font-size="11" fill="currentColor" font-family="sans-serif">1</text><text x="145" y="184" font-size="11" fill="currentColor" font-family="sans-serif">3</text><text x="217" y="184" font-size="11" fill="currentColor" font-family="sans-serif">5</text><text x="28" y="152" font-size="11" fill="currentColor" font-family="sans-serif">1</text><text x="28" y="86" font-size="11" fill="currentColor" font-family="sans-serif">4</text><text x="244" y="174" font-size="12" fill="currentColor" font-family="sans-serif">x</text><text x="32" y="30" font-size="12" fill="currentColor" font-family="sans-serif">y</text></svg>`,
            questions: [
              "Lis l'ordonnée à l'origine, c'est-à-dire f(0).",
              "Lis l'image de 3, c'est-à-dire f(3).",
              "Quel est l'antécédent de 4 ?",
              "Donne l'expression de f(x)."
            ],
            correction: [
              "f(0) = 1 (la droite coupe l'axe des y en 1).",
              "f(3) = 4.",
              "L'antécédent de 4 est 3 (car f(3) = 4).",
              "La droite a un coefficient directeur de 1 et une ordonnée à l'origine de 1 : f(x) = x + 1."
            ],
            piege: "Image : on part de l'axe des x. Antécédent : on part de l'axe des y."
          },
          {
            id: "m_fonc_05",
            titre: "Trouver une fonction affine",
            diff: "difficile",
            enonce: "Une fonction affine f vérifie f(2) = 7 et f(5) = 16.",
            questions: [
              "Calcule le coefficient directeur a = (f(5) - f(2)) / (5 - 2).",
              "Détermine l'ordonnée à l'origine b, sachant que f(x) = ax + b et f(2) = 7.",
              "Donne l'expression de f(x)."
            ],
            correction: [
              "a = (16 - 7) / (5 - 2) = 9 / 3 = 3.",
              "f(2) = 3 x 2 + b = 7 -> 6 + b = 7 -> b = 1.",
              "f(x) = 3x + 1."
            ],
            piege: "Coefficient directeur = (variation des images) / (variation des x)."
          },
          {
            id: "m_fonc_06",
            titre: "Le forfait téléphone",
            diff: "moyen",
            enonce: "Un forfait fait payer 2 euros par gigaoctet (Go) consommé. On note x le nombre de Go consommés.",
            questions: [
              "Exprime le prix p(x) en fonction de x.",
              "Cette fonction est-elle linéaire ? Justifie.",
              "Combien coûtent 8 Go ? Avec 30 euros, combien de Go peut-on consommer ?"
            ],
            correction: [
              "p(x) = 2x.",
              "Oui, elle est linéaire : de la forme ax (proportionnalité, passe par l'origine).",
              "8 Go : 2 x 8 = 16 euros. Avec 30 euros : 30 / 2 = 15 Go."
            ],
            piege: "Une situation de proportionnalité se modélise par une fonction linéaire (p(x) = ax)."
          },
          {
            id: "m_fonc_07",
            titre: "Lire une fonction linéaire",
            diff: "moyen",
            enonce: "La droite ci-dessous représente une fonction linéaire g (voir graphique).",
            schema: `<svg width="100%" viewBox="0 0 260 205" role="img" xmlns="http://www.w3.org/2000/svg"><title>Droite d'une fonction linéaire</title><desc>Droite passant par l'origine et par le point (2 ; 4).</desc><g stroke="currentColor" stroke-width="0.5" opacity="0.3"><line x1="76" y1="44" x2="76" y2="170"/><line x1="112" y1="44" x2="112" y2="170"/><line x1="148" y1="44" x2="148" y2="170"/><line x1="184" y1="44" x2="184" y2="170"/><line x1="220" y1="44" x2="220" y2="170"/><line x1="40" y1="152" x2="232" y2="152"/><line x1="40" y1="134" x2="232" y2="134"/><line x1="40" y1="116" x2="232" y2="116"/><line x1="40" y1="98" x2="232" y2="98"/><line x1="40" y1="80" x2="232" y2="80"/><line x1="40" y1="62" x2="232" y2="62"/></g><line x1="40" y1="170" x2="240" y2="170" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="170" x2="40" y2="38" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="170" x2="148" y2="62" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="170" r="3" fill="currentColor"/><circle cx="112" cy="98" r="3" fill="currentColor"/><text x="30" y="182" font-size="11" fill="currentColor" font-family="sans-serif">0</text><text x="109" y="184" font-size="11" fill="currentColor" font-family="sans-serif">2</text><text x="28" y="102" font-size="11" fill="currentColor" font-family="sans-serif">4</text><text x="244" y="174" font-size="12" fill="currentColor" font-family="sans-serif">x</text><text x="32" y="36" font-size="12" fill="currentColor" font-family="sans-serif">y</text></svg>`,
            questions: [
              "La droite passe-t-elle par l'origine ? Que peut-on en déduire sur la fonction g ?",
              "Lis l'image de 2, c'est-à-dire g(2).",
              "Détermine le coefficient a, puis l'expression de g(x)."
            ],
            correction: [
              "Oui, elle passe par l'origine : g est une fonction linéaire (g(x) = a x).",
              "g(2) = 4.",
              "a = g(2) / 2 = 4 / 2 = 2, donc g(x) = 2x."
            ],
            piege: "Une droite qui passe par l'origine représente une fonction linéaire (proportionnalité)."
          },
          {
            id: "m_fonc_08",
            titre: "Étude d'une fonction affine",
            diff: "difficile",
            enonce: "Soit la fonction f définie par f(x) = -3x + 12.",
            questions: [
              "Calcule f(0) et f(4).",
              "Résous l'équation f(x) = 0.",
              "La fonction est-elle croissante ou décroissante ? Justifie."
            ],
            correction: [
              "f(0) = 12 ; f(4) = -3 x 4 + 12 = -12 + 12 = 0.",
              "-3x + 12 = 0 -> -3x = -12 -> x = 4.",
              "Décroissante : le coefficient directeur (-3) est négatif."
            ],
            piege: "Le signe du coefficient directeur donne le sens de variation (négatif -> décroissante)."
          },
          {
            id: "m_fonc_09",
            titre: "Le prix d'une course en taxi",
            diff: "moyen",
            enonce: "Un taxi facture 5 euros de prise en charge, puis 2 euros par kilomètre. On note x le nombre de kilomètres parcourus.",
            questions: [
              "Exprime le prix p(x) en fonction de x.",
              "Cette fonction est-elle linéaire ou affine ?",
              "Combien coûte une course de 8 km ? Avec 25 euros, combien de km peut-on parcourir ?"
            ],
            correction: [
              "p(x) = 2x + 5.",
              "Affine : de la forme ax + b avec b = 5 (différent de 0).",
              "8 km : 2 x 8 + 5 = 21 euros. Avec 25 euros : 2x + 5 = 25 -> 2x = 20 -> x = 10 km."
            ],
            piege: "Un montant fixe + un prix par unité donne une fonction affine (ax + b)."
          },
          {
            id: "m_fonc_10",
            titre: "Image, antécédent, équation",
            diff: "difficile",
            enonce: "On considère la fonction f définie par f(x) = 2x - 3.",
            questions: [
              "Calcule l'image de -1.",
              "Détermine l'antécédent de 7.",
              "Résous l'équation f(x) = 0."
            ],
            correction: [
              "f(-1) = 2 x (-1) - 3 = -5.",
              "f(x) = 7 -> 2x - 3 = 7 -> 2x = 10 -> x = 5.",
              "2x - 3 = 0 -> 2x = 3 -> x = 1,5."
            ],
            piege: "Chercher un antécédent revient à résoudre une équation."
          },
          {
            id: "m_fonc_11",
            titre: "QCM fonctions",
            diff: "moyen",
            enonce: "QCM. Soit la fonction g définie par g(x) = -2x + 5.",
            questions: [
              "g(3) vaut : a) 11   b) -1   c) 1",
              "La fonction g est : a) croissante   b) décroissante   c) constante"
            ],
            correction: [
              "g(3) = -2 x 3 + 5 = -6 + 5 = -1. Réponse b).",
              "Le coefficient directeur -2 est négatif : g est décroissante. Réponse b)."
            ],
            piege: "Le signe du coefficient directeur donne le sens de variation."
          },
          {
            id: "m_fonc_12",
            titre: "Déterminer une fonction affine",
            diff: "difficile",
            enonce: "Une fonction affine f vérifie f(0) = 4 et f(3) = 10.",
            questions: [
              "Détermine l'ordonnée à l'origine b.",
              "Détermine le coefficient directeur a.",
              "Donne l'expression de f(x)."
            ],
            correction: [
              "f(0) = b, donc b = 4.",
              "a = (f(3) - f(0)) / (3 - 0) = (10 - 4) / 3 = 6 / 3 = 2.",
              "f(x) = 2x + 4."
            ],
            piege: "f(0) donne directement l'ordonnée à l'origine b."
          },
          {
            id: "m_fonc_13",
            titre: "Comparer deux forfaits",
            diff: "moyen",
            enonce: "Forfait A : 10 euros par mois en appels illimités. Forfait B : 0,50 euro par appel. On note x le nombre d'appels dans le mois.",
            questions: [
              "Exprime le prix du forfait A et du forfait B en fonction de x.",
              "À partir de combien d'appels le forfait A devient-il plus avantageux ?"
            ],
            correction: [
              "A(x) = 10 (constant) ; B(x) = 0,5x.",
              "À devient avantageux quand 0,5x > 10, soit x > 20 : à partir de 21 appels (à 20 appels, les deux coûtent 10 euros)."
            ],
            piege: "On compare les deux expressions à l'aide d'une inéquation."
          },
          {
            id: "m_fonc_14",
            titre: "Vrai ou faux : fonction linéaire",
            diff: "moyen",
            enonce: "On considère la fonction f définie par f(x) = 5x. Affirmation : f est linéaire et f(0) = 0.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie."
            ],
            correction: [
              "f(x) = 5x est de la forme ax : c'est une fonction linéaire. Et f(0) = 5 x 0 = 0. L'affirmation est VRAIE (une fonction linéaire passe toujours par l'origine)."
            ],
            piege: "Une fonction linéaire vérifie toujours f(0) = 0."
          }
        ]
      },

      /* ============ THEME 7 : PROPORTIONNALITE ET POURCENTAGES ============ */
      {
        id: "proportionnalite",
        titre: "Proportionnalité et pourcentages",
        exos: [
          {
            id: "m_prop_01",
            titre: "Une augmentation de prix",
            diff: "facile",
            enonce: "Un article coûte 40 euros. Il subit une augmentation de 15 %.",
            questions: [
              "Calcule le montant de l'augmentation en euros.",
              "Quel est le nouveau prix ?",
              "Par quel coefficient multiplicateur passe-t-on directement au nouveau prix ?"
            ],
            correction: [
              "40 x 15 / 100 = 6 euros.",
              "40 + 6 = 46 euros.",
              "x 1,15 (augmenter de 15 % revient à multiplier par 1 + 0,15)."
            ],
            piege: "Augmenter de 15 % revient à multiplier par 1,15."
          },
          {
            id: "m_prop_02",
            titre: "Un prix solde",
            diff: "moyen",
            enonce: "Un jean coûte 60 euros. Il est soldé avec une réduction de 30 %.",
            questions: [
              "Calcule le montant de la réduction en euros.",
              "Calcule le prix solde.",
              "Quel coefficient multiplicateur correspond à une baisse de 30 % ?"
            ],
            correction: [
              "60 x 30 / 100 = 18 euros.",
              "60 - 18 = 42 euros.",
              "x 0,70 (baisser de 30 % revient à multiplier par 1 - 0,30)."
            ],
            piege: "Baisser de 30 % revient à multiplier par 0,70."
          },
          {
            id: "m_prop_03",
            titre: "Consommation de carburant",
            diff: "difficile",
            enonce: "Une voiture consomme 6 L de carburant pour 100 km. On suppose la consommation proportionnelle à la distance.",
            questions: [
              "Combien consomme-t-elle pour 250 km ?",
              "Avec 30 L de carburant, quelle distance peut-elle parcourir ?",
              "Quel est le coefficient de proportionnalité (en L par km) ?"
            ],
            correction: [
              "6 x 250 / 100 = 15 L.",
              "30 / 6 x 100 = 500 km.",
              "6 / 100 = 0,06 L par km."
            ],
            piege: "Tableau de proportionnalité : on multiplie (ou divise) par le même coefficient."
          },
          {
            id: "m_prop_04",
            titre: "Le prix des pommes",
            diff: "moyen",
            enonce: "Le tableau ci-dessous donne le prix à payer selon la masse de pommes achetées.",
            table: [
              ["Masse (kg)", "2", "3", "5"],
              ["Prix (euros)", "5", "7,5", "?"]
            ],
            questions: [
              "Vérifie qu'il s'agit d'une situation de proportionnalité (calcule le prix au kg).",
              "Calcule le prix pour 5 kg.",
              "Quelle masse de pommes peut-on acheter avec 20 euros ?"
            ],
            correction: [
              "5 / 2 = 2,5 et 7,5 / 3 = 2,5 : même coefficient -> proportionnalité (2,5 euros par kg).",
              "5 x 2,5 = 12,5 euros.",
              "20 / 2,5 = 8 kg."
            ],
            piege: "Proportionnalité : le rapport prix / masse est constant (c'est le prix au kg)."
          },
          {
            id: "m_prop_05",
            titre: "Hausse puis baisse",
            diff: "difficile",
            enonce: "Un article coûte 50 euros. Son prix augmente d'abord de 20 %, puis le nouveau prix baisse de 20 %.",
            questions: [
              "Calcule le prix après l'augmentation de 20 %.",
              "Calcule le prix après la baisse de 20 %.",
              "Le prix final est-il égal au prix de départ ? Explique."
            ],
            correction: [
              "50 x 1,2 = 60 euros.",
              "60 x 0,8 = 48 euros.",
              "Non : 48 euros, ce n'est pas 50. Une hausse puis une baisse de 20 % ne se compensent pas (les pourcentages portent sur des valeurs différentes)."
            ],
            piege: "+20 % puis -20 % ne ramène PAS au départ (x 1,2 x 0,8 = 0,96, soit -4 %)."
          },
          {
            id: "m_prop_06",
            titre: "Le débit d'un robinet",
            diff: "moyen",
            enonce: "Un robinet remplit un récipient à débit constant : 12 litres en 4 minutes.",
            questions: [
              "Quel est le débit du robinet, en litres par minute ?",
              "Quelle quantité d'eau coule en 10 minutes ?",
              "Combien de temps faut-il pour remplir une cuve de 60 litres ?"
            ],
            correction: [
              "12 / 4 = 3 litres par minute.",
              "3 x 10 = 30 litres.",
              "60 / 3 = 20 minutes."
            ],
            piege: "À débit constant, le volume est proportionnel au temps."
          },
          {
            id: "m_prop_07",
            titre: "L'échelle d'une carte",
            diff: "difficile",
            enonce: "Sur une carte à l'échelle 1/200000, deux villes sont séparées de 6 cm.",
            questions: [
              "Que signifie l'échelle 1/200000 ?",
              "Calcule la distance réelle entre les deux villes, en cm.",
              "Convertis cette distance en km (on rappelle : 1 km = 100000 cm)."
            ],
            correction: [
              "1 cm sur la carte représente 200000 cm dans la réalité.",
              "6 x 200000 = 1 200 000 cm.",
              "1 200 000 / 100000 = 12 km."
            ],
            piege: "Échelle = distance sur la carte / distance réelle ; et 1 km = 100 000 cm."
          },
          {
            id: "m_prop_08",
            titre: "Retrouver le prix initial",
            diff: "difficile",
            enonce: "Après une réduction de 25 %, un article coûte 45 euros. On cherche son prix initial.",
            questions: [
              "Quel coefficient multiplicateur correspond à une baisse de 25 % ?",
              "Sachant que prix solde = prix initial x 0,75, retrouve le prix initial."
            ],
            correction: [
              "Une baisse de 25 % correspond à x 0,75 (1 - 0,25).",
              "prix initial = 45 / 0,75 = 60 euros."
            ],
            piege: "Pour retrouver le prix de départ, on DIVISE par le coefficient multiplicateur."
          },
          {
            id: "m_prop_09",
            titre: "Adapter une recette",
            diff: "moyen",
            enonce: "Une recette prévue pour 4 personnes demande 200 g de farine.",
            questions: [
              "La quantité de farine est-elle proportionnelle au nombre de personnes ?",
              "Quelle quantité de farine faut-il pour 6 personnes ?",
              "Et pour 10 personnes ?"
            ],
            correction: [
              "Oui, on la suppose proportionnelle au nombre de personnes.",
              "Pour 1 personne : 200 / 4 = 50 g. Pour 6 personnes : 50 x 6 = 300 g.",
              "Pour 10 personnes : 50 x 10 = 500 g."
            ],
            piege: "On calcule la quantité pour 1 personne (le coefficient), puis on multiplie."
          },
          {
            id: "m_prop_10",
            titre: "Vitesse moyenne",
            diff: "moyen",
            enonce: "Une voiture parcourt 150 km en 2 heures, à vitesse constante.",
            questions: [
              "Calcule sa vitesse moyenne.",
              "Quelle distance parcourt-elle en 3 h 30 ?",
              "Combien de temps lui faut-il pour parcourir 300 km ?"
            ],
            correction: [
              "v = distance / temps = 150 / 2 = 75 km/h.",
              "3 h 30 = 3,5 h ; distance = 75 x 3,5 = 262,5 km.",
              "temps = 300 / 75 = 4 h."
            ],
            piege: "vitesse = distance / temps ; distance = vitesse x temps ; temps = distance / vitesse."
          },
          {
            id: "m_prop_11",
            titre: "QCM pourcentage",
            diff: "moyen",
            enonce: "QCM. Un prix de 80 euros augmente de 5 %.",
            questions: [
              "Le nouveau prix est : a) 85 euros   b) 84 euros   c) 80,05 euros",
              "Le coefficient multiplicateur correspondant est : a) 1,5   b) 1,05   c) 0,05"
            ],
            correction: [
              "80 x 1,05 = 84 euros. Réponse b).",
              "Augmenter de 5 % revient à multiplier par 1,05. Réponse b)."
            ],
            piege: "Augmenter de 5 % donne x 1,05 (et surtout pas x 1,5)."
          },
          {
            id: "m_prop_12",
            titre: "Le prix des stylos",
            diff: "moyen",
            enonce: "Dans une situation de proportionnalité, 7 stylos identiques coûtent 8,40 euros.",
            questions: [
              "Combien coûte 1 stylo ?",
              "Combien coûtent 12 stylos ?",
              "Combien de stylos peut-on acheter avec 18 euros ?"
            ],
            correction: [
              "8,40 / 7 = 1,20 euro.",
              "12 x 1,20 = 14,40 euros.",
              "18 / 1,20 = 15 stylos."
            ],
            piege: "On passe par le prix d'un seul stylo (le coefficient de proportionnalité)."
          },
          {
            id: "m_prop_13",
            titre: "Vrai ou faux : hausse et baisse",
            diff: "difficile",
            enonce: "Un article augmente de 10 %, puis son nouveau prix baisse de 10 %. Affirmation : on revient au prix de départ.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie avec un prix de départ de 100 euros."
            ],
            correction: [
              "100 x 1,1 = 110 euros, puis 110 x 0,9 = 99 euros. 99 n'est pas 100 : l'affirmation est FAUSSE (au total x 1,1 x 0,9 = 0,99, soit une baisse de 1 %)."
            ],
            piege: "+10 % puis -10 % ne se compensent pas : on perd 1 % (x 0,99)."
          },
          {
            id: "m_prop_14",
            titre: "L'échelle d'une maquette",
            diff: "moyen",
            enonce: "Une maquette de voiture est à l'échelle 1/43. La maquette mesure 10 cm de long.",
            questions: [
              "Que signifie l'échelle 1/43 ?",
              "Calcule la longueur réelle de la voiture, en cm puis en m."
            ],
            correction: [
              "1 cm sur la maquette représente 43 cm en réalité.",
              "10 x 43 = 430 cm = 4,30 m."
            ],
            piege: "Longueur réelle = longueur de la maquette x 43 (l'objet réel est plus grand)."
          }
        ]
      },

      /* ================= THEME 8 : STATISTIQUES ================= */
      {
        id: "statistiques",
        titre: "Statistiques",
        exos: [
          {
            id: "m_stat_01",
            titre: "Moyenne et mode",
            diff: "moyen",
            enonce: "On a relevé les notes d'un groupe d'élèves dans le tableau ci-dessous.",
            table: [
              ["Note", "8", "10", "12", "14"],
              ["Effectif", "2", "5", "2", "1"]
            ],
            questions: [
              "Combien d'élèves y a-t-il dans le groupe ?",
              "Calcule la note moyenne du groupe.",
              "Quelle est la note la plus fréquente (le mode) ?"
            ],
            correction: [
              "2 + 5 + 2 + 1 = 10 élèves.",
              "Moyenne = (8x2 + 10x5 + 12x2 + 14x1) / 10 = (16 + 50 + 24 + 14) / 10 = 104 / 10 = 10,4.",
              "La note 10, qui a le plus grand effectif (5)."
            ],
            piege: "Moyenne pondérée = somme(note x effectif) / effectif total."
          },
          {
            id: "m_stat_02",
            titre: "Médiane et étendue",
            diff: "moyen",
            enonce: "On a rangé 7 tailles d'élèves (en cm) dans l'ordre croissant : 150, 152, 155, 158, 160, 162, 170.",
            questions: [
              "Combien y a-t-il de valeurs dans cette série ?",
              "Détermine la médiane de la série.",
              "Que signifie concretement cette médiane ?",
              "Calcule l'étendue de la série."
            ],
            correction: [
              "7 valeurs.",
              "La médiane est la 4e valeur (le milieu) : 158 cm.",
              "La moitié des élèves mesurent moins de 158 cm, l'autre moitié plus.",
              "Étendue = 170 - 150 = 20 cm."
            ],
            piege: "Pour un nombre IMPAIR de valeurs rangées, la médiane est la valeur du milieu."
          },
          {
            id: "m_stat_03",
            titre: "Étude complète d'une série",
            diff: "difficile",
            enonce: "Voici les temps (en minutes) mis par 8 élèves pour un exercice : 10, 12, 12, 15, 18, 20, 20, 13.",
            questions: [
              "Calcule le temps moyen.",
              "Range les valeurs dans l'ordre croissant, puis détermine la médiane.",
              "Calcule l'étendue de la série."
            ],
            correction: [
              "Somme = 10+12+12+15+18+20+20+13 = 120 ; moyenne = 120 / 8 = 15 min.",
              "Ordre : 10, 12, 12, 13, 15, 18, 20, 20. Médiane = (13 + 15) / 2 = 14 min.",
              "Étendue = 20 - 10 = 10 min."
            ],
            piege: "Pour un nombre PAIR de valeurs, la médiane est la moyenne des deux valeurs centrales."
          },
          {
            id: "m_stat_04",
            titre: "Lire un diagramme en bâtons",
            diff: "moyen",
            enonce: "Le diagramme en bâtons ci-dessous donne le nombre d'élèves selon leur moyen de transport pour venir au collège.",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Diagramme en bâtons des moyens de transport</title><desc>Bus 8, Vélo 5, Voiture 4, A pied 3 élèves.</desc><line x1="40" y1="165" x2="245" y2="165" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="30" x2="40" y2="165" stroke="currentColor" stroke-width="1.5"/><g stroke="currentColor" stroke-width="0.5" opacity="0.4"><line x1="40" y1="133" x2="245" y2="133"/><line x1="40" y1="101" x2="245" y2="101"/><line x1="40" y1="69" x2="245" y2="69"/><line x1="40" y1="37" x2="245" y2="37"/></g><text x="30" y="169" font-size="10" fill="currentColor" font-family="sans-serif">0</text><text x="28" y="137" font-size="10" fill="currentColor" font-family="sans-serif">2</text><text x="28" y="105" font-size="10" fill="currentColor" font-family="sans-serif">4</text><text x="28" y="73" font-size="10" fill="currentColor" font-family="sans-serif">6</text><text x="28" y="41" font-size="10" fill="currentColor" font-family="sans-serif">8</text><rect x="55" y="37" width="30" height="128" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><rect x="103" y="85" width="30" height="80" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><rect x="151" y="101" width="30" height="64" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><rect x="199" y="117" width="30" height="48" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><text x="59" y="182" font-size="10" fill="currentColor" font-family="sans-serif">Bus</text><text x="106" y="182" font-size="10" fill="currentColor" font-family="sans-serif">Vélo</text><text x="151" y="182" font-size="10" fill="currentColor" font-family="sans-serif">Voit.</text><text x="201" y="182" font-size="10" fill="currentColor" font-family="sans-serif">Pied</text></svg>`,
            questions: [
              "Combien d'élèves ont été interrogés au total ?",
              "Quel est le moyen de transport le plus utilisé ?",
              "Quelle fraction des élèves vient à pied ?"
            ],
            correction: [
              "8 + 5 + 4 + 3 = 20 élèves.",
              "Le bus (8 élèves, le bâton le plus haut).",
              "3 élèves sur 20, soit la fraction 3/20."
            ],
            piege: "On lit la hauteur de chaque bâton sur l'axe vertical (les effectifs)."
          },
          {
            id: "m_stat_05",
            titre: "Moyenne et pourcentage",
            diff: "difficile",
            enonce: "Dans une classe de 25 élèves, 10 ont eu 12, 8 ont eu 14 et 7 ont eu 16 à un contrôle.",
            questions: [
              "Calcule la moyenne de la classe (arrondie au centième).",
              "Quel pourcentage des élèves a obtenu 16 ?"
            ],
            correction: [
              "Moyenne = (10x12 + 8x14 + 7x16) / 25 = (120 + 112 + 112) / 25 = 344 / 25 = 13,76.",
              "7 / 25 = 0,28 = 28 %."
            ],
            piege: "Moyenne pondérée = somme(note x effectif) / total ; pourcentage = effectif / total x 100."
          },
          {
            id: "m_stat_06",
            titre: "Fréquence d'un sondage",
            diff: "moyen",
            enonce: "Sur 200 personnes interrogées, 50 déclarent préférer le thé au café.",
            questions: [
              "Quelle est la fréquence des personnes préférant le thé (sous forme de fraction) ?",
              "Exprime cette fréquence en pourcentage.",
              "Sur 1000 personnes, combien préfèrent le thé (en supposant la même proportion) ?"
            ],
            correction: [
              "50 / 200 = 1/4.",
              "1/4 = 25 %.",
              "25 % de 1000 = 250 personnes."
            ],
            piege: "Fréquence = effectif / effectif total (un nombre entre 0 et 1, ou un pourcentage)."
          },
          {
            id: "m_stat_07",
            titre: "Lire un diagramme circulaire",
            diff: "moyen",
            enonce: "Le diagramme circulaire ci-dessous donne le sport préféré de 180 élèves. Le secteur du foot a un angle de 120 degrés (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Diagramme circulaire des sports préférés</title><desc>Secteur Foot de 120 degrés sur un total de 360 degrés.</desc><circle cx="115" cy="100" r="70" fill="none" stroke="currentColor" stroke-width="2"/><path d="M115,100 L185,100 A70,70 0 0,0 80,160.6 Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/><text x="150" y="118" font-size="12" fill="currentColor" font-family="sans-serif">Foot</text><text x="143" y="134" font-size="11" fill="currentColor" font-family="sans-serif">120</text><text x="70" y="70" font-size="11" fill="currentColor" font-family="sans-serif">Autres</text></svg>`,
            questions: [
              "Quelle fraction du disque le secteur du foot représente-t-il ?",
              "Combien d'élèves préfèrent le foot ?",
              "Quel angle correspondrait à 45 élèves ?"
            ],
            correction: [
              "120 / 360 = 1/3 du disque.",
              "1/3 de 180 = 60 élèves préfèrent le foot.",
              "45 élèves sur 180 = 1/4 du total -> 1/4 de 360 = 90 degrés."
            ],
            piege: "Dans un diagramme circulaire : angle / 360 = effectif / effectif total."
          },
          {
            id: "m_stat_08",
            titre: "Moyenne avec coefficients",
            diff: "difficile",
            enonce: "Un élève a trois notes affectées de coefficients : 12 (coefficient 1), 8 (coefficient 2) et 15 (coefficient 3).",
            questions: [
              "Calcule la somme des coefficients.",
              "Calcule la moyenne pondérée (arrondie au dixième)."
            ],
            correction: [
              "1 + 2 + 3 = 6.",
              "Moyenne = (12x1 + 8x2 + 15x3) / 6 = (12 + 16 + 45) / 6 = 73 / 6 = 12,2 environ."
            ],
            piege: "Moyenne avec coefficients = somme(note x coef) / somme des coefficients."
          },
          {
            id: "m_stat_09",
            titre: "Comparer deux séries",
            diff: "moyen",
            enonce: "Voici deux séries de notes. Série A : 8, 10, 12. Série B : 4, 10, 16.",
            questions: [
              "Vérifie que les deux séries ont la même moyenne.",
              "Calcule l'étendue de chaque série.",
              "Quelle série est la plus régulière (notes les plus groupées) ?"
            ],
            correction: [
              "Série A : (8 + 10 + 12) / 3 = 30 / 3 = 10. Série B : (4 + 10 + 16) / 3 = 30 / 3 = 10.",
              "Étendue A = 12 - 8 = 4 ; étendue B = 16 - 4 = 12.",
              "La série A : son étendue est plus petite, donc ses notes sont plus groupées."
            ],
            piege: "Deux séries peuvent avoir la même moyenne mais des étendues (dispersions) très différentes."
          },
          {
            id: "m_stat_10",
            titre: "Tableur",
            diff: "difficile",
            enonce: "On a saisi des notes et leurs effectifs dans un tableur (voir tableau). La ligne 2 contient les notes, la ligne 3 les effectifs.",
            table: [
              ["", "A", "B", "C", "D"],
              ["2", "Note", "8", "12", "16"],
              ["3", "Effectif", "5", "8", "3"]
            ],
            questions: [
              "Combien d'élèves ont été notés au total ?",
              "Quelle formule, saisie dans une cellule, calcule l'effectif total à partir de B3, C3 et D3 ?",
              "Calcule la note moyenne de ces élèves."
            ],
            correction: [
              "5 + 8 + 3 = 16 élèves.",
              "=SOMME(B3:D3).",
              "Moyenne = (8x5 + 12x8 + 16x3) / 16 = (40 + 96 + 48) / 16 = 184 / 16 = 11,5."
            ],
            piege: "Dans un tableur, une formule commence par « = » ; SOMME(B3:D3) additionne les cellules de B3 à D3."
          },
          {
            id: "m_stat_11",
            titre: "Médiane et étendue",
            diff: "moyen",
            enonce: "Les notes de 9 élèves, rangées dans l'ordre croissant, sont : 6, 8, 8, 10, 11, 12, 14, 15, 18.",
            questions: [
              "Combien y a-t-il de valeurs ?",
              "Détermine la médiane.",
              "Calcule l'étendue de la série."
            ],
            correction: [
              "9 valeurs.",
              "La médiane est la 5e valeur (le milieu) : 11.",
              "Étendue = 18 - 6 = 12."
            ],
            piege: "9 valeurs (nombre impair) : la médiane est la 5e, soit la valeur du milieu."
          },
          {
            id: "m_stat_12",
            titre: "QCM statistiques",
            diff: "moyen",
            enonce: "QCM. On considère la série de valeurs : 4, 6, 6, 8, 10.",
            questions: [
              "La moyenne de la série vaut : a) 6,8   b) 6   c) 34",
              "Le mode de la série est : a) 6   b) 8   c) 10"
            ],
            correction: [
              "Moyenne = (4 + 6 + 6 + 8 + 10) / 5 = 34 / 5 = 6,8. Réponse a).",
              "Le mode est 6 (il apparaît deux fois). Réponse a)."
            ],
            piege: "Moyenne = somme / effectif ; mode = la valeur la plus fréquente."
          },
          {
            id: "m_stat_13",
            titre: "Pourcentages d'un effectif",
            diff: "difficile",
            enonce: "Dans un collège de 500 élèves, 60 % sont demi-pensionnaires.",
            questions: [
              "Combien d'élèves sont demi-pensionnaires ?",
              "Combien ne le sont pas ?",
              "Parmi les demi-pensionnaires, 25 % font de l'allemand. Combien d'élèves cela représente-t-il ?"
            ],
            correction: [
              "60 % de 500 = 0,60 x 500 = 300 élèves.",
              "500 - 300 = 200 élèves.",
              "25 % de 300 = 0,25 x 300 = 75 élèves."
            ],
            piege: "Un pourcentage d'un pourcentage : on applique les deux l'un après l'autre."
          },
          {
            id: "m_stat_14",
            titre: "Fréquence et probabilité",
            diff: "moyen",
            enonce: "On lance un dé 50 fois. On a obtenu le 1 huit fois.",
            questions: [
              "Quelle est la fréquence d'apparition du 1 ?",
              "Exprime-la en pourcentage.",
              "Est-elle proche de la probabilité théorique 1/6 ?"
            ],
            correction: [
              "8 / 50 = 0,16.",
              "0,16 = 16 %.",
              "1/6 = 0,167 environ (17 %) : 16 % en est très proche, le dé semble équilibré."
            ],
            piege: "La fréquence observée se rapproche de la probabilité théorique quand il y a beaucoup de lancers."
          }
        ]
      },

      /* ================= THEME 9 : PROBABILITES ================= */
      {
        id: "probabilites",
        titre: "Probabilités",
        exos: [
          {
            id: "m_prob_01",
            titre: "Lancer d'un dé",
            diff: "facile",
            enonce: "On lance un dé équilibré à 6 faces, numérotées de 1 à 6.",
            questions: [
              "Combien d'issues possibles ce lancer a-t-il ?",
              "Quelle est la probabilité d'obtenir un 4 ?",
              "Quelle est la probabilité d'obtenir un nombre pair ?"
            ],
            correction: [
              "6 issues possibles (les faces 1 à 6).",
              "1 cas favorable sur 6 : P = 1/6.",
              "Les faces paires sont 2, 4, 6 -> 3 cas sur 6 : P = 3/6 = 1/2."
            ],
            piege: "Probabilité = nombre de cas favorables / nombre de cas possibles."
          },
          {
            id: "m_prob_02",
            titre: "Tirage dans une urne",
            diff: "moyen",
            enonce: "Une urne contient 5 boules rouges, 3 boules bleues et 2 boules vertes, indiscernables au toucher. On tire une boule au hasard.",
            questions: [
              "Combien de boules y a-t-il au total ?",
              "Quelle est la probabilité de tirer une boule rouge ?",
              "Quelle est la probabilité de tirer une boule qui n'est PAS verte ?"
            ],
            correction: [
              "5 + 3 + 2 = 10 boules.",
              "P(rouge) = 5/10 = 1/2.",
              "Non verte = rouge ou bleue = 8/10 = 4/5 (ou 1 - 2/10)."
            ],
            piege: "P(événement contraire) = 1 - P(événement)."
          },
          {
            id: "m_prob_03",
            titre: "La roue numérotée",
            diff: "difficile",
            enonce: "Une roue est partagée en 8 secteurs identiques, numérotés de 1 à 8. On la fait tourner.",
            questions: [
              "Quelle est la probabilité d'obtenir un multiple de 3 ?",
              "Quelle est la probabilité d'obtenir un nombre strictement supérieur à 5 ?",
              "Quelle est la probabilité d'obtenir le nombre 9 ?"
            ],
            correction: [
              "Multiples de 3 entre 1 et 8 : 3 et 6 -> 2 cas sur 8 : P = 2/8 = 1/4.",
              "Nombres supérieurs à 5 : 6, 7, 8 -> 3 cas sur 8 : P = 3/8.",
              "Le 9 n'existe pas sur la roue : événement impossible, P = 0."
            ],
            piege: "Un événement impossible a une probabilité de 0 ; un événement certain, de 1."
          },
          {
            id: "m_prob_04",
            titre: "Tirer une carte",
            diff: "moyen",
            enonce: "On tire une carte au hasard dans un jeu de 32 cartes (4 couleurs : cœur, carreau, trèfle, pique ; 8 cartes par couleur, dont 1 roi).",
            questions: [
              "Quelle est la probabilité de tirer un cœur ?",
              "Quelle est la probabilité de tirer un roi (il y a 4 rois) ?",
              "Quelle est la probabilité de tirer une carte rouge (cœur ou carreau) ?"
            ],
            correction: [
              "8 cœurs sur 32 : P = 8/32 = 1/4.",
              "4 rois sur 32 : P = 4/32 = 1/8.",
              "16 cartes rouges sur 32 : P = 16/32 = 1/2."
            ],
            piege: "Probabilité = nombre de cas favorables / 32 (le nombre total de cartes)."
          },
          {
            id: "m_prob_05",
            titre: "Lancer une pièce deux fois",
            diff: "difficile",
            enonce: "On lance une pièce de monnaie deux fois de suite. On note P pour pile et F pour face.",
            questions: [
              "Liste toutes les issues possibles.",
              "Combien y a-t-il d'issues au total ?",
              "Quelle est la probabilité d'obtenir deux fois pile (PP) ?",
              "Quelle est la probabilité d'obtenir exactement une fois pile ?"
            ],
            correction: [
              "Les issues sont : PP, PF, FP, FF.",
              "4 issues au total.",
              "1 cas favorable (PP) sur 4 : P = 1/4.",
              "Exactement un pile : PF et FP -> 2 cas sur 4 = 1/2."
            ],
            piege: "On liste toutes les issues (un arbre aide) : PF et FP sont deux issues différentes."
          },
          {
            id: "m_prob_06",
            titre: "Le dé est-il truqué ?",
            diff: "moyen",
            enonce: "On lance un dé 200 fois. Le 6 est sorti 50 fois.",
            questions: [
              "Quelle est la fréquence d'apparition du 6 ?",
              "Exprime-la en pourcentage.",
              "Pour un dé équilibré, quelle serait la probabilité théorique du 6 ? Le dé semble-t-il truqué ?"
            ],
            correction: [
              "50 / 200 = 1/4 = 0,25.",
              "0,25 = 25 %.",
              "Pour un dé équilibré : 1/6 = 0,167 environ (17 %). Or 25 % est nettement plus élevé : le dé semble truqué (le 6 sort trop souvent)."
            ],
            piege: "La fréquence observée est proche de la probabilité théorique seulement si le dé est équilibré."
          },
          {
            id: "m_prob_07",
            titre: "Tirer un jeton numéroté",
            diff: "moyen",
            enonce: "Un sac contient 12 jetons numérotés de 1 à 12. On tire un jeton au hasard.",
            questions: [
              "Quelle est la probabilité de tirer un nombre pair ?",
              "Quelle est la probabilité de tirer un multiple de 4 ?",
              "Quelle est la probabilité de tirer un nombre strictement supérieur à 10 ?"
            ],
            correction: [
              "Nombres pairs : 2, 4, 6, 8, 10, 12 -> 6 cas sur 12 = 1/2.",
              "Multiples de 4 : 4, 8, 12 -> 3 cas sur 12 = 1/4.",
              "Supérieurs à 10 : 11 et 12 -> 2 cas sur 12 = 1/6."
            ],
            piege: "On compte les cas favorables parmi les 12 jetons possibles."
          },
          {
            id: "m_prob_08",
            titre: "Deux tirages (arbre)",
            diff: "difficile",
            enonce: "Un sac contient 1 boule rouge (R) et 1 boule bleue (B). On tire une boule, on la remet, puis on en tire une seconde. L'arbre ci-dessous représente les tirages.",
            schema: `<svg width="100%" viewBox="0 0 280 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Arbre des deux tirages</title><desc>Deux tirages avec remise, issues RR, RB, BR, BB.</desc><g stroke="currentColor" stroke-width="1.5" fill="none"><line x1="45" y1="100" x2="120" y2="55"/><line x1="45" y1="100" x2="120" y2="145"/><line x1="135" y1="55" x2="210" y2="35"/><line x1="135" y1="55" x2="210" y2="80"/><line x1="135" y1="145" x2="210" y2="120"/><line x1="135" y1="145" x2="210" y2="165"/></g><circle cx="40" cy="100" r="2.5" fill="currentColor"/><text x="124" y="59" font-size="13" fill="currentColor" font-family="sans-serif">R</text><text x="124" y="150" font-size="13" fill="currentColor" font-family="sans-serif">B</text><text x="216" y="39" font-size="12" fill="currentColor" font-family="sans-serif">R  (RR)</text><text x="216" y="84" font-size="12" fill="currentColor" font-family="sans-serif">B  (RB)</text><text x="216" y="124" font-size="12" fill="currentColor" font-family="sans-serif">R  (BR)</text><text x="216" y="169" font-size="12" fill="currentColor" font-family="sans-serif">B  (BB)</text></svg>`,
            questions: [
              "Liste toutes les issues possibles et donne leur nombre.",
              "Quelle est la probabilité d'obtenir deux boules de la même couleur ?"
            ],
            correction: [
              "Les issues sont RR, RB, BR, BB : il y a 4 issues.",
              "Mêmes couleurs : RR et BB -> 2 cas sur 4 = 1/2."
            ],
            piege: "L'arbre liste toutes les issues : RB et BR sont deux issues différentes."
          },
          {
            id: "m_prob_09",
            titre: "Choisir un bonbon",
            diff: "moyen",
            enonce: "Une boîte contient 4 bonbons à la fraise, 3 au citron et 5 à la menthe. On prend un bonbon au hasard.",
            questions: [
              "Combien de bonbons y a-t-il en tout ?",
              "Quelle est la probabilité de prendre un bonbon à la menthe ?",
              "Quelle est la probabilité de prendre un bonbon qui n'est PAS au citron ?"
            ],
            correction: [
              "4 + 3 + 5 = 12 bonbons.",
              "5 bonbons à la menthe sur 12 : P = 5/12.",
              "Non citron = 12 - 3 = 9 -> P = 9/12 = 3/4."
            ],
            piege: "P(événement contraire) = 1 - P(événement)."
          },
          {
            id: "m_prob_10",
            titre: "La somme de deux dés",
            diff: "difficile",
            enonce: "On lance deux dés équilibrés et on additionne les deux résultats. La somme peut aller de 2 à 12. Il y a 36 issues équiprobables (6 x 6).",
            questions: [
              "De combien de façons peut-on obtenir une somme de 7 ? Liste-les.",
              "Quelle est la probabilité d'obtenir une somme de 7 ?",
              "Quelle est la probabilité d'obtenir une somme de 12 ?"
            ],
            correction: [
              "(1;6), (2;5), (3;4), (4;3), (5;2), (6;1) : 6 façons.",
              "P(7) = 6 / 36 = 1/6.",
              "Somme 12 : seulement (6;6), donc P(12) = 1/36."
            ],
            piege: "Avec deux dés, il y a 36 issues possibles (6 x 6), et non 12."
          },
          {
            id: "m_prob_11",
            titre: "QCM probabilités",
            diff: "moyen",
            enonce: "QCM. Un sac contient 10 boules : 4 rouges et 6 noires. On tire une boule au hasard.",
            questions: [
              "La probabilité de tirer une boule rouge est : a) 4   b) 2/5   c) 6/10",
              "La probabilité de tirer une boule noire est : a) 3/5   b) 4/10   c) 6"
            ],
            correction: [
              "P(rouge) = 4/10 = 2/5. Réponse b).",
              "P(noire) = 6/10 = 3/5. Réponse a)."
            ],
            piege: "Une probabilité est toujours un nombre entre 0 et 1 (jamais 4 ni 6)."
          },
          {
            id: "m_prob_12",
            titre: "La somme des probabilités",
            diff: "moyen",
            enonce: "Une urne contient 3 jetons gagnants et 7 jetons perdants. On tire un jeton au hasard.",
            questions: [
              "Quelle est la probabilité de gagner ?",
              "Quelle est la probabilité de perdre ?",
              "Vérifie que la somme des deux probabilités vaut 1."
            ],
            correction: [
              "P(gagner) = 3/10.",
              "P(perdre) = 7/10.",
              "3/10 + 7/10 = 10/10 = 1 : c'est normal, c'est un événement certain."
            ],
            piege: "La somme des probabilités de toutes les issues possibles vaut toujours 1."
          },
          {
            id: "m_prob_13",
            titre: "Vrai ou faux : nombre premier",
            diff: "difficile",
            enonce: "On lance un dé équilibré à 6 faces. Affirmation : la probabilité d'obtenir un nombre premier est égale à 1/2.",
            questions: [
              "Cette affirmation est-elle vraie ou fausse ? Justifie (les nombres premiers entre 1 et 6 sont 2, 3 et 5)."
            ],
            correction: [
              "Les nombres premiers entre 1 et 6 sont 2, 3 et 5 : 3 cas favorables sur 6, soit 3/6 = 1/2. L'affirmation est VRAIE."
            ],
            piege: "1 n'est pas un nombre premier : les premiers de 1 à 6 sont 2, 3 et 5."
          },
          {
            id: "m_prob_14",
            titre: "La roue a cinq secteurs",
            diff: "moyen",
            enonce: "Une roue équilibrée comporte 5 secteurs identiques numérotés de 1 à 5. On la fait tourner.",
            questions: [
              "Quelle est la probabilité d'obtenir un 3 ?",
              "Quelle est la probabilité d'obtenir un nombre impair ?",
              "Quelle est la probabilité d'obtenir un nombre inférieur ou égal à 5 ?"
            ],
            correction: [
              "1 cas sur 5 : P = 1/5.",
              "Impairs : 1, 3, 5 -> 3 cas sur 5 : P = 3/5.",
              "Tous les nombres conviennent : P = 5/5 = 1 (événement certain)."
            ],
            piege: "Un événement certain a une probabilité égale à 1."
          }
        ]
      },

      /* ============ THEME 10 : GEOMETRIE DANS L'ESPACE ============ */
      {
        id: "espace",
        titre: "Géométrie dans l'espace",
        exos: [
          {
            id: "m_esp_01",
            titre: "Volume d'un pavé droit",
            diff: "moyen",
            enonce: "Un pavé droit (une boîte) a pour dimensions : longueur 5 cm, largeur 3 cm et hauteur 4 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 230 205" role="img" xmlns="http://www.w3.org/2000/svg"><title>Pavé droit</title><desc>Pavé droit de dimensions 5 cm, 3 cm et 4 cm.</desc><polygon points="40,80 160,80 160,170 40,170" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="40,80 80,52 200,52 160,80" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="160,80 200,52 200,142 160,170" fill="none" stroke="currentColor" stroke-width="2"/><path d="M40,170 L80,142 L200,142 M80,142 L80,52" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/><text x="92" y="188" font-size="12" fill="currentColor" font-family="sans-serif">5 cm</text><text x="6" y="130" font-size="12" fill="currentColor" font-family="sans-serif">4 cm</text><text x="176" y="48" font-size="12" fill="currentColor" font-family="sans-serif">3 cm</text></svg>`,
            questions: [
              "Rappelle la formule du volume d'un pavé droit.",
              "Calcule le volume de cette boîte.",
              "Donne l'unité du résultat."
            ],
            correction: [
              "V = Longueur x largeur x hauteur.",
              "V = 5 x 3 x 4 = 60.",
              "Le volume s'exprime en cm^3 (centimètres cubes) : V = 60 cm^3."
            ],
            piege: "Un volume s'exprime en unités CUBES (cm^3, m^3...)."
          },
          {
            id: "m_esp_02",
            titre: "Volume d'un cylindre",
            diff: "difficile",
            enonce: "Un cylindre a un rayon de base de 2 cm et une hauteur de 10 cm (voir figure). On prend pi = 3,14.",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Cylindre</title><desc>Cylindre de rayon 2 cm et hauteur 10 cm.</desc><ellipse cx="115" cy="45" rx="55" ry="16" fill="none" stroke="currentColor" stroke-width="2"/><line x1="60" y1="45" x2="60" y2="160" stroke="currentColor" stroke-width="2"/><line x1="170" y1="45" x2="170" y2="160" stroke="currentColor" stroke-width="2"/><path d="M60,160 A 55 16 0 0 0 170,160" fill="none" stroke="currentColor" stroke-width="2"/><path d="M60,160 A 55 16 0 0 1 170,160" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/><line x1="115" y1="45" x2="170" y2="45" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><text x="120" y="40" font-size="12" fill="currentColor" font-family="sans-serif">r = 2 cm</text><text x="176" y="108" font-size="12" fill="currentColor" font-family="sans-serif">h = 10 cm</text></svg>`,
            questions: [
              "Quelle est la formule du volume d'un cylindre ?",
              "Calcule l'aire de la base (un disque de rayon 2 cm).",
              "Calcule le volume du cylindre (arrondi à l'unité)."
            ],
            correction: [
              "V = pi x r^2 x h (aire de la base x hauteur).",
              "Aire de base = pi x r^2 = 3,14 x 2^2 = 3,14 x 4 = 12,56 cm^2.",
              "V = 12,56 x 10 = 125,6, soit environ 126 cm^3."
            ],
            piege: "Aire d'un disque = pi x r^2 (avec le RAYON, pas le diamètre)."
          },
          {
            id: "m_esp_03",
            titre: "Volume d'une boule",
            diff: "difficile",
            enonce: "Une boule a un rayon de 3 cm. On prend pi = 3,14. Formule du volume d'une boule : V = 4/3 x pi x r^3.",
            questions: [
              "Calcule r^3 (le rayon au cube).",
              "Calcule le volume de la boule (arrondi à l'unité).",
              "Donne l'unité du résultat."
            ],
            correction: [
              "r^3 = 3^3 = 3 x 3 x 3 = 27.",
              "V = 4/3 x 3,14 x 27 = 4/3 x 84,78 = 113,04, soit environ 113 cm^3.",
              "Le résultat est en cm^3."
            ],
            piege: "Le volume d'une boule utilise le rayon au CUBE (r^3), pas au carré."
          },
          {
            id: "m_esp_04",
            titre: "Volume d'un cône",
            diff: "moyen",
            enonce: "Un cône de révolution a un rayon de base de 3 cm et une hauteur de 8 cm (voir figure). On prend pi = 3,14. Formule : V = (1/3) x pi x r^2 x h.",
            schema: `<svg width="100%" viewBox="0 0 260 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Cône de révolution</title><desc>Cône de rayon 3 cm et hauteur 8 cm.</desc><line x1="130" y1="40" x2="75" y2="160" stroke="currentColor" stroke-width="2"/><line x1="130" y1="40" x2="185" y2="160" stroke="currentColor" stroke-width="2"/><path d="M75,160 A 55 15 0 0 0 185,160" fill="none" stroke="currentColor" stroke-width="2"/><path d="M75,160 A 55 15 0 0 1 185,160" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/><line x1="130" y1="40" x2="130" y2="160" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><line x1="130" y1="160" x2="185" y2="160" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><text x="135" y="105" font-size="12" fill="currentColor" font-family="sans-serif">h = 8</text><text x="148" y="176" font-size="12" fill="currentColor" font-family="sans-serif">r = 3</text></svg>`,
            questions: [
              "Calcule l'aire de la base (un disque de rayon 3 cm).",
              "Calcule le volume du cône (arrondi à l'unité)."
            ],
            correction: [
              "Aire de base = pi x r^2 = 3,14 x 3^2 = 3,14 x 9 = 28,26 cm^2.",
              "V = (1/3) x 28,26 x 8 = (1/3) x 226,08 = 75,36, soit environ 75 cm^3."
            ],
            piege: "Volume d'un cône (ou d'une pyramide) = 1/3 x aire de base x hauteur."
          },
          {
            id: "m_esp_05",
            titre: "Volume et surface d'un cube",
            diff: "moyen",
            enonce: "Un cube a une arête de 5 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 220 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Cube d'arête 5 cm</title><desc>Cube de côté 5 cm.</desc><polygon points="50,70 150,70 150,170 50,170" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="50,70 85,45 185,45 150,70" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="150,70 185,45 185,145 150,170" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50,170 L85,145 L185,145 M85,145 L85,45" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/><text x="92" y="188" font-size="12" fill="currentColor" font-family="sans-serif">5 cm</text></svg>`,
            questions: [
              "Rappelle la formule du volume d'un cube.",
              "Calcule son volume.",
              "Calcule l'aire totale de ses 6 faces."
            ],
            correction: [
              "V = a^3 (l'arête au cube).",
              "V = 5^3 = 5 x 5 x 5 = 125 cm^3.",
              "Une face = 5 x 5 = 25 cm^2 ; 6 faces -> 6 x 25 = 150 cm^2."
            ],
            piege: "Volume = a^3 (en cm^3) ; aire d'une face = a^2 (en cm^2). Ne pas confondre."
          },
          {
            id: "m_esp_06",
            titre: "Réduction d'une pyramide",
            diff: "difficile",
            enonce: "Une pyramide a un volume de 240 cm^3. On la réduit à l'échelle 1/2 : toutes ses longueurs sont divisées par 2.",
            questions: [
              "Quand on divise les longueurs par 2, par combien le volume est-il divisé ?",
              "Calcule le volume de la pyramide réduite."
            ],
            correction: [
              "Le volume est divisé par 2^3 = 8.",
              "240 / 8 = 30 cm^3."
            ],
            piege: "Dans une réduction de rapport k, les longueurs sont x k, les aires x k^2 et les volumes x k^3."
          },
          {
            id: "m_esp_07",
            titre: "Volume d'un prisme droit",
            diff: "moyen",
            enonce: "Un prisme droit a pour base un triangle rectangle de côtés 3 cm et 4 cm (formant l'angle droit). La longueur du prisme est de 10 cm (voir figure).",
            schema: `<svg width="100%" viewBox="0 0 230 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Prisme droit à base triangulaire</title><desc>Base : triangle rectangle de côtés 3 et 4 cm ; longueur 10 cm.</desc><polygon points="55,150 55,80 105,150" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="120,128 120,58 170,128" fill="none" stroke="currentColor" stroke-width="2"/><line x1="55" y1="80" x2="120" y2="58" stroke="currentColor" stroke-width="2"/><line x1="105" y1="150" x2="170" y2="128" stroke="currentColor" stroke-width="2"/><line x1="55" y1="150" x2="120" y2="128" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/><text x="38" y="120" font-size="11" fill="currentColor" font-family="sans-serif">3</text><text x="74" y="166" font-size="11" fill="currentColor" font-family="sans-serif">4</text><text x="128" y="98" font-size="11" fill="currentColor" font-family="sans-serif">10</text></svg>`,
            questions: [
              "Calcule l'aire de la base (le triangle rectangle).",
              "Calcule le volume du prisme."
            ],
            correction: [
              "Aire de la base = (3 x 4) / 2 = 6 cm^2.",
              "V = aire de base x longueur = 6 x 10 = 60 cm^3."
            ],
            piege: "Volume d'un prisme = aire de la base x longueur ; aire d'un triangle = (base x hauteur) / 2."
          },
          {
            id: "m_esp_08",
            titre: "Volume d'une pyramide",
            diff: "difficile",
            enonce: "Une pyramide a une base carrée de côté 6 cm et une hauteur de 10 cm. Formule : V = (1/3) x aire de base x hauteur.",
            questions: [
              "Calcule l'aire de la base.",
              "Calcule le volume de la pyramide."
            ],
            correction: [
              "Aire de base = 6 x 6 = 36 cm^2.",
              "V = (1/3) x 36 x 10 = (1/3) x 360 = 120 cm^3."
            ],
            piege: "Volume d'une pyramide (ou d'un cône) = 1/3 x aire de base x hauteur."
          },
          {
            id: "m_esp_09",
            titre: "La contenance d'un aquarium",
            diff: "moyen",
            enonce: "Un aquarium en forme de pavé droit mesure 50 cm de long, 30 cm de large et 40 cm de haut.",
            questions: [
              "Calcule son volume en cm^3.",
              "Sachant que 1 L = 1000 cm^3, combien de litres d'eau peut-il contenir ?"
            ],
            correction: [
              "V = 50 x 30 x 40 = 60 000 cm^3.",
              "60 000 / 1000 = 60 litres."
            ],
            piege: "Conversion utile : 1 L = 1000 cm^3 = 1 dm^3."
          },
          {
            id: "m_esp_10",
            titre: "Convertir un volume",
            diff: "moyen",
            enonce: "Un réservoir a un volume de 2 m^3.",
            questions: [
              "Convertis ce volume en dm^3 (on rappelle : 1 m^3 = 1000 dm^3).",
              "Combien de litres cela représente-t-il (1 dm^3 = 1 L) ?"
            ],
            correction: [
              "2 x 1000 = 2000 dm^3.",
              "2000 dm^3 = 2000 L."
            ],
            piege: "1 m^3 = 1000 dm^3 = 1000 L."
          },
          {
            id: "m_esp_11",
            titre: "La génératrice d'un cône",
            diff: "difficile",
            enonce: "Un cône a un rayon de base de 3 cm et une hauteur de 4 cm. On cherche la longueur d'une génératrice (segment du sommet jusqu'au bord de la base, voir figure).",
            schema: `<svg width="100%" viewBox="0 0 240 200" role="img" xmlns="http://www.w3.org/2000/svg"><title>Cône : rayon, hauteur et génératrice</title><desc>Rayon 3 cm, hauteur 4 cm, génératrice cherchée.</desc><line x1="120" y1="45" x2="70" y2="155" stroke="currentColor" stroke-width="2"/><line x1="120" y1="45" x2="170" y2="155" stroke="currentColor" stroke-width="2"/><path d="M70,155 A 50 14 0 0 0 170,155" fill="none" stroke="currentColor" stroke-width="2"/><path d="M70,155 A 50 14 0 0 1 170,155" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/><line x1="120" y1="45" x2="120" y2="155" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><line x1="120" y1="155" x2="170" y2="155" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><rect x="120" y="141" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="125" y="105" font-size="12" fill="currentColor" font-family="sans-serif">h = 4</text><text x="138" y="172" font-size="12" fill="currentColor" font-family="sans-serif">r = 3</text><text x="150" y="100" font-size="12" fill="currentColor" font-family="sans-serif">g = ?</text></svg>`,
            questions: [
              "Le triangle formé par la hauteur, le rayon et la génératrice est rectangle. Écris l'égalité de Pythagore.",
              "Calcule la longueur de la génératrice."
            ],
            correction: [
              "génératrice^2 = hauteur^2 + rayon^2 = 4^2 + 3^2 = 16 + 9 = 25.",
              "génératrice = racine de 25 = 5 cm."
            ],
            piege: "La génératrice est l'hypoténuse du triangle rectangle (rayon ; hauteur)."
          },
          {
            id: "m_esp_12",
            titre: "Agrandir un cube",
            diff: "moyen",
            enonce: "Un cube a un volume de 8 cm^3. On multiplie toutes ses arêtes par 3.",
            questions: [
              "Par combien le volume est-il multiplié ?",
              "Calcule le volume du nouveau cube."
            ],
            correction: [
              "Le volume est multiplié par 3^3 = 27.",
              "8 x 27 = 216 cm^3."
            ],
            piege: "Agrandissement de rapport k : les volumes sont multipliés par k^3."
          },
          {
            id: "m_esp_13",
            titre: "QCM volume d'une boule",
            diff: "difficile",
            enonce: "QCM. Une boule a un rayon de 6 cm. On prend pi = 3,14 et V = (4/3) x pi x r^3.",
            questions: [
              "r^3 vaut : a) 18   b) 216   c) 36",
              "Le volume vaut environ : a) 904 cm^3   b) 113 cm^3   c) 452 cm^3"
            ],
            correction: [
              "r^3 = 6^3 = 6 x 6 x 6 = 216. Réponse b).",
              "V = (4/3) x 3,14 x 216 = (4/3) x 678,24 = 904,32, soit environ 904 cm^3. Réponse a)."
            ],
            piege: "r^3 = 216 (et non 6 x 3) : c'est 6 x 6 x 6."
          },
          {
            id: "m_esp_14",
            titre: "La contenance d'une piscine",
            diff: "difficile",
            enonce: "Une piscine a la forme d'un pavé droit : 10 m de long, 5 m de large et 2 m de profondeur.",
            questions: [
              "Calcule le volume de la piscine, en m^3.",
              "Combien de litres d'eau peut-elle contenir (1 m^3 = 1000 L) ?",
              "Si on la remplit à 80 %, combien de litres d'eau cela représente-t-il ?"
            ],
            correction: [
              "V = 10 x 5 x 2 = 100 m^3.",
              "100 x 1000 = 100 000 L.",
              "80 % de 100 000 = 0,80 x 100 000 = 80 000 L."
            ],
            piege: "1 m^3 = 1000 L ; on applique ensuite le pourcentage au volume total."
          }
        ]
      }

    ]
  }
};

if (typeof window !== "undefined") { window.ANNALES = ANNALES; }
if (typeof module !== "undefined" && module.exports) { module.exports = ANNALES; }
