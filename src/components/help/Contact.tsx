"use client";

import { useState } from "react";

const TOPICS = ["Un problème technique", "Mon compte ou ma connexion", "Mon abonnement ou un paiement", "Un site ou un nom de domaine", "Une question sur l'utilisation", "Une idée d'amélioration", "Autre"];

/**
 * « Écrire à l'équipe » : prépare un e-mail complet dans la messagerie de la personne (rien n'est envoyé ni enregistré
 * par Websolt). La page et le navigateur sont ajoutés en clair au message, que la personne relit avant de l'envoyer.
 */
export function Contact({ email, page, subject }: { email: string; page?: string; subject?: string }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  if (!email)
    return <p className="rounded-2xl bg-[rgb(255_255_255/0.06)] px-4 py-3 text-sm text-white/75" data-contact-absent>L&apos;adresse d&apos;assistance de Websolt sera indiquée ici prochainement.</p>;

  const href = () => {
    const about = [page && `Page : ${page}`, subject && `Question consultée : ${subject}`, typeof navigator !== "undefined" && `Navigateur : ${navigator.userAgent}`].filter(Boolean).join("\n");
    return `mailto:${email}?subject=${encodeURIComponent(`[Websolt] ${topic}`)}&body=${encodeURIComponent(`${text.trim()}\n\n---\n${about}`)}`;
  };
  const field = "mt-1.5 w-full rounded-xl border border-white/15 bg-[#080c20]/85 px-3.5 py-2.5 text-base text-white outline-none focus:border-[#7fb0ff]/70 sm:text-sm";
  return (
    <form
      className="space-y-4 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = href();
      }}
      data-contact
    >
      <label className="block text-sm font-semibold text-white">
        Sujet
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label className="block text-sm font-semibold text-white">
        Votre message
        <textarea required minLength={10} maxLength={1200} rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ce que vous vouliez faire, ce qui s'est passé, le message d'erreur exact…" className={field} />
      </label>
      <p className="text-xs leading-relaxed text-white/60">Votre messagerie s&apos;ouvre avec le message prêt : relisez-le, joignez une capture d&apos;écran si besoin, puis envoyez. N&apos;indiquez jamais votre mot de passe ni votre numéro de carte.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="rounded-full bg-[#fff] px-6 py-3 text-sm font-semibold text-[#141d4d] transition hover:bg-[#dfe8ff]">Préparer mon e-mail</button>
        <button type="button" onClick={() => void navigator.clipboard?.writeText(email).then(() => setCopied(true), () => {})} className="rounded-full px-4 py-3 text-sm font-semibold break-all text-white ring-1 ring-white/25 hover:bg-[rgb(255_255_255/0.1)]">
          {copied ? "Adresse copiée ✓" : `Copier ${email}`}
        </button>
      </div>
    </form>
  );
}
