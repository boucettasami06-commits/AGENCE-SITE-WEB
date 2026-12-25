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
| CRM : 9 statuts de suivi | Nouveau, À contacter, Contacté, Intéressé, Rendez-vous, Devis envoyé, Client signé, Refusé, À relancer. Les fiches existantes gardent leur étape (1er échange → Contacté, 2e échange → Intéressé, Décision → Devis envoyé, Payé → Client signé, Pas intéressé → Refusé). Un commerce ajouté arrive en « Nouveau » ; « Pas de réponse » ou « À rappeler » le passent en « À relancer ». Migration 0024 appliquée (réversible). | Testé en local et en production. |
| Export de l'espace (portabilité) | « Mon entreprise » → « Exporter mes données » : prospects en CSV (Excel, Numbers, Sheets ; formules neutralisées) ou tout l'espace en JSON (prospects et appels, démos, devis et factures, rappels, objectifs, réglages). Accès réservé à la session connectée. | Testé en local et en production. |
| Chiffres cliquables | Tableau de bord, Aujourd'hui, Suivi des affaires, Objectifs, page d'un membre, Devis et factures : chaque compteur et chaque barre ouvre la liste filtrée (ex. « Prospects en cours » → prospects ni signés ni refusés ; « RDV fixés » → appels concernés ; « Devis envoyés » → ces devis). | Testé en local et en production. |
| Réservation en ligne sur la fiche | Planity, Salonkee, Treatwell, Fresha, Booksy, Kiute, Wecasa, Doctolib, TheFork, Zenchef… repérés sur son site, sa fiche Google (Places API) ou OpenStreetMap, avec l'origine du lien. Affiché en tête de fiche, en badge dans la liste et dans « Pourquoi contacter » (« Réserve via Planity, sans site à son nom »). | Testé en local et en production. |
| Paiement Whop (code) | Page « S'abonner » (/app/abonnement) et « Acheter des crédits » (/app/credits/acheter) : récapitulatif, case des conditions non précochée, lien de paiement Whop créé côté serveur avec le compte en métadonnées. Webhook /api/whop/webhook : signature vérifiée (exemple officiel Whop), relecture de l'abonnement ou du paiement chez Whop, crédits accordés une seule fois, remboursement des packs. Inactif tant que les clés et BILLING_ENABLED ne sont pas posés. | Testé en local avec un faux Whop (9 cas). |
| Parcours d'accueil verrouillé | Compte inscrit sans abonnement : arrivée sur l'explorateur, reste du menu et des pages flouté, fiche → « Créer son site » → 4 formats → écran « Nous générons votre site » → offres par-dessus le site flouté. Administrateurs et abonnés non concernés ; `ONBOARDING_LOCK=0` le désactive. | Testé en local de bout en bout (ordinateur et téléphone). |
| Explorateur : deux familles de prospection | Deux cartes « Sans site internet » / « Avec site internet » (une ou les deux), liste, compteurs et ajout au CRM alignés sur le choix. Une page Facebook, Instagram, un annuaire ou une plateforme de réservation ne compte pas comme un site. « Avec site » ne propose au CRM que les sites où l'analyse a relevé des points précis. Catégorie affichée dans les résultats et dans le CRM. | Testé en local (ordinateur et téléphone) : filtres, ajout au CRM, pas de doublon. |
| Flèche de retour | Flèche commune en haut à gauche des sous-pages et des étapes (questionnaire d'accueil, explorateur, formats, site, paiement, objectifs, documents, équipe) : page d'avant quand elle existe dans l'application, sinon page parente ; saisies conservées. | Testé en local (ordinateur et téléphone). |
| Environnement bêta | Page « Environnement bêta » (/app/beta, administrateur ou compte de test) : trois comptes de test Starter, Pro, Business en adresse .example, soumis aux offres même avant le lancement ; changement d'offre, paiements simulés (accepté, refusé, en attente), renouvellement, impayé, résiliation, expiration, crédits fictifs, avance du temps, remise à zéro, arrivée de prospects fictifs (marqués « fictif », numéros de fiction), matrice des droits, checklist, journal. Aucun paiement, e-mail ni nom de domaine réel depuis un compte de test. Migration 0026 (réversible). | Testé le 24/12/2026 avec les sessions réelles des trois comptes : 52 tests de la checklist réussis, 1 à vérifier par l'administrateur (écran Administration). Non testé : l'interrupteur du mode bêta et l'ouverture d'un compte depuis la session de l'administrateur (identifiants non disponibles). |
| Achat de pack : page introuvable | La lecture des packs sans session échouait (règle de lecture appelant une fonction interdite au rôle anonyme) : page d'achat d'un pack « introuvable », lien de paiement impossible, pack non reconnu par le webhook. Migration 0027 (réversible). | Page d'achat ouverte en local et en production, pack crédité dans le bon portefeuille (paiement simulé). Le paiement réel d'un pack reste à tester une fois Whop relié. |
| Liste des prospects | L'onglet Prospects n'a plus de colonnes Kanban : une liste (tableau sur grand écran, cartes sur tablette et mobile) avec nom, métier, ville, téléphone, site, statut modifiable, démo, date d'ajout et les actions Appeler, Créer une démo, Fiche. Statuts en filtres avec leur nombre ; recherche, ville, métier, avec/sans site, avec/sans démo, priorité, combinables ; tri sur 7 critères, croissant ou décroissant ; pagination 25 / 50 / 100 avec « Prospects 1 à 25 sur 949 », numéros de pages, Précédent / Suivant. Tout l'état vit dans l'adresse : en revenant d'une fiche on retrouve la même page, les mêmes filtres, la même recherche et le même tri. La base filtre, trie, compte et pagine (fonction `prospects_page`, migration 0028) ; le menu calcule ses compteurs en base (`prospects_nav`, migration 0029) au lieu de relire tout le CRM. | Testé sur des comptes de test avec 949 et 3 500 prospects fictifs : 31 contrôles de la base par compte (76 filtres seuls ou combinés comparés à un calcul indépendant, parcours complet des pages sans doublon ni manque, tris), 53 contrôles d'interface par compte (ordinateur, portable, tablette, mobile), 8 en mode équipe. Les autres pages de suivi (Aujourd'hui, Tableau de bord, Objectifs) relisent encore tout le CRM côté serveur. |
| Ajouter un prospect depuis un lien | Dans « Ajouter un prospect », un champ « Remplir depuis un lien » : on colle la page qui présente le commerce (réservation, annuaire, page d'information), « Analyser » lit ce qui y est écrit (nom, métier, ville, téléphone, e-mail, adresse, code postal) et remplit la fiche, que l'on relit avant d'ajouter. La fiche est classée « Sans site internet » et garde le lien dans sa présence en ligne ; une case permet de dire que le lien est le site du commerce (fiche « Avec site internet »). Instagram, Facebook, TikTok, LinkedIn, Google et Pages Jaunes ne sont jamais lus : le lien est seulement gardé. Adresses internes refusées, pas de doublon. | Lecture sans IA en production (aucune clé `ANTHROPIC_API_KEY` dans Vercel) : avec la clé, l'IA complète le métier, le contact et un résumé, et chacune de ses réponses est confrontée au texte de la page. Ce passage par l'IA est écrit mais n'a pas pu être testé faute de clé. Non testé non plus sur de vraies pages Planity, TheFork, etc. (inaccessibles depuis l'environnement de test). |
| Explorateur : nombre affiché et nombre trouvé | Quand des filtres masquent des commerces (une seule famille cochée, « Sites à améliorer uniquement », « Avec téléphone »…), le titre dit « 5 affichés sur 163 commerces trouvés », une ligne détaille sans site / avec site et nomme les filtres, et « Tout afficher » les retire. | |
| Galerie : pastille « Tous… » | Dans l'espace de travail, la pastille de « Tous les salons et instituts », « Tous les restaurants »… donne le total de prospects du secteur (comme les autres pastilles), et non plus le nombre de métiers. | |
| Galerie : tous les modèles mélangés | « Modèles de sites » s'ouvre sur « Tous les modèles » : les 64 métiers mélangés (un par secteur à tour de rôle), avec les trois styles Signature, Studio et Immersif en alternance sur les vignettes. Les catégories restent au-dessus pour filtrer ; un clic sur un modèle ouvre ses trois styles. | |
| Modèles immobiliers | Nouvelle catégorie « Immobilier » : « Agence immobilière » (déplacée depuis « Services »), « Immobilier de prestige » et « Gestion locative », chacun en trois styles. Commerces fictifs, numéros de fiction, tarifs indicatifs à relire. La règle d'accès par offre est inchangée (l'immobilier reste hors des secteurs principaux, comme avant). | |
| Création d'un site pour un prospect : métier puis style | Depuis la fiche d'un prospect, « Créer une démo » propose d'abord le modèle adapté à son métier (marqué « Conseillé pour ce commerce », sa catégorie est ouverte), puis le style : Signature, Studio ou Immersif. Les quatre formats classiques restent accessibles par un lien en bas de page. Sur la page suivante, le prospect concerné est en tête de liste et déjà sélectionné. | |
| Explorateur : métiers de l'automobile | La recherche reconnaît « Carrosserie », « Concessionnaire », « Location de véhicules », « Lavage auto / Detailing », « Contrôle technique », « Pneus », « Motos », « Pièces auto » (avant : seul « Garage » l'était, les autres revenaient vides ou étiquetés « Commerce »). Les commerces trouvés portent le bon métier, donc comptent sous le bon modèle dans la galerie. Une activité vague (« Artisan », « Commerce ») n'est plus rattachée à un modèle au hasard. Vérifié sur la source ouverte ; non vérifié sur Google Places (jamais appelé depuis un compte de test). | |

---

## 2. En cours

| Point | Description | Priorité | Dépendances | Critère de fin |
|---|---|---|---|---|
| Relecture juridique | CGU/CGV (`src/lib/legal/terms.ts`, `TERMS_DRAFT`), confidentialité, cookies, mentions légales (`src/lib/legal/pages.ts`, `LEGAL_DRAFT`), annonce –17 % sans date de fin. | P1 | Juriste (FR, CH, UE). | Textes validés, `TERMS_DRAFT` et `LEGAL_DRAFT` passés à `false`. |

---

## 3. À faire

| Point | Description | Priorité | Dépendances | Critère de fin |
|---|---|---|---|---|
| Transfert démo → compte | Récupérer dans un compte les sites créés en démo. | P2 | Décision produit. | Un site de démo réapparaît après inscription. |
| Durée de conservation des espaces de démo | Effacer automatiquement les espaces anonymes inactifs. | P3 | Durée à valider. | Tâche planifiée testée. |
| Onboarding première connexion | Revoir le parcours d'accueil pour le positionnement « professionnels et entrepreneurs » (pas agences). | P3 | — | Parcours relu et testé sur iPhone. |

---

## 4. Bloqué

| Point | Ce qui bloque | Qui débloque | Critère de fin |
|---|---|---|---|
| Paiement Whop : comptes et clés | Code prêt et testé (page « S'abonner », achat de crédits, webhook signé et idempotent sur /api/whop/webhook). Reste : compte Whop vendeur, produits (Starter, Pro, Business avec prix du 1er mois, packs), webhook créé sur https://websolt.app/api/whop/webhook (événements membership.activated, membership.updated, payment.succeeded, refund.created, refund.updated), puis `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET` (et `WHOP_ACCOUNT_ID`, biz_…) dans Vercel, et les identifiants plan_… à saisir dans l'administration. | Vous (Whop, Vercel). | Paiement test validé dans le bac à sable Whop. |
| Réduction du premier mois facturée par Whop | Produits Whop avec prix de lancement. | Vous (Whop). | Montant facturé = montant affiché. |
| Ouverture des abonnements | Après Whop et la relecture : je publie la version des conditions (empreinte), passe `TERMS_DRAFT`/`LEGAL_DRAFT` à `false` et pose `BILLING_ENABLED=1`. | Moi, après votre feu vert. | Droits appliqués aux comptes réels. |
| Mentions légales : e-mail de contact | Éditeur, forme, adresse, SIRET, TVA et directeur renseignés dans Vercel (repris des mentions de Budgemy, MIMO DIGITAL SERVICE). Reste `CONTACT_EMAIL` : l'adresse de contact de Websolt. | Vous (choix de l'adresse). | Plus aucun « en cours de publication » sur /mentions-legales. |
| Test réel sur Safari | Mes tests utilisent Chromium (Safari indisponible dans mon environnement). | Vous (Mac et iPhone). | Parcours principaux validés sur Safari. |

---

## À valider (décisions, non bloquantes)

- « 3 styles par prix croissant » (Beauté) : interprété comme les prestations classées du moins cher au plus cher. À confirmer.
- Conservation des achats et acceptations des conditions après suppression d'un compte (obligations comptables) une fois les paiements ouverts : aujourd'hui ils sont effacés avec le compte (aucun paiement n'existe encore).
- Sens exact de « Website Signature », périmètre des modèles en Pro, report des crédits, création depuis un prospect en Starter, offre Formations.
