/* Fichier généré par Revision_Internet_Extranet/exporter_plateforme.cjs : ne pas modifier à la main. */
export const TD = {
 "titre": "TD : étude technique et financière, WENDPENGA SARL",
 "contexte": "Bâtiment de bureaux R+2 (RDC, R+1, R+2), 30 × 18 m par niveau (540 m², 1 620 m² au total). Postes de travail, téléphonie IP, caméras IP. Chaque poste a 2 prises RJ45 : une pour l'informatique, une pour la ToIP. Aucun local technique n'est imposé. Tu es gestionnaire de projet et spécialiste des infrastructures : tu dois remettre un dossier technique et financier exploitable par la direction.",
 "pieces": [
  "RDC : salle de réunion, direction générale, gestion/comptabilité, salle de formation (7 × 7,8), bureau commercial, hall/accueil, bureau administratif, archives/repro (3 × 7,8), sanitaires, ascenseur, escaliers A et B.",
  "R+1 : bureau projets, ressources humaines, bureau achats, salle de réunion (7 × 7,8), espace de travail 1, bureau finance, espace de travail 2, archives/repro.",
  "R+2 : bureau études, bureau direction, bureau coordination, salle polyvalente (7 × 7,8), bureau services, espace de travail, bureau opérations, archives/repro.",
  "Bureaux standard : 6 × 7,8 m. Couloir central de 2,40 m sur 30 m. Les sanitaires et la cage d'escalier/ascenseur forment un noyau à l'ouest ; l'escalier B est à l'est."
 ],
 "parties": [
  {
   "n": 1,
   "titre": "Analyse des besoins",
   "attendu": [
    "Besoins fonctionnels et techniques",
    "Équipements à connecter",
    "Informations complémentaires à demander"
   ],
   "methode": [
    "Lire le contexte phrase par phrase et transformer chaque exigence en besoin : « performant » → débit et Cat 6A ; « sécurisé » → locaux fermés, VLAN, onduleurs ; « évolutif » → marge de ports et rocades fibre ; « conforme » → ISO/IEC 11801, certification.",
    "Séparer FONCTIONNEL (ce que les utilisateurs doivent pouvoir faire : travailler, téléphoner, être filmés en sécurité, se connecter en Wi-Fi) et TECHNIQUE (comment : 2 RJ45 par poste, PoE, VLAN, débit, redondance).",
    "Recenser les équipements par famille : postes, téléphones IP, caméras IP, points d'accès Wi-Fi, imprimantes et copieurs, équipements de salle (écran, visio), contrôle d'accès, serveur/NVR.",
    "Lister ce qu'on ne sait pas et qui change le dimensionnement : effectif par bureau, nombre et emplacement des caméras, besoins Wi-Fi, débit Internet, budget plafond, délai souhaité, croissance prévue, présence de faux plafonds, état électrique, applications métiers."
   ],
   "reponse": [
    "Fonctionnels : permettre à chaque collaborateur de travailler sur le réseau et d'accéder aux ressources (fichiers, applications, Internet) ; téléphoner en ToIP ; assurer la vidéosurveillance des accès et circulations ; offrir le Wi-Fi aux salles de réunion et de formation ; imprimer en réseau.",
    "Techniques : câblage structuré Cat 6A certifié ISO/IEC 11801 ; 2 RJ45 par poste (data + ToIP) ; switches PoE+ pour téléphones, caméras et bornes ; segmentation en VLAN (data, ToIP, vidéo, Wi-Fi invités, administration) ; rocades fibre entre étages ; onduleurs dans chaque baie ; locaux techniques fermés et ventilés ; marge d'évolution de 20 %.",
    "Informations à demander : effectif exact par bureau et prévision à 3-5 ans ; nombre et emplacement des caméras ; zones Wi-Fi ; nombre d'imprimantes ; débit Internet et opérateur ; présence de faux plafonds et de gaines techniques ; qualité de l'alimentation électrique (coupures) ; budget plafond et date de mise en service."
   ]
  },
  {
   "n": 2,
   "titre": "Proposition d'architecture technique",
   "attendu": [
    "Architecture de câblage structuré",
    "Emplacement des locaux techniques",
    "Justification",
    "Catégorie de câble",
    "Organisation horizontale, panneaux, baies",
    "Architecture de commutation",
    "Schéma logique et physique"
   ],
   "methode": [
    "Mesurer les distances sur le plan : le bâtiment fait 30 m de long, le couloir est central. Un local au milieu d'un étage met le bureau le plus éloigné à environ 15 m + 7,8 m, soit moins de 40 m de câble avec les montées et descentes : la règle des 90 m est respectée sans difficulté.",
    "Choisir entre centralisé et distribué en raisonnant : un seul local pour 3 niveaux obligerait à faire passer près de 200 câbles par une seule gaine verticale. Un local (ou une baie) par étage, superposés, donne des rocades verticales courtes et des faisceaux plus petits.",
    "Placer les locaux techniques : accessibles depuis le couloir, fermés à clé, ventilés, loin des sanitaires (risque d'eau), proches d'une gaine verticale. Sur le plan, le local Archives/Repro (3 × 7,8 m), présent au même endroit sur les 3 niveaux, est un candidat idéal : superposition parfaite, au centre-est du bâtiment.",
    "Justifier la catégorie : Cat 6A (10GbE sur 100 m, PoE++ pour Wi-Fi 6 et caméras, durée de vie 15-20 ans). Le Cat 6 suffirait aujourd'hui mais limite l'avenir.",
    "Décrire la hiérarchie : prise murale → câble horizontal → panneau de brassage → cordon → switch d'accès → rocade fibre → switch cœur (RDC) → routeur/pare-feu → Internet.",
    "Commutation : switches d'accès PoE+ par étage, switch cœur de niveau 3 au RDC, VLAN séparés pour data, ToIP (avec QoS), vidéo, Wi-Fi."
   ],
   "reponse": [
    "Topologie distribuée en étoile hiérarchique : un répartiteur général (RG) au RDC et un sous-répartiteur (SR) à chaque étage, superposés dans les locaux Archives/Repro (zone centrale, gaine verticale commune).",
    "Justification : distances horizontales inférieures à 40 m (règle 90 + 10 m largement respectée) ; local fermé à clé et à l'écart des sanitaires ; ventilation ou climatisation à prévoir ; accès par le couloir pour la maintenance ; place libre dans la baie pour l'évolution.",
    "Câblage horizontal Cat 6A U/FTP en étoile depuis chaque baie, en chemins de câbles dans le couloir puis goulottes dans les bureaux, séparés des courants forts de 20 à 30 cm. Rocades verticales en fibre optique multimode OM4 (2 liaisons par étage, une de secours), plus un lien cuivre de secours.",
    "Baies : 42U au RDC (switch cœur, routeur/pare-feu, NVR, onduleur, panneaux), 24U ou 42U aux étages (panneaux, switches d'accès, onduleur). Panneaux de 24 ports Cat 6A, intercalés avec des passe-câbles.",
    "Commutation : switch cœur L3 au RDC (ports SFP+ 10G) ; switches d'accès 48 ports PoE+ manageables à chaque étage ; VLAN 10 Data, 20 ToIP (QoS), 30 Vidéo, 40 Wi-Fi, 99 Administration.",
    "Schéma logique : Internet → pare-feu → switch cœur L3 (RDC) → rocades fibre 10G → switches d'accès RDC / R+1 / R+2 → postes, téléphones, caméras, bornes. Schéma physique : 3 baies superposées reliées par une gaine verticale, câbles horizontaux le long du couloir central."
   ]
  },
  {
   "n": 3,
   "titre": "Dimensionnement de l'infrastructure",
   "attendu": [
    "Prises pour les postes",
    "Prises pour caméras, Wi-Fi, imprimantes, autres",
    "Total des points",
    "Panneaux, switches, baies, rocades",
    "Marge d'évolution",
    "Longueurs de câble et accessoires"
   ],
   "methode": [
    "Partir des pièces du plan et poser une hypothèse d'effectif par pièce (le TD ne la donne pas : c'est à toi de l'écrire). Règle simple : un bureau de 47 m² accueille 3 à 5 postes ; une direction 1 à 2 ; une salle de formation 10 à 12.",
    "Prises postes = postes × 2 (data + ToIP).",
    "Ajouter les autres équipements : caméras (accès, circulations, escaliers, extérieur), bornes Wi-Fi (environ une pour 150 à 200 m², plus les salles denses), imprimantes, équipements de salle, contrôle d'accès.",
    "Total des points par étage, puis marge d'évolution (20 % est un choix courant, à justifier).",
    "Panneaux = arrondi supérieur de (points avec marge ÷ 24). Switches = arrondi supérieur de (points avec marge ÷ 48). Baie : hauteur selon le nombre d'U (panneau 1U, passe-câbles 1U, switch 1U, onduleur 2 à 3U).",
    "Câble = points × longueur moyenne × (1 + chutes). On commande en touret ou en boîtes de 305 m : boîtes = arrondi supérieur de (longueur ÷ 305)."
   ],
   "reponse": null
  },
  {
   "n": 4,
   "titre": "Proposition financière",
   "attendu": [
    "Devis quantitatif et estimatif détaillé",
    "Quantités, prix unitaires, montants",
    "Coût total prévisionnel"
   ],
   "methode": [
    "Reprendre CHAQUE poste listé par le TD (câbles, prises, goulottes, baies, panneaux, switches, cordons, onduleurs, main-d'œuvre, tests et documentation, dépenses complémentaires) : un poste oublié est une erreur visible.",
    "Pour chaque ligne : quantité (issue du dimensionnement) × prix unitaire (hypothèse de marché, à citer) = montant.",
    "Main-d'œuvre : appliquer les métriques du cours (tirage 11 h-p/300 m, terminaison 0,5 h-p/point, tests 5 min/lien) et ajouter la pose des baies et la configuration ; multiplier par un taux horaire.",
    "Coût de base = somme ; réserve pour aléas (10 % par exemple, justifiée par les risques) ; total prévisionnel.",
    "Contrôle de cohérence : diviser le coût du câblage passif par le nombre de points et comparer au ratio du cours (50 000 à 60 000 FCFA par point Cat 6A)."
   ],
   "reponse": null
  },
  {
   "n": 5,
   "titre": "Planification et gestion du projet",
   "attendu": [
    "Activités principales",
    "Durées et charges en h-p",
    "Calendrier prévisionnel",
    "Risques et mesures préventives",
    "Critères de réception technique"
   ],
   "methode": [
    "Décomposer (WBS) : études, approvisionnement, pose des chemins de câbles, tirage, raccordement, pose des baies et brassage, installation et configuration des switches, certification, documentation, formation et réception.",
    "Charge de chaque activité avec les métriques du cours ; durée = charge ÷ (techniciens × heures productives) ; arrondi à l'entier supérieur.",
    "Calendrier : enchaîner selon les dépendances ; l'approvisionnement est une attente (durée longue, charge faible) pendant laquelle on fait les études détaillées et la pose des chemins de câbles ; identifier le chemin critique.",
    "Risques : retard de livraison, bâtiment occupé, chemins de câbles insuffisants, coupures électriques, malfaçons de raccordement, dépassement budgétaire, vol de matériel sur chantier. Une mesure préventive par risque.",
    "Critères de réception : 100 % des liens certifiés Classe EA (Wire Map, Insertion Loss, NEXT, Return Loss) avec rapport ; étiquetage conforme ; plans de récolement ; tests des VLAN, du PoE, de la ToIP et des caméras ; documentation et formation remises."
   ],
   "reponse": null,
   "risques": [
    [
     "Retard de livraison du matériel (switches, câbles importés)",
     "Commander dès la validation du devis, prévoir un fournisseur de secours, stock tampon de câble"
    ],
    [
     "Bâtiment occupé pendant les travaux",
     "Travaux par étage, en soirée ou le week-end dans les zones sensibles ; planning communiqué aux services"
    ],
    [
     "Chemins de câbles insuffisants pour le Cat 6A",
     "Relevé lors de l'audit, dimensionnement des goulottes à 50 % de remplissage maximum"
    ],
    [
     "Coupures électriques (SONABEL)",
     "Onduleurs dans chaque baie, mise à la terre vérifiée, sauvegarde de la configuration des switches"
    ],
    [
     "Malfaçons de raccordement (NEXT)",
     "Techniciens qualifiés, contrôle par sondage pendant le chantier, certification de 100 % des liens"
    ],
    [
     "Dépassement budgétaire",
     "Réserve pour aléas, validation des avenants en COPIL, suivi hebdomadaire des dépenses"
    ],
    [
     "Interférences avec les courants forts",
     "Chemins séparés de 20 à 30 cm, croisements à angle droit"
    ],
    [
     "Résistance des utilisateurs / perturbation de l'activité",
     "Information préalable, interventions planifiées avec chaque service, formation à la ToIP"
    ]
   ]
  },
  {
   "n": 6,
   "titre": "Analyse économique et recommandations",
   "attendu": [
    "CAPEX vs OPEX",
    "TCO sur 5 ans",
    "Optimisations sans sacrifier qualité, sécurité, performance",
    "Recommandation finale"
   ],
   "methode": [
    "Classer chaque ligne du devis : achat d'un actif (câbles, baies, switches, onduleurs, et la main-d'œuvre d'installation qui crée l'actif) → CAPEX. Dépenses annuelles (énergie, contrat de maintenance, remplacement des batteries, licences de support, cordons) → OPEX.",
    "TCO 5 ans = budget initial (réserve incluse) + 5 × coûts annuels. Écrire les hypothèses : coûts constants, sans inflation, batteries d'onduleurs remplacées au bout de 3 à 4 ans (ou incluses dans l'annuel).",
    "Optimiser sans dégrader : ne pas toucher au câblage passif (15-20 ans) ; jouer sur les équipements actifs (gamme, PoE seulement là où c'est utile), la mise en concurrence de 3 fournisseurs, le phasage (Wi-Fi ou caméras extérieures en tranche 2), la main-d'œuvre interne pour les tâches simples, les ports de réserve sur les panneaux plutôt que des switches surdimensionnés.",
    "Recommandation finale : une phrase de décision (solution, coût, délai), les 3 raisons principales, la condition de réussite (certification, réserve)."
   ],
   "reponse": null,
   "optimisations": [
    "Garder le Cat 6A et la certification : c'est la partie qui dure 15 à 20 ans et qui coûte le plus cher à refaire.",
    "Mettre en concurrence au moins 3 fournisseurs pour les switches et les onduleurs (40 % du budget environ).",
    "Ne prendre des switches PoE+ que pour les ports qui en ont besoin (ToIP, caméras, bornes) ; ports data en non-PoE si la gamme le permet.",
    "Prévoir la marge d'évolution sur les panneaux de brassage et l'espace en baie, et acheter les switches supplémentaires seulement le jour où ils deviennent nécessaires.",
    "Phaser : caméras extérieures et Wi-Fi invités en tranche 2 si la trésorerie est contrainte.",
    "Valoriser la main-d'œuvre interne pour les tâches simples (pose des goulottes, étiquetage) sous contrôle de l'installateur.",
    "Négocier un contrat de maintenance pluriannuel plutôt qu'au coup par coup."
   ]
  }
 ],
 "livrables": [
  "Présentation synthétique des besoins",
  "Proposition d'architecture réseau justifiée",
  "Schéma d'implantation des locaux techniques",
  "Tableau de dimensionnement des équipements et des points réseau",
  "Devis quantitatif et estimatif détaillé",
  "Planning prévisionnel du projet",
  "Estimation du CAPEX, de l'OPEX et du TCO sur cinq ans",
  "Conclusion présentant la solution recommandée"
 ],
 "consignes": [
  "Hypothèses clairement indiquées et justifiées.",
  "Prix unitaires recherchés chez des fournisseurs ou estimés sur des références de marché.",
  "Calculs détaillés et vérifiables.",
  "Équipements cohérents avec l'architecture retenue.",
  "Toute dépense justifiée dans le devis.",
  "Choix techniques tenant compte de la sécurité, de la maintenabilité et de l'évolution."
 ]
};
export const FORMULAIRE: { titre: string; f: string; ex: string; slide: number }[] = [
 {
  "titre": "Bande passante requise",
  "f": "B = Σ (Ni × Di × Ti)",
  "ex": "(80 × 1 × 0,25) + (20 × 10 × 0,60) = 140 Mbit/s",
  "slide": 28
 },
 {
  "titre": "Dimensionnement avec marge",
  "f": "B dim = B pointe × (1 + M)",
  "ex": "700 × 1,30 = 910 Mbit/s ; 140 × 1,30 = 182 Mbit/s",
  "slide": 29
 },
 {
  "titre": "Canal cuivre",
  "f": "90 m (lien permanent, rigide) + 10 m (cordons, souple) = 100 m",
  "ex": "Au-delà : sous-répartiteur d'étage",
  "slide": 27
 },
 {
  "titre": "Rayon de courbure",
  "f": "R min = 4 × diamètre",
  "ex": "Câble de 7,5 mm : 30 mm",
  "slide": 30
 },
 {
  "titre": "Heures-personnes",
  "f": "h-p = personnes × heures travaillées",
  "ex": "2 × 6 h = 12 h-p",
  "slide": 45
 },
 {
  "titre": "Jours-personnes",
  "f": "j-p = h-p ÷ 8",
  "ex": "74,63 ÷ 8 = 9,33 j-p",
  "slide": 45
 },
 {
  "titre": "Durée théorique",
  "f": "Durée = Charge ÷ (personnes × h productives/jour)",
  "ex": "80 ÷ (2 × 6) = 6,67 ≈ 7 jours ouvrés",
  "slide": 46
 },
 {
  "titre": "Longueur de câble",
  "f": "L = points × longueur moyenne",
  "ex": "40 × 35 = 1 400 m",
  "slide": 49
 },
 {
  "titre": "Tirage",
  "f": "Charge = L ÷ 300 × 11 (10 à 12 h-p / 300 m)",
  "ex": "1 400 ÷ 300 × 11 = 51,3 h-p",
  "slide": 49
 },
 {
  "titre": "Terminaison",
  "f": "Charge = points × 0,5 h-p (2 extrémités × 15 min)",
  "ex": "40 × 0,5 = 20 h-p",
  "slide": 49
 },
 {
  "titre": "Tests",
  "f": "Charge = liens × 5 ÷ 60",
  "ex": "40 × 5 ÷ 60 = 3,33 h-p",
  "slide": 49
 },
 {
  "titre": "Réserve",
  "f": "Réserve = coût de base × taux",
  "ex": "8 000 000 × 0,10 = 800 000",
  "slide": 52
 },
 {
  "titre": "Budget prévisionnel",
  "f": "Budget = base + réserve = base × (1 + taux)",
  "ex": "8 600 000 × 1,10 = 9 460 000",
  "slide": 55
 },
 {
  "titre": "Charge ajustée",
  "f": "Charge × (1 + taux de réserve)",
  "ex": "64 × 1,15 = 73,6 h-p",
  "slide": 60
 },
 {
  "titre": "TCO",
  "f": "TCO (N ans) = coûts initiaux + N × coûts récurrents annuels",
  "ex": "4 000 000 + 3 × 700 000 = 6 100 000",
  "slide": 53
 }
];
export const PIEGES: { a: string; b: string; diff: string }[] = [
 {
  "a": "Classe",
  "b": "Catégorie",
  "diff": "Classe = lien installé (D, E, EA…). Catégorie = composant (Cat 5e, 6, 6A…)."
 },
 {
  "a": "NEXT",
  "b": "Alien Crosstalk",
  "diff": "NEXT : entre paires du MÊME câble, côté émetteur. Alien : entre câbles VOISINS."
 },
 {
  "a": "NEXT",
  "b": "Return Loss",
  "diff": "NEXT : diaphonie (mauvais raccordement, détorsadage). Return Loss : réflexions (câble plié, connecteur mal assis)."
 },
 {
  "a": "Charge",
  "b": "Durée",
  "diff": "Charge = volume de travail (h-p), ne change pas avec l'équipe. Durée = temps écoulé, diminue si on ajoute du monde (si parallélisable)."
 },
 {
  "a": "Durée",
  "b": "Délai",
  "diff": "Durée : une tâche. Délai : tout le projet, avec parallélismes, dépendances et attentes."
 },
 {
  "a": "MOA",
  "b": "MOE",
  "diff": "MOA = client (quoi, pourquoi, finance, recette fonctionnelle). MOE = réalisateur (comment, technique, qualité)."
 },
 {
  "a": "Sponsor",
  "b": "COPIL",
  "diff": "Sponsor = une personne (cadre dirigeant, budgets). COPIL = instance (MOA + MOE + sponsor) qui valide les jalons."
 },
 {
  "a": "Cycle en V",
  "b": "Agile",
  "diff": "V : câblage (concevoir, installer, tester, sans itération). Agile : Intranet (sprints, besoins évolutifs)."
 },
 {
  "a": "Big Bang",
  "b": "Progressive",
  "diff": "Big Bang : tout en une fois, risque extrême, petites structures. Progressive : par lots, risque dilué, coexistence coûteuse."
 },
 {
  "a": "Installer AD DS",
  "b": "Promouvoir",
  "diff": "Installer = binaires, rien n'est actif. Promouvoir = création de la forêt, architecture figée."
 },
 {
  "a": "CAPEX",
  "b": "OPEX",
  "diff": "CAPEX : on achète un actif une fois (switch, serveur). OPEX : on paie pour faire fonctionner (énergie, maintenance, Internet)."
 },
 {
  "a": "15 min par prise",
  "b": "0,5 h-p par point",
  "diff": "Un point = 2 extrémités (prise murale + panneau) : 2 × 15 min = 0,5 h-p. Clarifier le périmètre exact."
 },
 {
  "a": "+ M",
  "b": "× (1 + M)",
  "diff": "Une marge de 30 % se calcule × 1,30, jamais « + 30 »."
 },
 {
  "a": "Minutes",
  "b": "Heures",
  "diff": "Les tests sont en minutes : ÷ 60 avant d'additionner aux h-p."
 },
 {
  "a": "Slide 9",
  "b": "Coquille",
  "diff": "La slide est titrée « Intranet VS Intranet » : il faut lire Intranet VS Extranet."
 }
];
export const CONSEILS: string[] = [
 "Lis TOUTE la question avant d'écrire : « justifier », « comparer », « calculer » n'attendent pas la même réponse.",
 "Pour un calcul : données avec unités, formule en lettres, application, résultat encadré avec l'unité, phrase de conclusion. Le cours l'exige : « les étapes de calcul doivent être présentées avec les unités ».",
 "Pour une définition : reprends les mots-clés exacts du cours (entreprise temporaire, résultat unique, temps/coût/qualité).",
 "Pour une comparaison : fais un tableau à 2 colonnes, c'est plus lisible et plus rapide.",
 "Pour une justification technique : cite le chiffre de la norme (90 + 10 m, 13 mm, 110 N, 4 × diamètre, 20-30 cm) ET sa conséquence physique.",
 "Écris tes hypothèses dès qu'une donnée manque : c'est ce que le cours et le TD demandent.",
 "Arrondis les jours ouvrés à l'entier supérieur, et dis-le."
];
