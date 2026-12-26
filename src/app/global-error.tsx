"use client";

/** Dernier filet : l'habillage général lui-même a cassé. Page autonome, sans feuille de style. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#070b1f", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <p style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>Websolt est momentanément indisponible</p>
          <p style={{ opacity: 0.7, lineHeight: 1.6 }}>Vos données ne sont pas touchées. Réessayez dans un instant.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 12, border: 0, borderRadius: 999, padding: "11px 22px", background: "#3b82f6", color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
