# Film de démonstration Websolt

Variante « Websolt A — Clean Premium » : fond clair, vrais écrans de cette variante.

Le film de 40 secondes affiché dans le héros de la page d'accueil (`src/components/landing/DemoVideo.tsx`).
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
# 1. Captures (application lancée sans Supabase, adresse publique pour le lien de partage)
NEXT_PUBLIC_SITE_URL=https://websolt.app npx next build && npx next start -p 3000
node film/capture.mjs --data <DEVANTO_DATA_DIR>   # --data ouvre l'éditeur malgré les offres affichées en démonstration

# 2. Bande-son
python3 film/soundtrack.py

# 3. Aperçu interactif (lecture, curseur de temps, son) : http://localhost:4600/film/composition.html
node film/render.mjs serve
node film/render.mjs frames 2 9.3 17.6     # images fixes dans film/rendu/images/

# 4. Rendu
node film/render.mjs master   # film/rendu/websolt-film-master-4k.mp4 (3840×2160, H.264, AAC 320k)
node film/render.mjs web      # public/film/websolt-demo.mp4 et .webm (1920×1080)
node film/render.mjs master --dsf 1 --from 0 --to 19 --partie p1   # rendu direct en 1080p, par morceaux
node film/render.mjs poster   # public/film/websolt-demo-poster.webp et .jpg (planète, sans texte)
```

## Déroulé et outils montrés

| Temps | Plan | Outil Websolt |
| --- | --- | --- |
| 0 – 4 s | La planète monte sur fond clair. « Créez des sites. Vendez-les. » | Planète de l'explorateur |
| 4 – 7 s | Plongée vers Lyon, raccord sur le premier écran | Explorateur (vue Planète) |
| 7 – 10 s | Résultats de la recherche, fiche de Maison Kaito (aucun site détecté, prix estimé), clic sur « Créer son site » | Explorateur |
| 10 – 12,3 s | Choix du métier « Restaurant japonais » et du style Studio | Modèles de sites |
| 12,3 – 13,5 s | Choix du commerce, « Créer le site avec ce modèle » | Modèles de sites |
| 13,5 – 16,6 s | Le site apparaît | Éditeur de site |
| 16,6 – 23,8 s | Titre changé, photo principale remplacée, texte du bouton ajusté, avec le résultat dans l'aperçu | Éditeur de site |
| 23,6 – 27,2 s | Carrousel : suivi des prospects, devis et factures, calendrier, nom de domaine, tableau de bord | Fiche prospect, Devis & factures, Calendrier, Nom de domaine, Tableau de bord |
| 27 – 32,7 s | Le site fini sur ordinateur et sur mobile | Site publié |
| 32,5 – 35 s | « Publier la démo », lien prêt à être partagé | Publication |
| 35 – 40 s | Logo Websolt sur fond clair, « Essayer avec des données de démo » | — |

## Captures de cette variante

Les photos du site d'exemple viennent d'images.pexels.com. Quand ce serveur est injoignable, `capture.mjs --photos <dossier>` lit des photos locales
(`photos.json` : liste de `{ id, max, file }`). Le film actuel reprend les photos des captures précédentes du même site : le site généré n'a pas changé.
La musique et les effets sont ceux du film d'origine.
