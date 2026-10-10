# Aura Wellness — Checklist de soumission Theme Store

État au 2026-10-10 (commit `7b4c32b`). Légende : ✅ fait · ⚠️ à vérifier / partiel · ❌ à faire.
Les exigences marquées « à confirmer » doivent être relues dans les
[Theme Store requirements](https://shopify.dev/docs/storefronts/themes/store/requirements) au moment de soumettre (elles évoluent).

## 1. Thème

| | Point | État / action |
|---|---|---|
| ✅ | 3 presets | `config/settings_data.json` : Luxury Spa, Organic Retreat, Coastal Escape (Urban Wellness déjà retiré). |
| ✅ | Templates de base | 404, article, blog, cart, collection, gift_card, index, list-collections, page (+ contact, reviews), password, product, search. |
| ⚠️ | Comptes clients | Composant `shopify-account` en place (nouveaux comptes clients). Pas de templates `customers/*` : confirmer qu'ils ne sont plus exigés. |
| ✅ | Sections partout + app blocks | `@app` dans main-product, reviews, review-form, treatments, scrolling-cards. |
| ✅ | Médias produit | Image, vidéo, vidéo externe, modèle 3D (`model_viewer_tag`). |
| ✅ | Recherche prédictive, filtres de collection, sélecteur langue/pays | Présents. |
| ❌ | Selling plans (abonnements) | Aucun `selling_plan` dans `main-product`. Probablement exigé : à ajouter. |
| ❌ | Prix unitaire | Aucun `unit_price`. À ajouter (produit, carte, panier). |
| ❌ | Retrait en magasin | Aucun `pickup_availability`. À ajouter sur la fiche produit. |
| ❌ | Shop Pay Installments | Aucun `form 'product'` + `payment_terms`. À ajouter. |
| ❌ | Carte cadeau : formulaire destinataire | Aucun `recipient`. À ajouter sur la fiche produit des cartes cadeaux. |
| ⚠️ | Recommandations complémentaires | `product-recommendations` sans intent `complementary`. À confirmer, puis ajouter. |

## 2. Lighthouse (seuils Theme Store : Performance ≥ 60, Accessibilité ≥ 90)

| | Point | État / action |
|---|---|---|
| ❌ | Mesure officielle | Pas encore mesuré. Mesurer sur la boutique démo publiée (pas sur `theme dev`, non représentatif), pages accueil, produit et collection, en mobile et desktop. Lighthouse 13.5 est disponible en local (`npx lighthouse`). |
| ✅ | Poids JS | Un seul script différé : `theme.js` fait 25 Ko, 7,7 Ko gzippé. |
| ✅ | Affirmation README | README corrigé : « about 25 KB, 7.7 KB gzipped ». |

## 3. Technique

| | Point | État / action |
|---|---|---|
| ✅ | Theme Check | 0 erreur. 1 avertissement : preload de police dans `layout/theme.liquid`. À corriger ou justifier. |
| ✅ | Traductions | `en.default.json` et `fr.json` alignés (257 lignes chacun) ; locales de schéma EN + FR. |
| ✅ | Version FR | Français publié : `/fr-fr` sert `lang="fr"` avec les textes du thème en français. Les URL suivent le format langue-pays (`/fr` redirige vers `/en-fr`). Contenu marchand à traduire (§ 7). |
| ⚠️ | Mode app des avis | Code prêt (Source des avis + Collection method). À tester avec Judge.me. |

## 4. Design

| | Point | État / action |
|---|---|---|
| ✅ | Identité spa | Sections service en premier (Treatments, Practitioners, Rituals, Spa Packages, Hours & Location, Gift Cards, FAQ), placeholders SVG spa, typo display Cormorant. |
| ⚠️ | Cohérence des 3 presets | Faire une revue visuelle de chaque preset sur toutes les pages (mobile + desktop). |
| ✅ | Contraste | AAA 7:1 annoncé pour les schémas des presets. Contours interactifs conformes à WCAG 1.4.11. |

## 5. Démos

| | Point | État / action |
|---|---|---|
| ⚠️ | Boutique démo | `aura-wellness-demo` : 13 produits, 12 avis, menu. |
| ❌ | Une démo par preset | Créer ou configurer 3 démos (Luxury Spa, Organic Retreat, Coastal Escape) avec un contenu réaliste et des images sous licence. |
| ❌ | Démos sans mot de passe | Retirer le mot de passe des boutiques démo au moment de soumettre. |

## 6. Documentation

| | Point | État / action |
|---|---|---|
| ✅ | README | Installation, presets, booking, avis (natif/app, réponses, fils), multi-langue. |
| ⚠️ | URL de documentation | `https://aura-wellness-demo.myshopify.com` (boutique démo) : remplacer par un vrai site de documentation si exigé. |
| ⚠️ | URL de support | `https://aura-wellness-demo.myshopify.com/pages/contact` (settings_schema + README) : vérifier que la page existe ; une adresse e-mail de support dédiée peut être demandée. |
| ⚠️ | Auteur | `theme_author` vaut « Aura Themes » : vérifier qu'il correspond au compte partenaire. |

## 7. Tester la version française

Le français est déjà publié. Ouvrir `http://127.0.0.1:9292/fr-fr` (URL au format langue-pays du marché France).

- **Textes du thème** (boutons, libellés, messages) : déjà en français, ils viennent de `locales/fr.json`.
- **Contenu marchand** (menu, textes des sections, produits, pages, avis) : encore en anglais. À traduire dans Translate & Adapt, par exemple avec « Traduire automatiquement », puis à relire. Une traduction enregistrée est en ligne tout de suite.

## Ordre conseillé

1. Fonctionnalités produit manquantes (§ 1 ❌), car c'est le principal risque de refus.
2. Vraies URL de documentation et de support.
3. 3 démos avec contenu réaliste.
4. Mesures Lighthouse sur les démos, puis corrections.
5. Revue visuelle des presets, test du FR et de Judge.me.
