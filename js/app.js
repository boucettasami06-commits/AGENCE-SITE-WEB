// Vitrio — application (SPA vanilla JS)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
const fdate = (s) => (s ? new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const initials = (n) => String(n || '?').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const today = () => day(0);
const daysTo = (d) => Math.round((new Date(d) - new Date(today())) / 864e5);
const siteUrl = (s) => `${slugify(s.name)}.vitrio.site`;
const SECTIONS = [['services', 'Services'], ['about', 'À propos'], ['reviews', 'Avis clients'], ['contact', 'Contact']];
const offerById = (id) => DB.offers.find((o) => o.id === id);
const priceLabel = (o) => (o.mode === 'abonnement' ? `${eur(o.price)}/${o.period}` : `${eur(o.price)} une fois`);
const monthly = (k) => (k.mode === 'abonnement' && k.active ? (k.period === 'an' ? k.price / 12 : k.price) : 0);
const siteOf = (type, id) => DB.sites.find((s) => s.ownerType === type && s.ownerId === id);
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x.toISOString().slice(0, 10); };

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2800);
}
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
const prospectSite = (p) => ({ name: p.org, activity: p.activity, city: p.city, phone: p.phone, email: p.email, address: p.address, style: p.style, color: p.color, sections: ['services', 'about', 'reviews', 'contact'] });

/* ============ NOTIFICATIONS ============ */
function notifications() {
  const out = [];
  DB.clients.filter((k) => k.notif).forEach((k) => {
    if (!k.active) out.push({ lvl: 'bad', t: `${k.org} : abonnement désactivé, site suspendu`, id: k.id });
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
  openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><h2 style="margin:0">🔔 Notifications</h2><button class="btn ghost sm" data-close>✕</button></div>
    ${list.length ? list.map((n) => `<div class="notif ${n.lvl}" data-goclient="${n.id}">${esc(n.t)}</div>`).join('') : '<p class="empty">Aucune notification.</p>'}
    <p style="color:var(--mut);font-size:12px;margin-top:12px">Seuls les clients dont les notifications sont activées apparaissent ici.</p>`);
  $$('[data-goclient]').forEach((el) => (el.onclick = () => { closeModal(); location.hash = '#clients'; setTimeout(() => clientDrawer(el.dataset.goclient), 50); }));
}

/* ============ VUES ============ */
const Views = {};

Views.dashboard = () => {
  const mrr = DB.clients.reduce((a, k) => a + monthly(k), 0);
  const oneShot = DB.clients.filter((k) => k.mode === 'unique').reduce((a, k) => a + k.price, 0);
  const act = DB.clients.filter((k) => k.active).length;
  const notifs = notifications();
  const hot = [...DB.prospects].filter((p) => p.stage !== 'lost').sort((a, b) => b.score - a.score).slice(0, 5);
  return `
  <div class="top"><div><h1>Bonjour 👋</h1><p>Votre activité en un coup d'œil</p></div>
    <div style="display:flex;gap:10px"><a href="#builder" class="btn ghost">+ Nouveau site</a><a href="#agent" class="btn">🤖 Lancer l'agent</a></div></div>
  <div class="kpis">
    <div class="kpi"><small>Revenu mensuel récurrent</small><b>${eur(mrr)}</b><em>${eur(mrr * 12)} / an</em></div>
    <div class="kpi"><small>Ventes en paiement unique</small><b>${eur(oneShot)}</b><em>${DB.clients.filter((k) => k.mode === 'unique').length} sites vendus</em></div>
    <div class="kpi"><small>Clients</small><b>${DB.clients.length}</b><em>${act} actifs · <span style="color:var(--bad)">${DB.clients.length - act} désactivés</span></em></div>
    <div class="kpi"><small>Prospects</small><b>${DB.prospects.length}</b><em>${DB.prospects.filter((p) => p.stage === 'todo').length} à contacter</em></div>
  </div>
  <div class="row2">
    <div class="card"><h3>🔥 Meilleurs prospects</h3>
      ${hot.length ? `<table>${hot.map((p) => `<tr class="click" data-prospect="${p.id}"><td><b>${esc(p.org)}</b><br><small style="color:var(--mut)">${esc(p.activity)} · ${esc(p.city)}</small></td><td>${webTag(p.web)}</td><td>${scoreBadge(p.score)}</td></tr>`).join('')}</table>`
        : `<p class="empty">Aucun prospect. <a href="#agent" style="color:var(--acc2)">Lancez l'agent sur votre zone →</a></p>`}</div>
    <div class="card"><h3>🔔 Notifications (${notifs.length})</h3>
      ${notifs.length ? notifs.map((n) => `<div class="notif ${n.lvl}" data-goclient="${n.id}">${esc(n.t)}</div>`).join('') : '<p style="color:var(--mut)">Tout est à jour.</p>'}</div>
  </div>`;
};

Views.sites = () => `
  <div class="top"><div><h1>Mes sites</h1><p>${DB.sites.length} sites · ${DB.sites.filter((s) => s.status === 'En ligne').length} en ligne</p></div><a href="#builder" class="btn">+ Générer un site</a></div>
  ${DB.sites.length ? `<div class="ev">${DB.sites.map((s) => `<div class="evc">
    <div class="thumb"><iframe srcdoc="${esc(Generator.build(s))}" loading="lazy" tabindex="-1"></iframe></div>
    <div class="bd2"><div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(s.name)}</b>${tag(s.status, { 'En ligne': 'ok', 'Suspendu': 'bad', 'Maquette': 'warn' }[s.status])}</div>
      <small>${Generator.icon(s.activity)} ${esc(s.activity)} · ${esc(s.city)} · ${s.status === 'En ligne' ? `🌐 ${siteUrl(s)}` : s.ownerType === 'prospect' ? 'maquette prospect' : 'hors ligne'}</small>
      <div style="display:flex;gap:8px;margin-top:12px"><a class="btn sm" href="#builder/${s.id}">Modifier</a><button class="btn ghost sm" data-dl="${s.id}">⬇ HTML</button><button class="btn ghost sm" data-del="${s.id}" style="color:var(--bad)">Supprimer</button></div>
    </div></div>`).join('')}</div>` : '<div class="card empty">Aucun site.</div>'}`;

let draft = null;
Views.builder = (id) => {
  const existing = id && DB.sites.find((s) => s.id === id);
  if (existing) draft = { ...existing, sections: [...existing.sections] };
  else if (!draft || draft.id) draft = { name: 'Ma Boulangerie', activity: 'Boulangerie', city: 'Lyon', phone: '04 00 00 00 00', email: '', tagline: '', about: '', style: 'Moderne', color: '#d97706', sections: ['services', 'about', 'reviews', 'contact'], ownerType: '', ownerId: '' };
  const opt = (arr, sel) => arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${x}</option>`).join('');
  const owner = draft.ownerType ? `${draft.ownerType}:${draft.ownerId}` : '';
  return `
  <div class="top"><div><h1>${existing ? 'Modifier le site' : 'Générateur de site vitrine'}</h1><p>Remplissez la fiche : l'aperçu se met à jour en direct.</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn ghost" id="bFull">↗ Plein écran</button><button class="btn ghost" id="bDl">⬇ Télécharger</button>
      <button class="btn ghost" id="bSave">💾 Enregistrer</button><button class="btn ok" id="bPub">🚀 Publier</button></div></div>
  <div class="builder">
    <form class="card" id="bForm" style="margin:0">
      <h3>Commerce</h3>
      <label>Nom<input name="name" value="${esc(draft.name)}" required></label>
      <div class="fgrid"><label>Activité<select name="activity">${opt(Generator.ACTIVITIES, draft.activity)}</select></label><label>Ville<input name="city" value="${esc(draft.city)}"></label>
      <label>Téléphone<input name="phone" value="${esc(draft.phone)}"></label><label>E-mail<input name="email" value="${esc(draft.email)}"></label></div>
      <label>Adresse<input name="address" value="${esc(draft.address)}"></label>
      <label>Slogan (vide = proposé automatiquement)<input name="tagline" value="${esc(draft.tagline)}"></label>
      <label>Texte « À propos »<textarea name="about" rows="3" placeholder="Généré automatiquement si vide">${esc(draft.about)}</textarea></label>
      <h3 style="margin-top:8px">Design</h3>
      <div class="fgrid"><label>Style<select name="style">${opt(Generator.STYLES, draft.style)}</select></label><label>Couleur principale<input type="color" name="color" value="${esc(draft.color)}" style="height:40px;padding:4px"></label></div>
      <h3 style="margin-top:8px">Sections</h3>
      <div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:14px">${SECTIONS.map(([k, l]) => `<label style="display:flex;gap:6px;align-items:center;margin:0;color:var(--txt)"><input type="checkbox" name="sec" value="${k}" ${draft.sections.includes(k) ? 'checked' : ''} style="width:auto"> ${l}</label>`).join('')}</div>
      <label>Rattacher à<select name="owner"><option value="">— Aucun —</option>
        <optgroup label="Clients">${DB.clients.map((k) => `<option value="client:${k.id}" ${owner === 'client:' + k.id ? 'selected' : ''}>${esc(k.org)}</option>`).join('')}</optgroup>
        <optgroup label="Prospects">${DB.prospects.map((p) => `<option value="prospect:${p.id}" ${owner === 'prospect:' + p.id ? 'selected' : ''}>${esc(p.org)}</option>`).join('')}</optgroup></select></label>
    </form>
    <div class="preview card" style="margin:0">
      <div class="pbar"><span>●</span><span>●</span><span>●</span><em id="pUrl"></em>
        <div style="margin-left:auto;display:flex;gap:6px"><button class="btn sm" data-dev="100%">🖥</button><button class="btn sm ghost" data-dev="390px">📱</button></div></div>
      <div class="pwrap"><iframe id="pFrame"></iframe></div>
    </div>
  </div>`;
};

Views.agent = () => `
  <div class="top"><div><h1>🤖 Agent de prospection</h1><p>Choisissez une zone : l'agent recense les commerces, récupère leurs coordonnées, audite leur site et ajoute les meilleurs prospects dans l'onglet Prospects.</p></div></div>
  <div class="row2">
    <div class="card"><h3>Nouvelle mission</h3>
      <form id="agentForm"><div class="fgrid">
        <label>Ville<select name="city">${Agent.CITIES.map((c) => `<option>${c}</option>`).join('')}</select></label>
        <label>Rayon<select name="radius"><option value="5">Ville seule</option><option value="10" selected>+ 10 km</option><option value="20">+ 20 km</option></select></label>
        <label>Nombre de commerces à analyser<select name="count"><option>20</option><option selected>50</option><option>100</option></select></label>
        <label>Signature des messages<input name="sender" value="L'équipe Vitrio"></label>
      </div>
      <label>Types de commerces <a href="#" id="allAct" style="color:var(--acc2);margin-left:8px">tout cocher / décocher</a></label>
      <div class="chips">${Agent.ALL.map((a) => `<label class="chip"><input type="checkbox" name="act" value="${a}" checked> ${Generator.icon(a)} ${a}</label>`).join('')}</div>
      <label style="display:flex;gap:8px;align-items:center;color:var(--txt);margin-top:10px"><input type="checkbox" name="includeOk" style="width:auto"> Inclure aussi les commerces qui ont déjà un bon site</label>
      <button class="btn" id="runAgent" type="submit">▶ Lancer l'agent</button></form>
    </div>
    <div class="card"><h3>Journal</h3><div class="log" id="agentLog"><p>En attente d'une mission…</p></div>
      <p style="color:var(--mut);font-size:12px;margin-top:10px">Démo : les commerces trouvés sont fictifs. En production, l'agent interroge Google Places / API SIRENE et audite réellement chaque site.</p></div>
  </div>
  <div class="card"><h3>Missions précédentes</h3>
    ${DB.runs.length ? `<table><tr><th>Date</th><th>Zone</th><th>Analysés</th><th>Prospects ajoutés</th></tr>${DB.runs.map((r) => `<tr><td>${fdate(r.d)}</td><td>${esc(r.zone)}</td><td>${r.scanned}</td><td><b>${r.added}</b></td></tr>`).join('')}</table>` : '<p style="color:var(--mut)">Aucune mission pour l\'instant.</p>'}
  </div>`;

let pf = { q: '', stage: '', web: '', act: '' };
Views.prospects = () => {
  const list = DB.prospects.filter((p) => (!pf.stage || p.stage === pf.stage) && (!pf.web || p.web === pf.web) && (!pf.act || p.activity === pf.act)
    && `${p.org} ${p.name} ${p.city} ${p.email}`.toLowerCase().includes(pf.q.toLowerCase()));
  const sel = (id, all, arr, v) => `<select id="${id}"><option value="">${all}</option>${arr.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `
  <div class="top"><div><h1>Prospects</h1><p>${DB.prospects.length} commerces à convertir · ${DB.prospects.filter((p) => p.stage === 'todo').length} à contacter</p></div>
    <div style="display:flex;gap:10px"><button class="btn ghost" id="pCsv">⬇ Export CSV</button><button class="btn ghost" id="pNew">+ Ajouter</button><a href="#agent" class="btn">🤖 Trouver des prospects</a></div></div>
  <div class="tools">
    <input id="pq" placeholder="Rechercher…" value="${esc(pf.q)}">
    ${sel('pst', 'Toutes les étapes', STAGES.map((s) => [s.id, s.label]), pf.stage)}
    ${sel('pweb', 'Tous les sites', Object.entries(WEB_STATES).map(([k, v]) => [k, v.label]), pf.web)}
    ${sel('pact', 'Toutes activités', Agent.ALL.map((a) => [a, a]), pf.act)}
  </div>
  <div class="card" style="padding:6px 10px;overflow:auto"><table><tr><th>Commerce</th><th>Contact</th><th>Site actuel</th><th>Score</th><th>Étape</th><th></th></tr>
  ${list.length ? list.map((p) => `<tr class="click" data-prospect="${p.id}">
    <td>${Generator.icon(p.activity)} <b>${esc(p.org)}</b><br><small style="color:var(--mut)">${esc(p.activity)} · ${esc(p.city)}</small></td>
    <td>${esc(p.name)}<br><small style="color:var(--mut)">${esc(p.phone)}${p.email ? ' · ' + esc(p.email) : ''}</small></td>
    <td>${webTag(p.web)}</td><td>${scoreBadge(p.score)}</td>
    <td><select data-stage="${p.id}" style="max-width:170px">${STAGES.map((s) => `<option value="${s.id}" ${s.id === p.stage ? 'selected' : ''}>${s.label}</option>`).join('')}</select></td>
    <td style="white-space:nowrap"><button class="btn ghost sm" data-pview="${p.id}" title="Maquette">👁</button> <button class="btn ok sm" data-convert="${p.id}">✓ Client</button></td></tr>`).join('')
    : `<tr><td colspan="6" class="empty">Aucun prospect. <a href="#agent" style="color:var(--acc2)">Lancez l'agent →</a></td></tr>`}
  </table></div>`;
};

Views.pipeline = () => `
  <div class="top"><div><h1>Pipeline</h1><p>Glissez un prospect d'une étape à l'autre. Déposez-le dans « Client ✓ » pour le convertir.</p></div></div>
  <div class="kanban">${STAGES.map((s) => `<div class="col" data-col="${s.id}"><h4><span>${s.label}</span><span>${DB.prospects.filter((p) => p.stage === s.id).length}</span></h4>
    ${DB.prospects.filter((p) => p.stage === s.id).map((p) => `<div class="deal" draggable="true" data-deal="${p.id}"><div>${esc(p.org)}</div><small>${esc(p.activity)} · ${esc(p.city)}</small><div style="margin-top:6px">${webTag(p.web)} ${scoreBadge(p.score)}</div></div>`).join('')}
  </div>`).join('')}
  <div class="col won" data-col="client"><h4><span>Client ✓</span><span>${DB.clients.length}</span></h4><p style="color:var(--mut);font-size:13px">Déposez ici pour choisir la formule (abonnement ou paiement unique).</p></div></div>`;

let cf = { status: '', mode: '', q: '' };
Views.clients = () => {
  const list = DB.clients.filter((k) => (!cf.status || (cf.status === 'on' ? k.active : !k.active)) && (!cf.mode || k.mode === cf.mode)
    && `${k.org} ${k.name} ${k.city}`.toLowerCase().includes(cf.q.toLowerCase()));
  const mrr = DB.clients.reduce((a, k) => a + monthly(k), 0);
  const btn = (key, v, l) => `<button class="btn sm ${cf[key] === v ? '' : 'ghost'}" data-cf="${key}:${v}">${l}</button>`;
  return `
  <div class="top"><div><h1>Clients</h1><p>${DB.clients.length} clients · revenu récurrent ${eur(mrr)}/mois</p></div>
    <div style="display:flex;gap:10px"><button class="btn ghost" id="cCsv">⬇ Export CSV</button><button class="btn" id="cNew">+ Nouveau client</button></div></div>
  <div class="kpis">
    <div class="kpi"><small>Actifs</small><b style="color:var(--ok)">${DB.clients.filter((k) => k.active).length}</b></div>
    <div class="kpi"><small>Désactivés</small><b style="color:var(--bad)">${DB.clients.filter((k) => !k.active).length}</b></div>
    <div class="kpi"><small>Abonnements</small><b>${DB.clients.filter((k) => k.mode === 'abonnement').length}</b><em>${eur(mrr)}/mois</em></div>
    <div class="kpi"><small>Paiements uniques</small><b>${DB.clients.filter((k) => k.mode === 'unique').length}</b><em>${eur(DB.clients.filter((k) => k.mode === 'unique').reduce((a, k) => a + k.price, 0))} encaissés</em></div>
  </div>
  <div class="tools"><input id="cq" placeholder="Rechercher un client…" value="${esc(cf.q)}">
    ${btn('status', '', 'Tous')}${btn('status', 'on', '● Actifs')}${btn('status', 'off', '○ Désactivés')}
    <span style="width:12px"></span>${btn('mode', '', 'Toutes formules')}${btn('mode', 'abonnement', 'Abonnement')}${btn('mode', 'unique', 'Paiement unique')}</div>
  <div class="card" style="padding:6px 10px;overflow:auto"><table><tr><th>Client</th><th>Formule</th><th>Montant</th><th>Prochaine échéance</th><th>Site</th><th>Statut</th><th>🔔 Notif.</th></tr>
  ${list.length ? list.map((k) => { const s = siteOf('client', k.id); const o = offerById(k.offerId); const n = k.nextDue ? daysTo(k.nextDue) : null;
    return `<tr class="click ${k.active ? '' : 'off'}" data-client="${k.id}">
    <td>${Generator.icon(k.activity)} <b>${esc(k.org)}</b><br><small style="color:var(--mut)">${esc(k.name)} · ${esc(k.city)}</small></td>
    <td>${esc(o?.name || '—')}<br>${modeTag(k.mode)}</td>
    <td><b>${eur(k.price)}</b>${k.mode === 'abonnement' ? `<small style="color:var(--mut)">/${k.period}</small>` : ''}</td>
    <td>${k.mode === 'abonnement' ? `${fdate(k.nextDue)}${k.active && n !== null && n <= 7 ? `<br>${tag(n < 0 ? `en retard ${-n} j` : `dans ${n} j`, n < 0 ? 'bad' : 'warn')}` : ''}` : '<small style="color:var(--mut)">Payé ✓</small>'}</td>
    <td>${s ? `<a href="#builder/${s.id}" class="lnk">${s.status === 'En ligne' ? '🌐' : '⏸'} ${siteUrl(s)}</a>` : '—'}</td>
    <td class="stop">${sw(k.active, `data-active="${k.id}"`, 'Activer / désactiver le client')} <small>${k.active ? 'Actif' : 'Désactivé'}</small></td>
    <td class="stop">${sw(k.notif, `data-notif="${k.id}"`, 'Notifications')}</td></tr>`; }).join('')
    : '<tr><td colspan="7" class="empty">Aucun client.</td></tr>'}
  </table></div>`;
};

Views.offers = () => `
  <div class="top"><div><h1>Offres</h1><p>Vos formules de vente : abonnement (mensuel ou annuel) ou paiement unique.</p></div><button class="btn" id="oNew">+ Nouvelle offre</button></div>
  <div class="price" style="max-width:none">${DB.offers.map((o) => `<div class="plan">
    <div style="display:flex;justify-content:space-between">${modeTag(o.mode)}<small style="color:var(--mut)">${DB.clients.filter((k) => k.offerId === o.id).length} client(s)</small></div>
    <h3 style="margin-top:12px">${esc(o.name)}</h3><div class="p">${eur(o.price)}<small>${o.mode === 'abonnement' ? '/' + o.period : ' une fois'}</small></div>
    <p style="color:var(--mut);min-height:48px">${esc(o.desc)}</p>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn ghost sm" data-oedit="${o.id}">Modifier</button><button class="btn ghost sm" data-odel="${o.id}" style="color:var(--bad)">Supprimer</button></div></div>`).join('')}</div>`;

/* ============ ACTIONS ============ */
function convertModal(pid) {
  const p = DB.prospects.find((x) => x.id === pid); if (!p) return;
  openModal(`<h2>Convertir ${esc(p.org)} en client</h2>
    <form id="convForm"><p style="color:var(--mut);margin-bottom:12px">Choisissez la formule vendue :</p>
    <div class="offers">${DB.offers.map((o, i) => `<label class="ofr"><input type="radio" name="offer" value="${o.id}" ${i === 1 ? 'checked' : ''}><div><b>${esc(o.name)}</b> ${modeTag(o.mode)}<br><small>${esc(o.desc)}</small></div><b>${priceLabel(o)}</b></label>`).join('')}</div>
    <div class="fgrid" style="margin-top:12px"><label>Prix négocié (€)<input name="price" type="number" placeholder="Prix de l'offre"></label><label>Date de début<input name="since" type="date" value="${today()}"></label></div>
    <label style="display:flex;gap:8px;align-items:center;color:var(--txt)"><input type="checkbox" name="notif" checked style="width:auto"> Activer les notifications (échéances, retards de paiement)</label>
    <p style="color:var(--mut);font-size:13px">Le site sera publié automatiquement.</p>
    <div class="mfoot"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn ok">✓ Convertir</button></div></form>`);
  $('#convForm').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target); const o = offerById(f.get('offer'));
    const price = +f.get('price') || o.price, since = f.get('since') || today();
    const k = { id: uid('k'), org: p.org, name: p.name, activity: p.activity, city: p.city, phone: p.phone, email: p.email, address: p.address,
      offerId: o.id, mode: o.mode, price, period: o.period, since, nextDue: o.mode === 'abonnement' ? addMonths(since, o.period === 'an' ? 12 : 1) : '',
      active: true, notif: f.has('notif'), paid: o.mode === 'unique' ? price : 0,
      history: [{ t: `Devenu client — ${o.name} (${o.mode === 'abonnement' ? `${eur(price)}/${o.period}` : `${eur(price)} paiement unique`})`, d: today() }, ...p.history] };
    DB.clients.unshift(k);
    let s = siteOf('prospect', p.id);
    if (!s) { s = { id: uid('s'), ...prospectSite(p), visits: 0, createdAt: today() }; DB.sites.push(s); }
    Object.assign(s, { ownerType: 'client', ownerId: k.id, status: 'En ligne' });
    DB.prospects = DB.prospects.filter((x) => x.id !== p.id);
    save(); closeModal(); closeDrawer(); render(); toast(`🎉 ${p.org} est maintenant client, site publié`);
  };
}

function prospectDrawer(id) {
  const p = DB.prospects.find((x) => x.id === id); if (!p) return;
  const s = siteOf('prospect', id);
  $('#drawer').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:start"><div><h2>${Generator.icon(p.activity)} ${esc(p.org)}</h2><p style="color:var(--mut)">${esc(p.activity)} · ${esc(p.address)}</p></div><button class="btn ghost sm" id="dClose">✕</button></div>
    <div style="margin:12px 0;display:flex;gap:8px;align-items:center">${webTag(p.web)} Score ${scoreBadge(p.score)} ${tag(STAGES.find((x) => x.id === p.stage).label)}</div>
    <div class="card"><p>👤 ${esc(p.name)} (gérant·e)</p><p>📞 ${esc(p.phone)}</p><p>✉️ ${esc(p.email) || '—'}</p><p>🌐 ${p.webUrl ? esc(p.webUrl) : 'pas de site'}</p></div>
    <h3>Pourquoi ce prospect</h3><ul class="why2">${p.signals.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0"><button class="btn ok" id="dConv">✓ Convertir en client</button><button class="btn ghost" id="dView">👁 Maquette</button><button class="btn ghost" id="dEdit">✏️ ${s ? 'Modifier' : 'Personnaliser'} la maquette</button></div>
    <details open><summary style="cursor:pointer;color:var(--acc2)">Message d'approche</summary>
      <pre class="msg"><b>Objet :</b> ${esc(p.message.subject)}\n\n${esc(p.message.body)}</pre>
      ${p.message.followups.map((f) => `<pre class="msg"><b>Relance J+${f.day} :</b> ${esc(f.text)}</pre>`).join('')}
      <button class="btn ghost sm" id="dCopy">📋 Copier le message</button></details>
    <h3 style="margin-top:18px">Ajouter une note</h3>
    <form id="actForm" style="display:flex;gap:8px;margin:8px 0"><select name="k" style="max-width:110px"><option>Note</option><option>Appel</option><option>E-mail</option><option>Visite</option></select><input name="t" placeholder="Décrire…" required><button class="btn sm">OK</button></form>
    <div class="tl">${p.history.map((a) => `<div>${esc(a.t)}<small>${fdate(a.d)}</small></div>`).join('')}</div>
    <button class="btn ghost sm" id="dDel" style="margin-top:20px;color:var(--bad)">Supprimer le prospect</button>`;
  $('#drawer').classList.add('on');
  $('#dClose').onclick = closeDrawer;
  $('#dConv').onclick = () => convertModal(id);
  $('#dView').onclick = () => previewModal(s || prospectSite(p), p.org);
  $('#dEdit').onclick = () => {
    if (s) { location.hash = `#builder/${s.id}`; return; }
    draft = { ...prospectSite(p), tagline: '', about: '', ownerType: 'prospect', ownerId: p.id }; closeDrawer();
    location.hash === '#builder' ? render() : (location.hash = '#builder');
  };
  $('#dCopy').onclick = () => { navigator.clipboard?.writeText(`${p.message.subject}\n\n${p.message.body}`); toast('Message copié'); };
  $('#actForm').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); p.history.unshift({ t: `${f.get('k')} : ${f.get('t')}`, d: today() }); save(); prospectDrawer(id); };
  $('#dDel').onclick = () => { if (confirm('Supprimer ce prospect ?')) { DB.prospects = DB.prospects.filter((x) => x.id !== id); save(); closeDrawer(); render(); } };
}

function setActive(k, on) {
  k.active = on;
  const s = siteOf('client', k.id); if (s) s.status = on ? 'En ligne' : 'Suspendu';
  k.history.unshift({ t: on ? 'Client réactivé — site remis en ligne' : 'Client désactivé — site suspendu', d: today() });
  save();
}

function clientDrawer(id) {
  const k = DB.clients.find((x) => x.id === id); if (!k) return;
  const s = siteOf('client', id);
  $('#drawer').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:start"><div><h2>${Generator.icon(k.activity)} ${esc(k.org)}</h2><p style="color:var(--mut)">${esc(k.name)} · ${esc(k.city)}</p></div><button class="btn ghost sm" id="dClose">✕</button></div>
    <div class="card" style="margin-top:14px">
      <div class="rowsw"><span>Statut du client</span>${sw(k.active, 'id="dAct"', 'Actif')}<b style="color:${k.active ? 'var(--ok)' : 'var(--bad)'}">${k.active ? 'Actif' : 'Désactivé'}</b></div>
      <div class="rowsw"><span>Notifications</span>${sw(k.notif, 'id="dNotif"', 'Notifications')}<b>${k.notif ? 'Activées' : 'Coupées'}</b></div>
    </div>
    <div class="card"><p>📞 ${esc(k.phone) || '—'}</p><p>✉️ ${esc(k.email) || '—'}</p>
      <p>🌐 ${s ? `<a class="lnk" href="#builder/${s.id}">${siteUrl(s)}</a> ${tag(s.status, s.status === 'En ligne' ? 'ok' : 'bad')}` : '—'}</p></div>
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
  $('#dAct').onchange = (e) => { setActive(k, e.target.checked); re(); toast(k.active ? 'Client réactivé' : 'Client désactivé, site suspendu'); };
  $('#dNotif').onchange = (e) => { k.notif = e.target.checked; save(); re(); };
  $('#offForm').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target); const o = offerById(f.get('offer'));
    const changed = o.id !== k.offerId;
    Object.assign(k, { offerId: o.id, mode: o.mode, period: o.period, price: changed ? o.price : +f.get('price') || o.price, since: f.get('since') });
    if (k.mode === 'abonnement' && !k.nextDue) k.nextDue = addMonths(today(), o.period === 'an' ? 12 : 1);
    if (k.mode === 'unique') { k.nextDue = ''; k.paid = Math.max(k.paid, k.price); }
    if (changed) k.history.unshift({ t: `Changement de formule : ${o.name}`, d: today() });
    save(); re(); toast('Formule enregistrée');
  };
  const paid = $('#dPaid'); if (paid) paid.onclick = () => {
    k.paid += k.price; k.nextDue = addMonths(k.nextDue || today(), k.period === 'an' ? 12 : 1);
    k.history.unshift({ t: `Paiement reçu : ${eur(k.price)}`, d: today() });
    if (!k.active) setActive(k, true);
    save(); re(); toast('Paiement enregistré, échéance repoussée');
  };
  $('#actForm').onsubmit = (e) => { e.preventDefault(); k.history.unshift({ t: new FormData(e.target).get('t'), d: today() }); save(); clientDrawer(id); };
  $('#dDel').onclick = () => { if (confirm('Supprimer ce client ?')) { DB.clients = DB.clients.filter((x) => x.id !== id); const st = siteOf('client', id); if (st) { st.ownerType = ''; st.status = 'Suspendu'; } save(); closeDrawer(); render(); } };
}

function previewModal(site, title) {
  openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0">Maquette — ${esc(title)}</h2><button class="btn ghost sm" data-close>✕</button></div>
    <iframe srcdoc="${esc(Generator.build(site))}" style="width:100%;height:70vh;border:0;border-radius:10px;background:#fff"></iframe>`, true);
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
  ], (f) => {
    const data = { ...f, price: +f.price, period: f.mode === 'abonnement' ? f.period : '' };
    if (o) Object.assign(o, data); else DB.offers.push({ id: uid('o'), ...data });
    toast('Offre enregistrée');
  });
}

function bind(view) {
  $$('[data-prospect]').forEach((el) => (el.onclick = () => prospectDrawer(el.dataset.prospect)));
  $$('[data-goclient]').forEach((el) => (el.onclick = () => { location.hash = '#clients'; setTimeout(() => clientDrawer(el.dataset.goclient), 50); }));

  if (view === 'sites') {
    $$('[data-dl]').forEach((b) => (b.onclick = () => { const s = DB.sites.find((x) => x.id === b.dataset.dl); download(`${slugify(s.name)}.html`, Generator.build(s), 'text/html'); }));
    $$('[data-del]').forEach((b) => (b.onclick = () => { if (confirm('Supprimer ce site ?')) { DB.sites = DB.sites.filter((x) => x.id !== b.dataset.del); save(); render(); } }));
  }

  if (view === 'builder') {
    const form = $('#bForm'), frame = $('#pFrame');
    const read = () => {
      const f = new FormData(form); const [ot, oi] = (f.get('owner') || ':').split(':');
      Object.assign(draft, { name: f.get('name'), activity: f.get('activity'), city: f.get('city'), phone: f.get('phone'), email: f.get('email'), address: f.get('address'),
        tagline: f.get('tagline'), about: f.get('about'), style: f.get('style'), color: f.get('color'), sections: f.getAll('sec'), ownerType: ot, ownerId: oi });
      frame.srcdoc = Generator.build(draft); $('#pUrl').textContent = siteUrl(draft);
    };
    form.oninput = read; form.onchange = read; read();
    $$('[data-dev]').forEach((b) => (b.onclick = () => { frame.style.width = b.dataset.dev; $$('[data-dev]').forEach((x) => x.classList.toggle('ghost', x !== b)); }));
    const persist = (publish) => {
      read();
      if (!draft.name.trim()) return toast('Le nom est obligatoire');
      let s = draft.id && DB.sites.find((x) => x.id === draft.id);
      if (!s) { s = { id: uid('s'), visits: 0, createdAt: today() }; DB.sites.push(s); }
      const client = draft.ownerType === 'client' && DB.clients.find((k) => k.id === draft.ownerId);
      const status = publish ? (client && !client.active ? 'Suspendu' : 'En ligne') : (s.status || (draft.ownerType === 'prospect' ? 'Maquette' : 'Brouillon'));
      Object.assign(s, draft, { id: s.id, visits: s.visits, createdAt: s.createdAt, status });
      const owner = client || (draft.ownerType === 'prospect' && DB.prospects.find((p) => p.id === draft.ownerId));
      if (owner) owner.history.unshift({ t: publish ? `Site publié : ${siteUrl(s)}` : 'Maquette du site enregistrée', d: today() });
      save(); draft = null;
      toast(publish ? (status === 'Suspendu' ? 'Client désactivé : site enregistré mais suspendu' : `🚀 Publié sur ${siteUrl(s)} (simulation)`) : 'Site enregistré');
      location.hash = '#sites';
    };
    $('#bSave').onclick = () => persist(false);
    $('#bPub').onclick = () => persist(true);
    $('#bDl').onclick = () => { read(); download(`${slugify(draft.name)}.html`, Generator.build(draft), 'text/html'); };
    $('#bFull').onclick = () => { read(); window.open(URL.createObjectURL(new Blob([Generator.build(draft)], { type: 'text/html' }))); };
  }

  if (view === 'agent') {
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
      const html = log.innerHTML; render(); $('#agentLog').innerHTML = html + `<p><a href="#prospects" style="color:var(--acc2)">→ Voir les ${results.length} nouveaux prospects</a></p>`;
      toast(`${results.length} prospects ajoutés`); refreshBell();
    };
  }

  if (view === 'prospects') {
    $('#pq').oninput = (e) => { pf.q = e.target.value; render(); const i = $('#pq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    [['#pst', 'stage'], ['#pweb', 'web'], ['#pact', 'act']].forEach(([s, k]) => ($(s).onchange = (e) => { pf[k] = e.target.value; render(); }));
    $$('[data-stage]').forEach((s) => { s.onclick = (e) => e.stopPropagation(); s.onchange = () => { const p = DB.prospects.find((x) => x.id === s.dataset.stage); p.stage = s.value; p.history.unshift({ t: `Étape : ${STAGES.find((x) => x.id === s.value).label}`, d: today() }); save(); toast('Étape mise à jour'); }; });
    $$('[data-pview]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const p = DB.prospects.find((x) => x.id === b.dataset.pview); previewModal(siteOf('prospect', p.id) || prospectSite(p), p.org); }));
    $$('[data-convert]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); convertModal(b.dataset.convert); }));
    $('#pCsv').onclick = () => csv('prospects.csv', [['Commerce', 'Activité', 'Ville', 'Adresse', 'Gérant', 'Téléphone', 'Email', 'Site actuel', 'Score', 'Étape'],
      ...DB.prospects.map((p) => [p.org, p.activity, p.city, p.address, p.name, p.phone, p.email, WEB_STATES[p.web].label, p.score, STAGES.find((s) => s.id === p.stage).label])]);
    $('#pNew').onclick = () => formModal('Ajouter un prospect', [
      { name: 'org', label: 'Commerce', req: true }, { name: 'activity', label: 'Activité', options: Agent.ALL }, { name: 'name', label: 'Gérant·e' }, { name: 'city', label: 'Ville', req: true },
      { name: 'phone', label: 'Téléphone' }, { name: 'email', label: 'E-mail', type: 'email' }, { name: 'web', label: 'Site actuel', options: Object.entries(WEB_STATES).map(([v, o]) => ({ v, l: o.label })) }, { name: 'address', label: 'Adresse' }
    ], (f) => {
      const p = { id: uid('p'), ...f, stage: 'todo', score: 60, signals: [WEB_STATES[f.web].label], createdAt: today(), style: 'Moderne', color: '#7c5cff', history: [{ t: 'Ajouté manuellement', d: today() }] };
      p.message = { subject: `${p.org} : une maquette de votre futur site`, body: `Bonjour,\n\nJ'ai préparé une maquette de site pour ${p.org}…`, followups: [] };
      DB.prospects.unshift(p); toast('Prospect ajouté');
    });
  }

  if (view === 'pipeline') {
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

  if (view === 'clients') {
    $('#cq').oninput = (e) => { cf.q = e.target.value; render(); const i = $('#cq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    $$('[data-cf]').forEach((b) => (b.onclick = () => { const [k, v] = b.dataset.cf.split(':'); cf[k] = v; render(); }));
    $$('[data-client]').forEach((r) => (r.onclick = (e) => { if (!e.target.closest('.stop,a')) clientDrawer(r.dataset.client); }));
    $$('[data-active]').forEach((c) => (c.onchange = () => { const k = DB.clients.find((x) => x.id === c.dataset.active); setActive(k, c.checked); render(); toast(k.active ? `${k.org} réactivé` : `${k.org} désactivé, site suspendu`); }));
    $$('[data-notif]').forEach((c) => (c.onchange = () => { const k = DB.clients.find((x) => x.id === c.dataset.notif); k.notif = c.checked; save(); refreshBell(); toast(`Notifications ${k.notif ? 'activées' : 'coupées'} pour ${k.org}`); }));
    $('#cCsv').onclick = () => csv('clients.csv', [['Commerce', 'Gérant', 'Ville', 'Téléphone', 'Email', 'Offre', 'Mode', 'Prix', 'Période', 'Depuis', 'Prochaine échéance', 'Statut', 'Notifications'],
      ...DB.clients.map((k) => [k.org, k.name, k.city, k.phone, k.email, offerById(k.offerId)?.name, k.mode, k.price, k.period, k.since, k.nextDue, k.active ? 'Actif' : 'Désactivé', k.notif ? 'Oui' : 'Non'])]);
    $('#cNew').onclick = () => formModal('Nouveau client', [
      { name: 'org', label: 'Commerce', req: true }, { name: 'activity', label: 'Activité', options: Agent.ALL }, { name: 'name', label: 'Gérant·e' }, { name: 'city', label: 'Ville' },
      { name: 'phone', label: 'Téléphone' }, { name: 'email', label: 'E-mail', type: 'email' }, { name: 'offerId', label: 'Offre', full: true, options: DB.offers.map((o) => ({ v: o.id, l: `${o.name} — ${priceLabel(o)}` })) }
    ], (f) => {
      const o = offerById(f.offerId);
      DB.clients.unshift({ id: uid('k'), ...f, mode: o.mode, price: o.price, period: o.period, since: today(), nextDue: o.mode === 'abonnement' ? addMonths(today(), o.period === 'an' ? 12 : 1) : '',
        active: true, notif: true, paid: o.mode === 'unique' ? o.price : 0, history: [{ t: `Devenu client — ${o.name}`, d: today() }] });
      toast('Client ajouté');
    });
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
function render() {
  const [v, param] = (location.hash.slice(1) || 'dashboard').split('/');
  const view = Views[v] ? v : 'dashboard';
  $('#view').innerHTML = Views[view](param);
  $$('.side a[data-v]').forEach((a) => a.classList.toggle('on', a.dataset.v === view));
  $('#navP').textContent = DB.prospects.length; $('#navK').textContent = DB.clients.length;
  bind(view, param); refreshBell();
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('#bell').onclick = (e) => { e.preventDefault(); showNotifs(); };
$('#reset').onclick = (e) => { e.preventDefault(); if (confirm('Réinitialiser toutes les données de démo ?')) { localStorage.removeItem(STORE_KEY); DB = seed(); draft = null; render(); toast('Démo réinitialisée'); } };
render();
