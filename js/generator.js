// Générateur de sites : transforme une fiche entreprise en page HTML complète et autonome.
const Generator = (() => {
  const ACTIVITIES = {
    'Restaurant': { icon: '🍽️', tagline: 'Une cuisine maison, de saison, à partager', services: ['Menu du jour', 'Carte de saison', 'Privatisation', 'Vente à emporter'], cta: 'Réserver une table', img: 'linear-gradient(135deg,#7c2d12,#ea580c)' },
    'Boulangerie': { icon: '🥖', tagline: 'Du pain au levain, cuit chaque matin', services: ['Pains spéciaux', 'Viennoiseries', 'Pâtisseries', 'Commandes événements'], cta: 'Commander', img: 'linear-gradient(135deg,#78350f,#d97706)' },
    'Plombier': { icon: '🔧', tagline: 'Dépannage rapide, devis gratuit, travail garanti', services: ['Dépannage 7j/7', 'Recherche de fuite', 'Chauffe-eau', 'Rénovation salle de bain'], cta: 'Demander un devis', img: 'linear-gradient(135deg,#1e3a8a,#0ea5e9)' },
    'Électricien': { icon: '⚡', tagline: 'Installations électriques sûres et aux normes', services: ['Mise aux normes', 'Tableau électrique', 'Domotique', 'Borne de recharge'], cta: 'Demander un devis', img: 'linear-gradient(135deg,#713f12,#facc15)' },
    'Coiffeur': { icon: '✂️', tagline: 'Votre style, sublimé par des experts', services: ['Coupe & brushing', 'Coloration', 'Balayage', 'Soins'], cta: 'Prendre rendez-vous', img: 'linear-gradient(135deg,#831843,#ec4899)' },
    'Coach sportif': { icon: '💪', tagline: 'Atteignez vos objectifs avec un suivi sur mesure', services: ['Coaching individuel', 'Perte de poids', 'Préparation physique', 'Cours collectifs'], cta: 'Séance d\'essai offerte', img: 'linear-gradient(135deg,#14532d,#22c55e)' },
    'Avocat': { icon: '⚖️', tagline: 'Un conseil juridique clair et engagé', services: ['Droit de la famille', 'Droit du travail', 'Droit des affaires', 'Contentieux'], cta: 'Prendre rendez-vous', img: 'linear-gradient(135deg,#0f172a,#475569)' },
    'Agence immobilière': { icon: '🏠', tagline: 'Vendre, acheter, louer : on s\'occupe de tout', services: ['Estimation gratuite', 'Vente', 'Location', 'Gestion locative'], cta: 'Estimer mon bien', img: 'linear-gradient(135deg,#134e4a,#14b8a6)' },
    'Garage auto': { icon: '🚗', tagline: 'Entretien et réparation toutes marques', services: ['Révision', 'Freinage', 'Pneumatiques', 'Diagnostic'], cta: 'Prendre rendez-vous', img: 'linear-gradient(135deg,#1f2937,#ef4444)' },
    'Photographe': { icon: '📷', tagline: 'Des images qui racontent votre histoire', services: ['Mariage', 'Portrait', 'Entreprise', 'Événementiel'], cta: 'Demander un tarif', img: 'linear-gradient(135deg,#312e81,#a855f7)' },
    'Cabinet dentaire': { icon: '🦷', tagline: 'Des soins dentaires attentifs pour toute la famille', services: ['Soins courants', 'Implantologie', 'Orthodontie', 'Blanchiment'], cta: 'Prendre rendez-vous', img: 'linear-gradient(135deg,#0c4a6e,#38bdf8)' }
  };
  const STYLES = {
    'Moderne': { font: 'Inter,system-ui,sans-serif', bg: '#ffffff', txt: '#0f172a', soft: '#f1f5f9', radius: '14px', head: '800' },
    'Élégant': { font: 'Georgia,"Times New Roman",serif', bg: '#fbf8f3', txt: '#2b2118', soft: '#f1ebe1', radius: '4px', head: '400' },
    'Audacieux': { font: '"Arial Black",Inter,system-ui,sans-serif', bg: '#0b0b0f', txt: '#f5f5f5', soft: '#1a1a22', radius: '0px', head: '900' }
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function build(site) {
    const a = ACTIVITIES[site.activity] || ACTIVITIES['Restaurant'];
    const s = STYLES[site.style] || STYLES['Moderne'];
    const c = site.color || '#7c5cff';
    const sec = site.sections || ['services', 'about', 'reviews', 'contact'];
    const tagline = site.tagline || a.tagline;
    const name = esc(site.name), city = esc(site.city);
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} — ${esc(site.activity)} à ${city}</title><meta name="description" content="${esc(tagline)}. ${esc(site.activity)} à ${city}.">
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:${s.font};background:${s.bg};color:${s.txt};line-height:1.6}
a{color:inherit;text-decoration:none}.w{max-width:1080px;margin:auto;padding:0 24px}
nav{display:flex;justify-content:space-between;align-items:center;padding:18px 24px;max-width:1080px;margin:auto}
nav b{font-size:20px;font-weight:${s.head}}nav div a{margin-left:22px;opacity:.75;font-size:15px}
.btn{display:inline-block;background:${c};color:#fff;padding:13px 26px;border-radius:${s.radius};font-weight:700}
.hero{background:${a.img};color:#fff;padding:110px 24px;text-align:center}
.hero h1{font-size:clamp(34px,6vw,60px);font-weight:${s.head};line-height:1.1;margin-bottom:16px}
.hero p{font-size:20px;opacity:.9;margin-bottom:30px}.hero .ic{font-size:54px;margin-bottom:14px}
section{padding:80px 0}h2{font-size:34px;font-weight:${s.head};margin-bottom:30px;text-align:center}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px}
.cd{background:${s.soft};padding:26px;border-radius:${s.radius};border-top:4px solid ${c}}.cd h3{margin-bottom:8px}.cd p{opacity:.75;font-size:15px}
.ab{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}.ab .ph{height:300px;border-radius:${s.radius};background:${a.img}}
.rv{background:${s.soft};padding:24px;border-radius:${s.radius}}.rv b{color:${c}}
.ct{background:${s.soft};border-radius:${s.radius};padding:40px;text-align:center}.ct p{margin:8px 0;font-size:18px}
footer{text-align:center;padding:30px;opacity:.6;font-size:14px}
@media(max-width:700px){.ab{grid-template-columns:1fr}nav div{display:none}}</style></head><body>
<nav><b>${name}</b><div>${sec.includes('services') ? '<a href="#services">Services</a>' : ''}${sec.includes('about') ? '<a href="#about">À propos</a>' : ''}${sec.includes('contact') ? '<a href="#contact">Contact</a>' : ''}</div></nav>
<header class="hero"><div class="ic">${a.icon}</div><h1>${name}</h1><p>${esc(tagline)} — ${city}</p><a class="btn" href="#contact">${a.cta}</a></header>
${sec.includes('services') ? `<section id="services"><div class="w"><h2>Nos services</h2><div class="g">${a.services.map((x) => `<div class="cd"><h3>${x}</h3><p>Un service réalisé avec soin par l'équipe ${name}, à ${city} et alentours.</p></div>`).join('')}</div></div></section>` : ''}
${sec.includes('about') ? `<section id="about" style="background:${s.soft}"><div class="w ab"><div><h2 style="text-align:left">À propos</h2><p>${esc(site.about || `Installés à ${site.city}, nous mettons notre savoir-faire au service de nos clients depuis plusieurs années. Notre priorité : un travail de qualité, un accueil chaleureux et des conseils honnêtes.`)}</p></div><div class="ph"></div></div></section>` : ''}
${sec.includes('reviews') ? `<section><div class="w"><h2>Ils nous font confiance</h2><div class="g">${['Service impeccable, je recommande vivement.', 'Équipe à l\'écoute et très professionnelle.', 'Rapport qualité-prix excellent.'].map((t, i) => `<div class="rv"><b>★★★★★</b><p>« ${t} »</p><small>— Client ${['vérifié', 'fidèle', 'satisfait'][i]}</small></div>`).join('')}</div></div></section>` : ''}
${sec.includes('contact') ? `<section id="contact"><div class="w"><div class="ct"><h2>Contact</h2><p>📍 ${esc(site.address || city)}</p>${site.phone ? `<p>📞 ${esc(site.phone)}</p>` : ''}${site.email ? `<p>✉️ ${esc(site.email)}</p>` : ''}<br><a class="btn" href="${site.phone ? 'tel:' + esc(site.phone.replace(/\s/g, '')) : '#'}">${a.cta}</a></div></div></section>` : ''}
<footer>© ${new Date().getFullYear()} ${name} · ${city}</footer></body></html>`;
  }

  return { build, ACTIVITIES: Object.keys(ACTIVITIES), STYLES: Object.keys(STYLES), icon: (k) => (ACTIVITIES[k] || {}).icon || '🌐' };
})();
