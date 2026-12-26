import Link from "next/link";
import { PageHead, Panel } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { betaCheckout, startCheckout } from "@/app/checkout-actions";
import { TERMS_CHECKBOX } from "@/lib/legal/terms";
import { BackButton } from "@/components/ui/BackButton";

const ERRORS: Record<string, string> = {
  demo: "Le paiement se fait depuis un compte : créez votre compte (gratuit), puis revenez ici.",
  ferme: "Le paiement en ligne n'est pas encore ouvert. Aucun montant n'a été débité.",
  produit: "Ce produit n'est pas disponible au paiement pour le moment.",
  cgv: "Cochez la case pour accepter les conditions générales.",
  "cgv-version": "Les conditions générales ne sont pas encore publiées : le paiement n'est pas possible pour le moment.",
  whop: "Le service de paiement n'a pas répondu. Réessayez dans un instant : rien n'a été débité.",
  membre: "Votre équipe a déjà un abonnement : son responsable gère les offres et les packs.",
  "beta-reel": "Compte de test : le paiement réel n'est pas disponible depuis ce compte. Utilisez le paiement simulé.",
  "beta-refuse": "Paiement simulé refusé : rien n'a changé sur le compte.",
  "beta-attente": "Paiement simulé en attente : rien n'est accordé tant que le paiement n'est pas confirmé.",
  "beta-ferme": "Le mode bêta est désactivé : aucune simulation n'est possible pour le moment.",
};

/** Récapitulatif avant paiement : ce qui est acheté, son prix, la case des conditions, puis le départ vers Whop. */
export function CheckoutBox(props: {
  title: string;
  sub: string;
  lines: string[];
  kind: "offre" | "pack";
  id: string;
  site?: string;
  open: boolean;
  demo: boolean;
  /** Compte de test de l'environnement bêta : le paiement est simulé, avec l'issue au choix. */
  beta?: boolean;
  error?: string;
  backHref: string;
}) {
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-5 py-8 lg:px-10" data-paiement={props.kind}>
      <BackButton href={props.backHref} />
      <PageHead title={props.title} sub={props.sub} />
      {props.error && ERRORS[props.error] && (
        <p className="rounded-xl bg-alerte/10 px-4 py-3 text-sm font-medium text-alerte" role="alert" data-paiement-erreur={props.error}>{ERRORS[props.error]}</p>
      )}
      <Panel title="Récapitulatif">
        <ul className="space-y-1.5 text-sm text-encre/80">
          {props.lines.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </Panel>
      {props.beta ? (
        <Panel title="Paiement simulé (environnement bêta)">
          <p className="text-sm text-encre/70" data-paiement-simule>
            Compte de test : aucune carte n&apos;est demandée et aucun montant n&apos;est débité. Choisissez l&apos;issue du paiement à simuler ; seul un paiement accepté change le compte.
          </p>
          <form action={betaCheckout} className="mt-4 space-y-4">
            <input type="hidden" name="kind" value={props.kind} />
            <input type="hidden" name="id" value={props.id} />
            {props.site && <input type="hidden" name="site" value={props.site} />}
            <label className="flex items-start gap-3 text-sm text-encre/80">
              <input type="checkbox" name="cgv" required className="mt-0.5 h-4 w-4 shrink-0" data-cgv />
              <span>{TERMS_CHECKBOX} <Link href="/conditions" target="_blank" className="underline">Lire les conditions générales</Link></span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" name="issue" value="accepte" className={btn.copper} data-payer-simule="accepte">Paiement accepté</button>
              <button type="submit" name="issue" value="refuse" className={btn.ghost} data-payer-simule="refuse">Paiement refusé</button>
              <button type="submit" name="issue" value="attente" className={btn.ghost} data-payer-simule="attente">Paiement en attente</button>
            </div>
          </form>
        </Panel>
      ) : !props.open ? (
        <Panel title="Paiement bientôt disponible">
          <p className="text-sm text-encre/70" data-paiement-ferme>Le paiement en ligne n&apos;est pas encore ouvert : aucun achat n&apos;est possible pour le moment.</p>
        </Panel>
      ) : props.demo ? (
        <Panel title="Créez votre compte">
          <p className="text-sm text-encre/70">{ERRORS.demo}</p>
          <Link href="/connexion" className={`${btn.primary} mt-4`}>Créer mon compte</Link>
        </Panel>
      ) : (
        <form action={startCheckout} className="space-y-4">
          <input type="hidden" name="kind" value={props.kind} />
          <input type="hidden" name="id" value={props.id} />
          {props.site && <input type="hidden" name="site" value={props.site} />}
          <label className="flex items-start gap-3 text-sm text-encre/80">
            <input type="checkbox" name="cgv" required className="mt-0.5 h-4 w-4 shrink-0" data-cgv />
            <span>
              {TERMS_CHECKBOX} <Link href="/conditions" target="_blank" className="underline">Lire les conditions générales</Link>
            </span>
          </label>
          <button type="submit" className={btn.copper} data-payer>Continuer vers le paiement sécurisé</button>
          <p className="text-xs text-encre/55">Paiement par Whop. Websolt ne voit pas vos données de carte. Votre solde est mis à jour dès que Whop confirme le paiement.</p>
        </form>
      )}
    </main>
  );
}
