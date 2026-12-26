"use client";

/** Dernier filet : l'habillage général lui-même a cassé. Page autonome, sans feuille de style. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "flex", alignItems: "flex-end", background: "#fff", color: "#0a0a0a", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <div style={{ maxWidth: 900, padding: "24px 24px 48px" }}>
          <p style={{ fontSize: "clamp(40px, 8vw, 96px)", lineHeight: 0.95, letterSpacing: "-0.05em", fontWeight: 600, margin: 0 }}>Websolt est momentanément indisponible</p>
          <p style={{ borderTop: "1px solid #0a0a0a", marginTop: 32, paddingTop: 20, fontSize: 20, lineHeight: 1.35 }}>Vos données ne sont pas touchées. Réessayez dans un instant.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 12, border: 0, borderRadius: 0, padding: "14px 24px", background: "#2a63d6", color: "#fff", fontWeight: 600, fontSize: 16, cursor: "pointer" }}>
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
