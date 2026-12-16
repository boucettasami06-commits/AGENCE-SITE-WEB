# Alina Nails — site vitrine

Site one-page éditorial pour **Alina Nails**, manucure russe au centre de beauté
Look For You, Lausanne. Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 ·
GSAP (ScrollTrigger, SplitText) · Lenis · Framer Motion.

## Concept

> **« Le geste précis, la matière douce. »**
> Une maison de soin plutôt qu'un salon : grande typographie serif, beaucoup
> d'air, des arches (la forme de l'ongle amande) et une lumière nacrée.

| Rôle | Couleur |
| --- | --- |
| Ivoire (fond) | `#F7F2EC` |
| Nude | `#E8CFC4` |
| Rose poudré profond | `#B98A7E` (texte accessible : `#7E5549`) |
| Noir doux | `#141212` |
| Accent | dégradé chrome / perle |

Typographies : Cormorant Garamond (titres) et Manrope (texte), servies par
`next/font`. Grain argentique léger, filets de 1 px, section « soirée » sombre
pour la carte cadeau et le pied de page.

## Lancer le site en local

Node.js 20.9 ou plus.

```bash
cd alina-nails
npm install
npm run dev        # http://localhost:3000
```

Version de production locale :

```bash
npm run build && npm start
```

`npm run lint` vérifie le code.

## Modifier le contenu

Tous les textes, prix, horaires, liens et images sont dans **`content/site.ts`**.
Il n'y a rien à toucher dans les composants pour changer un prix, un horaire ou
une légende.

- **Prix** : `pricing.tabs` (Mains / Pieds) : `items` pour les soins, `extras` pour les suppléments.
- **Horaires** : `hours` (format 24 h). Le badge « Ouvert / Fermé » est calculé en
  heure de Zurich.
- **Avis** : `content/testimonials.ts` est **volontairement vide**. Ajoutez-y de
  vrais avis (texte, prénom ou initiale, date, source) : le bloc s'affiche tout
  seul dès qu'il y a au moins un avis. N'inventez jamais d'avis.
- **Adresse du site** : sur Vercel, elle est détectée automatiquement (domaine
  de production, puis votre domaine dès qu'il est branché). Pour la forcer,
  définissez la variable `NEXT_PUBLIC_SITE_URL`. Elle sert au sitemap, au robots.txt, à l'Open Graph et au Schema.org.

## Images

Toutes les images sont dans `public/images/`. **Gardez les mêmes noms de
fichiers** : remplacez simplement le fichier par sa version HD. Next.js génère
automatiquement les versions AVIF/WebP à toutes les tailles (jusqu'à 3840 px).
Un étalonnage commun (teinte nude chaude, noirs adoucis, grain) est appliqué en
CSS : les nouvelles photos s'intègrent sans retouche.

### À fournir (photos réelles)

| Fichier | Contenu | Dimensions idéales |
| --- | --- | --- |
| `alina-portrait.jpg` | Portrait d'Alina au travail (mains en avant si elle préfère ne pas montrer son visage). Encore un visuel provisoire : **à fournir en priorité**. Une fois prêt, remplacez `about.image` par ce fichier dans `content/site.ts`. | 1600 × 2000 px (portrait 4:5) |
| `hero.jpg` | Le salon (actuellement utilisé flouté en fond du hero et dans « À propos »). | 3840 × 2560 px (paysage 3:2) |
| `galerie-01.jpg` … `galerie-06.jpg` | Photos du salon et des réalisations d'Alina, **uniquement ses vraies photos**. | 2860 × 2200 px (paysage 13:10), au minimum 1920 px de large |
| `galerie-07.jpg` et suivantes (facultatif) | Réalisations supplémentaires : ajoutez une entrée dans `gallery.items`. | 2860 × 2200 px |

Les photos actuelles du salon font environ 1400 px de large : elles sont nettes
sur un écran classique, mais une version originale HD (fichier d'appareil photo
ou de téléphone, non recompressé par Instagram) rendra mieux sur un écran 4K.

Conseils de prise de vue : lumière du jour, fond clair, mains au centre du cadre
(le recadrage mobile garde le centre ; la position fine se règle avec
`position` dans `content/site.ts`, par exemple `"50% 60%"`).

### Photos d'ambiance (Pexels)

`public/images/pexels/` contient des photos libres de droits (licence Pexels),
téléchargées en 3840 px et converties en AVIF/WebP. Elles servent **uniquement**
à l'ambiance (hero, étapes Signature, textures, fonds) et ne sont jamais
présentées comme le travail d'Alina. Les crédits sont dans
[`CREDITS.md`](./CREDITS.md). Pour les re-télécharger :

```bash
npm run pexels -- --force
```

### Si une image ne se met pas à jour en local

Next.js garde un cache des images optimisées. Supprimez-le puis relancez :

```bash
rm -rf .next/cache/images
```

## Animations et performance

- Le preloader (monogramme « AN » + rideau) et la révélation lettre par lettre
  du titre sont en CSS pur : ils démarrent avant le JavaScript. Ils ne sont
  joués qu'une fois par session.
- GSAP et Lenis ne sont chargés qu'à la première interaction (ou 3,5 s après le
  chargement), pour un premier affichage rapide sur mobile.
- Le hero affiche une photo 4K nette en plein écran (`hero.image` dans
  `content/site.ts`), avec une légère parallaxe à la souris. Sur mobile, elle
  devient une bande pleine largeur sous le titre. Pour la remplacer, fournissez
  une photo paysage d'au moins 3840 × 2560 px, sujet sur la droite.
- `prefers-reduced-motion` est respecté partout : pas d'épinglage, pas de
  défilement doux, contenus affichés directement.

Lighthouse (mesuré en local, simulation mobile 4G) : Accessibilité 100 ·
Bonnes pratiques 100 · SEO 100 · Performance environ 88 sur mobile et 98 sur
ordinateur. Re-mesurez sur l'URL de production avec
[PageSpeed Insights](https://pagespeed.web.dev/).

## Pages légales, cookies et sécurité

- `/mentions-legales`, `/confidentialite` (LPD) et `/cookies` sont des pages séparées, reliées dans le pied de page. Les textes reprennent les données de `content/site.ts` (rubrique `legal`) ; mettez à jour `legal.updated` à chaque modification.
- **À compléter avec Alina** : son nom complet tel qu’inscrit au registre IDE (`legal.owner`) et, si elle le souhaite, une adresse e-mail de contact.
- Le site ne dépose **aucun cookie** et ne charge aucun outil de statistiques : pas de bandeau de consentement. Google Maps ne se charge qu’au clic sur « Afficher la carte ». Si vous ajoutez un outil de mesure d’audience, un pixel ou un formulaire, il faudra mettre à jour la politique de confidentialité et, selon l’outil, ajouter un vrai recueil du consentement.
- En-têtes de sécurité (CSP, nosniff, anti-iframe, Referrer-Policy, Permissions-Policy) : `next.config.ts`. Un nouveau service externe (script, iframe, police) doit y être autorisé, sinon le navigateur le bloque.
- Icônes : `favicon.ico` et `apple-icon.png` sont générés depuis `src/app/icon.svg` avec `npm run icons`.
- Les changements de page se font par chargement complet (rideau de transition conservé) : les animations épinglées de l’accueil sont ainsi toujours démontées proprement.

## Mise en ligne sur Vercel

1. Poussez le dépôt sur GitHub (déjà fait si vous travaillez sur ce dépôt).
2. Sur [vercel.com/new](https://vercel.com/new), importez le dépôt.
3. **Root Directory : `alina-nails`** (le site est dans ce sous-dossier).
   Framework : Next.js, détecté automatiquement. Ne changez pas les commandes
   de build.
4. Variables d'environnement : aucune n'est obligatoire. L'adresse du site est
   détectée automatiquement. Pour la forcer : `NEXT_PUBLIC_SITE_URL` (sans
   barre oblique finale).
5. Cliquez sur **Deploy**.
6. Domaine : dans *Settings → Domains*, ajoutez le domaine, puis créez chez le
   registraire les enregistrements DNS indiqués par Vercel (A `76.76.21.21`
   pour le domaine nu, CNAME `cname.vercel-dns.com` pour `www`). Le HTTPS est
   automatique.
7. Après la mise en ligne : déclarez le site dans Google Search Console
   (sitemap : `/sitemap.xml`) et ajoutez l'URL du site sur la fiche Google
   Business Profile et sur Salonkee.

## Structure

```
alina-nails/
├── content/            # site.ts (tout le contenu), testimonials.ts (vide)
├── public/images/      # photos (mêmes noms à conserver)
├── scripts/            # prepare-pexels.mjs, generate-placeholders.mjs
├── assets/             # polices pour l'image Open Graph
└── src/
    ├── app/            # pages, metadata, sitemap, robots, OG image
    ├── components/
    │   ├── layout/     # Header, Footer, bouton Réserver mobile
    │   ├── motion/     # Lenis/GSAP, curseur, parallaxe, magnétisme
    │   ├── sections/   # une section = un fichier
    │   └── ui/         # boutons, icônes, monogramme
    └── lib/            # horaires (Zurich), Schema.org, GSAP
```
