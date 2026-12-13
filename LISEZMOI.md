# Achat-Vente

Application macOS locale pour l'achat-revente de motos d'occasion en France.

## Installer et lancer
- L'application est installée dans **Applications** sous le nom **Achat-Vente** (Launchpad ou Spotlight).
- Elle peut aussi s'installer à la main : ouvrir `dist/Achat-Vente-x.y.z.dmg` et glisser **Achat-Vente** dans **Applications**.
- Au premier lancement, macOS peut signaler une application d'un développeur non identifié : clic droit sur l'icône, **Ouvrir**, puis **Ouvrir**.

## Ce qu'elle fait
- **Rechercher** : taper un modèle affiche sa fiche (risques connus, contrôles sur place, fourchette de prix, carte grise, accessoires qui valorisent) et ouvre Leboncoin ou AutoScout24 avec les filtres prix, km, années et tri déjà réglés, tous modifiables. Le prix max proposé tient compte de la marge visée.
- Dans chaque fiche, « Vous avez trouvé une annonce ? » : prix, année et km suffisent pour obtenir la marge nette, le verdict et le prix d'achat maximum, puis l'ajouter au suivi.
- **Mes modèles** : la base des modèles chassés, avec cote, achat visé, marge potentielle, rentabilité et liquidité. Tri par colonne, filtre par marque et par budget, ajout d'un modèle (fiche existante ou nouveau modèle) et retrait. Les hypothèses de calcul (marge visée, trésorerie, décote d'achat, remise en état, région, statut) se règlent ici et servent partout.
- **Suivi** : les véhicules de « repérée » à « vendue », statut modifiable dans la liste, tri par colonne, filtre par marque et par statut, ajout, modification et suppression. Marge réalisée, capital immobilisé, trésorerie libre.
- **Carte grise** : calcul détaillé (Y.1, Y.4, arrondi, Y.5) par cylindrée ou CV fiscaux, dans chaque région, avec les cas cyclomoteur, électrique et professionnel W garage.
- **Méthode** : papiers, arnaques, statut, calendrier d'achat et de revente.

## Où sont les données
- `~/Library/Application Support/Achat-Vente/donnees.json`
- Sauvegardes automatiques, une par jour, 30 jours gardés : `~/Library/Application Support/Achat-Vente/Sauvegardes/`
- Menu **Fichier** de l'application : ouvrir le dossier des données ou des sauvegardes.

## Leboncoin et les autres sites
L'application n'aspire aucune annonce : Leboncoin l'interdit dans ses conditions d'utilisation et bloque les robots.
Elle ouvre vos recherches préfiltrées dans le navigateur. Pour être alerté, cliquez « Sauvegarder la recherche » sur Leboncoin
et activez les notifications dans l'application mobile.

## Limites connues
- Fourchettes de prix des modèles : ordres de grandeur fin 2026, à recaler avec « Ma cote relevée » dans chaque fiche.
- Chevaux fiscaux estimés d'après la cylindrée ; la valeur exacte est au champ P.6 de la carte grise.
- Carte grise : taxe régionale à demi-tarif pour les deux-roues (CIBS art. L421-30 et suivants), + 11 €, arrondi à l'euro, + 2,76 €. Vérifié sur les exemples publiés (125 cm³ : 35,76 € en Hauts-de-France, 47,76 € en Île-de-France). Tarifs régionaux 2026 à mettre à jour chaque 1er janvier.

## Pour le développeur
```bash
npm install          # dépendances
npm start            # lancer en mode développement
npm run installer    # construire et installer dans /Applications
npm run dmg          # fabriquer dist/Achat-Vente-x.y.z.dmg
```
Chaque version : numéro dans `package.json`, une ligne ci-dessous, un commit « vX.Y : … ».

## Versions
- **1.1** (13/12/2026) : l'analyse se fait depuis la fiche du modèle (prix, année, km), plus de copier-coller d'annonce. Nouvel onglet Mes modèles
  (rentabilité potentielle, tri, filtre par marque, ajout et retrait de modèles), suivi simplifié (tri, filtres marque et statut, ajout,
  suppression), calculateur de carte grise détaillé et barème des CV par cylindrée corrigé. Cote moins sensible au kilométrage.
  Les données de la 1.0 sont reprises.
- **1.0** (13/12/2026) : première version installée. Recherche par modèle avec Leboncoin et AutoScout24 préfiltrés, 20 fiches modèles,
  analyse d'annonce et calcul de marge, suivi des motos, méthode. Données et sauvegardes locales. Design épuré, icône compteur.
