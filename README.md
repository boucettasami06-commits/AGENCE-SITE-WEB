# Vitrio — v1

Générateur de sites internet avec un CRM et un agent de prospection IA intégrés.

## Objectif
Vendre des sites vitrines à des commerçants qui n'ont pas de site, ou dont le site est mal référencé ou dépassé, en **abonnement** ou en **paiement unique**.

## Contenu de `app.html`
- **Agent IA** : choix d'une zone (ville + rayon) et des types de commerces. L'agent recense les commerces, récupère leurs coordonnées et audite leur présence web (aucun site, Facebook seul, non référencé, design obsolète, lent). Il calcule un score, prépare une maquette et un message pour chacun, puis ajoute les nouveaux prospects en ignorant les doublons.
- **Prospects** : liste filtrable (étape, état du site, activité), fiche détaillée avec message et relances, maquette, notes, et conversion en client.
- **Pipeline** : kanban des prospects. Déposer une carte dans « Client ✓ » ouvre la conversion.
- **Clients** : formule (abonnement mensuel ou annuel, ou paiement unique), montant, prochaine échéance, lien vers le site, **interrupteur Actif / Désactivé** (un client désactivé a son site suspendu) et **interrupteur Notifications**. On peut aussi enregistrer un paiement reçu.
- **Notifications** : échéances à moins de 7 jours, retards de paiement, clients désactivés (seulement pour les clients dont les notifications sont activées).
- **Offres** : catalogue modifiable des formules d'abonnement et de paiement unique.
- **Générateur** et **Mes sites** : création et personnalisation des sites vitrines (11 métiers, 3 styles), aperçu ordinateur et mobile, export HTML.

## Lancer
Aucune installation : ouvrir `index.html`, ou lancer `npx serve .`.
Les données sont enregistrées dans le `localStorage` du navigateur. Le bouton « Réinitialiser la démo » les remet à zéro.

## Structure
- `js/generator.js` : moteur de génération (fiche → page HTML autonome)
- `js/agent.js` : agent de prospection (simulé)
- `js/data.js` : données de démo et persistance
- `js/app.js` : interface et routeur

## Limites de la v1
- L'agent génère des entreprises **fictives**. La publication est simulée.
- Prochaines étapes : backend et base de données (Supabase ou Neon), comptes utilisateurs, vraie source d'entreprises (Google Places, API SIRENE), textes rédigés par un LLM, hébergement réel des sites (Vercel), envoi des e-mails.
