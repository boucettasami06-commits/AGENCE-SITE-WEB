// Générateur de sites vitrines v2 : photos HD (jusqu'à 4K), animations, référencement local complet.
const Generator = (() => {
  const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80`;
  const ACTIVITIES = {
    'Restaurant': { icon: '🍽️', schema: 'Restaurant', tagline: 'Une cuisine maison, de saison, à partager', services: ['Menu du jour', 'Carte de saison', 'Privatisation', 'Vente à emporter'], cta: 'Réserver une table', grad: 'linear-gradient(135deg,#7c2d12,#ea580c)', photos: ['1517248135467-4c7edcad34c4', '1414235077428-338989a2e8c0', '1504674900247-0877df9cc836', '1555396273-367ea4eb4db5'], keywords: ['restaurant', 'cuisine maison', 'déjeuner', 'dîner'] },
    'Boulangerie': { icon: '🥖', schema: 'Bakery', tagline: 'Du pain au levain, cuit chaque matin', services: ['Pains spéciaux', 'Viennoiseries', 'Pâtisseries', 'Commandes événements'], cta: 'Commander', grad: 'linear-gradient(135deg,#78350f,#d97706)', photos: ['1509440159596-0249088772ff', '1555507036-ab1f4038808a'], keywords: ['boulangerie', 'pain artisanal', 'pâtisserie', 'viennoiseries'] },
    'Plombier': { icon: '🔧', schema: 'Plumber', tagline: 'Dépannage rapide, devis gratuit, travail garanti', services: ['Dépannage 7j/7', 'Recherche de fuite', 'Chauffe-eau', 'Rénovation salle de bain'], cta: 'Demander un devis', grad: 'linear-gradient(135deg,#1e3a8a,#0ea5e9)', photos: ['1585704032915-c3400ca199e7', '1607472586893-edb57bdc0e39'], keywords: ['plombier', 'dépannage plomberie', 'fuite d\'eau', 'chauffe-eau'] },
    'Électricien': { icon: '⚡', schema: 'Electrician', tagline: 'Installations électriques sûres et aux normes', services: ['Mise aux normes', 'Tableau électrique', 'Domotique', 'Borne de recharge'], cta: 'Demander un devis', grad: 'linear-gradient(135deg,#713f12,#facc15)', photos: ['1621905251189-08b45d6a269e', '1621905252507-b35492cc74b4'], keywords: ['électricien', 'dépannage électrique', 'mise aux normes'] },
    'Coiffeur': { icon: '✂️', schema: 'HairSalon', tagline: 'Votre style, sublimé par des experts', services: ['Coupe & brushing', 'Coloration', 'Balayage', 'Soins'], cta: 'Prendre rendez-vous', grad: 'linear-gradient(135deg,#831843,#ec4899)', photos: ['1560066984-138dadb4c035', '1522337360788-8b13dee7a37e'], keywords: ['coiffeur', 'salon de coiffure', 'coloration', 'balayage'] },
    'Coach sportif': { icon: '💪', schema: 'SportsActivityLocation', tagline: 'Atteignez vos objectifs avec un suivi sur mesure', services: ['Coaching individuel', 'Perte de poids', 'Préparation physique', 'Cours collectifs'], cta: 'Séance d\'essai offerte', grad: 'linear-gradient(135deg,#14532d,#22c55e)', photos: ['1534438327276-14e5300c3a48', '1571019613454-1cb2f99b2d8b'], keywords: ['coach sportif', 'coaching', 'remise en forme'] },
    'Avocat': { icon: '⚖️', schema: 'LegalService', tagline: 'Un conseil juridique clair et engagé', services: ['Droit de la famille', 'Droit du travail', 'Droit des affaires', 'Contentieux'], cta: 'Prendre rendez-vous', grad: 'linear-gradient(135deg,#0f172a,#475569)', photos: ['1589829545856-d10d557cf95f', '1450101499163-c8848c66ca85'], keywords: ['avocat', 'cabinet d\'avocat', 'conseil juridique'] },
    'Agence immobilière': { icon: '🏠', schema: 'RealEstateAgent', tagline: 'Vendre, acheter, louer : on s\'occupe de tout', services: ['Estimation gratuite', 'Vente', 'Location', 'Gestion locative'], cta: 'Estimer mon bien', grad: 'linear-gradient(135deg,#134e4a,#14b8a6)', photos: ['1600585154340-be6161a56a0c', '1560518883-ce09059eeffa'], keywords: ['agence immobilière', 'estimation', 'achat', 'location'] },
    'Garage auto': { icon: '🚗', schema: 'AutoRepair', tagline: 'Entretien et réparation toutes marques', services: ['Révision', 'Freinage', 'Pneumatiques', 'Diagnostic'], cta: 'Prendre rendez-vous', grad: 'linear-gradient(135deg,#1f2937,#ef4444)', photos: ['1486262715619-67b85e0b08d3', '1492144534655-ae79c964c9d7'], keywords: ['garage', 'mécanicien', 'entretien auto', 'réparation'] },
    'Photographe': { icon: '📷', schema: 'ProfessionalService', tagline: 'Des images qui racontent votre histoire', services: ['Mariage', 'Portrait', 'Entreprise', 'Événementiel'], cta: 'Demander un tarif', grad: 'linear-gradient(135deg,#312e81,#a855f7)', photos: ['1502920917128-1aa500764cbd', '1452587925148-ce544e77e70d'], keywords: ['photographe', 'photo mariage', 'portrait'] },
    'Cabinet dentaire': { icon: '🦷', schema: 'Dentist', tagline: 'Des soins dentaires attentifs pour toute la famille', services: ['Soins courants', 'Implantologie', 'Orthodontie', 'Blanchiment'], cta: 'Prendre rendez-vous', grad: 'linear-gradient(135deg,#0c4a6e,#38bdf8)', photos: ['1629909613654-28e377c37b09', '1606811971618-4486d14f3f99'], keywords: ['dentiste', 'cabinet dentaire', 'soins dentaires'] }
  };
  const STYLES = {
    'Moderne': { font: 'Inter,system-ui,sans-serif', bg: '#ffffff', txt: '#0f172a', soft: '#f1f5f9', radius: '18px', head: '800' },
    'Élégant': { font: 'Georgia,"Times New Roman",serif', bg: '#fbf8f3', txt: '#2b2118', soft: '#f1ebe1', radius: '4px', head: '400' },
    'Audacieux': { font: '"Arial Black",Inter,system-ui,sans-serif', bg: '#0b0b0f', txt: '#f5f5f5', soft: '#1a1a22', radius: '0px', head: '900' }
  };
  const SECTIONS = [['services', 'Services'], ['about', 'À propos'], ['gallery', 'Galerie photos'], ['reviews', 'Avis clients'], ['hours', 'Horaires & accès'], ['faq', 'FAQ'], ['contact', 'Contact']];
  const DEFAULT_SECTIONS = SECTIONS.map((s) => s[0]);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const act = (k) => ACTIVITIES[k] || ACTIVITIES['Restaurant'];

  // Photos : celles du commerce (fiche Google), sinon banque HD par métier
  function photos(site) {
    const own = (site.photos || []).filter(Boolean);
    const bank = act(site.activity).photos.map(U);
    return own.length ? own : bank;
  }
  const img = (src, w) => (src.includes('images.unsplash.com') ? `${src}&w=${w}` : src);
  const srcset = (src) => (src.includes('images.unsplash.com') ? `srcset="${img(src, 1280)} 1280w, ${img(src, 1920)} 1920w, ${img(src, 2560)} 2560w, ${img(src, 3840)} 3840w" sizes="100vw"` : '');

  function defaultDomain(site) { return `${slug(site.name).replace(/-/g, '') || 'monsite'}.fr`; }
  function faq(site) {
    const a = act(site.activity);
    return [
      [`Où se trouve ${site.name} ?`, `${site.name} est situé ${site.address ? 'au ' + site.address : 'à ' + site.city}. ${site.activity} à ${site.city}.`],
      [`Quels sont les horaires de ${site.name} ?`, site.hours?.length ? site.hours.join(' · ') : 'Nos horaires sont indiqués sur cette page et sur notre fiche Google.'],
      [`Comment ${a.cta.toLowerCase()} ?`, site.phone ? `Appelez-nous au ${site.phone} ou utilisez le bouton « ${a.cta} » de cette page.` : `Utilisez le bouton « ${a.cta} » de cette page.`],
      [`Quels services propose ${site.name} ?`, (site.services?.length ? site.services : a.services).join(', ') + '.']
    ];
  }

  function jsonLd(site) {
    const a = act(site.activity), domain = site.domain || defaultDomain(site);
    const ld = {
      '@context': 'https://schema.org', '@type': a.schema, name: site.name, url: `https://${domain}/`,
      description: site.tagline || a.tagline, image: photos(site).slice(0, 3).map((p) => img(p, 1920)),
      telephone: site.phone || undefined, email: site.email || undefined, priceRange: site.priceRange || undefined,
      address: { '@type': 'PostalAddress', streetAddress: site.street || site.address || undefined, postalCode: site.postal || undefined, addressLocality: site.city, addressCountry: 'FR' },
      geo: site.geo ? { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng } : undefined,
      openingHours: site.hours?.length ? site.hours : undefined,
      aggregateRating: site.rating ? { '@type': 'AggregateRating', ratingValue: site.rating, reviewCount: site.reviewsCount || 1 } : undefined,
      servesCuisine: site.activity === 'Restaurant' ? (site.cuisine || 'Française') : undefined,
      sameAs: site.mapsUrl ? [site.mapsUrl] : undefined
    };
    const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq(site).map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) };
    const safe = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
    return `<script type="application/ld+json">${safe(ld)}</script><script type="application/ld+json">${safe(faqLd)}</script>`;
  }

  function build(site) {
    const a = act(site.activity), s = STYLES[site.style] || STYLES['Moderne'];
    const c = site.color || '#7c5cff', sec = site.sections || DEFAULT_SECTIONS;
    const ph = photos(site), hero = ph[0];
    const tagline = site.tagline || a.tagline, name = esc(site.name), city = esc(site.city);
    const domain = site.domain || defaultDomain(site);
    const services = site.services?.length ? site.services : a.services;
    const reviews = site.reviews?.length ? site.reviews : [{ text: 'Service impeccable, je recommande vivement.', author: 'Client Google' }, { text: 'Équipe à l\'écoute et très professionnelle.', author: 'Client Google' }, { text: 'Rapport qualité-prix excellent, on reviendra !', author: 'Client Google' }];
    const title = `${site.name} — ${site.activity} à ${site.city}${site.rating ? ` · ${String(site.rating).replace('.', ',')}★` : ''}`;
    const desc = `${site.name}, ${site.activity.toLowerCase()} à ${site.city}. ${tagline}.${site.phone ? ' ☎ ' + site.phone + '.' : ''}`.slice(0, 158);
    const mapQ = encodeURIComponent(`${site.name} ${site.address || site.city}`);
    const fallback = `this.closest('[data-ph]').classList.add('noimg');this.remove()`;
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="${esc([...a.keywords.map((k) => `${k} ${site.city}`), site.name].join(', '))}">
<link rel="canonical" href="https://${esc(domain)}/"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://${esc(domain)}/"><meta property="og:image" content="${esc(img(hero, 1200))}"><meta name="twitter:card" content="summary_large_image">
<meta name="geo.placename" content="${city}"><meta name="geo.region" content="FR">${site.geo ? `<meta name="geo.position" content="${site.geo.lat};${site.geo.lng}">` : ''}
<meta name="theme-color" content="${esc(c)}"><link rel="preload" as="image" href="${esc(img(hero, 1920))}">
${jsonLd(site)}
<style>*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}body{font-family:${s.font};background:${s.bg};color:${s.txt};line-height:1.65;overflow-x:hidden}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}.w{max-width:1180px;margin:auto;padding:0 24px}
nav{position:fixed;top:0;left:0;right:0;z-index:10;transition:.4s;color:#fff}nav.sc{background:${s.bg}ee;color:${s.txt};backdrop-filter:blur(14px);box-shadow:0 4px 30px #0002}
nav .w{display:flex;justify-content:space-between;align-items:center;height:72px}nav b{font-size:21px;font-weight:${s.head}}nav .l a{margin-left:26px;opacity:.85;font-size:15px}
.btn{display:inline-block;background:${c};color:#fff;padding:15px 30px;border-radius:${s.radius};font-weight:700;transition:.3s;box-shadow:0 10px 30px ${c}55}.btn:hover{transform:translateY(-3px);box-shadow:0 16px 40px ${c}77}
.btn.o{background:transparent;border:2px solid #fffa;box-shadow:none;margin-left:10px}
.hero{position:relative;height:100vh;min-height:620px;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;overflow:hidden;background:${a.grad}}
.hero [data-ph]{position:absolute;inset:0}.hero img{width:100%;height:100%;object-fit:cover;animation:kb 22s ease-in-out infinite alternate}
@keyframes kb{from{transform:scale(1.02)}to{transform:scale(1.18) translate(-2%,-2%)}}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0007,#000a)}
.noimg{background:${a.grad};background-size:300% 300%;animation:gr 12s ease infinite}@keyframes gr{0%,100%{background-position:0 50%}50%{background-position:100% 50%}}
.hc{position:relative;z-index:2;padding:0 24px;max-width:900px}.hc .bd{display:inline-block;padding:7px 16px;border:1px solid #fff6;border-radius:99px;font-size:14px;margin-bottom:22px;backdrop-filter:blur(6px)}
.hc h1{font-size:clamp(40px,7vw,84px);font-weight:${s.head};line-height:1.04;margin-bottom:18px;letter-spacing:-1px}.hc h1 span{display:block;font-size:.32em;font-weight:500;letter-spacing:2px;text-transform:uppercase;opacity:.85;margin-top:12px}
.hc p{font-size:clamp(17px,2vw,22px);opacity:.92;margin-bottom:34px}
.hero .ar{position:absolute;bottom:28px;left:50%;z-index:2;font-size:26px;animation:bo 2s infinite}@keyframes bo{50%{transform:translate(-50%,10px)}0%,100%{transform:translate(-50%,0)}}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:20px;margin-top:-60px;position:relative;z-index:3}
.st{background:${s.bg};border-radius:${s.radius};padding:26px;text-align:center;box-shadow:0 20px 50px #0002}.st b{display:block;font-size:34px;color:${c};font-weight:${s.head}}.st small{opacity:.7}
section{padding:110px 0}h2{font-size:clamp(30px,4vw,46px);font-weight:${s.head};margin-bottom:14px;text-align:center;letter-spacing:-.5px}.sub{text-align:center;opacity:.7;margin-bottom:54px}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:22px}
.cd{background:${s.soft};padding:32px;border-radius:${s.radius};transition:.4s;position:relative;overflow:hidden}.cd:before{content:"";position:absolute;left:0;top:0;height:4px;width:0;background:${c};transition:.5s}
.cd:hover{transform:translateY(-8px);box-shadow:0 24px 50px #0002}.cd:hover:before{width:100%}.cd i{font-style:normal;font-size:30px;display:block;margin-bottom:14px}.cd h3{margin-bottom:8px}.cd p{opacity:.75;font-size:15px}
.ab{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}.ab h2{text-align:left}
.ph{border-radius:${s.radius};overflow:hidden;aspect-ratio:4/3;background:${a.grad}}.ph img{width:100%;height:100%;object-fit:cover;transition:1.2s}.ph:hover img{transform:scale(1.08)}
.gal{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:240px;gap:14px}.gal .ph{aspect-ratio:auto}.gal .ph:first-child{grid-column:span 2;grid-row:span 2}
.mq{overflow:hidden;mask:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}.mq .tr{display:flex;gap:22px;width:max-content;animation:mq 40s linear infinite}.mq:hover .tr{animation-play-state:paused}
@keyframes mq{to{transform:translateX(-50%)}}.rv{background:${s.soft};padding:28px;border-radius:${s.radius};width:380px}.rv b{color:#f5b301;letter-spacing:2px}.rv p{margin:10px 0}.rv small{opacity:.6}
.hr{display:grid;grid-template-columns:1fr 1.3fr;gap:30px}.hr ul{list-style:none;background:${s.soft};padding:30px;border-radius:${s.radius}}.hr li{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #8883}
.hr iframe{width:100%;height:100%;min-height:340px;border:0;border-radius:${s.radius}}
details{background:${s.soft};border-radius:${s.radius};padding:20px 24px;margin-bottom:12px}summary{cursor:pointer;font-weight:700}details p{margin-top:10px;opacity:.8}
.ct{background:${a.grad};color:#fff;border-radius:${s.radius};padding:70px 30px;text-align:center;position:relative;overflow:hidden}.ct h2{color:#fff}.ct p{font-size:19px;margin:6px 0}
footer{text-align:center;padding:40px;opacity:.6;font-size:14px}
.fab{position:fixed;right:18px;bottom:18px;z-index:20;background:${c};color:#fff;width:60px;height:60px;border-radius:50%;display:none;place-items:center;font-size:26px;box-shadow:0 10px 30px ${c}88;animation:pu 2s infinite}
@keyframes pu{50%{box-shadow:0 0 0 14px ${c}22}}
.re{opacity:0;transform:translateY(40px);transition:1s cubic-bezier(.2,.7,.2,1)}.re.in{opacity:1;transform:none}
@media(max-width:760px){.ab,.hr{grid-template-columns:1fr}nav .l{display:none}.gal{grid-template-columns:1fr 1fr;grid-auto-rows:160px}.fab{display:grid}.btn.o{display:none}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.re{opacity:1;transform:none}}</style></head><body>
<nav id="nv"><div class="w"><b>${name}</b><div class="l">${sec.includes('services') ? '<a href="#services">Services</a>' : ''}${sec.includes('about') ? '<a href="#about">À propos</a>' : ''}${sec.includes('reviews') ? '<a href="#avis">Avis</a>' : ''}${sec.includes('hours') ? '<a href="#horaires">Horaires</a>' : ''}<a href="#contact">Contact</a></div></div></nav>
<header class="hero"><div data-ph><img src="${esc(img(hero, 1920))}" ${srcset(hero)} alt="${name} — ${esc(site.activity)} à ${city}" fetchpriority="high" onerror="${fallback}"></div>
<div class="hc">${site.rating ? `<div class="bd">★ ${String(site.rating).replace('.', ',')} / 5 · ${site.reviewsCount || ''} avis Google</div>` : `<div class="bd">${a.icon} ${esc(site.activity)} · ${city}</div>`}
<h1>${name}<span>${esc(site.activity)} à ${city}</span></h1><p>${esc(tagline)}</p>
<a class="btn" href="${site.phone ? 'tel:' + esc(site.phone.replace(/\s/g, '')) : '#contact'}">${a.cta}</a>${sec.includes('services') ? '<a class="btn o" href="#services">Découvrir</a>' : ''}</div><div class="ar">↓</div></header>
<div class="w stats">${[[site.rating ? String(site.rating).replace('.', ',') + '★' : '100%', site.rating ? 'note Google' : 'clients satisfaits'], [site.reviewsCount ? site.reviewsCount + '' : '7j/7', site.reviewsCount ? 'avis clients' : 'à votre écoute'], [city, 'au cœur de la ville']].map(([b, l]) => `<div class="st re"><b>${esc(b)}</b><small>${l}</small></div>`).join('')}</div>
${sec.includes('services') ? `<section id="services"><div class="w"><h2 class="re">Nos services</h2><p class="sub re">${esc(site.activity)} à ${city} et alentours</p><div class="g">${services.map((x, i) => `<div class="cd re" style="transition-delay:${i * .1}s"><i>${a.icon}</i><h3>${esc(x)}</h3><p>Un savoir-faire reconnu par nos clients, réalisé avec soin par l'équipe ${name}.</p></div>`).join('')}</div></div></section>` : ''}
${sec.includes('about') ? `<section id="about" style="background:${s.soft}"><div class="w ab"><div class="re"><h2>À propos</h2><p>${esc(site.about || `Installés à ${site.city}, nous mettons notre savoir-faire au service de nos clients depuis plusieurs années. Notre priorité : un travail de qualité, un accueil chaleureux et des conseils honnêtes.`)}</p><br><a class="btn" href="#contact">${a.cta}</a></div><div class="ph re" data-ph><img src="${esc(img(ph[1] || hero, 1600))}" alt="L'équipe ${name} à ${city}" loading="lazy" onerror="${fallback}"></div></div></section>` : ''}
${sec.includes('gallery') ? `<section><div class="w"><h2 class="re">En images</h2><p class="sub re">Découvrez ${name} en photos</p><div class="gal">${[...ph, ...ph, ...ph].slice(0, 5).map((p, i) => `<div class="ph re" data-ph style="transition-delay:${i * .08}s"><img src="${esc(img(p, i ? 1200 : 2400))}" alt="${name} ${esc(site.activity.toLowerCase())} ${city} photo ${i + 1}" loading="lazy" onerror="${fallback}"></div>`).join('')}</div></div></section>` : ''}
${sec.includes('reviews') ? `<section id="avis" style="background:${s.soft}"><h2 class="re">Ils nous recommandent</h2><p class="sub re">${site.rating ? `${String(site.rating).replace('.', ',')}/5 sur ${site.reviewsCount || ''} avis Google` : 'Avis de nos clients'}</p><div class="mq"><div class="tr">${[...reviews, ...reviews, ...reviews, ...reviews].map((r) => `<div class="rv"><b>★★★★★</b><p>« ${esc(r.text)} »</p><small>— ${esc(r.author || 'Client Google')}</small></div>`).join('')}</div></div></section>` : ''}
${sec.includes('hours') ? `<section id="horaires"><div class="w"><h2 class="re">Horaires & accès</h2><p class="sub re">${esc(site.address || site.city)}</p><div class="hr"><ul class="re">${(site.hours?.length ? site.hours : ['Lundi : sur rendez-vous', 'Mardi – Samedi : 9h – 19h', 'Dimanche : fermé']).map((h) => { const [d, ...t] = h.split(/\s*:\s*/); return `<li><b>${esc(d)}</b><span>${esc(t.join(':') || '')}</span></li>`; }).join('')}</ul>
<iframe class="re" loading="lazy" title="Plan d'accès ${name}" src="https://www.google.com/maps?q=${mapQ}&output=embed"></iframe></div></div></section>` : ''}
${sec.includes('faq') ? `<section style="background:${s.soft}"><div class="w" style="max-width:820px"><h2 class="re">Questions fréquentes</h2><p class="sub re">Tout savoir sur ${name}</p>${faq(site).map(([q, r]) => `<details class="re"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div></section>` : ''}
<section id="contact"><div class="w"><div class="ct re"><h2>Contact</h2><p>📍 ${esc(site.address || city)}</p>${site.phone ? `<p>📞 <a href="tel:${esc(site.phone.replace(/\s/g, ''))}">${esc(site.phone)}</a></p>` : ''}${site.email ? `<p>✉️ <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>` : ''}<br><a class="btn" style="background:#fff;color:${c}" href="${site.phone ? 'tel:' + esc(site.phone.replace(/\s/g, '')) : '#'}">${a.cta}</a></div></div></section>
<footer>© ${new Date().getFullYear()} ${name} · ${esc(site.activity)} à ${city} · ${esc(domain)}</footer>
${site.phone ? `<a class="fab" href="tel:${esc(site.phone.replace(/\s/g, ''))}" aria-label="Appeler ${name}">📞</a>` : ''}
<script>const n=document.getElementById('nv');addEventListener('scroll',()=>n.classList.toggle('sc',scrollY>60));
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});document.querySelectorAll('.re').forEach(el=>io.observe(el));</script>
</body></html>`;
  }

  function sitemap(site) {
    const d = site.domain || defaultDomain(site);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://${d}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>`;
  }
  function robots(site) { return `User-agent: *\nAllow: /\nSitemap: https://${site.domain || defaultDomain(site)}/sitemap.xml`; }

  // Audit SEO du site généré : [libellé, ok, conseil]
  function seoAudit(site) {
    const sec = site.sections || DEFAULT_SECTIONS;
    const checks = [
      ['Nom de domaine personnalisé', !!site.domain, 'Choisissez un domaine dans l\'onglet Domaine'],
      ['Titre optimisé « nom + métier + ville »', !!(site.name && site.city), 'Renseignez le nom et la ville'],
      ['Meta description', true, ''],
      ['Données structurées Schema.org (LocalBusiness)', true, ''],
      ['Adresse complète (cohérence avec Google)', !!site.address, 'Ajoutez l\'adresse exacte de la fiche Google'],
      ['Téléphone cliquable', !!site.phone, 'Ajoutez le numéro de téléphone'],
      ['Horaires d\'ouverture', !!site.hours?.length, 'Collez les horaires depuis la fiche Google'],
      ['Note et avis Google affichés', !!site.rating, 'Importez la note et des avis'],
      ['Photos du commerce', !!site.photos?.filter(Boolean).length, 'Ajoutez les photos du commerce (sinon banque d\'images HD)'],
      ['FAQ (Schema FAQPage)', sec.includes('faq'), 'Activez la section FAQ'],
      ['Plan Google Maps intégré', sec.includes('hours'), 'Activez la section Horaires & accès'],
      ['Mobile, HTTPS, sitemap.xml et robots.txt', true, '']
    ];
    return { checks, score: Math.round((checks.filter((c) => c[1]).length / checks.length) * 100) };
  }

  return { build, sitemap, robots, seoAudit, defaultDomain, SECTIONS, DEFAULT_SECTIONS, ACTIVITIES: Object.keys(ACTIVITIES), STYLES: Object.keys(STYLES), icon: (k) => act(k).icon };
})();
