# Websolt D — Swiss Editorial

Variante d'interface de Websolt, sur sa propre branche (`websolt-d-swiss`). La version actuelle n'est pas modifiée.

**Inchangé** : actions serveur, droits et offres (`src/lib/billing`), paiement Whop, webhook, base et migrations, fournisseurs de données, sites générés.

**Grammaire visuelle**
- `src/app/suisse.css` : couleurs, typographie, angles, limités à `.ws-d`, posé sur toutes les pages de Websolt.
- `src/app/suisse-galerie.css` : galerie de modèles et création de site.
- `src/fonts` : Inter Tight (licence OFL), une seule famille.
- Bleu Websolt `#2a63d6` pour l'action et la progression ; rouge pour les retards ; tout le reste en noir et blanc.

**Composants propres à la variante** (`src/components/app`) : `GoalHero` (objectif), `Pipeline` (progression commerciale), `Timeline` (activité), `Chapter` / `Kpi` / `Panel` (`CrmUi.tsx`), sommaire (`AppNav.tsx`).

**Calculs** : `monthProgress` (`src/lib/goals.ts`) et `historyEntries` (`src/lib/history.ts`) reprennent des calculs déjà présents dans « Objectifs » et « Communications », partagés avec le tableau de bord.

**Pages couvertes** : accueil public et démo interactive (`src/components/landing`), questionnaire, connexion, invitation, offres, « Votre site est prêt », génération, galerie publique, FAQ, pages légales, page publique d'un devis ou d'une facture (`.doc-*` dans `globals.css`), barre d'aperçu, page introuvable, e-mails (`src/lib/mail.ts`), tous les modules de l'outil.

**Film** : `film/` (voir son README), rendu avec les écrans de cette variante.

**Volontairement inchangé** : les sites générés pour les commerces (`.st-root`, `md-*`), et l'« ancien site » du barbier dans la démo interactive (`tour/OldSite.tsx`), qui montre le « avant ».
