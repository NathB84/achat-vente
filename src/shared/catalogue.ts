// Catalogue de référence : une centaine de motos et scooters parmi les plus vendus d'occasion en France.
// Sert à reconnaître le modèle d'une annonce, calculer la carte grise et afficher une fiche complète
// (points forts, points de vigilance, contrôles, options et couleurs recherchées).
// Les fourchettes de prix sont des ordres de grandeur du marché de l'occasion, à recaler avec la base d'annonces.
// Un modèle du catalogue entre dans la base de l'équipe la première fois qu'une annonce s'y rattache.
import type { Modele } from './types'
import { MODELES_INITIAUX } from './donnees-initiales'

export type FicheModele = Omit<Modele, 'suivi' | 'cote_relevee' | 'maj_le' | 'maj_par'>
export interface Complement {
  /** Ce qui fait vendre le modèle. */
  points_forts: string[]
  /** Packs, options, versions et couleurs les plus recherchés. */
  options: string[]
  /** Autres façons d'écrire le modèle dans un titre d'annonce. */
  alias?: string[]
}

type Detail = { risques: string[]; controles: string[]; plus: string[]; forts: string[]; options: string[]; alias?: string[] }
const COMPLEMENTS: Record<string, Complement> = {}
const NOUVEAUX: FicheModele[] = []

function m(id: string, nom: string, marque: string, segment: string, annees: string, cc: number, a2: boolean, liquidite: 1 | 2 | 3, prix: [number, number], periode: [number, number], recherche: string, d: Detail) {
  NOUVEAUX.push({ id, nom, marque, segment, annees, cc, cv: null, a2, liquidite, prix_min: prix[0], prix_max: prix[1], annee_min: periode[0], annee_max: periode[1], recherche, risques: d.risques, a_verifier: d.controles, plus_values: d.plus })
  COMPLEMENTS[id] = { points_forts: d.forts, options: d.options, alias: d.alias }
}
function c(id: string, forts: string[], options: string[], alias?: string[]) {
  COMPLEMENTS[id] = { points_forts: forts, options, alias }
}

// ---------------------------------------------------------------- Compléments des 20 modèles de départ
c('mt07', ['Moteur CP2 coupleux et sobre', 'Fiabilité reconnue, entretien bon marché', 'Compatible A2, très demandée par les jeunes permis'], ['Version 2021+ (feux LED, freins plus mordants)', 'Couleurs Icon Blue et Tech Black', 'Pack Pure ou Moto Cage'], ['mt 07', 'mt07'])
c('mt09', ['Trois-cylindres CP3 rageur', 'Châssis léger et joueur', 'Rapport prix/performances'], ['Version SP (suspensions Öhlins/KYB réglables)', 'Quickshifter', 'Couleur Icon Blue / Cyan Storm'], ['mt 09', 'mt09'])
c('tracer9', ['Routière sportive polyvalente', 'Moteur CP3 plein de caractère', 'Protection et autonomie'], ['Version GT / GT+ (valises, suspensions semi-actives)', 'Valises latérales d’origine', 'Régulateur de vitesse'], ['tracer 9', 'tracer900', 'mt 09 tracer', 'mt-09 tracer'])
c('t7', ['Trail tout-terrain simple et fiable', 'Moteur CP2 éprouvé', 'Cote très stable, se revend vite'], ['Pack Explore / Rally', 'Version World Raid', 'Coloris Rally Edition', 'Protections (sabot, crash-bars) et bagagerie'], ['tenere 700', 'tenere700', 'yamaha t7'])
c('z900', ['Quatre-cylindres doux et puissant', 'Prix d’achat contenu', 'Version 70 kW pour A2'], ['Version SE (Öhlins, Brembo M4.32)', 'Couleur vert Kawasaki', 'Silencieux Akrapovič homologué'], ['z 900'])
c('z650', ['Bicylindre facile, idéal A2', 'Légère et économique', 'Entretien simple'], ['Version Performance (silencieux Akrapovič)', 'Coloris vert/noir', 'Ninja 650 carénée pour les routiers'], ['z 650', 'ninja 650', 'ninja650'])
c('versys650', ['Trail routier confortable', 'Bicylindre increvable', 'Compatible A2 en version 35 kW'], ['Version Tourer (valises)', 'Version Grand Tourer', 'Poignées chauffantes, protège-mains'], ['versys650', 'versys 650'])
c('cb650', ['Quatre-cylindres 650 rare en A2', 'Finition Honda', 'Très fiable'], ['CB650R Neo Sports Café (2019+)', 'Coloris Candy Chromosphere Red', 'Version CBR650R carénée'], ['cb 650', 'cbr650', 'cbr 650'])
c('nc750', ['Consommation record (3,5 l/100)', 'Coffre à la place du réservoir', 'Version DCT très recherchée'], ['Boîte DCT automatique', 'Top-case et valises d’origine', 'Poignées chauffantes'], ['nc 750', 'nc700', 'nc 700', 'nc750x', 'nc700x'])
c('cb500', ['Bicylindre A2 indestructible', 'Coût d’usage très faible', 'Large choix (roadster, trail, sportive)'], ['CB500X / NX500 (trail)', 'Coloris Grand Prix Red', 'Bagagerie Honda'], ['cb 500', 'cb500x', 'cb500f', 'nx500', 'nx 500'])
c('at', ['Trail de référence en tout-terrain', 'Fiabilité Honda', 'Revente facile'], ['Boîte DCT', 'Adventure Sports (grand réservoir)', 'Coloris Tricolore', 'Suspensions électroniques ES'], ['africa twin', 'crf1000', 'crf1100', 'crf 1000', 'crf 1100'])
c('hornet', ['Moteur 755 cm³ vif', 'Légère, moderne', 'Prix neuf contenu'], ['Quickshifter', 'Coloris Pearl Glare White'], ['cb750 hornet', 'cb 750 hornet', 'hornet 750'])
c('sv650', ['V-twin coupleux réputé', 'Simplicité mécanique', 'Version A2 courante'], ['SV650X (café racer)', 'Silencieux homologué', 'Coloris bleu Suzuki'], ['sv 650', 'sv650x'])
c('vstrom', ['Trail routier increvable', 'Confort et autonomie', 'Entretien simple'], ['Version XT (jantes à rayons)', 'Valises d’origine', 'V-Strom 800DE (2023+)'], ['v strom 650', 'vstrom 650', 'dl650', 'dl 650', 'v-strom 800', 'vstrom 800'])
c('gsr750', ['Quatre-cylindres issu de la GSX-R', 'Bon rapport prix/performances'], ['GSX-S750 (2017+, ABS et antipatinage)', 'Coloris bleu/blanc'], ['gsr 750', 'gsx-s750', 'gsx s 750', 'gsxs750'])
c('gs', ['Trail grand tourisme de référence', 'Cardan, confort, équipement', 'Valeur de revente élevée'], ['Pack Confort / Touring / Dynamic', 'Version Adventure', 'Suspension ESA', 'Coloris Rallye / Trophy / HP'], ['r1250gs', 'r 1250 gs', 'r1200gs', 'r 1200 gs', '1250 gs', '1200 gs'])
c('f850', ['Trail moyen polyvalent', 'Bicylindre souple', 'Version 750 accessible A2 bridée'], ['Pack Confort / Dynamic', 'Version Adventure', 'Coloris Rallye'], ['f850gs', 'f 850 gs', 'f750gs', 'f 750 gs'])
c('street', ['Trois-cylindres Triumph enthousiasmant', 'Châssis très efficace', 'Versions variées (S, R, RS)'], ['Version RS (Öhlins, Brembo Stylema)', 'Silencieux Arrow', 'Quickshifter'], ['street triple', 'streettriple'])
c('duke', ['Roadster léger et radical', 'Électronique complète', 'Moteur LC8c vif'], ['Version 890 R', 'Pack Tech (quickshifter, modes)', 'Silencieux Akrapovič'], ['790 duke', '890 duke', 'duke 790', 'duke 890'])
c('scrambler', ['Style intemporel', 'Facile et légère', 'Forte demande sur le marché'], ['Versions Icon, Full Throttle, Café Racer, Desert Sled', 'Coloris jaune Icon', 'Silencieux Termignoni'], ['scrambler 800', 'ducati scrambler', 'scrambler icon'])

// ---------------------------------------------------------------- Yamaha
m('mt03', 'Yamaha MT-03', 'Yamaha', 'Roadster', '2016 →', 321, true, 3, [3000, 5500], [2016, 2024], 'mt-03', {
  risques: ['Moto d’école ou de jeune permis : chutes fréquentes.', 'Chaîne et kit transmission souvent négligés.', 'Petits plastiques cassés et recollés.'],
  controles: ['Leviers, rétros et embouts rayés', 'Usure du kit chaîne', 'Fuite aux joints spi de fourche'],
  plus: ['Kit chaîne neuf', 'Sabot et protections'],
  forts: ['Légère et rassurante', 'Bicylindre fiable', 'Assurance et entretien très bon marché'],
  options: ['Version 2020+ (fourche inversée)', 'Coloris Icon Blue'], alias: ['mt 03', 'mt03', 'yzf r3', 'yzf-r3']
})
m('mt125', 'Yamaha MT-125', 'Yamaha', 'Roadster 125', '2014 →', 125, true, 3, [2200, 4500], [2014, 2024], 'mt-125', {
  risques: ['Usage urbain intensif par de jeunes conducteurs.', 'Moteur souvent poussé : surveiller la consommation d’huile.', 'Débridage illégal parfois pratiqué.'],
  controles: ['Fumée bleue au démarrage', 'Origine des pièces (échappement, boîtier)', 'Carnet d’entretien'],
  plus: ['Échappement d’origine conservé', 'Top-case'],
  forts: ['Permis B + formation 7 h', 'Look de grosse moto', 'Très recherchée par les jeunes'],
  options: ['Version VVA (2020+)', 'Coloris Icon Blue'], alias: ['mt 125', 'mt125']
})
m('xsr700', 'Yamaha XSR700', 'Yamaha', 'Néo-rétro', '2016 →', 689, true, 3, [4500, 8000], [2016, 2024], 'xsr700', {
  risques: ['Mêmes points que la MT-07 (suspensions basiques).', 'Personnalisations parfois non homologuées.', 'Selle et réservoir aluminium sensibles aux rayures.'],
  controles: ['Homologation des accessoires (feu, clignotants, échappement)', 'Joints spi de fourche', 'Bridage A2 mentionné'],
  plus: ['Pièces d’origine fournies si personnalisée', 'Silencieux homologué'],
  forts: ['Style rétro très demandé', 'Moteur CP2', 'Compatible A2'],
  options: ['Version XTribute', 'Coloris Legacy (60th Anniversary)'], alias: ['xsr 700']
})
m('xsr900', 'Yamaha XSR900', 'Yamaha', 'Néo-rétro', '2016 →', 889, false, 2, [6000, 11000], [2016, 2024], 'xsr900', {
  risques: ['Moteur CP3 souvent exploité (wheelings).', 'Premiers millésimes : injection brusque.', 'Consommation élevée en conduite sportive.'],
  controles: ['Sous-cadre et bas moteur', 'Mise à jour du boîtier d’injection', 'Kit chaîne'],
  plus: ['Quickshifter', 'Accessoires d’origine Yamaha'],
  forts: ['Trois-cylindres rageur', 'Style café racer', 'Électronique complète dès 2022'],
  options: ['Version 2022+ (refonte complète)', 'Coloris Legend Blue', 'Kit Racer Yamaha'], alias: ['xsr 900']
})
m('tracer7', 'Yamaha Tracer 700 / Tracer 7', 'Yamaha', 'Routière', '2016 →', 689, true, 3, [5000, 9000], [2016, 2024], 'tracer 700', {
  risques: ['Suspensions vite dépassées en duo chargé.', 'Bagagerie et supports parfois arrachés lors d’une chute.', 'Pare-brise rayé ou fêlé.'],
  controles: ['Platines de valises', 'Amortisseur (fuite, rebond)', 'Kit chaîne'],
  plus: ['Valises d’origine', 'Poignées chauffantes'],
  forts: ['Routière économique', 'Moteur CP2 fiable', 'Bonne protection'],
  options: ['Version GT (valises, bulle haute)', 'Coloris Phantom Blue'], alias: ['tracer 7', 'tracer700', 'mt 07 tracer', 'mt-07 tracer']
})
m('r125', 'Yamaha YZF-R125', 'Yamaha', 'Sportive 125', '2008 →', 125, true, 3, [2000, 4800], [2008, 2024], 'yzf-r125', {
  risques: ['Utilisée « à fond » en permanence par de jeunes conducteurs.', 'Chutes et carénages réparés.', 'Moteur fatigué au-delà de 30 000 km.'],
  controles: ['Fumée et bruit moteur à chaud', 'Carénages (fixations cassées)', 'Bridage et échappement d’origine'],
  plus: ['Carénages d’origine en bon état', 'Échappement d’origine conservé'],
  forts: ['Look de vraie sportive', 'Accessible permis B + 7 h', 'Très recherchée'],
  options: ['Version VVA 2019+', 'Coloris Icon Blue / Monster'], alias: ['yzf r125', 'yamaha r125']
})
m('r6', 'Yamaha YZF-R6', 'Yamaha', 'Sportive', '2006 →', 599, false, 2, [5000, 12500], [2006, 2020], 'yzf-r6', {
  risques: ['Utilisation circuit fréquente.', 'Chutes maquillées par des carénages adaptables.', 'Régulateur de tension fragile.'],
  controles: ['Cadre et tés de fourche (traces de chute)', 'Usure des pneus sur les bords (circuit)', 'Régulateur et charge batterie'],
  plus: ['Carénages d’origine', 'Historique sans piste'],
  forts: ['Moteur hurleur à 16 000 tr/min', 'Châssis de référence', 'Collectionnable (fin de production 2020)'],
  options: ['Coloris Yamaha Racing Blue', 'Silencieux Akrapovič', 'Version 2017+'], alias: ['yzf r6', 'yamaha r6']
})
m('r1', 'Yamaha YZF-R1', 'Yamaha', 'Sportive', '2007 →', 998, false, 1, [7000, 17000], [2007, 2024], 'yzf-r1', {
  risques: ['Puissance élevée : chutes et usage piste.', 'Entretien coûteux (jeu aux soupapes).', 'Préparations moteur non déclarées.'],
  controles: ['Traces de chute sur cadre et bras oscillant', 'Carnet d’entretien complet', 'Électronique (TCS, IMU) sans défaut'],
  plus: ['Historique Yamaha complet', 'Pièces d’origine fournies'],
  forts: ['Moteur crossplane mythique', 'Électronique de pointe (2015+)', 'Image forte'],
  options: ['Version R1M', 'Coloris 60th Anniversary', 'Ligne Akrapovič'], alias: ['yzf r1', 'yamaha r1', 'r1m']
})
m('fz6', 'Yamaha FZ6 / Fazer 600', 'Yamaha', 'Roadster', '2004 → 2010', 600, false, 2, [2000, 4000], [2004, 2010], 'fazer 600', {
  risques: ['Kilométrages élevés courants.', 'Tendeur de chaîne de distribution bruyant.', 'Collecteurs d’échappement corrodés.'],
  controles: ['Bruit de distribution à froid', 'Corrosion du collecteur', 'Batterie et régulateur'],
  plus: ['Version S2 avec ABS', 'Top-case et bulle'],
  forts: ['Quatre-cylindres de R6 assagi', 'Prix d’achat bas', 'Bonne routière légère'],
  options: ['Fazer S2 (2007+)', 'ABS'], alias: ['fz6', 'fz 6', 'fazer600', 'fazer 6']
})
m('fz8', 'Yamaha FZ8 / Fazer 8', 'Yamaha', 'Roadster', '2010 → 2016', 779, false, 2, [3500, 5500], [2010, 2016], 'fazer 8', {
  risques: ['Suspensions vite fatiguées.', 'Corrosion de l’échappement.', 'Peu de demande : revente plus lente.'],
  controles: ['Amortisseur arrière', 'Collecteur et silencieux', 'Kit chaîne'],
  plus: ['ABS', 'Valises'],
  forts: ['Moteur souple', 'Prix intéressant', 'Confort correct'],
  options: ['Version Fazer carénée', 'ABS'], alias: ['fz8', 'fz 8', 'fazer8']
})
m('xj6', 'Yamaha XJ6 / Diversion', 'Yamaha', 'Roadster', '2009 → 2016', 600, true, 2, [2500, 4500], [2009, 2016], 'xj6', {
  risques: ['Moto d’école très fréquente.', 'Suspensions sommaires.', 'Petites chutes répétées.'],
  controles: ['Leviers et rétros', 'Kit chaîne', 'Mention A2'],
  plus: ['ABS', 'Version Diversion F carénée'],
  forts: ['Quatre-cylindres doux et A2', 'Fiable', 'Prix bas'],
  options: ['Diversion F', 'ABS'], alias: ['xj 6', 'xj6 diversion']
})
m('fjr', 'Yamaha FJR 1300', 'Yamaha', 'Grand tourisme', '2006 →', 1298, false, 1, [5000, 12000], [2006, 2020], 'fjr 1300', {
  risques: ['Gros kilométrages normaux (100 000 km+).', 'Couple conique et cardan à vérifier.', 'Chauffe en ville.'],
  controles: ['Jeu et fuite au cardan', 'Ventilateurs et radiateur', 'Électronique de la bulle électrique'],
  plus: ['Valises et top-case d’origine', 'Historique d’entretien'],
  forts: ['Grande routière indestructible', 'Confort royal en duo', 'Cardan'],
  options: ['Version AS (embrayage automatique)', 'Version AE (suspensions électroniques)'], alias: ['fjr1300', 'fjr']
})
m('xt1200', 'Yamaha XT1200Z Super Ténéré', 'Yamaha', 'Trail', '2010 → 2020', 1199, false, 2, [5500, 11000], [2010, 2020], 'super tenere', {
  risques: ['Poids élevé : chutes à l’arrêt fréquentes.', 'Cardan à surveiller.', 'Consommation élevée.'],
  controles: ['Crash-bars et protections tordus', 'Fuite au cardan', 'Bulle et supports'],
  plus: ['Valises aluminium', 'Version ZE (suspensions électroniques)'],
  forts: ['Trail robuste et fiable', 'Cardan', 'Prix inférieur à la concurrence allemande'],
  options: ['Version Worldcrosser', 'Version ZE'], alias: ['xt1200z', 'xt 1200', 'xt1200', 'super tenere 1200']
})
m('mt10', 'Yamaha MT-10', 'Yamaha', 'Roadster', '2016 →', 998, false, 1, [8000, 14000], [2016, 2024], 'mt-10', {
  risques: ['Puissance de superbike : usage brutal.', 'Consommation et entretien élevés.', 'Préparations moteur fréquentes.'],
  controles: ['Traces de chute', 'Électronique et modes', 'Usure pneus et kit chaîne'],
  plus: ['Version SP', 'Pièces d’origine fournies'],
  forts: ['Moteur crossplane de R1', 'Électronique complète', 'Exclusivité'],
  options: ['Version SP (Öhlins semi-actif)', 'Quickshifter'], alias: ['mt 10', 'mt10']
})
m('tmax', 'Yamaha TMAX 530 / 560', 'Yamaha', 'Maxi-scooter', '2012 →', 562, false, 3, [5500, 12000], [2012, 2024], 'tmax', {
  risques: ['Très volé : vérifier l’origine et les numéros de série.', 'Variateur et courroie (remplacement tous les 20 000 km).', 'Débridage ou préparation fréquents.'],
  controles: ['Numéro de série frappé et plaque constructeur', 'Facture de la dernière courroie', 'Bruit de transmission à l’accélération'],
  plus: ['Version DX / Tech Max', 'Facture d’achat d’origine'],
  forts: ['Le maxi-scooter le plus demandé', 'Revente très rapide', 'Châssis de moto'],
  options: ['Version Tech Max (régulateur, selle chauffante)', 'Coloris Dark Petrol / Iron Max', 'Échappement Akrapovič homologué'], alias: ['t max', 't-max', 'tmax 530', 'tmax 560']
})
m('xmax125', 'Yamaha XMAX 125', 'Yamaha', 'Scooter 125', '2010 →', 125, true, 3, [2000, 5000], [2010, 2024], 'xmax 125', {
  risques: ['Usage urbain intensif.', 'Courroie et galets usés.', 'Plastiques rayés ou cassés.'],
  controles: ['Démarrage et ralenti', 'Facture courroie', 'Coffre et fermetures'],
  plus: ['Top-case', 'Tablier hiver'],
  forts: ['Permis B + 7 h', 'Grand coffre', 'Fiable'],
  options: ['Version Tech Max', 'Version Iron Max'], alias: ['x max 125', 'x-max 125', 'xmax125']
})
m('xmax300', 'Yamaha XMAX 300 / 400', 'Yamaha', 'Scooter', '2013 →', 292, true, 3, [3000, 6000], [2013, 2024], 'xmax 300', {
  risques: ['Courroie et variateur.', 'Usure de l’amortisseur arrière.', 'Utilisation quotidienne en ville.'],
  controles: ['Facture courroie', 'Freins et disques', 'Batterie'],
  plus: ['Top-case', 'Poignées chauffantes'],
  forts: ['Scooter polyvalent', 'Compatible A2', 'Revente facile'],
  options: ['Version Tech Max'], alias: ['x max 300', 'x-max 300', 'xmax 400', 'xmax300']
})

// ---------------------------------------------------------------- Honda
m('cb125r', 'Honda CB125R', 'Honda', 'Roadster 125', '2018 →', 125, true, 3, [2200, 4200], [2018, 2024], 'cb125r', {
  risques: ['Jeunes conducteurs, chutes urbaines.', 'Kit chaîne négligé.', 'Débridage parfois pratiqué.'],
  controles: ['Leviers et rétros', 'Kit chaîne', 'Échappement d’origine'],
  plus: ['Kit chaîne récent', 'Échappement d’origine'],
  forts: ['Design Neo Sports Café', 'Fourche inversée', 'Fiabilité Honda'],
  options: ['Version 2021+ (moteur 4 soupapes)'], alias: ['cb 125 r', 'cb125']
})
m('cb300r', 'Honda CB300R', 'Honda', 'Roadster', '2018 →', 286, true, 2, [2800, 4800], [2018, 2024], 'cb300r', {
  risques: ['Moto d’école ou de débutant.', 'Petites chutes.', 'Kit chaîne.'],
  controles: ['Leviers', 'Kit chaîne', 'Fourche'],
  plus: ['Sabot, protections'],
  forts: ['Légère (143 kg)', 'Style néo-rétro', 'Très économique'],
  options: ['Coloris Candy Red'], alias: ['cb 300 r', 'cb300']
})
m('cbr500', 'Honda CBR500R', 'Honda', 'Sportive', '2013 →', 471, true, 3, [3200, 6500], [2013, 2024], 'cbr500r', {
  risques: ['Chutes à faible vitesse (carénages).', 'Moto de jeune permis.', 'Kit chaîne.'],
  controles: ['Fixations de carénage', 'Bulle et clignotants', 'Fourche'],
  plus: ['Carénages d’origine', 'Quickshifter (2022+)'],
  forts: ['Sportive A2 polyvalente', 'Fiable et sobre', 'Revente facile'],
  options: ['Version 2019+ (look de CBR)', 'Coloris Grand Prix Red'], alias: ['cbr 500 r', 'cbr500']
})
m('hornet600', 'Honda CB600F Hornet', 'Honda', 'Roadster', '1998 → 2013', 599, false, 3, [2000, 4800], [2003, 2013], 'hornet 600', {
  risques: ['Kilométrages élevés et usage sportif.', 'Régulateur de tension (point faible connu).', 'Corrosion du collecteur et de la boulonnerie.'],
  controles: ['Charge batterie moteur tournant (13,5 à 14,5 V)', 'Collecteur et silencieux', 'Kit chaîne et jeu de direction'],
  plus: ['ABS (C-ABS 2009+)', 'Silencieux homologué'],
  forts: ['Quatre-cylindres de CBR600 vif', 'Très répandue, pièces faciles', 'Se revend vite à bon prix'],
  options: ['Version 2007+ (moteur de CBR600RR)', 'Coloris noir mat ou blanc'], alias: ['cb600f', 'cb 600 f', 'hornet600', 'cb600 hornet']
})
m('cb1000r', 'Honda CB1000R', 'Honda', 'Roadster', '2018 →', 998, false, 2, [7000, 11500], [2018, 2024], 'cb1000r', {
  risques: ['Moteur puissant, conduite sportive.', 'Entretien de quatre-cylindres sportif.', 'Pièces de finition coûteuses.'],
  controles: ['Traces de chute', 'Électronique', 'Kit chaîne'],
  plus: ['Version + (quickshifter, poignées chauffantes)'],
  forts: ['Moteur de Fireblade assagi', 'Finition haut de gamme', 'Design Neo Sports Café'],
  options: ['Version Black Edition', 'Version +'], alias: ['cb 1000 r', 'cb1000']
})
m('cbf600', 'Honda CBF600', 'Honda', 'Roadster', '2004 → 2013', 600, false, 2, [2000, 3800], [2004, 2013], 'cbf600', {
  risques: ['Kilométrages élevés.', 'Corrosion du collecteur et des étriers.', 'Moto d’école.'],
  controles: ['Collecteur', 'Étriers de frein', 'Batterie et régulateur'],
  plus: ['ABS', 'Version S semi-carénée'],
  forts: ['Increvable', 'Facile', 'Prix bas'],
  options: ['ABS', 'Version S'], alias: ['cbf 600', 'cbf600s', 'cbf 600 s']
})
m('cbf1000', 'Honda CBF1000', 'Honda', 'Routière', '2006 → 2014', 998, false, 2, [3000, 5500], [2006, 2014], 'cbf1000', {
  risques: ['Gros kilométrages.', 'Corrosion.', 'Bulle et supports.'],
  controles: ['Collecteur', 'Kit chaîne', 'Freins combinés'],
  plus: ['Valises', 'ABS'],
  forts: ['Routière fiable et confortable', 'Moteur souple', 'Prix bas'],
  options: ['Version F (2010+)', 'ABS'], alias: ['cbf 1000']
})
m('deauville', 'Honda NT700V Deauville', 'Honda', 'Routière', '2006 → 2013', 680, false, 2, [2500, 4500], [2006, 2013], 'deauville', {
  risques: ['Gros kilométrages.', 'Cardan à vérifier.', 'Valises intégrées fêlées.'],
  controles: ['Fuite au cardan', 'Charnières de valises', 'Régulateur de tension'],
  plus: ['Top-case', 'ABS'],
  forts: ['Cardan, valises intégrées', 'Fiabilité totale', 'Confort'],
  options: ['ABS'], alias: ['nt700v', 'nt 700', 'nt650v']
})
m('xadv', 'Honda X-ADV 750', 'Honda', 'Maxi-scooter', '2017 →', 745, false, 3, [6500, 12000], [2017, 2024], 'x-adv', {
  risques: ['Très volé.', 'Utilisé en tout-terrain : jantes et suspensions.', 'Boîte DCT : vérifier les passages.'],
  controles: ['Numéros de série', 'Voile des jantes à rayons', 'Passages de rapports DCT à froid'],
  plus: ['Pack Adventure ou Travel', 'Facture d’origine'],
  forts: ['Concept unique scooter-trail', 'Boîte DCT', 'Revente très rapide'],
  options: ['Version 2021+', 'Coloris Matt Beta Silver', 'Pack Adventure'], alias: ['xadv', 'x adv']
})
m('forza125', 'Honda Forza 125', 'Honda', 'Scooter 125', '2015 →', 125, true, 3, [2500, 5000], [2015, 2024], 'forza 125', {
  risques: ['Usage urbain intensif.', 'Courroie.', 'Plastiques.'],
  controles: ['Facture courroie', 'Bulle électrique', 'Freins'],
  plus: ['Top-case', 'Tablier'],
  forts: ['Permis B + 7 h', 'Bulle électrique', 'Fiable'],
  options: ['Version 2021+'], alias: ['forza125', 'nss125']
})
m('pcx', 'Honda PCX 125', 'Honda', 'Scooter 125', '2010 →', 125, true, 3, [1500, 3500], [2010, 2024], 'pcx 125', {
  risques: ['Usage coursier ou livraison.', 'Kilométrage élevé.', 'Courroie.'],
  controles: ['Traces de support de livraison', 'Courroie', 'Freins'],
  plus: ['Top-case'],
  forts: ['Consommation très faible', 'Fiabilité', 'Facile à revendre'],
  options: ['Version 2021+'], alias: ['pcx125', 'pcx']
})
m('sh125', 'Honda SH 125', 'Honda', 'Scooter 125', '2009 →', 125, true, 3, [1500, 4000], [2009, 2024], 'sh 125', {
  risques: ['Très volé.', 'Usage urbain intensif.', 'Courroie.'],
  controles: ['Numéro de série', 'Courroie', 'Plancher et freins'],
  plus: ['Top-case', 'Tablier'],
  forts: ['Le 125 le plus vendu en France', 'Grandes roues', 'Revente immédiate'],
  options: ['Version Mode', 'Coloris blanc'], alias: ['sh125', 'sh 125i']
})
m('crf300l', 'Honda CRF250L / CRF300L', 'Honda', 'Trail léger', '2013 →', 286, true, 3, [3000, 6000], [2013, 2024], 'crf300l', {
  risques: ['Usage tout-terrain : chutes.', 'Kit chaîne et filtre à air.', 'Plastiques et leviers.'],
  controles: ['Jantes et rayons', 'Filtre à air', 'Bras oscillant'],
  plus: ['Version Rally', 'Protections'],
  forts: ['Trail léger increvable', 'Polyvalent', 'Économique'],
  options: ['Version Rally'], alias: ['crf 300 l', 'crf250l', 'crf 250 l', 'crf300 rally']
})
m('rebel500', 'Honda CMX500 Rebel', 'Honda', 'Custom', '2017 →', 471, true, 3, [4000, 6500], [2017, 2024], 'rebel 500', {
  risques: ['Accessoires custom non homologués.', 'Moto de débutant.', 'Chrome piqué.'],
  controles: ['Homologation des accessoires', 'Kit chaîne', 'Selle'],
  plus: ['Version S Edition', 'Sacoches'],
  forts: ['Custom A2 facile', 'Moteur de CB500', 'Très demandée'],
  options: ['Version S Edition', 'Coloris Mat'], alias: ['rebel500', 'cmx 500', 'cmx500']
})
m('rebel1100', 'Honda CMX1100 Rebel', 'Honda', 'Custom', '2021 →', 1084, false, 2, [7500, 10500], [2021, 2024], 'rebel 1100', {
  risques: ['Accessoires custom.', 'Boîte DCT : vérifier.', 'Usure pneus.'],
  controles: ['Passages DCT', 'Accessoires homologués', 'Kit chaîne'],
  plus: ['Version DCT', 'Version T (bagagerie)'],
  forts: ['Moteur d’Africa Twin', 'Boîte DCT disponible', 'Moderne'],
  options: ['DCT', 'Version T'], alias: ['rebel1100', 'cmx 1100', 'cmx1100']
})
m('vfr800', 'Honda VFR800', 'Honda', 'Routière sportive', '2002 → 2020', 782, false, 2, [3000, 8000], [2002, 2020], 'vfr 800', {
  risques: ['Régulateur de tension (point faible connu).', 'VTEC : passage brutal à 7 000 tr/min.', 'Collecteurs corrodés.'],
  controles: ['Charge batterie moteur tournant', 'Collecteurs', 'Cardan (VFR800X) ou chaîne'],
  plus: ['Valises', 'Régulateur MOSFET remplacé'],
  forts: ['V4 Honda légendaire', 'Fiabilité', 'Sonorité'],
  options: ['VFR800X Crossrunner', 'ABS'], alias: ['vfr800', 'vfr 800 f', 'vfr']
})
m('cb1300', 'Honda CB1300', 'Honda', 'Roadster', '2003 → 2014', 1284, false, 1, [3500, 6500], [2003, 2014], 'cb1300', {
  risques: ['Poids important.', 'Gros kilométrages.', 'Corrosion.'],
  controles: ['Collecteur', 'Suspensions', 'Kit chaîne'],
  plus: ['Version S (semi-carénée)', 'ABS'],
  forts: ['Quatre-cylindres coupleux', 'Fiable', 'Confort'],
  options: ['Version S'], alias: ['cb 1300']
})
m('transalp', 'Honda XL750 Transalp', 'Honda', 'Trail', '2023 →', 755, false, 3, [7500, 10000], [2023, 2025], 'transalp', {
  risques: ['Récente : vérifier la garantie restante.', 'Utilisation tout-terrain.', 'Protections absentes.'],
  controles: ['Jantes à rayons', 'Facture et garantie', 'Kit chaîne'],
  plus: ['Pack Adventure', 'Protections'],
  forts: ['Trail moderne et léger', 'Moteur de Hornet', 'Prix contenu'],
  options: ['Pack Adventure / Touring', 'Coloris Ross White Tricolor'], alias: ['xl750', 'xl 750', 'transalp 750']
})
m('cbr600rr', 'Honda CBR600RR', 'Honda', 'Sportive', '2003 → 2016', 599, false, 2, [4000, 9000], [2003, 2016], 'cbr600rr', {
  risques: ['Usage piste.', 'Régulateur de tension.', 'Chutes maquillées.'],
  controles: ['Cadre et tés', 'Régulateur', 'Pneus (usure de piste)'],
  plus: ['C-ABS', 'Carénages d’origine'],
  forts: ['Sportive précise', 'Fiable', 'Moteur hurleur'],
  options: ['C-ABS', 'Coloris HRC'], alias: ['cbr 600 rr', 'cbr600']
})
m('fireblade', 'Honda CBR1000RR Fireblade', 'Honda', 'Sportive', '2004 →', 999, false, 1, [6000, 18000], [2004, 2024], 'fireblade', {
  risques: ['Usage piste et préparations.', 'Chutes.', 'Entretien coûteux.'],
  controles: ['Cadre et bras', 'Historique d’entretien', 'Électronique'],
  plus: ['Version SP', 'Pièces d’origine'],
  forts: ['Superbike équilibrée', 'Fiabilité Honda', 'Image forte'],
  options: ['Version SP / SP2', 'Coloris HRC Tricolor'], alias: ['cbr1000rr', 'cbr 1000 rr', 'cbr1000']
})

// ---------------------------------------------------------------- Kawasaki
m('ninja400', 'Kawasaki Ninja 400 / Z400', 'Kawasaki', 'Sportive', '2018 →', 399, true, 3, [3500, 6000], [2018, 2024], 'ninja 400', {
  risques: ['Moto de débutant, chutes.', 'Carénages.', 'Kit chaîne.'],
  controles: ['Fixations de carénage', 'Leviers', 'Kit chaîne'],
  plus: ['Carénages d’origine', 'Silencieux homologué'],
  forts: ['La plus performante des A2 natives', 'Légère', 'Revente rapide'],
  options: ['Coloris KRT Edition', 'Z400 roadster'], alias: ['ninja400', 'z400', 'z 400']
})
m('ninja300', 'Kawasaki Ninja 300', 'Kawasaki', 'Sportive', '2013 → 2017', 296, true, 2, [2500, 4000], [2013, 2017], 'ninja 300', {
  risques: ['Moto de débutant.', 'Chutes.', 'Kit chaîne.'],
  controles: ['Carénages', 'Leviers', 'Embrayage'],
  plus: ['ABS'],
  forts: ['Sportive A2 abordable', 'Embrayage anti-dribble', 'Fiable'],
  options: ['ABS', 'Coloris vert'], alias: ['ninja300']
})
m('z750', 'Kawasaki Z750', 'Kawasaki', 'Roadster', '2004 → 2012', 748, false, 2, [2500, 4500], [2004, 2012], 'z750', {
  risques: ['Régulateur de tension.', 'Kilométrages élevés.', 'Corrosion du collecteur.'],
  controles: ['Charge batterie', 'Collecteur', 'Kit chaîne'],
  plus: ['ABS', 'Version R'],
  forts: ['Quatre-cylindres pas cher', 'Fiable', 'Facile à revendre'],
  options: ['Version R (2011+)', 'ABS'], alias: ['z 750', 'z750r']
})
m('z800', 'Kawasaki Z800', 'Kawasaki', 'Roadster', '2013 → 2016', 806, false, 2, [3500, 5500], [2013, 2016], 'z800', {
  risques: ['Poids élevé.', 'Suspensions sommaires.', 'Version A2 (Z800e) bridée.'],
  controles: ['Charge batterie', 'Amortisseur', 'Kit chaîne'],
  plus: ['ABS', 'Silencieux homologué'],
  forts: ['Moteur coupleux', 'Prix bas', 'Look agressif'],
  options: ['ABS', 'Z800e A2'], alias: ['z 800', 'z800e']
})
m('z1000', 'Kawasaki Z1000', 'Kawasaki', 'Roadster', '2007 → 2020', 1043, false, 2, [4000, 9000], [2007, 2020], 'z1000', {
  risques: ['Chauffe en ville.', 'Usage sportif.', 'Consommation.'],
  controles: ['Ventilateur', 'Traces de chute', 'Kit chaîne'],
  plus: ['Version R (Öhlins, Brembo)', 'ABS'],
  forts: ['Quatre-cylindres musclé', 'Look Sugomi', 'Fiable'],
  options: ['Version R Edition'], alias: ['z 1000']
})
m('z1000sx', 'Kawasaki Z1000SX / Ninja 1000SX', 'Kawasaki', 'Routière sportive', '2011 →', 1043, false, 2, [5000, 12000], [2011, 2024], 'z1000sx', {
  risques: ['Gros kilométrages.', 'Valises arrachées.', 'Bulle.'],
  controles: ['Platines de valises', 'Kit chaîne', 'Électronique'],
  plus: ['Valises d’origine', 'Version Tourer'],
  forts: ['Sport-GT efficace', 'Fiable', 'Moteur souple'],
  options: ['Version Tourer', 'Version Performance'], alias: ['ninja 1000sx', 'ninja 1000 sx', 'z 1000 sx']
})
m('versys1000', 'Kawasaki Versys 1000', 'Kawasaki', 'Trail routier', '2012 →', 1043, false, 2, [5000, 13000], [2012, 2024], 'versys 1000', {
  risques: ['Gros kilométrages.', 'Valises.', 'Consommation.'],
  controles: ['Kit chaîne', 'Bagagerie', 'Électronique'],
  plus: ['Version Grand Tourer / SE', 'Valises'],
  forts: ['Quatre-cylindres confortable', 'Fiable', 'Bien équipée'],
  options: ['Version SE (suspensions électroniques)'], alias: ['versys1000']
})
m('er6', 'Kawasaki ER-6n / ER-6f', 'Kawasaki', 'Roadster', '2006 → 2016', 649, true, 3, [2000, 4000], [2006, 2016], 'er-6', {
  risques: ['Moto d’école.', 'Régulateur de tension.', 'Chutes.'],
  controles: ['Charge batterie', 'Leviers', 'Kit chaîne'],
  plus: ['ABS'],
  forts: ['Bicylindre A2 fiable', 'Prix bas', 'Facile'],
  options: ['ER-6f carénée', 'ABS'], alias: ['er6', 'er6n', 'er6f', 'er 6']
})
m('vulcans', 'Kawasaki Vulcan S', 'Kawasaki', 'Custom', '2015 →', 649, true, 2, [4000, 6500], [2015, 2024], 'vulcan s', {
  risques: ['Moto de débutant.', 'Accessoires.', 'Pneus.'],
  controles: ['Kit chaîne', 'Accessoires homologués', 'Selle'],
  plus: ['Version Café', 'Sacoches'],
  forts: ['Custom A2 réglable (Ergo-Fit)', 'Moteur d’ER-6', 'Fiable'],
  options: ['Version Café'], alias: ['vulcans', 'vulcan 650']
})
m('z900rs', 'Kawasaki Z900RS', 'Kawasaki', 'Néo-rétro', '2018 →', 948, false, 3, [8000, 12500], [2018, 2024], 'z900rs', {
  risques: ['Personnalisations.', 'Prix élevé à l’achat.', 'Peinture et chromes.'],
  controles: ['Peinture du réservoir', 'Accessoires', 'Kit chaîne'],
  plus: ['Version Café', 'Coloris Candytone'],
  forts: ['Néo-rétro très demandé', 'Cote haute', 'Quatre-cylindres doux'],
  options: ['Coloris Candytone Brown/Orange', 'Version SE (Öhlins)', 'Version Café'], alias: ['z900 rs', 'z 900 rs']
})
m('zx6r', 'Kawasaki ZX-6R', 'Kawasaki', 'Sportive', '2007 →', 636, false, 2, [4500, 11000], [2007, 2024], 'zx-6r', {
  risques: ['Usage piste.', 'Chutes.', 'Régulateur.'],
  controles: ['Cadre et tés', 'Usure pneus', 'Régulateur'],
  plus: ['Carénages d’origine', 'Quickshifter'],
  forts: ['Supersport 636 coupleuse', 'Encore produite', 'Efficace'],
  options: ['Coloris KRT'], alias: ['zx6r', 'zx 6r', 'zx-6', 'ninja zx-6r']
})

// ---------------------------------------------------------------- Suzuki
m('gsxs1000', 'Suzuki GSX-S1000', 'Suzuki', 'Roadster', '2015 →', 999, false, 2, [5500, 11000], [2015, 2024], 'gsx-s1000', {
  risques: ['Injection sèche (premiers modèles).', 'Usage sportif.', 'Kit chaîne.'],
  controles: ['Traces de chute', 'Kit chaîne', 'Électronique'],
  plus: ['Version F carénée', 'Quickshifter (2021+)'],
  forts: ['Moteur de GSX-R K5', 'Prix bas pour la puissance', 'Fiable'],
  options: ['GSX-S1000GT', 'Version 2021+'], alias: ['gsx s 1000', 'gsxs1000', 'gsx-s 1000', 'gsx-s1000f']
})
m('vstrom1000', 'Suzuki V-Strom 1000 / 1050', 'Suzuki', 'Trail', '2014 →', 1037, false, 2, [6000, 12500], [2014, 2024], 'v-strom 1050', {
  risques: ['Gros kilométrages.', 'Valises.', 'Consommation.'],
  controles: ['Kit chaîne', 'Bagagerie', 'Électronique'],
  plus: ['Version XT', 'Valises'],
  forts: ['V-twin coupleux', 'Fiabilité', 'Confort'],
  options: ['Version XT / DE'], alias: ['v strom 1000', 'vstrom 1000', 'v-strom 1000', 'dl1000', 'v strom 1050', 'vstrom 1050']
})
m('bandit', 'Suzuki Bandit 650 / 1250', 'Suzuki', 'Roadster', '2005 → 2016', 1255, false, 2, [2000, 5000], [2005, 2016], 'bandit', {
  risques: ['Gros kilométrages.', 'Corrosion.', 'Suspensions molles.'],
  controles: ['Collecteur', 'Kit chaîne', 'Amortisseur'],
  plus: ['ABS', 'Version S semi-carénée'],
  forts: ['Increvable', 'Couple (1250)', 'Prix bas'],
  options: ['Version S', 'ABS'], alias: ['gsf650', 'gsf1250', 'gsf 650', 'gsf 1250', 'bandit 650', 'bandit 1250']
})
m('gladius', 'Suzuki SFV650 Gladius', 'Suzuki', 'Roadster', '2009 → 2015', 645, true, 2, [2200, 3800], [2009, 2015], 'gladius', {
  risques: ['Moto d’école.', 'Chutes.', 'Kit chaîne.'],
  controles: ['Leviers', 'Kit chaîne', 'Régulateur'],
  plus: ['ABS'],
  forts: ['V-twin de SV650', 'A2', 'Prix bas'],
  options: ['ABS'], alias: ['sfv650', 'sfv 650']
})
m('gsr600', 'Suzuki GSR 600', 'Suzuki', 'Roadster', '2006 → 2011', 599, false, 2, [2000, 3500], [2006, 2011], 'gsr 600', {
  risques: ['Kilométrages élevés.', 'Régulateur.', 'Corrosion.'],
  controles: ['Charge batterie', 'Kit chaîne', 'Collecteur'],
  plus: ['ABS'],
  forts: ['Moteur de GSX-R', 'Prix bas', 'Look'],
  options: ['ABS'], alias: ['gsr600']
})
m('gsxr600', 'Suzuki GSX-R 600 / 750', 'Suzuki', 'Sportive', '2006 →', 750, false, 2, [4000, 10000], [2006, 2022], 'gsx-r', {
  risques: ['Usage piste.', 'Stator et régulateur (point faible).', 'Chutes.'],
  controles: ['Charge batterie', 'Cadre et tés', 'Pneus'],
  plus: ['Carénages d’origine'],
  forts: ['Référence sportive', 'GSX-R 750 unique', 'Pièces nombreuses'],
  options: ['Coloris bleu/blanc'], alias: ['gsxr', 'gsx r', 'gsxr600', 'gsxr750', 'gsx-r600', 'gsx-r750']
})
m('gsxr1000', 'Suzuki GSX-R 1000', 'Suzuki', 'Sportive', '2005 →', 999, false, 1, [5000, 14000], [2005, 2022], 'gsx-r 1000', {
  risques: ['Usage piste et préparation.', 'Stator et régulateur.', 'Chutes.'],
  controles: ['Cadre', 'Charge batterie', 'Historique'],
  plus: ['Version R (2017+)'],
  forts: ['Mythe sportif', 'K5-K6 recherchées', 'Puissance'],
  options: ['Version R', 'Millésimes K5/K6'], alias: ['gsxr1000', 'gsx-r1000', 'gsx r 1000']
})
m('burgman', 'Suzuki Burgman 400', 'Suzuki', 'Maxi-scooter', '2007 →', 400, true, 2, [2500, 6000], [2007, 2024], 'burgman 400', {
  risques: ['Courroie et variateur.', 'Usage quotidien.', 'Plastiques.'],
  controles: ['Facture courroie', 'Freins', 'Batterie'],
  plus: ['Top-case', 'Tablier'],
  forts: ['Confort et coffre', 'Fiable', 'A2'],
  options: ['ABS'], alias: ['burgman400', 'an400']
})

// ---------------------------------------------------------------- BMW
m('f900r', 'BMW F 900 R / XR', 'BMW', 'Roadster', '2020 →', 895, false, 2, [6500, 10500], [2020, 2024], 'f 900 r', {
  risques: ['Options très variables d’un exemplaire à l’autre.', 'Électronique.', 'Vibrations.'],
  controles: ['Liste des options sur la facture', 'Électronique sans défaut', 'Kit chaîne'],
  plus: ['Pack Confort / Dynamic', 'Valises (XR)'],
  forts: ['Bicylindre BMW moderne', 'Électronique complète', 'Version 95 ch bridable A2'],
  options: ['Pack Confort', 'Pack Dynamic', 'F 900 XR (routière)'], alias: ['f900r', 'f900xr', 'f 900 xr', 'f900 r']
})
m('f800', 'BMW F 800 R / GS / GT', 'BMW', 'Roadster / trail', '2009 → 2019', 798, false, 2, [3500, 7500], [2009, 2019], 'f 800', {
  risques: ['Pompe à eau (fuite).', 'Vibrations.', 'Courroie (GT/ST) ou chaîne.'],
  controles: ['Fuite au trou témoin de pompe à eau', 'Courroie ou chaîne', 'Électronique'],
  plus: ['Pack Confort', 'Valises'],
  forts: ['Sobre', 'Facile', 'BMW à prix abordable'],
  options: ['F 800 GS Adventure', 'Pack Confort'], alias: ['f800r', 'f800gs', 'f800gt', 'f 800 gs', 'f 800 r', 'f700gs', 'f 700 gs']
})
m('g310', 'BMW G 310 R / GS', 'BMW', 'Roadster A2', '2016 →', 313, true, 2, [2800, 5000], [2016, 2024], 'g 310', {
  risques: ['Finition inégale (premiers modèles).', 'Moto de débutant.', 'Rappels constructeur.'],
  controles: ['Rappels effectués', 'Kit chaîne', 'Leviers'],
  plus: ['Version GS (trail)'],
  forts: ['BMW accessible A2', 'Légère', 'Économique'],
  options: ['G 310 GS'], alias: ['g310r', 'g310gs', 'g 310 r', 'g 310 gs']
})
m('rninet', 'BMW R nineT', 'BMW', 'Néo-rétro', '2014 →', 1170, false, 3, [9000, 15000], [2014, 2024], 'r nine t', {
  risques: ['Personnalisations lourdes.', 'Cardan.', 'Prix élevé.'],
  controles: ['Fuite au cardan', 'Accessoires homologués', 'Historique BMW'],
  plus: ['Pièces d’origine', 'Version Option 719'],
  forts: ['Boxer refroidi air/huile', 'Cote très stable', 'Variantes (Pure, Scrambler, Urban G/S)'],
  options: ['Option 719', 'Version Racer / Urban G/S'], alias: ['rninet', 'r ninet', 'nine t', 'ninet']
})
m('s1000r', 'BMW S 1000 R / RR', 'BMW', 'Sportive / roadster', '2010 →', 999, false, 2, [7000, 18000], [2010, 2024], 's 1000', {
  risques: ['Usage piste.', 'Entretien coûteux.', 'Chutes.'],
  controles: ['Cadre', 'Historique BMW', 'Électronique'],
  plus: ['Pack M', 'Pack Race / Dynamic'],
  forts: ['Puissance', 'Électronique de pointe', 'Image'],
  options: ['Pack M (jantes carbone)', 'Coloris Motorsport'], alias: ['s1000r', 's1000rr', 's 1000 r', 's 1000 rr']
})
m('rt', 'BMW R 1200 RT / R 1250 RT', 'BMW', 'Grand tourisme', '2014 →', 1254, false, 2, [8000, 17000], [2014, 2024], 'r 1250 rt', {
  risques: ['Gros kilométrages.', 'Cardan.', 'Électronique.'],
  controles: ['Fuite au cardan', 'Historique BMW', 'Valises'],
  plus: ['Pack Confort / Touring', 'Audio'],
  forts: ['Référence grand tourisme', 'Confort', 'Fiable (LC)'],
  options: ['Pack Touring', 'ESA', 'Coloris Option 719'], alias: ['r1250rt', 'r1200rt', 'r 1200 rt', '1250 rt', '1200 rt']
})
m('gsa', 'BMW R 1200 / 1250 GS Adventure', 'BMW', 'Trail', '2014 →', 1254, false, 2, [10000, 20000], [2014, 2024], 'gs adventure', {
  risques: ['Utilisation tout-terrain.', 'Cardan.', 'Poids.'],
  controles: ['Jantes à rayons', 'Fuite au cardan', 'Crash-bars'],
  plus: ['Valises aluminium', 'Pack Confort'],
  forts: ['Le trail baroudeur de référence', 'Grand réservoir', 'Cote haute'],
  options: ['Coloris Trophy / Rallye', 'Pack Touring'], alias: ['gsa', 'gs adv', '1250 gsa', '1200 gsa']
})

// ---------------------------------------------------------------- KTM / Husqvarna
m('duke125', 'KTM 125 Duke', 'KTM', 'Roadster 125', '2011 →', 125, true, 3, [2200, 4500], [2011, 2024], '125 duke', {
  risques: ['Jeune conducteur.', 'Débridage.', 'Fiabilité électrique.'],
  controles: ['Échappement et boîtier d’origine', 'Kit chaîne', 'Électronique'],
  plus: ['Échappement d’origine'],
  forts: ['125 la plus sportive', 'Look KTM', 'Équipement'],
  options: ['Version 2017+'], alias: ['duke 125', 'duke125']
})
m('duke390', 'KTM 390 Duke', 'KTM', 'Roadster', '2013 →', 373, true, 3, [3000, 5500], [2013, 2024], '390 duke', {
  risques: ['Fiabilité électrique.', 'Chutes.', 'Vibrations.'],
  controles: ['Électronique', 'Kit chaîne', 'Leviers'],
  plus: ['Quickshifter'],
  forts: ['A2 vive', 'Légère', 'Équipée'],
  options: ['Version 2017+ (TFT)'], alias: ['duke 390', 'duke390']
})
m('adv390', 'KTM 390 Adventure', 'KTM', 'Trail', '2020 →', 373, true, 3, [4000, 6500], [2020, 2024], '390 adventure', {
  risques: ['Tout-terrain.', 'Électronique.', 'Chutes.'],
  controles: ['Jantes', 'Kit chaîne', 'Protections'],
  plus: ['Protections', 'Jantes à rayons'],
  forts: ['Trail A2 léger', 'Électronique', 'Polyvalent'],
  options: ['Version SW (rayons)'], alias: ['390 adv', 'adventure 390']
})
m('duke690', 'KTM 690 Duke', 'KTM', 'Roadster', '2008 → 2019', 690, true, 2, [3500, 7000], [2008, 2019], '690 duke', {
  risques: ['Monocylindre : vibrations.', 'Pompe à essence.', 'Entretien à respecter.'],
  controles: ['Démarrage à chaud', 'Pompe à essence', 'Historique'],
  plus: ['Version R'],
  forts: ['Monocylindre le plus puissant', 'Léger', 'Version A2'],
  options: ['Version R'], alias: ['duke 690', 'duke690']
})
m('adv890', 'KTM 790 / 890 Adventure', 'KTM', 'Trail', '2019 →', 889, false, 2, [8000, 12500], [2019, 2024], '890 adventure', {
  risques: ['Tout-terrain.', 'Réservoirs bas exposés.', 'Électronique.'],
  controles: ['Réservoirs', 'Jantes', 'Protections'],
  plus: ['Version R', 'Pack Rally'],
  forts: ['Trail tout-terrain efficace', 'Léger', 'Électronique'],
  options: ['Version R', 'Pack Tech'], alias: ['790 adventure', '790 adv', '890 adv', 'adventure 790', 'adventure 890']
})
m('superduke', 'KTM 1290 Super Duke R', 'KTM', 'Roadster', '2014 →', 1301, false, 2, [8500, 16000], [2014, 2024], 'super duke', {
  risques: ['Puissance brutale.', 'Entretien coûteux.', 'Usage sportif.'],
  controles: ['Historique KTM', 'Traces de chute', 'Électronique'],
  plus: ['Pack Tech', 'Silencieux Akrapovič'],
  forts: ['« The Beast »', 'Électronique', 'Image'],
  options: ['Version EVO', 'Version GT'], alias: ['1290 super duke', 'superduke', 'super duke r', '1290 sd']
})
m('superadv', 'KTM 1290 Super Adventure', 'KTM', 'Trail', '2015 →', 1301, false, 2, [9000, 17000], [2015, 2024], 'super adventure', {
  risques: ['Électronique complexe.', 'Entretien.', 'Poids.'],
  controles: ['Historique KTM', 'Électronique', 'Bagagerie'],
  plus: ['Pack Tech', 'Valises'],
  forts: ['Trail très puissant', 'Équipé', 'Confort'],
  options: ['Version S / R'], alias: ['1290 super adventure', '1290 adventure', '1290 sa']
})
m('svartpilen', 'Husqvarna Svartpilen / Vitpilen 401', 'Husqvarna', 'Néo-rétro', '2018 →', 373, true, 2, [3200, 5500], [2018, 2024], 'svartpilen', {
  risques: ['Électronique KTM.', 'Ergonomie (Vitpilen).', 'Chutes.'],
  controles: ['Électronique', 'Kit chaîne', 'Leviers'],
  plus: ['Accessoires d’origine'],
  forts: ['Design unique', 'A2', 'Légère'],
  options: ['Svartpilen 401', 'Vitpilen 401'], alias: ['vitpilen', 'svartpilen 401', 'vitpilen 401']
})

// ---------------------------------------------------------------- Triumph
m('trident', 'Triumph Trident 660', 'Triumph', 'Roadster', '2021 →', 660, true, 3, [5500, 7800], [2021, 2024], 'trident 660', {
  risques: ['Récente : garantie restante.', 'Moto de jeune permis.', 'Accessoires.'],
  controles: ['Facture', 'Kit chaîne', 'Leviers'],
  plus: ['Quickshifter', 'Kit A2'],
  forts: ['Trois-cylindres A2', 'Design', 'Équipée'],
  options: ['Coloris Triumph Performance Yellow'], alias: ['trident']
})
m('tigersport660', 'Triumph Tiger Sport 660', 'Triumph', 'Routière', '2022 →', 660, true, 3, [6500, 8800], [2022, 2024], 'tiger sport 660', {
  risques: ['Récente.', 'Bagagerie.', 'Accessoires.'],
  controles: ['Facture', 'Kit chaîne', 'Valises'],
  plus: ['Valises d’origine'],
  forts: ['Routière A2', 'Trois-cylindres', 'Confort'],
  options: ['Valises'], alias: ['tiger 660']
})
m('tiger800', 'Triumph Tiger 800 / 900', 'Triumph', 'Trail', '2011 →', 888, false, 2, [5000, 13000], [2011, 2024], 'tiger 900', {
  risques: ['Régulateur de tension (800).', 'Électronique.', 'Tout-terrain.'],
  controles: ['Charge batterie', 'Jantes', 'Kit chaîne'],
  plus: ['Version XC / Rally', 'Valises'],
  forts: ['Trois-cylindres souple', 'Confort', 'Polyvalent'],
  options: ['Version Rally Pro / GT Pro'], alias: ['tiger 800', 'tiger800', 'tiger900']
})
m('bonneville', 'Triumph Bonneville T100 / T120', 'Triumph', 'Néo-rétro', '2016 →', 1200, false, 3, [6500, 11000], [2016, 2024], 'bonneville', {
  risques: ['Accessoires.', 'Chromes.', 'Poids.'],
  controles: ['Accessoires homologués', 'Chromes et peinture', 'Historique'],
  plus: ['Accessoires Triumph', 'Sacoches'],
  forts: ['Icône rétro', 'Cote stable', 'Couple'],
  options: ['T120 Black', 'Coloris bicolores'], alias: ['t100', 't120', 'bonneville t100', 'bonneville t120']
})
m('streettwin', 'Triumph Street Twin / Speed Twin 900', 'Triumph', 'Néo-rétro', '2016 →', 900, true, 3, [5500, 8500], [2016, 2024], 'street twin', {
  risques: ['Accessoires.', 'Moto de débutant.', 'Chromes.'],
  controles: ['Accessoires', 'Kit chaîne', 'Bridage A2'],
  plus: ['Accessoires Triumph'],
  forts: ['Rétro A2', 'Couple', 'Facile'],
  options: ['Speed Twin 900', 'Version Gold Line'], alias: ['streettwin', 'speed twin 900', 'scrambler 900']
})
m('speedtriple', 'Triumph Speed Triple 1050 / 1200', 'Triumph', 'Roadster', '2011 →', 1160, false, 2, [5500, 15000], [2011, 2024], 'speed triple', {
  risques: ['Usage sportif.', 'Régulateur.', 'Entretien.'],
  controles: ['Charge batterie', 'Traces de chute', 'Historique'],
  plus: ['Version R / RS'],
  forts: ['Trois-cylindres mythique', 'Caractère', 'Image'],
  options: ['Version RS'], alias: ['speedtriple', 'speed triple 1050', 'speed triple 1200']
})

// ---------------------------------------------------------------- Ducati
m('monster', 'Ducati Monster 797 / 821 / 937', 'Ducati', 'Roadster', '2014 →', 937, false, 3, [5500, 11000], [2014, 2024], 'ducati monster', {
  risques: ['Courroies de distribution (tous les 2 ans / 15-30 000 km).', 'Entretien Desmo coûteux.', 'Chaleur.'],
  controles: ['Facture du dernier « Desmo Service »', 'Date des courroies', 'Électronique'],
  plus: ['Version +', 'Silencieux Termignoni'],
  forts: ['Icône Ducati', 'Design', 'Version 797 accessible'],
  options: ['Version + (saute-vent)', 'Coloris rouge Ducati', 'Version SP'], alias: ['monster 797', 'monster 821', 'monster 937', 'monster 1200', 'monster 696', 'monster 796']
})
m('multistrada', 'Ducati Multistrada 950 / 1200 / 1260 / V4', 'Ducati', 'Trail routier', '2010 →', 1262, false, 2, [6500, 18000], [2010, 2024], 'multistrada', {
  risques: ['Entretien Desmo très coûteux (1200/1260).', 'Électronique.', 'Courroies.'],
  controles: ['Factures Desmo Service', 'Électronique', 'Valises'],
  plus: ['Version S (Skyhook)', 'Pack Touring'],
  forts: ['Polyvalente et puissante', 'Électronique', 'V4 : entretien espacé'],
  options: ['Version S', 'Pack Touring / Urban'], alias: ['multistrada 950', 'multistrada 1200', 'multistrada 1260', 'multistrada v4', 'multistrada v2']
})
m('hypermotard', 'Ducati Hypermotard 821 / 939 / 950', 'Ducati', 'Supermotard', '2013 →', 937, false, 2, [6000, 12000], [2013, 2024], 'hypermotard', {
  risques: ['Usage sportif (wheelings).', 'Courroies.', 'Chaleur.'],
  controles: ['Factures Desmo', 'Traces de chute', 'Kit chaîne'],
  plus: ['Version SP', 'Silencieux Termignoni'],
  forts: ['Fun', 'Léger', 'Caractère'],
  options: ['Version SP'], alias: ['hypermotard 939', 'hypermotard 950', 'hypermotard 821', 'hyperstrada']
})
m('panigale', 'Ducati Panigale 899 / 959 / V2', 'Ducati', 'Sportive', '2014 →', 955, false, 2, [8000, 15000], [2014, 2024], 'panigale', {
  risques: ['Usage piste.', 'Entretien Desmo.', 'Chaleur.'],
  controles: ['Factures', 'Traces de chute', 'Électronique'],
  plus: ['Pièces d’origine', 'Ligne Akrapovič'],
  forts: ['Design', 'Électronique', 'Image Ducati'],
  options: ['Coloris rouge', 'Version Corse'], alias: ['panigale 899', 'panigale 959', 'panigale v2']
})

// ---------------------------------------------------------------- Autres marques
m('sportster', 'Harley-Davidson Sportster 883 / 1200', 'Harley-Davidson', 'Custom', '2004 → 2021', 1202, false, 3, [5000, 9500], [2004, 2021], 'sportster', {
  risques: ['Personnalisations non homologuées (échappements).', 'Vibrations.', 'Électricité.'],
  controles: ['Homologation échappement', 'Fuites d’huile', 'Courroie'],
  plus: ['Échappement d’origine fourni', 'Accessoires Harley'],
  forts: ['Icône', 'Cote stable', 'Forte demande'],
  options: ['Iron 883', 'Forty-Eight', 'Roadster'], alias: ['883', 'sportster 883', 'sportster 1200', 'iron 883', 'forty eight', 'forty-eight']
})
m('softail', 'Harley-Davidson Softail / Street Bob', 'Harley-Davidson', 'Custom', '2018 →', 1746, false, 2, [10000, 18000], [2018, 2024], 'street bob', {
  risques: ['Personnalisations coûteuses.', 'Échappements non homologués.', 'Poids.'],
  controles: ['Homologations', 'Fuites', 'Historique'],
  plus: ['Accessoires Harley', 'Stage 1 déclaré'],
  forts: ['Moteur Milwaukee-Eight', 'Image', 'Cote'],
  options: ['Fat Bob', 'Low Rider S'], alias: ['softail', 'fat bob', 'low rider', 'fatboy', 'fat boy']
})
m('interceptor', 'Royal Enfield Interceptor / Continental GT 650', 'Royal Enfield', 'Néo-rétro', '2019 →', 648, true, 3, [4000, 6000], [2019, 2024], 'interceptor 650', {
  risques: ['Corrosion de la visserie.', 'Électricité.', 'Finition.'],
  controles: ['Corrosion', 'Connecteurs électriques', 'Chromes'],
  plus: ['Accessoires d’origine'],
  forts: ['Prix bas', 'Style rétro', 'A2'],
  options: ['Coloris Orange Crush / Baker Express', 'Continental GT'], alias: ['interceptor', 'continental gt', 'int 650']
})
m('himalayan', 'Royal Enfield Himalayan', 'Royal Enfield', 'Trail', '2018 →', 411, true, 2, [3200, 5500], [2018, 2024], 'himalayan', {
  risques: ['Corrosion.', 'Électricité.', 'Puissance limitée.'],
  controles: ['Corrosion', 'Électricité', 'Kit chaîne'],
  plus: ['Protections', 'Bagagerie'],
  forts: ['Simple et robuste', 'Prix bas', 'A2'],
  options: ['Himalayan 450 (2024+)'], alias: ['himalayan 411', 'himalayan 450']
})
m('classic350', 'Royal Enfield Classic / Meteor 350', 'Royal Enfield', 'Rétro', '2021 →', 349, true, 2, [3000, 4800], [2021, 2024], 'classic 350', {
  risques: ['Corrosion.', 'Finition.', 'Freins.'],
  controles: ['Corrosion', 'Électricité', 'Freins'],
  plus: ['Accessoires'],
  forts: ['Charme rétro', 'Prix bas', 'A2'],
  options: ['Meteor 350', 'Coloris Chrome'], alias: ['meteor 350', 'classic350', 'hunter 350']
})
m('rs660', 'Aprilia RS 660 / Tuono 660', 'Aprilia', 'Sportive', '2021 →', 659, true, 3, [7500, 10500], [2021, 2024], 'rs 660', {
  risques: ['Récente : garantie.', 'Électronique.', 'Chutes.'],
  controles: ['Facture', 'Traces de chute', 'Électronique'],
  plus: ['Quickshifter', 'Version Factory'],
  forts: ['Électronique de pointe', 'A2 possible', 'Design'],
  options: ['Tuono 660', 'Coloris Acid Gold'], alias: ['rs660', 'tuono 660', 'tuono660']
})
m('tuonov4', 'Aprilia Tuono V4', 'Aprilia', 'Roadster', '2011 →', 1077, false, 2, [8000, 16000], [2011, 2024], 'tuono v4', {
  risques: ['Consommation.', 'Entretien.', 'Usage sportif.'],
  controles: ['Historique', 'Électronique', 'Traces de chute'],
  plus: ['Version Factory'],
  forts: ['V4 envoûtant', 'Électronique', 'Efficacité'],
  options: ['Version Factory'], alias: ['tuono', 'tuonov4', 'tuono 1100']
})
m('shiver', 'Aprilia Shiver 750 / 900', 'Aprilia', 'Roadster', '2008 → 2020', 896, false, 2, [3000, 7000], [2008, 2020], 'shiver', {
  risques: ['Ride-by-wire (bugs premiers modèles).', 'Électronique.', 'Revente plus lente.'],
  controles: ['Électronique', 'Kit chaîne', 'Historique'],
  plus: ['ABS'],
  forts: ['V-twin', 'Prix bas', 'Design italien'],
  options: ['Dorsoduro (supermotard)'], alias: ['shiver 750', 'shiver 900', 'dorsoduro']
})
m('v7', 'Moto Guzzi V7', 'Moto Guzzi', 'Rétro', '2012 →', 853, true, 2, [4500, 8000], [2012, 2024], 'guzzi v7', {
  risques: ['Cardan.', 'Électricité.', 'Corrosion.'],
  controles: ['Cardan', 'Électricité', 'Chromes'],
  plus: ['Accessoires'],
  forts: ['Charme italien', 'Cardan', 'A2'],
  options: ['V7 Stone / Special'], alias: ['v7 stone', 'v7 special', 'v7 iii', 'v7iii']
})
m('v85tt', 'Moto Guzzi V85 TT', 'Moto Guzzi', 'Trail', '2019 →', 853, false, 2, [7500, 10500], [2019, 2024], 'v85 tt', {
  risques: ['Cardan.', 'Électronique.', 'Tout-terrain.'],
  controles: ['Cardan', 'Jantes', 'Historique'],
  plus: ['Version Travel', 'Valises'],
  forts: ['Trail rétro', 'Cardan', 'Confort'],
  options: ['Version Travel', 'Coloris bicolores'], alias: ['v85tt', 'v85']
})
m('trk502', 'Benelli TRK 502', 'Benelli', 'Trail', '2017 →', 500, true, 2, [3000, 5500], [2017, 2024], 'trk 502', {
  risques: ['Finition.', 'Poids.', 'Électricité.'],
  controles: ['Corrosion', 'Électricité', 'Kit chaîne'],
  plus: ['Version X', 'Valises'],
  forts: ['Prix bas', 'Équipée', 'A2'],
  options: ['Version X (rayons)'], alias: ['trk502', 'trk 502 x']
})
m('mp3', 'Piaggio MP3 400 / 500', 'Piaggio', 'Scooter 3 roues', '2009 →', 493, false, 3, [3000, 8500], [2009, 2024], 'mp3', {
  risques: ['Système d’inclinaison et de blocage (coûteux).', 'Usure du train avant.', 'Courroie.'],
  controles: ['Blocage du train avant à l’arrêt', 'Jeu dans le train avant', 'Facture courroie'],
  plus: ['Version LT (permis B)', 'Top-case'],
  forts: ['Conduisible avec le permis B (versions LT)', 'Stabilité', 'Très recherché'],
  options: ['Version LT / HPE', 'Version Sport'], alias: ['mp3 500', 'mp3 400', 'piaggio mp3']
})
m('nmax', 'Yamaha NMAX 125', 'Yamaha', 'Scooter 125', '2015 →', 125, true, 3, [1600, 3500], [2015, 2024], 'nmax', {
  risques: ['Livraison et coursiers.', 'Courroie.', 'Kilométrage.'],
  controles: ['Traces de support', 'Courroie', 'Freins'],
  plus: ['Top-case'],
  forts: ['Économique', 'Fiable', 'Revente facile'],
  options: ['Version Tech Max'], alias: ['n max', 'n-max', 'nmax 125']
})

/** Les 20 modèles de départ, puis le reste du catalogue. */
export const CATALOGUE: FicheModele[] = [...MODELES_INITIAUX, ...NOUVEAUX.filter((n) => !MODELES_INITIAUX.some((x) => x.id === n.id))]

export const complementDe = (id: string | null | undefined): Complement | undefined => (id ? COMPLEMENTS[id] : undefined)
export const ficheCatalogue = (id: string | null | undefined): FicheModele | undefined => (id ? CATALOGUE.find((x) => x.id === id) : undefined)
/** Termes qui désignent le modèle dans un titre d'annonce. */
export const termesDe = (m: { id: string; recherche: string }) => [m.recherche, ...(COMPLEMENTS[m.id]?.alias ?? [])]

/** Les modèles de l'équipe, complétés par ceux du catalogue qu'elle n'a pas encore (non suivis). */
export function avecCatalogue(modeles: Modele[]): Modele[] {
  const connus = new Set(modeles.map((m) => m.id))
  return [...modeles, ...CATALOGUE.filter((f) => !connus.has(f.id)).map((f) => ({ ...f, suivi: false, cote_relevee: null, maj_le: null, maj_par: null }))]
}
