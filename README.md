# Aura Wellness — Thème Shopify 2.0 (beauté & bien-être, unisexe)

Thème sans dépendance : Liquid, HTML5, CSS à variables, JavaScript vanilla (~17 KB, budget 50 KB).

## Installation
1. Zippez le contenu de ce dossier (ou utilisez le zip fourni), puis Boutique en ligne > Thèmes > Ajouter un thème > Importer.
2. Dans l'éditeur : Réglages du thème > Presets pour choisir Radiant Beauty / Clean Wellness / Bold Grooming / Spa Serenity.
3. Créez une page « Avis » avec le modèle `page.reviews`.
4. Menu principal : créez un menu (Marque, Catalogue, Contact, Avis, Journal, Réclamations) et liez-le dans la section Header. Sans menu, ces 6 entrées apparaissent par défaut.

## Les 10 différenciateurs (Partie 7)
| # | Fonction | Où la configurer |
|---|----------|------------------|
| 7.1 | Mega menu natif (2-4 colonnes, image promo, produit vedette, badge Nouveau/Promo) | Section Header > blocs « Mega menu » (le champ « Entrée du menu » = titre exact du lien de 1er niveau) |
| 7.2 | Mode Développeur (bordures par côté, couleur de texte, ID HTML, classes CSS, marges/paddings par côté) | Case « Activer le mode développeur » dans chaque section |
| 7.3 | Mobile : sticky add-to-cart (≥ 44 px), swipe natif sans flèches, animations coupées sur appareils lents | Réglages du thème > Animations & performance ; section Produit |
| 7.4 | Badges de confiance (paiement sécurisé, livraison offerte + seuil, retours N jours, remboursé, support 7j/7) | Section « Trust badges » ; seuil/jours : Réglages du thème > Confiance & livraison ; auto dans produit, panier, footer |
| 7.5 | Budget de performance (JS < 50 KB), lazy-loading, CSS critique inline | `snippets/critical-css.liquid`, Réglages > Animations & performance |
| 7.6 | Localisation par marché (couleur d'accent, polices, message d'annonce, blocs de contenu par pays) | Réglages du thème > Marchés (3 marchés) ; section « Market content » |
| 7.7 | Recherche prédictive (image, prix, dispo), filtres catégorie/prix/stock, swatches, historique localStorage | Header > recherche |
| 7.8 | Accessibilité AAA (palettes ≥ 7:1 vérifiées), focus personnalisable, skip links, ARIA live | Réglages du thème > Accessibilité |
| 7.9 | Widget « Santé du thème » | Visible dans l'éditeur uniquement (voir limites) |
| 7.10 | 4 presets switchables | Réglages du thème > Presets |

## Page Avis : créer la définition de métaobjet
Admin > Paramètres > Données personnalisées > Métaobjets > Ajouter une définition, type **`review`**, avec les champs :
`rating` (entier 1-5), `title` (texte), `body` (texte multiligne), `author` (texte), `date` (date), `product` (référence produit), `photo` (fichier image, optionnel), `verified` (booléen, optionnel). Activez l'accès « Storefronts ». Les apps (Loox, Judge.me, Stamped, Yotpo, Ali Reviews) s'ajoutent via l'emplacement App Block de la section.

## Limites à connaître (honnêteté technique)
- **Widget Lighthouse / Santé du thème** : un thème ne peut pas afficher un widget dans l'admin Shopify. Le widget fourni apparaît dans l'aperçu de l'éditeur et calcule une **estimation** (scripts tiers, images sans lazy/alt, poids JS) — ce n'est pas un vrai score Lighthouse.
- **Best Sellers** : Liquid ne peut pas trier par ventes ; réglez le tri « Meilleures ventes » sur la collection dans l'admin.
- **Avis** : filtres, « Voir plus » et pagination s'exécutent côté navigateur sur les 250 avis les plus récents.
- **Mega menu** : le thème n'accepte que les menus Shopify (3 niveaux max).
- **Filtres collection** : ils nécessitent l'app gratuite Shopify Search & Discovery ; les swatches utilisent les valeurs swatch natives.
- **Theme Store** : le thème est complet fonctionnellement mais **n'a pas été testé dans un vrai magasin** ni passé dans Theme Check. Avant soumission : `shopify theme check`, tests multi-navigateurs, traductions du schéma (`locales/*.schema.json`), formulaire cadeau (destinataire), 3 démos, audit Lighthouse réel.
