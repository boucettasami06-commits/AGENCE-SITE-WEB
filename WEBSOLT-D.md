# Websolt D — Swiss Editorial

Variante d'interface de Websolt, sur sa propre branche (`websolt-d-swiss-editorial`). La version actuelle n'est pas modifiée.

**Inchangé** : actions serveur, droits et offres (`src/lib/billing`), paiement Whop, webhook, base et migrations, fournisseurs de données, sites générés.

**Grammaire visuelle**
- `src/app/suisse.css` : couleurs, typographie, angles, limités à `.ws-d` (outil, offres, modèles, connexion).
- `src/app/suisse-galerie.css` : galerie de modèles et création de site.
- `src/fonts` : Inter Tight (licence OFL), une seule famille.
- Bleu Websolt `#2a63d6` pour l'action et la progression ; rouge pour les retards ; tout le reste en noir et blanc.

**Composants propres à la variante** (`src/components/app`) : `GoalHero` (objectif), `Pipeline` (progression commerciale), `Timeline` (activité), `Chapter` / `Kpi` / `Panel` (`CrmUi.tsx`), sommaire (`AppNav.tsx`).

**Calculs** : `monthProgress` (`src/lib/goals.ts`) et `historyEntries` (`src/lib/history.ts`) reprennent des calculs déjà présents dans « Objectifs » et « Communications », partagés avec le tableau de bord.

Pas encore repris dans cette direction : page d'accueil publique, questionnaire d'inscription, FAQ, pages légales, page publique d'un devis.
