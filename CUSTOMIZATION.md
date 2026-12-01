# Personnalisation (section à insérer dans le README final)

Tout se règle depuis l'éditeur de thème, sans toucher au code :
**Admin → Boutique en ligne → Thèmes → Personnaliser**.

## 1. Choisir un style de thème
1. Dans l'éditeur, ouvrez **Paramètres du thème** (icône engrenage).
2. Choisissez un style : **Aura Wellness** (sable chaud, espresso et or), **Organic Retreat** (verts émeraude et jade, frais et naturel) ou **Coastal Escape** (turquoise marin, reflets du soleil et sable).
3. Enregistrez.

Un style ne fait que pré-remplir les réglages : couleurs, polices, arrondis, espacements. Vous pouvez ensuite tout modifier, et vos changements sont conservés. Shopify ne permet pas d'enregistrer un nouveau style nommé : votre version personnalisée est simplement la configuration en cours du thème. Pour la garder de côté, dupliquez le thème (**Actions → Dupliquer**).

## 2. Personnaliser les couleurs
**Paramètres du thème → Couleurs.** Le thème a 4 palettes. Chacune a 7 couleurs :

| Couleur | Utilisée pour |
|---|---|
| Arrière-plan | Fond de la section |
| Texte | Titres et paragraphes |
| Texte secondaire | Dates, mentions, sous-titres |
| Bordure | Séparateurs, contours des cartes et des champs |
| Accent | Prix, surtitres, icônes, étoiles, numéros de rituels, forfait mis en avant |
| Bouton | Fond des boutons et des badges |
| Texte du bouton | Libellé des boutons et des badges |

Les changements s'affichent en direct dans l'aperçu. **Palette par défaut** choisit celle du fond de page. Par convention, la **palette 4 est la plus sombre** : le pied de page et la section newsletter l'utilisent.

**Exemple : un spa « rose poudré ».** Modifiez la palette 2 :
arrière-plan `#F6E7E4`, texte `#3A2A2A`, texte secondaire `#5A4646`, bordure `#E6CFCB`, accent `#9C4F5C`, bouton `#3A2A2A`, texte du bouton `#FFFFFF`.
Vérifiez le contraste texte/fond, par exemple avec le contrôle de l'éditeur ou WebAIM : au moins 4,5:1, 7:1 visé.

## 3. Personnaliser les polices
**Paramètres du thème → Typographie** :
- **Police des titres** et **Police du texte** : toute la bibliothèque Shopify, avec le choix de la graisse dans le sélecteur.
- **Taille du texte** (14–20 px) et **Échelle des titres** (80–150 %).
- **Titres en majuscules** et **Espacement des lettres (titres)**.

**Exemple : des titres plus grands.** Passez l'échelle des titres de 115 % à 130 %.

**Paramètres du thème → Boutons** : arrondi, majuscules et graisse des boutons.
**Paramètres du thème → Mise en page** : largeur de page, marges latérales, espacement vertical entre les sections, arrondi des cartes et des champs.

## 4. Mélanger les palettes section par section
Cliquez sur une section dans l'éditeur, puis réglez **Palette de couleurs**. Chaque section a aussi deux réglages d'espacement, **Espace au-dessus** et **Espace en dessous** (aucun / compact / normal / aéré).

**Exemple :** hero en palette 4 (sombre), Treatments en palette 1 (clair), Packages en palette 4, FAQ en palette 2.

**Exemple : 2 colonnes au lieu de 3.** Dans la section concernée (Treatments, Best sellers, grille de collection…), réglez **Colonnes (ordinateur)**.

### Fiche produit : choisir ce qui s'affiche
Ouvrez une fiche produit dans l'éditeur, puis cliquez sur la section **Produit**. Tout est optionnel :

| Réglage | Ce que ça fait |
|---|---|
| Position et largeur des photos | Photos à gauche ou à droite, étroites, normales ou larges |
| Garder les photos visibles | Les photos suivent le défilement sur ordinateur |
| Bouton « Retour » (mobile) | Revenir à la page précédente |
| Marque, description | Afficher ou masquer |
| Options d'abonnement | Masquées sauf si le produit en impose un |
| **Sélecteur de quantité** | À masquer pour un soin qu'on réserve une seule fois (la quantité vaut alors 1) |
| Paiement en plusieurs fois, retrait en boutique | Afficher ou masquer |
| Badges de confiance, bouton collant (mobile) | Afficher ou masquer |

Vous pouvez aussi **ajouter, déplacer ou supprimer** des blocs sous le bouton d'achat : **Détails dépliables**, **Détails en fenêtre**, **Texte** (horaires, préparation, ce qu'il faut apporter) et **Bouton** (par exemple « Nous appeler », avec le lien de votre choix). Les produits proposés et les avis du produit sont des sections à part : masquez-les avec l'icône œil.

## 5. Traduire votre contenu

Le thème est livré en **anglais et en français**. Ce qui est traduit par le thème, et ce qui ne l'est pas :

| | Où c'est écrit | Comment c'est traduit |
|---|---|---|
| **Textes de l'interface** : menu, boutons, filtres, panier, recherche, messages d'erreur, libellés d'accessibilité | `locales/*.json` | Déjà fait en anglais et en français. Rien à faire. |
| **Libellés de l'éditeur de thème** (les réglages que vous voyez en personnalisant) | `locales/*.schema.json` | Déjà fait en anglais et en français. |
| **Votre contenu** : titres, paragraphes, boutons, réponses de la FAQ, noms de soins, textes des produits et des pages, avis | Réglages du thème, produits, pages, métaobjets | À traduire avec **Translate & Adapt** (gratuit, par Shopify). |

Les textes de démonstration livrés avec chaque style (par exemple « Your spa ritual » ou « Signature massage ») sont enregistrés dans les réglages des sections. Un réglage n'a qu'**une seule valeur** par boutique : il ne peut pas changer de langue tout seul. Shopify le traduit avec Translate & Adapt, comme tout contenu de boutique.

### Traduire en 5 minutes
1. Dans l'admin Shopify, installez **Translate & Adapt** (gratuit).
2. **Applications → Translate & Adapt**, puis choisissez la langue que vous avez ajoutée (**Paramètres → Langues**).
3. Ouvrez **Thème de la boutique en ligne** (vos textes, section par section) et lancez **Traduire automatiquement**, ou traduisez à la main.
4. Relisez, puis enregistrez. Une traduction enregistrée est en ligne tout de suite.
5. Faites de même pour les **Produits**, **Collections**, **Pages**, **Articles de blog**, **Navigation** (menus) et **Métaobjets** (avis).

Conseils
- Retraduisez après avoir modifié un texte dans l'éditeur : le nouveau texte démarre sans traduction.
- Gardez tels quels les noms de marque, les noms de personnes et les prix.
- Ouvrez votre boutique dans chaque langue (le sélecteur de langue, ou ajoutez `/fr` à l'adresse) et relisez les pages.
- Si un mot reste dans la langue par défaut, c'est presque toujours un contenu qui n'a pas encore de traduction dans Translate & Adapt.

Le sélecteur de langue apparaît dans l'en-tête (et dans le menu mobile) dès que **deux langues ou plus** sont publiées.

## 6. CSS avancé (développeurs)
Chaque section dispose du champ natif Shopify **CSS personnalisé**, en bas de ses réglages. Les règles saisies ne s'appliquent qu'à cette section et survivent aux mises à jour du thème.

```css
/* Exemple : cartes de soin sans bordure, titre en italique */
.treatment-card { border: 0; }
.treatment-card h3 { font-style: italic; }
```

Les couleurs sont exposées en variables CSS, ce qui permet de s'adapter à la palette active : `--color-bg`, `--color-text`, `--color-muted`, `--color-border`, `--color-accent`, `--color-button`, `--color-button-label`.
