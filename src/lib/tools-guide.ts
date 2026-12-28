/** Page « Outils » : ce que Websolt fait déjà, les outils utiles à côté, et comment héberger un site fait en dehors de Websolt. */
export interface Tool { name: string; url: string; use: string; when: string; cost: "Gratuit" | "Gratuit puis payant" | "Payant"; note?: string }

export const TOOL_GROUPS: { id: string; title: string; intro: string; tools: Tool[] }[] = [
  { id: "domaine", title: "Noms de domaine et e-mails", intro: "Le domaine se loue à l'année, au nom de votre client.", tools: [
    { name: "Gandi", url: "https://www.gandi.net", use: "Acheter un domaine et gérer ses DNS", when: "Domaines .fr, .com et beaucoup d'autres", cost: "Payant" },
    { name: "OVHcloud", url: "https://www.ovhcloud.com/fr/", use: "Domaines, DNS et messagerie", when: "Beaucoup de commerces français y ont déjà leur domaine", cost: "Payant" },
    { name: "Infomaniak", url: "https://www.infomaniak.com", use: "Domaines, DNS et messagerie, en Suisse", when: "Clients suisses, domaines .ch", cost: "Payant" },
    { name: "Google Workspace", url: "https://workspace.google.com", use: "Adresse e-mail au nom du commerce", when: "Le client veut contact@soncommerce.fr", cost: "Payant" },
    { name: "DNS Checker", url: "https://dnschecker.org", use: "Voir si une modification DNS est visible partout", when: "Le domaine ne se connecte pas encore", cost: "Gratuit" },
  ] },
  { id: "google", title: "Visibilité sur Google", intro: "À faire avec le client, depuis son propre compte Google.", tools: [
    { name: "Fiche d'établissement Google", url: "https://www.google.com/business/", use: "Horaires, photos, avis et lien du site sur Google et Maps", when: "Pour chaque client : c'est la première chose à compléter", cost: "Gratuit", note: "Le commerçant doit en être propriétaire." },
    { name: "Search Console", url: "https://search.google.com/search-console", use: "Savoir si le site est connu de Google", when: "Après la mise en ligne avec un nom de domaine", cost: "Gratuit" },
    { name: "PageSpeed Insights", url: "https://pagespeed.web.dev", use: "Mesurer la vitesse d'un site", when: "Pour montrer un défaut réel d'un site existant", cost: "Gratuit" },
  ] },
  { id: "images", title: "Photos et visuels", intro: "Les vraies photos du commerce passent toujours avant les images d'illustration.", tools: [
    { name: "Squoosh", url: "https://squoosh.app", use: "Alléger ou convertir une photo", when: "Une image dépasse 4 Mo", cost: "Gratuit" },
    { name: "Unsplash", url: "https://unsplash.com", use: "Photos libres d'utilisation", when: "Il manque une image d'ambiance", cost: "Gratuit puis payant", note: "Lisez la licence. N'y prenez jamais une photo pour la faire passer pour celle du commerce." },
    { name: "Canva", url: "https://www.canva.com", use: "Cartes de visite, affiches, publications", when: "Le client demande un support en plus du site", cost: "Gratuit puis payant" },
    { name: "Figma", url: "https://www.figma.com", use: "Dessiner une maquette", when: "Un site sur mesure, hors modèles Websolt", cost: "Gratuit puis payant" },
  ] },
  { id: "travail", title: "Organisation et rédaction", intro: "Pour gagner du temps sans perdre votre ton.", tools: [
    { name: "Claude", url: "https://claude.ai", use: "Reformuler un texte, préparer un rendez-vous, corriger", when: "Vous avez les informations et il faut les mettre en forme", cost: "Gratuit puis payant", note: "Relisez tout, et n'y mettez pas de données confidentielles de vos clients." },
    { name: "Google Agenda", url: "https://calendar.google.com", use: "Partager vos disponibilités", when: "Le calendrier Websolt s'exporte en fichier .ics", cost: "Gratuit" },
    { name: "Google Meet", url: "https://meet.google.com", use: "Montrer une démo à distance", when: "Le commerçant est loin ou peu disponible", cost: "Gratuit puis payant" },
  ] },
  { id: "code", title: "Code et hébergement", intro: "Inutile pour les sites faits avec Websolt : ils sont déjà hébergés. À connaître si vous faites aussi des sites sur mesure.", tools: [
    { name: "GitHub", url: "https://github.com", use: "Garder le code d'un site et l'historique de chaque changement", when: "Vous codez vous-même, ou avec un développeur", cost: "Gratuit puis payant" },
    { name: "Vercel", url: "https://vercel.com", use: "Mettre en ligne un site dont le code est sur GitHub", when: "Sites modernes, avec une mise en ligne à chaque modification", cost: "Gratuit puis payant", note: "L'offre gratuite est réservée à un usage personnel : pour un client, il faut une offre payante." },
    { name: "Netlify", url: "https://www.netlify.com", use: "Héberger un site vitrine codé", when: "Alternative à Vercel", cost: "Gratuit puis payant", note: "Vérifiez les conditions de l'offre avant un usage pour un client." },
    { name: "WordPress", url: "https://wordpress.org", use: "Site que le client modifie lui-même, blog, boutique", when: "Le besoin dépasse un site vitrine", cost: "Gratuit puis payant", note: "Le logiciel est gratuit ; l'hébergement et l'entretien sont à prévoir." },
  ] },
];

export const HOSTING: { title: string; good: string; steps: string[]; care: string }[] = [
  { title: "Avec Websolt", good: "Un site vitrine de commerce, sans rien installer", steps: ["Créez et publiez le site dans Websolt.", "Connectez le nom de domaine depuis la fiche du client.", "Le https et l'hébergement sont pris en charge."], care: "Le site ne peut pas être déplacé ailleurs. Dites-le au client dans le devis." },
  { title: "Site codé : GitHub puis Vercel", good: "Un site sur mesure, que vous ou un développeur maintenez", steps: ["Déposez le code dans un dépôt GitHub privé.", "Sur Vercel, importez ce dépôt : une adresse d'essai est créée.", "Chaque modification envoyée sur GitHub crée une nouvelle version.", "Ajoutez le nom de domaine dans Vercel, puis recopiez les lignes DNS chez le fournisseur.", "En cas de problème, revenez à la version précédente depuis Vercel."], care: "Ne mettez jamais un mot de passe ou une clé dans le code : utilisez les variables d'environnement." },
  { title: "WordPress chez un hébergeur", good: "Un blog, une boutique, ou un client qui veut tout modifier", steps: ["Prenez un hébergement avec installation de WordPress.", "Choisissez un thème et peu d'extensions.", "Connectez le domaine.", "Activez les sauvegardes et les mises à jour."], care: "Un WordPress sans mise à jour devient vite fragile. Prévoyez un contrat d'entretien." },
];

export const GLOSSARY: [string, string][] = [
  ["Nom de domaine", "L'adresse du site, comme monrestaurant.fr. Elle se loue à l'année."],
  ["Hébergement", "L'ordinateur, toujours allumé, où le site est rangé."],
  ["DNS", "L'annuaire qui relie un nom de domaine au bon hébergement."],
  ["Zone DNS", "La page, chez le fournisseur du domaine, où l'on écrit ces liaisons."],
  ["Enregistrement A", "Relie un domaine à une adresse numérique."],
  ["CNAME", "Relie un nom à un autre nom. Souvent utilisé pour « www »."],
  ["MX", "Indique où arrivent les e-mails. À ne jamais supprimer."],
  ["TXT", "Lignes de vérification et de protection, notamment pour les e-mails."],
  ["Propagation", "Le temps que met un changement DNS à être vu partout, jusqu'à 48 heures."],
  ["https / certificat SSL", "La connexion chiffrée, signalée par le cadenas du navigateur."],
  ["Serveur de noms", "Celui qui gère toute la zone DNS. Le changer déplace aussi les e-mails."],
  ["Responsive", "Une page qui s'adapte au téléphone, à la tablette et à l'ordinateur."],
  ["Référencement (SEO)", "Ce qui aide une page à être trouvée sur Google."],
  ["Indexation", "Le moment où Google ajoute une page à ses résultats."],
  ["Dépôt (repository)", "Le dossier d'un projet sur GitHub, avec tout son historique."],
  ["Commit", "Une modification enregistrée, avec un message qui l'explique."],
  ["Branche", "Une copie de travail, pour préparer un changement sans toucher au site en ligne."],
  ["Déploiement", "La mise en ligne d'une nouvelle version."],
  ["Variable d'environnement", "Un réglage ou une clé secrète, gardé hors du code."],
  ["API", "Une porte par laquelle deux logiciels échangent des informations."],
  ["Webhook", "Un message automatique envoyé par un service quand quelque chose se passe, comme un paiement."],
  ["Cache", "Une copie gardée pour aller plus vite. Elle explique souvent pourquoi on voit l'ancienne version."],
  ["CMS", "Un outil pour modifier un site sans coder, comme WordPress."],
  ["Maquette", "L'aperçu du futur site. Dans Websolt, c'est la démo."],
  ["Conversion", "Un visiteur qui agit : appel, message, réservation."],
];
