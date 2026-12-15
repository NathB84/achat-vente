# Achat-Vente

Application d'achat-revente de motos d'occasion, pour Mac et Windows, partagée entre associés :
recherche Leboncoin et AutoScout24 préfiltrée, fiches modèles, analyse d'annonce et calcul de marge, base d'annonces
(historique réel du marché), suivi des motos de l'achat à la revente, carte grise, méthode.

## Comment ça marche
- Les données sont dans une base **Supabase** commune (PostgreSQL hébergé, offre gratuite). Tout ce qu'un associé enregistre
  apparaît en direct chez l'autre (annonces, motos, modèles, recherches lancées, hypothèses de calcul). Le tableau de bord affiche le fil d'activité.
- Seuls les membres de l'équipe voient les données (règles d'accès dans `supabase/schema.sql`). Le premier compte créé devient membre ;
  il ajoute ses associés dans **Réglages › Équipe**. Un associé ne peut pas modifier l'application elle-même.
- La base d'annonces ne s'efface jamais toute seule : une annonce disparue passe « vendue » ou « retirée » avec la date, et chaque
  changement de prix est conservé. **Prix du marché** en tire les médianes, le délai de vente et le recalage des cotes.
- Pas de collecte automatique sur Leboncoin (interdite et bloquée) : la fenêtre Leboncoin de l'application lit seulement l'annonce affichée,
  quand on clique sur « Enregistrer cette annonce ».

## Mise en place de la base (une seule fois)
1. Créer un compte sur https://supabase.com puis **New project** : nom `achat-vente`, région **West EU (Paris)**, mot de passe généré (à garder).
2. **SQL Editor › New query** : coller tout `supabase/schema.sql`, puis **Run**. (Relançable sans risque.)
3. **Authentication › Sign In / Providers › Email** : désactiver **Confirm email**.
4. **Project Settings › API Keys** : l'adresse du projet et la clé publique (*publishable* ou *anon*) vont dans `src/shared/connexion.ts`
   (elles ne donnent accès à rien sans compte membre).
5. Pour les mises à jour Windows : dans le dépôt GitHub, **Settings › Secrets and variables › Actions**, créer `SUPABASE_URL` (adresse du projet)
   et `SUPABASE_SERVICE_KEY` (clé **secret** / *service_role* de Supabase, à ne jamais mettre ailleurs).

Offre gratuite : 500 Mo de données, projet mis en pause après 7 jours sans aucune utilisation (on le relance d'un clic dans Supabase).

## Installer
- **Mac** : `npm run installer` (construit et copie dans /Applications) ; `npm run dmg` fabrique `dist/Achat-Vente-x.y.z.dmg`.
- **Windows** : l'installeur `Achat-Vente-Setup-x.y.z.exe` est fabriqué par GitHub (onglet **Actions**, ou la page **Releases** du dépôt)
  à chaque étiquette `vX.Y.Z`. Windows peut afficher « Windows a protégé votre ordinateur » (application non signée) : **Informations complémentaires › Exécuter quand même**.
  Ensuite l'application se met à jour toute seule : elle télécharge la nouvelle version et propose « Redémarrer ».

## Sauvegardes
- Tout est enregistré dans la base commune au moment où on le modifie. En plus, chaque ordinateur fait seul une copie de secours
  complète à l'ouverture puis 2 minutes après chaque changement, dans `Documents/Achat-Vente/Sauvegardes` (modifiable dans Réglages) :
  30 plus récentes, puis une par jour pendant 90 jours. « Restaurer » dans **Réglages › Sauvegardes**.
- Restaurer remet les éléments de la sauvegarde dans la base commune sans effacer ce qui a été créé depuis ; une copie de l'état actuel est faite avant.
- Les données de la version 1 (fichier local `donnees.json`) se reprennent une fois dans **Réglages › Reprise de la version 1**.

## Pour le développeur
```bash
npm install          # dépendances
npm test             # tests des calculs
npm run dev          # lancer en mode développement
npm run installer    # Mac : construire et installer dans /Applications
npm run dmg          # Mac : fabriquer le .dmg
```
- `src/shared/calculs.ts` : carte grise, cote, marge, analyse ; `src/shared/donnees-initiales.ts` : 20 fiches de départ, tarifs régionaux 2026 (à revoir chaque 1er janvier).
- `src/renderer/src/lib/base.ts` : toutes les lectures et écritures dans Supabase.
- `scripts/parcours.mjs` : test de parcours à deux comptes dans la vraie application, contre une base de test locale (PostgreSQL + PostgREST).

Chaque version : numéro dans `package.json`, une ligne ci-dessous, un commit « vX.Y : … » et l'étiquette `vX.Y.Z` (qui déclenche l'installeur Windows).

- **2.4** (15/12/2026) : Rechercher rangé par marque puis par catégorie (roadster, trail…), filtre A2 ; déplacement depuis Avignon pour chaque annonce (distance et durée par l’itinéraire IGN, coût aller-retour au km, marge après déplacement), point de départ et coût au km dans Réglages.
- **2.3** (14/12/2026) : catalogue d’environ 110 motos et scooters ; le modèle d’une annonce est reconnu au titre et une fiche s’affiche (carte grise calculée, points forts, points de vigilance, contrôles, options et couleurs recherchées). Un modèle du catalogue rejoint les modèles de l’équipe au premier usage.
- **2.2** (14/12/2026) : alertes (rubrique Alertes, pastille rouge, notification et badge du Dock) : annonce de la base devenue bonne affaire, baisse de prix, moto qui traîne (repérée 7 j, achetée 21 j, en vente 30 j). « Vu » est propre à chaque associé.
## Versions
- **2.1** (14/12/2026) : on voit quand l’associé est connecté (pastille verte « En ligne » et message à son arrivée) ; sauvegardes entièrement automatiques (copie de secours quelques minutes après chaque changement), plus de bouton « Sauvegarder maintenant ».
- **2.0** (14/12/2026) : application refaite sur le modèle de NBS Gestion (barre latérale, recherche ⌘K, cartes) et partagée entre associés.
  Base commune Supabase en temps réel avec comptes et équipe, fil d'activité, base d'annonces avec historique des prix et des statuts,
  page Prix du marché (nuage de points, médianes, délai de vente, recalage des cotes), fenêtre Leboncoin avec « Enregistrer cette annonce »,
  suivi des motos en colonnes, sauvegardes locales et restauration, reprise des données de la 1.1. Version Windows avec mises à jour automatiques.
- **1.1** (13/12/2026) : l'analyse se fait depuis la fiche du modèle (prix, année, km), plus de copier-coller d'annonce. Nouvel onglet Mes modèles
  (rentabilité potentielle, tri, filtre par marque, ajout et retrait de modèles), suivi simplifié (tri, filtres marque et statut, ajout,
  suppression), calculateur de carte grise détaillé et barème des CV par cylindrée corrigé. Cote moins sensible au kilométrage.
  Les données de la 1.0 sont reprises.
- **1.0** (13/12/2026) : première version installée. Recherche par modèle avec Leboncoin et AutoScout24 préfiltrés, 20 fiches modèles,
  analyse d'annonce et calcul de marge, suivi des motos, méthode. Données et sauvegardes locales. Design épuré, icône compteur.
