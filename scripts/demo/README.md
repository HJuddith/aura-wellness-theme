# Boutiques démo

## Pousser un preset vers sa démo

```sh
node scripts/demo/push-demo.mjs <preset> <boutique> [--name "Aura Wellness 1.0"] [--publish] [--dry-run]
```

| Preset | Boutique |
|---|---|
| `aura-wellness` | `aura-wellness-demo.myshopify.com` |
| `organic-retreat` | `organic-retreat-demo.myshopify.com` |
| `coastal-escape` | `coastal-escape-demo.myshopify.com` |

Le script copie le thème dans un dossier temporaire, puis :
1. applique le preset (`"current": "<nom du preset>"` dans `settings_data.json`) ;
2. remplace `templates/` (et `sections/` si présent) par `listings/<preset>/` ;
3. pousse vers un **nouveau** thème non publié, ou le publie avec `--publish`.

Le dépôt et le thème en ligne ne sont pas modifiés (sauf `--publish`). Avec `--dry-run`, rien n'est envoyé.

Après un push : les réglages faits ensuite dans l'éditeur de la démo vivent dans la boutique. Ne pas re-pousser par-dessus le même thème sans les avoir récupérés (`shopify theme pull`).

## Mesurer avec Lighthouse

```sh
node scripts/lighthouse/run.mjs https://<boutique>.myshopify.com --cookie <storefront_digest> [--runs 3]
```

Mesure accueil, `/products/aromatherapy-candle` et `/collections/all`, en mobile et desktop, puis affiche les médianes et les moyennes par rapport aux seuils (performance ≥ 60, accessibilité ≥ 90). Le script signale si une page mot de passe a été mesurée à la place de la boutique.

Pour obtenir le cookie : ouvrir la boutique en navigation privée, saisir le mot de passe, puis DevTools > Application > Cookies > `storefront_digest`.

## Images (Unsplash)

Licence Unsplash : usage commercial gratuit, sans attribution obligatoire. Règles Theme Store : pas de texte ni de bouton incrusté dans les images. Hero en paysage ≥ 2400 px, produits en 4:5 sur fond uni.

### Aura Wellness : spa d'hôtel, Paris (espresso et or, éditorial)
| Section | Recherches |
|---|---|
| Hero | `luxury spa interior dark`, `candlelit spa`, `hotel spa pool night` |
| Soins | `hot stone massage`, `massage dark moody`, `facial treatment luxury` |
| Rituels / histoire | `gold spa details`, `marble bathroom spa`, `champagne spa` |
| Praticiens | `spa therapist portrait`, `massage therapist hands` |
| Accès | `paris hotel facade`, `parisian building haussmann` |
| Produits | `amber glass bottle oil`, `luxury candle dark background`, `gold skincare jar` |

### Organic Retreat : spa bio, Gordes (crème et olive, naturel)
| Section | Recherches |
|---|---|
| Hero | `natural spa provence`, `lavender field spa`, `eco retreat stone house` |
| Soins | `herbal compress massage`, `clay mask natural`, `botanical facial` |
| Rituels / histoire | `drying herbs`, `herb garden harvest`, `herbal tea ceramic` |
| Praticiens | `herbalist portrait`, `woman garden apron` |
| Accès | `gordes village`, `provence stone village` |
| Produits | `botanical oil dropper bottle`, `organic soap linen`, `dried lavender bundle` |

### Coastal Escape : thalasso, Biarritz (blanc et bleu marine, lumineux)
| Section | Recherches |
|---|---|
| Hero | `ocean view spa`, `seawater pool`, `atlantic coast waves` |
| Soins | `seaweed wrap`, `sea salt scrub`, `hydrotherapy pool` |
| Rituels / histoire | `bright white spa interior`, `beach towels linen`, `sea view lounge chair` |
| Praticiens | `spa therapist white uniform`, `surfer portrait beach` |
| Accès | `biarritz`, `basque coast lighthouse` |
| Produits | `sea salt jar`, `blue glass bottle skincare`, `seaweed cosmetics` |
