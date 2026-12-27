# Calendrier Websolt — ce qui existe, comment c'est fait

Document de référence de la refonte du calendrier. Il décrit l'état réel : ce qui fonctionne, ce qui n'est pas fait.

## Principe : une action = un seul enregistrement

| Ce que l'on voit dans le calendrier | Où c'est enregistré | Où on le modifie |
|---|---|---|
| Rendez-vous, appel planifié, démonstration, réunion, tâche, relance, indisponibilité | table `calendar_events` (nouvelle) | calendrier, « Aujourd'hui », fiche prospect |
| « Prochaine étape » d'un prospect (date de relance de la fiche) | fiche du prospect (inchangé) | fiche prospect ou calendrier : c'est la même donnée |
| Rappels existants (automatisations, rappels manuels) | table `reminders` (inchangée) | calendrier, « Aujourd'hui », page Automatisations |

Rien n'est recopié d'une table à l'autre : le calendrier lit les trois sources et modifie chacune à sa place. Déplacer une relance dans le calendrier change la date sur la fiche, et inversement.

Un événement répété est **une seule ligne** : les occurrences sont calculées à l'affichage. « Supprimer cette fois » ajoute le jour à la liste `skipped` ; déplacer une occurrence la détache une seule fois (clé `serie:<id>:<jour>`). Un formulaire envoyé deux fois ne crée qu'un événement (clé `form:<identifiant>`, index unique en base).

## Les quatre onglets

- **Objectifs** : objectifs d'activité par jour, semaine et mois (appels, prospects contactés, relances, démonstrations, devis, ventes), modifiables, avec barres de progression calculées sur les données réelles.
- **Aujourd'hui** : chiffres du jour, puis « En retard », « À effectuer aujourd'hui », « À venir ». Cocher termine, un clic ouvre le détail (terminer avec un résultat, « Terminer et planifier la suite », déplacer, modifier, supprimer, ouvrir la fiche). Quand la journée est vide : suggestions utiles.
- **Calendrier** : vues Mois, Semaine, Jour (avec horaires), Agenda, Équipe (une colonne par membre), Commercial (appels, rendez-vous, démonstrations, relances seulement). Navigation, bouton « Aujourd'hui », glisser-déposer, changement de durée par la poignée du bas, création en cliquant un jour ou un créneau, recherche, filtres par catégorie, membre et statut, détection des conflits, export `.ics`.
- **Tableau de bord** : section « Activité et planning » par jour, semaine, mois ou période libre : activité réalisée, rendez-vous prévus / tenus / annulés / manqués / reportés, tâches terminées, retards, taux de tenue, détail par membre.

La création se fait depuis « Ma journée » (« + Tâche », « + Relance », « + Rendez-vous ») et depuis le calendrier (« + Nouvel événement », ou un appui sur un jour). Le bouton « + » de la barre du haut a été retiré : un appui sur le solde de jetons ou de crédits ouvre directement l'ajout. Depuis une fiche prospect, les boutons « + Rendez-vous », « + Appel », « + Relance » préremplissent le prospect.

## Rappels et notifications

- Rappel choisi à la création : 5, 15, 30 minutes, 1 heure, 1 jour avant, ou durée libre.
- Le rappel arrive dans la cloche de l'application (vérifiée chaque minute quand l'onglet est visible). Une seule notification par événement et par échéance (clé unique en base) ; modifier l'heure remplace le rappel, annuler ou supprimer l'événement le retire.
- Une tâche planifiée chaque nuit (`/api/calendrier/rappels`) réarme le rappel suivant des événements répétés.

## Droits

- Chacun voit ses événements. En équipe : les événements de l'équipe sont partagés, **sauf ceux marqués « privé »**, visibles seulement par leur auteur et la personne à qui ils sont attribués.
- Modifier ou supprimer : l'auteur, la personne attribuée, ou l'administrateur de l'équipe. Ces règles sont appliquées par la base (RLS), pas seulement par l'écran.
- On ne peut attribuer un événement qu'à un membre de son équipe, et le lier qu'à un prospect auquel on a accès.
- Un membre retiré de l'équipe perd l'accès aux événements de l'équipe.

## Offres

Aucune restriction nouvelle : le calendrier garde la règle existante (page Calendrier et rendez-vous à partir de Pro, Objectifs selon « plan d'affaires », Tableau de bord selon « statistiques »). En Starter : tâches et relances, visibles dans « Aujourd'hui » et sur la fiche prospect. Le calendrier ne consomme ni jeton ni crédit CRM.

## Ce qui n'est PAS fait (et n'est pas affiché comme disponible)

- Rappels par e-mail et notifications « push » du téléphone : seuls les rappels dans l'application existent.
- Synchronisation Google Agenda / Outlook, liens de prise de rendez-vous, création automatique de liens Meet ou Zoom. Le champ « lien » d'un événement est un lien que l'on colle soi-même.
- Import d'un fichier `.ics`. L'export, lui, fonctionne (lecture seule dans Google Agenda, Apple Calendrier, Outlook).
- Horaires de disponibilité par membre. Les absences et congés se posent comme « indisponibilités » et entrent dans la détection des conflits.
- Propositions de suite : après un appel (dialogue existant), après un événement terminé (« Terminer et planifier la suite »), après un devis (automatisation existante « relance de devis »). Il n'y a pas d'écran de réglage dédié à ces propositions.
- Aucun e-mail commercial n'est envoyé par le calendrier.

## Fichiers

- Base : `supabase/migrations/0037_calendrier.sql` (et son retour arrière `0037_calendrier.down.sql`).
- Règles (sans accès aux données) : `src/lib/calendar.ts`, `src/lib/calendar-stats.ts` ; lecture : `src/lib/calendar-data.ts`.
- Actions serveur : `src/app/calendar-actions.ts`.
- Écrans : `src/components/calendar/` (`CalendarBoard`, `TimeGrid`, `EventDialogs`, `DayAgenda`, `ActivityGoals`, `NewEventButton`).
- Routes : `src/app/api/calendrier/ics` (export), `src/app/api/calendrier/rappels` (tâche de nuit).
- Tests : `tests/calendar.test.mts`.
