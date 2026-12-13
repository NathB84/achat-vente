# Achat-Vente

Application macOS locale pour l'achat-revente de motos d'occasion en France.

## Installer et lancer
- L'application est installée dans **Applications** sous le nom **Achat-Vente** (Launchpad ou Spotlight).
- Elle peut aussi s'installer à la main : ouvrir `dist/Achat-Vente-x.y.z.dmg` et glisser **Achat-Vente** dans **Applications**.
- Au premier lancement, macOS peut signaler une application d'un développeur non identifié : clic droit sur l'icône, **Ouvrir**, puis **Ouvrir**.

## Ce qu'elle fait
- **Rechercher** : taper un modèle affiche sa fiche (risques connus, contrôles sur place, fourchette de prix, carte grise, accessoires qui valorisent) et ouvre Leboncoin ou AutoScout24 avec les filtres prix, km, années et tri déjà réglés, tous modifiables. Le prix max proposé tient compte de la marge visée.
- **Analyser** : coller le texte d'une annonce remplit modèle, année, km et prix, et relève les points d'attention. Calcul de la marge nette (carte grise, remise en état, accessoires, cotisations micro-entreprise) et du prix d'achat maximum, comparaison avec les annonces relevées.
- **Suivi** : chaque moto de « repérée » à « vendue », marge réalisée, capital immobilisé, durée de détention.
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
- Tarifs régionaux de carte grise 2026 (demi-tarif moto + 13,76 € de taxes fixes) : à mettre à jour chaque 1er janvier.

## Pour le développeur
```bash
npm install          # dépendances
npm start            # lancer en mode développement
npm run installer    # construire et installer dans /Applications
npm run dmg          # fabriquer dist/Achat-Vente-x.y.z.dmg
```
Chaque version : numéro dans `package.json`, une ligne ci-dessous, un commit « vX.Y : … ».

## Versions
- **1.0** (13/12/2026) : première version installée. Recherche par modèle avec Leboncoin et AutoScout24 préfiltrés, 20 fiches modèles,
  analyse d'annonce et calcul de marge, suivi des motos, méthode. Données et sauvegardes locales. Design épuré, icône compteur.
