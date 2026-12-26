# Messagerie intégrée Websolt : analyse avant développement

Document d'analyse du 26 décembre 2026. **Rien n'a été développé ni modifié.**

Réserve de méthode : l'état du code vient d'une lecture complète du dépôt. Les règles et tarifs de Google et de Microsoft viennent de résumés de recherche de leurs pages officielles (ces pages n'ont pas pu être ouvertes directement depuis mon environnement). Les chiffres marqués « à confirmer » doivent être relus sur la page officielle avant toute décision d'achat.

---

## 1. Ce qui existe aujourd'hui

| Sujet | Constat |
|---|---|
| Envoi d'e-mails | Un seul envoi réel : les devis et factures, et les demandes reçues par les sites, via le service Resend (clé non configurée en production). Tout le reste ouvre le logiciel de messagerie de l'utilisateur ou copie un texte. |
| Réception | Rien : aucune boîte connectée, aucune lecture d'e-mails. |
| Communications | Page en lecture seule qui regroupe appels, documents et relances. Elle n'a pas de table propre. |
| Fiche prospect | Une seule adresse e-mail par fiche. Un client est un prospect au statut « client ». L'historique des appels et remarques est partagé avec toute l'équipe. |
| Automatisations | Quatre règles qui créent des rappels, déclenchées seulement quand l'utilisateur ouvre la page « Aujourd'hui ». Rien ne tourne quand personne n'est connecté, à part deux tâches quotidiennes. |
| Connexion Google | Elle sert uniquement à se connecter à Websolt. Aucun accès à Gmail n'est demandé. Rien pour Microsoft. |
| Secrets | Aucun chiffrement réversible n'existe dans le code : il faut le créer pour conserver les autorisations d'accès aux boîtes. |
| Confidentialité | Les prospects, documents et rappels sont partagés avec toute l'équipe. Ce modèle **ne doit pas** être repris pour les e-mails. |
| Thèmes | L'application n'a qu'un seul thème visuel (sombre « galaxie »). **Les cinq univers graphiques n'existent pas encore dans le code.** La messagerie utilisera les composants communs, donc elle suivra automatiquement les thèmes le jour où ils existeront. |
| Offres | Les droits par offre sont des oui/non. Un nombre de boîtes ou d'envois par offre demande d'ajouter des limites chiffrées. |

Textes à corriger le moment venu : la FAQ dit que la connexion Gmail n'est pas disponible, et la page Communications dit que Websolt n'envoie pas d'e-mail à votre place.

---

## 2. Solutions techniques possibles

| Solution | Principe | Avantages | Inconvénients |
|---|---|---|---|
| **A. Connexion directe aux fournisseurs (recommandée)** | Websolt parle directement à Gmail (API Gmail) et à Outlook / Microsoft 365 (Microsoft Graph), avec l'autorisation de l'utilisateur (OAuth). | Gratuit à l'usage. Aucun mot de passe. Les e-mails restent chez le fournisseur. Notifications natives. | Démarches de validation chez Google et Microsoft (voir point 3). Deux intégrations à développer. |
| B. Service intermédiaire (Nylas, Unipile, Aurinko) | Un prestataire fait le lien avec toutes les boîtes. | Une seule intégration, développement plus rapide. | Payant par boîte : environ 1 à 5 € par boîte et par mois, soit plusieurs milliers d'euros par mois à 5 000 boîtes. Les e-mails passent par un prestataire de plus. Ne dispense pas des démarches Google. |
| C. Envoi seul | Websolt envoie depuis la boîte de l'utilisateur mais ne lit rien. | Démarche Google légère, sans audit payant. | Pas de boîte de réception, pas de détection des réponses, pas d'historique des messages reçus. |
| D. IMAP / SMTP (boîtes OVH, Ionos, Infomaniak…) | Connexion classique par identifiant. | Couvre les adresses de domaine hébergées ailleurs que chez Google ou Microsoft. | **Exige de conserver un mot de passe**, ce qui contredit votre règle. Pas de notifications : il faut interroger la boîte régulièrement. |

**Recommandation : solution A, livrée par étapes**, en commençant par l'envoi (solution C comme première marche), puis la lecture.

Point à trancher sur la solution D : ces hébergeurs ne proposent pas, à ma connaissance, de connexion sans mot de passe. Deux choix honnêtes seulement : ne pas proposer ces boîtes au lancement, ou accepter un « mot de passe d'application » chiffré, avec accord explicite de l'utilisateur et suppression à la déconnexion. Les adresses de domaine hébergées chez Google Workspace ou Microsoft 365 sont, elles, couvertes par la solution A sans mot de passe.

---

## 3. Autorisations nécessaires

### Google (Gmail et Google Workspace)
| Besoin | Autorisation | Démarche |
|---|---|---|
| Envoyer | « Envoi » (classée sensible) | Vérification de l'application par Google : quelques jours ouvrés, gratuite. |
| Lire, répondre, classer | « Lecture / modification » (classée restreinte) | Vérification renforcée (environ 6 semaines, à confirmer) **et évaluation de sécurité annuelle par un laboratoire agréé, payante**. |

- Tant que l'application n'est pas vérifiée : 100 utilisateurs au maximum, avec un écran d'avertissement.
- Ne pas conserver les e-mails ne dispense pas de l'évaluation : elle est exigée dès que les données passent par nos serveurs.
- Dossier à fournir : domaine vérifié, politique de confidentialité, justification de chaque autorisation, vidéo de démonstration.

### Microsoft (Outlook.com et Microsoft 365)
- Autorisations : lecture, lecture/écriture, envoi, accès hors connexion.
- Vérification d'éditeur : gratuite, sans audit payant. Elle demande un compte partenaire Microsoft au nom de votre société.
- Depuis fin 2025, beaucoup d'organisations Microsoft 365 exigent **l'accord de leur administrateur** pour qu'une application lise la boîte. Dans une très petite entreprise, l'utilisateur est souvent son propre administrateur. Les comptes Outlook.com personnels ne sont pas concernés.

### Côté Websolt
- Les autorisations d'accès sont chiffrées, rangées dans une zone de la base inaccessible au navigateur, et révoquées à la déconnexion de la boîte ou à la suppression du compte.
- Chaque boîte appartient à **un seul utilisateur**. Aucun autre compte, même de la même équipe, ne peut la lire. Le partage d'un fil avec l'équipe serait un choix explicite, fil par fil.

---

## 4. Limites des fournisseurs

| | Gmail / Google Workspace | Outlook.com / Microsoft 365 | IMAP / SMTP |
|---|---|---|---|
| Envois par jour | 500 (Gmail gratuit), 2 000 (Workspace) | 10 000 destinataires et 30 messages par minute (Microsoft 365) ; moins sur un compte gratuit | Selon l'hébergeur |
| Notifications de nouveaux messages | Oui, à renouveler au moins tous les 7 jours | Oui, à renouveler en moins de 7 jours | Non |
| Synchronisation partielle | Oui (seulement ce qui a changé) | Oui | Limitée |
| Coût d'usage | Gratuit aujourd'hui | Gratuit | Gratuit |

Trois changements annoncés chez Google et Microsoft, relevés dans la recherche et **à confirmer sur leurs pages officielles** :
1. Google facturerait l'API Gmail au-delà d'une franchise quotidienne très large à partir d'avril 2027. À 5 000 boîtes, Websolt resterait très en dessous.
2. Google encadrerait à partir de février 2027 les outils où une IA lit Gmail. Une messagerie classique n'est pas visée. **Recommandation : aucune IA sur le contenu des e-mails au lancement.**
3. Microsoft retire progressivement la connexion par mot de passe : pour Outlook et Microsoft 365, il faut passer par la solution A.

Ces plafonds d'envoi sont ceux de la boîte de l'utilisateur : Websolt doit limiter et espacer les envois pour ne pas la faire bloquer.

---

## 5. Architecture proposée (coût le plus bas)

Elle répond point par point à vos exigences de coût.

| Exigence | Réponse |
|---|---|
| Ne pas dupliquer les e-mails | Websolt ne conserve **ni le corps des messages ni les pièces jointes**. Le contenu est lu chez le fournisseur au moment où l'utilisateur ouvre le message. |
| Ne synchroniser que le nécessaire | Websolt ne garde que des repères légers (expéditeur, objet, date, extrait court) **pour les seuls fils rattachés à un prospect ou à un client**. Le reste de la boîte s'affiche en direct, page par page. |
| Pas de traitement permanent | Aucun serveur allumé en continu. Les nouveaux messages arrivent par les notifications de Google et de Microsoft ; une tâche courte chaque minute envoie les messages programmés et renouvelle les abonnements. |
| Pièces jointes | Téléchargées directement depuis le fournisseur à la demande, jamais stockées chez Websolt. |
| Limites contre les abus | Boîtes réservées aux offres Pro et Business, plusieurs adresses par compte. Par offre : nombre d'adresses, envois par jour, relances programmées. Par compte : limite de fréquence sur les lectures et les recherches. |
| Suivi des coûts | Page d'administration avec, par mois : boîtes connectées, appels aux fournisseurs, envois, taille des repères conservés, exécutions en arrière-plan, et coût estimé. |
| Pannes et limites des fournisseurs | Reprise automatique avec attente progressive, resynchronisation complète si le fournisseur a perdu l'historique, boîte marquée « à reconnecter » si l'autorisation est retirée. |

### Lien avec le CRM
- Rattachement automatique par adresse e-mail (plusieurs adresses possibles par fiche ; un cas ambigu est proposé, jamais rattaché d'office).
- Bloc « E-mails » sur la fiche prospect, près de l'historique : messages échangés, pièces jointes, dates, relances programmées.
- Bouton « Envoyer un e-mail » depuis la fiche, avec les modèles et la signature.

### Automatisations
- Modèles d'e-mails, relances programmées, notification de réponse, rappel en cas de non-réponse, action CRM après un envoi.
- Une relance programmée s'annule d'elle-même si le prospect a répondu.
- Chaque automatisation est activable par l'utilisateur, rien n'est envoyé sans réglage de sa part.

### Règles de prospection (CNIL)
- Entre professionnels, le consentement préalable n'est pas exigé si le message concerne l'activité du destinataire, mais il faut l'informer et lui permettre de s'opposer simplement.
- À prévoir dans le produit : lien ou mention de désinscription, liste d'opposition par compte (une adresse qui s'est opposée ne peut plus recevoir d'envoi programmé), mention d'information, plafonds et espacement des envois.

### Affichage
- Onglet « Messagerie » : boîte de réception, envoyés, brouillons, archivés, corbeille, recherche, lecture, réponse, transfert, pièces jointes, signature, modèles.
- Le contenu d'un e-mail reçu s'affiche dans un cadre isolé, images distantes bloquées par défaut.

---

## 6. Coût estimatif

Hypothèses : environ 3 000 opérations par boîte et par mois, 100 e-mails rattachés par boîte et par mois. Ce sont des ordres de grandeur, pas des mesures.

| Poste | 100 boîtes | 1 000 boîtes | 5 000 boîtes |
|---|---|---|---|
| API Gmail et Microsoft | 0 | 0 | 0 |
| Notifications Google | 0 | 0 | moins de 1 $ |
| Vercel (offre Pro déjà en place) | 0 | 0 à 10 $ | 30 à 60 $ |
| Base de données | 0 (offre actuelle) | 25 $ (offre Pro conseillée) | 25 $ et plus |
| Évaluation de sécurité Google, ramenée au mois | 56 à 71 $ | 56 à 71 $ | 56 à 71 $ |
| **Total approximatif par mois** | **55 à 70 $** | **80 à 105 $** | **110 à 160 $** |

Comparaison : un service intermédiaire (solution B) coûterait environ 150 à 475 $ par mois à 100 boîtes et 7 500 à 17 500 $ à 5 000 boîtes.

### La seule dépense externe : l'évaluation de sécurité Google
- **Utilité** : obligatoire pour lire les e-mails Gmail au-delà de 100 utilisateurs. Sans elle : pas de boîte de réception Gmail, pas de détection des réponses.
- **Coût** : fixé par le laboratoire. Relevé en décembre 2026 : 675 à 855 $ par an au premier niveau. Si Google impose le niveau supérieur : 4 500 à 5 400 $ par an (à confirmer). C'est Google qui choisit le niveau.
- **Alternatives gratuites** :
  1. Commencer par l'envoi seul pour Gmail (pas d'évaluation).
  2. Ouvrir la lecture d'abord pour Outlook et Microsoft 365 (pas d'évaluation payante).
  3. Tester la lecture Gmail avec 100 utilisateurs au maximum avant de payer.

Aucune de ces dépenses ne sera engagée sans votre accord.

---

## 7. Étapes de développement proposées

| Étape | Contenu | Dépense externe |
|---|---|---|
| 0 | Démarches : projet Google, compte partenaire Microsoft, pages de confidentialité, dossier de vérification. | Aucune |
| 1 | Socle : chiffrement des autorisations, tables privées, connexion et déconnexion d'une boîte, limites par offre, suivi des coûts. | Aucune |
| 2 | Envoi depuis la fiche prospect (Gmail et Outlook), modèles, signature, pièces jointes, journal des envois dans le CRM. | Aucune |
| 3 | Lecture : onglet Messagerie, rattachement automatique, notifications de réponse. Microsoft d'abord, Gmail en test à 100 utilisateurs. | Aucune |
| 4 | Automatisations : relances programmées, arrêt sur réponse, rappels de non-réponse, liste d'opposition. | Aucune |
| 5 | Ouverture de la lecture Gmail à tous. | Évaluation de sécurité Google |
| 6 | Boîtes IMAP / SMTP, si vous validez le stockage d'un mot de passe d'application. | Aucune |

Chaque étape est livrée, testée, puis mise en ligne avant de passer à la suivante.

---

## 8. Points à valider

1. Solution A par étapes (envoi d'abord, lecture ensuite).
2. Boîtes IMAP / SMTP : les écarter au lancement, ou accepter un mot de passe d'application chiffré.
3. Dépense de l'évaluation de sécurité Google, au moment de l'étape 5.
4. Aucune IA sur le contenu des e-mails au lancement.
5. **Décidé le 26 décembre 2026** : la connexion d'une boîte (Gmail, Outlook) est réservée aux offres **Pro et Business** ; rien en Starter. Plusieurs adresses peuvent être connectées par compte. Reste à fixer le nombre maximal d'adresses et les envois par jour (proposition : 3 adresses par utilisateur en Pro, 5 en Business ; à ajuster).
6. Confidentialité en équipe : boîte strictement personnelle, partage fil par fil seulement.
7. Les cinq univers graphiques : ils n'existent pas encore ; la messagerie est construite avec les composants communs pour les suivre quand ils seront créés.
