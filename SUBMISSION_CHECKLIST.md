# Aura Wellness — Checklist de soumission Theme Store

État au 2026-12-01 (branche `feat/spa-service-first`). Légende : ✅ fait · ⚠️ à vérifier / partiel · ❌ à faire.
Les exigences marquées « à confirmer » doivent être relues dans les
[Theme Store requirements](https://shopify.dev/docs/storefronts/themes/store/requirements) au moment de soumettre (elles évoluent).

## Bilan au 2026-12-01

**Verdict : code prêt, soumission pas encore.** Reste à faire, par ordre de risque :

1. ❌ **Lighthouse officiel** sur la boutique publiée (seuil Performance ≥ 60). Dernière mesure mobile complète : 54, avant optimisations ; le JS du thème est négligeable, le reste vient des scripts Shopify (~4,4 Mo). Mesurer accueil, produit, collection, mobile et ordinateur.
2. ❌ **3 démos** (une boutique par preset) avec contenu réaliste et images sous licence. Une seule boutique existe (`aura-wellness-demo`) ; Organic Retreat et Coastal Escape n'existent qu'en aperçu.
3. ⚠️ **Revue visuelle des 3 presets** sur toutes les pages, mobile et ordinateur.
4. ⚠️ **Documentation, support, auteur, version** : URL de la boutique démo à remplacer, `theme_author` à aligner avec le compte partenaire, version 1.0.0.
5. ⚠️ **Tests avec de vraies apps** : Shopify Subscriptions, Judge.me, Translate & Adapt.
6. ⚠️ **Non testés dans un navigateur** : seuil de livraison offerte à 0 et barre de livraison décochée (tiroir et page panier).
7. ⚠️ **Comptes clients** : confirmer que le composant natif suffit (pas de `customers/*`).

Fait depuis la dernière version : Theme Check à 0 infraction (89 fichiers, plus d'avertissement), en-tête mobile et ordinateur retravaillé (320 à 1440 px), barre de livraison offerte facultative, tiroir panier en une seule étape.

## 1. Thème

| | Point | État / action |
|---|---|---|
| ✅ | 3 presets | `config/settings_data.json` : Aura Wellness, Organic Retreat, Coastal Escape (Urban Wellness déjà retiré). |
| ✅ | Templates de base | 404, article, blog, cart, collection, gift_card, index, list-collections, page (+ contact, reviews), password, product, search. |
| ⚠️ | Comptes clients | Composant `shopify-account` en place (nouveaux comptes clients). Pas de templates `customers/*` : confirmer qu'ils ne sont plus exigés. |
| ✅ | Sections partout + app blocks | `@app` dans main-product, reviews, review-form, treatments, scrolling-cards. |
| ✅ | Médias produit | Image, vidéo, vidéo externe, modèle 3D (`model_viewer_tag`). |
| ✅ | Recherche prédictive, filtres de collection, sélecteur langue/pays | Présents. |
| ✅ | Selling plans (abonnements) | Sélecteur achat unique / plans, prix par plan et par variante, `selling_plan` envoyé au panier, nom du plan dans le panier. À tester avec Shopify Subscriptions (voir § 8). |
| ✅ | Prix unitaire | Snippet `unit-price` : fiche produit, carte produit, panier. |
| ✅ | Retrait en magasin | Section `pickup-availability`, rechargée au changement de variante. |
| ✅ | Shop Pay Installments | `form 'product'` + `payment_terms`. |
| ✅ | Carte cadeau : formulaire destinataire | Snippet `gift-card-recipient-form` dans le formulaire produit (si `product.gift_card?`) : nom, e-mail, message (200 car.), date d'envoi (≤ 90 j), décalage horaire. Propriétés de ligne affichées dans le panier, message affiché sur `gift_card.liquid`. |
| ✅ | Recommandations complémentaires | Intent `complementary` (app Search & Discovery pour les associer). |

## 2. Lighthouse (seuils Theme Store : Performance ≥ 60, Accessibilité ≥ 90)

| | Point | État / action |
|---|---|---|
| ❌ | Mesure officielle | Pas encore mesuré. Mesurer sur la boutique démo publiée (pas sur `theme dev`, non représentatif), pages accueil, produit et collection, en mobile et desktop. Lighthouse 13.5 est disponible en local (`npx lighthouse`). |
| ✅ | Poids JS | Un seul script différé : `theme.js` fait 25 Ko, 7,7 Ko gzippé. |
| ✅ | Affirmation README | README corrigé : « about 27 KB, 8 KB gzipped ». |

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
| ❌ | Une démo par preset | 3 boutiques de développement distinctes (une boutique = un thème publié = une URL de démo) : Aura Wellness, Organic Retreat, Coastal Escape. Preset appliqué, templates de `listings/<preset>`, images sous licence, aucun Lorem Ipsum. |
| ✅ | Démos sans mot de passe | Inutile de payer un forfait : le lien de démo du Theme Store contourne le mot de passe des boutiques de développement. |
| ❌ | Règles des démos | Aucune app (sauf avis et traduction gratuits, au cas par cas) : désinstaller Shopify Subscriptions après le test. Bogus Gateway ou Shopify Payments en mode test, autres moyens de paiement désactivés. |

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

## 8. Tester les abonnements (Shopify Subscriptions)

1. **Installer** : admin > Apps > Shopify App Store > « Shopify Subscriptions » (app gratuite de Shopify). La boutique doit avoir une passerelle compatible (Shopify Payments, en mode test sur une boutique de développement).
2. **Créer un plan** : Apps > Subscriptions > Plans d'abonnement > Créer. Nom « Livraison mensuelle », produit `aromatherapy-candle`, fréquence tous les 1 mois, remise 10 %. Enregistrer.
3. **Fiche produit** (`/products/aromatherapy-candle`) :
   - Le bloc « Options d'achat » apparaît : « Achat unique » + le plan, chacun avec son prix.
   - En choisissant le plan, le prix principal passe à −10 %. En revenant à « Achat unique », il revient au prix normal.
   - Ajouter au panier, puis ouvrir `/cart.js` : `items[0].selling_plan_allocation.selling_plan.id` doit être renseigné. On peut aussi regarder dans DevTools > Réseau le corps de `POST /cart/add.js` : `selling_plan` doit y figurer.
4. **Panier** (tiroir et page) : le nom du plan s'affiche sous le titre, et le prix de la ligne est remisé.
5. **Paiement** : le récapitulatif mentionne l'abonnement. Commande test possible avec la carte de test Shopify Payments.

## 9. Feuille de route par stage

### Stage 1 : fonctionnalités ✅
Toutes les fonctionnalités du § 1 sont présentes. Il reste à tester les abonnements (§ 8) et la carte cadeau avec destinataire : créer un produit carte cadeau, cocher « Je veux l'offrir à quelqu'un », vérifier que l'e-mail est obligatoire, puis que les propriétés apparaissent dans le panier et sur la commande.

### Stage 2 : Lighthouse
| | Étape |
|---|---|
| ❌ | Publier les 3 démos (Stage 5), sans mot de passe. |
| ❌ | Mesurer accueil, produit et collection, en mobile et desktop : `npx lighthouse <url> --preset=desktop` puis sans preset (mobile). Faire 3 passes et garder la médiane. |
| ❌ | Performance ≥ 60 en moyenne (accueil + produit + collection, mobile et desktop, avec vraies images et vrai contenu) : vérifier le LCP de l'image hero (`fetchpriority: high`, pas de lazy), le poids des images de démo et les apps installées. |
| ✅ | Accessibilité ≥ 90 : déjà 100 en local. À reconfirmer sur les démos, car le contenu marchand (alt, contrastes des images) peut faire baisser le score. |

### Stage 3 : technique
| | Étape |
|---|---|
| ⚠️ | Terminologie Shopify : relire `locales/*.schema.json` et `locales/*.json` (produit, collection, panier, paiement, carte cadeau, client ; pas de « basket », « category » au sens collection, « checkout » traduit « paiement »). |
| ⚠️ | Contenu obligatoire par template, à confirmer dans les requirements : produit (médias, titre, prix, variantes, quantité, ajout au panier, description), collection (titre, description, filtres, tri, pagination), panier (lignes, sous-total, note, paiement accéléré), recherche, blog/article (commentaires), 404, mot de passe, carte cadeau (solde, code, QR, expiration). |
| ⚠️ | Theme Check : 1 avertissement restant (preload de police), à corriger ou justifier. |
| ⚠️ | Comptes clients : confirmer que les templates `customers/*` ne sont plus exigés. |

### Stage 4 : design
| | Étape |
|---|---|
| ✅ | Identité spa distinctive (sections service, typographie, placeholders). |
| ⚠️ | Revue visuelle des 3 presets sur toutes les pages, mobile et desktop. |
| ❌ | Feedback humain de l'équipe Theme Store : prévoir du temps pour les retours. |

### Stage 5 : pré-lancement
| | Étape |
|---|---|
| ❌ | Preset au nom du thème | Exigence officielle : « One theme preset must take the name of the parent theme ». Aucun des 3 presets ne s'appelle « Aura Wellness » : en renommer un (nom de 1 à 2 mots, moins de 30 caractères). |
| ❌ | Dossier `/listings` | Structure officielle : `listings/<preset>/templates/*.json` (obligatoire) et `listings/<preset>/sections/*.json` (groupes de sections, facultatif). Un dossier par preset, nommé en minuscules avec tirets d'après l'exemple de la doc. Le contenu des templates doit ressembler à la démo du preset. |
| ❌ | 3 démos conformes (Aura Wellness, Organic Retreat, Coastal Escape) : contenu réaliste, images sous licence, sans app. |
| ❌ | Fiche par preset (Partner Dashboard) | 2 industries maximum + 1 taille de catalogue par preset ; la démo doit correspondre à l'industrie principale et à la taille de catalogue. Captures de l'accueil : desktop 1000×1248 ou 2000×2496, mobile 750×1334. |
| ⚠️ | URL de documentation et de support définitives (§ 6). |

## Ordre conseillé

1. Tests Stage 1 (abonnements, carte cadeau destinataire).
2. Vraies URL de documentation et de support.
3. 3 démos avec contenu réaliste + dossier `/listings`.
4. Mesures Lighthouse sur les démos, puis corrections.
5. Revue terminologie / contenu par template, revue visuelle des presets, test du FR et de Judge.me.
