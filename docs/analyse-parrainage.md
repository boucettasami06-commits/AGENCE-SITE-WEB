# Programme de parrainage Websolt : analyse et propositions à valider

Document d'analyse du 26 décembre 2026. **Rien n'a été développé ni modifié** : tout ce qui suit est une proposition.
Vocabulaire retenu partout : parrain, personne parrainée, personne invitée, nouveau membre, récompense de parrainage.

---

## 1. Ce qui existe aujourd'hui (audit du code)

| Sujet | Constat |
|---|---|
| Parrainage | Rien n'existe : ni lien, ni code, ni table. |
| Paiement | Prestataire : **Whop**. Le code du checkout et du webhook existe, mais **les paiements ne sont pas ouverts** : le compte Whop, les produits, le webhook et les clés restent à créer de votre côté, et `TERMS_DRAFT` bloque encore tout paiement. |
| Offres | Starter 29 € (20 jetons, 300 crédits CRM, 1 utilisateur), Pro 59 € (60 jetons, 1 000 crédits CRM, 3 utilisateurs), Business 99 € (150 jetons, 3 000 crédits CRM, 7 utilisateurs). Soldes inclus remis à niveau chaque mois, sans report. Modifiables dans l'administration, sans code. |
| Réduction de lancement −17 % (offre Pro uniquement) | **Seulement affichée** dans l'interface. Rien n'est transmis à Whop : le montant prélevé serait le plein tarif. |
| Réduction réelle | Aucun mécanisme codé (ni code promo, ni crédit sur facture). |
| Historique de facturation | Aucun pour les abonnements : seuls les achats de packs sont enregistrés. Le montant réellement prélevé n'est pas lu. |
| Changement d'offre | Il n'existe pas vraiment : « Changer d'offre » ouvre un nouveau paiement, ce qui crée **un second abonnement** sans résilier le premier (double facturation possible, et l'ancien abonnement peut écraser le nouveau dans la base). |
| Jetons et crédits CRM | Deux portefeuilles séparés, avec un journal non modifiable de chaque mouvement et une attribution protégée contre les doublons. Aucune notion de « bonus » distincte de l'allocation mensuelle. |
| Équipes | Pro et Business ont la fonction équipe : **3 utilisateurs en Pro, 7 en Business**, titulaire compris. Les membres utilisent les jetons et les crédits CRM de l'abonné (soldes partagés) et ne paient pas d'abonnement. L'invitation est un lien unique par équipe ; rejoindre l'équipe peut créer un compte de démonstration anonyme, sans e-mail. |
| Inscription | L'adresse e-mail n'est pas vérifiée à l'inscription. Trois entrées : « Démarrer », « Créer un compte », Google. |
| Notifications | Aucun centre de notifications dans l'application. |
| Administration | Page d'administration (offres, packs, ajustements de crédits), réservée aux administrateurs de facturation. Pas de journal d'audit général. |

Conséquence : le parrainage peut s'appuyer sur beaucoup d'existant (portefeuilles, journal, webhook, administration), mais **trois manques doivent être comblés d'abord**, sinon les réductions ne peuvent pas être fiables : ouverture de Whop, vrai changement d'offre, historique des factures.

---

## 2. Comment les réductions seront réellement appliquées (Whop)

Vérifié dans la documentation officielle de Whop (lue le 26 décembre 2026). Les réductions sont faisables **par Whop lui-même**, donc le montant prélevé est bien le montant affiché sur la facture.

### Option B : rester en Starter, −5 € sur la prochaine facture
1. Websolt crée chez Whop un code de réduction **à usage unique** : 5 € fixes, valable pour un seul paiement, limité à l'offre Starter.
2. Websolt applique ce code à l'abonnement en cours du parrain (fonction Whop « appliquer un code à un abonnement actif »). Whop répond avec le prix du prochain renouvellement : 24 € au lieu de 29 €.
3. Au renouvellement, Whop prélève 24 € et envoie la confirmation de paiement. Websolt enregistre alors la facture (29 € − 5 € = 24 €) et marque la réduction « appliquée ».

### Option A : passer à Pro, −10 € sur le premier mois Pro
1. Le parrain confirme le passage à Pro dans Websolt.
2. Websolt demande à Whop de **changer l'offre du même abonnement** (pas de second abonnement), puis applique un code à usage unique de 10 €, limité à l'offre Pro.
3. La première facture Pro est de 49 € au lieu de 59 €. La réduction n'est créée qu'**après** la confirmation du changement d'offre par Whop.

### Limites imposées par Whop (à connaître avant de valider)
- **Un seul code de réduction à la fois par abonnement.** Deux récompenses ne se cumulent donc pas sur la même facture : elles se suivent, une par facture.
- Avec le changement d'offre sans paiement immédiat, le parrain profite de Pro tout de suite et paie le prix Pro au renouvellement suivant : quelques jours de Pro lui sont offerts. L'autre mode (paiement immédiat de la différence) est incompatible avec une réduction fixe déjà posée.
- La réduction de lancement −17 % et une réduction de parrainage **ne peuvent pas se cumuler** sur la même facture (même limite technique).
- Frais Whop : environ 2,7 % + 0,30 $ par paiement.

### Cas gérés automatiquement
| Situation | Comportement proposé |
|---|---|
| Échec de paiement au renouvellement | La réduction reste « en attente » ; elle n'est marquée « appliquée » qu'à la confirmation d'un paiement réduit. |
| Changement d'offre avant le renouvellement | La réduction Starter non utilisée est annulée chez Whop et remise dans la file ; le parrain peut la convertir en option A. |
| Résiliation du parrain | La réduction non utilisée est conservée 12 mois, puis expire. Elle n'est jamais convertie en argent. |
| Remboursement ou litige sur le paiement de la personne parrainée | La récompense du parrain est annulée si elle n'est pas encore appliquée ; le cadeau restant de la personne parrainée est retiré. Tout est tracé. |
| Événement de paiement reçu deux fois | Chaque récompense porte une clé unique (parrainage + type) : une seconde réception ne crée rien. |

### Ce qui reste à tester dans le bac à sable Whop avant mise en service
La documentation ne précise pas six comportements (réduction conservée après un échec de paiement puis une relance, sort du code en cas de résiliation, etc.). Ils seront testés dans l'environnement d'essai de Whop, avec une carte de test, **avant** toute ouverture. Ce test demande votre compte Whop.

---

## 3. Propositions de montants (à valider)

### Ce que coûtent réellement les bonus
- Un crédit CRM s'appuie sur des données ouvertes : coût externe quasi nul.
- Un jeton (génération à partir des modèles) n'appelle aucun service payant.
- Le vrai coût est commercial : un bonus trop généreux remplace l'achat d'un pack. Pour repère, les packs coûtent 6,90 € les 250 crédits CRM et 9,90 € les 5 jetons (24,90 € les 15, 39,90 € les 30).

### Cadeau de bienvenue de la personne parrainée (une fois, au premier paiement confirmé)

| Abonnement souscrit | Jetons bonus | Crédits CRM bonus | Valeur au prix des packs | Part du quota mensuel |
|---|---|---|---|---|
| Starter | 5 | 75 | environ 12 € | 25 % / 25 % |
| Pro | 15 | 250 | environ 32 € | 25 % / 25 % |
| Business | 30 | 500 | environ 54 € | 20 % / 17 % |

Les quantités de jetons reprennent celles des packs existants (5, 15, 30), ce qui les rend faciles à expliquer.

### Récompense du parrain Pro ou Business (par parrainage validé)

| Offre du parrain | Jetons bonus | Crédits CRM bonus |
|---|---|---|
| Pro | 10 | 150 |
| Business | 20 | 300 |

Plafond proposé : 10 parrainages récompensés par mois et par parrain (modifiable dans l'administration).

### Récompense du parrain Starter
- Option A : −10 € sur la première facture Pro.
- Option B : −5 € sur la prochaine facture Starter.
Un parrainage rapporte au moins 29 € par mois : la réduction est largement couverte dès le premier mois.

### Règles des bonus
- **Attribution** : cadeau de la personne parrainée au premier paiement confirmé ; récompense du parrain après un délai de validation de 14 jours sans remboursement ni litige.
- **Validité** : 3 mois à partir de l'attribution. Repères : les soldes inclus sont remis à niveau chaque mois (sans report) et les packs achetés valent 12 mois ; le bonus se place entre les deux.
- **Ordre de consommation** : solde mensuel inclus d'abord, puis bonus, puis packs achetés. Le bonus ne brûle donc pas avant un solde mensuel qui serait perdu de toute façon.
- **Affichage** : ligne séparée « Bonus de parrainage » dans « Mes crédits », avec sa date d'expiration, et mouvement dédié dans l'historique.
- Jamais convertibles en argent.

---

## 4. Architecture proposée

### Données (une migration, réversible)
- **Liens de parrainage** : un code personnel par compte.
- **Parrainages** : parrain, personne invitée (unique : un seul parrain par compte), dates, offre choisie, statut. Une trace anonymisée est conservée si un compte est supprimé, pour empêcher de recommencer avec la même adresse.
- **Récompenses** : bénéficiaire, type (réduction Starter, réduction Pro, jetons, crédits CRM), montant, statut, référence Whop, clé unique par parrainage et par type.
- **Factures d'abonnement** : montant avant réduction, réduction, montant prélevé, motif, remboursements. C'est l'historique de facturation qui manque aujourd'hui.
- **Réglages du programme** : montants, quantités, délai de validation, plafond, interrupteur marche/arrêt, modifiables dans l'administration sans code.
- **Notifications** et **journal d'audit** des actions d'administration.
- Portefeuilles : nouvelle origine « bonus », distincte de l'allocation mensuelle.

### Parcours
1. Le lien personnel (`websolt.app/p/CODE`) enregistre le parrain dans un cookie de 30 jours, puis ouvre l'inscription.
2. À la création du compte, le parrainage est attribué **côté serveur** si le compte est réellement nouveau, n'est ni un compte de démonstration ni un compte de test, et n'est pas celui du parrain.
3. Au paiement, la référence du parrainage voyage dans les métadonnées Whop. À la confirmation d'un paiement d'un montant supérieur à 0, le parrainage passe à « Paiement confirmé » et le cadeau est crédité.
4. Après le délai de validation, la récompense du parrain devient disponible : crédits pour Pro et Business, choix A ou B pour Starter.
5. Les réductions suivent le mécanisme Whop décrit plus haut.

Aucune récompense ne dépend d'une action du navigateur : tout est décidé par le serveur à partir des confirmations de Whop, dans des fonctions protégées de la base.

### Statuts affichés
Invitation envoyée, Inscription réalisée, Abonnement en attente de paiement, Paiement confirmé, Récompense en attente de validation, Récompense créditée, Annulée ou non éligible.

### Anti-fraude
- Pas d'auto-parrainage ; un seul parrain par compte ; un compte existant ne peut pas être parrainé.
- Récompense unique par parrainage, seulement après un paiement réel.
- Signalement automatique à l'administrateur (sans blocage automatique) : même adresse IP que le parrain, même moyen de paiement, série d'inscriptions rapprochées, remboursements répétés.
- Annulation d'une récompense par l'administrateur avec motif obligatoire et trace.

### Interface
- Onglet « Parrainage » dans le menu, aux couleurs de Websolt : titre, explication, lien personnel, « Copier mon lien », partage (WhatsApp, e-mail, LinkedIn), blocs « Ce que tu gagnes », « Ce que gagne ton ami », « Mes parrainages », « Mes gains » et historique.
- Administration : liste des parrainages, récompenses, totaux des réductions et des bonus, signalements, annulation tracée, réglages, marche/arrêt.
- Notifications : un centre de notifications est à créer (cloche dans le menu), car il n'en existe pas.

---

## 5. Points à valider avant de développer

1. **Équipe du parrain.** Pro comprend désormais 3 utilisateurs et Business 7, avec des soldes partagés : l'option A (passer en Pro et ajouter la personne parrainée à son équipe) est donc faisable dans la limite de ces places. À trancher : une personne qui **rejoint l'équipe** du parrain ne paie pas d'abonnement et utilise ses soldes. Reçoit-elle quand même un cadeau de bienvenue ? Proposition : non (elle n'a rien souscrit) ; le cadeau de bienvenue est réservé à la personne qui prend son propre abonnement.
2. **Ce qui déclenche la récompense Pro / Business.** Vous demandez qu'elle tombe quand un nouveau membre est réellement ajouté et activé. Proposition de définition : la personne a créé un vrai compte (adresse e-mail vérifiée) par le lien du parrain, a rejoint son équipe, y a fait une première action réelle (un prospect importé ou un site créé) et y est toujours 14 jours plus tard. Un compte de démonstration anonyme ne compte pas. Une récompense au plus par place de l'offre (2 en Pro, 6 en Business), pour éviter les entrées-sorties répétées.
3. **Montants des bonus** (tableaux du point 3) et plafond de 10 par mois.
4. **Délai de validation** : 14 jours proposés.
5. **Plusieurs récompenses en attente** pour un parrain Starter : une réduction par facture, les suivantes à la file (limite Whop).
6. **Pas de cumul** avec la réduction de lancement −17 %.
7. **Tutoiement.** Les titres demandés tutoient (« Parraine un ami… », « Ce que tu gagnes ») alors que toute l'application vouvoie. Choix : garder le tutoiement sur cette page, ou vouvoyer.
8. **« Invitation envoyée ».** Ce statut suppose un envoi d'invitation par e-mail depuis Websolt, qui demande la clé d'envoi d'e-mails (non configurée). Proposition : commencer par le lien à copier et les boutons de partage, puis ajouter l'invitation par e-mail.
9. **Textes légaux** : clause du programme dans les conditions générales et mise à jour de la page Cookies (cookie de parrainage).

---

## 6. Ordre de développement proposé

| Étape | Contenu | Dépend de |
|---|---|---|
| 0 | Ouverture de Whop (compte, trois produits, webhook, clés). Correction du changement d'offre (même abonnement), historique des factures, prise en compte des échecs de paiement, remboursements et litiges d'abonnement. | Vous (compte Whop) |
| 1 | Données, lien personnel, attribution à l'inscription, page « Parrainage » avec les statuts, réglages dans l'administration. | Validation de ce document |
| 2 | Bonus (origine distincte), cadeau de bienvenue, récompenses Pro et Business, notifications. | Étape 1 |
| 3 | Réductions Whop de 5 € et 10 €, testées dans le bac à sable Whop (échec de paiement, résiliation, remboursement, double réception). | Étapes 0 et 1 |
| 4 | Administration complète : signalements, annulation tracée, marche/arrêt. | Étape 2 |
| 5 | Tests automatiques (base et webhook), textes légaux, FAQ. | Tout |

Les étapes 1, 2 et 4 peuvent être développées et testées avec les comptes de test avant l'ouverture de Whop. L'étape 3 ne peut pas être déclarée terminée sans un essai réel dans l'environnement d'essai de Whop.
