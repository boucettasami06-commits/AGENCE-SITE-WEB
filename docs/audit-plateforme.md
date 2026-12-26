# Websolt, plateforme tout-en-un : audit et plan d'intervention

Audit réalisé le 26 décembre 2026, en lecture seule : aucune ligne de code, aucune donnée et aucun réglage n'ont été modifiés pour le produire. Il couvre les trois demandes liées : la plateforme tout-en-un, le système multi-utilisateurs et la refonte du calendrier.

Sources : lecture du code et des 36 migrations, et relevé direct de la base de production (structure, règles d'accès, volumes). Ce qui vient du relevé de la base est noté « vérifié en base » ; le reste vient de la lecture du code.

---

## 1. État des lieux de l'architecture

**Technique.** Next.js 16 et React 19 hébergés chez Vercel, base Supabase (Postgres), paiement prévu chez Whop (code prêt, compte non ouvert). Trois tâches quotidiennes tournent chez Vercel : vérification des noms de domaine, purge des espaces de démonstration inactifs, validation des parrainages.

**Base de données (vérifié en base).** 39 tables, toutes protégées par des règles d'accès au niveau des lignes. Les opérations sensibles (crédits, abonnements, parrainage) passent par des fonctions de la base, jamais par l'écran seul.

**Volumes (vérifié en base).** 354 comptes, dont 347 espaces de démonstration, 3 comptes de test et **4 comptes réels**. Environ 3 000 fiches prospects (dont les 952 de votre compte), 90 sites, 9 comptes ayant des devis ou factures. Aucun abonnement réel : les 3 abonnements enregistrés sont ceux des comptes de test.

**Comment un compte est isolé aujourd'hui.** Chaque ligne porte le compte qui l'a créée (`owner_id`). Les tables métier (prospects, sites, documents, rappels, veilles) portent en plus une équipe facultative (`team_id`). La règle d'accès est : « c'est ma ligne, ou elle appartient à mon équipe ».

**Les équipes existent déjà, sous une forme simple (vérifié en base).** Tables `teams` et `team_members`, 5 équipes et 8 membres, presque uniquement des essais (9 prospects, 3 sites et 1 document rattachés à une équipe). Limites actuelles :

- un utilisateur ne peut appartenir qu'à **une seule équipe** (c'est la clé de la table) ;
- deux rôles seulement : administrateur et prospecteur ;
- invitation par un lien unique partagé, sans e-mail, sans expiration ;
- tous les membres lisent, modifient et suppriment toutes les données de l'équipe ;
- l'abonnement et les soldes restent ceux du responsable ; ses membres les utilisent.

**Abonnements, jetons, crédits CRM.** Solide : deux portefeuilles distincts, lots datés, journal non modifiable, débit atomique dans la base, webhook signé et rejouable sans double effet, environnement de test avec paiements simulés. Les offres et leurs limites sont en base et modifiables dans l'administration (aujourd'hui : Starter 1 utilisateur, Pro 3, Business 7).

**Conclusion sur l'architecture.** Le socle multi-entreprises n'est pas à inventer : il faut **généraliser l'équipe actuelle en espace de travail**, plutôt que reconstruire. C'est la raison pour laquelle le chantier est faisable sans casser l'existant.

---

## 2. Fonctionnalités déjà disponibles

| Domaine | Ce qui fonctionne | Ce qui est partiel |
|---|---|---|
| Explorateur | Recherche par métier, ville (plusieurs à la fois) et pays (20 pays francophones) ; sources publiques (SIRENE, OpenStreetMap) ; repérage « sans site internet connu » puis vérification ; analyse de qualité du site ; veilles (recherches enregistrées, 10 max) ; contrôle des doublons à l'import. | Pas de recherche par région ou département ; pas d'historique des recherches. |
| CRM | Fiche prospect (coordonnées, site, réseaux, source, responsable, notes, appels, démos, devis et factures liés) ; liste paginée côté serveur avec filtres et recherche ; 9 étapes renommables ; export CSV ; score du prospect. | Un seul prochain rendez-vous par fiche ; nom, métier et adresse non modifiables après création ; historique limité aux 200 dernières entrées. |
| Sites et démos | 64 métiers × 3 styles ; plusieurs démos par prospect ; « Mes démos » ; modification puis publication ; nom de domaine du client ; compteur d'ouvertures ; formulaire de contact sur les sites en ligne. | Pas de duplication ; pas d'historique des versions. |
| Devis et factures | Création, envoi réel par e-mail (si la clé d'envoi est posée) ou par lien, acceptation en ligne d'un devis, conversion en facture, échéance, TVA, mentions, verrouillage des documents envoyés. | Numérotation fixe ; un seul état « payée », sans montant ni date de règlement partiel ; PDF par impression du navigateur. |
| Organisation | Objectifs personnels calculés sur les vraies ventes ; page « Aujourd'hui » ; calendrier mois et semaine (lecture seule) ; rappels ; 4 règles automatiques qui créent des rappels. | Voir le point 3. |
| Équipe | Lien d'invitation, attribution d'un prospect, page par membre, commissions. | Voir le point 3. |
| Abonnement | Offres, jetons, crédits CRM, packs, parrainage, administration, environnement de test. | Paiement réel non ouvert (compte Whop à créer). |

**N'existent pas du tout :** projets clients et checklist de production, portail client, acomptes et paiements partiels, avoirs, abonnements facturés à vos clients, import CSV, fusion de fiches, archivage, filtres enregistrés, journal des modifications, vue en colonnes du pipeline, moteur d'automatisations (déclencheur, condition, action), tableau de bord dirigeant filtrable, API et webhooks sortants.

---

## 3. Problèmes identifiés

### A. Sécurité du travail en équipe (à corriger en premier)

1. **Un membre retiré garde la main sur ce qu'il a créé.** La règle « c'est ma ligne » reste vraie après son départ : il peut encore lire, modifier ou supprimer les prospects et sites qu'il avait créés dans l'équipe.
2. **Supprimer le compte d'un membre supprime ses données d'équipe**, par cascade.
3. **Les réglages de l'équipe sont modifiables par n'importe quel membre** en écrivant directement dans la base : le contrôle « réservé à l'administrateur » n'existe que dans l'application.
4. **Un membre peut enregistrer une ligne au nom d'un autre compte** de l'équipe.
5. **Le lien d'invitation est unique, sans expiration, visible de tous les membres.** Un visiteur sans compte qui l'ouvre reçoit un espace de démonstration, puis rejoint l'équipe.
6. **Créer une équipe n'est pas réservé aux offres Pro et Business** dans la base (seule l'entrée dans l'équipe est limitée).
7. **À la création d'une équipe, seuls les prospects et les sites sont partagés** : devis, factures, rappels et veilles existants restent personnels.

Portée réelle aujourd'hui : faible, puisque les équipes ne servent presque qu'aux essais. Mais ces défauts interdisent d'ouvrir le travail à plusieurs en l'état.

### B. Données et fiabilité

8. **Historique des échanges fragile.** Les appels et remarques sont rangés dans un seul champ de la fiche, réécrit en entier à chaque ajout et coupé à 200 entrées : deux enregistrements simultanés peuvent s'écraser, et un double clic enregistre deux fois le même appel.
9. **Aucun journal des modifications** : un changement d'étape, de responsable ou de coordonnées ne laisse aucune trace.
10. **La suppression d'un prospect est définitive**, et emporte ses sites et rappels.
11. **Numérotation des devis et factures par personne** et non par entreprise : deux membres d'une équipe peuvent émettre le même numéro. La conversion devis → facture ne vérifie pas côté serveur que le devis est accepté ; la page publique permet d'accepter un devis encore brouillon ou périmé.
12. **Les dates des rappels sont du texte sans fuseau horaire** : inutilisable pour des rappels à l'heure près.
13. **Les automatisations ne tournent que si quelqu'un ouvre « Aujourd'hui »**, leurs erreurs sont ignorées et rien n'est journalisé.
14. **Tableau de bord** : les appels sont attribués aux membres par leur nom, les périodes sont mélangées (30 jours pour les appels, depuis toujours pour les montants). **Commissions** : rattachées au responsable actuel et à la date de dernière modification, pas à la date d'encaissement.
15. **Plusieurs pages chargent tous les prospects** (suivi, carte, appels, clients, tableau) : sans effet aujourd'hui, lent à partir de quelques milliers de fiches par compte.
16. **Aucun test automatique de l'étanchéité entre équipes.**

### C. Textes à corriger (promesses non tenues)

17. La page d'accueil annonce un « Suivi du projet » : aucun module projet n'existe.
18. La page « Communications » écrit que Websolt n'envoie pas d'e-mail, alors que l'envoi d'un devis par e-mail existe.
19. La liste des prospects affiche « Sans site internet » même quand la vérification n'a pas encore eu lieu (l'explorateur, lui, écrit bien « connu »).

### D. Points extérieurs déjà connus

Paiement réel non ouvert (compte Whop), pas de sauvegarde automatique (offre gratuite de Supabase), clé d'envoi d'e-mails non posée, relecture juridique en attente.

---

## 4. Risques de régression

| Risque | Gravité | Parade prévue |
|---|---|---|
| Changer les règles d'accès de toutes les tables : une erreur ouvre des données à un autre compte, ou les cache à leur propriétaire. | Critique | Migration additive et réversible ; tests automatiques d'étanchéité joués avant et après ; comptage des lignes visibles par chacun des 4 comptes réels avant et après (sans lire leur contenu) ; essais sur les comptes de test d'abord. |
| Fonctions de crédits et d'abonnement écrites pour « un utilisateur = un compte ». | Élevée | Garder le portefeuille rattaché au propriétaire de l'espace (c'est déjà le cas en équipe), ajouter seulement « qui a dépensé » et les plafonds. Rejouer les 72 tests et les scénarios de l'environnement de test. |
| Passage de 9 à 11 étapes : les identifiants d'étapes sont écrits en dur dans le code et dans la base. | Élevée | Table de correspondance explicite, conversion en une seule migration, aucun prospect sans étape après conversion (compté). |
| Déplacer l'historique des appels vers une vraie table. | Moyenne | Copie sans suppression de l'ancien champ, comparaison du nombre d'entrées, ancien champ gardé jusqu'à validation. |
| Numérotation des factures par entreprise. | Moyenne | Ne renuméroter aucun document existant ; la nouvelle règle ne s'applique qu'aux suivants. |
| Nouveau menu. | Faible | Progressif : aucune page retirée, les modules non développés ne sont pas affichés. |
| Paiements en cours chez Whop au moment de la bascule. | Nulle aujourd'hui | Aucun paiement réel n'existe encore ; faire la bascule avant l'ouverture. |

**Le moment est favorable** : 4 comptes réels, aucune équipe réellement utilisée, aucun paiement. Chaque mois d'attente rend la bascule plus risquée.

---

## 5. Modifications nécessaires

### Phase 1 — Fondations (espaces de travail)

- **Corriger d'abord les 7 défauts de sécurité** du point 3.A.
- **Espace de travail** : l'équipe actuelle devient l'espace de travail. Chaque compte reçoit un espace personnel ; toute donnée métier appartient à un espace. Un utilisateur peut appartenir à plusieurs espaces.
- **Espace actif** : enregistré côté serveur pour chaque utilisateur et vérifié par la base à chaque lecture. Le navigateur ne peut pas en imposer un autre. Sélecteur dans l'en-tête. Limite assumée : deux onglets du même navigateur affichent le même espace.
- **Cinq rôles et permissions indépendantes** (prospects.view, team.invite, wallet.manage…), vérifiées dans la base et sur le serveur. Valeurs par défaut par rôle ; personnalisation selon l'offre.
- **Invitations nominatives par e-mail** : lien à usage unique, expiration, renvoi, annulation, pas de doublon par adresse, pas de place consommée tant qu'elle n'est pas acceptée.
- **Équipes internes** (Direction, Commercial…) à l'intérieur d'un espace.
- **Visibilité d'un prospect** : personnelle, équipe ou entreprise ; attribution, transfert, historique des responsables.
- **Portefeuille partagé** : inchangé dans son principe ; ajout de « qui a dépensé », solde avant et après, plafonds par collaborateur (jour, mois), autorisation d'achat.
- **Places** : nombre inclus et prix de la place supplémentaire réglables dans l'administration. Facturation réelle des places : dépend de Whop (à vérifier avec leur compte ; limitation documentée si le prorata n'est pas possible).
- **Départ d'un collaborateur** : accès coupé, données conservées, transfert de ses prospects et tâches.
- **Notifications** : la cloche créée pour le parrainage devient le centre de notifications commun.
- **Administration** : liste des espaces, places, consommation, sans accès au contenu des clients.
- **Environnement de test** : quelques comptes de test supplémentaires pour jouer les cinq rôles et plusieurs espaces.

### Phase 2 — CRM

Table des activités (appels, e-mails, rendez-vous, remarques) à la place du champ limité ; journal des modifications ; 11 étapes ; vue en colonnes avec glisser-déposer ; coordonnées modifiables ; plusieurs contacts ; archivage et restauration ; écran des doublons et fusion ; import CSV ; export respectant les filtres ; filtres enregistrés ; attribution en lot.

### Phase 3 — Organisation (calendrier et tâches)

Vraie table d'événements (début, fin, type, statut, participants, lien prospect, client ou projet) et de tâches (priorité, statut, récurrence) ; vues jour, semaine, mois, agenda, équipe, commerciale ; création et déplacement à la souris ; conflits d'horaires ; rappels à l'heure (cloche, puis e-mail quand la clé sera posée) ; proposition d'une prochaine action après un appel, une démo, un devis ; aucune action enregistrée deux fois ; préparation de la synchronisation Google et Outlook, sans l'afficher comme disponible.

### Phase 4 — Production

Projets clients (client, site, responsable, dates, budget, statut, documents, tâches) ; checklist de production en 10 étapes, modifiable ; duplication et versions des démos ; transformation d'une démo en projet ; portail client (un lien sécurisé regroupant démo, devis, factures et avancement).

### Phase 5 — Gestion

Paiements (montant, date, moyen) avec acomptes et règlements partiels ; factures en retard ; avoirs ; relances ; numérotation réglable par entreprise ; PDF généré par le serveur ; export comptable ; abonnements facturés à vos clients (hébergement, maintenance), bien séparés des abonnements Websolt. La conformité légale des documents reste à faire valider : je ne l'affirmerai pas.

### Phase 6 — Automatisations

Moteur déclencheur → condition → action exécuté par le serveur à heure fixe, journal d'exécution, gestion des erreurs, une seule exécution par événement. Les 4 règles actuelles y sont reprises. Aucun e-mail commercial envoyé sans votre accord explicite.

### Phase 7 — Analyse et ouverture

Tableau de bord dirigeant (périodes, collaborateur, équipe), statistiques sur données réelles uniquement, API et webhooks sortants.

---

## 6. Ordre de développement recommandé

1. **Phase 1, par étapes mises en ligne séparément** : sécurité de l'équipe → espaces de travail et sélecteur → rôles et permissions → invitations → portefeuille et plafonds → places et administration.
2. **Phase 3 avant la phase 2** pour sa partie « événements et tâches » : le calendrier a été demandé en premier, et la table des activités du CRM s'appuie sur les mêmes événements. La partie « équipe » du calendrier vient après la phase 1.
3. Phase 2 (CRM), puis 4 (production), 5 (gestion), 6 (automatisations), 7 (analyse).

Chaque phase : migration réversible, tests sur les comptes de test, tests de non-régression, mise en ligne, contrôle en production, compte rendu. Une phase ne démarre pas si la précédente garde une anomalie critique.

---

## 7. Décisions qui vous reviennent

1. **Places incluses.** Votre demande multi-utilisateurs fixe Pro à 2 utilisateurs (+9 € la place) et Business à 5 (+12 €). Le site annonce aujourd'hui 3 et 7. Les deux ne peuvent pas être vrais en même temps : je n'y touche pas sans votre confirmation.
2. **Correspondance des étapes.** Deux étapes actuelles n'ont pas d'équivalent dans vos 11 : « Rendez-vous » et « À relancer ». Proposition : « Rendez-vous » → « Intéressé » avec le rendez-vous conservé au calendrier ; « À relancer » → « Contacté » avec une tâche de relance. « Client signé » → « Gagné », « Refusé » → « Perdu ».
3. **Comptes de test supplémentaires** (4 environ, adresses en `.example`, marqués « test ») dans la base de production, pour jouer les rôles et plusieurs espaces.
4. **Dépendances extérieures inchangées** : compte Whop (facturation réelle des places), clé d'envoi d'e-mails (invitations et rappels par e-mail), offre payante de Supabase (sauvegardes, fortement conseillée avant la phase 1).
