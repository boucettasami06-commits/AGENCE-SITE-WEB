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
| `AUTH_RELAY_URL` | Facultatif. Adresse déjà déclarée auprès de Supabase Auth, par laquelle repasse le retour de Google tant que l'adresse publique n'y est pas ajoutée (Authentication → URL Configuration). |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publique Supabase (`sb_publishable_…`, ou l'ancienne clé `anon` via `NEXT_PUBLIC_SUPABASE_ANON_KEY`). |
| `DEMO_ACCOUNT_SECRET` | Secret serveur permettant de créer les comptes de démo si les connexions anonymes sont désactivées (voir ci-dessous). |
| `BUSINESS_PROVIDER` | `google` pour activer le fournisseur réel. |
| `GOOGLE_PLACES_API_KEY` | Clé Google Places API (New), **lue uniquement côté serveur**. |
| `ANTHROPIC_API_KEY` | Optionnel : active le bouton « Rédiger avec l'IA » dans l'éditeur. |
| `VERCEL_API_TOKEN` | Optionnel : jeton d'accès Vercel, **lu uniquement côté serveur**. Il autorise le raccordement automatique des noms de domaine (voir « Noms de domaine »). |
| `VERCEL_TEAM_ID` | Identifiant de l'équipe Vercel du projet (`team_…`), si le projet appartient à une équipe. `VERCEL_PROJECT_ID` est fourni par Vercel. |
| `DOMAIN_SWEEP_KEY` | Optionnel : clé de la vérification des domaines en arrière-plan (son empreinte est enregistrée en base, voir `0018_domaines.sql`). |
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

## Noms de domaine

La fiche d'un prospect a une section « Nom de domaine » : elle rattache un domaine au site de ce prospect, indépendamment de l'adresse de la plateforme. La même section est reprise sur la page Clients.

- **Domaine existant** : la saisie (ou une adresse collée) est normalisée, le domaine est rattaché au projet Vercel avec sa variante « www » (redirigée vers l'adresse principale), puis la fiche affiche les enregistrements DNS exacts donnés par Vercel — y compris la preuve de contrôle (TXT) s'il en demande une. Si le domaine affiche déjà un site, une confirmation est demandée. Les enregistrements de messagerie ne sont jamais modifiés.
- **Domaine à acheter** : la recherche lit la disponibilité (registre de Vercel avec ses prix si le jeton est configuré, sinon registres publics, sans prix) et propose des variantes. « Choisir » note la demande sur la fiche ; l'achat se confirme et se règle chez le fournisseur (`src/lib/domain-shared.ts` liste les fournisseurs). Rien n'est acheté par l'application. « J'ai acheté le domaine » reprend la demande : le contrôle du domaine reste prouvé par ses DNS. Un domaine acheté chez Vercel avec le compte du projet est reconnu par son API et raccordé sans autre action.
- **Statuts** : « En attente d'achat », « Configuration DNS requise », « Vérification en cours », « Connecté », « Action requise ». « Connecté » n'est affiché que lorsque le domaine répond en https et sert le bon site (en-tête `x-websolt-site` posé par `src/proxy.ts`).
- **Routage** : tout nom d'hôte qui n'est pas celui de la plateforme est résolu en base (`site_for_domain`) et sert le site correspondant à la racine.
- **Vérification en arrière-plan** : tant que la fiche est ouverte, l'état est relu toutes les 20 secondes. Sans personne devant l'écran, `/api/domaines/verifier` relit les demandes en attente : chaque jour (tâche planifiée de `vercel.json`) et à la première visite d'un domaine pas encore confirmé. Elle a besoin de `DOMAIN_SWEEP_KEY`.

Sans `VERCEL_API_TOKEN`, rien n'est simulé : la demande est enregistrée et la fiche indique « Action requise » en nommant la configuration manquante. La logique est dans `src/lib/domain-connect.ts`, les actions dans `src/app/domain-actions.ts`, l'interface dans `src/components/app/DomainSection.tsx`.

## Galerie de modèles

`/modeles` (publique) et `/app/modeles` (dans l'espace de travail) présentent, pour chaque métier, trois styles de site :
Signature, Studio et Immersif. Chaque modèle a sa démonstration complète (`/modeles/<métier>/<style>`, commerce fictif)
et un bouton « Utiliser ce modèle » qui crée le site d'un commerce avec la même composition.

- **Un métier = un fichier** dans `src/lib/catalog/data/<métier>.ts` (commerce fictif, textes, prestations, horaires,
  sections, photos, mise en scène). Les secteurs et l'ordre d'affichage sont dans `src/lib/catalog/sectors.ts`.
- **Ajouter un métier** : écrire sa fiche, l'inscrire dans son secteur, puis
  `node scripts/catalogue.mjs` (régénère la liste et vérifie les fiches),
  `node scripts/profondeur-modeles.mjs <dossier>` puis `python3 scripts/profondeur.py <modele.onnx> <dossier> public/modeles/depth 512`
  (cartes de profondeur du style Immersif), et, serveur lancé, `node scripts/modeles.mjs <métier>` :
  ce dernier vérifie les trois démonstrations sur ordinateur et sur mobile, fabrique les vignettes
  (`public/modeles/vignettes`) et inscrit le métier dans `data/ready.json`. Seuls les métiers inscrits sont affichés.
- **Rendu** : `src/components/models` (un composant par style). Un site créé depuis un modèle garde dans son contenu
  le métier, le style, les sections et la mise en scène ; il reste modifiable dans l'éditeur et publiable comme les autres.
- Les formulaires des démonstrations n'envoient aucune demande.

## Structure

```
src/app/                 pages (accueil, /modeles, /demo, /connexion, /app/…, /s/[slug], /exemples/[modele]) et API
src/app/actions.ts       actions serveur (prospects, sites, publication, authentification)
src/components/          interface (app, éditeur, accueil) et modèles de sites
src/lib/                 types, données de démo, fournisseurs, stockage (Supabase / fichier local)
supabase/migrations/     schéma SQL + RLS
archive/vitrio-prototype ancien prototype HTML statique
```

Photos : Unsplash (licence Unsplash, usage commercial gratuit), stockées dans `public/photos`.
Photos des modèles de la galerie : Pexels (licence Pexels, usage commercial gratuit, sans attribution), servies par le serveur d'images de Pexels dans la taille adaptée à l'écran (jusqu'à 3840 px).
