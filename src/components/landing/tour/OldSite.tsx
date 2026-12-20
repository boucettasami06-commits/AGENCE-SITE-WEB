/**
 * L'ancien site du commerce fictif : volontairement daté (mise en page en tableau, police Times,
 * compteur de visites, page non adaptée au téléphone). Dessiné pour la démo, à 1 000 px de large.
 */
export function OldSite() {
  const link = { color: "#0000ee", textDecoration: "underline" } as const;
  return (
    <div
      style={{
        width: 1000,
        minHeight: 900,
        fontFamily: "'Times New Roman', Times, serif",
        color: "#222",
        background: "repeating-linear-gradient(45deg, #efe6cf 0 14px, #e9dfc4 14px 28px)",
        padding: "18px 0",
      }}
    >
      <table style={{ width: 860, margin: "0 auto", borderCollapse: "collapse", background: "#fffdf3", border: "3px ridge #b9a67a" }}>
        <tbody>
          <tr>
            <td colSpan={2} style={{ background: "linear-gradient(#7a1f1f, #4a0f0f)", padding: "18px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 44, fontWeight: 700, fontStyle: "italic", color: "#ffd75e", textShadow: "3px 3px 0 #000", letterSpacing: 1 }}>~ Barbier des Pentes ~</div>
              <div style={{ fontSize: 17, color: "#fff", marginTop: 4 }}>Coiffure Homme - Barbe - Rasage a l&apos;ancienne !!!</div>
            </td>
          </tr>
          <tr>
            <td colSpan={2} style={{ background: "#ffff99", borderBottom: "1px solid #b9a67a", padding: "4px 10px", fontSize: 15, color: "#a00000", fontWeight: 700 }}>
              *** BIENVENUE SUR NOTRE SITE INTERNET *** NOUVEAU : forfait coupe + barbe *** BIENVENUE ***
            </td>
          </tr>
          <tr>
            <td style={{ width: 190, verticalAlign: "top", background: "#f1e7c9", borderRight: "2px groove #b9a67a", padding: 14, fontSize: 16, lineHeight: 2 }}>
              <div style={{ fontWeight: 700, color: "#7a1f1f", marginBottom: 6 }}>MENU</div>
              <div>» <span style={link}>Accueil</span></div>
              <div>» <span style={link}>Nos tarifs</span></div>
              <div>» <span style={link}>Photos</span></div>
              <div>» <span style={link}>Livre d&apos;or</span></div>
              <div>» <span style={link}>Contact</span></div>
              <div style={{ marginTop: 22, padding: 6, border: "1px solid #999", background: "#000", color: "#33ff33", fontFamily: "monospace", textAlign: "center", fontSize: 14 }}>
                Visiteurs
                <br />
                0 0 4 5 2 1
              </div>
            </td>
            <td style={{ verticalAlign: "top", padding: 18, fontSize: 17, lineHeight: 1.45 }}>
              <div style={{ fontSize: 24, color: "#7a1f1f", fontWeight: 700, textDecoration: "underline" }}>Bienvenue !</div>
              <p style={{ marginTop: 8 }}>
                Le salon <b>Barbier des Pentes</b> vous accueille sur les pentes de la Croix-Rousse. Coupe, taille de barbe, rasage traditionnel au coupe-chou.
                <span style={{ color: "#c00000" }}> Venez nombreux !!!</span>
              </p>
              <table style={{ marginTop: 14, borderCollapse: "collapse" }}>
                <tbody>
                  <tr>
                    <td style={{ width: 240, height: 160, border: "4px inset #999", background: "linear-gradient(135deg,#b9b2a3,#8d8576)", textAlign: "center", color: "#eee", fontSize: 14 }}>photo_salon_2009.jpg</td>
                    <td style={{ paddingLeft: 16, verticalAlign: "top", fontSize: 16 }}>
                      <b>Horaires :</b>
                      <br />
                      Mardi au Samedi
                      <br />
                      9h - 19h
                      <br />
                      <br />
                      <b>Tél :</b> 04 65 71 20 48
                    </td>
                  </tr>
                </tbody>
              </table>
              <div style={{ marginTop: 16, fontSize: 20, fontWeight: 700, color: "#7a1f1f" }}>NOS TARIFS</div>
              <table style={{ marginTop: 6, borderCollapse: "collapse", fontSize: 16 }} cellPadding={4}>
                <tbody>
                  {[
                    ["Coupe homme", "22 €"],
                    ["Taille de barbe", "15 €"],
                    ["Rasage a l'ancienne", "25 €"],
                  ].map(([a, b]) => (
                    <tr key={a}>
                      <td style={{ border: "1px solid #b9a67a", width: 260 }}>{a}</td>
                      <td style={{ border: "1px solid #b9a67a", width: 80, textAlign: "right" }}>{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td colSpan={2} style={{ textAlign: "center", fontSize: 13, color: "#555", padding: 8, borderTop: "1px solid #b9a67a" }}>
              Site optimisé pour un écran 1024x768 - Dernière mise à jour : 12/03/2011 - Webmaster : nous contacter
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
