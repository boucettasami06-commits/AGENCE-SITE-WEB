# Alina Nails — site vitrine

Projet autonome (Next.js 16, React 19, Three.js, Tailwind 4), indépendant du SaaS Devanto.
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
conditions, nuances posées par le pinceau 3D.
**Un champ vide masque l’élément correspondant** sur le site.

- **Photos** : originaux en pleine résolution dans `public/institut/photos/`, puis déclarés dans `photos`
  (`src`, `largeur`, `hauteur`, `alt`, `cadrage` pour le recadrage mobile, `categorie`). La galerie
  remplace alors le nuancier d’attente ; Next sert chaque photo en AVIF/WebP jusqu’à 3840 px.
- **Logo** : fichier dans `public/institut/`, puis `logo: "/institut/logo.svg"`.
- **Adresse** : active le bouton « Itinéraire » et complète les données structurées.
- **Avis** : uniquement des avis authentiques, prénom tel que publié.

## Scène 3D

`src/components/institut/scene/ruban.ts` : ruban de vernis en géométrie procédurale, déployé au
chargement, sensible au pointeur (ordinateur), autonome (mobile), qui pivote au premier défilement.
Chargé après le contenu, en pause hors écran / onglet masqué, résolution plafonnée et adaptative.

Visuel fixe (chargement, sans WebGL, animations réduites) : `public/institut/affiche/*.webp`, rendu de la
même scène. Après un changement de forme ou de nuances : `npm run dev` puis `npm run affiche`
(nécessite Playwright + Chromium).

## Avant la mise en ligne

Données reprises de Salonkee le 15/12/2026 (adresse, horaires, téléphone, tarifs, avis, photos) :
les tenir à jour en même temps que Salonkee. Restent à fournir : logo, e-mail, photos de réalisations
sur mains et pieds (Instagram), `urlSite` (domaine définitif), mentions légales / confidentialité (LPD suisse).
