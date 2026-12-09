// Vitrio — prospecter, créer et vendre des sites vitrines (SPA vanilla JS)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
const fdate = (s) => (s ? new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const today = () => day(0);
const daysTo = (d) => Math.round((new Date(d) - new Date(today())) / 864e5);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const offerById = (id) => DB.offers.find((o) => o.id === id);
const priceLabel = (o) => (o.mode === 'abonnement' ? `${eur(o.price)}/${o.period}` : `${eur(o.price)} une fois`);
const monthly = (k) => (k.mode === 'abonnement' && k.active ? (k.period === 'an' ? k.price / 12 : k.price) : 0);
const siteOf = (type, id) => DB.sites.find((s) => s.ownerType === type && s.ownerId === id);
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x.toISOString().slice(0, 10); };
const domainOf = (s) => s.domain || Generator.defaultDomain(s);

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2800); }
function openModal(html, wide) { $('#mbox').style.maxWidth = wide ? '1100px' : ''; $('#mbox').innerHTML = html; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
function closeDrawer() { $('#drawer').classList.remove('on'); }
function download(name, content, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click(); }
function csv(name, rows) { download(name, '﻿' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n'), 'text/csv'); }

const tag = (label, cls = '') => `<span class="tag ${cls}">${esc(label)}</span>`;
const webTag = (w) => tag(WEB_STATES[w]?.label || w, WEB_STATES[w]?.cls);
const modeTag = (m) => (m === 'abonnement' ? tag('Abonnement', 'acc') : tag('Paiement unique', 'cy'));
const scoreBadge = (s) => { const c = s >= 70 ? 'var(--ok)' : s >= 50 ? 'var(--warn)' : 'var(--bad)'; return `<span class="score" style="background:${c}22;color:${c}">${s}</span>`; };
const sw = (on, attr, title) => `<label class="sw" title="${title}"><input type="checkbox" ${attr} ${on ? 'checked' : ''}><i></i></label>`;
const prospectSite = (p) => ({ name: p.org, activity: p.activity, city: p.city, phone: p.phone, email: p.email, address: p.address, rating: p.rating, reviewsCount: p.reviewsCount, style: p.style || 'Moderne', color: p.color || '#7c5cff', sections: [...Generator.DEFAULT_SECTIONS] });

/* ============ NOMS DE DOMAINE (simulation) ============ */
// En production : API d'un registrar (OVH, Gandi, Vercel Domains…) pour la disponibilité, l'achat et les DNS.
const TLD_PRICE = { fr: 8, com: 12, eu: 9, site: 4 };
function domainAvailable(d) { let h = 0; for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 4 !== 0; }
function domainSuggestions(site) {
  const base = slugify(site.name).replace(/^(le|la|les|l)-/, ''), city = slugify(site.city || '');
  const names = [...new Set([base.replace(/-/g, ''), base, city ? `${base}-${city}` : '', city ? `${base.replace(/-/g, '')}${city}` : ''].filter(Boolean))];
  return names.flatMap((n) => ['fr', 'com'].map((t) => `${n}.${t}`)).concat(`${base}.eu`).slice(0, 7);
}

/* ============ NOTIFICATIONS ============ */
function notifications() {
  const out = [];
  DB.clients.filter((k) => k.notif).forEach((k) => {
    if (!k.active && k.steps?.length === ALL_STEPS.length) out.push({ lvl: 'bad', t: `${k.org} : client désactivé, site suspendu`, id: k.id });
    else if (k.steps?.length !== ALL_STEPS.length) out.push({ lvl: 'warn', t: `${k.org} : mise en ligne à terminer (${k.steps?.length || 0}/${ALL_STEPS.length})`, id: k.id });
    else if (k.mode === 'abonnement' && k.nextDue) {
      const n = daysTo(k.nextDue);
      if (n < 0) out.push({ lvl: 'bad', t: `${k.org} : paiement en retard de ${-n} j (${eur(k.price)})`, id: k.id });
      else if (n <= 7) out.push({ lvl: 'warn', t: `${k.org} : échéance dans ${n} j (${eur(k.price)})`, id: k.id });
    }
  });
  return out;
}
function refreshBell() { const n = notifications().length; $('#bellCount').textContent = n; $('#bellCount').style.display = n ? '' : 'none'; }
function showNotifs() {
  const list = notifications();
  openModal(`<div class="mhead"><h2>🔔 Notifications</h2><button class="btn ghost sm" data-close>✕</button></div>
    ${list.length ? list.map((n) => `<div class="notif ${n.lvl}" data-goclient="${n.id}">${esc(n.t)}</div>`).join('') : '<p class="empty">Aucune notification.</p>'}
    <p style="color:var(--mut);font-size:12px;margin-top:12px">Seuls les clients dont les notifications sont activées apparaissent ici.</p>`);
  bindGoClient();
}
function bindGoClient() { $$('[data-goclient]').forEach((el) => (el.onclick = () => { closeModal(); location.hash = '#clients'; setTimeout(() => clientDrawer(el.dataset.goclient), 60); })); }

/* ============ VUES ============ */
const Views = {};

Views.dashboard = () => {
  const mrr = DB.clients.reduce((a, k) => a + monthly(k), 0);
  const oneShot = DB.clients.filter((k) => k.mode === 'unique').reduce((a, k) => a + k.price, 0);
  const act = DB.clients.filter((k) => k.active).length;
  const notifs = notifications();
  const hot = [...DB.prospects].filter((p) => p.stage !== 'lost').sort((a, b) => b.score - a.score).slice(0, 5);
  const flow = [['🎯', 'Prospects', DB.prospects.length, '#prospects'], ['✨', 'Maquettes', DB.sites.filter((s) => s.ownerType === 'prospect').length, '#sites'], ['💰', 'Clients', DB.clients.length, '#clients'], ['🌐', 'Sites en ligne', DB.sites.filter((s) => s.status === 'En ligne').length, '#sites']];
  return `
  <div class="top"><div><h1>Bonjour 👋</h1><p>Prospecter → créer → vendre, au même endroit</p></div>
    <div style="display:flex;gap:10px"><a href="#create" class="btn ghost">📋 Créer depuis une fiche Google</a><a href="#prospects/agent" class="btn">🤖 Lancer l'agent IA</a></div></div>
  <div class="flow">${flow.map(([i, l, n, h]) => `<a href="${h}" class="fl"><span>${i}</span><b>${n}</b><small>${l}</small></a>`).join('<i>→</i>')}</div>
  <div class="kpis">
    <div class="kpi"><small>Revenu mensuel récurrent</small><b>${eur(mrr)}</b><em>${eur(mrr * 12)} / an</em></div>
    <div class="kpi"><small>Ventes en paiement unique</small><b>${eur(oneShot)}</b><em>${DB.clients.filter((k) => k.mode === 'unique').length} sites vendus</em></div>
    <div class="kpi"><small>Clients</small><b>${DB.clients.length}</b><em>${act} actifs · <span style="color:var(--bad)">${DB.clients.length - act} inactifs</span></em></div>
    <div class="kpi"><small>Prospects à contacter</small><b>${DB.prospects.filter((p) => p.stage === 'todo').length}</b><em>sur ${DB.prospects.length}</em></div>
  </div>
  <div class="row2">
    <div class="card"><h3>🔥 Meilleurs prospects</h3>
      ${hot.length ? `<table>${hot.map((p) => `<tr class="click" data-prospect="${p.id}"><td><b>${esc(p.org)}</b><br><small style="color:var(--mut)">${esc(p.activity)} · ${esc(p.city)}</small></td><td>${webTag(p.web)}</td><td>${scoreBadge(p.score)}</td></tr>`).join('')}</table>`
        : `<p class="empty">Aucun prospect. <a href="#prospects/agent" style="color:var(--acc2)">Lancez l'agent IA sur votre zone →</a></p>`}</div>
    <div class="card"><h3>🔔 Notifications (${notifs.length})</h3>
      ${notifs.length ? notifs.map((n) => `<div class="notif ${n.lvl}" data-goclient="${n.id}">${esc(n.t)}</div>`).join('') : '<p style="color:var(--mut)">Tout est à jour.</p>'}</div>
  </div>`;
};

/* ----- Prospects (liste / pipeline + option Agent IA) ----- */
let pf = { q: '', stage: '', web: '', act: '' }, pTab = 'list', agentOpen = false, agentLogHtml = '';
Views.prospects = (param) => {
  if (param === 'agent') agentOpen = true;
  if (param === 'pipeline') pTab = 'pipeline';
  return `
  <div class="top"><div><h1>Prospects</h1><p>${DB.prospects.length} commerces à convertir · ${DB.prospects.filter((p) => p.stage === 'todo').length} à contacter</p></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a href="#create" class="btn ghost">📋 Importer une fiche Google</a><button class="btn ghost" id="pNew">+ Manuel</button>
    <button class="btn ${agentOpen ? 'ok' : ''}" id="agentToggle">🤖 Agent IA ${agentOpen ? '▲' : '▼'}</button></div></div>
  ${agentOpen ? agentPanel() : ''}
  <div class="tabs"><button class="${pTab === 'list' ? 'on' : ''}" data-ptab="list">☰ Liste</button><button class="${pTab === 'pipeline' ? 'on' : ''}" data-ptab="pipeline">🧭 Pipeline</button>
    <span style="flex:1"></span><button class="btn ghost sm" id="pCsv">⬇ Export CSV</button></div>
  ${pTab === 'list' ? prospectList() : prospectPipeline()}`;
};

function agentPanel() {
  return `<div class="card agentp"><div class="row2" style="margin:0">
    <form id="agentForm"><h3>🤖 Agent IA de prospection</h3><p style="color:var(--mut);font-size:14px;margin:-6px 0 14px">Choisissez une zone : l'agent recense les commerces, récupère leurs coordonnées, audite leur site (absent, non référencé, design dépassé) et les ajoute ci-dessous avec une maquette et un message prêts à envoyer.</p>
      <div class="fgrid">
        <label>Ville<select name="city">${Agent.CITIES.map((c) => `<option>${c}</option>`).join('')}</select></label>
        <label>Rayon<select name="radius"><option value="5">Ville seule</option><option value="10" selected>+ 10 km</option><option value="20">+ 20 km</option></select></label>
        <label>Commerces à analyser<select name="count"><option>20</option><option selected>50</option><option>100</option></select></label>
        <label>Signature des messages<input name="sender" value="L'équipe Vitrio"></label>
      </div>
      <label>Types de commerces <a href="#" id="allAct" style="color:var(--acc2);margin-left:8px">tout cocher / décocher</a></label>
      <div class="chips">${Agent.ALL.map((a) => `<label class="chip"><input type="checkbox" name="act" value="${a}" checked> ${Generator.icon(a)} ${a}</label>`).join('')}</div>
      <label style="display:flex;gap:8px;align-items:center;color:var(--txt);margin-top:10px"><input type="checkbox" name="includeOk" style="width:auto"> Inclure aussi les commerces qui ont déjà un bon site</label>
      <button class="btn" id="runAgent" type="submit">▶ Lancer l'agent</button></form>
    <div><h3>Journal</h3><div class="log" id="agentLog">${agentLogHtml || '<p>En attente d\'une mission…</p>'}</div>
      ${DB.runs.length ? `<p style="color:var(--mut);font-size:13px;margin-top:10px">Dernières missions : ${DB.runs.slice(0, 3).map((r) => `${esc(r.zone)} (${r.added})`).join(' · ')}</p>` : ''}
      <p style="color:var(--mut);font-size:12px;margin-top:8px">Démo : commerces fictifs. En production : Google Places API + audit réel de chaque site.</p></div>
  </div></div>`;
}

function prospectList() {
  const list = DB.prospects.filter((p) => (!pf.stage || p.stage === pf.stage) && (!pf.web || p.web === pf.web) && (!pf.act || p.activity === pf.act)
    && `${p.org} ${p.name} ${p.city} ${p.email}`.toLowerCase().includes(pf.q.toLowerCase()));
  const sel = (id, all, arr, v) => `<select id="${id}"><option value="">${all}</option>${arr.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `
  <div class="tools">
    <input id="pq" placeholder="Rechercher…" value="${esc(pf.q)}">
    ${sel('pst', 'Toutes les étapes', STAGES.map((s) => [s.id, s.label]), pf.stage)}
    ${sel('pweb', 'Tous les sites', Object.entries(WEB_STATES).map(([k, v]) => [k, v.label]), pf.web)}
    ${sel('pact', 'Toutes activités', Agent.ALL.map((a) => [a, a]), pf.act)}
  </div>
  <div class="card" style="padding:6px 10px;overflow:auto"><table><tr><th>Commerce</th><th>Contact</th><th>Site actuel</th><th>Score</th><th>Étape</th><th></th></tr>
  ${list.length ? list.map((p) => `<tr class="click" data-prospect="${p.id}">
    <td>${Generator.icon(p.activity)} <b>${esc(p.org)}</b><br><small style="color:var(--mut)">${esc(p.activity)} · ${esc(p.city)}${p.rating ? ` · ${p.rating}★` : ''}</small></td>
    <td>${esc(p.name)}<br><small style="color:var(--mut)">${esc(p.phone)}${p.email ? ' · ' + esc(p.email) : ''}</small></td>
    <td>${webTag(p.web)}</td><td>${scoreBadge(p.score)}</td>
    <td><select data-stage="${p.id}" style="max-width:170px">${STAGES.map((s) => `<option value="${s.id}" ${s.id === p.stage ? 'selected' : ''}>${s.label}</option>`).join('')}</select></td>
    <td style="white-space:nowrap"><button class="btn ghost sm" data-pedit="${p.id}" title="Créer / modifier le site">✨ Site</button> <button class="btn ok sm" data-convert="${p.id}">💰 Vendre</button></td></tr>`).join('')
    : `<tr><td colspan="6" class="empty">Aucun prospect. Ouvrez l'<a href="#prospects/agent" style="color:var(--acc2)">Agent IA</a> ou <a href="#create" style="color:var(--acc2)">importez une fiche Google</a>.</td></tr>`}
  </table></div>`;
}

function prospectPipeline() {
  return `<div class="kanban">${STAGES.map((s) => `<div class="col" data-col="${s.id}"><h4><span>${s.label}</span><span>${DB.prospects.filter((p) => p.stage === s.id).length}</span></h4>
    ${DB.prospects.filter((p) => p.stage === s.id).map((p) => `<div class="deal" draggable="true" data-deal="${p.id}"><div>${esc(p.org)}</div><small>${esc(p.activity)} · ${esc(p.city)}</small><div style="margin-top:6px">${webTag(p.web)} ${scoreBadge(p.score)}</div></div>`).join('')}
  </div>`).join('')}
  <div class="col won" data-col="client"><h4><span>💰 Vendu</span><span>${DB.clients.length}</span></h4><p style="color:var(--mut);font-size:13px">Déposez un prospect ici pour le vendre (abonnement ou paiement unique) et lancer la mise en ligne.</p></div></div>`;
}

/* ----- Créer un site (import Google + éditeur + SEO + domaine) ----- */
let draft = null, importState = { url: '', text: '', found: [] };
const newDraft = () => ({ name: '', activity: 'Restaurant', city: '', phone: '', email: '', address: '', tagline: '', about: '', hours: [], rating: '', reviewsCount: '', reviews: [], photos: [], services: [], style: 'Moderne', color: '#7c5cff', sections: [...Generator.DEFAULT_SECTIONS], domain: '', ownerType: '', ownerId: '' });
Views.create = (id) => {
  const existing = id && DB.sites.find((s) => s.id === id);
  if (existing) { if (!draft || draft.id !== existing.id) draft = { ...newDraft(), ...JSON.parse(JSON.stringify(existing)) }; }
  else if (!draft || draft.id) { draft = newDraft(); importState = { url: '', text: '', found: [] }; }
  const opt = (arr, sel) => arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${x}</option>`).join('');
  const owner = draft.ownerType ? `${draft.ownerType}:${draft.ownerId}` : '';
  const ownerLabel = draft.ownerType === 'client' ? '💼 Client' : draft.ownerType === 'prospect' ? '🎯 Prospect' : 'Nouveau';
  return `
  <div class="top"><div><h1>${existing ? `✏️ ${esc(existing.name)}` : '✨ Créer un site vitrine'}</h1><p>${existing ? `${ownerLabel} · ${tag(existing.status)}` : 'Collez la fiche Google du commerce : le site se génère automatiquement.'}</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn ghost" id="bFull">↗ Plein écran</button><button class="btn ghost" id="bDl">⬇ Exporter</button>
      <button class="btn ghost" id="bSave">💾 ${draft.ownerType ? 'Enregistrer' : 'Enregistrer comme prospect'}</button>
      ${draft.ownerType === 'client' ? '' : '<button class="btn ok" id="bSell">💰 Vendre ce site</button>'}</div></div>
  <div class="builder">
    <div>
    <div class="card imp ${draft.name ? 'done' : ''}"><h3>📋 Importer depuis Google</h3>
      <label>Lien Google Maps (ou lien du site actuel)<input id="impUrl" placeholder="https://www.google.com/maps/place/…" value="${esc(importState.url)}"></label>
      <label>Texte de la fiche Google (copier-coller)<textarea id="impText" rows="5" placeholder="Sur Google, sélectionnez toute la fiche du commerce (nom, note, adresse, horaires, avis…), copiez puis collez ici.">${esc(importState.text)}</textarea></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="impGo">⚡ Générer le site</button><button class="btn ghost sm" id="impEx">Voir un exemple</button></div>
      ${importState.found.length ? `<div class="found">${importState.found.map((f) => `<span class="tag ok">✓ ${esc(f)}</span>`).join(' ')}</div>` : ''}
    </div>
    <form class="card" id="bForm" style="margin:0">
      <div class="acc"><h3>🏪 Commerce</h3>
      <label>Nom<input name="name" value="${esc(draft.name)}" required></label>
      <div class="fgrid"><label>Activité<select name="activity">${opt(Generator.ACTIVITIES, draft.activity)}</select></label><label>Ville<input name="city" value="${esc(draft.city)}"></label>
      <label>Téléphone<input name="phone" value="${esc(draft.phone)}"></label><label>E-mail<input name="email" value="${esc(draft.email)}"></label></div>
      <label>Adresse complète<input name="address" value="${esc(draft.address)}"></label>
      <div class="fgrid"><label>Note Google<input name="rating" type="number" step="0.1" min="0" max="5" value="${esc(draft.rating)}"></label><label>Nombre d'avis<input name="reviewsCount" type="number" value="${esc(draft.reviewsCount)}"></label></div>
      <label>Horaires (une ligne par jour)<textarea name="hours" rows="3" placeholder="Lundi : 9:00–19:00">${esc((draft.hours || []).join('\n'))}</textarea></label></div>
      <div class="acc"><h3>✍️ Contenu</h3>
      <label>Slogan (vide = proposé automatiquement)<input name="tagline" value="${esc(draft.tagline)}"></label>
      <label>Présentation<textarea name="about" rows="3" placeholder="Générée automatiquement si vide">${esc(draft.about)}</textarea></label>
      <label>Services / spécialités (une par ligne, vide = automatique)<textarea name="services" rows="2">${esc((draft.services || []).join('\n'))}</textarea></label>
      <label>Avis clients (un par ligne)<textarea name="reviews" rows="2">${esc((draft.reviews || []).map((r) => r.text).join('\n'))}</textarea></label>
      <label>Photos HD (URL, une par ligne · vide = banque d'images 4K du métier)<textarea name="photos" rows="2" placeholder="https://…">${esc((draft.photos || []).join('\n'))}</textarea></label></div>
      <div class="acc"><h3>🎨 Design</h3>
      <div class="fgrid"><label>Style<select name="style">${opt(Generator.STYLES, draft.style)}</select></label><label>Couleur principale<input type="color" name="color" value="${esc(draft.color)}" style="height:40px;padding:4px"></label></div>
      <div style="display:flex;flex-wrap:wrap;gap:10px 14px;margin-bottom:6px">${Generator.SECTIONS.map(([k, l]) => `<label style="display:flex;gap:6px;align-items:center;margin:0;color:var(--txt)"><input type="checkbox" name="sec" value="${k}" ${draft.sections.includes(k) ? 'checked' : ''} style="width:auto"> ${l}</label>`).join('')}</div></div>
      <div class="acc"><h3>🌐 Nom de domaine</h3>
      <label>Domaine du site<input name="domain" value="${esc(draft.domain)}" placeholder="${esc(Generator.defaultDomain(draft))}"></label>
      <div id="domList" class="doms"></div></div>
      <div class="acc"><h3>🔎 Référencement (SEO)</h3><div id="seoBox"></div></div>
      ${existing ? '' : `<label>Rattacher à<select name="owner"><option value="">— Nouveau prospect —</option>
        <optgroup label="Prospects">${DB.prospects.map((p) => `<option value="prospect:${p.id}" ${owner === 'prospect:' + p.id ? 'selected' : ''}>${esc(p.org)}</option>`).join('')}</optgroup>
        <optgroup label="Clients">${DB.clients.map((k) => `<option value="client:${k.id}" ${owner === 'client:' + k.id ? 'selected' : ''}>${esc(k.org)}</option>`).join('')}</optgroup></select></label>`}
    </form></div>
    <div class="preview card" style="margin:0">
      <div class="pbar"><span>●</span><span>●</span><span>●</span><em id="pUrl"></em>
        <div style="margin-left:auto;display:flex;gap:6px"><button class="btn sm" data-dev="100%">🖥</button><button class="btn sm ghost" data-dev="390px">📱</button></div></div>
      <div class="pwrap"><iframe id="pFrame" title="Aperçu"></iframe></div>
    </div>
  </div>`;
};

Views.sites = () => `
  <div class="top"><div><h1>Sites</h1><p>${DB.sites.length} sites · ${DB.sites.filter((s) => s.status === 'En ligne').length} en ligne · ${DB.sites.filter((s) => s.ownerType === 'prospect').length} maquettes prospects</p></div><a href="#create" class="btn">+ Créer un site</a></div>
  ${DB.sites.length ? `<div class="ev">${DB.sites.map((s) => `<div class="evc">
    <div class="thumb"><iframe srcdoc="${esc(Generator.build(s))}" loading="lazy" tabindex="-1"></iframe></div>
    <div class="bd2"><div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(s.name)}</b>${tag(s.status, { 'En ligne': 'ok', 'Suspendu': 'bad', 'Maquette': 'warn', 'Mise en ligne…': 'warn' }[s.status])}</div>
      <small>${Generator.icon(s.activity)} ${esc(s.activity)} · ${esc(s.city)} · ${s.status === 'En ligne' ? `🌐 ${esc(domainOf(s))}` : s.ownerType === 'prospect' ? '🎯 maquette prospect' : 'hors ligne'}</small>
      <div style="display:flex;gap:8px;margin-top:12px"><a class="btn sm" href="#create/${s.id}">Modifier</a><button class="btn ghost sm" data-dl="${s.id}">⬇ HTML</button><button class="btn ghost sm" data-del="${s.id}" style="color:var(--bad)">🗑</button></div>
    </div></div>`).join('')}</div>` : '<div class="card empty">Aucun site.</div>'}`;

let cf = { status: '', mode: '', q: '' };
Views.clients = () => {
  const list = DB.clients.filter((k) => (!cf.status || (cf.status === 'on' ? k.active : !k.active)) && (!cf.mode || k.mode === cf.mode)
    && `${k.org} ${k.name} ${k.city} ${k.domain}`.toLowerCase().includes(cf.q.toLowerCase()));
  const mrr = DB.clients.reduce((a, k) => a + monthly(k), 0);
  const btn = (key, v, l) => `<button class="btn sm ${cf[key] === v ? '' : 'ghost'}" data-cf="${key}:${v}">${l}</button>`;
  return `
  <div class="top"><div><h1>Clients</h1><p>${DB.clients.length} clients · revenu récurrent ${eur(mrr)}/mois</p></div>
    <div style="display:flex;gap:10px"><button class="btn ghost" id="cCsv">⬇ Export CSV</button></div></div>
  <div class="kpis">
    <div class="kpi"><small>Actifs (en ligne, référencés)</small><b style="color:var(--ok)">${DB.clients.filter((k) => k.active).length}</b></div>
    <div class="kpi"><small>Inactifs</small><b style="color:var(--bad)">${DB.clients.filter((k) => !k.active).length}</b></div>
    <div class="kpi"><small>Abonnements</small><b>${DB.clients.filter((k) => k.mode === 'abonnement').length}</b><em>${eur(mrr)}/mois</em></div>
    <div class="kpi"><small>Paiements uniques</small><b>${DB.clients.filter((k) => k.mode === 'unique').length}</b><em>${eur(DB.clients.filter((k) => k.mode === 'unique').reduce((a, k) => a + k.price, 0))} encaissés</em></div>
  </div>
  <div class="tools"><input id="cq" placeholder="Rechercher un client, un domaine…" value="${esc(cf.q)}">
    ${btn('status', '', 'Tous')}${btn('status', 'on', '● Actifs')}${btn('status', 'off', '○ Inactifs')}
    <span style="width:12px"></span>${btn('mode', '', 'Toutes formules')}${btn('mode', 'abonnement', 'Abonnement')}${btn('mode', 'unique', 'Paiement unique')}</div>
  <div class="card" style="padding:6px 10px;overflow:auto"><table><tr><th>Client</th><th>Formule</th><th>Échéance</th><th>Domaine & mise en ligne</th><th>Actif</th><th>🔔</th></tr>
  ${list.length ? list.map((k) => { const o = offerById(k.offerId); const n = k.nextDue ? daysTo(k.nextDue) : null; const done = k.steps?.length || 0;
    return `<tr class="click ${k.active ? '' : 'off'}" data-client="${k.id}">
    <td>${Generator.icon(k.activity)} <b>${esc(k.org)}</b><br><small style="color:var(--mut)">${esc(k.name)} · ${esc(k.city)}</small></td>
    <td>${esc(o?.name || '—')} · <b>${eur(k.price)}</b>${k.mode === 'abonnement' ? `<small style="color:var(--mut)">/${k.period}</small>` : ''}<br>${modeTag(k.mode)}</td>
    <td>${k.mode === 'abonnement' ? `${fdate(k.nextDue)}${k.active && n !== null && n <= 7 ? `<br>${tag(n < 0 ? `retard ${-n} j` : `dans ${n} j`, n < 0 ? 'bad' : 'warn')}` : ''}` : '<small style="color:var(--mut)">Payé ✓</small>'}</td>
    <td>${k.domain ? `<span class="lnk">🌐 ${esc(k.domain)}</span>` : '—'}<br>${done === ALL_STEPS.length ? tag(k.active ? '✓ En ligne · référencé' : '⏸ Suspendu', k.active ? 'ok' : 'bad') : `<div class="bar" style="margin:6px 0 0;width:150px"><i style="width:${(done / ALL_STEPS.length) * 100}%"></i></div><small style="color:var(--mut)">${done}/${ALL_STEPS.length} étapes</small>`}</td>
    <td class="stop">${sw(k.active, `data-active="${k.id}"`, 'Actif = domaine, mise en ligne et référencement faits')}</td>
    <td class="stop">${sw(k.notif, `data-notif="${k.id}"`, 'Notifications')}</td></tr>`; }).join('')
    : '<tr><td colspan="6" class="empty">Aucun client. Vendez un site depuis l\'onglet Prospects.</td></tr>'}
  </table></div>
  <p style="color:var(--mut);font-size:13px">Activer un client lance la mise en ligne complète : domaine, DNS, HTTPS, déploiement, fiche Google, Search Console, indexation. Le désactiver suspend son site.</p>`;
};

Views.offers = () => `
  <div class="top"><div><h1>Offres</h1><p>Vos formules : abonnement (mensuel ou annuel) ou paiement unique. Le nom de domaine, l'hébergement et le référencement sont inclus.</p></div><button class="btn" id="oNew">+ Nouvelle offre</button></div>
  <div class="price" style="max-width:none">${DB.offers.map((o) => `<div class="plan">
    <div style="display:flex;justify-content:space-between">${modeTag(o.mode)}<small style="color:var(--mut)">${DB.clients.filter((k) => k.offerId === o.id).length} client(s)</small></div>
    <h3 style="margin-top:12px">${esc(o.name)}</h3><div class="p">${eur(o.price)}<small>${o.mode === 'abonnement' ? '/' + o.period : ' une fois'}</small></div>
    <p style="color:var(--mut);min-height:48px">${esc(o.desc)}</p>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn ghost sm" data-oedit="${o.id}">Modifier</button><button class="btn ghost sm" data-odel="${o.id}" style="color:var(--bad)">Supprimer</button></div></div>`).join('')}</div>`;

/* ============ VENTE & MISE EN LIGNE ============ */
function ensureProspectFromDraft() {
  // Tout site créé est rattaché à un prospect ou un client
  if (draft.ownerType) return;
  const p = { id: uid('p'), org: draft.name, name: draft.manager || '', activity: draft.activity, city: draft.city, address: draft.address, phone: draft.phone, email: draft.email,
    web: draft.oldSite ? 'outdated' : 'none', webUrl: draft.oldSite || '', rating: draft.rating, reviewsCount: draft.reviewsCount,
    signals: [draft.oldSite ? `site actuel (${draft.oldSite}) à moderniser` : 'aucun site internet', ...(draft.rating ? [`${draft.rating}★ sur ${draft.reviewsCount || '?'} avis Google`] : [])],
    score: 70 + (draft.rating >= 4.5 ? 15 : 5), stage: 'demo', createdAt: today(), history: [{ t: 'Créé depuis la fiche Google, maquette générée', d: today() }] };
  p.message = { subject: `${p.org} : votre futur site est prêt`, body: `Bonjour,\n\nJ'ai créé une maquette de site pour ${p.org}, à partir de votre fiche Google : ${domainOf(draft)}\n\nElle est prête à être mise en ligne avec votre nom de domaine et un référencement local complet.\n\nJe vous la montre en 5 minutes ?`, followups: [] };
  DB.prospects.unshift(p); draft.ownerType = 'prospect'; draft.ownerId = p.id;
}
function saveDraft() {
  if (!draft.name.trim()) { toast('Le nom du commerce est obligatoire'); return null; }
  ensureProspectFromDraft();
  let s = draft.id && DB.sites.find((x) => x.id === draft.id);
  if (!s) { s = { id: uid('s'), visits: 0, createdAt: today(), status: 'Maquette' }; DB.sites.push(s); }
  const keep = { id: s.id, visits: s.visits, createdAt: s.createdAt, status: s.status };
  Object.assign(s, JSON.parse(JSON.stringify(draft)), keep);
  draft.id = s.id;
  save(); return s;
}

function convertModal(pid) {
  const p = DB.prospects.find((x) => x.id === pid); if (!p) return;
  const s = siteOf('prospect', pid) || prospectSite(p);
  const doms = domainSuggestions(s);
  const pre = s.domain || doms.find(domainAvailable);
  openModal(`<div class="mhead"><h2>💰 Vendre le site à ${esc(p.org)}</h2><button class="btn ghost sm" data-close>✕</button></div>
    <form id="convForm"><h3>1. Formule</h3>
    <div class="offers">${DB.offers.map((o, i) => `<label class="ofr"><input type="radio" name="offer" value="${o.id}" ${i === 1 ? 'checked' : ''}><div><b>${esc(o.name)}</b> ${modeTag(o.mode)}<br><small>${esc(o.desc)}</small></div><b>${priceLabel(o)}</b></label>`).join('')}</div>
    <div class="fgrid" style="margin-top:12px"><label>Prix négocié (€)<input name="price" type="number" placeholder="Prix de l'offre"></label><label>Date de début<input name="since" type="date" value="${today()}"></label></div>
    <h3>2. Nom de domaine</h3>
    <div class="doms">${doms.map((d) => { const ok = domainAvailable(d); return `<label class="dom ${ok ? '' : 'na'}"><input type="radio" name="domain" value="${d}" ${d === pre ? 'checked' : ''} ${ok || d === s.domain ? '' : 'disabled'}> ${d} <small>${ok ? `✓ disponible · ${TLD_PRICE[d.split('.').pop()] || 10} €/an` : '✗ déjà pris'}</small></label>`; }).join('')}</div>
    <label style="display:flex;gap:8px;align-items:center;color:var(--txt);margin-top:12px"><input type="checkbox" name="notif" checked style="width:auto"> Notifications (échéances, retards de paiement)</label>
    <div class="mfoot"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn ok">✓ Vendre et mettre en ligne</button></div></form>`);
  $('#convForm').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target); const o = offerById(f.get('offer'));
    const price = +f.get('price') || o.price, since = f.get('since') || today(), domain = f.get('domain') || pre;
    const k = { id: uid('k'), org: p.org, name: p.name, activity: p.activity, city: p.city, phone: p.phone, email: p.email, address: p.address, domain,
      offerId: o.id, mode: o.mode, price, period: o.period, since, nextDue: o.mode === 'abonnement' ? addMonths(since, o.period === 'an' ? 12 : 1) : '',
      active: false, steps: [], notif: f.has('notif'), paid: o.mode === 'unique' ? price : 0,
      history: [{ t: `Vendu — ${o.name} (${o.mode === 'abonnement' ? `${eur(price)}/${o.period}` : `${eur(price)} paiement unique`})`, d: today() }, ...(p.history || [])] };
    DB.clients.unshift(k);
    let site = siteOf('prospect', p.id);
    if (!site) { site = { id: uid('s'), ...prospectSite(p), visits: 0, createdAt: today() }; DB.sites.push(site); }
    Object.assign(site, { ownerType: 'client', ownerId: k.id, domain, status: 'Mise en ligne…' });
    DB.prospects = DB.prospects.filter((x) => x.id !== p.id);
    save(); closeDrawer(); launch(k);
  };
}

// Mise en ligne complète : quand toutes les étapes sont faites, le client est actif
async function launch(k) {
  openModal(`<div class="mhead"><h2>🚀 Mise en ligne de ${esc(k.org)}</h2></div>
    <p style="color:var(--mut);margin-bottom:14px">🌐 <b style="color:var(--txt)">${esc(k.domain)}</b></p>
    <div class="steps2">${LAUNCH_STEPS.map(([id, l]) => `<div data-step="${id}" class="${k.steps.includes(id) ? 'ok' : ''}"><i></i>${l}</div>`).join('')}</div>
    <p style="color:var(--mut);font-size:12px;margin-top:12px">Démo : étapes simulées. En production : paiement Stripe, achat du domaine chez le registrar, déploiement (Vercel), API Google Business Profile et Search Console.</p>
    <div class="mfoot"><button class="btn" data-close id="lDone" disabled>Patientez…</button></div>`);
  for (const [id] of LAUNCH_STEPS) {
    if (k.steps.includes(id)) continue;
    const el = $(`[data-step="${id}"]`); el?.classList.add('run');
    await wait(450);
    k.steps.push(id); el?.classList.replace('run', 'ok');
  }
  k.active = true; k.launchedAt = k.launchedAt || today();
  const s = siteOf('client', k.id); if (s) s.status = 'En ligne';
  k.history.unshift({ t: `Client actif : ${k.domain} en ligne, HTTPS, référencement Google lancé`, d: today() });
  save();
  const b = $('#lDone'); if (b) { b.disabled = false; b.textContent = '🎉 Terminé'; }
  toast(`🎉 ${k.org} est en ligne sur ${k.domain}`);
  if (location.hash.startsWith('#clients')) render(); else location.hash = '#clients';
}

function setActive(k, on) {
  if (on && (k.steps?.length || 0) < ALL_STEPS.length) { launch(k); return; }
  k.active = on;
  const s = siteOf('client', k.id); if (s) s.status = on ? 'En ligne' : 'Suspendu';
  k.history.unshift({ t: on ? 'Client réactivé — site remis en ligne' : 'Client désactivé — site suspendu', d: today() });
  save();
}

/* ============ FICHES (tiroirs) ============ */
function prospectDrawer(id) {
  const p = DB.prospects.find((x) => x.id === id); if (!p) return;
  const s = siteOf('prospect', id);
  $('#drawer').innerHTML = `
    <div class="mhead"><div><h2>${Generator.icon(p.activity)} ${esc(p.org)}</h2><p style="color:var(--mut)">${esc(p.activity)} · ${esc(p.address || p.city)}</p></div><button class="btn ghost sm" id="dClose">✕</button></div>
    <div style="margin:12px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap">${webTag(p.web)} Score ${scoreBadge(p.score)} ${tag(STAGES.find((x) => x.id === p.stage)?.label || '')}</div>
    <div class="card"><p>👤 ${esc(p.name) || '—'}</p><p>📞 ${esc(p.phone) || '—'}</p><p>✉️ ${esc(p.email) || '—'}</p><p>🌐 ${p.webUrl ? esc(p.webUrl) : 'pas de site'}</p>${p.rating ? `<p>⭐ ${p.rating} (${p.reviewsCount} avis)</p>` : ''}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px"><button class="btn ok" id="dConv">💰 Vendre</button><button class="btn" id="dEdit">✨ ${s ? 'Modifier le site' : 'Créer le site'}</button><button class="btn ghost" id="dView">👁 Aperçu</button></div>
    <h3>Pourquoi ce prospect</h3><ul class="why2">${(p.signals || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    ${p.message ? `<details style="margin-top:14px"><summary style="cursor:pointer;color:var(--acc2)">✉️ Message d'approche</summary>
      <pre class="msg"><b>Objet :</b> ${esc(p.message.subject)}\n\n${esc(p.message.body)}</pre>
      ${(p.message.followups || []).map((f) => `<pre class="msg"><b>Relance J+${f.day} :</b> ${esc(f.text)}</pre>`).join('')}
      <button class="btn ghost sm" id="dCopy">📋 Copier le message</button></details>` : ''}
    <h3 style="margin-top:18px">Ajouter une note</h3>
    <form id="actForm" style="display:flex;gap:8px;margin:8px 0"><select name="k" style="max-width:110px"><option>Note</option><option>Appel</option><option>E-mail</option><option>Visite</option></select><input name="t" placeholder="Décrire…" required><button class="btn sm">OK</button></form>
    <div class="tl">${(p.history || []).map((a) => `<div>${esc(a.t)}<small>${fdate(a.d)}</small></div>`).join('')}</div>
    <button class="btn ghost sm" id="dDel" style="margin-top:20px;color:var(--bad)">Supprimer le prospect</button>`;
  $('#drawer').classList.add('on');
  $('#dClose').onclick = closeDrawer;
  $('#dConv').onclick = () => convertModal(id);
  $('#dView').onclick = () => previewModal(s || prospectSite(p), p.org);
  $('#dEdit').onclick = () => { closeDrawer(); editProspectSite(p); };
  const cp = $('#dCopy'); if (cp) cp.onclick = () => { navigator.clipboard?.writeText(`${p.message.subject}\n\n${p.message.body}`); toast('Message copié'); };
  $('#actForm').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); p.history.unshift({ t: `${f.get('k')} : ${f.get('t')}`, d: today() }); save(); prospectDrawer(id); };
  $('#dDel').onclick = () => { if (confirm('Supprimer ce prospect ?')) { DB.prospects = DB.prospects.filter((x) => x.id !== id); DB.sites = DB.sites.filter((x) => !(x.ownerType === 'prospect' && x.ownerId === id)); save(); closeDrawer(); render(); } };
}
function editProspectSite(p) {
  const s = siteOf('prospect', p.id);
  if (s) { location.hash = `#create/${s.id}`; return; }
  draft = { ...newDraft(), ...prospectSite(p), ownerType: 'prospect', ownerId: p.id };
  draft.id = undefined; importState = { url: '', text: '', found: [] };
  const s2 = saveDraft(); location.hash = `#create/${s2.id}`;
}

function clientDrawer(id) {
  const k = DB.clients.find((x) => x.id === id); if (!k) return;
  const s = siteOf('client', id);
  $('#drawer').innerHTML = `
    <div class="mhead"><div><h2>${Generator.icon(k.activity)} ${esc(k.org)}</h2><p style="color:var(--mut)">${esc(k.name)} · ${esc(k.city)}</p></div><button class="btn ghost sm" id="dClose">✕</button></div>
    <div class="card" style="margin-top:14px">
      <div class="rowsw"><span>Client actif</span>${sw(k.active, 'id="dAct"', 'Actif')}<b style="color:${k.active ? 'var(--ok)' : 'var(--bad)'}">${k.active ? 'Actif' : 'Inactif'}</b></div>
      <div class="rowsw"><span>Notifications</span>${sw(k.notif, 'id="dNotif"', 'Notifications')}<b>${k.notif ? 'Activées' : 'Coupées'}</b></div>
    </div>
    <h3>🚀 Mise en ligne · ${esc(k.domain || '—')}</h3>
    <div class="steps2 card">${LAUNCH_STEPS.map(([sid, l]) => `<div class="${k.steps?.includes(sid) ? 'ok' : ''}"><i></i>${l}</div>`).join('')}</div>
    <div class="card"><p>📞 ${esc(k.phone) || '—'}</p><p>✉️ ${esc(k.email) || '—'}</p>
      <p>🌐 ${s ? `<a class="lnk" href="#create/${s.id}">${esc(domainOf(s))} — modifier le site</a> ${tag(s.status, s.status === 'En ligne' ? 'ok' : 'bad')}` : '—'}</p></div>
    <h3>Formule</h3>
    <form id="offForm" class="card"><label>Offre<select name="offer">${DB.offers.map((o) => `<option value="${o.id}" ${o.id === k.offerId ? 'selected' : ''}>${esc(o.name)} — ${priceLabel(o)}</option>`).join('')}</select></label>
      <div class="fgrid"><label>Prix (€)<input name="price" type="number" value="${k.price}"></label><label>Client depuis<input name="since" type="date" value="${k.since}"></label></div>
      ${k.mode === 'abonnement' ? `<p style="margin-bottom:10px">Prochaine échéance : <b>${fdate(k.nextDue)}</b></p>` : `<p style="margin-bottom:10px">Payé : <b>${eur(k.paid)}</b></p>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm">Enregistrer</button>${k.mode === 'abonnement' ? '<button type="button" class="btn sm ok" id="dPaid">✓ Paiement reçu</button>' : ''}</div></form>
    <h3>Historique</h3>
    <form id="actForm" style="display:flex;gap:8px;margin:8px 0"><input name="t" placeholder="Ajouter une note…" required><button class="btn sm">OK</button></form>
    <div class="tl">${k.history.map((a) => `<div>${esc(a.t)}<small>${fdate(a.d)}</small></div>`).join('')}</div>
    <button class="btn ghost sm" id="dDel" style="margin-top:20px;color:var(--bad)">Supprimer le client</button>`;
  $('#drawer').classList.add('on');
  const re = () => { render(); clientDrawer(id); };
  $('#dClose').onclick = closeDrawer;
  $('#dAct').onchange = (e) => { const was = k.steps?.length === ALL_STEPS.length; setActive(k, e.target.checked); if (was || !e.target.checked) { re(); toast(k.active ? 'Client réactivé' : 'Client désactivé, site suspendu'); } else closeDrawer(); };
  $('#dNotif').onchange = (e) => { k.notif = e.target.checked; save(); re(); };
  $('#offForm').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target); const o = offerById(f.get('offer')); const changed = o.id !== k.offerId;
    Object.assign(k, { offerId: o.id, mode: o.mode, period: o.period, price: changed ? o.price : +f.get('price') || o.price, since: f.get('since') });
    if (k.mode === 'abonnement' && !k.nextDue) k.nextDue = addMonths(today(), o.period === 'an' ? 12 : 1);
    if (k.mode === 'unique') { k.nextDue = ''; k.paid = Math.max(k.paid, k.price); }
    if (changed) k.history.unshift({ t: `Changement de formule : ${o.name}`, d: today() });
    save(); re(); toast('Formule enregistrée');
  };
  const paid = $('#dPaid'); if (paid) paid.onclick = () => {
    k.paid += k.price; k.nextDue = addMonths(k.nextDue || today(), k.period === 'an' ? 12 : 1);
    k.history.unshift({ t: `Paiement reçu : ${eur(k.price)}`, d: today() }); save();
    if (!k.active) setActive(k, true); re(); toast('Paiement enregistré, échéance repoussée');
  };
  $('#actForm').onsubmit = (e) => { e.preventDefault(); k.history.unshift({ t: new FormData(e.target).get('t'), d: today() }); save(); clientDrawer(id); };
  $('#dDel').onclick = () => { if (confirm('Supprimer ce client ?')) { DB.clients = DB.clients.filter((x) => x.id !== id); const st = siteOf('client', id); if (st) { st.ownerType = ''; st.status = 'Suspendu'; } save(); closeDrawer(); render(); } };
}

function previewModal(site, title) {
  openModal(`<div class="mhead"><h2>Aperçu — ${esc(title)}</h2><button class="btn ghost sm" data-close>✕</button></div>
    <iframe srcdoc="${esc(Generator.build(site))}" style="width:100%;height:72vh;border:0;border-radius:10px;background:#fff"></iframe>`, true);
}
function formModal(title, fields, onSubmit) {
  openModal(`<h2>${title}</h2><form id="mform"><div class="fgrid">${fields.map((f) => `<label ${f.full ? 'style="grid-column:1/-1"' : ''}>${f.label}${
    f.options ? `<select name="${f.name}">${f.options.map((o) => `<option value="${esc(o.v ?? o)}" ${(o.v ?? o) === f.val ? 'selected' : ''}>${esc(o.l ?? o)}</option>`).join('')}</select>`
      : `<input name="${f.name}" type="${f.type || 'text'}" ${f.req ? 'required' : ''} value="${esc(f.val ?? '')}">`}</label>`).join('')}</div>
    <div class="mfoot"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn">Enregistrer</button></div></form>`);
  $('#mform').onsubmit = (e) => { e.preventDefault(); onSubmit(Object.fromEntries(new FormData(e.target))); save(); closeModal(); render(); };
}
function offerModal(o) {
  formModal(o ? 'Modifier l\'offre' : 'Nouvelle offre', [
    { name: 'name', label: 'Nom', req: true, full: true, val: o?.name },
    { name: 'mode', label: 'Type de paiement', options: [{ v: 'abonnement', l: 'Abonnement' }, { v: 'unique', l: 'Paiement unique' }], val: o?.mode || 'abonnement' },
    { name: 'price', label: 'Prix (€)', type: 'number', req: true, val: o?.price },
    { name: 'period', label: 'Période (abonnement)', options: [{ v: 'mois', l: 'Par mois' }, { v: 'an', l: 'Par an' }], val: o?.period || 'mois' },
    { name: 'desc', label: 'Description', full: true, val: o?.desc }
  ], (f) => { const data = { ...f, price: +f.price, period: f.mode === 'abonnement' ? f.period : '' }; if (o) Object.assign(o, data); else DB.offers.push({ id: uid('o'), ...data }); toast('Offre enregistrée'); });
}

/* ============ LIAISONS ============ */
function bindCreate() {
  const form = $('#bForm'), frame = $('#pFrame');
  const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
  let t;
  const read = () => {
    const f = new FormData(form);
    const [ot, oi] = f.has('owner') ? (f.get('owner') || ':').split(':') : [draft.ownerType, draft.ownerId];
    Object.assign(draft, { name: f.get('name'), activity: f.get('activity'), city: f.get('city'), phone: f.get('phone'), email: f.get('email'), address: f.get('address'),
      rating: f.get('rating') ? +f.get('rating') : '', reviewsCount: f.get('reviewsCount') ? +f.get('reviewsCount') : '', hours: lines(f.get('hours')),
      tagline: f.get('tagline'), about: f.get('about'), services: lines(f.get('services')), reviews: lines(f.get('reviews')).map((x) => ({ text: x, author: 'Avis Google' })),
      photos: lines(f.get('photos')), style: f.get('style'), color: f.get('color'), sections: f.getAll('sec'), domain: f.get('domain').trim().toLowerCase(), ownerType: ot || '', ownerId: oi || '' });
    $('#pUrl').textContent = domainOf(draft);
    clearTimeout(t); t = setTimeout(() => { frame.srcdoc = Generator.build(draft); }, 250);
    // SEO
    const a = Generator.seoAudit(draft);
    $('#seoBox').innerHTML = `<div class="seoscore"><b style="color:${a.score >= 80 ? 'var(--ok)' : a.score >= 60 ? 'var(--warn)' : 'var(--bad)'}">${a.score}/100</b><div class="bar"><i style="width:${a.score}%"></i></div></div>
      <ul class="seol">${a.checks.map(([l, ok, tip]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${l}${ok ? '' : `<small>${tip}</small>`}</li>`).join('')}</ul>
      <div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn ghost sm" id="dlSitemap">sitemap.xml</button><button type="button" class="btn ghost sm" id="dlRobots">robots.txt</button></div>`;
    $('#dlSitemap').onclick = () => download('sitemap.xml', Generator.sitemap(draft), 'application/xml');
    $('#dlRobots').onclick = () => download('robots.txt', Generator.robots(draft), 'text/plain');
    // Domaines
    $('#domList').innerHTML = draft.name ? domainSuggestions(draft).map((d) => { const ok = domainAvailable(d); return `<button type="button" class="dom ${ok ? '' : 'na'} ${draft.domain === d ? 'sel' : ''}" data-dom="${d}" ${ok ? '' : 'disabled'}>${d} <small>${ok ? `${TLD_PRICE[d.split('.').pop()] || 10} €/an` : 'pris'}</small></button>`; }).join('') : '<small style="color:var(--mut)">Renseignez le nom du commerce.</small>';
    $$('[data-dom]').forEach((b) => (b.onclick = () => { form.domain.value = b.dataset.dom; read(); }));
  };
  form.oninput = read; form.onchange = read; read();
  $$('[data-dev]').forEach((b) => (b.onclick = () => { frame.style.width = b.dataset.dev; $$('[data-dev]').forEach((x) => x.classList.toggle('ghost', x !== b)); }));
  $('#impEx').onclick = () => { $('#impUrl').value = 'https://www.google.com/maps/place/Le+Petit+Zinc/@45.7621,4.8301,17z'; $('#impText').value = Importer.EXAMPLE; };
  $('#impGo').onclick = async () => {
    const url = $('#impUrl').value, text = $('#impText').value;
    if (!url.trim() && !text.trim()) return toast('Collez un lien Google Maps ou le texte de la fiche');
    const { data, found } = Importer.parse(url, text);
    if (!data.name) return toast('Nom du commerce introuvable : collez le texte complet de la fiche');
    const b = $('#impGo'); b.disabled = true;
    for (const step of ['Analyse de la fiche…', 'Rédaction des textes…', 'Sélection des photos HD…', 'Optimisation SEO…']) { b.textContent = '⏳ ' + step; await wait(350); }
    importState = { url, text, found };
    const keep = { id: draft.id, ownerType: draft.ownerType, ownerId: draft.ownerId };
    const a = data.activity || draft.activity;
    draft = { ...newDraft(), ...data, ...keep, activity: a, color: { Restaurant: '#c2410c', Boulangerie: '#b45309', Coiffeur: '#db2777', Plombier: '#0284c7', Avocat: '#334155', 'Cabinet dentaire': '#0891b2' }[a] || '#7c5cff', style: a === 'Restaurant' || a === 'Coiffeur' ? 'Élégant' : 'Moderne' };
    draft.domain = domainSuggestions(draft).find(domainAvailable) || '';
    render(); toast(`✨ Site généré pour ${data.name}`);
  };
  $('#bSave').onclick = () => { read(); const s = saveDraft(); if (s) { toast(draft.ownerType === 'client' ? 'Site enregistré' : '🎯 Enregistré dans vos prospects avec sa maquette'); location.hash = `#create/${s.id}`; render(); } };
  const sell = $('#bSell'); if (sell) sell.onclick = () => { read(); const s = saveDraft(); if (s) { history.replaceState(null, '', `#create/${s.id}`); convertModal(draft.ownerId); } };
  $('#bDl').onclick = () => { read(); download(`${slugify(draft.name || 'site')}.html`, Generator.build(draft), 'text/html'); };
  $('#bFull').onclick = () => { read(); window.open(URL.createObjectURL(new Blob([Generator.build(draft)], { type: 'text/html' }))); };
}

function bindProspects() {
  $('#agentToggle').onclick = () => { agentOpen = !agentOpen; history.replaceState(null, '', '#prospects'); render(); };
  $$('[data-ptab]').forEach((b) => (b.onclick = () => { pTab = b.dataset.ptab; history.replaceState(null, '', '#prospects'); render(); }));
  $('#pCsv').onclick = () => csv('prospects.csv', [['Commerce', 'Activité', 'Ville', 'Adresse', 'Gérant', 'Téléphone', 'Email', 'Site actuel', 'Note', 'Avis', 'Score', 'Étape'],
    ...DB.prospects.map((p) => [p.org, p.activity, p.city, p.address, p.name, p.phone, p.email, WEB_STATES[p.web]?.label, p.rating, p.reviewsCount, p.score, STAGES.find((s) => s.id === p.stage)?.label])]);
  $('#pNew').onclick = () => formModal('Ajouter un prospect', [
    { name: 'org', label: 'Commerce', req: true }, { name: 'activity', label: 'Activité', options: Agent.ALL }, { name: 'name', label: 'Gérant·e' }, { name: 'city', label: 'Ville', req: true },
    { name: 'phone', label: 'Téléphone' }, { name: 'email', label: 'E-mail', type: 'email' }, { name: 'web', label: 'Site actuel', options: Object.entries(WEB_STATES).map(([v, o]) => ({ v, l: o.label })) }, { name: 'address', label: 'Adresse' }
  ], (f) => { DB.prospects.unshift({ id: uid('p'), ...f, stage: 'todo', score: 60, signals: [WEB_STATES[f.web].label], createdAt: today(), history: [{ t: 'Ajouté manuellement', d: today() }] }); toast('Prospect ajouté'); });

  if (agentOpen) {
    $('#allAct').onclick = (e) => { e.preventDefault(); const bx = $$('[name=act]'); const all = bx.every((b) => b.checked); bx.forEach((b) => (b.checked = !all)); };
    $('#agentForm').onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      const crit = { city: f.get('city'), radius: +f.get('radius'), count: +f.get('count'), sender: f.get('sender'), activities: f.getAll('act'), includeOk: f.has('includeOk') };
      if (!crit.activities.length) return toast('Cochez au moins un type de commerce');
      const btn = $('#runAgent'); btn.disabled = true; btn.textContent = '⏳ Agent en cours…';
      const log = $('#agentLog'); log.innerHTML = '';
      const results = await Agent.run(crit, (m, done) => { log.innerHTML += `<p class="${done ? 'd' : ''}">${done ? '✓' : '›'} ${m}</p>`; log.scrollTop = 1e9; });
      DB.prospects = [...results, ...DB.prospects];
      DB.runs.unshift({ d: today(), zone: `${crit.city} + ${crit.radius} km`, scanned: crit.count, added: results.length }); save();
      agentLogHtml = log.innerHTML; pTab = 'list'; render(); toast(`${results.length} prospects ajoutés`);
    };
  }
  if (pTab === 'list') {
    $('#pq').oninput = (e) => { pf.q = e.target.value; render(); const i = $('#pq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    [['#pst', 'stage'], ['#pweb', 'web'], ['#pact', 'act']].forEach(([s, k]) => ($(s).onchange = (e) => { pf[k] = e.target.value; render(); }));
    $$('[data-stage]').forEach((s) => { s.onclick = (e) => e.stopPropagation(); s.onchange = () => { const p = DB.prospects.find((x) => x.id === s.dataset.stage); p.stage = s.value; p.history.unshift({ t: `Étape : ${STAGES.find((x) => x.id === s.value).label}`, d: today() }); save(); toast('Étape mise à jour'); }; });
    $$('[data-pedit]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); editProspectSite(DB.prospects.find((x) => x.id === b.dataset.pedit)); }));
    $$('[data-convert]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); convertModal(b.dataset.convert); }));
  } else {
    $$('.deal').forEach((d) => { d.ondragstart = (e) => e.dataTransfer.setData('text/plain', d.dataset.deal); d.onclick = () => prospectDrawer(d.dataset.deal); });
    $$('.col').forEach((col) => {
      col.ondragover = (e) => { e.preventDefault(); col.classList.add('over'); };
      col.ondragleave = () => col.classList.remove('over');
      col.ondrop = (e) => {
        e.preventDefault(); col.classList.remove('over');
        const p = DB.prospects.find((x) => x.id === e.dataTransfer.getData('text/plain')); if (!p) return;
        if (col.dataset.col === 'client') return convertModal(p.id);
        if (p.stage !== col.dataset.col) { p.stage = col.dataset.col; const l = STAGES.find((s) => s.id === p.stage).label; p.history.unshift({ t: `Étape : ${l}`, d: today() }); save(); render(); toast(`Déplacé vers « ${l} »`); }
      };
    });
  }
}

function bind(view) {
  $$('[data-prospect]').forEach((el) => (el.onclick = () => prospectDrawer(el.dataset.prospect)));
  bindGoClient();
  if (view === 'create') bindCreate();
  if (view === 'prospects') bindProspects();
  if (view === 'sites') {
    $$('[data-dl]').forEach((b) => (b.onclick = () => { const s = DB.sites.find((x) => x.id === b.dataset.dl); download(`${slugify(s.name)}.html`, Generator.build(s), 'text/html'); }));
    $$('[data-del]').forEach((b) => (b.onclick = () => { if (confirm('Supprimer ce site ?')) { DB.sites = DB.sites.filter((x) => x.id !== b.dataset.del); save(); render(); } }));
  }
  if (view === 'clients') {
    $('#cq').oninput = (e) => { cf.q = e.target.value; render(); const i = $('#cq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    $$('[data-cf]').forEach((b) => (b.onclick = () => { const [k, v] = b.dataset.cf.split(':'); cf[k] = v; render(); }));
    $$('[data-client]').forEach((r) => (r.onclick = (e) => { if (!e.target.closest('.stop,a')) clientDrawer(r.dataset.client); }));
    $$('[data-active]').forEach((c) => (c.onchange = () => { const k = DB.clients.find((x) => x.id === c.dataset.active); const was = k.steps?.length === ALL_STEPS.length; setActive(k, c.checked); if (was || !c.checked) { render(); toast(k.active ? `${k.org} réactivé` : `${k.org} désactivé, site suspendu`); } }));
    $$('[data-notif]').forEach((c) => (c.onchange = () => { const k = DB.clients.find((x) => x.id === c.dataset.notif); k.notif = c.checked; save(); refreshBell(); toast(`Notifications ${k.notif ? 'activées' : 'coupées'} pour ${k.org}`); }));
    $('#cCsv').onclick = () => csv('clients.csv', [['Commerce', 'Gérant', 'Ville', 'Téléphone', 'Email', 'Domaine', 'Offre', 'Mode', 'Prix', 'Période', 'Depuis', 'Prochaine échéance', 'Statut', 'Notifications'],
      ...DB.clients.map((k) => [k.org, k.name, k.city, k.phone, k.email, k.domain, offerById(k.offerId)?.name, k.mode, k.price, k.period, k.since, k.nextDue, k.active ? 'Actif' : 'Inactif', k.notif ? 'Oui' : 'Non'])]);
  }
  if (view === 'offers') {
    $('#oNew').onclick = () => offerModal();
    $$('[data-oedit]').forEach((b) => (b.onclick = () => offerModal(offerById(b.dataset.oedit))));
    $$('[data-odel]').forEach((b) => (b.onclick = () => {
      if (DB.clients.some((k) => k.offerId === b.dataset.odel)) return toast('Offre utilisée par des clients : impossible de la supprimer');
      if (confirm('Supprimer cette offre ?')) { DB.offers = DB.offers.filter((o) => o.id !== b.dataset.odel); save(); render(); }
    }));
  }
}

/* ============ ROUTEUR ============ */
const ALIASES = { agent: 'prospects/agent', pipeline: 'prospects/pipeline', builder: 'create' };
function render() {
  let [v, param] = (location.hash.slice(1) || 'dashboard').split('/');
  if (ALIASES[v]) { [v, param] = ALIASES[v].split('/'); }
  const view = Views[v] ? v : 'dashboard';
  $('#view').innerHTML = Views[view](param);
  $$('.side a[data-v]').forEach((a) => a.classList.toggle('on', a.dataset.v === view));
  $('#navP').textContent = DB.prospects.length; $('#navK').textContent = DB.clients.length;
  bind(view, param); refreshBell();
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('#bell').onclick = (e) => { e.preventDefault(); showNotifs(); };
$('#reset').onclick = (e) => { e.preventDefault(); if (confirm('Réinitialiser toutes les données de démo ?')) { localStorage.removeItem(STORE_KEY); DB = seed(); draft = null; agentLogHtml = ''; render(); toast('Démo réinitialisée'); } };
render();
