# Site vitrine Alina Nails — `/institut`

Site premium de l’institut (manucure russe, pédicure, prothésie ongulaire — Lausanne), intégré à ce projet Next.js.

```bash
npm install
npm run dev          # http://localhost:3000/institut
npm run build && npm start
```

## Modifier le contenu : un seul fichier

`src/content/institut.ts` contient le nom, la promesse, les liens (Instagram, Salonkee), le téléphone,
l’adresse, les horaires, les prestations (durée, tarif, soin signature), les photos, les avis et les
nuances du ruban 3D. **Un champ vide masque l’élément correspondant** sur le site.

- **Photos** : déposer les originaux en pleine résolution dans `public/institut/photos/`, puis les déclarer
  dans `photos` (`src`, `largeur`, `hauteur`, `alt`, `cadrage` pour le recadrage mobile, `categorie`).
  La galerie remplace alors automatiquement le nuancier d’attente. Next sert chaque photo en AVIF/WebP,
  à la bonne taille (jusqu’à 3840 px).
- **Logo** : fichier dans `public/institut/`, puis `logo: "/institut/logo.svg"`.
- **Adresse** : renseignée, elle active le bouton « Itinéraire » et les données structurées complètes.
- **Avis** : uniquement des avis authentiques (Salonkee, Google…), avec le prénom tel que publié.

## Scène 3D

`src/components/institut/scene/ruban.ts` : ruban de vernis laqué en géométrie procédurale (Three.js),
déployé au chargement, sensible au pointeur sur ordinateur, autonome sur mobile, qui pivote au premier
défilement. Chargé après le contenu, mis en pause hors écran ou onglet masqué, résolution plafonnée et
ajustée automatiquement.

Le visuel fixe (chargement, absence de WebGL, animations réduites) est un rendu de cette même scène :
`public/institut/affiche/{paysage,portrait}.webp`. Après avoir changé les nuances ou la forme :

```bash
npm run dev
npm run affiche:institut   # nécessite Playwright + Chromium (npx playwright install chromium)
```

## À faire avant la mise en ligne

- Compléter adresse, téléphone, horaires, tarifs et durées, photos, logo et avis (voir ci-dessus).
- Renseigner `urlSite` (balises de partage et données structurées).
- Ajouter les mentions légales / politique de confidentialité exigées en Suisse (LPD).
- Pour servir le site à la racine d’un domaine, rediriger `/` vers `/institut` ou déplacer la page.
