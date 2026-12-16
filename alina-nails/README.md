# Alina Nails — site vitrine

Projet autonome (Next.js 16, React 19, WebGL, Tailwind 4), indépendant du SaaS Devanto.
Déployé sur le projet Vercel **alina-nails** (Root Directory : `alina-nails`).

```bash
cd alina-nails
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Modifier le contenu : un seul fichier

`src/content/institut.ts` : nom, promesse, liens (Instagram, Salonkee), téléphone, adresse, horaires,
prestations (groupe Mains/Pieds, durée, tarif, mise en avant, soin signature), photos, avis, note globale,
conditions.
**Un champ vide masque l’élément correspondant** sur le site.

- **Photos** : originaux en pleine résolution dans `public/institut/photos/`, puis déclarés dans `photos`
  (`src`, `largeur`, `hauteur`, `alt`, `cadrage` pour le recadrage mobile, `categorie`). La galerie
  remplace alors le nuancier d’attente ; Next sert chaque photo en AVIF/WebP jusqu’à 3840 px.
- **Logo** : fichier dans `public/institut/`, puis `logo: "/institut/logo.svg"`.
- **Adresse** : active le bouton « Itinéraire » et complète les données structurées.
- **Avis** : uniquement des avis authentiques, prénom tel que publié.

## Premier écran (WebGL)

`src/components/institut/HeroPhotos.tsx` : diaporama plein écran des photos de l’institut, transition
liquide, lent zoom, parallaxe au pointeur et grain, en WebGL natif (aucune dépendance). Les photos et
légendes se choisissent dans `src/app/page.tsx` (liste `diapos`). Photo fixe affichée au chargement,
sans WebGL et avec animations réduites ; rendu en pause hors écran et onglet masqué, résolution plafonnée.

Photos Salonkee (1430 px à l’origine) agrandies en 3840 px par super-résolution : pour un rendu encore plus net, remplacer
les fichiers de `public/institut/photos/` par les originaux (mêmes noms) et mettre à jour leurs dimensions.

## Avant la mise en ligne

Données reprises de Salonkee le 15/12/2026 (adresse, horaires, téléphone, tarifs, avis, photos) :
les tenir à jour en même temps que Salonkee. Restent à fournir : logo, e-mail, photos de réalisations
sur mains et pieds (Instagram), `urlSite` (domaine définitif), mentions légales / confidentialité (LPD suisse).
