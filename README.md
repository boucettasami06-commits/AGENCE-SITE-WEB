# Devanto

**Trouvez les commerces locaux sans site, créez leur site vitrine, partagez une démo personnalisée avant la vente.**

Devanto est une application SaaS en français pour les indépendants et les agences web :

1. **Explorateur** — recherche par ville ou code postal, rayon (2 à 20 km) et métier ; liste synchronisée avec la carte ; statut « Site détecté » / « Aucun site détecté » ; enregistrement en prospect.
2. **Générateur et éditeur** — trois modèles (restaurant « Table », salon de coiffure « Ligne », artisan « Chantier ») préremplis avec les informations connues ; liste « à compléter » ; édition du titre, de la présentation, des prestations, des horaires, des photos et des coordonnées ; aperçu mobile et ordinateur ; publication d'une URL partageable (`/s/<slug>`, non indexée).
3. **Suivi des prospects** — statuts « À contacter », « Démo prête », « Démo envoyée », « Client » ; fiche avec notes, date de relance, lien vers la démo et message de prospection modifiable à copier (vous l'envoyez vous-même).

Stack : Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Supabase (authentification + persistance), Leaflet/OpenStreetMap.

---

## Démarrer en local (mode démo, sans configuration)

```bash
npm install
npm run dev
# http://localhost:3000 → « Essayer avec des données de démo »
```

Sans variable d'environnement :

- l'espace de démo est créé à la volée (cookie) et les données sont écrites dans `.data/devanto.json` ;
- l'explorateur utilise des **commerces fictifs** (Lyon, Bordeaux, Nantes, Lille, Toulouse, Marseille, Strasbourg, Rennes), marqués « Fictif » partout : numéros dans les plages réservées à la fiction par l'ARCEP, sites sur le domaine réservé `.example` ;
- la rédaction par IA est masquée : l'éditeur propose des textes de départ modifiables.

Autres commandes : `npm run build`, `npm start`, `npm run lint`.

## Mode réel

Copiez `.env.example` en `.env.local` et renseignez :

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL publique, utilisée pour les liens de démo. |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publique Supabase (`sb_publishable_…`, ou l'ancienne clé `anon` via `NEXT_PUBLIC_SUPABASE_ANON_KEY`). |
| `DEMO_ACCOUNT_SECRET` | Secret serveur permettant de créer les comptes de démo si les connexions anonymes sont désactivées (voir ci-dessous). |
| `BUSINESS_PROVIDER` | `google` pour activer le fournisseur réel. |
| `GOOGLE_PLACES_API_KEY` | Clé Google Places API (New), **lue uniquement côté serveur**. |
| `ANTHROPIC_API_KEY` | Optionnel : active le bouton « Rédiger avec l'IA » dans l'éditeur. |
| `NEXT_PUBLIC_MAP_TILES_URL` | Optionnel : serveur de tuiles de carte (`https://…/{z}/{x}/{y}.png`). |

### Supabase

1. Créez un projet sur supabase.com.
2. Exécutez `supabase/migrations/0001_devanto.sql` dans l'éditeur SQL (tables `prospects` et `sites`, politiques RLS par utilisateur, fonction `get_published_site` qui n'expose que la version publiée d'une démo).
3. Mode démo (« Essayer avec des données de démo » : chaque visiteur obtient un espace isolé, limité aux commerces fictifs). Deux possibilités :
   - activer **Anonymous sign-ins** dans *Authentication → Sign In / Providers* ;
   - ou, sans toucher aux réglages d'authentification : exécuter `supabase/migrations/0002_demo_accounts.sql`, choisir un secret (`openssl rand -hex 32`), enregistrer son empreinte comme indiqué en tête du fichier et le renseigner dans `DEMO_ACCOUNT_SECRET`. Le serveur crée alors un compte de démo par visiteur (30 par minute au maximum). `select private.purge_demo_accounts();` supprime ceux de plus de 30 jours.
4. Renseignez les deux variables `NEXT_PUBLIC_SUPABASE_*` puis redémarrez.

Dès que Supabase est configuré, toutes les données passent par Supabase (le fichier local n'est plus utilisé) et la page `/connexion` permet de créer un compte ou de se connecter.

### Fournisseur de commerces (Google Places)

Activez « Places API (New) » dans Google Cloud, créez une clé restreinte à cette API, puis `BUSINESS_PROVIDER=google` et `GOOGLE_PLACES_API_KEY=…`. Le choix « Démo / Réelle » apparaît alors dans l'explorateur pour les comptes connectés (les espaces de démo anonymes restent sur les données fictives). Le géocodage des villes et codes postaux utilise l'API publique `geo.api.gouv.fr`. Respectez les conditions de Google (attribution, conservation des données) et le RGPD pour la prospection B2B.

### IA (optionnel)

Avec `ANTHROPIC_API_KEY`, l'éditeur propose « Rédiger avec l'IA » (accroche, présentation, prestations) via `POST /api/ia`. Pour obtenir une clé : console.anthropic.com. Sans clé, la fonctionnalité est simplement absente.

## Déploiement

Déployable tel quel sur Vercel ou tout hébergeur Node.js. En production, configurez Supabase : le stockage fichier local n'est pas persistant sur une plateforme serverless.

## Structure

```
src/app/                 pages (accueil, /demo, /connexion, /app/…, /s/[slug], /exemples/[modele]) et API
src/app/actions.ts       actions serveur (prospects, sites, publication, authentification)
src/components/          interface (app, éditeur, accueil) et modèles de sites
src/lib/                 types, données de démo, fournisseurs, stockage (Supabase / fichier local)
supabase/migrations/     schéma SQL + RLS
archive/vitrio-prototype ancien prototype HTML statique
```

Photos : Unsplash (licence Unsplash, usage commercial gratuit), stockées dans `public/photos`.
