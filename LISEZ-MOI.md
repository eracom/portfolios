# Folio 30 — Guide de gestion et de mise en ligne

Ce dossier contient l'ensemble du site **Folio 30**. Toutes les données (noms des modèles, étudiants, liens des sites, liens de téléchargement `.zip`, images, années) sont centralisées dans **un seul fichier facile à modifier** : `public/catalogue.js`.

---

## 1. Ouvrir le site sur votre ordinateur

Double-cliquez simplement sur **`index.html`** (ou sur **`site-html/index.html`**) : le site s'ouvre directement dans votre navigateur sans rien installer.

---

## 2. Structure simple des dossiers

- **`public/catalogue.js`** → **Le seul fichier à éditer.** C'est la base de données du site : dès que vous le modifiez et enregistrez, le site se met à jour en rechargeant la page.
- **`public/images/`** → Placez ici vos nouvelles captures d'écran (format `16:9`, JPG ou WebP compressé autour de 100–200 Ko).
- **`src/assets/images/`** → Images d'aperçu déjà incluses et optimisées (environ 816 Ko au total pour les 6 visuels).
- **`site-html/`** → Version HTML / CSS / JS autonome qui fonctionne hors-ligne en double-cliquant sur `index.html`.
- **`.github/workflows/deploy.yml`** → Script automatique qui publie le site sur GitHub Pages à chaque mise à jour.

---

## 3. Modifier les textes et les liens (`public/catalogue.js`)

Ouvrez `public/catalogue.js` avec n'importe quel éditeur de texte (VS Code, Bloc-notes, TextEdit en mode texte brut, ou directement sur GitHub en cliquant sur le crayon **Edit**).

### Modifier le lien du bouton « Dossier OneDrive » (en haut du site)
En haut de `public/catalogue.js`, modifiez `onedriveRootUrl` :

```js
  "collection": {
    "title": "Folio 30 — Collection Étudiante",
    "year": "2026",
    "onedriveRootUrl": "https://onedrive.live.com/VOTRE-LIEN-DOSSIER"
  },
```

### Modifier un template existant
Chaque modèle ressemble à ce bloc :

```json
    {
      "id": "01",
      "title": "Helvetia Grid",
      "designer": "Camille Laurent",
      "developer": "Lucas Bernard",
      "color": "clair",
      "style": "minimaliste",
      "year": "2026",
      "keywords": ["grille suisse", "architecture", "typographie"],
      "image": "/images/mon-apercu.jpg",
      "accentHex": "#141413",
      "layoutVariant": "swiss-grid",
      "liveUrl": "https://exemple.framer.website/",
      "zipUrl": "https://onedrive.live.com/download?resid=...",
      "description": "Description courte du portfolio."
    }
```

| Champ | À quoi il sert | Valeurs possibles / conseil |
| :--- | :--- | :--- |
| `title` | Nom du modèle | Texte libre |
| `designer` | Nom de l'élève designer | Texte libre |
| `developer` | Nom de l'élève développeur | Texte libre |
| `color` | Filtre couleur | `"clair"`, `"sombre"` ou `"coloré"` |
| `style` | Filtre style | `"minimaliste"`, `"techno"`, `"classique"` ou `"illustration"` |
| `year` | Année affichée dans l'aperçu | Ex. `"2026"` |
| `keywords` | Mots-clés pour la recherche et le filtre | Liste entre crochets `["photographie", "grille"]` |
| `image` | Aperçu 16:9 du site | Chemin vers `public/images/...` (ex. `"/images/01.jpg"`) ou `null` pour l'aperçu graphique généré |
| `liveUrl` | Lien du bouton **Ouvrir le site** / **Ouvrir** | URL externe complète du site de l'élève (`"https://..."`). Par défaut : `"https://eracom.ch/"` |
| `zipUrl` | Lien du bouton **Zip** | Lien de téléchargement OneDrive |
| `description` | Courte présentation | 1 à 2 phrases |

> **Astuce :** N'oubliez jamais la virgule `,` entre deux blocs `{ ... }, { ... }`, et ne mettez **pas** de virgule après le tout dernier bloc de la liste.

---

## 4. Ajouter ou supprimer un template

### Ajouter un template
1. (Optionnel) Déposez votre image d'aperçu (format 16:9, JPG ~150 Ko) dans **`public/images/`**, par exemple `public/images/projet-31.jpg`.
2. Ouvrez **`public/catalogue.js`**, copiez un bloc existant à la fin de `"templates": [ ... ]`, ajoutez une virgule après le bloc précédent et modifiez `id` (`"31"`), `title`, `designer`, `developer`, `image` (`"/images/projet-31.jpg"`), `liveUrl` et `zipUrl`.
3. Enregistrez le fichier et rechargez la page.

### Supprimer un template
1. Ouvrez **`public/catalogue.js`**.
2. Supprimez le bloc `{ ... }` complet correspondant au template (ainsi que la virgule qui le précède s'il était le dernier).
3. Enregistrez le fichier.

---

## 5. Mettre le site en ligne sur GitHub (`eracom/portfolios`)

Dépôt cible : `https://github.com/eracom/portfolios.git`

1. Téléchargez le dossier complet du projet sur votre ordinateur et ouvrez un terminal dans ce dossier, puis envoyez les fichiers sur la branche `main` :
   ```bash
   git init
   git branch -M main
   git remote add origin https://github.com/eracom/portfolios.git
   git add .
   git commit -m "Publication initiale Folio 30"
   git push -u origin main
   ```
   *(Vous pouvez aussi utiliser GitHub Desktop ou glisser les fichiers dans **Add file → Upload files** directement sur le dépôt GitHub.)*
2. Sur GitHub (`eracom/portfolios`), allez dans **Settings** → **Pages**.
3. Dans la section **Build and deployment → Source**, sélectionnez **GitHub Actions**.
4. GitHub lance automatiquement la publication grâce au fichier `.github/workflows/deploy.yml` (environ 1 minute). Votre site est ensuite accessible à l'adresse :
   `https://eracom.github.io/portfolios/`

Par la suite, **chaque modification enregistrée sur `public/catalogue.js`** déclenchera automatiquement la mise à jour du site en ligne.

---

## 6. Poids et performance

- Les images incluses ont déjà été compressées en JPEG progressif haute netteté (**~816 Ko au total** pour l'ensemble des visuels).
- Pour garder un chargement rapide lorsque vous ajoutez vos propres captures d'écran dans `public/images/`, exportez-les en **1280 × 720 px** (ratio 16:9) au format **JPG (qualité 80 %)** ou **WebP** (~100 à 180 Ko par image).
