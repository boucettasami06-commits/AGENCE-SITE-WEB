# Carte interactive de prospection des zones francophones européennes : analyse avant développement

Document d'analyse du 26 décembre 2026. **Rien n'a été développé ni modifié.**

Réserve de méthode : l'état du code vient d'une lecture complète du dépôt. Les licences et tarifs des fournisseurs viennent de résumés de recherche de leurs pages officielles (pages non ouvertes directement depuis mon environnement). Les chiffres marqués « à confirmer » sont à relire sur la page officielle avant toute décision.

---

## 1. Audit de l'existant

### Ce qui fonctionne déjà
- **Toute commune est déjà cherchable**, en France comme en Suisse, en Belgique, au Luxembourg et à Monaco : la ville est un champ libre.
- Carte de l'explorateur : déplacement, zoom, regroupement des marqueurs, clic sur un marqueur qui ouvre la fiche, couleurs selon l'état du site.
- Recherche sur plusieurs villes (10 au plus), filtres « sans site connu » / « avec site », « site à améliorer », téléphone.
- Ajout au CRM individuel et groupé, détection des doublons, crédits CRM séparés des jetons.

### Sources actuelles
| Zone | Sources |
|---|---|
| France | Registre officiel des entreprises (gratuit, sans clé) et OpenStreetMap |
| Suisse, Belgique, Luxembourg, Monaco | **OpenStreetMap seul** |

### Ce qui manque ou pose problème
| Constat | Conséquence |
|---|---|
| Aucun niveau région, département, canton ou province ; aucun contour sur la carte | La navigation Pays → Région → Département → Commune est à créer entièrement. |
| Aucun périmètre francophone | Une recherche « Suisse » ou « Belgique » couvre aussi la Suisse alémanique et la Flandre. |
| Le rayon n'est pas réglable et n'est pas respecté | L'interface annonce 20 km mais la recherche utilise 10 km hors de France et les codes postaux de la commune en France. |
| Pas de recherche d'adresse, ni par nom d'entreprise, ni de choix entre villes homonymes | À créer. |
| **Défaut réel** : un commerce trouvé à Genève ou à Bruxelles est rangé dans l'index « France » | À corriger avant d'ouvrir d'autres pays. |
| Le pays d'un prospect est déduit de son indicatif téléphonique ; Monaco (+377) n'est pas reconnu | Un prospect suisse sans numéro international est traité comme français. |
| Le coût en crédits n'est pas affiché avant l'ajout groupé | À ajouter (demandé dans le cahier des charges). |
| « Déjà au CRM » n'est reconnu que pour la même source | Un doublon venu d'une autre source n'est détecté qu'au moment de l'ajout. |
| La recherche interroge des serveurs publics gratuits (Overpass) à chaque fois, sans mémoire | Fragile : ces serveurs demandent un usage raisonnable et bloquent les usages intensifs. Une carte qui cherche à chaque déplacement les saturerait. |
| Deux bibliothèques de cartes différentes (explorateur et page « Carte » du CRM) | À unifier. |
| Quatre listes de métiers non reliées entre elles | À regrouper en une seule table. |

---

## 2. Comparatif des fournisseurs de données

| Source | Couverture des cinq territoires | Téléphone et site | Droit de conserver les fiches | Coût |
|---|---|---|---|---|
| **OpenStreetMap** (extraits téléchargés) | Complète | Partiels | Oui, avec mention de la source et partage à l'identique de la partie OpenStreetMap | Gratuit |
| **Overture Maps** (base ouverte alimentée par Meta, Microsoft, Foursquare) | Complète | Partiels, qualité inégale, doublons | Oui, avec mention | Gratuit |
| **Registre français des entreprises** | France | Non | Oui | Gratuit |
| **Registre belge (BCE)** | Belgique | Parfois | Oui ; restrictions sur le démarchage des indépendants à vérifier dans la licence | Gratuit |
| **Registre suisse (Zefix)** | Suisse, sans beaucoup de petits indépendants | Non | Oui, avec mention | Gratuit |
| Luxembourg, Monaco | Consultation fiche par fiche seulement | Non | Pas de fichier ouvert trouvé | Sans objet |
| **Google Places API** | Complète, la meilleure qualité | Bons | **Non** : seul l'identifiant Google peut être conservé | 32 à 40 $ les 1 000 recherches |
| Fournisseurs professionnels (HERE, TomTom, Foursquare payant, Geoapify) | Complète | Variables | Souvent limité au cache temporaire, à vérifier contrat par contrat | Payant au volume |
| Annuaires (local.ch, Pages d'Or, Editus) | Par pays | Bons | Quotas très bas ou pas d'accès officiel | Inutilisable à l'échelle |

### Pourquoi Google Places ne peut pas être la source principale
- Ses conditions interdisent de conserver les fiches (hors identifiant) et d'afficher ses données sur une carte qui n'est pas Google : incompatible avec un CRM.
- Coût estimé à 1 000 utilisateurs faisant 30 recherches par mois : environ 3 100 $ par mois, sans droit de conservation (mon calcul, hypothèses à ajuster).
- Il reste utile en complément ponctuel et plafonné (par exemple retrouver un numéro), comme le code le prévoit déjà. La clé n'est pas configurée en production aujourd'hui.

### Affichage de la carte et recherche d'entreprises : deux coûts distincts
- **Affichage** : le fond de carte actuel (MapLibre avec OpenFreeMap) est gratuit, sans clé ni limite de vues, usage commercial permis, mais sans engagement de disponibilité. Solution de repli : héberger soi-même le fond de carte en fichiers statiques.
- **Recherche** : c'est là que les coûts peuvent exploser (Google) ou rester nuls (données ouvertes hébergées chez nous).

---

## 3. Architecture technique proposée

### Principe : une base de lieux hébergée par Websolt
Au lieu d'interroger des serveurs publics à chaque recherche, Websolt importe régulièrement les données ouvertes dans sa propre base et y cherche directement.

1. **Base « lieux »** dans la base de données existante, avec l'extension géographique (PostGIS) : commerces d'OpenStreetMap et d'Overture, complétés par les registres officiels (France, Belgique, Suisse) pour l'existence légale et le code d'activité. Une table par source, l'origine de chaque information conservée, les doublons rapprochés par nom et par proximité.
2. **Import planifié** (hebdomadaire ou mensuel) par une tâche automatique gratuite, sans serveur permanent.
3. **Référentiel géographique** : pays → région → département / canton / province → commune, avec codes postaux et contours simplifiés, chargé depuis les sources officielles (IGN pour la France, swisstopo pour la Suisse, Statbel pour la Belgique, données publiques du Luxembourg, OpenStreetMap pour Monaco).
4. **Périmètre francophone** : liste de communes par territoire (Wallonie et Bruxelles-Capitale ; cantons romands, partie francophone du Valais, de Fribourg et de Berne), établie à partir des sources officielles, avec une courte liste manuelle de communes bilingues à valider.
5. **Fournisseur interchangeable** : une interface unique « fournisseur de lieux » dans le code, pour pouvoir ajouter ou remplacer une source sans réécrire l'application.
6. **Carte** : une seule bibliothèque (MapLibre), contours cliquables, fil d'Ariane et bouton retour, recherche dans la zone affichée, barre de recherche géographique (ville, code postal, adresse).
7. **Recherche combinable** : métier, secteur, nom d'entreprise, ville, code postal, rayon réel, pays, région.
8. **CRM** : coût en crédits affiché avant chaque ajout, sélection par cases pour l'ajout groupé, « déjà au CRM » reconnu quelle que soit la source, prospects du CRM visibles sur la carte.

### Filtres d'opportunité : ce qui est vérifiable
| Filtre | Fiabilité | Libellé proposé |
|---|---|---|
| Sans site internet | Les sources ouvertes sont incomplètes (environ 30 à 45 % des commerces y ont un site renseigné) | « Site non renseigné », puis vérification à l'ajout au CRM (moteur déjà en place) |
| Avec site internet | Fiable quand le site est renseigné | « Site renseigné » |
| Site ancien ou peu performant | Vérifiable par analyse du site, limitée en nombre par recherche | « À améliorer (analysé) » ou « Non analysé » |
| Uniquement Instagram ou Facebook | Vérifiable quand le lien est renseigné | Avec l'origine de l'information |
| Uniquement une plateforme de réservation | Vérifiable (26 plateformes reconnues) | Avec l'origine de l'information |
| Présence digitale limitée | Combinaison des précédents | Présentée comme un indice, pas comme une certitude |

Aucune information non vérifiée ne sera présentée comme certaine, et aucun nombre de prospects ne sera affiché sans provenir de données réelles.

---

## 4. Coûts estimés

Coût mensuel supplémentaire, hors abonnements déjà en place. Estimations de ma part, à mesurer sur un import réel.

| Utilisateurs actifs | Base de données | Fond de carte | Import | Total par mois |
|---|---|---|---|---|
| 100 | Offre Pro de la base : 25 $ | 0 | 0 | 25 à 40 $ |
| 1 000 | 40 à 85 $ | 0 à 30 $ | 5 à 20 $ | 60 à 150 $ |
| 5 000 | 110 à 250 $ | 0 à 50 $ | 20 à 40 $ | 150 à 400 $ |

Comparaison avec Google Places pour le même usage : environ 280 $, 3 100 $ et 13 000 $ par mois, sans droit de conservation.

### La seule dépense externe prévisible : l'offre payante de la base de données
- **Utilité** : la base de lieux des cinq territoires pèse plusieurs gigaoctets, au-delà des 500 Mo de l'offre gratuite actuelle. Cette offre apporte aussi les sauvegardes (déjà recommandées dans l'audit).
- **Coût** : 25 $ par mois, 8 Go inclus.
- **Alternatives gratuites** : rester sur les serveurs publics actuels (fragile, sans carte interactive réelle), ou commencer par un seul territoire pilote (par exemple la Suisse romande) pour mesurer la taille réelle avant de décider.

Aucune dépense ne sera engagée sans votre accord.

---

## 5. Limitations à connaître

- **Couverture** : les petits commerces ruraux et les artisans sans vitrine sont sous-représentés dans les bases ouvertes. En France, le registre officiel comble l'existence légale mais sans contact. En Suisse, beaucoup de petits indépendants ne figurent pas au registre. Au Luxembourg et à Monaco, il n'existe pas de registre téléchargeable : la couverture y repose sur OpenStreetMap et Overture.
- **Téléphone et site** : très incomplets dans les sources ouvertes. Le filtre « sans site » produit des faux positifs sans vérification ; c'est pour cela que la vérification à l'ajout au CRM reste indispensable.
- **Fraîcheur** : mises à jour mensuelles au mieux ; des commerces fermés peuvent apparaître.
- **Juridique** : mention des sources obligatoire ; la partie issue d'OpenStreetMap doit pouvoir être partagée à l'identique (les données propres au CRM restent séparées et privées) ; restrictions possibles du registre belge sur le démarchage des indépendants ; règles de prospection applicables aux indépendants. À faire valider par un juriste.
- **Services gratuits** (fond de carte, géocodage) : aucun engagement de disponibilité.
- **Chiffres** : le nombre réel de fiches par territoire et le taux de téléphones et de sites ne peuvent être connus qu'après un import réel. Je ne les ai pas mesurés.

---

## 6. Étapes proposées

| Étape | Contenu | Dépense externe |
|---|---|---|
| 0 | Corrections de l'existant, sans changer le fonctionnement : pays mal rangé dans l'index, Monaco, rayon réel, coût en crédits affiché avant l'ajout. | Aucune |
| 1 | Référentiel géographique et périmètre francophone ; navigation Pays → Région → Département / Canton / Province → Commune avec contours. | Aucune |
| 2 | Territoire pilote : import réel d'un territoire dans la base de lieux, mesure de la taille, de la couverture et des taux de contact. | Aucune (tient dans l'offre actuelle) |
| 3 | Généralisation aux cinq territoires, recherche dans la zone affichée, recherche d'adresse et par nom. | Offre payante de la base |
| 4 | Filtres d'opportunité avec origine de l'information, ajout groupé par sélection, prospects du CRM sur la carte, carte unifiée. | Aucune |
| 5 | Registres belge et suisse, ouverture à d'autres zones frontalières francophones. | Aucune |

L'explorateur actuel reste en service pendant tout le chantier : la nouvelle carte le remplace seulement quand elle fait au moins aussi bien.

---

## 7. Points à valider

1. Architecture « base de lieux hébergée » plutôt que Google Places.
2. Passage de la base de données à l'offre payante (25 $ par mois) au moment de l'étape 3.
3. Territoire pilote pour l'étape 2 (proposition : Suisse romande).
4. Périmètre des communes bilingues (Bienne, Fribourg, Sierre, Morat, communes à facilités autour de Bruxelles) : les inclure ou non.
5. Libellés prudents des filtres (« site non renseigné » plutôt que « sans site »).
6. Validation juridique des licences avant l'ouverture.
