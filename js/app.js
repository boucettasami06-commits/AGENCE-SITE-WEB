// Vitrio — application (SPA vanilla JS)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const fdate = (s) => new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const initials = (n) => String(n || '?').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const today = () => new Date().toISOString().slice(0, 10);
const contactById = (id) => DB.contacts.find((c) => c.id === id);
const siteUrl = (s) => `${slugify(s.name)}.vitrio.site`;
const SECTIONS = [['services', 'Services'], ['about', 'À propos'], ['reviews', 'Avis clients'], ['contact', 'Contact']];

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}
function openModal(html, wide) { $('#mbox').style.maxWidth = wide ? '1100px' : ''; $('#mbox').innerHTML = html; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
function closeDrawer() { $('#drawer').classList.remove('on'); }
function download(name, content, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click();
}

const statusTag = (s) => {
  const m = { 'En ligne': 'ok', 'Brouillon': 'warn', 'Client': 'ok', 'Prospect': 'warn', 'Partenaire': 'cy', 'À valider': 'warn', 'Ajouté au CRM': 'ok', 'Écarté': 'bad',
    'Aucun': 'bad', 'Facebook seul': 'bad', 'Obsolète': 'warn', 'Correct': 'ok' };
  return `<span class="tag ${m[s] ?? ''}">${esc(s)}</span>`;
};
const scoreColor = (s) => (s >= 70 ? 'var(--ok)' : s >= 50 ? 'var(--warn)' : 'var(--bad)');

/* ================= VUES ================= */
const Views = {};

Views.dashboard = () => {
  const online = DB.sites.filter((s) => s.status === 'En ligne').length;
  const visits = DB.sites.reduce((a, s) => a + (s.visits || 0), 0);
  const pipe = DB.deals.filter((d) => !['won', 'lost'].includes(d.stage)).reduce((a, d) => a + d.value, 0);
  const won = DB.deals.filter((d) => d.stage === 'won').reduce((a, d) => a + d.value, 0);
  const months = ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  const vals = [2, 4, 3, 6, 9, 12 + DB.sites.length];
  const max = Math.max(...vals);
  return `
  <div class="top"><div><h1>Bonjour 👋</h1><p>Vue d'ensemble de votre agence</p></div>
    <div style="display:flex;gap:10px"><a href="#builder" class="btn ghost">+ Nouveau site</a><a href="#agent" class="btn">🤖 Lancer l'agent</a></div></div>
  <div class="kpis">
    <div class="kpi"><small>Sites créés</small><b>${DB.sites.length}</b><em>${online} en ligne</em></div>
    <div class="kpi"><small>Visites (30 j)</small><b>${visits.toLocaleString('fr-FR')}</b><em>▲ 24 %</em></div>
    <div class="kpi"><small>CA gagné</small><b>${eur(won)}</b><em>${DB.deals.filter((d) => d.stage === 'won').length} ventes</em></div>
    <div class="kpi"><small>Pipeline ouvert</small><b>${eur(pipe)}</b><em>${DB.deals.filter((d) => !['won', 'lost'].includes(d.stage)).length} opportunités</em></div>
    <div class="kpi"><small>Prospects IA</small><b>${DB.prospects.length}</b><em>${DB.prospects.filter((p) => p.status === 'Ajouté au CRM').length} ajoutés au CRM</em></div>
  </div>
  <div class="row2">
    <div class="card"><h3>Sites générés par mois</h3>
      <div class="chart" style="margin-bottom:24px">${vals.map((v, i) => `<div style="height:${(v / max) * 100}%" title="${v}"><span>${months[i]}</span></div>`).join('')}</div></div>
    <div class="card"><h3>Derniers sites</h3>
      ${DB.sites.slice(-4).reverse().map((s) => `<a href="#builder/${s.id}" style="display:block;padding:10px 0;border-bottom:1px solid var(--line)"><b>${Generator.icon(s.activity)} ${esc(s.name)}</b> ${statusTag(s.status)}<br><small style="color:var(--mut)">${esc(s.activity)} · ${esc(s.city)}</small></a>`).join('')}</div>
  </div>
  <div class="card"><h3>Activité récente du CRM</h3>
    <table>${DB.contacts.flatMap((c) => c.activities.map((a) => ({ ...a, c }))).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 6)
      .map((a) => `<tr class="click" data-contact="${a.c.id}"><td><span class="avatar">${initials(a.c.name)}</span>${esc(a.c.name)}</td><td>${esc(a.t)}</td><td style="color:var(--mut)">${fdate(a.d)}</td></tr>`).join('')}</table></div>`;
};

Views.sites = () => `
  <div class="top"><div><h1>Mes sites</h1><p>${DB.sites.length} sites · ${DB.sites.filter((s) => s.status === 'En ligne').length} en ligne</p></div><a href="#builder" class="btn">+ Générer un site</a></div>
  ${DB.sites.length ? `<div class="ev">${DB.sites.map((s) => `<div class="evc">
    <div class="thumb"><iframe srcdoc="${esc(Generator.build(s))}" loading="lazy" tabindex="-1"></iframe></div>
    <div class="bd2"><div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(s.name)}</b>${statusTag(s.status)}</div>
      <small>${Generator.icon(s.activity)} ${esc(s.activity)} · ${esc(s.city)} · ${s.status === 'En ligne' ? `🌐 ${siteUrl(s)}` : 'non publié'}</small>
      <div style="display:flex;gap:8px;margin-top:12px"><a class="btn sm" href="#builder/${s.id}">Modifier</a><button class="btn ghost sm" data-dl="${s.id}">⬇ HTML</button><button class="btn ghost sm" data-del="${s.id}" style="color:var(--bad)">Supprimer</button></div>
    </div></div>`).join('')}</div>` : '<div class="card empty">Aucun site. Générez votre premier site en 60 secondes.</div>'}`;

let draft = null;
Views.builder = (id) => {
  const existing = id && DB.sites.find((s) => s.id === id);
  draft = existing ? { ...existing, sections: [...existing.sections] } : (draft && !draft.id ? draft
    : { name: 'Ma Boulangerie', activity: 'Boulangerie', city: 'Lyon', phone: '04 00 00 00 00', email: '', tagline: '', about: '', style: 'Moderne', color: '#d97706', sections: ['services', 'about', 'reviews', 'contact'], contactId: '' });
  const opt = (arr, sel) => arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${x}</option>`).join('');
  return `
  <div class="top"><div><h1>${existing ? 'Modifier le site' : 'Générateur de site'}</h1><p>Remplissez la fiche : l'aperçu se met à jour en direct.</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn ghost" id="bFull">↗ Plein écran</button><button class="btn ghost" id="bDl">⬇ Télécharger</button>
      <button class="btn ghost" id="bSave">💾 Enregistrer</button><button class="btn ok" id="bPub">🚀 Publier</button></div></div>
  <div class="builder">
    <form class="card" id="bForm" style="margin:0">
      <h3>Entreprise</h3>
      <label>Nom<input name="name" value="${esc(draft.name)}" required></label>
      <div class="fgrid"><label>Activité<select name="activity">${opt(Generator.ACTIVITIES, draft.activity)}</select></label><label>Ville<input name="city" value="${esc(draft.city)}"></label>
      <label>Téléphone<input name="phone" value="${esc(draft.phone)}"></label><label>E-mail<input name="email" value="${esc(draft.email)}"></label></div>
      <label>Slogan (laisser vide = proposé automatiquement)<input name="tagline" value="${esc(draft.tagline)}"></label>
      <label>Texte « À propos »<textarea name="about" rows="3" placeholder="Généré automatiquement si vide">${esc(draft.about)}</textarea></label>
      <h3 style="margin-top:8px">Design</h3>
      <div class="fgrid"><label>Style<select name="style">${opt(Generator.STYLES, draft.style)}</select></label><label>Couleur principale<input type="color" name="color" value="${esc(draft.color)}" style="height:40px;padding:4px"></label></div>
      <h3 style="margin-top:8px">Sections</h3>
      <div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:14px">${SECTIONS.map(([k, l]) => `<label style="display:flex;gap:6px;align-items:center;margin:0;color:var(--txt)"><input type="checkbox" name="sec" value="${k}" ${draft.sections.includes(k) ? 'checked' : ''} style="width:auto"> ${l}</label>`).join('')}</div>
      <label>Client (CRM)<select name="contactId"><option value="">— Aucun —</option>${DB.contacts.map((c) => `<option value="${c.id}" ${c.id === draft.contactId ? 'selected' : ''}>${esc(c.name)} · ${esc(c.org)}</option>`).join('')}</select></label>
    </form>
    <div class="preview card" style="margin:0">
      <div class="pbar"><span>●</span><span>●</span><span>●</span><em id="pUrl">${siteUrl(draft)}</em>
        <div style="margin-left:auto;display:flex;gap:6px"><button class="btn sm" data-dev="100%">🖥</button><button class="btn sm ghost" data-dev="390px">📱</button></div></div>
      <div class="pwrap"><iframe id="pFrame"></iframe></div>
    </div>
  </div>`;
};

let contactFilter = { q: '', type: '' };
Views.contacts = () => {
  const list = DB.contacts.filter((c) =>
    (!contactFilter.type || c.type === contactFilter.type) &&
    (`${c.name} ${c.org} ${c.email} ${c.tags.join(' ')}`.toLowerCase().includes(contactFilter.q.toLowerCase())));
  return `
  <div class="top"><div><h1>Contacts</h1><p>${DB.contacts.length} contacts · clients, prospects et partenaires</p></div>
    <div style="display:flex;gap:10px"><button class="btn ghost" id="exportCsv">⬇ Export CSV</button><button class="btn" id="newContact">+ Nouveau contact</button></div></div>
  <div class="tools">
    <input id="cq" placeholder="Rechercher un nom, une entreprise, un tag…" value="${esc(contactFilter.q)}">
    <select id="ct"><option value="">Tous les types</option>${['Client', 'Prospect', 'Partenaire'].map((t) => `<option ${t === contactFilter.type ? 'selected' : ''}>${t}</option>`).join('')}</select>
  </div>
  <div class="card" style="padding:6px 10px"><table><tr><th>Nom</th><th>Entreprise</th><th>Type</th><th>Site</th><th>Tags</th><th>Source</th></tr>
  ${list.length ? list.map((c) => { const s = DB.sites.find((x) => x.contactId === c.id);
    return `<tr class="click" data-contact="${c.id}"><td><span class="avatar">${initials(c.name)}</span><b>${esc(c.name)}</b></td>
    <td>${esc(c.org)}<br><small style="color:var(--mut)">${esc(c.role)}</small></td><td>${statusTag(c.type)}</td><td>${s ? statusTag(s.status) : '<small style="color:var(--mut)">—</small>'}</td>
    <td>${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</td><td style="color:var(--mut)">${esc(c.source)}</td></tr>`; }).join('')
    : '<tr><td colspan="6" class="empty">Aucun contact ne correspond.</td></tr>'}
  </table></div>`;
};

Views.pipeline = () => {
  const total = (st) => DB.deals.filter((d) => d.stage === st).reduce((a, d) => a + d.value, 0);
  return `
  <div class="top"><div><h1>Pipeline</h1><p>Glissez les cartes d'une colonne à l'autre</p></div><button class="btn" id="newDeal">+ Nouvelle opportunité</button></div>
  <div class="kanban">${STAGES.map((s) => `<div class="col" data-stage="${s.id}"><h4><span>${s.label} · ${DB.deals.filter((d) => d.stage === s.id).length}</span><span>${eur(total(s.id))}</span></h4>
    ${DB.deals.filter((d) => d.stage === s.id).map((d) => { const c = contactById(d.contactId);
      return `<div class="deal" draggable="true" data-deal="${d.id}"><div>${esc(d.title)}</div><small>${c ? esc(c.name) + ' · ' + esc(c.org) : ''}</small><b>${eur(d.value)}</b></div>`; }).join('')}
  </div>`).join('')}</div>`;
};

let agentFilter = 'À valider';
Views.agent = () => {
  const list = DB.prospects.filter((p) => !agentFilter || p.status === agentFilter);
  const opt = (arr, sel) => arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${x}</option>`).join('');
  return `
  <div class="top"><div><h1>🤖 Agent de prospection</h1><p>L'agent trouve des entreprises sans site ou avec un site obsolète, leur prépare une maquette et rédige le message. Vous validez.</p></div></div>
  <div class="row2">
    <div class="card"><h3>1. Mission</h3>
      <form id="agentForm"><div class="fgrid">
        <label>Type d'entreprise<select name="activity">${opt(Generator.ACTIVITIES, 'Restaurant')}</select></label>
        <label>Ville<select name="city">${opt(Agent.CITIES, 'Lyon')}</select></label>
        <label>Nombre de prospects<select name="count">${opt(['10', '20', '30'], '10')}</select></label>
        <label>Signé par<input name="sender" value="L'équipe Vitrio"></label>
      </div>
      <label>Votre offre<input name="offer" value="Site professionnel à partir de 49 €/mois, sans frais de création"></label>
      <label style="display:flex;gap:8px;align-items:center;color:var(--txt)"><input type="checkbox" name="onlyNoSite" style="width:auto"> Uniquement les entreprises sans site</label>
      <button class="btn" id="runAgent" type="submit">▶ Lancer l'agent</button></form>
    </div>
    <div class="card"><h3>Journal de l'agent</h3><div class="log" id="agentLog"><p>En attente d'une mission…</p></div>
      <p style="color:var(--mut);font-size:12px;margin-top:10px">Version de démonstration : les entreprises trouvées sont fictives. La connexion à Google Places / API SIRENE et à un modèle d'IA est l'étape suivante.</p></div>
  </div>
  <div class="card"><div class="top" style="margin-bottom:12px"><h3 style="margin:0">2. Valider les prospects (${DB.prospects.length})</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${['À valider', 'Ajouté au CRM', 'Écarté', ''].map((f) => `<button class="btn sm ${agentFilter === f ? '' : 'ghost'}" data-af="${f}">${f || 'Tous'}</button>`).join('')}
      ${DB.prospects.some((p) => p.status === 'À valider' && p.score >= 70) ? '<button class="btn sm ok" id="bulkAdd">✓ Ajouter tous les ≥ 70</button>' : ''}
    </div></div>
    ${list.length ? list.map((p) => `<div class="prospect"><div class="h">
      <div><span class="avatar">${initials(p.name)}</span><b>${esc(p.org)}</b> — ${esc(p.name)}<br><small style="color:var(--mut);margin-left:44px">${esc(p.activity)} · ${esc(p.address)} · ${esc(p.phone)} · ${esc(p.email)}</small></div>
      <div style="display:flex;gap:8px;align-items:center">Site actuel : ${statusTag(p.web)}<span class="score" style="background:${scoreColor(p.score)}22;color:${scoreColor(p.score)}">${p.score}/100</span>${statusTag(p.status)}</div></div>
      <div class="why">Pourquoi : ${p.signals.map(esc).join(' · ')}</div>
      <details><summary>Voir le message et les relances</summary>
        <pre><b>Objet :</b> ${esc(p.message.subject)}\n\n${esc(p.message.body)}</pre>
        ${p.message.followups.map((f) => `<pre><b>Relance J+${f.day} :</b> ${esc(f.text)}</pre>`).join('')}
      </details>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn sm ghost" data-pview="${p.id}">👁 Voir la maquette</button>
      ${p.status === 'À valider' ? `<button class="btn sm ok" data-padd="${p.id}">✓ Ajouter au CRM + créer le site</button><button class="btn sm ghost" data-pskip="${p.id}">Écarter</button>` : ''}</div>
    </div>`).join('') : '<div class="empty">Aucun prospect ici. Lancez une mission ci-dessus.</div>'}
  </div>`;
};

/* ================= ACTIONS ================= */
const prospectSite = (p) => ({ name: p.org, activity: p.activity, city: p.city, phone: p.phone, email: p.email, address: p.address, style: p.style, color: p.color, sections: ['services', 'about', 'reviews', 'contact'] });

function addProspectToCRM(p) {
  const cid = uid('c');
  DB.contacts.unshift({ id: cid, name: p.name, org: p.org, role: 'Gérant·e', email: p.email, phone: p.phone, type: 'Prospect', tags: ['Agent IA', `Score ${p.score}`], source: 'Agent IA',
    activities: [{ t: `Identifié par l'agent : ${p.signals[0]}`, d: today() }, { t: 'Maquette de site générée', d: today() }, { t: `Message préparé : « ${p.message.subject} »`, d: today() }] });
  DB.sites.push({ id: uid('s'), ...prospectSite(p), status: 'Brouillon', visits: 0, createdAt: today(), contactId: cid });
  DB.deals.push({ id: uid('d'), title: `Site vitrine — ${p.org}`, contactId: cid, value: 990, stage: 'new' });
  p.status = 'Ajouté au CRM';
}

function contactDrawer(id) {
  const c = contactById(id); if (!c) return;
  const deals = DB.deals.filter((d) => d.contactId === id);
  const sites = DB.sites.filter((s) => s.contactId === id);
  $('#drawer').innerHTML = `
    <div style="display:flex;justify-content:space-between"><span class="avatar" style="width:54px;height:54px;font-size:18px">${initials(c.name)}</span><button class="btn ghost sm" id="dClose">✕</button></div>
    <h2 style="margin-top:12px">${esc(c.name)}</h2><p style="color:var(--mut)">${esc(c.role)} · ${esc(c.org)}</p>
    <div style="margin:12px 0">${statusTag(c.type)} ${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</div>
    <div class="card"><p>✉️ ${esc(c.email) || '—'}</p><p>📞 ${esc(c.phone) || '—'}</p><p style="color:var(--mut)">Source : ${esc(c.source)}</p></div>
    <h3>Sites</h3>${sites.length ? sites.map((s) => `<a class="deal" style="display:block" href="#builder/${s.id}">${esc(s.name)} ${statusTag(s.status)}<small>${esc(s.activity)} · ${esc(s.city)}</small></a>`).join('')
      : `<p style="color:var(--mut)">Aucun site. <a href="#builder" id="dNewSite" style="color:var(--acc2)">En générer un →</a></p>`}
    <h3 style="margin-top:18px">Opportunités</h3>${deals.length ? deals.map((d) => `<div class="deal" style="cursor:default">${esc(d.title)}<small>${STAGES.find((s) => s.id === d.stage).label}</small><b>${eur(d.value)}</b></div>`).join('') : '<p style="color:var(--mut)">Aucune.</p>'}
    <h3 style="margin-top:18px">Ajouter une activité</h3>
    <form id="actForm" style="display:flex;gap:8px;margin:8px 0"><select name="k" style="max-width:110px"><option>Note</option><option>Appel</option><option>E-mail</option><option>RDV</option></select><input name="t" placeholder="Décrire…" required><button class="btn sm">OK</button></form>
    <h3 style="margin-top:18px">Historique</h3>
    <div class="tl">${c.activities.length ? c.activities.map((a) => `<div>${esc(a.t)}<small>${fdate(a.d)}</small></div>`).join('') : '<div>Aucune activité<small>—</small></div>'}</div>
    <button class="btn ghost sm" id="delContact" style="margin-top:20px;color:var(--bad)">Supprimer le contact</button>`;
  $('#drawer').classList.add('on');
  $('#dClose').onclick = closeDrawer;
  const ns = $('#dNewSite'); if (ns) ns.onclick = () => { draft = { name: c.org || c.name, activity: 'Restaurant', city: '', phone: c.phone, email: c.email, tagline: '', about: '', style: 'Moderne', color: '#7c5cff', sections: ['services', 'about', 'reviews', 'contact'], contactId: c.id }; };
  $('#actForm').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    c.activities.unshift({ t: `${f.get('k')} : ${f.get('t')}`, d: today() });
    save(); contactDrawer(id); render();
  };
  $('#delContact').onclick = () => {
    if (!confirm('Supprimer ce contact et ses opportunités ?')) return;
    DB.contacts = DB.contacts.filter((x) => x.id !== id); DB.deals = DB.deals.filter((d) => d.contactId !== id);
    DB.sites.forEach((s) => { if (s.contactId === id) s.contactId = ''; });
    save(); closeDrawer(); render(); toast('Contact supprimé');
  };
}

function formModal(title, fields, onSubmit) {
  openModal(`<h2>${title}</h2><form id="mform"><div class="fgrid">${fields.map((f) => `<label ${f.full ? 'style="grid-column:1/-1"' : ''}>${f.label}${
    f.options ? `<select name="${f.name}">${f.options.map((o) => `<option value="${esc(o.v ?? o)}">${esc(o.l ?? o)}</option>`).join('')}</select>`
      : `<input name="${f.name}" type="${f.type || 'text'}" ${f.req ? 'required' : ''} value="${esc(f.val ?? '')}">`}</label>`).join('')}</div>
    <div class="mfoot"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn">Enregistrer</button></div></form>`);
  $('#mform').onsubmit = (e) => { e.preventDefault(); onSubmit(Object.fromEntries(new FormData(e.target))); save(); closeModal(); render(); };
}

function bind(view, param) {
  $$('[data-contact]').forEach((el) => (el.onclick = () => contactDrawer(el.dataset.contact)));

  if (view === 'sites') {
    $$('[data-dl]').forEach((b) => (b.onclick = () => { const s = DB.sites.find((x) => x.id === b.dataset.dl); download(`${slugify(s.name)}.html`, Generator.build(s), 'text/html'); }));
    $$('[data-del]').forEach((b) => (b.onclick = () => { if (confirm('Supprimer ce site ?')) { DB.sites = DB.sites.filter((x) => x.id !== b.dataset.del); save(); render(); } }));
  }

  if (view === 'builder') {
    const form = $('#bForm'), frame = $('#pFrame');
    const read = () => {
      const f = new FormData(form);
      Object.assign(draft, { name: f.get('name'), activity: f.get('activity'), city: f.get('city'), phone: f.get('phone'), email: f.get('email'),
        tagline: f.get('tagline'), about: f.get('about'), style: f.get('style'), color: f.get('color'), sections: f.getAll('sec'), contactId: f.get('contactId') });
      frame.srcdoc = Generator.build(draft); $('#pUrl').textContent = siteUrl(draft);
    };
    form.oninput = read; form.onchange = read; read();
    $$('[data-dev]').forEach((b) => (b.onclick = () => { frame.style.width = b.dataset.dev; $$('[data-dev]').forEach((x) => x.classList.toggle('ghost', x !== b)); }));
    const persist = (publish) => {
      read();
      if (!draft.name.trim()) return toast('Le nom est obligatoire');
      let s = draft.id && DB.sites.find((x) => x.id === draft.id);
      if (!s) { s = { id: uid('s'), status: 'Brouillon', visits: 0, createdAt: today() }; DB.sites.push(s); }
      Object.assign(s, draft, { id: s.id, status: publish ? 'En ligne' : s.status, visits: s.visits, createdAt: s.createdAt });
      const c = contactById(s.contactId);
      if (c) c.activities.unshift({ t: publish ? `Site publié : ${siteUrl(s)}` : `Site « ${s.name} » enregistré`, d: today() });
      save(); draft = null; toast(publish ? `🚀 Publié sur ${siteUrl(s)} (simulation)` : 'Site enregistré');
      location.hash = '#sites';
    };
    $('#bSave').onclick = () => persist(false);
    $('#bPub').onclick = () => persist(true);
    $('#bDl').onclick = () => { read(); download(`${slugify(draft.name)}.html`, Generator.build(draft), 'text/html'); };
    $('#bFull').onclick = () => { read(); window.open(URL.createObjectURL(new Blob([Generator.build(draft)], { type: 'text/html' }))); };
  }

  if (view === 'contacts') {
    $('#cq').oninput = (e) => { contactFilter.q = e.target.value; render(); const i = $('#cq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    $('#ct').onchange = (e) => { contactFilter.type = e.target.value; render(); };
    $('#newContact').onclick = () => formModal('Nouveau contact', [
      { name: 'name', label: 'Nom complet', req: true }, { name: 'org', label: 'Entreprise' }, { name: 'role', label: 'Fonction' },
      { name: 'type', label: 'Type', options: ['Prospect', 'Client', 'Partenaire'] }, { name: 'email', label: 'E-mail', type: 'email' }, { name: 'phone', label: 'Téléphone' }
    ], (f) => { DB.contacts.unshift({ id: uid('c'), ...f, tags: [], source: 'Saisie manuelle', activities: [{ t: 'Contact créé', d: today() }] }); toast('Contact ajouté'); });
    $('#exportCsv').onclick = () => {
      const rows = [['Nom', 'Entreprise', 'Fonction', 'Type', 'Email', 'Téléphone', 'Source', 'Tags'], ...DB.contacts.map((c) => [c.name, c.org, c.role, c.type, c.email, c.phone, c.source, c.tags.join('|')])];
      download('contacts-vitrio.csv', '﻿' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n'), 'text/csv');
    };
  }

  if (view === 'pipeline') {
    $('#newDeal').onclick = () => formModal('Nouvelle opportunité', [
      { name: 'title', label: 'Intitulé', req: true, full: true }, { name: 'contactId', label: 'Contact', options: DB.contacts.map((c) => ({ v: c.id, l: `${c.name} (${c.org})` })) },
      { name: 'value', label: 'Montant (€)', type: 'number', val: 990 }, { name: 'stage', label: 'Étape', options: STAGES.map((s) => ({ v: s.id, l: s.label })) }
    ], (f) => { DB.deals.push({ id: uid('d'), ...f, value: +f.value || 0 }); toast('Opportunité créée'); });
    $$('.deal').forEach((d) => { d.ondragstart = (e) => e.dataTransfer.setData('text/plain', d.dataset.deal); d.onclick = () => contactDrawer(DB.deals.find((x) => x.id === d.dataset.deal).contactId); });
    $$('.col').forEach((col) => {
      col.ondragover = (e) => { e.preventDefault(); col.classList.add('over'); };
      col.ondragleave = () => col.classList.remove('over');
      col.ondrop = (e) => {
        e.preventDefault(); const deal = DB.deals.find((x) => x.id === e.dataTransfer.getData('text/plain'));
        if (deal && deal.stage !== col.dataset.stage) {
          deal.stage = col.dataset.stage; const c = contactById(deal.contactId);
          const label = STAGES.find((s) => s.id === deal.stage).label;
          if (c) { c.activities.unshift({ t: `« ${deal.title} » → ${label}`, d: today() }); if (deal.stage === 'won') c.type = 'Client'; }
          save(); render(); toast(`Déplacé vers « ${label} »`);
        }
      };
    });
  }

  if (view === 'agent') {
    $('#agentForm').onsubmit = async (e) => {
      e.preventDefault(); const btn = $('#runAgent'); btn.disabled = true; btn.textContent = '⏳ Agent en cours…';
      const f = new FormData(e.target);
      const crit = { ...Object.fromEntries(f), count: +f.get('count'), onlyNoSite: f.has('onlyNoSite') };
      const log = $('#agentLog'); log.innerHTML = '';
      const results = await Agent.run(crit, (m, done) => { log.innerHTML += `<p class="${done ? 'd' : ''}">${done ? '✓' : '›'} ${m}</p>`; log.scrollTop = 1e9; });
      DB.prospects = [...results, ...DB.prospects]; save(); agentFilter = 'À valider';
      const html = log.innerHTML; render(); $('#agentLog').innerHTML = html; toast(`${results.length} prospects et maquettes prêts`);
    };
    $$('[data-af]').forEach((b) => (b.onclick = () => { agentFilter = b.dataset.af; render(); }));
    $$('[data-pview]').forEach((b) => (b.onclick = () => {
      const p = DB.prospects.find((x) => x.id === b.dataset.pview);
      openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0">Maquette — ${esc(p.org)}</h2><button class="btn ghost sm" data-close>✕</button></div>
        <iframe srcdoc="${esc(Generator.build(prospectSite(p)))}" style="width:100%;height:70vh;border:0;border-radius:10px;background:#fff"></iframe>`, true);
    }));
    $$('[data-padd]').forEach((b) => (b.onclick = () => { addProspectToCRM(DB.prospects.find((p) => p.id === b.dataset.padd)); save(); render(); toast('Ajouté au CRM, site brouillon créé, opportunité dans le pipeline'); }));
    $$('[data-pskip]').forEach((b) => (b.onclick = () => { DB.prospects.find((p) => p.id === b.dataset.pskip).status = 'Écarté'; save(); render(); }));
    const bulk = $('#bulkAdd');
    if (bulk) bulk.onclick = () => { const l = DB.prospects.filter((p) => p.status === 'À valider' && p.score >= 70); l.forEach(addProspectToCRM); save(); render(); toast(`${l.length} prospects ajoutés au CRM`); };
  }
}

/* ================= ROUTEUR ================= */
function render() {
  const [v, param] = (location.hash.slice(1) || 'dashboard').split('/');
  const view = Views[v] ? v : 'dashboard';
  $('#view').innerHTML = Views[view](param);
  $$('.side a[data-v]').forEach((a) => a.classList.toggle('on', a.dataset.v === view));
  bind(view, param);
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('#reset').onclick = (e) => { e.preventDefault(); if (confirm('Réinitialiser toutes les données de démo ?')) { localStorage.removeItem(STORE_KEY); DB = seed(); draft = null; render(); toast('Démo réinitialisée'); } };
render();
