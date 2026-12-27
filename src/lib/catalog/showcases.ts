import type { UniverseId } from "./types";

/**
 * Modèles de la collection : un métier du catalogue dans un univers graphique, avec son propre commerce fictif
 * (nom, adresse, coordonnées inventés : numéros réservés à la fiction, adresses en « .example ») et ses textes.
 * Les prestations, les sections et les photos viennent de la fiche du métier.
 */
export interface Showcase {
  id: string;
  trade: string;
  univers: UniverseId;
  /** Commerce fictif de la démonstration (son nom sert aussi de nom au modèle). */
  business: { name: string; address: string; postalCode: string; city: string; phone: string; email: string };
  /** Couleur d'accent de la démonstration. */
  accent: string;
  /** {name} et {city} sont remplacés par ceux du commerce. */
  title: string;
  tagline: string;
  intro: string;
  /** Une phrase pour la bibliothèque : ce que ce modèle a de particulier. */
  pitch: string;
}

export const SHOWCASES: Showcase[] = [
  /* ---------- Noir couture ---------- */
  {
    id: "maison-orfeo",
    trade: "salon-de-coiffure",
    univers: "couture",
    business: { name: "Maison Orféo", address: "8 rue des Deux-Lanternes", postalCode: "69002", city: "Lyon", phone: "04 65 71 20 31", email: "rendezvous@maison-orfeo.example" },
    accent: "#c9a96e",
    title: "La coupe comme une signature",
    tagline: "Coloristes et visagistes, sur rendez-vous uniquement.",
    intro:
      "{name} reçoit peu, et longtemps. Chaque rendez-vous commence par un diagnostic assis, face au miroir : la nature du cheveu, les habitudes, le temps que l'on veut y passer le matin. La coupe et la couleur viennent ensuite, sans précipitation.\n\nLe salon de {city} travaille à huis clos, un fauteuil à la fois. Les produits sont choisis pour leur tenue autant que pour ce qu'ils laissent au cheveu, et chaque couleur est notée pour être retrouvée la fois suivante.",
    pitch: "Un salon de coiffure haut de gamme traité comme une maison de couture : noir profond, filets d'or, prestations numérotées.",
  },
  {
    id: "joaillerie-vesperale",
    trade: "bijouterie",
    univers: "couture",
    business: { name: "Joaillerie Vespérale", address: "21 cours de l'Horloge", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 31 08", email: "atelier@vesperale.example" },
    accent: "#d9a48f",
    title: "Des bijoux dessinés pour une seule main",
    tagline: "Création, transformation et réparation dans notre atelier.",
    intro:
      "{name} dessine, fond et sertit sous le même toit. Une bague commence par une conversation et un croquis, se poursuit par une cire à essayer, et se termine à l'établi, pierre après pierre.\n\nÀ {city}, l'atelier reçoit sur rendez-vous pour les créations et les transformations de bijoux de famille. Les réparations, mises à taille et rhodiages se déposent au comptoir, avec un devis remis avant tout travail.",
    pitch: "Une joaillerie sur fond noir où l'or rose souligne chaque pièce : l'écrin avant le bijou.",
  },
  {
    id: "hartevelle-proprietes",
    trade: "immobilier-de-prestige",
    univers: "couture",
    business: { name: "Hartevelle Propriétés", address: "5 avenue des Tilleuls-d'Argent", postalCode: "13100", city: "Aix-en-Provence", phone: "04 65 71 62 17", email: "contact@hartevelle.example" },
    accent: "#b7bfc7",
    title: "Les belles adresses se transmettent en confiance",
    tagline: "Appartements de réception, hôtels particuliers, propriétés de famille.",
    intro:
      "{name} accompagne la vente et l'acquisition de biens d'exception, dans la discrétion. Chaque mandat est suivi par un seul interlocuteur, de l'estimation à la signature, et la moitié des biens changent de main sans jamais paraître en vitrine.\n\nÀ {city}, la maison connaît ses rues immeuble par immeuble. Elle prépare le bien, choisit ses visiteurs et rend compte chaque semaine : le temps du propriétaire est aussi précieux que son adresse.",
    pitch: "L'immobilier de prestige en noir et platine : peu de mots, de grandes images, une discrétion assumée.",
  },

  /* ---------- Grand cru ---------- */
  {
    id: "chateau-veyrac-lussan",
    trade: "domaine-viticole",
    univers: "grandcru",
    business: { name: "Château Veyrac-Lussan", address: "Route des Coteaux", postalCode: "24100", city: "Bergerac", phone: "05 36 49 44 02", email: "caveau@veyrac-lussan.example" },
    accent: "#c9a66b",
    title: "Le temps long d'un domaine de famille",
    tagline: "Vins de garde et cuvées parcellaires, élevés au château.",
    intro:
      "{name} vinifie séparément chacune de ses parcelles, puis laisse le temps décider de l'assemblage. Les rouges passent un à deux hivers en barrique ; les blancs restent sur leurs lies jusqu'au printemps.\n\nLe caveau, aux portes de {city}, ouvre ses chais sur rendez-vous. On y goûte les millésimes en vente, quelques bouteilles plus anciennes, et l'on comprend en marchant dans les rangs pourquoi deux vins voisins ne se ressemblent pas.",
    pitch: "Le domaine viticole dans sa version la plus classique : vert bouteille, or, et des cuvées présentées comme des étiquettes.",
  },
  {
    id: "manoir-des-aubrieres",
    trade: "hotel",
    univers: "grandcru",
    business: { name: "Manoir des Aubrières", address: "2 allée des Pins-Parasols", postalCode: "06300", city: "Nice", phone: "04 65 71 18 40", email: "reception@manoir-aubrieres.example" },
    accent: "#c0895a",
    title: "Une maison de famille devenue hôtel",
    tagline: "Quatorze chambres, des terrasses, et la baie pour horizon.",
    intro:
      "{name} a gardé ce qui fait une maison : un escalier qui craque, une bibliothèque où l'on se sert, des volets que l'on entrouvre à l'heure chaude. Les chambres ouvrent sur une terrasse ou un balcon, toutes différentes, toutes refaites avec les artisans du pays.\n\nSur les hauteurs de {city}, on vient ici pour ralentir. Le petit déjeuner se prend tard et dehors, la piscine regarde la mer, et la réception connaît les bonnes tables comme les sentiers du bord de l'eau.",
    pitch: "Un hôtel de caractère sur vert profond et cuivre : chambres présentées comme des cuvées, ton feutré.",
  },
  {
    id: "chai-fulbert",
    trade: "bar-a-vin",
    univers: "grandcru",
    business: { name: "Chai Fulbert", address: "17 quai des Gabares", postalCode: "44000", city: "Nantes", phone: "02 61 91 33 21", email: "bonsoir@chai-fulbert.example" },
    accent: "#c97a6a",
    title: "Trois cents vins, et quelqu'un pour vous guider",
    tagline: "Vins de vignerons au verre, planches et petites assiettes.",
    intro:
      "{name} ouvre chaque semaine une vingtaine de bouteilles au verre, choisies chez des vignerons que l'équipe connaît par leur prénom. On dit ce que l'on aime, on goûte, on change d'avis : la carte est faite pour cela.\n\nAu bord de l'eau, à {city}, la salle se partage entre le comptoir et la grande table. Les planches arrivent des fromagers et charcutiers voisins, et la cave vend à emporter tout ce qui se boit sur place.",
    pitch: "Un bar à vin au ton de grande maison : étiquettes ivoire, doubles filets, carte des vins mise à l'honneur.",
  },

  /* ---------- Ivoire sensoriel ---------- */
  {
    id: "institut-aubeline",
    trade: "institut-de-beaute",
    univers: "ivoire",
    business: { name: "Institut Aubeline", address: "12 rue des Cordeliers-Blancs", postalCode: "13100", city: "Aix-en-Provence", phone: "04 65 71 52 11", email: "bonjour@institut-aubeline.example" },
    accent: "#b98a7a",
    title: "Prendre soin, sans se presser",
    tagline: "Soins du visage, épilations et beauté des mains, en cabine individuelle.",
    intro:
      "{name} travaille en cabine fermée, une personne à la fois. Chaque soin commence par quelques questions et un examen de la peau à la lumière du jour ; le protocole est ensuite ajusté, jamais récité.\n\nAu cœur de {city}, l'institut a choisi peu de marques, toutes essayées longuement. On y vient pour un rituel d'une heure comme pour un soin d'entretien entre deux rendez-vous, et l'on repart avec des conseils simples, sans liste d'achats.",
    pitch: "Un institut tout en douceur : ivoire et rose poudré, photos en arche, rituels présentés dans des cartes en plein cintre.",
  },
  {
    id: "thermes-lysandre",
    trade: "spa",
    univers: "ivoire",
    business: { name: "Thermes Lysandre", address: "3 passage des Sources", postalCode: "74000", city: "Annecy", phone: "04 65 71 08 76", email: "accueil@thermes-lysandre.example" },
    accent: "#8c6f56",
    title: "Deux heures rien que pour soi",
    tagline: "Bassin chaud, hammam, sauna et soins du corps, sur réservation.",
    intro:
      "{name} limite volontairement le nombre de personnes présentes : on réserve un créneau, et le lieu se partage à quelques-uns. Le parcours va du chaud au froid, du bassin au hammam, puis à la salle de repos où l'on sert les infusions.\n\nÀ {city}, les soins du corps se donnent dans des cabines à part, sur des tables chauffantes. Les praticiennes adaptent la pression et l'huile à chacun, et le temps annoncé est toujours le temps passé sur la table.",
    pitch: "Un spa aux teintes de sable et de bois clair : arches, médaillons et beaucoup d'air entre les mots.",
  },
  {
    id: "fleurs-d-yse",
    trade: "fleuriste",
    univers: "ivoire",
    business: { name: "Fleurs d'Ysé", address: "9 rue du Pré-aux-Moineaux", postalCode: "35000", city: "Rennes", phone: "02 61 91 47 05", email: "atelier@fleurs-yse.example" },
    accent: "#8f9a76",
    title: "Des bouquets comme on en cueillerait",
    tagline: "Fleurs de saison, compositions sur mesure et abonnements.",
    intro:
      "{name} compose avec ce que la saison donne : renoncules au printemps, dahlias en août, feuillages et baies quand vient l'hiver. Les bouquets gardent quelque chose du jardin, un peu libres, jamais serrés.\n\nL'atelier de {city} prépare aussi les fleurs des mariages, des tables de fête et des vitrines du quartier. On peut passer choisir tige à tige, commander pour le jour même, ou recevoir chaque semaine un bouquet différent.",
    pitch: "Une fleuriste délicate, sauge et ivoire : les bouquets s'encadrent dans des arches, tout est fin et lumineux.",
  },

  /* ---------- Table d'auteur ---------- */
  {
    id: "auberge-valombre",
    trade: "restaurant-gastronomique",
    univers: "auteur",
    business: { name: "Auberge Valombre", address: "4 quai des Tanneurs-Vieux", postalCode: "67000", city: "Strasbourg", phone: "03 53 01 72 19", email: "table@auberge-valombre.example" },
    accent: "#7a1f24",
    title: "Une cuisine qui se lit comme un récit",
    tagline: "Menu unique en six temps, selon le marché et la saison.",
    intro:
      "{name} ne propose qu'un menu, écrit le matin. Le chef part de trois ou quatre produits arrivés dans la nuit et construit autour d'eux : un bouillon, une cuisson longue, une sauce montée à la minute.\n\nÀ {city}, la salle compte vingt-quatre couverts et une table face à la cuisine. Le service prend son temps, les vins sont proposés au verre sur chaque plat, et l'on vous raconte volontiers d'où vient ce que vous mangez.",
    pitch: "Un restaurant gastronomique mis en page comme un journal : filets noirs, titre immense, menu en chiffres romains.",
  },
  {
    id: "studio-vermeille",
    trade: "photographe",
    univers: "auteur",
    business: { name: "Studio Vermeille", address: "30 rue des Filatures", postalCode: "59000", city: "Lille", phone: "03 53 01 30 64", email: "bonjour@studio-vermeille.example" },
    accent: "#1f3a5f",
    title: "Des images qui tiennent sur une page",
    tagline: "Portrait, reportage et commande d'entreprise.",
    intro:
      "{name} photographie des personnes au travail, des familles chez elles et des lieux avant qu'ils ne changent. Peu de mise en scène : on prend le temps de regarder, puis on déclenche quand quelque chose se passe.\n\nLe studio de {city} livre des séries courtes et choisies, retouchées avec retenue, en fichiers et en tirages. Chaque commande commence par un échange sur l'usage des images : un site, un livre, un mur.",
    pitch: "Un portfolio de photographe composé comme un magazine : colonnes, légendes en petites capitales, grandes images.",
  },
  {
    id: "maison-pervenche",
    trade: "boutique-de-mode",
    univers: "auteur",
    business: { name: "La Maison Pervenche", address: "11 rue des Teinturiers-Neufs", postalCode: "31000", city: "Toulouse", phone: "05 36 49 15 93", email: "boutique@maison-pervenche.example" },
    accent: "#2f5d50",
    title: "Peu de pièces, choisies une à une",
    tagline: "Créateurs indépendants, belles matières, séries limitées.",
    intro:
      "{name} sélectionne chaque saison une trentaine de pièces chez des créateurs qui fabriquent près de chez eux. Lin lavé, laine froide, coton épais : on choisit d'abord la matière, la coupe suit.\n\nLa boutique de {city} tient son journal : les nouveautés de la semaine, l'atelier d'où elles viennent, la façon de les porter. On peut réserver une pièce, l'essayer sur place ou la recevoir chez soi.",
    pitch: "Une boutique de créateurs racontée comme un journal de mode : grille à filets, sommaire, pièces mises en une.",
  },

  /* ---------- Alvéole ---------- */
  {
    id: "onyx-barber-club",
    trade: "barbier",
    univers: "alveole",
    business: { name: "Onyx Barber Club", address: "31 rue des Trois-Enclumes", postalCode: "13006", city: "Marseille", phone: "04 65 71 08 54", email: "rdv@onyx-barber-club.example" },
    accent: "#c5a46d",
    title: "L'art du barbier, sans demi-mesure",
    tagline: "Coupe, dégradé et rasage au coupe-chou, sur rendez-vous ou au passage.",
    intro:
      "{name} a été pensé comme un lieu à part : un écrin sombre, une lumière blanche et précise au-dessus de chaque fauteuil. On y vient pour une coupe nette, une barbe tracée au millimètre et un moment où l'on prend vraiment soin de vous.\n\nÀ {city}, chaque barbier a ses habitués et sa manière de faire, mais la règle est la même pour tous : on écoute d'abord, on taille ensuite, et l'on ne vous laisse repartir que lorsque le contour est parfait.",
    pitch: "Un barbier de caractère : noir architectural, nid d'abeille lumineux, grands titres larges et boutons à pans coupés.",
  },
  {
    id: "atelier-carbone",
    trade: "detailing",
    univers: "alveole",
    business: { name: "Atelier Carbone", address: "4 rue des Carrossiers", postalCode: "44200", city: "Nantes", phone: "02 61 91 47 03", email: "atelier@atelier-carbone.example" },
    accent: "#58a6ff",
    title: "Votre voiture, au détail près",
    tagline: "Lavage manuel, correction du vernis et protection céramique.",
    intro:
      "{name} travaille une voiture à la fois, sous une lumière qui ne pardonne rien. Chaque soin commence par un examen du vernis, panneau par panneau, et se termine par une remise des clés commentée : ce qui a été fait, ce qui a été corrigé, ce qu'il faut éviter ensuite.\n\nÀ {city}, l'atelier reçoit sur rendez-vous uniquement. Citadine du quotidien ou voiture de collection, le protocole est le même : des produits choisis, des gestes lents, aucun rouleau.",
    pitch: "Un atelier de detailing sous lumière froide : fond noir, alvéoles en filigrane, soins présentés comme des fiches techniques.",
  },
  {
    id: "halle-titane",
    trade: "salle-de-sport",
    univers: "alveole",
    business: { name: "Halle Titane", address: "58 rue des Laminoirs", postalCode: "59000", city: "Lille", phone: "03 53 01 66 29", email: "accueil@halle-titane.example" },
    accent: "#e2572b",
    title: "S'entraîner pour de bon",
    tagline: "Plateau de force, cardio et cours en petit groupe, sept jours sur sept.",
    intro:
      "{name} réunit sous un même toit un vrai plateau de force, un espace cardio et des cours à effectif réduit. Les postes sont espacés pour travailler sans se gêner, et un coach est présent sur le plateau à chaque créneau.\n\nÀ {city}, la première séance est offerte. On y fait le point sur vos objectifs, on corrige vos postures, et vous repartez avec un premier programme.",
    pitch: "Une salle de sport au ton net : noir et blanc froid, accent vif, chiffres clés et formules en cartes à bord fin.",
  },

  /* ---------- Velours ---------- */
  {
    id: "table-des-cordeliers",
    trade: "bistrot",
    univers: "velours",
    business: { name: "La Table des Cordeliers", address: "7 rue des Cordeliers-Vieux", postalCode: "74000", city: "Annecy", phone: "04 65 71 59 12", email: "table@table-des-cordeliers.example" },
    accent: "#74212b",
    title: "Une table qui a du caractère",
    tagline: "Cuisine du marché, cuissons longues et vins de vignerons.",
    intro:
      "{name} cuisine ce que le marché a donné le matin, sans carte figée ni effet de manche. Un bouillon qui a pris son temps, une viande rôtie sur l'os, un dessert de famille : peu de plats, tous faits ici.\n\nAu cœur de {city}, la salle garde ses boiseries et ses lumières basses. On vous installe sans vous presser, on vous conseille un verre plutôt qu'une bouteille si c'est mieux ainsi, et la table est à vous pour la soirée.",
    pitch: "Un bistrot chaleureux : brun profond, crème et laiton, grands titres fins dont une partie s'écrit en italique bordeaux.",
  },
  {
    id: "villa-des-lanternes",
    trade: "hotel",
    univers: "velours",
    business: { name: "Villa des Trois Lanternes", address: "11 chemin des Aloès", postalCode: "06300", city: "Nice", phone: "04 65 71 73 46", email: "sejour@villa-trois-lanternes.example" },
    accent: "#2f5a4f",
    title: "Quatorze chambres au-dessus de la baie",
    tagline: "Terrasses privées, piscine face à la mer et petit déjeuner servi dehors.",
    intro:
      "{name} s'accroche à la colline, entre les pins et les toits de tuiles. Quatorze chambres seulement, chacune ouverte sur une terrasse ou un balcon : on se réveille face à la baie, et la mer ne quitte plus le regard.\n\nSur les hauteurs de {city}, la maison vit au rythme de ses hôtes. On allume les lanternes à la tombée du jour, on sert un verre au bord de la piscine, et la réception s'occupe du reste : une table, un bateau, une voiture.",
    pitch: "Un hôtel de charme en brun, crème et vert sapin : sections numérotées, grande citation centrée, réservation en deux colonnes.",
  },
  {
    id: "le-carafon",
    trade: "bar-a-vin",
    univers: "velours",
    business: { name: "Le Carafon", address: "19 rue des Tonneliers-Neufs", postalCode: "69001", city: "Lyon", phone: "04 65 71 81 07", email: "bonsoir@le-carafon.example" },
    accent: "#8a4a1f",
    title: "Douze vins au verre, et le temps de les goûter",
    tagline: "Vins de vignerons, planches à partager et dégustations commentées.",
    intro:
      "{name} ouvre chaque semaine douze bouteilles, pas une de plus, et les sert au verre jusqu'à la dernière goutte. Tous viennent de vignerons que la maison a rencontrés ; on vous raconte volontiers d'où vient ce que vous buvez.\n\nÀ {city}, on s'installe au comptoir ou à la grande table, avec une planche à partager. Les bouteilles de l'ardoise se vendent aussi à emporter, et des dégustations commentées ont lieu chaque semaine.",
    pitch: "Un bar à vin feutré : brun chaud, crème et cognac, carte en colonnes à filets et grande citation.",
  },

  /* ---------- Épure ---------- */
  {
    id: "atelier-blanc-casse",
    trade: "coiffure-femme",
    univers: "epure",
    business: { name: "Atelier Blanc Cassé", address: "26 rue des Petites-Écluses", postalCode: "75011", city: "Paris", phone: "01 99 00 28 45", email: "bonjour@blanc-casse.example" },
    accent: "#1f1f1f",
    title: "Une coupe juste, rien de plus",
    tagline: "Coupe, couleur et soin, sur rendez-vous.",
    intro:
      "{name} part du cheveu tel qu'il est. La coupe est pensée pour tomber seule, sans brushing quotidien ; la couleur reste proche du naturel et vieillit bien entre deux rendez-vous.\n\nÀ {city}, le salon compte quatre fauteuils et beaucoup de lumière. On y prend le temps d'expliquer ce que l'on fait, et l'on note chaque formule pour la retrouver la fois suivante.",
    pitch: "Un salon de coiffure réduit à l'essentiel : blanc, grille stricte, tarifs dans un tableau d'une grande finesse.",
  },
  {
    id: "comptoir-hinoki",
    trade: "restaurant-japonais",
    univers: "epure",
    business: { name: "Comptoir Hinoki", address: "7 rue de la Petite-Bourse", postalCode: "13006", city: "Marseille", phone: "04 65 71 39 52", email: "reservation@comptoir-hinoki.example" },
    accent: "#b0412e",
    title: "Douze places, un comptoir, le geste",
    tagline: "Poissons du jour, riz vinaigré à la minute, menu au comptoir.",
    intro:
      "{name} sert au comptoir, face au chef. Le poisson arrive chaque matin de la criée ; il est maturé, tranché et posé sur un riz encore tiède, pièce après pièce, dans l'ordre que le chef a choisi.\n\nÀ {city}, la salle ne compte que douze places : la réservation est conseillée. Le midi, un plateau plus court permet de déjeuner en quarante minutes sans rien perdre de la précision du soir.",
    pitch: "Un restaurant japonais d'une sobriété totale : le vide, une photo cadrée au millimètre, une carte en lignes fines.",
  },
  {
    id: "studio-trame-et-vide",
    trade: "architecte-d-interieur",
    univers: "epure",
    business: { name: "Studio Trame & Vide", address: "18 rue des Maîtres-Verriers", postalCode: "34000", city: "Montpellier", phone: "04 65 71 61 27", email: "projet@trame-et-vide.example" },
    accent: "#8a7a5c",
    title: "Dessiner ce que l'on enlève",
    tagline: "Architecture intérieure : appartements, maisons, lieux d'accueil.",
    intro:
      "{name} commence chaque projet par un relevé et une longue conversation : comment vit-on ici, que veut-on garder, que peut-on retirer. Le plan vient ensuite, puis les matières, en petit nombre.\n\nL'atelier de {city} suit le chantier jusqu'à la remise des clés, avec les artisans qu'il connaît. Un seul interlocuteur, un calendrier tenu, et des comptes rendus après chaque visite.",
    pitch: "Un studio d'architecture intérieure tout en proportions : sections numérotées, larges blancs, images alignées.",
  },
  {
    id: "seuil-immobilier",
    trade: "agence-immobiliere",
    univers: "epure",
    business: { name: "Seuil Immobilier", address: "2 place des Tisserands", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 12 58", email: "contact@seuil-immobilier.example" },
    accent: "#20406a",
    title: "Vendre et acheter, clairement",
    tagline: "Estimation, vente et recherche de biens, avec un seul interlocuteur.",
    intro:
      "{name} annonce ses prix, ses délais et sa méthode avant de prendre un mandat. L'estimation s'appuie sur les ventes signées du quartier, pas sur les annonces ; le compte rendu de chaque visite est envoyé le jour même.\n\nÀ {city}, l'agence suit peu de biens à la fois pour bien les connaître. Photos, plans, diagnostics : tout est prêt avant la première visite, pour que la décision se prenne sur des faits.",
    pitch: "Une agence immobilière limpide : fond blanc, bleu nuit discret, informations rangées comme dans un dossier bien tenu.",
  },

  /* ---------- Galaxie ---------- */
  {
    id: "studio-nebuleuse",
    trade: "studio-de-yoga",
    univers: "galaxie",
    business: { name: "Studio Nébuleuse", address: "14 rue de l'Observatoire-Vieux", postalCode: "38000", city: "Grenoble", phone: "04 65 71 83 40", email: "bonjour@studio-nebuleuse.example" },
    accent: "#8b7bff",
    title: "Respirer plus lentement que la ville",
    tagline: "Yoga doux, yin et méditation guidée, du matin au soir.",
    intro:
      "{name} accueille les cours dans une salle sombre et tiède, éclairée comme un ciel de fin de journée. On y pratique un yoga lent, attentif au souffle, où chaque posture se tient assez longtemps pour s'y installer.\n\nÀ {city}, le studio propose des cours du matin avant le travail, des séances de yin le soir et un bain sonore chaque dimanche. Les débutants sont guidés pas à pas ; le premier cours est une séance d'essai.",
    pitch: "Un studio de yoga dans la nuit étoilée : halos violets, cartes de verre, planning qui semble flotter.",
  },
  {
    id: "perihelie-films",
    trade: "videaste",
    univers: "galaxie",
    business: { name: "Périhélie Films", address: "41 rue des Ateliers-du-Canal", postalCode: "59800", city: "Lille", phone: "03 53 01 57 32", email: "production@perihelie-films.example" },
    accent: "#37d0c8",
    title: "Des films qui donnent envie d'en savoir plus",
    tagline: "Films de marque, portraits, captations et motion design.",
    intro:
      "{name} écrit, tourne et monte des films courts pour des marques, des lieux et des personnes qui ont quelque chose à raconter. Chaque projet commence par une idée simple, tenue de la première image à la dernière.\n\nDepuis {city}, l'équipe se déplace avec un matériel léger et une lumière soignée. Le montage, l'étalonnage et le son sont faits en interne ; les formats pour les réseaux sont livrés en même temps que le film principal.",
    pitch: "Une société de production sur fond de nuit turquoise : orbites, compteurs lumineux, réalisations en hublots.",
  },
  {
    id: "parallaxe-conseil",
    trade: "cabinet-de-conseil",
    univers: "galaxie",
    business: { name: "Parallaxe Conseil", address: "6 rue des Cartographes", postalCode: "69003", city: "Lyon", phone: "04 65 71 26 90", email: "contact@parallaxe-conseil.example" },
    accent: "#ff7ab8",
    title: "Voir votre entreprise sous un autre angle",
    tagline: "Stratégie, organisation et pilotage pour dirigeants de PME.",
    intro:
      "{name} intervient quand une décision engage plusieurs années : changer d'échelle, réorganiser une équipe, choisir un marché. Le cabinet commence par mesurer, puis propose deux ou trois chemins chiffrés, jamais un rapport de cent pages.\n\nÀ {city}, les associés suivent eux-mêmes chaque mission, du diagnostic à la mise en œuvre. Un point d'étape toutes les deux semaines, des objectifs écrits, et un engagement sur les délais.",
    pitch: "Un cabinet de conseil qui sort du lot : nuit profonde, halo rose, méthode dessinée comme une constellation.",
  },

  /* ---------- Terroir ---------- */
  {
    id: "ecorce-et-seve",
    trade: "massage",
    univers: "terroir",
    business: { name: "Atelier Écorce & Sève", address: "5 rue du Puits-aux-Hirondelles", postalCode: "64100", city: "Bayonne", phone: "05 36 49 60 23", email: "bonjour@ecorce-et-seve.example" },
    accent: "#5c6b3c",
    title: "Des mains, des huiles, du temps",
    tagline: "Massages de bien-être aux huiles végétales, en cabinet.",
    intro:
      "{name} masse lentement, avec des huiles pressées à froid et des gestes appris un à un. Avant chaque séance, quelques minutes pour dire où le corps tire et ce que l'on attend : détente, récupération, sommeil.\n\nÀ {city}, le cabinet tient dans une pièce calme, chauffée, aux murs de chaux. Une séance dure le temps annoncé, sans musique imposée ni discours : on peut parler, ou se taire tout à fait.",
    pitch: "Un cabinet de massage aux matières naturelles : papier de lin, vert olive, photos en galets et cachet d'artisan.",
  },
  {
    id: "clos-cantegrive",
    trade: "chambre-d-hotes",
    univers: "terroir",
    business: { name: "Clos Cantegrive", address: "Chemin des Hauts-Tilleuls", postalCode: "37400", city: "Amboise", phone: "02 61 91 44 18", email: "sejour@clos-cantegrive.example" },
    accent: "#b0623a",
    title: "Une maison entre vignes et Loire",
    tagline: "Quatre chambres d'hôtes, table du soir et petit déjeuner du jardin.",
    intro:
      "{name} est une maison de tuffeau posée au bout d'un chemin de vignes, restaurée chambre après chambre. Les murs sont épais, les parquets craquent un peu, et le petit déjeuner se prend sous le tilleul dès les beaux jours.\n\nÀ dix minutes de {city}, on vient ici pour pédaler, lire et bien manger. La table du soir se réserve la veille : légumes du potager, chèvres du marché, vins des voisins.",
    pitch: "Une maison d'hôtes couleur terre cuite : grandes photos aux bords irréguliers, carnet de séjour, ton chaleureux.",
  },
  {
    id: "atelier-bremont-bois",
    trade: "menuisier",
    univers: "terroir",
    business: { name: "Atelier Brémont Bois", address: "ZA des Érables, 7 rue de la Scierie", postalCode: "73000", city: "Chambéry", phone: "04 65 71 70 55", email: "devis@bremont-bois.example" },
    accent: "#8a5a2b",
    title: "Le bois, travaillé pour durer",
    tagline: "Menuiserie sur mesure : escaliers, bibliothèques, cuisines, portes.",
    intro:
      "{name} fabrique à l'atelier ce qu'il pose chez vous. Chêne, frêne, noyer : les bois viennent de scieries de la région, sèchent le temps qu'il faut et sont assemblés à l'ancienne, tenons et mortaises.\n\nAutour de {city}, l'atelier prend les cotes lui-même, dessine le projet et annonce un prix ferme. La pose est faite par ceux qui ont fabriqué, et chaque ouvrage est garanti.",
    pitch: "Un menuisier dont on sent la matière : bruns chauds, chantier raconté comme un sentier, réalisations en galets.",
  },
  {
    id: "domaine-pierrefeuille",
    trade: "domaine-viticole",
    univers: "terroir",
    business: { name: "Domaine Pierrefeuille", address: "Lieu-dit Les Cayrous", postalCode: "46000", city: "Cahors", phone: "05 36 49 08 66", email: "bonjour@pierrefeuille.example" },
    accent: "#6b3a4a",
    title: "Des vins qui ont le goût de leur coteau",
    tagline: "Petit domaine en agriculture biologique, vente au caveau.",
    intro:
      "{name} tient en quelques hectares que l'on parcourt à pied. Les vignes sont enherbées, taillées court et vendangées à la main ; à la cave, peu d'interventions, des levures du raisin et le temps qu'il faut.\n\nPrès de {city}, le caveau ouvre sur rendez-vous. On goûte les vins sur un tonneau, on parle du millésime et de la météo, et l'on repart avec quelques cartons ou la promesse d'une livraison.",
    pitch: "Le domaine viticole côté nature : lie de vin et papier de lin, année au domaine dessinée comme un chemin.",
  },

  /* ---------- Pulse ---------- */
  {
    id: "courant-clair",
    trade: "electricien",
    univers: "pulse",
    business: { name: "Courant Clair", address: "12 rue des Transformateurs", postalCode: "31000", city: "Toulouse", phone: "05 36 49 85 30", email: "devis@courant-clair.example" },
    accent: "#2f6bff",
    title: "L'électricité, enfin lisible",
    tagline: "Dépannage, mise aux normes, bornes de recharge et domotique.",
    intro:
      "{name} annonce le prix avant d'intervenir et explique ce qui a été fait après. Tableau, prises, éclairage, borne de recharge : chaque chantier est photographié, étiqueté et remis avec son schéma.\n\nÀ {city} et dans les communes voisines, les rendez-vous sont donnés à l'heure, pas à la demi-journée. Un devis détaillé sous deux jours, un seul technicien du début à la fin, et un numéro qui répond.",
    pitch: "Un électricien présenté comme un produit numérique : cases asymétriques, libellés en police de code, tarifs nets.",
  },
  {
    id: "gerance-tandem",
    trade: "gestion-locative",
    univers: "pulse",
    business: { name: "Gérance Tandem", address: "33 rue des Messageries", postalCode: "59800", city: "Lille", phone: "03 53 01 93 02", email: "proprietaires@gerance-tandem.example" },
    accent: "#00a67e",
    title: "Votre bien loué, sans y penser",
    tagline: "Mise en location, encaissement des loyers, suivi des travaux.",
    intro:
      "{name} s'occupe de tout ce qui prend du temps à un propriétaire : trouver le locataire, rédiger le bail, encaisser, relancer, faire réparer. Chaque mois, un relevé clair dit ce qui est entré, ce qui est sorti et pourquoi.\n\nÀ {city}, le cabinet visite chaque logement une fois l'an et prévient avant que les petits problèmes ne deviennent des travaux. Les honoraires sont affichés, sans frais cachés à la relocation.",
    pitch: "Une gérance locative à l'allure de tableau de bord : chiffres en avant, formules comparées, parcours en frise.",
  },
  {
    id: "tempo-180",
    trade: "coach-sportif",
    univers: "pulse",
    business: { name: "Tempo 180 Coaching", address: "9 rue des Vélodromes", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 74 60", email: "seance@tempo180.example" },
    accent: "#ff5a1f",
    title: "Un programme tenu, des progrès mesurés",
    tagline: "Coaching individuel à domicile, en plein air ou en studio.",
    intro:
      "{name} commence par un bilan : mobilité, force, souffle, et ce que la semaine laisse comme temps. Le programme qui suit tient compte de tout cela, et chaque séance est notée pour voir ce qui avance.\n\nÀ {city}, les séances ont lieu chez vous, au parc ou au studio, à l'heure qui vous convient. Remise en forme, préparation d'une course, retour après une blessure : l'objectif est écrit dès le premier jour.",
    pitch: "Un coach sportif énergique : orange vif, grands chiffres, programme et tarifs rangés dans une grille asymétrique.",
  },

  /* ---------- Béton ---------- */
  {
    id: "fonderie-12",
    trade: "barbier",
    univers: "beton",
    business: { name: "Barbier Fonderie 12", address: "12 rue des Anciennes-Forges", postalCode: "42000", city: "Saint-Étienne", phone: "04 65 71 12 77", email: "rdv@fonderie12.example" },
    accent: "#e2572b",
    title: "Coupe nette, rasage au coupe-chou",
    tagline: "Barbier-coiffeur pour hommes, avec ou sans rendez-vous.",
    intro:
      "{name} taille, dégrade et rase à l'ancienne, serviette chaude comprise. Chaque fauteuil a son barbier, et chaque barbier ses habitués : on s'installe, on dit ce que l'on veut, et le reste se règle au peigne et à la lame.\n\nÀ {city}, le salon a gardé ses murs bruts et ses poutres d'acier. On y passe entre deux rendez-vous ou l'on réserve son créneau ; le café est offert dans les deux cas.",
    pitch: "Un barbier brut et graphique : charbon, orange de chantier, titres condensés géants, registre de prix sur deux colonnes.",
  },
  {
    id: "structo-renovation",
    trade: "renovation",
    univers: "beton",
    business: { name: "Structo Rénovation", address: "4 rue des Charpentiers-de-Fer", postalCode: "54000", city: "Nancy", phone: "03 53 01 55 21", email: "chantier@structo-renovation.example" },
    accent: "#f2b705",
    title: "Rénover sans surprise",
    tagline: "Rénovation complète d'appartements et de maisons, tous corps d'état.",
    intro:
      "{name} prend un chantier du premier relevé à la remise des clés. Démolition, électricité, plomberie, sols, peinture : une seule entreprise, un seul devis, un conducteur de travaux présent chaque semaine.\n\nÀ {city} et alentour, le calendrier est écrit avant le premier coup de marteau et affiché sur place. Les imprévus sont chiffrés avant d'être traités, et les comptes rendus arrivent avec les photos.",
    pitch: "Une entreprise de rénovation pensée comme un plan : grille apparente, phases numérotées, jaune de chantier.",
  },
  {
    id: "atelier-raccord",
    trade: "plombier",
    univers: "beton",
    business: { name: "Atelier Raccord", address: "27 rue des Arsenaux", postalCode: "59800", city: "Lille", phone: "03 53 01 37 94", email: "intervention@atelier-raccord.example" },
    accent: "#2aa7c9",
    title: "La plomberie, faite proprement",
    tagline: "Dépannage, salle de bains, chauffe-eau et recherche de fuite.",
    intro:
      "{name} intervient avec le matériel dans le camion et le prix annoncé au téléphone. Fuite, chauffe-eau en panne, canalisation bouchée : le diagnostic est expliqué avant toute réparation, pièces montrées à l'appui.\n\nÀ {city}, l'atelier refait aussi les salles de bains, de la dépose à la dernière finition. Les chantiers sont protégés, nettoyés chaque soir et garantis.",
    pitch: "Un plombier au style d'atelier industriel : gris béton, bleu eau, interventions cotées comme sur un plan.",
  },

  /* ---------- Affiche ---------- */
  {
    id: "vernis-vandale",
    trade: "onglerie",
    univers: "affiche",
    business: { name: "Vernis Vandale", address: "19 rue des Enseignes-Peintes", postalCode: "75003", city: "Paris", phone: "01 99 00 19 83", email: "coucou@vernis-vandale.example" },
    accent: "#ff4f8b",
    title: "Des ongles qui ont quelque chose à dire",
    tagline: "Nail art dessiné à la main, gel, semi-permanent et soin des mains.",
    intro:
      "{name} dessine au pinceau fin, ongle par ongle. Aplats francs, lignes, fleurs, lettres : on arrive avec une idée ou une image, on repart avec dix petits tableaux qui tiennent trois semaines.\n\nÀ {city}, le studio travaille aussi le naturel : manucure soignée, renforcement, pose discrète. Le matériel est stérilisé entre chaque cliente et les produits sont choisis sans les composants qui abîment.",
    pitch: "Une onglerie créative qui s'affiche : rose vif, formes découpées, prix sur des étiquettes inclinées.",
  },
  {
    id: "gigi-tornado",
    trade: "pizzeria",
    univers: "affiche",
    business: { name: "Pizzeria Gigi Tornado", address: "3 rue des Saltimbanques", postalCode: "35000", city: "Rennes", phone: "02 61 91 66 20", email: "ciao@gigi-tornado.example" },
    accent: "#ff5a3c",
    title: "La pizza qui met tout le monde d'accord",
    tagline: "Pâte longue fermentation, four à bois, sur place et à emporter.",
    intro:
      "{name} laisse sa pâte lever deux jours avant de la passer au four à bois, quatre-vingt-dix secondes, pas une de plus. Tomates entières, mozzarella du jour, basilic frais : peu d'ingrédients, tous bons.\n\nÀ {city}, on mange au coude à coude sur la grande table ou l'on repart le carton sous le bras. Les pizzas du mois changent avec le marché, et la commande se passe en deux minutes.",
    pitch: "Une pizzeria joyeuse et bruyante : aplats rouges, titres géants, carte en tickets, photos en collage.",
  },
  {
    id: "tapage-concept-store",
    trade: "boutique-de-mode",
    univers: "affiche",
    business: { name: "Tapage Concept Store", address: "15 montée des Imprimeurs", postalCode: "69001", city: "Lyon", phone: "04 65 71 48 11", email: "hello@tapage-store.example" },
    accent: "#2b3cff",
    title: "Des vêtements qui ne passent pas inaperçus",
    tagline: "Créateurs audacieux, pièces uniques, accessoires qui claquent.",
    intro:
      "{name} choisit des pièces que l'on ne voit pas ailleurs : imprimés dessinés à la main, coupes franches, couleurs qui se remarquent. Les créateurs viennent présenter eux-mêmes leurs collections, un samedi par mois.\n\nLa boutique de {city} change de vitrine toutes les deux semaines. On peut réserver une pièce en ligne, passer l'essayer, ou se la faire livrer avec retour offert.",
    pitch: "Un concept store haut en couleur : bleu électrique, typographie énorme, vitrine traitée comme une affiche.",
  },

  /* ---------- Ardoise ---------- */
  {
    id: "trois-pendules",
    trade: "bistrot",
    univers: "ardoise",
    business: { name: "Bistrot des Trois Pendules", address: "6 place de la Vieille-Balance", postalCode: "21000", city: "Dijon", phone: "03 53 01 24 08", email: "bonjour@trois-pendules.example" },
    accent: "#c8553d",
    title: "Le bistrot où l'on a ses habitudes",
    tagline: "Ardoise du jour, plats mijotés et vins au pichet.",
    intro:
      "{name} écrit son ardoise chaque matin, à la craie, selon ce que le marché a donné. Un plat mijoté, un poisson, une viande grillée, deux desserts de grand-mère : la carte est courte et tout est fait ici.\n\nAu cœur de {city}, la salle se remplit dès midi. On vous garde votre table si vous prévenez, on vous sert vite si vous êtes pressé, et l'on vous laisse traîner au café si vous ne l'êtes pas.",
    pitch: "Le bistrot traditionnel et chaleureux : carte écrite à la craie sur l'ardoise, nappe vichy, plats du jour par jour.",
  },
  {
    id: "fournil-bonnefarine",
    trade: "boulangerie",
    univers: "ardoise",
    business: { name: "Fournil Bonnefarine", address: "22 rue du Grand-Marché-Couvert", postalCode: "37000", city: "Tours", phone: "02 61 91 20 49", email: "commande@fournil-bonnefarine.example" },
    accent: "#d99a2b",
    title: "Le pain du quartier, pétri la nuit",
    tagline: "Pains au levain, viennoiseries pur beurre, pâtisseries du jour.",
    intro:
      "{name} pétrit la nuit et cuit au petit matin, sur la sole. Farines de meules de la région, levain rafraîchi chaque jour, fermentation lente : le pain a une croûte qui chante et une mie qui tient jusqu'au lendemain.\n\nÀ {city}, la boutique sort ses fournées à heures fixes, écrites sur l'ardoise. Les commandes pour les fêtes, les pièces montées et les grandes tablées se passent quelques jours avant.",
    pitch: "Une boulangerie de quartier pleine de chaleur : ardoise des fournées, jaune blé, écriture à la main.",
  },
  {
    id: "sardine-et-miel",
    trade: "epicerie-fine",
    univers: "ardoise",
    business: { name: "Épicerie Sardine & Miel", address: "10 rue du Vieux-Marché-aux-Grains", postalCode: "21000", city: "Dijon", phone: "03 53 01 52 37", email: "boutique@sardine-et-miel.example" },
    accent: "#3d7a8c",
    title: "Le meilleur du pays, sur une étagère",
    tagline: "Conserves, miels, moutardes et douceurs de petits producteurs.",
    intro:
      "{name} goûte tout ce qu'elle vend. Sardines millésimées, miels de printemps, moutardes broyées à la meule : chaque bocal vient d'un producteur dont on connaît le nom et la manière de travailler.\n\nÀ deux pas des halles de {city}, la boutique prépare aussi des paniers et des coffrets, pour offrir ou pour un apéritif réussi. On vous conseille sans vous presser, et l'on vous fait goûter avant de choisir.",
    pitch: "Une épicerie fine comme à la maison : ardoise des arrivages, bleu canard, coffrets présentés à la craie.",
  },

  /* ---------- Comptoir ---------- */
  {
    id: "bouquet-bazar",
    trade: "fleuriste",
    univers: "comptoir",
    business: { name: "Bouquet Bazar", address: "5 rue des Halles-aux-Grains", postalCode: "63000", city: "Clermont-Ferrand", phone: "04 65 71 05 68", email: "bonjour@bouquet-bazar.example" },
    accent: "#e0527a",
    title: "Des fleurs pour toutes les occasions (et sans occasion)",
    tagline: "Bouquets du jour, plantes faciles et livraison dans la journée.",
    intro:
      "{name} remplit ses seaux chaque matin et compose devant vous. Un bouquet rond pour un anniversaire, trois tiges pour faire plaisir, une plante qui pardonne les oublis : il y a toujours quelque chose à moins de vingt euros.\n\nÀ {city}, la boutique livre dans la journée et prépare les commandes à retirer en dix minutes. Pour un mariage ou une vitrine, on prend rendez-vous et l'on dessine ensemble.",
    pitch: "Une fleuriste de quartier pleine de vie : store rayé, étiquettes de prix, bouquets rangés comme en vitrine.",
  },
  {
    id: "optique-belle-mirette",
    trade: "opticien",
    univers: "comptoir",
    business: { name: "Optique Belle Mirette", address: "31 rue des Lunetiers", postalCode: "51100", city: "Reims", phone: "03 53 01 41 92", email: "bonjour@belle-mirette.example" },
    accent: "#2f8f83",
    title: "Des lunettes qui vous ressemblent",
    tagline: "Montures de créateurs, examen de vue et ajustage sur place.",
    intro:
      "{name} prend le temps de regarder un visage avant de proposer une monture. On en essaie dix, on en garde deux, on revient le lendemain si l'on hésite : personne ne vous pousse vers la caisse.\n\nÀ {city}, la boutique contrôle votre vue sur rendez-vous, taille les verres à l'atelier et s'occupe du tiers payant. Réglages, plaquettes et petites vis : c'est offert, à vie.",
    pitch: "Un opticien sympathique et clair : vert d'eau, cartes arrondies, montures présentées sur des étagères.",
  },
  {
    id: "cafe-mouillette",
    trade: "brunch-cafe",
    univers: "comptoir",
    business: { name: "Café Mouillette", address: "8 rue des Petits-Tonneliers", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 73 15", email: "coucou@cafe-mouillette.example" },
    accent: "#e07a3f",
    title: "Le café où le brunch dure toute la journée",
    tagline: "Œufs, tartines, gâteaux maison et bon café, du matin au goûter.",
    intro:
      "{name} sert des œufs à la coque avec leurs mouillettes, des tartines généreuses et des gâteaux qui sortent du four dans la matinée. Le café vient d'un torréfacteur voisin, et le jus est pressé à la commande.\n\nÀ {city}, on s'installe en terrasse dès qu'il fait beau, ou près de la vitrine avec un livre. Le week-end, mieux vaut réserver ; en semaine, on trouve toujours une place.",
    pitch: "Un café de quartier gourmand : store festonné, couleurs franches, carte rangée en étagères avec ses étiquettes.",
  },
];

export const showcaseById = (id: string | null | undefined): Showcase | null => SHOWCASES.find((s) => s.id === id) ?? null;
