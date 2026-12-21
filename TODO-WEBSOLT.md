# Websolt : to-do générale

Mise à jour : 21 décembre 2026. Production : websolt.app.
Chaque point indique sa priorité (P1 urgent, P2 important, P3 confort), ses dépendances et son critère de fin.
Rien n'est présenté comme disponible s'il ne fonctionne pas réellement.

---

## 1. Terminé et testé

Chaque point ci-dessous a été construit, déployé, puis vérifié en production (ordinateur et mobile, sans erreur JavaScript).

| Point | Description | Critère de fin (vérifié) |
|---|---|---|
| Explorateur multi-villes | Recherche par pays, villes et métier, carte, filtres sans site / site à améliorer / avec téléphone. | Recherche sur plusieurs villes en production. |
| Fiches prospects | Qualification, type d'enseigne, horaires, meilleur moment pour appeler, actions rapides. | Fiche complète sur un prospect réel. |
| Revérification des sites des prospects | Correction des faux « aucun site ». | Relance sur tous les prospects. |
| Google Places | Complète les numéros manquants (clé dans Vercel). | Numéros remontés en production. |
| Galerie de modèles | 62 métiers × 3 styles (Signature, Studio, Immersif), 186 démos de commerces fictifs. | `scripts/modeles.mjs` : tous les métiers passent. |
| Galerie : vue « Tous » par secteur | « Tous les restaurants », « Tous les salons et instituts »… puis choix du style. | Testé sur /modeles et /app/modeles. |
| Beauté : Coiffure femme | Nouveau modèle (salon féminin, 3 styles) ; tarifs Beauté classés par prix croissant dans chaque rubrique. | Pages, vignettes et cartes de profondeur en production. |
| Utiliser un modèle depuis l'URL d'un site | Lit la page d'accueil publique du commerce et préremplit nom, téléphone, e-mail, adresse ; ses photos remplacent celles du modèle. Adresses internes refusées. | Test de bout en bout en production. |
| Paywall à la génération | Progression réelle, aperçu flouté et illisible côté serveur, offres, Pro mis en avant, site retrouvé après abonnement. | Testé local et production. |
| Offre de lancement | –17 % le premier mois : Starter 24 €, Pro 49 €, Business 82 €, puis 29 / 59 / 99 € TTC. `PROMO_ACTIVE=0` pour la couper. | Prix affichés en production. |
| Abonnements et crédits (socle) | Droits par offre vérifiés côté serveur, crédits, packs, conditions, administration. Migration 0020 appliquée. | Tables et plans vérifiés en base. |
| Démo de l'accueil | 6 étapes, progression continue synchronisée sur la scène, étapes terminées cochées, vitesse ×0,5 à ×2, animations réduites respectées. | Testé en production (ordinateur, mobile, animations réduites). |
| CRM : Mes sites | Tous les sites (brouillon, démo publiée, en ligne, en attente d'abonnement), filtres, recherche, liens éditeur / démo / fiche. | Testé en production. |
| CRM : Communications | Historique réel : appels et notes, devis/factures (marqués envoyés, acceptés, payés), relances faites, messages préparés. Aucun envoi simulé. | Testé avec données. |
| CRM existant | Prospects, suivi des affaires en colonnes, carte, calendrier, appels, scripts par métier, automatisations (rappels), équipe, devis et factures, clients, commissions, tableau de bord, objectifs. | En production. |
| Suppression de compte | « Mon compte et mon entreprise » → Supprimer mon compte : efface le compte et toutes ses données (photos comprises). Refusée si un abonnement est en cours. Migration 0021. | Testé en local et en production. |
| Pages légales | Confidentialité, cookies, mentions légales (rédigées d'après le fonctionnement réel), liens en pied de page. | Pages en ligne, non indexées tant qu'elles sont en relecture. |
| FAQ | 43 questions. | En ligne. |
| Prospects : périmètre France / communes | Pays et commune (code INSEE) séparés du libellé de recherche ; « France entière » = filtre national ; « Commune à vérifier » ; tous les prospects chargés (fin du plafond de 1 000) ; compteurs sur fiches uniques, identiques en Liste et Colonnes ; commerces fictifs exclus des comptes réels ; ajout au CRM par bouton ; France entière par lots avec couverture réelle ; dédoublonnage SIRET puis nom + adresse/position ; présence web en 3 états. Migration 0022. | Testé en local et en production. |
| CRM : Mes démos et navigation des fiches | Plusieurs démos par prospect (aucune n'est remplacée) ; onglet « Mes démos » (miniature, entreprise, prospect, date de création, Ouvrir, Modifier, Supprimer) ; « + Créez une démo » en haut de la fiche ; démos du prospect listées sur sa fiche ; un seul bloc « Ajouter des photos » (photothèque du téléphone ou fichiers, sélection multiple, aperçu, retrait, remplacement) ; « Retour aux prospects » (filtres, recherche et position gardés) et « Prospect suivant → » dans l'ordre de la liste filtrée. Migration 0023. | Testé en local et en production. |

---

## 2. En cours

| Point | Description | Priorité | Dépendances | Critère de fin |
|---|---|---|---|---|
| Relecture juridique | CGU/CGV (`src/lib/legal/terms.ts`, `TERMS_DRAFT`), confidentialité, cookies, mentions légales (`src/lib/legal/pages.ts`, `LEGAL_DRAFT`), annonce –17 % sans date de fin. | P1 | Juriste (FR, CH, UE). | Textes validés, `TERMS_DRAFT` et `LEGAL_DRAFT` passés à `false`. |

---

## 3. À faire

| Point | Description | Priorité | Dépendances | Critère de fin |
|---|---|---|---|---|
| Statuts du CRM | Passer aux 9 statuts demandés (Nouveau, À contacter, Contacté, Intéressé, Rendez-vous, Devis envoyé, Client signé, Refusé, À relancer). Aujourd'hui : 6 étapes dont les noms sont déjà personnalisables. Demande une migration des données existantes. | P2 | Validation de la correspondance ancien → nouveau statut (voir « À valider »). | Migration réversible appliquée, aucune fiche perdue, suivi et tableaux à jour. |
| Transfert démo → compte | Récupérer dans un compte les sites créés en démo. | P2 | Décision produit. | Un site de démo réapparaît après inscription. |
| Export de l'espace | Télécharger ses données (prospects, documents) avant suppression : droit à la portabilité. | P2 | — | Export CSV/JSON depuis « Mon compte ». |
| Durée de conservation des espaces de démo | Effacer automatiquement les espaces anonymes inactifs. | P3 | Durée à valider. | Tâche planifiée testée. |
| Onboarding première connexion | Revoir le parcours d'accueil pour le positionnement « professionnels et entrepreneurs » (pas agences). | P3 | — | Parcours relu et testé sur iPhone. |

---

## 4. Bloqué

| Point | Ce qui bloque | Qui débloque | Critère de fin |
|---|---|---|---|
| Paiement Whop (page d'abonnement et webhook) | `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET` et les produits Whop (Starter, Pro, Business, packs). | Vous, dans Whop puis Vercel. | Paiement test validé, webhook idempotent vérifié. |
| Réduction du premier mois facturée par Whop | Produits Whop avec prix de lancement. | Vous (Whop). | Montant facturé = montant affiché. |
| Ouverture des abonnements | `BILLING_ENABLED=1` après Whop + relecture juridique. | Vous. | Droits appliqués aux comptes réels. |
| Mentions légales complètes | `LEGAL_EDITEUR`, `LEGAL_FORME`, `LEGAL_ADRESSE`, `LEGAL_IMMATRICULATION`, `LEGAL_TVA`, `LEGAL_DIRECTEUR`, `CONTACT_EMAIL` à renseigner dans Vercel. | Vous. | Plus aucun « en cours de publication » sur /mentions-legales. |
| Test réel sur Safari | Mes tests utilisent Chromium (Safari indisponible dans mon environnement). | Vous (Mac et iPhone). | Parcours principaux validés sur Safari. |

---

## À valider (décisions, non bloquantes)

- Correspondance des statuts CRM : À contacter → À contacter ; 1er échange → Contacté ; 2e échange → Intéressé ou Rendez-vous ; Décision → Devis envoyé ; Payé → Client signé ; Pas intéressé → Refusé. « Nouveau » et « À relancer » seraient de nouveaux statuts.
- « 3 styles par prix croissant » (Beauté) : interprété comme les prestations classées du moins cher au plus cher. À confirmer.
- Conservation des achats et acceptations des conditions après suppression d'un compte (obligations comptables) une fois les paiements ouverts : aujourd'hui ils sont effacés avec le compte (aucun paiement n'existe encore).
- Sens exact de « Website Signature », périmètre des modèles en Pro, report des crédits, création depuis un prospect en Starter, offre Formations.
