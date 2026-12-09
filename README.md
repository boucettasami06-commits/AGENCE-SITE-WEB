# Vitrio — v1

Générateur de sites internet avec un CRM et un agent de prospection IA intégrés.

## Objectif
Vendre des sites vitrines à des commerçants qui n'ont pas de site, ou dont le site est mal référencé ou dépassé, en **abonnement** ou en **paiement unique**.

## Parcours dans `app.html`
**1 · Prospecter : page Prospects**
- Option **🤖 Agent IA** directement dans la page :
  - choix d'une zone (ville + rayon) et des types de commerces ;
  - l'agent recense les commerces, récupère leurs coordonnées et audite leur présence web (aucun site, Facebook seul, non référencé, design obsolète, lent) ;
  - il calcule un score, prépare une maquette et un message avec 2 relances.
- Affichage en **liste** (filtres, export CSV) ou en **pipeline** (glisser-déposer jusqu'à « Vendu »).

**2 · Créer : page Créer un site**
- **Import Google** : lien Google Maps et/ou texte copié-collé de la fiche. Le nom, la note, le nombre d'avis, les avis, l'adresse, le téléphone, les horaires, l'activité, la description et les photos sont extraits, puis le site est généré automatiquement.
- Site généré :
  - photos HD jusqu'en 4K (`srcset`), animations (zoom lent sur l'image principale, apparition au défilement, avis qui défilent, menu qui se fixe en haut, bouton d'appel mobile) ;
  - sections : services, à propos, galerie, avis, horaires et plan Google Maps, FAQ, contact.
- **Référencement** :
  - titre « nom + métier + ville », meta description, canonical, Open Graph, géolocalisation ;
  - données structurées Schema.org (LocalBusiness avec horaires, note, adresse) et FAQPage ;
  - sitemap.xml et robots.txt ;
  - score SEO avec conseils.
- **Nom de domaine** : suggestions avec disponibilité et prix.
- Tout site créé est rattaché à un prospect ou à un client.

**3 · Vendre : pages Clients et Offres**
- « Vendre » : choix de la formule (abonnement ou paiement unique), du prix et du domaine, puis **mise en ligne en 8 étapes** : paiement, domaine, DNS, HTTPS, déploiement, fiche Google Business, Search Console, indexation.
- **Client actif = tout est fait**. Le désactiver suspend son site. Interrupteur de notifications par client. Bouton « paiement reçu ».
- Notifications : échéances, retards de paiement, mises en ligne inachevées, clients désactivés.

## Ce qui est simulé dans cette version
- Recherche de commerces (en production : Google Places API).
- Disponibilité et achat des domaines (API d'un registrar : OVH, Gandi, Vercel Domains).
- Étapes de mise en ligne (Stripe, déploiement Vercel, Google Business Profile, Search Console).
- L'import analyse le texte collé. Pour récupérer automatiquement une fiche à partir de son seul lien, il faudra un serveur avec l'API Google Places.
- Les données sont enregistrées dans le navigateur (en production : Supabase ou Neon).

## Lancer
Aucune installation : ouvrir `index.html`, ou lancer `npx serve .`.
Les données sont enregistrées dans le `localStorage` du navigateur. Le bouton « Réinitialiser la démo » les remet à zéro.

## Structure
- `js/generator.js` : moteur de génération (photos HD, animations, SEO)
- `js/importer.js` : analyse d'une fiche Google (lien + texte)
- `js/agent.js` : agent de prospection (simulé)
- `js/data.js` : données de démo et persistance
- `js/app.js` : interface et routeur

