# Film de démonstration Websolt

Le film de 40 secondes affiché dans le héros de la page d'accueil (`src/components/landing/DemoVideo.tsx`).
Version de Websolt D : fond blanc, aplats noir et bleu, Inter Tight.
Tout est fait à partir du vrai produit : captures des vrais écrans d'un espace de démonstration rempli de données fictives, la planète 3D du site (mêmes textures : `public/space/terre.jpg`, `public/globe/earth-topology.png`, `public/space/nuages.jpg`) et le logo Websolt.
La musique et les effets sonores sont synthétisés par `soundtrack.py` : aucun échantillon extérieur, donc aucun droit à céder.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `timeline.json` | La timeline modifiable : clés de caméra de la planète, plans d'écrans (cadrage `cx`/`cy`/`zoom`, entrées, changements d'image), carrousel des outils, appareils, curseur et clics, textes, signature, repères sonores. |
| `composition.html`, `engine.js`, `composition.css` | La composition. Chaque image est calculée à partir du temps : `window.film.seek(t)`. |
| `capture.mjs` | Refait les captures d'écran (`captures/`, 3×) et leurs repères (`captures/manifest.json`). |
| `soundtrack.py` | Musique électronique d'ambiance à 120 BPM et effets synchronisés sur `timeline.json`. Sortie : `rendu/bande-son.wav`. |
| `render.mjs` | Aperçu, images fixes, master 4K, versions web et poster. |

## Refaire le film

```bash
# 1. Captures (mode d'emploi complet en tête de capture.mjs : magasin local de commerces fictifs, sans Supabase)
DEVANTO_DATA_DIR=/chemin/donnees NEXT_PUBLIC_SITE_URL=https://websolt.app npx next dev -p 3100
node film/capture.mjs --base http://localhost:3100 --data /chemin/donnees/devanto.json   # --only explorer|galerie|editeur|site|outils

# 2. Bande-son
python3 film/soundtrack.py

# 3. Aperçu interactif (lecture, curseur de temps, son) : http://localhost:4600/film/composition.html
node film/render.mjs serve
node film/render.mjs frames 2 9.3 17.6     # images fixes dans film/rendu/images/

# 4. Rendu
node film/render.mjs master   # (--dsf 1 pour un master 1080p)
                              # film/rendu/websolt-film-master-4k.mp4 (3840×2160, H.264, AAC 320k)
node film/render.mjs web      # public/film/websolt-demo.mp4 et .webm (1920×1080)
node film/render.mjs poster   # public/film/websolt-demo-poster.webp et .jpg (planète, sans texte)
```

## Déroulé et outils montrés

| Temps | Plan | Outil Websolt |
| --- | --- | --- |
| 0 – 4 s | Planète en rotation, la lumière révèle le relief. « Créez des sites. Vendez-les. » | Planète de l'explorateur |
| 4 – 7 s | Plongée vers Lyon, raccord sur le premier écran | Explorateur (vue Planète) |
| 7 – 10 s | Résultats de la recherche, fiche de Maison Kaito (aucun site détecté, prix estimé), clic sur « Créer son site » | Explorateur |
| 10 – 12,3 s | Choix du métier « Restaurant japonais » et du style Studio | Modèles de sites |
| 12,3 – 13,5 s | Choix du commerce, « Créer le site avec ce modèle » | Modèles de sites |
| 13,5 – 16,6 s | Le site apparaît | Éditeur de site |
| 16,6 – 23,8 s | Titre changé, photo principale remplacée, texte du bouton ajusté, avec le résultat dans l'aperçu | Éditeur de site |
| 23,6 – 27,2 s | Carrousel : suivi des prospects, devis et factures, calendrier, nom de domaine, tableau de bord | Fiche prospect, Devis & factures, Calendrier, Nom de domaine, Tableau de bord |
| 27 – 32,7 s | Le site fini sur ordinateur et sur mobile | Site publié |
| 32,5 – 35 s | « Publier la démo », lien prêt à être partagé | Publication |
| 35 – 40 s | Logo Websolt à plat, « Essayer avec des données de démo » | — |

## Rendu actuel (Websolt D)

Image rendue en 1080p (`--dsf 1`). La piste sonore est celle du film d'origine, copiée telle quelle : même musique, même durée (40 s).
Le fond de carte du plan « Maison Kaito n'a pas de site » vient d'une capture réelle précédente du même écran (les tuiles n'étaient pas accessibles pendant la capture) ; l'interface posée dessus est celle de cette variante.
Les photos du site de Maison Kaito sont celles du modèle (Pexels).
