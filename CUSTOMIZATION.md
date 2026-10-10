# Personnalisation (section à insérer dans le README final)

Tout se règle depuis l'éditeur de thème, sans toucher au code :
**Admin → Boutique en ligne → Thèmes → Personnaliser**.

## 1. Choisir un style de thème
1. Dans l'éditeur, ouvrez **Paramètres du thème** (icône engrenage).
2. Choisissez un style : **Aura Wellness** (sombre et or), **Organic Retreat** (crème et olive) ou **Coastal Escape** (blanc et bleu marine).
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

## 5. CSS avancé (développeurs)
Chaque section dispose du champ natif Shopify **CSS personnalisé**, en bas de ses réglages. Les règles saisies ne s'appliquent qu'à cette section et survivent aux mises à jour du thème.

```css
/* Exemple : cartes de soin sans bordure, titre en italique */
.treatment-card { border: 0; }
.treatment-card h3 { font-style: italic; }
```

Les couleurs sont exposées en variables CSS, ce qui permet de s'adapter à la palette active : `--color-bg`, `--color-text`, `--color-muted`, `--color-border`, `--color-accent`, `--color-button`, `--color-button-label`.
