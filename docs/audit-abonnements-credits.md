# Websolt — Audit avant abonnements et crédits

*Audit en lecture seule du 21 décembre 2026. Aucune ligne de code ni de base de données n'a été modifiée.*

---

## 1. Ce qui existe aujourd'hui

### Architecture
- **Application** : Next.js 16.5, React 19.3 et Tailwind v4, hébergée sur Vercel. Pousser sur la branche déclenche la mise en ligne.
- **Base de données et comptes** : Supabase (Postgres et Auth).
  - On peut se connecter par e-mail et mot de passe, avec un compte confirmé directement par le serveur (`create_account`), ou avec Google.
  - Des espaces de démonstration anonymes sont aussi disponibles.
- **Accès aux données** : tout passe par une couche unique, le « Repo » (`src/lib/store/supabase.ts`). Chaque ligne appartient à son compte (`owner_id`), protégée par RLS.
- **Base de production** :
  - 2 vrais comptes ;
  - 246 comptes au total, presque tous des démonstrations ;
  - 2 058 prospects ;
  - 82 sites, dont 0 conçu par l'IA.

### Recherche de prospects (coût actuel ≈ 0 €)
- **France** :
  - le registre SIRENE (API publique gratuite) ;
  - complété par OpenStreetMap (Overpass, gratuit, usage raisonnable demandé).
- **Google Places** est déjà codé mais pas actif, car la clé `GOOGLE_PLACES_API_KEY` est absente. Il ne servirait qu'à compléter les numéros manquants et à afficher la fiche Google, avec un plafond de 300 consultations par compte et par mois.
- **Enregistrement** : les résultats avec téléphone sont classés automatiquement dans le CRM, sans doublon. La clé de dédoublonnage est l'identifiant de la source.

### Génération de sites — deux moteurs différents

| Moteur | Fonctionnement | Coût par site | État en production |
|---|---|---|---|
| **Modèles instantanés** | 63 métiers × 3 rendus (Signature, Studio, Immersif), remplis avec les données du commerce (nom, coordonnées, photos). Aucun appel à l'IA. | ≈ 0 € | **Actif** : les 82 sites viennent de là |
| **Conception sur mesure par l'IA** (`/api/design`) | 1 écriture complète du site, 1 notation qualité, 1 correction si nécessaire, puis 1 nouvelle notation. Quota actuel : 20 par compte et par mois, décomptées seulement si elles aboutissent. | 0,40 à 2,70 € (voir § 2) | **Inactive** : la clé `ANTHROPIC_API_KEY` est absente |

Les modèles instantanés ne dupliquent pas de contenu IA : la mise en page est déterministe. La conception IA, elle, repart de zéro à chaque fois, sans cache.

### Ce qui n'existe pas du tout
- abonnements, plans ou paiement (aucune intégration Whop ni Stripe) ;
- crédits, portefeuilles ou historique de consommation ;
- espace administrateur ;
- CGU, CGV ou acceptation versionnée ;
- verrouillage des métiers ou des modèles par offre ;
- livraison automatique de prospects par tâche de fond.

Aujourd'hui, l'application est gratuite et entièrement ouverte.

---

## 2. Audit économique

### Prix réels retenus
- **IA** : Claude Opus 5.5, le modèle utilisé par le code, coûte **4 $ par million de jetons en entrée et 20 $ par million en sortie**.
- **Google Places**, Text Search Enterprise (le niveau nécessaire pour obtenir téléphone, site et horaires) :
  - les **1 000 premières requêtes du mois sont gratuites**, pour tout le compte Google de Websolt (ce plafond n'est pas multiplié par client) ;
  - ensuite **35 $ pour 1 000 requêtes**.
- **Whop** :
  - **2,7 % + 0,30 $** par paiement par carte ;
  - environ **+1,5 %** pour les cartes hors États-Unis, donc pour vos clients européens ;
  - certaines sources mentionnent encore 3 % de frais de plateforme sur certaines ventes ;
  - les frais ne sont pas rendus en cas de remboursement.
- **Taux de change retenu** : 1 $ ≈ 0,90 € (hypothèse).

> À vérifier par vous sur les grilles officielles avant de fixer les prix définitifs : celles de Google, de Whop et de votre offre Vercel et Supabase.

### Coût d'une conception IA (estimé d'après le code)

| Étape | Jetons entrée / sortie | Coût |
|---|---|---|
| Écriture du site | ~5 k / ~25 k | ~0,52 $ |
| Notation qualité | ~22 k / ~2 k | ~0,13 $ |
| Correction (si la note est sous 90) | ~27 k / ~25 k | ~0,61 $ |
| Nouvelle notation | ~22 k / ~2 k | ~0,13 $ |

| Scénario | Hypothèse | Coût par conception |
|---|---|---|
| Économique | site court, pas de correction | **≈ 0,41 €** |
| Normal | une correction une fois sur deux | **≈ 0,92 €** |
| Intensif | correction systématique et une modification demandée ensuite | **≈ 2,70 €** |

### Simulation par offre (montants mensuels par client, avant TVA et frais fixes)

On suppose qu'environ 30 % des prospects demandent une consultation Google pour trouver le téléphone.

| | Starter 29 € | Pro 59 € | Business 99 € |
|---|---|---|---|
| Frais de paiement | −1,50 € | −2,75 € | −4,45 € |
| Prospects (100 / 500 / 1 500) | −0,95 € | −4,70 € | −14,20 € |
| **Marge si une génération = site depuis un modèle** | **≈ 26,50 €** | **≈ 51,50 €** | **≈ 80,40 €** |
| Générations IA (20 / 100 / 300), scénario économique | −8 € | −41 € | −123 € |
| Générations IA, scénario normal | −18 € | −92 € | −276 € |
| Générations IA, scénario intensif | −54 € | −270 € | −810 € |
| **Marge si une génération = conception IA (normal)** | **≈ 8 €** | **≈ −40 €** | **≈ −196 €** |

**Conclusion.** Les quotas 20 / 100 / 300 sont tenables uniquement si **une génération signifie un site créé depuis un modèle**. Si chaque génération est une conception IA complète, les offres Pro et Business perdent de l'argent, même dans le scénario économique pour Business.

**Recommandation** : compter les générations sur les modèles, et proposer la conception IA comme un petit quota séparé, ou comme un pack payant. Quelques leviers réduisent aussi son coût :
- passer à un modèle moins cher (environ la moitié du prix) ;
- ne lancer la notation que si le contrôle automatique relève un défaut.

**Points d'attention supplémentaires :**
- **TVA** : si 29 / 59 / 99 € sont des prix TTC, en France le prix hors taxe est 24,17 / 49,17 / 82,50 €. Il faut savoir si Whop agit comme vendeur officiel (il collecte alors la TVA) ou non.
- **Google** : le plafond gratuit de 1 000 requêtes est partagé entre tous vos clients. Avec 100 clients Business consommant 300 consultations chacun, la facture Google atteindrait environ 1 000 $ par mois. Il faut donc un plafond Google par offre.

---

## 3. Ce qui sera réutilisé

| Besoin | Existant réutilisé |
|---|---|
| Générations comptées seulement si elles aboutissent | logique de `/api/design` et de `logDesign` |
| Plafond mensuel Google | `settings.googleLookups`, à transformer en plafond par offre |
| Prospects qualifiés et sans doublon | `saveSearchResults`, la qualification (`qualify`) et la clé de source |
| Recherche multi-villes | explorateur multi-villes et zones de veille (`0017_zones_et_veilles`) |
| Fiche prospect complète (horaires, réseaux, Google, indicateur de données manquantes) | fiches intelligentes livrées récemment |
| Génération depuis un prospect du CRM | `createSite` et `createSiteFromModel` |
| Compte confirmé côté serveur, secrets côté serveur | `create_account`, variables Vercel |

---

## 4. Ce qu'il faut créer

### Tables (une migration, réversible)
- `plans` : nom, prix, quotas prospects et générations, report (3 mois, plafond 2× le quota), métiers et modèles inclus, identifiant de l'offre Whop. Modifiable par l'admin.
- `subscriptions` : compte, offre, statut, période en cours, identifiant Whop, résiliation en fin de période.
- `credit_lots` : chaque attribution de crédits.
  - portefeuille : prospects ou générations ;
  - origine : mensuel, report, achat ou ajustement ;
  - quantité, restant, date d'expiration ;
  - référence unique, ce qui empêche toute double attribution.
- `credit_ledger` : historique **non modifiable** de chaque mouvement, avec une référence unique, ce qui empêche toute double consommation.
- `credit_packs` et `purchases` : packs administrables et achats Whop (paiement, remboursement).
- `webhook_events` : chaque événement Whop enregistré une seule fois (idempotence).
- `terms_versions` et `terms_acceptances` : versions des conditions, et qui a accepté quoi, quand, avec quelle preuve.
- `admins`, `sector_locks` et `delivery_jobs` : administrateurs, métiers verrouillés par offre, livraisons automatiques de prospects.

### Fonctions serveur atomiques (Postgres)
- `consume_credits(compte, portefeuille, n, motif, référence)` :
  - verrouille les lots du compte ;
  - consomme d'abord les crédits mensuels, de l'expiration la plus proche à la plus lointaine, puis les achats par date d'expiration ;
  - inscrit les mouvements dans l'historique ;
  - refuse proprement s'il n'y a pas assez de crédits.
- `grant_period(abonnement, période)` : attribution mensuelle et report plafonné, idempotente pour une même période.

### Écrans
- **Pages publiques** :
  - page **Offres**, avec la mention « Jusqu'à X prospects par mois… » et le lien vers les conditions des crédits ;
  - page des CGU/CGV, accessible depuis le pied de page et le compte ;
  - case à cocher non pré-cochée à l'inscription.
- **Dans l'application** :
  - tableau **Crédits** : solde mensuel, reporté et acheté, expirations, historique, alerte discrète à 20 %, bouton « Acheter des crédits » ;
  - aperçus verrouillés : flou, cadenas, offre requise, bouton de passage à l'offre supérieure ;
  - blocage limité à l'action concernée quand le solde est à zéro : le CRM et les sites restent toujours consultables ;
  - **Livraison automatique** : métier, plusieurs villes, filtres, estimation, enregistrement progressif, nombre réel trouvé, proposition d'élargir la recherche sans la changer d'office.
- **Admin** : offres, packs, soldes, ajustements tracés, achats, consommations, erreurs de récupération, versions des conditions.

---

## 5. Risques de régression et parades

| Risque | Parade |
|---|---|
| Les 2 comptes réels et les démonstrations perdent l'accès | Décision à prendre (§ 7). Les démonstrations gardent un profil « découverte » sans paiement. |
| Une génération ou une recherche est débitée deux fois (double clic, nouvel essai) | Référence unique par action, et débit seulement après l'enregistrement réussi |
| Un webhook Whop arrive deux fois ou dans le désordre | Table `webhook_events`, vérification de signature, traitement idempotent |
| Le code part en production avant les tables | Rien n'est poussé tant que la migration n'est pas appliquée et vérifiée |
| Crédits achetés effacés lors d'un changement d'offre | Les lots achetés sont distincts et ne sont jamais supprimés : seuls les lots mensuels sont recalculés au renouvellement |

---

## 6. Configuration externe nécessaire (rien n'est opérationnel sans elle)

1. **Whop**, à faire par vous :
   - créer les 3 offres mensuelles et les packs de crédits ;
   - ajouter dans Vercel les clés `WHOP_API_KEY` et `WHOP_WEBHOOK_SECRET` ;
   - me donner les identifiants des offres, qui ne sont pas secrets.
2. **Prix des packs**, à me donner : je ne les invente pas, ils seront modifiables dans l'admin.
3. **Optionnel** :
   - `ANTHROPIC_API_KEY` pour la conception IA ;
   - `GOOGLE_PLACES_API_KEY` pour les numéros et fiches Google ;
   - `PEXELS_API_KEY` pour les photos d'illustration.

---

## 7. Points juridiques à faire valider par un avocat

- **Droit de rétractation de 14 jours** (UE et France) pour les contenus numériques : il faut le renoncement exprès du client pour une exécution immédiate. Ce point concerne aussi les clients professionnels selon leur statut.
- **Expiration des crédits achetés** (12 mois) et **report plafonné** : vérifier que ce n'est pas une clause abusive au regard du droit de la consommation.
- **Paiements récurrents** : information avant renouvellement, résiliation simple. En France, la loi impose la résiliation en trois clics.
- **Données des prospects** :
  - base légale RGPD pour la prospection B2B ;
  - respect des licences OpenStreetMap (ODbL) et SIRENE (Licence Ouverte), et des conditions Google ;
  - information des personnes concernées.
- **Droit suisse** : CO et LCD, si Websolt est exploité depuis la Suisse.
- **Clauses de limitation de responsabilité** : elles ne pourront jamais exclure les obligations légales impératives.
- Les clauses B et D que vous avez fournies seront reprises mot pour mot, avec la mention « à faire valider ».

---

## 8. Plan de réalisation (après votre accord)

1. Migration des tables et fonctions, appliquée sur la base de production puis vérifiée.
2. Moteur de crédits côté serveur et tests automatiques : 3 offres, renouvellement, report, expiration, achat, doublon, recherche vide, génération échouée.
3. Permissions centralisées, aperçus verrouillés et tableau Crédits.
4. Page Offres, CGU/CGV versionnées et acceptation à l'inscription.
5. Whop : passage en caisse et webhooks signés et idempotents. Activation de l'abonnement **uniquement** par le webhook.
6. Livraison automatique des prospects.
7. Espace admin.
8. Vérification complète en production (ordinateur et iPhone) et rapport final.

---

## Mise à jour du 21 décembre 2026 — offres Starter, Pro, Business

### Décisions appliquées
- 1 crédit de génération = 1 utilisation d'un modèle Websolt (nouveau site, ou remplacement par un autre modèle). Une génération échouée ou une modification ne coûte rien.
- Pas de formule gratuite avec crédits : « Sans abonnement » = 0 crédit. Le visiteur découvre l'accueil, répond au questionnaire, puis les 3 offres lui sont proposées (fin de /demarrer, y compris « Essayer sans compte »).
- Prix TTC. Starter 29 € (100/20), Pro 59 € (500/100), Business 99 € (1 500/300) : inchangés.
- Packs : 100 = 4,90 €, 300 = 11,90 €, 700 = 24,90 €, 1 500 = 44,90 € (prospects) ; 5 = 9,90 €, 15 = 24,90 €, 30 = 39,90 € (générations) ; 12 mois ; modifiables dans /app/admin.
- Ordre de consommation : inclus, puis reportés, puis achetés.
- Aucun assistant IA : retiré du film de démonstration de l'accueil (faux bouton « Reformuler avec l'IA »), de la visite produit et de la FAQ ; la conception par IA est refusée dès que les offres sont lancées.

### Droits par offre (contrôlés côté serveur)
| | Starter | Pro | Business |
|---|---|---|---|
| Modèles | 1 au choix parmi Studio, Immersif, Signature (choix enregistré une fois par la base) | les 3 rendus, familles principales | tous les rendus, tous les métiers |
| Site depuis un prospect du CRM | non (saisie « Nouveau commerce ») | oui | oui |
| CRM | basique : prospects, statuts, notes, appels, carte, Aujourd'hui | complet : + rendez-vous/calendrier, clients, tableau de bord | avancé : + équipe, commissions |
| Business plan (Objectifs) | non | oui | oui |
| Automatisations | non | relances du suivi (2 règles) | toutes (4 règles) |
| Devis et factures | non | non | oui |

Contrôles : pages verrouillées (écran explicatif + offre requise + lien vers les offres), actions serveur refusées (devis, objectifs, automatisations, équipe, clients, création de site), règles d'automatisation non incluses éteintes à l'enregistrement et à l'exécution.

### Opérationnel (testé en local, offres activées)
Décompte des prospects (doublons gratuits, arrêt au solde), décompte des générations après réussite, modèle unique Starter, verrouillages, page Mes crédits, page Offres + comparatif, page Conditions (version de travail), administration (offres, packs, ajustement tracé, statistiques).

### Reste à faire
- Paiement Whop : page de souscription (case des conditions + redirection), webhook signé et idempotent (fonctions SQL prêtes : billing_apply_subscription, billing_record_purchase, billing_refund_purchase, billing_record_event), achat de packs. Dépend des produits et clés Whop.
- Activer les offres (BILLING_ENABLED=1) seulement après : migration 0020 appliquée, Whop branché, conditions validées par un juriste et publiées (version dans terms_versions).
- Désigner le premier administrateur (ligne dans billing_admins).

### Décisions à prendre
- « Website Signature » : est-ce le rendu Signature (alors réservé à Business, et Starter choisirait parmi Studio et Immersif) ou une autre fonctionnalité ? Implémenté : rendu Signature accessible aux 3 offres.
- Modèles Pro : implémenté « les 3 rendus sur les familles principales » ; Business ajoute sport, automobile, hébergement, créatifs, services.
- Report des crédits (3 mois, plafond 2× le quota) : défini dans le cahier des charges précédent ; la nouvelle to-do demande de ne pas l'activer sans validation. À confirmer.
- Starter sans « site depuis un prospect » : conforme au cahier des charges (fonction Pro), mais limite l'usage ; à confirmer.
- Formations Websolt : citées dans les offres, inexistantes ; non affichées.
