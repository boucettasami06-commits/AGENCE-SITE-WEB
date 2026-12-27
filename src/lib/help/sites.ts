import { inCategory } from "./types";

export const SITES = inCategory("sites", [
  ["creer-site", "faire", "Comment créer un site de démonstration ?", `
1. Ouvrez la fiche d'un prospect et cliquez sur « + Créez une démo ».
2. Choisissez l'un des quatre formats (couleur, typographie, accroche).
3. Choisissez le style : Signature, Studio ou Immersif. Le modèle adapté au métier est proposé d'office ; « Changer de modèle » permet d'en prendre un autre.
4. Cliquez sur « Générer un site ». Un jeton est utilisé une fois le site créé.
5. Complétez-le dans l'éditeur, puis publiez.
Vous pouvez aussi partir de la [galerie de modèles](/app/modeles) et choisir « Un de mes prospects » ou « Nouveau commerce ».`, "generer faire site demo nouveau maquette vitrine"],
  ["trois-styles", "comprendre", "Quelle différence entre Signature, Studio et Immersif ?", `
- **Signature** : sobre et haut de gamme, grandes photos, belle typographie, action principale visible dès l'ouverture.
- **Studio** : mise en page éditoriale, du rythme et des compositions décalées.
- **Immersif** : mise en scène en profondeur, le métier se découvre en mouvement.
Avec Starter, vous choisissez **un** des trois. Pro et Business donnent accès aux trois.`, "style modele design choisir difference"],
  ["choix-style-starter", "comprendre", "Avec Starter, puis-je changer de style après mon premier site ?", `
Non. Votre premier site fixe le style de votre offre pour toute sa durée. Avant de générer, regardez les démonstrations des trois styles dans la [galerie](/app/modeles). Pour utiliser les trois, passez à Pro.`, "starter style verrouille un seul changer"],
  ["metiers-disponibles", "comprendre", "Quels métiers ont un modèle ?", `
Plus de 60 métiers, classés par secteur : restauration, beauté, immobilier, santé, sport, artisans, automobile, hébergement, boutiques, créatifs et services.
Starter et Pro couvrent la restauration, la beauté, l'habitat, les boutiques et la santé. Business ouvre tous les secteurs.
Métier absent ? Choisissez le modèle le plus proche, puis adaptez les textes et les photos.`, "modele secteur liste metier absent restaurant coiffeur"],
  ["un-jeton-site", "comprendre", "Qu'est-ce qui utilise un jeton ?", `
Uniquement une génération réussie : un nouveau site, ou le remplacement d'un site par un autre modèle.
Ne coûtent rien : modifier les textes, photos, couleurs et horaires, publier, mettre à jour, ou une génération qui échoue.`, "cout jeton generation prix site"],
  ["generation-echoue", "probleme", "« La génération n'a pas abouti » : que faire ?", `
1. Vérifiez votre connexion, puis cliquez sur « Réessayer ».
2. Regardez dans [Mes démos](/app/sites) : le site a peut-être été créé malgré tout.
3. Si l'erreur revient, « Modifier les informations » et vérifiez le nom du commerce et la ville.
Une génération échouée ne consomme pas de jeton. Vous pouvez le vérifier dans [Jetons et crédits](/app/credits).`, "erreur generation bloque interrompu site plante"],
  ["site-floute", "probleme", "Pourquoi mon site est-il flouté ?", `
Il a été généré sans abonnement actif. Il est bien enregistré : dès qu'une offre est active, il s'affiche en entier, sans être généré de nouveau, et un jeton est alors décompté. Vous pouvez garder jusqu'à 5 sites en attente ; au-delà, il faut choisir une offre pour en créer d'autres.
Si votre abonnement est déjà actif, ouvrez le site depuis [Mes démos](/app/sites) ou cliquez sur « Afficher mon site ». Vérifiez aussi que son style et son métier font partie de votre offre.`, "flou apercu cache abonnement attente paywall"],
  ["modifier-site", "faire", "Que puis-je modifier dans l'éditeur ?", `
- **Titre et présentation** : nom, activité, titre, texte, bouton principal.
- **Prestations et prix**, **Horaires**, **Coordonnées**.
- **Photos** : celles du commerce et les emplacements du modèle.
- **Sections** : changer les textes, l'ordre, ou retirer une section.
- **Apparence** : style, couleur et police des titres.
Le bloc « À compléter » liste ce qu'il reste à vérifier. L'aperçu se met à jour en direct, en version ordinateur et mobile.`, "editer changer texte couleur editeur personnaliser"],
  ["textes-inventes", "comprendre", "Les textes, prix et horaires du site sont-ils exacts ?", `
Le nom, l'adresse et le téléphone viennent de la fiche du commerce. En revanche, les textes, les prix et les horaires types viennent du **modèle** : ce sont des exemples.
! Relisez-les et faites-les valider par le commerçant avant toute mise en ligne. Un prix ou un horaire faux peut lui porter préjudice.`, "faux exemple prix horaires verifier contenu"],
  ["ajouter-photos", "faire", "Comment ajouter les photos du commerce ?", `
1. Dans l'éditeur, ouvrez le bloc « Photos du commerce » et cliquez sur « + Ajouter des photos ».
2. Sélectionnez une ou plusieurs images depuis votre téléphone ou votre ordinateur (12 au plus).
3. Touchez une photo pour en faire la principale ; vous pouvez la remplacer ou la retirer.
4. Mettez la démo à jour.
! N'utilisez que des photos dont vous avez les droits, idéalement fournies par le commerçant. Une photo trouvée sur Google ou Instagram appartient à son auteur.`, "image photo importer telecharger galerie logo"],
  ["photo-refusee", "probleme", "Ma photo ne s'ajoute pas", `
- **Format HEIC** (photos d'iPhone) : certains navigateurs ne le lisent pas. Ajoutez-la depuis l'iPhone, ou exportez-la en JPEG.
- **« Image trop lourde »** : 4 Mo au plus. Réduisez-la ou faites une capture d'écran de la photo.
- **« N'est pas une image lisible »** : fichier abîmé ou autre type de document. Utilisez JPEG, PNG ou WebP.
- **12 photos** : retirez-en une avant d'en ajouter.
- **Envoi bloqué** : vérifiez votre connexion et envoyez moins de photos à la fois.`, "heic jpeg erreur upload image lourde taille"],
  ["ajouter-logo", "comprendre", "Puis-je ajouter le logo du commerce ?", `
Il n'y a pas d'emplacement réservé au logo : le nom du commerce est composé avec la police du modèle. Vous pouvez choisir la couleur et la police des titres pour vous rapprocher de son identité, et utiliser une photo de sa devanture.`, "logo marque image identite"],
  ["changer-couleur", "faire", "Comment changer les couleurs et la police ?", `
Dans l'éditeur, ouvrez « Style du modèle » : choisissez une couleur proposée ou la vôtre, puis la police des titres. Le contenu ne change pas. Vérifiez ensuite la lisibilité en aperçu mobile avant de mettre la démo à jour.`, "couleur police typographie apparence theme"],
  ["lire-site-existant", "faire", "Puis-je partir du site actuel du commerce ?", `
Oui. Au moment de créer le site, collez son adresse dans « Site actuel du commerce » puis cliquez sur « Lire le site ». Websolt lit sa page d'accueil publique pour remplir les champs vides (nom, téléphone, e-mail, adresse) et reprendre ses photos exploitables. Les autres pages et les textes ne sont pas copiés.
Certains sites refusent cette lecture : saisissez alors les informations à la main.`, "refaire refonte copier ancien site importer url"],
  ["publier", "faire", "Comment publier une démo et partager son lien ?", `
1. Dans l'éditeur, cliquez sur « Publier la démo ».
2. Copiez le lien affiché, ou cliquez sur « Préparer le message ».
3. Envoyez-le au commerçant : il s'ouvre sans compte, sur téléphone comme sur ordinateur.
La démo porte un bandeau « démonstration » et n'est pas indexée par Google.`, "lien partager envoyer publier url demo"],
  ["modifs-invisibles", "probleme", "Mes modifications n'apparaissent pas sur le lien envoyé", `
1. Dans l'éditeur, regardez en haut : « modifications non publiées » signifie qu'il faut cliquer sur « Mettre à jour la démo ».
2. Rechargez la page du lien, ou ouvrez-la en navigation privée pour éviter une ancienne version en mémoire.
3. Vérifiez que vous modifiez la bonne démo : un prospect peut en avoir plusieurs.
Le lien ne change pas : inutile de le renvoyer au commerçant.`, "mise a jour pas visible ancienne version cache publier"],
  ["lien-demo-casse", "probleme", "Le lien de la démo affiche « introuvable »", `
- La démo n'a jamais été publiée : cliquez sur « Publier la démo ».
- Elle, ou le prospect, a été supprimé : le lien ne peut pas être rétabli. Créez une nouvelle démo.
- Le lien a été coupé dans le message : recopiez-le en entier avec le bouton « Copier ».`, "404 introuvable lien mort demo erreur"],
  ["plusieurs-demos", "comprendre", "Puis-je faire plusieurs démos pour le même commerce ?", `
Oui. Chaque nouvelle démo s'ajoute aux précédentes, avec son propre lien, et utilise un jeton. C'est utile pour proposer deux styles. Toutes se retrouvent dans [Mes démos](/app/sites) et sur la fiche du prospect.`, "deux versions variantes comparer demo"],
  ["demo-expire", "comprendre", "Une démo expire-t-elle ?", `
Non, il n'y a pas de date limite : le lien fonctionne tant que vous ne supprimez ni la démo, ni la fiche, ni votre compte. Seuls les sites créés dans l'espace de démonstration sans inscription disparaissent, après 30 jours sans utilisation.`, "duree expiration limite lien combien de temps"],
  ["depublier", "faire", "Comment retirer une démo ?", `
Il n'y a pas de bouton pour la masquer provisoirement. Pour que le lien cesse de fonctionner, supprimez-la dans [Mes démos](/app/sites). C'est définitif et le jeton n'est pas rendu.
S'il s'agit du site en ligne d'un client, repassez-le d'abord en démonstration depuis [Clients](/app/clients) et retirez son nom de domaine.`, "supprimer depublier masquer enlever demo"],
  ["demo-google", "comprendre", "Les démos apparaissent-elles sur Google ?", `
Non. Une démo demande aux moteurs de recherche de ne pas l'indexer, pour ne pas concurrencer le commerce. Le site s'ouvre à Google quand vous le mettez en ligne pour un client ou que son nom de domaine est connecté.`, "referencement indexation google seo demo"],
  ["bandeau-demo", "faire", "Comment enlever le bandeau de démonstration ?", `
Il disparaît quand le site est mis en ligne : soit avec « Mettre en ligne » dans [Clients](/app/clients), une fois le prospect passé en « Client signé », soit quand son nom de domaine est connecté. Il ne peut pas être retiré d'une simple démo.`, "bandeau websolt realise avec enlever mention"],
  ["apercu-different", "probleme", "L'aperçu ne ressemble pas à la démo publiée", `
L'aperçu de l'éditeur est simplifié : les mouvements, la profondeur et les effets liés au défilement ne se voient que sur la démo publiée. Cliquez sur « Voir la démo ↗ » pour juger du résultat réel. Si votre appareil demande de réduire les animations, elles restent coupées partout.`, "animation effet apercu immersif bouge pas"],
  ["fonctions-absentes", "comprendre", "Puis-je ajouter une boutique, un paiement ou un blog au site ?", `
Non. Websolt crée des sites **vitrines** : présentation, prestations, prix, horaires, galerie, équipe, questions fréquentes, contact. Il n'y a ni vente en ligne, ni paiement, ni espace client, ni blog. Si le commerce utilise déjà une plateforme de réservation, gardez son lien et ne promettez pas une fonction que le site n'a pas.`, "ecommerce boutique paiement reservation blog fonctionnalite"],
  ["recuperer-code", "comprendre", "Puis-je télécharger le code du site ou l'héberger ailleurs ?", `
Non, il n'y a pas d'export du site : il est hébergé par Websolt et s'affiche à l'adresse de votre choix grâce au nom de domaine. L'export JSON de votre espace contient les textes et l'adresse des photos, mais pas un site prêt à installer.
! Dites-le clairement à votre client avant la vente, pour éviter tout malentendu.`, "html exporter wordpress telecharger hebergement code source"],
]);

export const DOMAINES = inCategory("domaine", [
  ["mettre-en-ligne", "faire", "Comment mettre en ligne le site d'un client ? (étapes complètes)", `
1. Faites valider les textes, prix, horaires et photos par votre client.
2. Publiez le site depuis l'éditeur.
3. Passez le prospect en « Client signé » : il apparaît dans [Clients](/app/clients).
4. Complétez les mentions légales du site.
5. Cliquez sur « Mettre en ligne » : le bandeau disparaît et le site s'ouvre à Google.
6. Connectez son nom de domaine depuis la section « Nom de domaine ».
7. Ouvrez l'adresse sur un téléphone et vérifiez chaque page.
La page Clients est incluse à partir de l'offre Pro. Avec Starter, le site passe en ligne quand son nom de domaine est connecté depuis la fiche du prospect.`, "publier livrer online production client activer"],
  ["connecter-domaine", "faire", "Comment connecter un nom de domaine existant ?", `
1. Publiez le site.
2. Sur la fiche du prospect ou dans [Clients](/app/clients), ouvrez « Nom de domaine » et saisissez l'adresse, par exemple monrestaurant.fr.
3. Cliquez sur « Connecter un domaine existant ». Websolt affiche les enregistrements DNS à créer.
4. Connectez-vous chez le fournisseur du domaine (là où il a été acheté), ouvrez la « Zone DNS » et recopiez chaque ligne : type, nom, valeur.
5. Supprimez seulement l'ancien enregistrement A ou CNAME du même nom, s'il pointe vers l'ancien site.
6. Revenez dans Websolt et cliquez sur « Vérifier maintenant ».
! Ne touchez jamais aux enregistrements MX et TXT existants : ils font fonctionner les e-mails du commerce.`, "dns ndd nom de domaine ovh ionos gandi relier raccorder cname"],
  ["acheter-domaine", "faire", "Comment acheter un nom de domaine ?", `
1. Dans « Nom de domaine », cliquez sur « Rechercher et acheter un domaine » et tapez le nom voulu.
2. « Choisir » note le domaine sur la fiche : rien n'est acheté à ce moment.
3. Achetez-le chez le fournisseur de votre choix (Gandi, OVH, Infomaniak…).
4. Revenez dans Websolt, cliquez sur « J'ai acheté le domaine » et suivez les réglages DNS.
! Faites enregistrer le domaine **au nom du commerçant** : il doit en rester propriétaire. Le prix se paie chaque année chez le fournisseur, en plus de votre abonnement.`, "ndd acheter prix domaine disponible com fr ch"],
  ["statuts-domaine", "comprendre", "Que signifient les statuts du nom de domaine ?", `
- **En attente d'achat** : le domaine est noté, il reste à l'acheter.
- **Configuration DNS requise** : recopiez les enregistrements chez le fournisseur.
- **Vérification en cours** : les DNS sont trouvés, le certificat https se prépare.
- **Connecté** : l'adresse affiche bien le site, en https.
- **Action requise** : lisez le message sur la fiche, il indique ce qui bloque.`, "etat domaine connecte verification action requise"],
  ["domaine-bloque", "probleme", "Le nom de domaine ne se connecte pas", `
1. **Patientez** : une modification DNS prend de quelques minutes à quelques heures, parfois 48 heures.
2. **Comparez chaque ligne** avec celles de Websolt. Erreurs fréquentes : un espace en trop, ou le domaine écrit deux fois (« www.monsite.fr.monsite.fr »). Pour le domaine principal, le nom est « @ » ou vide selon le fournisseur.
3. **Cherchez les doublons** : un ancien enregistrement A, AAAA ou CNAME du même nom peut encore pointer vers l'ancien site.
4. **Désactivez** la redirection web ou la page de parking du fournisseur.
5. **Vérifiez l'expiration** du domaine.
6. Cliquez sur « Vérifier maintenant » et lisez la « Réponse de l'hébergeur ».
Si le message parle d'un raccordement « pas activé sur cette installation », ce n'est pas de votre côté : contactez l'équipe.`, "dns marche pas propagation erreur site ancien domaine attente"],
  ["emails-domaine", "comprendre", "Le changement de domaine va-t-il couper les e-mails du commerce ?", `
Non, si vous ajoutez seulement les lignes demandées. Laissez en place les enregistrements **MX** et **TXT**, et ne changez pas les serveurs de noms (DNS/NS) du domaine : c'est ce qui coupe les e-mails.
Websolt ne crée pas d'adresses e-mail. Une adresse comme contact@monrestaurant.fr se prend chez un fournisseur de messagerie.`, "mail mx messagerie adresse professionnelle coupure"],
  ["site-non-securise", "probleme", "Le navigateur affiche « Non sécurisé » ou une erreur de certificat", `
Le certificat https est créé automatiquement une fois les DNS en place, d'ordinaire en quelques minutes. Attendez que le statut soit « Connecté », puis rechargez. Si cela dure, vérifiez qu'aucun autre service (redirection, protection, ancien hébergement) ne répond pour ce domaine.`, "https ssl certificat securise cadenas"],
  ["www", "probleme", "Le site marche sans « www » mais pas avec (ou l'inverse)", `
Il manque un enregistrement. Dans la section « Nom de domaine », Websolt affiche une ligne CNAME « www » : créez-la chez le fournisseur du domaine. La version « www » renverra alors vers l'adresse principale. Ce réglage est facultatif, mais recommandé.`, "www cname redirection"],
  ["retirer-domaine", "faire", "Comment changer ou retirer un nom de domaine ?", `
Cliquez sur « Retirer le domaine » dans la section « Nom de domaine », puis raccordez le nouveau. Le site ne s'affiche plus à l'ancienne adresse, mais son lien Websolt continue de fonctionner. Le domaine reste la propriété de celui qui l'a acheté.`, "supprimer changer domaine detacher"],
  ["google-apparait", "comprendre", "Quand le site du client apparaîtra-t-il sur Google ?", `
Seulement après sa mise en ligne. Titre, description, données du commerce et plan du site sont préparés automatiquement, mais Google décide quand il visite et classe la page : comptez de quelques jours à plusieurs semaines. Pour aider :
- créez ou complétez la fiche d'établissement Google du commerce et ajoutez-y l'adresse du site ;
- mettez le lien sur ses réseaux sociaux ;
- gardez le même nom, la même adresse et le même téléphone partout.
! Ne promettez jamais une « première place » à votre client : personne ne peut la garantir.`, "seo referencement google indexation position classement"],
  ["formulaire-contact", "comprendre", "Où arrivent les demandes envoyées depuis le site ?", `
- Sur une **démo**, le formulaire n'envoie rien : c'est une illustration.
- Sur un site **en ligne**, chaque demande est enregistrée dans l'éditeur du site, rubrique « Demandes reçues par le site », pendant douze mois. Vous pouvez la transférer au commerçant par e-mail.
La même rubrique précise si la transmission automatique au commerçant est active. Sinon, consultez-la régulièrement pour ne manquer aucun client.`, "formulaire contact message reservation demande recu"],
  ["formulaire-rien", "probleme", "Le commerçant dit qu'il ne reçoit pas les demandes de son site", `
1. Vérifiez que le site est bien **en ligne**, pas en démonstration.
2. Ouvrez l'éditeur, rubrique « Demandes reçues par le site » : la demande y est peut-être, « Non transmise par le site ». Transférez-la d'ici.
3. Vérifiez l'e-mail du commerce dans « Coordonnées », puis mettez le site à jour.
4. Demandez-lui de regarder ses courriers indésirables.
5. Faites un essai vous-même depuis le site.`, "formulaire marche pas mail contact client"],
  ["mentions-legales-site", "faire", "Le site de mon client a-t-il des mentions légales ?", `
Oui. Une fois en ligne, le site a une page « Mentions légales » et une page « Confidentialité », remplies avec les coordonnées connues. Complétez dans l'éditeur la raison sociale, le responsable de la publication et le SIRET (14 chiffres).
Le commerçant est responsable de ces informations : faites-les-lui valider.`, "legal rgpd siret obligatoire mentions"],
  ["fin-abonnement-sites", "comprendre", "Que deviennent les sites de mes clients si j'arrête mon abonnement ?", `
Aujourd'hui, l'arrêt d'un abonnement n'efface pas les sites publiés, mais vous ne pouvez plus les modifier librement depuis un compte sans offre active. Les conditions définitives d'hébergement après résiliation seront celles des [conditions générales](/conditions) en vigueur.
! Si des clients comptent sur leur site, prévenez-les et prévoyez la suite **avant** d'arrêter. Supprimer votre compte met en revanche leurs sites hors ligne immédiatement.`, "resilier hebergement client site hors ligne arret"],
]);
