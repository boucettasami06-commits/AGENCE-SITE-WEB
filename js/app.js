// Assemblia — application (SPA vanilla JS)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const fdate = (s) => new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const initials = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const contactById = (id) => DB.contacts.find((c) => c.id === id);

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}
function openModal(html) { $('#mbox').innerHTML = html; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.dataset.close !== undefined) closeModal(); });
function closeDrawer() { $('#drawer').classList.remove('on'); }

const statusTag = (s) => {
  const m = { 'Accepté': 'ok', 'Refusé': 'bad', 'En relecture': 'warn', 'Soumis': 'cy', 'Terminé': '', 'Inscriptions ouvertes': 'ok',
    'Candidatures ouvertes': 'ok', 'Évaluation du jury': 'warn', 'Délibération': 'acc', 'Membre': 'acc', 'Sponsor': 'cy', 'Prospect': 'warn',
    'Partenaire': 'ok', 'À valider': 'warn', 'Ajouté au CRM': 'ok', 'Écarté': 'bad' };
  return `<span class="tag ${m[s] ?? ''}">${esc(s)}</span>`;
};
const scoreColor = (s) => (s >= 70 ? 'var(--ok)' : s >= 50 ? 'var(--warn)' : 'var(--bad)');

/* ================= VUES ================= */
const Views = {};

Views.dashboard = () => {
  const reg = DB.events.reduce((a, e) => a + e.registered, 0);
  const rev = DB.events.reduce((a, e) => a + e.registered * e.price, 0);
  const pipe = DB.deals.filter((d) => !['won', 'lost'].includes(d.stage)).reduce((a, d) => a + d.value, 0);
  const won = DB.deals.filter((d) => d.stage === 'won').reduce((a, d) => a + d.value, 0);
  const apps = DB.awards.reduce((a, w) => a + w.apps, 0);
  const months = ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  const vals = [120, 95, 210, 260, 310, 380];
  const max = Math.max(...vals);
  const upcoming = DB.events.filter((e) => new Date(e.date) >= new Date()).sort((a, b) => a.date.localeCompare(b.date));
  return `
  <div class="top"><div><h1>Bonjour 👋</h1><p>Vue d'ensemble de votre organisation</p></div>
    <a href="#agent" class="btn">🤖 Lancer l'agent de prospection</a></div>
  <div class="kpis">
    <div class="kpi"><small>Inscrits (tous événements)</small><b>${reg.toLocaleString('fr-FR')}</b><em>▲ 18 % vs N-1</em></div>
    <div class="kpi"><small>Revenus billetterie</small><b>${eur(rev)}</b><em>▲ 12 %</em></div>
    <div class="kpi"><small>Candidatures aux prix</small><b>${apps}</b><em>▲ 9 %</em></div>
    <div class="kpi"><small>Pipeline ouvert</small><b>${eur(pipe)}</b><em>${eur(won)} gagnés</em></div>
    <div class="kpi"><small>Prospects IA</small><b>${DB.prospects.length}</b><em>${DB.prospects.filter((p) => p.status === 'Ajouté au CRM').length} convertis en contacts</em></div>
  </div>
  <div class="row2">
    <div class="card"><h3>Inscriptions par mois</h3>
      <div class="chart" style="margin-bottom:24px">${vals.map((v, i) => `<div style="height:${(v / max) * 100}%" title="${v}"><span>${months[i]}</span></div>`).join('')}</div></div>
    <div class="card"><h3>Prochains événements</h3>
      ${upcoming.map((e) => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><b>${esc(e.name)}</b><br><small style="color:var(--mut)">${fdate(e.date)} · ${esc(e.place)}</small></div>`).join('')}</div>
  </div>
  <div class="card"><h3>Activité récente du CRM</h3>
    <table>${DB.contacts.flatMap((c) => c.activities.map((a) => ({ ...a, c }))).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 6)
      .map((a) => `<tr class="click" data-contact="${a.c.id}"><td><span class="avatar">${initials(a.c.name)}</span>${esc(a.c.name)}</td><td>${esc(a.t)}</td><td style="color:var(--mut)">${fdate(a.d)}</td></tr>`).join('')}</table></div>`;
};

Views.events = () => `
  <div class="top"><div><h1>Événements</h1><p>Congrès, journées d'étude, webinaires</p></div><button class="btn" id="newEvent">+ Nouvel événement</button></div>
  <div class="ev">${DB.events.map((e) => {
    const pct = Math.round((e.registered / e.capacity) * 100);
    return `<div class="evc"><div class="ban">${esc(e.name)}</div><div class="bd2">
      <small>📅 ${fdate(e.date)} · 📍 ${esc(e.place)}</small>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <small>${e.registered} / ${e.capacity} inscrits (${pct} %)</small>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">${statusTag(e.status)}<b>${e.price ? eur(e.price) : 'Gratuit'}</b></div>
      <button class="btn ghost sm" data-reg="${e.id}" style="margin-top:12px;width:100%;justify-content:center" ${e.registered >= e.capacity ? 'disabled' : ''}>+ Ajouter une inscription</button>
    </div></div>`;
  }).join('')}</div>`;

Views.awards = () => `
  <div class="top"><div><h1>Prix & candidatures</h1><p>Appels à candidatures, jurys et délibérations</p></div><button class="btn" id="newAward">+ Nouveau prix</button></div>
  <div class="card"><table><tr><th>Programme</th><th>Clôture</th><th>Étape</th><th>Candidatures</th><th>Jury</th><th>Évaluation</th></tr>
  ${DB.awards.map((a) => `<tr><td><b>${esc(a.name)}</b></td><td>${fdate(a.deadline)}</td><td>${statusTag(a.stage)}</td><td>${a.apps}</td><td>${a.jury} membres</td>
    <td style="min-width:160px"><div class="bar"><i style="width:${a.apps ? (a.reviewed / a.apps) * 100 : 0}%"></i></div><small style="color:var(--mut)">${a.reviewed}/${a.apps} évaluées</small></td></tr>`).join('')}
  </table></div>`;

Views.abstracts = () => {
  const counts = ['Soumis', 'En relecture', 'Accepté', 'Refusé'].map((s) => [s, DB.abstracts.filter((a) => a.status === s).length]);
  return `
  <div class="top"><div><h1>Appels à communications</h1><p>Résumés soumis pour le Congrès national 2027</p></div></div>
  <div class="kpis">${counts.map(([s, n]) => `<div class="kpi"><small>${s}</small><b>${n}</b></div>`).join('')}</div>
  <div class="card"><table><tr><th>Titre</th><th>Auteur</th><th>Thématique</th><th>Note moy.</th><th>Statut</th><th>Décision</th></tr>
  ${DB.abstracts.map((a) => `<tr><td><b>${esc(a.title)}</b></td><td>${esc(a.author)}</td><td>${esc(a.track)}</td><td>${a.score ?? '—'}</td><td>${statusTag(a.status)}</td>
    <td><select data-abs="${a.id}" style="max-width:150px">${['Soumis', 'En relecture', 'Accepté', 'Refusé'].map((s) => `<option ${s === a.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}
  </table></div>`;
};

let contactFilter = { q: '', type: '' };
Views.contacts = () => {
  const list = DB.contacts.filter((c) =>
    (!contactFilter.type || c.type === contactFilter.type) &&
    (`${c.name} ${c.org} ${c.email} ${c.tags.join(' ')}`.toLowerCase().includes(contactFilter.q.toLowerCase())));
  return `
  <div class="top"><div><h1>Contacts</h1><p>${DB.contacts.length} contacts · membres, sponsors, partenaires et prospects</p></div>
    <div style="display:flex;gap:10px"><button class="btn ghost" id="exportCsv">⬇ Export CSV</button><button class="btn" id="newContact">+ Nouveau contact</button></div></div>
  <div class="tools">
    <input id="cq" placeholder="Rechercher un nom, une organisation, un tag…" value="${esc(contactFilter.q)}">
    <select id="ct"><option value="">Tous les types</option>${['Membre', 'Sponsor', 'Partenaire', 'Prospect'].map((t) => `<option ${t === contactFilter.type ? 'selected' : ''}>${t}</option>`).join('')}</select>
  </div>
  <div class="card" style="padding:6px 10px"><table><tr><th>Nom</th><th>Organisation</th><th>Type</th><th>Tags</th><th>Source</th></tr>
  ${list.length ? list.map((c) => `<tr class="click" data-contact="${c.id}"><td><span class="avatar">${initials(c.name)}</span><b>${esc(c.name)}</b><br><small style="color:var(--mut);margin-left:44px">${esc(c.role)}</small></td>
    <td>${esc(c.org)}</td><td>${statusTag(c.type)}</td><td>${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</td><td style="color:var(--mut)">${esc(c.source)}</td></tr>`).join('')
    : '<tr><td colspan="5" class="empty">Aucun contact ne correspond.</td></tr>'}
  </table></div>`;
};

Views.pipeline = () => {
  const total = (st) => DB.deals.filter((d) => d.stage === st).reduce((a, d) => a + d.value, 0);
  return `
  <div class="top"><div><h1>Pipeline</h1><p>Adhésions, sponsoring, exposants : glissez les cartes d'une colonne à l'autre</p></div><button class="btn" id="newDeal">+ Nouvelle opportunité</button></div>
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
  <div class="top"><div><h1>🤖 Agent de prospection</h1><p>Décrivez votre cible. L'agent trouve, qualifie, score les prospects et rédige l'approche. Vous validez.</p></div></div>
  <div class="row2">
    <div class="card"><h3>1. Définir la cible</h3>
      <form id="agentForm"><div class="fgrid">
        <label>Secteur<select name="sector">${opt(Agent.SECTORS, 'Santé')}</select></label>
        <label>Région<select name="region">${opt(Agent.REGIONS, 'Auvergne-Rhône-Alpes')}</select></label>
        <label>Taille (salariés)<select name="size">${opt(['1-10', '10-50', '50-250', '250+'], '10-50')}</select></label>
        <label>Décideur visé<input name="role" value="Directeur·rice général·e"></label>
        <label>Objectif / offre<select name="goal">${opt(['Adhésion entreprise', 'Stand exposant au congrès', 'Sponsoring d\'un prix', 'Inscription à la formation'], 'Adhésion entreprise')}</select></label>
        <label>Nombre de prospects<select name="count">${opt(['10', '20', '30'], '10')}</select></label>
      </div>
      <label>Argument clé (facultatif)<textarea name="pitch" rows="2" placeholder="Ex. : 40 % de nos membres ont trouvé un partenaire lors du congrès."></textarea></label>
      <button class="btn" id="runAgent" type="submit">▶ Lancer l'agent</button></form>
    </div>
    <div class="card"><h3>Journal de l'agent</h3><div class="log" id="agentLog"><p>En attente d'une mission…</p></div>
      <p style="color:var(--mut);font-size:12px;margin-top:10px">v1 de démonstration : les prospects sont générés et fictifs. Le branchement sur une base d'entreprises réelle et un modèle d'IA est prévu dans l'architecture.</p></div>
  </div>
  <div class="card"><div class="top" style="margin-bottom:12px"><h3 style="margin:0">2. Valider les prospects (${DB.prospects.length})</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${['À valider', 'Ajouté au CRM', 'Écarté', ''].map((f) => `<button class="btn sm ${agentFilter === f ? '' : 'ghost'}" data-af="${f}">${f || 'Tous'}</button>`).join('')}
      ${DB.prospects.some((p) => p.status === 'À valider' && p.score >= 70) ? '<button class="btn sm ok" id="bulkAdd">✓ Ajouter tous les ≥ 70</button>' : ''}
    </div></div>
    ${list.length ? list.map((p) => `<div class="prospect"><div class="h">
      <div><span class="avatar">${initials(p.name)}</span><b>${esc(p.name)}</b> — ${esc(p.role)}<br><small style="color:var(--mut);margin-left:44px">${esc(p.org)} · ${esc(p.city)} · ${p.employees} salariés · ${esc(p.email)}</small></div>
      <div style="display:flex;gap:8px;align-items:center"><span class="score" style="background:${scoreColor(p.score)}22;color:${scoreColor(p.score)}">${p.score}/100</span>${statusTag(p.status)}</div></div>
      <div class="why">Pourquoi ce prospect : ${p.signals.map(esc).join(' · ')}</div>
      <details><summary>Voir la séquence proposée (3 messages)</summary>
        <pre><b>Objet :</b> ${esc(p.message.subject)}\n\n${esc(p.message.body)}</pre>
        ${p.message.followups.map((f) => `<pre><b>Relance J+${f.day} :</b> ${esc(f.text)}</pre>`).join('')}
      </details>
      ${p.status === 'À valider' ? `<div style="display:flex;gap:8px;margin-top:12px"><button class="btn sm ok" data-padd="${p.id}">✓ Ajouter au CRM + pipeline</button><button class="btn sm ghost" data-pskip="${p.id}">Écarter</button></div>` : ''}
    </div>`).join('') : '<div class="empty">Aucun prospect ici. Lancez une mission ci-dessus.</div>'}
  </div>`;
};

/* ================= ACTIONS ================= */
function addProspectToCRM(p) {
  const cid = uid('c');
  DB.contacts.unshift({ id: cid, name: p.name, org: p.org, role: p.role, email: p.email, phone: '', type: 'Prospect', tags: ['Agent IA', `Score ${p.score}`], source: 'Agent IA',
    activities: [{ t: `Prospect identifié par l'agent (${p.signals[0]})`, d: new Date().toISOString().slice(0, 10) }, { t: `Séquence préparée : « ${p.message.subject} »`, d: new Date().toISOString().slice(0, 10) }] });
  const values = { 'Adhésion entreprise': 3000, 'Stand exposant au congrès': 6000, 'Sponsoring d\'un prix': 8000, 'Inscription à la formation': 1800 };
  DB.deals.push({ id: uid('d'), title: `${p.goal} — ${p.org}`, contactId: cid, value: values[p.goal] || 2500, stage: 'new' });
  p.status = 'Ajouté au CRM';
}

function contactDrawer(id) {
  const c = contactById(id); if (!c) return;
  const deals = DB.deals.filter((d) => d.contactId === id);
  $('#drawer').innerHTML = `
    <div style="display:flex;justify-content:space-between"><span class="avatar" style="width:54px;height:54px;font-size:18px">${initials(c.name)}</span><button class="btn ghost sm" onclick="closeDrawer()">✕</button></div>
    <h2 style="margin-top:12px">${esc(c.name)}</h2><p style="color:var(--mut)">${esc(c.role)} · ${esc(c.org)}</p>
    <div style="margin:12px 0">${statusTag(c.type)} ${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</div>
    <div class="card"><p>✉️ ${esc(c.email) || '—'}</p><p>📞 ${esc(c.phone) || '—'}</p><p style="color:var(--mut)">Source : ${esc(c.source)}</p></div>
    <h3>Opportunités</h3>${deals.length ? deals.map((d) => `<div class="deal" style="cursor:default">${esc(d.title)}<small>${STAGES.find((s) => s.id === d.stage).label}</small><b>${eur(d.value)}</b></div>`).join('') : '<p style="color:var(--mut)">Aucune.</p>'}
    <h3 style="margin-top:18px">Ajouter une activité</h3>
    <form id="actForm" style="display:flex;gap:8px;margin:8px 0"><select name="k" style="max-width:110px"><option>Note</option><option>Appel</option><option>E-mail</option><option>RDV</option></select><input name="t" placeholder="Décrire…" required><button class="btn sm">OK</button></form>
    <h3 style="margin-top:18px">Historique</h3>
    <div class="tl">${c.activities.length ? c.activities.map((a) => `<div>${esc(a.t)}<small>${fdate(a.d)}</small></div>`).join('') : '<div>Aucune activité<small>—</small></div>'}</div>
    <button class="btn ghost sm" id="delContact" style="margin-top:20px;color:var(--bad)">Supprimer le contact</button>`;
  $('#drawer').classList.add('on');
  $('#actForm').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    c.activities.unshift({ t: `${f.get('k')} : ${f.get('t')}`, d: new Date().toISOString().slice(0, 10) });
    save(); contactDrawer(id); render();
  };
  $('#delContact').onclick = () => {
    if (!confirm('Supprimer ce contact et ses opportunités ?')) return;
    DB.contacts = DB.contacts.filter((x) => x.id !== id); DB.deals = DB.deals.filter((d) => d.contactId !== id);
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

function bind(view) {
  $$('[data-contact]').forEach((el) => (el.onclick = () => contactDrawer(el.dataset.contact)));

  if (view === 'events') {
    $('#newEvent').onclick = () => formModal('Nouvel événement', [
      { name: 'name', label: 'Nom', req: true, full: true }, { name: 'date', label: 'Date', type: 'date', req: true }, { name: 'place', label: 'Lieu', req: true },
      { name: 'capacity', label: 'Capacité', type: 'number', val: 100 }, { name: 'price', label: 'Prix (€)', type: 'number', val: 0 }
    ], (f) => { DB.events.push({ id: uid('e'), ...f, capacity: +f.capacity || 100, price: +f.price || 0, registered: 0, status: 'Inscriptions ouvertes' }); toast('Événement créé'); });
    $$('[data-reg]').forEach((b) => (b.onclick = () => {
      const ev = DB.events.find((e) => e.id === b.dataset.reg);
      formModal(`Inscription — ${esc(ev.name)}`, [
        { name: 'name', label: 'Nom complet', req: true }, { name: 'email', label: 'E-mail', type: 'email', req: true }, { name: 'org', label: 'Organisation', full: true }
      ], (f) => {
        ev.registered++;
        let c = DB.contacts.find((x) => x.email && x.email === f.email);
        if (!c) { c = { id: uid('c'), name: f.name, org: f.org, role: '', email: f.email, phone: '', type: 'Prospect', tags: [], source: 'Inscription', activities: [] }; DB.contacts.unshift(c); }
        c.activities.unshift({ t: `Inscription : ${ev.name}`, d: new Date().toISOString().slice(0, 10) });
        toast('Inscription ajoutée, contact synchronisé dans le CRM');
      });
    }));
  }

  if (view === 'awards') $('#newAward').onclick = () => formModal('Nouveau prix', [
    { name: 'name', label: 'Nom du prix', req: true, full: true }, { name: 'deadline', label: 'Date de clôture', type: 'date', req: true }, { name: 'jury', label: 'Membres du jury', type: 'number', val: 5 }
  ], (f) => { DB.awards.push({ id: uid('a'), name: f.name, deadline: f.deadline, jury: +f.jury || 5, stage: 'Candidatures ouvertes', apps: 0, reviewed: 0 }); toast('Programme de prix créé'); });

  if (view === 'abstracts') $$('[data-abs]').forEach((s) => (s.onchange = () => {
    DB.abstracts.find((a) => a.id === s.dataset.abs).status = s.value; save(); render(); toast('Décision enregistrée');
  }));

  if (view === 'contacts') {
    $('#cq').oninput = (e) => { contactFilter.q = e.target.value; render(); const i = $('#cq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    $('#ct').onchange = (e) => { contactFilter.type = e.target.value; render(); };
    $('#newContact').onclick = () => formModal('Nouveau contact', [
      { name: 'name', label: 'Nom complet', req: true }, { name: 'org', label: 'Organisation' }, { name: 'role', label: 'Fonction' },
      { name: 'type', label: 'Type', options: ['Membre', 'Sponsor', 'Partenaire', 'Prospect'] }, { name: 'email', label: 'E-mail', type: 'email' }, { name: 'phone', label: 'Téléphone' }
    ], (f) => { DB.contacts.unshift({ id: uid('c'), ...f, tags: [], source: 'Saisie manuelle', activities: [{ t: 'Contact créé', d: new Date().toISOString().slice(0, 10) }] }); toast('Contact ajouté'); });
    $('#exportCsv').onclick = () => {
      const rows = [['Nom', 'Organisation', 'Fonction', 'Type', 'Email', 'Téléphone', 'Source', 'Tags'], ...DB.contacts.map((c) => [c.name, c.org, c.role, c.type, c.email, c.phone, c.source, c.tags.join('|')])];
      const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'contacts-assemblia.csv'; a.click();
    };
  }

  if (view === 'pipeline') {
    $('#newDeal').onclick = () => formModal('Nouvelle opportunité', [
      { name: 'title', label: 'Intitulé', req: true, full: true }, { name: 'contactId', label: 'Contact', options: DB.contacts.map((c) => ({ v: c.id, l: `${c.name} (${c.org})` })) },
      { name: 'value', label: 'Montant (€)', type: 'number', val: 1000 }, { name: 'stage', label: 'Étape', options: STAGES.map((s) => ({ v: s.id, l: s.label })) }
    ], (f) => { DB.deals.push({ id: uid('d'), ...f, value: +f.value || 0 }); toast('Opportunité créée'); });
    $$('.deal').forEach((d) => { d.ondragstart = (e) => e.dataTransfer.setData('id', d.dataset.deal); d.onclick = () => contactDrawer(DB.deals.find((x) => x.id === d.dataset.deal).contactId); });
    $$('.col').forEach((col) => {
      col.ondragover = (e) => { e.preventDefault(); col.classList.add('over'); };
      col.ondragleave = () => col.classList.remove('over');
      col.ondrop = (e) => {
        e.preventDefault(); const deal = DB.deals.find((x) => x.id === e.dataTransfer.getData('id'));
        if (deal && deal.stage !== col.dataset.stage) {
          deal.stage = col.dataset.stage; const c = contactById(deal.contactId);
          const label = STAGES.find((s) => s.id === deal.stage).label;
          if (c) { c.activities.unshift({ t: `« ${deal.title} » → ${label}`, d: new Date().toISOString().slice(0, 10) }); if (deal.stage === 'won' && c.type === 'Prospect') c.type = 'Membre'; }
          save(); render(); toast(`Déplacé vers « ${label} »`);
        }
      };
    });
  }

  if (view === 'agent') {
    $('#agentForm').onsubmit = async (e) => {
      e.preventDefault(); const btn = $('#runAgent'); btn.disabled = true; btn.textContent = '⏳ Agent en cours…';
      const crit = Object.fromEntries(new FormData(e.target)); crit.count = +crit.count;
      const log = $('#agentLog'); log.innerHTML = '';
      const results = await Agent.run(crit, (m, done) => { log.innerHTML += `<p class="${done ? 'd' : ''}">${done ? '✓' : '›'} ${m}</p>`; log.scrollTop = 1e9; });
      DB.prospects = [...results, ...DB.prospects]; DB.agentRuns++; save(); agentFilter = 'À valider';
      const html = log.innerHTML; render(); $('#agentLog').innerHTML = html; toast(`${results.length} prospects prêts à valider`);
    };
    $$('[data-af]').forEach((b) => (b.onclick = () => { agentFilter = b.dataset.af; render(); }));
    $$('[data-padd]').forEach((b) => (b.onclick = () => { addProspectToCRM(DB.prospects.find((p) => p.id === b.dataset.padd)); save(); render(); toast('Ajouté au CRM et au pipeline (étape « Nouveau »)'); }));
    $$('[data-pskip]').forEach((b) => (b.onclick = () => { DB.prospects.find((p) => p.id === b.dataset.pskip).status = 'Écarté'; save(); render(); }));
    const bulk = $('#bulkAdd');
    if (bulk) bulk.onclick = () => { const l = DB.prospects.filter((p) => p.status === 'À valider' && p.score >= 70); l.forEach(addProspectToCRM); save(); render(); toast(`${l.length} prospects ajoutés au CRM`); };
  }
}

/* ================= ROUTEUR ================= */
function render() {
  const v = (location.hash.slice(1) || 'dashboard');
  const view = Views[v] ? v : 'dashboard';
  $('#view').innerHTML = Views[view]();
  $$('.side a[data-v]').forEach((a) => a.classList.toggle('on', a.dataset.v === view));
  bind(view);
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('#reset').onclick = (e) => { e.preventDefault(); if (confirm('Réinitialiser toutes les données de démo ?')) { localStorage.removeItem(STORE_KEY); DB = seed(); render(); toast('Démo réinitialisée'); } };
render();
