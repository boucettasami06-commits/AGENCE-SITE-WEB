"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";
import { GlobalSearch } from "./GlobalSearch";
import { FOUNDERS, groupOf, NAV, visibleTabs } from "./nav";

export function AppNav({
  demo,
  email,
  backend,
  prospectCount,
  clientCount,
  dueCount,
  teamEnabled,
  teamName,
  memberName,
  billing = false,
  locked = [],
  discovery = false,
  planName = null,
  admin = false,
  scriptsSoon = false,
}: {
  /** Bibliothèque de scripts annoncée mais pas encore ouverte. */
  scriptsSoon?: boolean;
  /** Compte administrateur de Websolt : l'espace des fondateurs apparaît en tête du menu. */
  admin?: boolean;
  /** Offre en cours (celle du responsable pour un membre d'équipe), affichée à côté de « Mes achats ». */
  planName?: string | null;
  demo: boolean;
  email: string | null;
  backend: "supabase" | "local";
  prospectCount: number;
  clientCount: number;
  dueCount: number;
  /** Offres lancées pour ce compte : le lien « Jetons et crédits » apparaît. */
  billing?: boolean;
  /** Pages non incluses dans l'offre (cadenas ; la page explique et propose les offres). */
  locked?: string[];
  /** Compte en découverte : seul l'explorateur est ouvert, le reste du menu est flouté. */
  discovery?: boolean;
  teamEnabled: boolean;
  teamName: string | null;
  memberName: string | null;
}) {
  const path = usePathname();
  return (
    <aside className="dv-day sticky top-0 z-30 flex shrink-0 flex-col border-white/10 bg-[#070a1c]/70 text-ivoire backdrop-blur-md lg:h-screen lg:w-64 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-6">
        <Logo href="/app" light />
        <div className="flex items-center gap-1.5 lg:hidden">
          {!demo && (
            <Link href="/app/entreprise" aria-label="Mon compte" className="rounded-full px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-ivoire/70 ring-1 ring-ivoire/20 hover:text-ivoire" data-lien-compte-mobile>
              Compte
            </Link>
          )}
          <form action={signOut}>
            <button className="rounded-full px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-ivoire/70 ring-1 ring-ivoire/20 hover:text-ivoire">
              {demo ? "Quitter la démo" : "Déconnexion"}
            </button>
          </form>
        </div>
      </div>
      <div className={`px-3 pb-3 ${discovery ? "pointer-events-none blur-[3px] select-none" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
      {discovery && (
        <p className="mx-3 mb-3 hidden rounded-xl bg-[#3d7bf0]/15 px-3 py-2.5 text-xs leading-relaxed text-ivoire/85 ring-1 ring-[#3d7bf0]/40 lg:block" data-decouverte>
          <strong className="font-semibold text-ivoire">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
        </p>
      )}
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-y-auto lg:px-3 lg:pb-0">
        {(admin ? [FOUNDERS, ...NAV] : NAV).map((g) => {
          const tabs = visibleTabs(g, { teamEnabled, billing });
          if (!tabs.length) return null;
          const active = groupOf(path)?.id === g.id;
          // On n'ouvre jamais un groupe sur une page fermée par l'offre : première page accessible.
          const href = (tabs.find((t) => !locked.includes(t.href)) ?? tabs[0]).href;
          const allLocked = tabs.every((t) => locked.includes(t.href));
          const off = discovery && g.id !== "explorer" && g.id !== "abonnement";
          if (off) {
            return (
              <span key={g.id} aria-disabled="true" title="Disponible avec un abonnement" className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap text-ivoire/60 select-none" data-nav-floute>
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current blur-[2px]" aria-hidden><path d={g.icon} /></svg>
                <span className="blur-[3px]">{g.label}</span>
              </span>
            );
          }
          return (
            <Link
              key={g.id}
              href={href}
              data-nav={g.id}
              aria-current={active ? "page" : undefined}
              title={tabs.length > 1 ? tabs.map((t) => t.label).join(" · ") : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition ${active ? "bg-ivoire text-encre" : "text-ivoire/75 hover:bg-ivoire/10 hover:text-ivoire"} ${g.id === "abonnement" ? `lg:sticky lg:bottom-0 lg:z-10 ${active ? "" : "lg:bg-[#141b45] lg:text-ivoire lg:ring-1 lg:ring-ivoire/15 lg:hover:bg-[#1c2560]"}` : ""}`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden><path d={g.icon} /></svg>
              {g.id === "scripts" && scriptsSoon ? <span className="leading-tight">{g.label}<span className={`block text-xs font-normal ${active ? "text-encre/70" : "text-[#9dbcff]"}`} data-nav-bientot>Bientôt disponible</span></span> : g.id === "prospects" && memberName ? "Mes prospects" : g.label}
              {g.id === FOUNDERS.id && <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`}>Admin</span>}
              {allLocked && <span className="ml-auto text-xs opacity-70" aria-label="Non inclus dans votre offre" data-nav-verrou>🔒</span>}
              {g.id === "abonnement" && planName && <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`} data-nav-offre>{planName}</span>}
              {g.id === "prospects" && (
                <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`}>
                  {prospectCount}
                </span>
              )}
              {g.id === "gestion" && clientCount > 0 && (
                <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`} title={`${clientCount} client${clientCount > 1 ? "s" : ""}`}>{clientCount}</span>
              )}
              {g.id === "prospects" && dueCount > 0 && (
                <span className="rounded-full bg-cuivre px-2 text-xs text-white" title="Relances à faire">
                  {dueCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden space-y-3 p-4 lg:block">
        {memberName && (
          <div className="flex items-center gap-3 rounded-2xl bg-ivoire/10 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cuivre text-sm font-bold text-white uppercase">{memberName.slice(0, 1)}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">Espace de {memberName}</span>
              <span className="block truncate text-xs text-ivoire/55">{teamName}</span>
            </span>
          </div>
        )}
        {demo ? (
          <div className="rounded-2xl bg-cuivre/20 p-4 text-sm ring-1 ring-cuivre/40">
            <p className="font-semibold text-cuivre-300">Mode démo</p>
            <p className="mt-1 text-ivoire/70">
              Espace d&apos;essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session, effacées après 30 jours sans utilisation."}
            </p>
          </div>
        ) : (
          <p className="truncate px-1 text-xs text-ivoire/50">{email}</p>
        )}
        <Link href="/app/entreprise" className="block rounded-xl px-3 py-2 text-sm text-ivoire/60 hover:bg-ivoire/10 hover:text-ivoire" data-lien-compte>
          Mon compte et mon entreprise
        </Link>
        <form action={signOut}>
          <button className="w-full rounded-xl px-3 py-2 text-left text-sm text-ivoire/60 hover:bg-ivoire/10 hover:text-ivoire">
            {demo ? "Quitter la démo" : "Se déconnecter"}
          </button>
        </form>
      </div>
    </aside>
  );
}
