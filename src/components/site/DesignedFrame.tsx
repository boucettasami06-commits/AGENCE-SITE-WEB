/**
 * Affiche un site conçu par l'IA dans un cadre isolé : ses scripts tournent sans aucun accès
 * à la session Websolt, aux cookies ni au reste de la page.
 */
export function DesignedFrame({ html, title, className = "" }: { html: string; title: string; className?: string }) {
  return (
    <iframe
      title={title}
      srcDoc={html}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-to-custom-protocols"
      referrerPolicy="no-referrer"
      className={`block w-full border-0 bg-white ${className}`}
    />
  );
}
