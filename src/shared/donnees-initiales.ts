// Données de départ : fiches des 20 modèles, tarifs régionaux 2026, contrôles communs.
// Les modèles sont copiés dans la base partagée au premier lancement, puis modifiables dans l’application.
import type { Modele } from "./types"

export const MODELES_INITIAUX: Omit<Modele, "suivi" | "cote_relevee" | "maj_le" | "maj_par">[] = [
  {
    "id": "mt07",
    "nom": "Yamaha MT-07",
    "marque": "Yamaha",
    "segment": "Roadster",
    "annees": "2014 →",
    "cc": 689,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 4200,
    "prix_max": 7800,
    "annee_min": 2014,
    "annee_max": 2024,
    "recherche": "mt-07",
    "risques": [
      "Suspensions basiques : fourche molle, amortisseur fatigué au-delà de 30 000 km.",
      "Corrosion de la boulonnerie, des collecteurs et du cadre sur les modèles stockés dehors.",
      "Moto d'apprentissage très fréquente : chutes et réparations à la va-vite.",
      "Version A2 : vérifier que le bridage est mentionné sur la carte grise ou que le kit est fourni.",
      "Embrayage maltraité par les débutants (patinage en 5e-6e)."
    ],
    "a_verifier": [
      "Bouts de leviers, rétros, embouts de guidon, sabot de réservoir rayés",
      "Alignement roue avant/guidon en ligne droite",
      "Fuite aux joints spi de fourche",
      "Mention de bridage A2 (champ P.2)"
    ],
    "plus_values": [
      "Ligne ou silencieux homologué avec chicane",
      "Kit de bridage A2 fourni",
      "Sabot moteur, protège-réservoir"
    ]
  },
  {
    "id": "mt09",
    "nom": "Yamaha MT-09",
    "marque": "Yamaha",
    "segment": "Roadster",
    "annees": "2014 →",
    "cc": 889,
    "cv": null,
    "a2": false,
    "liquidite": 3,
    "prix_min": 4800,
    "prix_max": 10000,
    "annee_min": 2014,
    "annee_max": 2024,
    "recherche": "mt-09",
    "risques": [
      "2014-2016 : injection brutale à bas régime (corrigée par mise à jour, vérifier le passage en concession).",
      "Fourche sous-amortie sur les premiers millésimes.",
      "Souvent utilisée en wheeling : bas moteur et sous-cadre à contrôler.",
      "Régulateur de tension à surveiller sur les premières séries.",
      "Rappels constructeur selon millésime : vérifier par le numéro de série."
    ],
    "a_verifier": [
      "Sabot et silencieux rayés en dessous (wheeling)",
      "Bruit de chaîne de distribution à froid",
      "Charge batterie 13,8 à 14,5 V moteur tournant",
      "Historique des mises à jour en concession"
    ],
    "plus_values": [
      "Ligne complète avec cartographie",
      "Quickshifter",
      "Amortisseur révisé ou remplacé"
    ]
  },
  {
    "id": "tracer9",
    "nom": "Yamaha Tracer 900 / Tracer 9",
    "marque": "Yamaha",
    "segment": "Routière",
    "annees": "2015 →",
    "cc": 889,
    "cv": null,
    "a2": false,
    "liquidite": 2,
    "prix_min": 6000,
    "prix_max": 13000,
    "annee_min": 2015,
    "annee_max": 2024,
    "recherche": "tracer 900",
    "risques": [
      "Même moteur que la MT-09 : mêmes points d'injection et de régulateur.",
      "Suspensions sous-dimensionnées avant 2018 pour un usage chargé en duo.",
      "Gros kilométrages fréquents : jeu aux soupapes à 40 000 km, souvent repoussé.",
      "Valises et supports parfois manquants ou cassés."
    ],
    "a_verifier": [
      "Factures du contrôle du jeu aux soupapes",
      "Ancrages des valises",
      "Usure du kit chaîne (gros rouleurs)",
      "Fonctionnement du régulateur de vitesse"
    ],
    "plus_values": [
      "Valises d'origine avec clés",
      "Bulle haute, poignées chauffantes",
      "GPS et support"
    ]
  },
  {
    "id": "t7",
    "nom": "Yamaha Ténéré 700",
    "marque": "Yamaha",
    "segment": "Trail",
    "annees": "2019 →",
    "cc": 689,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 7500,
    "prix_max": 10500,
    "annee_min": 2019,
    "annee_max": 2024,
    "recherche": "tenere 700",
    "risques": [
      "Usage tout-terrain : jantes voilées, rayons détendus, roulements fatigués.",
      "Radiateur exposé aux chocs sans protection.",
      "Faisceau et ventilateur à vérifier sur les premières séries.",
      "Chutes à l'arrêt fréquentes en off-road : cadre arrière et supports."
    ],
    "a_verifier": [
      "Jantes et rayons (tapoter chaque rayon)",
      "Jeu des roulements de roue et de direction",
      "Sabot, crash-bars : marques de choc",
      "Joints spi de fourche"
    ],
    "plus_values": [
      "Protections : sabot alu, crash-bars, protège-radiateur",
      "Bagagerie alu",
      "Kit de bridage A2"
    ]
  },
  {
    "id": "z900",
    "nom": "Kawasaki Z900",
    "marque": "Kawasaki",
    "segment": "Roadster",
    "annees": "2017 →",
    "cc": 948,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 4500,
    "prix_max": 8000,
    "annee_min": 2017,
    "annee_max": 2024,
    "recherche": "z900",
    "risques": [
      "Vibrations dans les repose-pieds entre 4 000 et 6 000 tr/min : normal, mais à ne pas confondre avec un défaut.",
      "Souvent modifiée (ligne, feux, support de plaque) : contrôler l'homologation.",
      "Chutes fréquentes chez les nouveaux A2 sur la version 70 kW.",
      "Corrosion des collecteurs et de la boulonnerie."
    ],
    "a_verifier": [
      "Homologation des pièces modifiées",
      "Pièces d'origine fournies",
      "Mention A2 sur la carte grise si bridée",
      "Embrayage et passage des rapports à chaud"
    ],
    "plus_values": [
      "Ligne homologuée + silencieux d'origine fourni",
      "Support de plaque court homologué",
      "Protections de cadre"
    ]
  },
  {
    "id": "z650",
    "nom": "Kawasaki Z650 / Ninja 650",
    "marque": "Kawasaki",
    "segment": "Roadster / sportive",
    "annees": "2017 →",
    "cc": 649,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 4000,
    "prix_max": 6800,
    "annee_min": 2017,
    "annee_max": 2024,
    "recherche": "z650",
    "risques": [
      "Moto d'école et de jeunes permis : chutes, embrayage et levier abîmés.",
      "Corrosion du silencieux et des collecteurs.",
      "Kit chaîne souvent négligé.",
      "Les ER-6 (2006-2016) qui l'ont précédée ont des régulateurs fragiles."
    ],
    "a_verifier": [
      "Carénages du Ninja : fissures et pattes recollées",
      "Disques de frein voilés",
      "Kit chaîne",
      "Mention A2"
    ],
    "plus_values": [
      "Kit de débridage à 50 kW si elle est vendue bridée",
      "Bulle et protections"
    ]
  },
  {
    "id": "versys650",
    "nom": "Kawasaki Versys 650",
    "marque": "Kawasaki",
    "segment": "Routière",
    "annees": "2015 →",
    "cc": 649,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 4200,
    "prix_max": 8000,
    "annee_min": 2015,
    "annee_max": 2024,
    "recherche": "versys 650",
    "risques": [
      "Moteur fiable, gros kilométrages courants.",
      "Fourche réglable qui finit par fuir.",
      "Kit chaîne et roulements sur les fortes distances.",
      "Valises latérales souvent rayées ou cassées."
    ],
    "a_verifier": [
      "Joints spi de fourche",
      "Jeu aux soupapes au-delà de 40 000 km",
      "Valises et leurs clés",
      "Usure du pneu arrière au centre (autoroute)"
    ],
    "plus_values": [
      "Valises d'origine",
      "Poignées chauffantes, bulle haute",
      "Prise USB, GPS"
    ]
  },
  {
    "id": "cb650",
    "nom": "Honda CB650F / CB650R",
    "marque": "Honda",
    "segment": "Roadster",
    "annees": "2014 →",
    "cc": 649,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 4500,
    "prix_max": 7800,
    "annee_min": 2014,
    "annee_max": 2024,
    "recherche": "cb650",
    "risques": [
      "Très fiable mécaniquement.",
      "Corrosion des collecteurs sur la CB650F.",
      "Point mort parfois difficile à trouver à l'arrêt : normal si la boîte passe bien en roulant.",
      "Chutes de débutants (A2)."
    ],
    "a_verifier": [
      "Couleur des collecteurs et du silencieux",
      "Bruit de boîte et passage des vitesses",
      "Leviers et rétros",
      "Mention A2"
    ],
    "plus_values": [
      "Silencieux homologué",
      "Kit de bridage fourni",
      "Saute-vent"
    ]
  },
  {
    "id": "nc750",
    "nom": "Honda NC700X / NC750X",
    "marque": "Honda",
    "segment": "Routière",
    "annees": "2012 →",
    "cc": 745,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 3800,
    "prix_max": 8000,
    "annee_min": 2012,
    "annee_max": 2024,
    "recherche": "nc750x",
    "risques": [
      "Moteur très robuste, les gros kilométrages ne font pas peur.",
      "Version DCT : vidange avec deux filtres, vérifier l'entretien réel.",
      "Kit chaîne et roulements à surveiller.",
      "Coffre de réservoir : serrure à tester."
    ],
    "a_verifier": [
      "Factures DCT (filtres d'embrayage)",
      "Serrure du coffre",
      "Fonctionnement du DCT en mode manuel et automatique",
      "Usure des pneus"
    ],
    "plus_values": [
      "Top-case et valises",
      "Poignées chauffantes",
      "Bulle haute"
    ]
  },
  {
    "id": "cb500",
    "nom": "Honda CB500F / CB500X / NX500",
    "marque": "Honda",
    "segment": "Roadster / trail",
    "annees": "2013 →",
    "cc": 471,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 3200,
    "prix_max": 6200,
    "annee_min": 2013,
    "annee_max": 2024,
    "recherche": "cb500",
    "risques": [
      "A2 natif, très demandée par les jeunes permis.",
      "Beaucoup sortent de moto-école : chutes, embrayage et boîte maltraités.",
      "Fourche basique, souvent fatiguée.",
      "Fiabilité moteur excellente."
    ],
    "a_verifier": [
      "Origine : moto-école ou particulier (HistoVec : nombre de titulaires)",
      "Plateaux d'embrayage (patinage à l'accélération)",
      "Traces de chute",
      "Joints spi"
    ],
    "plus_values": [
      "Protections",
      "Top-case",
      "Bulle (CB500X)"
    ]
  },
  {
    "id": "at",
    "nom": "Honda Africa Twin 1000 / 1100",
    "marque": "Honda",
    "segment": "Trail",
    "annees": "2016 →",
    "cc": 1084,
    "cv": null,
    "a2": false,
    "liquidite": 2,
    "prix_min": 7500,
    "prix_max": 14500,
    "annee_min": 2016,
    "annee_max": 2024,
    "recherche": "africa twin",
    "risques": [
      "Usage tout-terrain : rayons, jantes, roulements, protections.",
      "Version DCT : entretien spécifique, mises à jour logicielles.",
      "Chambres à air sur les jantes à rayons de la 1000 : crevaisons plus pénibles.",
      "Chutes à l'arrêt : crash-bars, leviers, sélecteur."
    ],
    "a_verifier": [
      "Jantes et rayons",
      "État du sabot et des crash-bars",
      "Factures d'entretien DCT",
      "Joints spi de fourche (longs débattements)"
    ],
    "plus_values": [
      "Bagagerie alu",
      "Protections complètes",
      "Selle confort, bulle haute"
    ]
  },
  {
    "id": "hornet",
    "nom": "Honda CB750 Hornet",
    "marque": "Honda",
    "segment": "Roadster",
    "annees": "2023 →",
    "cc": 755,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 6000,
    "prix_max": 7800,
    "annee_min": 2023,
    "annee_max": 2025,
    "recherche": "hornet 750",
    "risques": [
      "Récente : peu de recul, souvent encore sous garantie.",
      "Rappels constructeur à vérifier par numéro de série.",
      "Marché encore alimenté par le neuf et les remises : marge plus fine.",
      "Chutes de jeunes permis sur la version A2."
    ],
    "a_verifier": [
      "Garantie restante et carnet tamponné",
      "Rappels effectués",
      "Mention A2",
      "Pneus d'origine (moto peu roulée)"
    ],
    "plus_values": [
      "Quickshifter",
      "Silencieux homologué",
      "Saute-vent, protections"
    ]
  },
  {
    "id": "sv650",
    "nom": "Suzuki SV650",
    "marque": "Suzuki",
    "segment": "Roadster",
    "annees": "2016 →",
    "cc": 645,
    "cv": null,
    "a2": true,
    "liquidite": 3,
    "prix_min": 3500,
    "prix_max": 6500,
    "annee_min": 2016,
    "annee_max": 2024,
    "recherche": "sv650",
    "risques": [
      "Régulateur de tension et stator : point faible connu des Suzuki.",
      "Moteur bicylindre très fiable.",
      "Corrosion du radiateur et des fourreaux.",
      "Version 2003-2009 aussi courante : moins chère, mêmes faiblesses électriques."
    ],
    "a_verifier": [
      "Tension de charge : 13,8 à 14,5 V à 3 000 tr/min",
      "Ailettes du radiateur",
      "Kit chaîne",
      "Mention A2"
    ],
    "plus_values": [
      "Régulateur MOSFET déjà monté (rassurant)",
      "Silencieux homologué",
      "Saute-vent"
    ]
  },
  {
    "id": "vstrom",
    "nom": "Suzuki V-Strom 650 / 800",
    "marque": "Suzuki",
    "segment": "Trail routier",
    "annees": "2012 →",
    "cc": 645,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 4000,
    "prix_max": 8500,
    "annee_min": 2012,
    "annee_max": 2024,
    "recherche": "v-strom 650",
    "risques": [
      "Régulateur et stator, comme la SV.",
      "Tendeur de chaîne de distribution bruyant sur les fortes distances.",
      "Kilométrages élevés fréquents (100 000 km et plus).",
      "Joints spi de fourche."
    ],
    "a_verifier": [
      "Tension de charge",
      "Claquement de distribution à froid",
      "Factures et kilométrage HistoVec cohérents",
      "Valises et clés"
    ],
    "plus_values": [
      "Valises et top-case",
      "Crash-bars",
      "Poignées chauffantes"
    ]
  },
  {
    "id": "gsr750",
    "nom": "Suzuki GSR 750 / GSX-S750",
    "marque": "Suzuki",
    "segment": "Roadster",
    "annees": "2011 → 2021",
    "cc": 749,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 3500,
    "prix_max": 6800,
    "annee_min": 2011,
    "annee_max": 2021,
    "recherche": "gsr 750",
    "risques": [
      "Régulateur de tension Suzuki.",
      "Moteur de GSX-R : solide mais souvent maltraité.",
      "Corrosion du silencieux.",
      "Production arrêtée : demande correcte mais moins forte que les MT-07 et Z."
    ],
    "a_verifier": [
      "Tension de charge",
      "Fumée bleue à l'accélération",
      "Kit chaîne",
      "Mention A2"
    ],
    "plus_values": [
      "Silencieux homologué",
      "Saute-vent",
      "Protections de cadre"
    ]
  },
  {
    "id": "gs",
    "nom": "BMW R 1200 GS / R 1250 GS",
    "marque": "BMW",
    "segment": "Trail",
    "annees": "2013 →",
    "cc": 1254,
    "cv": null,
    "a2": false,
    "liquidite": 3,
    "prix_min": 8000,
    "prix_max": 17500,
    "annee_min": 2013,
    "annee_max": 2023,
    "recherche": "r 1250 gs",
    "risques": [
      "Pont arrière (couple conique) : fuite, jeu ou bruit, réparation coûteuse.",
      "R 1200 GS 2013-2017 : rappel pour la fourche, vérifier qu'il est fait.",
      "Suspensions électroniques ESA : amortisseurs chers à remplacer.",
      "Valeur très liée à l'historique d'entretien BMW et aux options (Pack Confort, Dynamic)."
    ],
    "a_verifier": [
      "Jeu dans la roue arrière (pousser-tirer en haut et en bas)",
      "Traces d'huile au pont",
      "Rappel fourche (R 1200 GS LC)",
      "Factures BMW, options listées sur la carte grise ou la facture"
    ],
    "plus_values": [
      "Valises Vario ou alu",
      "Feux additionnels LED",
      "Pack Confort et Dynamic"
    ]
  },
  {
    "id": "f850",
    "nom": "BMW F 750 GS / F 850 GS",
    "marque": "BMW",
    "segment": "Trail",
    "annees": "2018 →",
    "cc": 853,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 6500,
    "prix_max": 11000,
    "annee_min": 2018,
    "annee_max": 2024,
    "recherche": "f 850 gs",
    "risques": [
      "Premiers millésimes 2018-2019 : plusieurs rappels, vérifier qu'ils sont faits.",
      "Vibrations et calages à bas régime signalés sur certaines.",
      "Électronique riche : voyants à contrôler au démarrage.",
      "Version 750 bridable A2 : très demandée."
    ],
    "a_verifier": [
      "Rappels et mises à jour BMW",
      "Ralenti stable à froid",
      "Aucun voyant au tableau de bord",
      "Factures"
    ],
    "plus_values": [
      "Valises Vario",
      "Pack Confort",
      "Protections"
    ]
  },
  {
    "id": "street",
    "nom": "Triumph Street Triple 675 / 765",
    "marque": "Triumph",
    "segment": "Roadster sportif",
    "annees": "2013 →",
    "cc": 765,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 5000,
    "prix_max": 10500,
    "annee_min": 2013,
    "annee_max": 2024,
    "recherche": "street triple",
    "risques": [
      "675 : régulateur de tension et connecteur de l'alternateur qui chauffe.",
      "Jauge à essence capricieuse sur la 675.",
      "Entretien plus cher que les japonaises.",
      "765 : électronique fiable ; version S bridable A2."
    ],
    "a_verifier": [
      "Connecteur alternateur noirci",
      "Tension de charge",
      "Factures dans le réseau Triumph",
      "Origine de la version (S, R, RS)"
    ],
    "plus_values": [
      "Ligne Arrow homologuée",
      "Quickshifter",
      "Support de plaque court"
    ]
  },
  {
    "id": "duke",
    "nom": "KTM 790 / 890 Duke",
    "marque": "KTM",
    "segment": "Roadster",
    "annees": "2018 →",
    "cc": 799,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 5800,
    "prix_max": 9500,
    "annee_min": 2018,
    "annee_max": 2024,
    "recherche": "790 duke",
    "risques": [
      "Fiabilité électrique moins rassurante que les japonaises : contrôler les rappels KTM.",
      "Révision avec jeu aux soupapes coûteuse.",
      "Souvent poussée fort : pneus, freins, chaîne.",
      "Version 790 L bridée A2."
    ],
    "a_verifier": [
      "Rappels et factures KTM",
      "Voyants et modes de conduite",
      "Fuite à la pompe à eau",
      "Usure des disques"
    ],
    "plus_values": [
      "Quickshifter+ activé",
      "Silencieux Akrapovic homologué",
      "Pack Track"
    ]
  },
  {
    "id": "scrambler",
    "nom": "Ducati Scrambler 800",
    "marque": "Ducati",
    "segment": "Néo-rétro",
    "annees": "2015 →",
    "cc": 803,
    "cv": null,
    "a2": true,
    "liquidite": 2,
    "prix_min": 5000,
    "prix_max": 9000,
    "annee_min": 2015,
    "annee_max": 2024,
    "recherche": "scrambler ducati",
    "risques": [
      "Courroies de distribution : à changer environ tous les 24 000 km ou 5 ans, révision desmo coûteuse.",
      "Batterie sollicitée si la moto roule peu.",
      "Corrosion sur les pièces chromées et le collecteur.",
      "Clientèle style : la configuration et l'état esthétique comptent beaucoup."
    ],
    "a_verifier": [
      "Date du dernier changement de courroies",
      "Facture de la dernière révision desmo",
      "Batterie et démarreur",
      "Corrosion"
    ],
    "plus_values": [
      "Silencieux Termignoni homologué",
      "Selle et accessoires Ducati",
      "Version 35 kW A2 fournie"
    ]
  }
]

/** Taxe régionale 2026 par cheval fiscal (à revoir chaque 1er janvier). */
export const REGIONS: { nom: string; tarif: number }[] = [
  {
    "nom": "Auvergne-Rhône-Alpes",
    "tarif": 43
  },
  {
    "nom": "Bourgogne-Franche-Comté",
    "tarif": 60
  },
  {
    "nom": "Bretagne",
    "tarif": 60
  },
  {
    "nom": "Centre-Val de Loire",
    "tarif": 60
  },
  {
    "nom": "Corse",
    "tarif": 53
  },
  {
    "nom": "Grand Est",
    "tarif": 60
  },
  {
    "nom": "Hauts-de-France",
    "tarif": 43
  },
  {
    "nom": "Île-de-France",
    "tarif": 68.95
  },
  {
    "nom": "Normandie",
    "tarif": 60
  },
  {
    "nom": "Nouvelle-Aquitaine",
    "tarif": 58
  },
  {
    "nom": "Occitanie",
    "tarif": 59.5
  },
  {
    "nom": "Pays de la Loire",
    "tarif": 51
  },
  {
    "nom": "Provence-Alpes-Côte d'Azur",
    "tarif": 60
  },
  {
    "nom": "Guadeloupe",
    "tarif": 41
  },
  {
    "nom": "Martinique",
    "tarif": 53
  },
  {
    "nom": "Guyane",
    "tarif": 42.5
  },
  {
    "nom": "La Réunion",
    "tarif": 60
  },
  {
    "nom": "Mayotte",
    "tarif": 30
  }
]

export const REPARATIONS_COURANTES = [
  {
    "id": "chain",
    "libelle": "Kit chaîne",
    "cout": 190
  },
  {
    "id": "tyres",
    "libelle": "Pneus (paire)",
    "cout": 320
  },
  {
    "id": "oil",
    "libelle": "Vidange + filtres",
    "cout": 90
  },
  {
    "id": "pads",
    "libelle": "Plaquettes",
    "cout": 70
  },
  {
    "id": "valves",
    "libelle": "Révision avec jeu aux soupapes",
    "cout": 450
  },
  {
    "id": "batt",
    "libelle": "Batterie",
    "cout": 90
  },
  {
    "id": "seals",
    "libelle": "Joints spi de fourche",
    "cout": 160
  },
  {
    "id": "levers",
    "libelle": "Leviers, rétros, clignotants",
    "cout": 80
  },
  {
    "id": "detail",
    "libelle": "Détailing",
    "cout": 30
  },
  {
    "id": "ct",
    "libelle": "Contrôle technique",
    "cout": 65
  }
]

export const CONTROLES_COMMUNS: { titre: string; points: string[] }[] = [
  {
    "titre": "Moteur",
    "points": [
      "Démarrage à froid, sans starter qui traîne",
      "Bruits de distribution, fumée bleue ou blanche",
      "Niveau et couleur d'huile, pas de mayonnaise sous le bouchon",
      "Tension de charge 13,8 à 14,5 V"
    ]
  },
  {
    "titre": "Partie cycle",
    "points": [
      "Jeu de direction et roulements de roue",
      "Fourche : fuites, pompage",
      "Disques : épaisseur, voile ; plaquettes",
      "Kit chaîne : on ne doit pas décoller la chaîne de la couronne"
    ]
  },
  {
    "titre": "Historique",
    "points": [
      "Kilométrage cohérent avec HistoVec et l'usure",
      "Factures et carnet",
      "Nombre de titulaires",
      "Traces de chute non déclarées"
    ]
  },
  {
    "titre": "Essai",
    "points": [
      "Embrayage qui ne patine pas en 4e à pleine charge",
      "Boîte : tous les rapports, pas de faux point mort",
      "Freinage droit, ABS fonctionnel",
      "Ventilateur qui se déclenche au ralenti"
    ]
  }
]
