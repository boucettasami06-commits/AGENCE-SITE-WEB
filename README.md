# Vitrio — v1

Générateur de sites internet avec un CRM et un agent de prospection IA intégrés.

## Contenu
- `index.html` : site vitrine. Le hero affiche en boucle des sites générés.
- `app.html` : application.
  - **Générateur** : fiche entreprise (nom, activité, ville, contact), 11 métiers, 3 styles, couleur, choix des sections. Aperçu en direct (ordinateur et mobile), plein écran, téléchargement HTML, enregistrement, publication (simulée).
  - **Mes sites** : galerie avec miniatures, modification, export, suppression.
  - **CRM** : contacts (recherche, filtres, fiche 360° avec sites, opportunités et historique, export CSV) et pipeline kanban (Nouveau → Contacté → Maquette envoyée → Devis → Gagné/Perdu).
  - **Agent de prospection** : métier + ville → entreprises trouvées → audit de présence web → score → maquette générée pour chaque prospect → message et 2 relances → validation humaine → contact, site brouillon et opportunité créés.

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
