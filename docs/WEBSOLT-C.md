# Websolt C : Glass & Modern

Variante d'interface de Websolt, sur la branche `websolt-c`. Même application, même base, mêmes règles :
aucun fichier de `src/lib`, `src/app/api`, `supabase` ni aucune action serveur n'est modifié.

- `src/app/verre.css` : tout le système visuel (couleurs, matières, animations, transitions).
- `src/components/verre/` : fond lumineux, reflet au curseur, jauge en anneau, icônes.
- `src/app/app/template.tsx` : passage animé d'un module à l'autre.

Trois matières : **verre** (`.vr-verre`) pour la navigation, les barres d'outils et les blocs phares ; **feuille**
(cartes, 90 % opaque) pour les contenus ; **papier** (`.vr-papier`, opaque) pour les tableaux et listes denses.
`.vr-jour` retourne en clair une zone écrite en blanc sur fond sombre, sans changer son balisage.

Les animations s'arrêtent si l'appareil demande moins de mouvement ; le verre devient opaque s'il demande moins de transparence.
La page d'accueil, la démo interactive et les pages publiques suivent le même système.

Le film de démonstration (`film/`, `public/film/`) est refait avec cette interface et ce fond clair.
