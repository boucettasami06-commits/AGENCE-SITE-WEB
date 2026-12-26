"use client";

/** Dernier filet : l'habillage général lui-même a cassé. Page autonome, sans feuille de style. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0a0b0d", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <p style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>Websolt est momentanément indisponible</p>
          <p style={{ opacity: 0.7, lineHeight: 1.6 }}>Vos données ne sont pas touchées. Réessayez dans un instant.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 12, border: 0, borderRadius: 8, padding: "11px 22px", background: "linear-gradient(135deg, #3f74f0, #6d5af0)", color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
