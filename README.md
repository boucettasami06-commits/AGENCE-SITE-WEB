# Assemblia — v1

Plateforme d'engagement pour associations, fédérations et organisateurs d'événements, avec un CRM et un agent de prospection IA intégrés.

## Contenu
- `index.html` : site vitrine (présentation, modules, CRM, agent IA, tarifs).
- `app.html` : application de démonstration.
  - Tableau de bord (KPI, inscriptions, activité CRM)
  - Événements et inscriptions (chaque inscription crée ou met à jour un contact dans le CRM)
  - Prix et candidatures
  - Appels à communications (relecture et décision)
  - **CRM** : contacts (recherche, filtres, fiche 360°, historique, export CSV) et pipeline en kanban (glisser-déposer)
  - **Agent de prospection** : ciblage → recherche → enrichissement → scoring → messages personnalisés (séquence de 3 messages) → validation humaine → ajout au CRM et au pipeline

## Lancer
Aucune installation : ouvrir `index.html` dans un navigateur, ou `npx serve .`.
Les données sont enregistrées dans le `localStorage` du navigateur. Le bouton « Réinitialiser la démo » les remet à zéro.

## Limites de la v1
- L'agent de prospection génère des prospects **fictifs** (`js/agent.js`).
- Prochaines étapes : backend et base de données (Supabase ou Neon), authentification, vraie source d'entreprises (API SIRENE, Pappers), rédaction des messages par un LLM côté serveur, envoi d'e-mails.
