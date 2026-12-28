'use strict';
// ===================== INTERFACE =====================
const $ = s => document.querySelector(s);
let NG = {start: 'guetteur', name: '', sur: '', look: 0, city: 'marseille', netName: '', color: 'orange', diff: 1};
let VIEW = 'game', WSUB = 'ter', MAPK = 'fr', CSUB = 'stock';

// ---------- Petits composants ----------
function actBtn(id, label) {
  const a = A[id]; if (!a) return ''; const can = Q.length ? true : canDo(id), c = a.cost ? a.cost() : 0, used = S.used[id] || 0, ch = [];
  if (c) ch.push(fmt(c)); if (a.tagc) ch.push(a.tagc()); if (used && a.max > 1 && a.max < 10) ch.push(used + '/' + a.max);
  return `<button class="act" data-a="act" data-id="${id}" ${can === true ? '' : 'disabled'}><span class="t"><b>${esc(ME(label || a.l))}</b><small>${esc(ME(typeof a.d === 'function' ? a.d() : a.d || ''))}</small>${can !== true ? `<small class="why">${esc(can)}</small>` : ''}</span><span class="ch">${ch.map(x => `<span>${esc(x)}</span>`).join('')}</span>${a.menu && !a.tagc ? '<span class="go">›</span>' : ''}</button>`;
}
const acts = ids => `<div class="acts">${ids.map(i => actBtn(i)).join('')}</div>`;
const card = (t, inner, cls) => `<section class="card ${cls || ''}">${t ? `<h3>${t}</h3>` : ''}${inner}</section>`;
const colV = (v, bad) => bad ? (v > 65 ? 'var(--bad)' : v < 35 ? 'var(--good)' : 'var(--or)') : (v >= 60 ? 'var(--good)' : v < 35 ? 'var(--bad)' : 'var(--or)');
function gaugeRow(l, v, bad) { return `<div class="gauge"><span>${l}</span><i><b style="width:${clamp(v)}%;background:${colV(v, bad)}"></b></i><em>${Math.round(v)}</em></div>`; }
function seg(a, k, opts, cur) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="${a}" data-k="${k}" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`; }
// boutons à icône : une rangée, même sur un petit écran
const segI = (a, k, opts, cur) => `<div class="seg ic">${opts.map(([v, e, l]) => `<button data-a="${a}" data-k="${k}" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}" aria-pressed="${String(cur) === String(v)}"><i>${e}</i>${l}</button>`).join('')}</div>`;
const kpi = (l, v, c) => `<div class="kpi"><span>${l}</span><b class="${c || ''}">${v}</b></div>`;
const row = (l, v, c) => `<div><span>${l}</span><b class="${c || ''}">${v}</b></div>`;
function spark(arr, h) {
  const a = arr.slice(-60); if (a.length < 2) return ''; const mn = Math.min(...a), mx = Math.max(...a), r = mx - mn || 1, pts = a.map((v, i) => [i / (a.length - 1) * 300, 76 - (v - mn) / r * 68]), d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''), up = a[a.length - 1] >= a[0], c = up ? 'var(--good)' : 'var(--bad)';
  return `<svg class="spark" style="height:${h || 80}px" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L300 80L0 80Z" fill="${c}" opacity=".15"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.500" vector-effect="non-scaling-stroke"/></svg>`;
}
const barsHtml = vals => { const mx = Math.max(1, ...vals.map(Math.abs)); return `<div class="bars">${vals.map(v => `<i class="${v < 0 ? 'neg' : ''}" style="height:${Math.max(3, Math.abs(v) / mx * 100)}%" title="${esc(fmt(v))}"></i>`).join('')}</div>`; };
const bdg = n => n ? `<i class="bdg">${n}</i>` : '';

// ---------- En-tête, barre du bas ----------
function statusLine() {
  if (S.law.prison > 0) return 'En prison, encore ' + S.law.prison + ' mois';
  if (S.law.cav > 0) return 'En cavale';
  if (S.job) return rankN(S.job.rank) + ', ' + CITIES[S.job.city].n;
  if (S.net) return RG[S.grade].n + ' · ' + S.net.name;
  if (S.legit) return LEGIT.find(x => x.k === S.legit.k).n;
  return S.flags.range ? (S.g === 'f' ? 'Rangée' : 'Rangé') : 'Sans attache';
}
function headerHtml() {
  const L = S.last;
  return `<header class="top"><div class="wrap"><div class="row"><button class="ava" data-a="looks" aria-label="Changer de tête">${face(me(), 52, {top: S.net ? NET_COLS[S.net.color] : S.job ? GANGS[S.job.gang].col : null})}</button><div class="who"><div class="nm">${esc(S.name)} ${esc(S.sur)}${S.gen > 1 ? ` <span class="gen">G${S.gen}</span>` : ''}</div><div class="sub">${S.age} ans · ${dateStr()}</div><div class="sub st">${S.law.prison > 0 ? '🔒' : S.net ? RG[S.grade].e : S.job ? RANKS[S.job.rank].e : S.legit ? '🪪' : '🚶'} ${esc(statusLine())}</div></div></div>
<div class="bills"><div class="bill liq"><span>Liquide</span><b class="${S.sale < 0 ? 'neg' : ''}">${fmt(S.sale)}</b></div><div class="bill pro"><span>Propre</span><b class="${S.cash < 0 ? 'neg' : ''}">${fmt(S.cash)}</b></div></div>
<div class="sub2">Fortune : <b>${fmt(netWorth())}</b>${L && L.dNW ? ` <span class="dl">(${sfmt(L.dNW)})</span>` : ''}${S.debt ? ' · dette ' + fmt(S.debt.a) : ''}</div></div></header>`;
}
function pillsHtml() {
  const it = [['🔥', 'Chaleur', S.heat, 1], ['🗂️', 'Dossier', S.law.rip || S.grade >= 3 ? S.dos : null, 1, DST[S.dst].v], ['❤️', 'Santé', S.health], ['😊', 'Moral', S.happy], ['😰', 'Stress', S.stress, 1], ['🧠', 'Malice', S.malin]];
  if (S.job) it.splice(1, 1, ['🤝', 'Confiance', S.job.rel], ['📊', 'Résultats', S.job.perf]);
  if (S.net) it.push(['📣', 'Renom', S.net.N]); if (S.addict > 10) it.splice(2, 0, ['🌀', 'Addiction', S.addict, 1]);
  return `<div class="pills">${it.map(([e, l, v, bad, q]) => { const x = v == null ? q : v; return `<div class="pill"><span>${e} ${l}</span><b>${v == null ? ['Rien', 'Léger', 'Suivi', 'Épais', 'Lourd', 'Mandat'][S.dst] : Math.round(v)}</b><i><b style="width:${clamp(x)}%;background:${colV(x, bad)}"></b></i></div>`; }).join('')}</div>`;
}
const smsN = () => S.sms.filter(m => m.a == null).length;
const teamN = () => S.net && S.law.prison <= 0 ? S.net.crew.filter(p => storyDue(p) && !isBras(p)).length : 0;
function navItems() { return [['home', S.law.prison > 0 ? '🔒' : '🏠', S.law.prison > 0 ? 'Cellule' : 'Accueil', smsN()], ['work', S.net ? '💼' : S.job ? '👀' : '🧭', S.net ? 'Business' : S.job ? 'Taf' : 'Et après ?'], ['team', '👥', 'Équipe', teamN()], ['map', '🗺️', 'Carte'], ['loi', '🚔', 'Keufs', S.law.trial ? 1 : 0], ['vie', '🏡', 'Vie'], ['plus', '☰', 'Plus']]; }
function dockHtml() {
  return `<footer class="dock"><div class="row1"><div class="hrs">${dateStr()} <small>${S.net && S.net.last ? sfmt(S.net.last.prof) + '/mois' : S.job ? fmt(jobPay()) + '/mois' : fmt(S.sale + S.cash)}</small></div>${S.law.prison > 2 ? `<button class="mini x3" data-a="next3" ${Q.length || S.over ? 'disabled' : ''} aria-label="Passer trois mois">3 mois ⏩</button>` : ''}<button class="next" data-a="next" ${Q.length || S.over ? 'disabled' : ''}>Mois suivant ▶</button></div>
<nav class="tabs" aria-label="Onglets">${navItems().map(([k, i, l, n]) => `<button data-a="tab" data-t="${k}" class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''}><i>${i}</i><span>${l}</span>${bdg(n)}</button>`).join('')}</nav></footer>`;
}

// ---------- Accueil ----------
function mainFour() { return S.net && S.net.fours.length ? S.net.fours.slice().sort((a, b) => (a.closed > 0) - (b.closed > 0) || KIND_ORDER.indexOf(b.k) - KIND_ORDER.indexOf(a.k) || ((b.last && b.last.ca) || 0) - ((a.last && a.last.ca) || 0))[0] : null; }
function homeScene() {
  if (S.law.prison > 0) { const f = JSUB === 'dehors' ? mainFour() : null; return JSUB === 'cour' ? [yardScene(), 'La cour. Touche un banc pour parler à un clan.'] : JSUB === 'marche' ? [marketScene(), 'Le marché du couloir. Ici, l’argent n’existe pas.'] : JSUB === 'belle' ? [wallScene(), 'La nuit, le mur, et deux projecteurs.'] : f ? [fourScene(f), 'Pendant ce temps, dehors : ' + fourName(f)] : [jailScene(), 'Ta cellule. Touche les choses, touche les gens.']; }
  const f = mainFour(); if (f) return [fourScene(f), fourName(f) + (S.net.fours.length > 1 ? ', ton plus beau terrain' : ', ton terrain')];
  if (S.job) return [jobScene(), CITIES[S.job.city].q[S.job.qi] + ' (' + CITIES[S.job.city].n + '), pour ' + GANGS[S.job.gang].c];
  return [benchScene(), S.legit ? 'La pause de midi. Personne ne te cherche.' : 'Un banc, et du temps pour réfléchir.'];
}
function alertsHtml() {
  const a = [], n = S.net, jail = S.law.prison > 0;
  if (S.law.trial) a.push(['bad', '⚖️ Procès dans ' + S.law.trial.m + ' mois : prépare ta défense', 'loi']);
  if (S.law.hit > 0) a.push(['bad', '🎯 Un contrat est posé sur ta tête', 'loi']);
  if (n && !jail) {
    for (const k of liveGangs()) { const g = S.gangs[k]; if (g.war && !S.used['wr' + k]) { const w = warO(k); a.push(['bad', '⚔️ Contre ' + GANGS[k].c + ' : manche ' + w.n + ' (' + w.a + '\u00a0à\u00a0' + w.b + ')', 'g:' + k]); } else if (g.spy && g.spy.cov < 34) a.push(['bad', '🕵️ La couverture de ' + first(PP(g.spy.id)) + ' craque', 'g:' + k]); }
    for (const f of n.fours) if (f.dm) a.push(['mid', '🏘️ ' + voisP(f, VDEM[f.dm.i].w).n + ' a une demande', 'd:' + f.id]);
    for (const k of Object.keys(n.mq)) if (n.mq[k].fk && !(brasOn('arg') && n.mq[k].fk.t < 2)) a.push(['mid', '🏷️ On copie « ' + n.mq[k].n + ' »', 'c:marq']);
    if (n.crew.length && n.fours.length > 1 && !bras() && !(S.t - (S.flags.bdno == null ? -99 : S.flags.bdno) < 12)) a.push(['mid', '🤝 Nomme un bras droit : il règle les demandes à ta place', 'bras']);
    for (const p of n.crew.filter(p => storyDue(p) && !isBras(p)).slice(0, 1)) a.push(['mid', '💬 ' + first(p) + ' veut te parler', 's:' + p.id]);
    for (const p of n.crew) if (p.loy < 28 && !p.spy && !(p.off > 0) && crewWhy(p).length) { a.push(['mid', '🐍 ' + first(p) + ' évite ton regard', 'p:' + p.id]); break; }
    for (const h of n.hab) if (h.et < 34) { a.push(['mid', '🧡 ' + first(h) + ' ' + habW(h.et).toLowerCase(), 'h:' + h.id]); break; }
  }
  if (tp() && !jail) a.push(['bad', '🕳️ Quelqu’un parle à Vasseur : mène l’enquête', 'tp']);
  if (S.dst >= 3 && !S.law.trial && !jail) a.push(['bad', '🗂️ Le dossier : ' + DST[S.dst].n.toLowerCase(), 'loi']);
  if (S.heat > 62 && !jail) a.push(['bad', '🔥 Ça chauffe : calme le jeu avant les descentes', 'loi']);
  if (n && !jail) {
    if (n.miss === 'liquide') a.push(['bad', '📦 Pas assez de liquide pour remplir la planque', 'w:came']); else if (n.miss === 'fourn' && !brasOn('arg')) a.push(['mid', '📦 Tes fournisseurs ne suivent plus : trouve plus gros', 'w:came']); else if (n.miss === 'place' && !(brasOn('arg') && STASH[n.stash + 1] && STASH[n.stash + 1].r <= S.grade)) a.push(['mid', '🗝️ Planque trop petite : tu rates des ventes', 'w:came']);
    const un = n.fours.filter(f => !gerOf(f)); if (un.length > 2) a.push(['mid', '🗂️ ' + (un.length - 2) + ' terrain' + (un.length > 3 ? 's' : '') + ' sans gérant, ça fuit', 'team']);
    const cl = n.fours.filter(f => f.closed > 0), pz = n.fours.filter(f => f.pause && !f.closed);
    if (S.flags.rid === S.t + 1) a.push(['mid', '🔒 Rideaux baissés : tout rouvre le mois prochain', 'loi']); else if (cl.length > 2) a.push(['mid', '🚨 ' + cl.length + ' terrains fermés par les flics', 'w:ter']); else for (const f of cl) a.push(['mid', '🚨 ' + qName(f) + ' : fermé encore ' + f.closed + ' mois', 'f:' + f.id]);
    if (pz.length > 1) a.push(['mid', '⏸️ ' + pz.length + ' terrains en sommeil : pense à rouvrir', 'w:ter']); else for (const f of pz) a.push(['mid', '⏸️ ' + qName(f) + ' : en sommeil', 'f:' + f.id]);
    if (spe() && spe().sh) a.push([spe().sh.ok || spe().sh.st ? 'mid' : 'bad', (spe().sh.ty === 'pen' ? '📦 Pénurie ' + (spe().k === 'maison' ? speD('maison') : deProd(spe().k)) : '📉 Le prix ' + speD(spe().k) + ' s’est écroulé') + ' : encore ' + spe().sh.t + ' mois', 'w:came']);
    if (spe() && spe().cel >= 72 && !brasOn('law')) a.push(['bad', '🔎 ' + celN(spe().k) + ' prépare quelque chose', 'loi']);
    if (n.bil.eat && !S.used.chasse) a.push(['bad', '🐀 Les rats ont mangé ' + fmt(n.bil.eat), 'w:lav']);
    if (!car() && fondWhy() === false) a.push(['mid', '👑 Tu peux fonder ton cartel', 'w:cart']);
    if (car() && car().tr >= 60 && !(brasOn('law') && car().tr < 75)) a.push(['bad', '🌐 Ingrid Falk se rapproche', 'loi']);
    if (car() && car().off.length) a.push(['mid', '🌐 ' + (car().off.length > 1 ? car().off.length + ' routes bloquées' : 'Une route bloquée') + ' par la Brigade mondiale', 'w:cart']);
    if (S.sale > inf(60000 * Math.pow(3, S.grade)) && !Object.keys(n.fronts).length) a.push(['mid', '🧼 Beaucoup de liquide, aucune façade', 'w:lav']);
  }
  if (S.health < 35) a.push(['bad', '❤️ Ta santé est fragile', 'vie']); if (S.stress > 76) a.push(['bad', '😰 Stress au maximum', 'vie']); if (S.cash < 0) a.push(['bad', '🏦 Compte propre à découvert', 'vie']);
  if (S.mum.alive && S.mum.last > 5 && !jail) a.push(['mid', '🌷 Ta mère attend un coup de fil', 'vie']);
  if (S.addict > 40) a.push(['bad', '🌀 Tu ne contrôles plus ta conso', 'vie']);
  if (S.job && promoOk() === true) a.push(['mid', '⬆️ Tu peux demander à monter', 'work']);
  return a.length ? card('À voir', a.slice(0, 7).map(([c, t, go]) => `<button class="alert ${c}" data-a="go" data-go="${esc(go)}">${esc(t)}<span>›</span></button>`).join('')) : '';
}
function goalHtml() {
  const g = curGoal(); if (!g) return ''; const [v, m] = g.v(), p = clamp(v / m * 100); const r = Object.entries(g.r).map(([k, x]) => k === 'sale' ? fmt(inf(x)) : k === 'resp' ? '+' + x + ' respect' : k === 'malin' ? '+' + x + ' malice' : '').filter(Boolean).join(' · ');
  return `<section class="card goal"><p class="lbl">Objectif${r ? ' · ' + r : ''}</p><h3>${esc(g.t)}</h3><p class="mut sm">${esc(g.d)}</p><div class="gbar"><i style="width:${p}%"></i></div></section>`;
}
function phoneHtml() {
  if (!S.sms.length) return '';
  return card('Téléphone', S.sms.slice(0, 3).map(m => { const p = smsWho(m); return `<div class="sms">${p ? face(p, 40) : '<span class="unk">?</span>'}<div><small>${esc(p ? fullN(p) : m.n)}</small><p>${esc(m.x)}</p>${m.a == null ? `<div class="crep">${m.r.map((r, i) => `<button data-a="sms" data-id="${m.id}" data-i="${i}">${esc(r[0])}</button>`).join('')}</div>` : `<p class="mine">${esc(m.r[m.a][0])}</p><p class="res">${esc(m.o)}</p>`}</div></div>`; }).join(''));
}
function tabHome() {
  const [svg, cap] = homeScene(); let h = `<div class="scene">${svg}</div><p class="cap">${esc(cap)}</p>`;
  if (S.law.prison > 0) return h + jailHtml() + phoneHtml();
  h += nemHtml() + alertsHtml() + goalHtml() + brasHome() + phoneHtml(); const n = S.net, L = n && n.last;
  if (n) h += card('Le mois dernier', L ? `<div class="kpis">${kpi(car() ? 'Brassé' : 'Recette', fmt(car() && L.tot ? L.tot : L.ca))}${kpi('Bénéfice', sfmt(L.prof), L.prof >= 0 ? 'good' : 'bad')}${kpi('Clients', nb(L.cl))}${kpi('Blanchi', L.lav ? fmt(L.lav - L.com) : '—')}</div>${n.hist.length > 1 ? `<p class="mut sm">Bénéfice sur ${Math.min(14, n.hist.length)} mois</p>${barsHtml(n.hist.slice(-14))}` : ''}` + monthDet(L) : '<p class="mut">Appuie sur « Mois suivant » : la rue fait le reste.</p>');
  else if (S.job) { const j = S.job, nx = RANKS[j.rank + 1], r = promoOk(); h += card('Ta place', `<div class="kpis">${kpi('Poste', esc(rankN(j.rank)))}${kpi('Paye', fmt(jobPay()))}</div>${gaugeRow('📊 Résultats', j.perf)}${gaugeRow('🤝 Confiance du boss', j.rel)}` + (nx ? `<p class="mut sm">Une marche plus haut, la paye passe à <b>${fmt(inf(nx.s))}</b>.</p>${MONTS.m.html()}` : '<p class="mut sm">Au-dessus, il n’y a que la chaise du boss.</p>')); }
  else h += card('Et maintenant ?', '<p>Tu peux chercher un vrai travail, rejoindre un réseau, ou monter le tien.</p>' + acts(['taf', 'rejoindre', 'lancer']));
  h += card('Ta fortune', `<div class="big">${fmt(netWorth())}</div>${S.hist.nw.length > 2 ? spark(S.hist.nw) : '<p class="mut sm">La courbe arrive au fil des mois.</p>'}${rankLine()}`);
  if (S.news) h += `<section class="card news"><p class="lbl">À la une · ${esc(S.news.d)}</p><p class="hl">${esc(S.news.t)}</p></section>`;
  return h;
}
const monthDet = L => `<details class="det"><summary>Détail du mois</summary><div class="plan">${[['Recette des terrains', L.ca], ['Produits vendus', -L.cogs], ['Petites mains', -L.wages], ['Frais des terrains', -L.fx], ['Serre et labo', -(L.atel || 0)], ['Évaporé en route', -L.skim], ['Équipe proche', -L.crew], ['Amis bien placés', -L.bribe], ['Façades', L.fr], ['Étranger', L.intl], ['Vente en gros', L.gros], ['Tribut des gangs', L.trib], ['Commission de blanchiment', -L.com], ['Cartel', L.car], ['Frais du cartel', -(L.carC || 0)], ['Sociétés géantes', L.gea], ['Mangé par les rats', -(L.rats || 0)], ['Tout le monde se sert', -(L.glo || 0)], ['La part de ton associé', L.nem || 0]].filter(x => Math.round(x[1] || 0)).map(x => row(x[0], sfmt(x[1]), x[1] < 0 ? '' : 'good')).join('')}</div></details>`;

// ---------- Business / Taf ----------
function fourCard(f) {
  const L = f.last, g = gerOf(f);
  return `<button class="ucard" data-a="four" data-id="${f.id}"><span class="ic" style="background:${NET_COLS[S.net.color]}">${KINDS[f.k].e}</span><span class="t"><b>${esc(qName(f))}</b><small>${CITIES[f.city].n} · ${stars(f.R)}${g ? ' · 🗂️ ' + esc(first(g)) : bossOn(f) ? ' · toi' : ' · <span class="bad">sans gérant</span>'}</small></span><span class="v">${f.closed > 0 ? `<b class="bad">Fermé</b><small>${f.closed} mois</small>` : f.pause ? '<b>Sommeil</b><small>en pause</small>' : `<b class="${L && L.prof < 0 ? 'bad' : ''}">${L ? sfmt(L.prof) : 'Nouveau'}</b><small>${L ? nb(L.cl) + ' clients' : 'ouvre ce mois'}</small>`}</span></button>`;
}
function fourPage(f) {
  const L = f.last, r = calcFour(f), C = CONS[f.cons] || CONS.n, D = demOf(f), jail = S.law.prison > 0;
  let h = `<button class="back" data-a="fback">‹ Tous tes terrains</button><div class="scene">${fourScene(f)}</div><div class="uhead"><h2>${esc(qName(f))}</h2><span class="rt">${stars(f.R)}</span></div><p class="cap">${KINDS[f.k].e} ${KINDS[f.k].n}, ${CITIES[f.city].n}</p>`;
  if (D && !jail) h += `<button class="alert hot" data-a="dem" data-id="${f.id}">🏘️ ${esc(voisP(f, D.w).n)} : ${esc(D.t.charAt(0).toLowerCase() + D.t.slice(1))}<span>›</span></button>`;
  h += card('Le mois', `<div class="kpis">${kpi('Clients', L ? nb(L.cl) : '≈ ' + nb(r.cl))}${kpi('Bénéfice', L ? sfmt(L.prof) : '≈ ' + sfmt(r.prof), (L ? L.prof : r.prof) >= 0 ? 'good' : 'bad')}</div>` + (L && L.ca ? `<div class="costs">${[['Produits', L.cogs], ['Petites mains', L.wages], ['Frais', L.fx], ['Évaporé', L.skim]].filter(c => c[1] > 0).map(c => `<div><span>${c[0]}</span><i><b style="width:${clamp(c[1] / L.ca * 100)}%"></b></i><em>${Math.round(c[1] / L.ca * 100)} %</em></div>`).join('')}</div>` : '') + gaugeRow('🔥 Remplissage', Math.min(100, r.load * 100)) + `<p class="mut sm">${r.load > 1 ? 'Tu refuses du monde : passe à la formule au-dessus.' : r.need + (r.need > 1 ? ' petites mains en bas' : ' petite main en bas') + (r.me1 ? ', dont toi.' : '.')}</p>`);
  h += card('La consigne', segI('cons', f.id, Object.keys(CONS).map(k => [k, CONS[k].e, CONS[k].n]), f.cons) + `<p class="mut sm">${C.d}</p>`);
  h += card('La déco <small class="cnt">' + decN(f) + '/' + DSLOT[f.k] + '</small>', `<div class="dgrid">${Object.keys(DECO).map(k => { const on = f.dec[k]; return `<button data-a="deco" data-id="${f.id}" data-k="${k}" class="${on ? 'on' : ''}"><i>${DECO[k].e}</i><b>${DECO[k].s}</b><small>${on ? '✓ posé' : fmt(decoCost(f, k))}</small></button>`; }).join('')}</div>`);
  h += card('Agir', `<div class="acts">${fourActs(f).map((c, i) => `<button class="act" data-a="fa" data-id="${f.id}" data-i="${i}" ${c.dis ? 'disabled' : ''}><span class="t"><b>${esc(c.l)}</b><small>${esc(c.s || '')}</small>${c.dis && String(c.dis).trim() ? `<small class="why">${esc(c.dis)}</small>` : ''}</span></button>`).join('')}</div>`);
  if (f.rv && f.rv.length) h += card('Avis des clients', f.rv.map(v => `<div class="rv"><b>${'★'.repeat(v.s)}${'☆'.repeat(5 - v.s)}</b><p>${esc(v.x)}</p></div>`).join(''));
  return h;
}
let FCITY = '';
const subT = (k, l) => `<div class="subt ${l.length > 4 ? 'five' : ''}">${l.map(([v, e, n, b]) => `<button data-a="${k}" data-k="${v}" class="${(k === 'wsub' ? WSUB : MAPK) === v ? 'on' : ''}"><i>${e}</i>${n}${bdg(b)}</button>`).join('')}</div>`;
function tabWork() {
  if (S.law.prison > 0 && !S.net) return card('🔒 En prison', '<p>Rien à faire ici tant que tu es dedans.</p>');
  if (S.job) return jobHtml(); if (!S.net) return card('Et maintenant ?', '<p>Tout est possible, même le plus simple.</p>' + acts(['taf', 'rejoindre', 'lancer', 'etudes'])) + (S.legit ? card('Ton travail', `<p>${LEGIT.find(x => x.k === S.legit.k).e} <b>${esc(LEGIT.find(x => x.k === S.legit.k).n)}</b>, depuis ${S.legit.m} mois.</p><p class="mut sm">${esc(LEGIT.find(x => x.k === S.legit.k).d)}</p>` + acts(['quitleg'])) : '');
  const n = S.net, f = S.fv && fourById(S.fv); if (f) return fourPage(f);
  let h = subT('wsub', [['ter', '📍', 'Terrains'], ['came', '📦', 'Came', n.miss ? '!' : 0], ['coup', '🎭', 'Coups'], ['lav', '🧼', 'Blanchir', n.bil.eat && !S.used.chasse ? '!' : 0], ['cart', '👑', 'Cartel', !car() && fondWhy() === false ? '!' : car() && car().off.length ? '!' : 0]]);
  if (WSUB === 'ter') {
    // au-delà de 7 terrains, des onglets par ville évitent de faire défiler toute la liste
    const vs = CKEYS.filter(c => n.fours.some(f => f.city === c)), many = n.fours.length > 7 && vs.length > 1; if (!many || (FCITY && !vs.includes(FCITY))) FCITY = '';
    const l = n.fours.filter(f => !FCITY || f.city === FCITY), chips = many ? `<div class="chips">${[['', 'Tous']].concat(vs.map(c => [c, CITIES[c].n])).map(([c, t]) => `<button data-a="fcity" data-c="${c}" class="${FCITY === c ? 'on' : ''}" aria-pressed="${FCITY === c}">${t} <b>${c ? n.fours.filter(f => f.city === c).length : n.fours.length}</b></button>`).join('')}</div>` : '';
    const bp = brasOn('ter') || brasOn('exp') ? bras() : null; h += card('Tes terrains (' + n.fours.length + ')', (bp ? `<button class="alert bdm" data-a="go" data-go="bras">🤝 ${esc(first(bp))} s’en occupe${brasOn('exp') ? ', et en ouvre d’autres' : ''}<span>›</span></button>` : '') + `<div class="acts top">${actBtn('ouvrir')}${n.fours.some(f => f.pause) ? actBtn('reveil') : ''}</div>${chips}` + (l.length ? `<div class="ulist">${l.map(fourCard).join('')}</div>` : '<p>Plus un seul terrain. Le banc est toujours là.</p>'));
    h += card('Les règles de la maison', `<h4>Prix</h4>${seg('nset', 'P', PRIXS, n.P)}<h4>Payes des petites mains</h4>${seg('nset', 'wage', [[0, 'Radin'], [1, 'Correct'], [2, 'Généreux']], n.wage)}<p class="mut sm">${['Moins cher, mais ça gratte dans la sacoche.', 'Personne ne se plaint. Trop fort.', 'Meilleures notes, moins de vol, plus de fidélité.'][n.wage]}</p>`);
    h += card('Améliorer le réseau', Object.keys(UPG).map(k => { const U = UPG[k], has = n.upg[k], why = has ? '' : U.r > S.grade ? 'Il faut être ' + RG[U.r].n.toLowerCase() : poor(inf(U.p)) || ''; return `<button class="act" data-a="upg" data-id="${k}" ${has || why ? 'disabled' : ''}><span class="t"><b>${U.e} ${U.n}${has ? ' ✓' : ''}</b><small>${U.d}</small>${why ? `<small class="why">${esc(why)}</small>` : ''}</span><span class="ch"><span>${has ? 'En place' : fmt(inf(U.p))}</span></span></button>`; }).join(''), 'gap');
  } else if (WSUB === 'came') h += cameHtml();
  else if (WSUB === 'coup') h += card('Les coups', acts(['gofast', 'nuit', 'depouille', 'promo', 'fete', 'tournee', 'clip', 'guetjeu'])) + card('Vente en gros', n.gros ? `<div class="kpis">${kpi('Réseaux clients', nb(n.gros.u))}${kpi('Par mois', sfmt(n.gros.inc))}</div><p class="mut sm">Plus tu es respecté et en bons termes avec les gangs, plus ils se fournissent chez toi.</p>` : acts(['gros']));
  else if (WSUB === 'cart') h += cartelHtml();
  else h += lavHtml();
  return h;
}
const tab5 = (a, l, cur) => `<div class="subt five">${l.map(([k, e, t, b]) => `<button data-a="${a}" data-k="${k}" class="${cur === k ? 'on' : ''}" aria-pressed="${cur === k}"><i>${e}</i>${t}${bdg(b)}</button>`).join('')}</div>`;
let TIPS = [];
function cameHtml() {
  const n = S.net, bk = Object.values(n.mq).filter(m => m.fk).length, bh = n.hab.filter(h => h.et < 34).length, ba = ['serre', 'labo'].filter(a => n.prod[a] && (n.prod[a].stop > 0 || n.prod[a].et < 35)).length; TIPS = cameTips();
  let h = speHtml(); h += TIPS.length ? card('💡 L’équipe propose', TIPS.map((t, i) => `<div class="tip"><p>${esc(t.t)}</p><button class="mini" data-a="tip" data-i="${i}">${esc(t.b)}</button></div>`).join(''), 'tips') : '';
  h += tab5('csub', [['stock', '📦', 'Stock', n.miss ? '!' : 0], ['marq', '🏷️', 'Marques', bk], ['atel', '🌱', 'Ateliers', ba], ['cli', '🧍', 'Clients', bh], ['four', '🤝', 'Contacts']], CSUB);
  return h + {stock: stockHtml, marq: marqHtml, atel: atelHtml, cli: cliHtml, four: supHtml}[CSUB]();
}
function stockHtml() {
  const n = S.net, nd = needKg(), cap = stashCap(), tot = stashKg(), ks = PKEYS.filter(k => spe() ? speOn(k) : k !== 'maison' || (n.house && n.house.ok));
  let h = card('📦 La planque', `<p>${STASH[n.stash].e} <b>${STASH[n.stash].n}</b> · ${kg(tot)} sur ${kg(cap)}</p><div class="stk">${PKEYS.filter(k => n.st[k].kg > 0.001).map(k => `<i style="width:${n.st[k].kg / Math.max(cap, tot) * 100}%;background:${PRODS[k].c}" title="${esc(PRODS[k].n)}"></i>`).join('')}</div><h4>Ravitaillement</h4>${seg('nset', 'auto', [[1, '🤖 Automatique'], [0, '✋ Je commande']], n.auto ? 1 : 0)}<p class="mut sm">${n.auto ? 'Chaque mois, l’équipe achète juste ce qu’il faut au meilleur prix, avec ton liquide.' : 'À toi de commander chez les fournisseurs avant la fin du mois.'}</p>` + acts(['planque', 'gofast']));
  return h + card('Ta carte', ks.map(k => { const P = PRODS[k], s = n.st[k], m = S.mk[k], lock = P.r > S.grade, d = m.h.length > 1 ? m.m - m.h[Math.max(0, m.h.length - 4)] : 0, mo = nd[k] > 0 ? s.kg / nd[k] : 0, q = n.mq[k]; return `<div class="prod ${lock ? 'lock' : ''}">${q ? logoS(q, 42) : `<span class="pe" style="background:${P.c}">${P.e}</span>`}<div><b>${esc(P.n)}${q && k !== 'maison' ? ' <span class="mqn">« ' + esc(q.n) + ' »</span>' : ''}</b><small>${lock ? 'Il faut être ' + RG[P.r].n.toLowerCase() : `${kg(s.kg)}${s.kg > 0.001 ? ' · qualité ' + Math.round(s.q) : ''}${n.menu[k] && nd[k] > 0 ? ' · ' + (mo > 9 ? '9+' : NFK.format(mo)) + ' mois de stock' : ''}`}</small><small>${lock || (!n.menu[k] && NEWP.includes(k)) ? esc(P.d) : (k === 'maison' ? 'fait maison' : fmt(buyPrice(k)) + '/kg <span class="' + (d > 0.03 ? 'bad' : d < -0.03 ? 'good' : 'mut') + '">' + (d > 0.03 ? '▲' : d < -0.03 ? '▼' : '●') + '</span>') + ' · panier ' + fmt(sellPrice(k))}</small></div>${lock ? '<span class="mut">🔒</span>' : spe() ? '<span class="good">🎯</span>' : `<button class="sw ${n.menu[k] ? 'on' : ''}" data-a="menu" data-k="${k}" aria-pressed="${!!n.menu[k]}" aria-label="Vendre ${esc(P.n)}"><i></i></button>`}</div>`; }).join('') + `<h4>La coupe</h4>${seg('nset', 'coupe', COUPES.map((c, i) => [i, c.n]), n.coupe)}<p class="mut sm">${COUPES[n.coupe].d}</p>`);
}
function marqHtml() {
  const n = S.net, l = Object.keys(n.mq), full = mqN() >= mqMax(), solo = spe() && n.mq[spe().k], jail = S.law.prison > 0, why = jail ? 'Impossible depuis ta cellule' : full ? 'Tu en as déjà ' + mqN() + '. La prochaine au grade suivant' : poor(mqCost()) || '';
  return card('🏷️ Tes marques', (l.length ? `<div class="ulist">${l.sort((a, b) => n.mq[b].rep - n.mq[a].rep).map(k => { const m = n.mq[k]; return `<button class="ucard" data-a="mqo" data-k="${k}">${logoS(m, 46)}<span class="t"><b>${esc(m.n)}</b><small>${PRODS[k].e} ${esc(PRODS[k].n)} · ${spe() && !n.menu[k] ? 'en sommeil' : esc(mqW(m.rep).toLowerCase())}</small>${m.fk ? '<small class="bad">Quelqu’un la copie</small>' : ''}</span><span class="v"><b>${Math.round(m.rep)}</b><small>renommée</small></span></button>`; }).join('')}</div>` : '<p>Pour l’instant, on vend « le truc marron » et « le truc vert ». Un nom et un logo, et tout change : ça se vend mieux, et plus cher.</p>') + (solo ? '<p class="mut sm">Une seule came, une seule marque.' + (l.length > 1 ? ' Les autres dorment, elles ne perdent rien.' : '') + '</p>' : `<div class="acts"><button class="act" data-a="mqnew" ${why ? 'disabled' : ''}><span class="t"><b>✏️ Créer une marque</b><small>${mqN()}/${mqMax()} · la qualité fait la renommée</small>${why ? `<small class="why">${esc(why)}</small>` : ''}</span><span class="ch"><span>${fmt(mqCost())}</span></span></button></div>`)) +
    card('Où on la voit', '<p class="mut sm">Sur le menu peint du hall, et sur la fresque géante si tu en poses une : elle affiche ta marque la plus connue.</p>');
}
function atelHtml() {
  const n = S.net; return ['serre', 'labo'].map(a => { const D = ATEL[a], x = n.prod[a], lock = !x && D.r > S.grade; return card(D.e + ' ' + D.n, (x ? `<div class="uscene">${atelScene(a, x.lv, x)}</div>` : '') + `<button class="ucard" data-a="atel" data-k="${a}" ${lock ? 'disabled' : ''}><span class="ic soft">${x ? PRODS[x.k].e : D.e}</span><span class="t"><b>${x ? esc(D.nv[x.lv - 1]) : lock ? 'Pas encore pour toi' : 'Produire toi-même'}</b><small>${x ? 'Niveau ' + x.lv + ' · état ' + Math.round(x.et) + ' · qualité ' + Math.round(atelQ(a)) : lock ? 'Il faut être ' + RG[D.r].n.toLowerCase() : 'Deux fois moins cher que chez un fournisseur'}</small>${x && x.stop > 0 ? '<small class="bad">À l’arrêt</small>' : ''}</span><span class="v"><b>${x ? (x.out ? kg(x.out) : '—') : fmt(inf(D.p[0]))}</b><small>${x ? 'ce mois-ci' : 'pour ouvrir'}</small></span></button>`); }).join('') + (n.house ? card('✨ ' + esc(n.house.n), `<div class="narr">${logoS(n.house, 58)}<p>${n.house.ok ? 'Ta création. ' + AMB[n.house.a].e + ' ' + AMB[n.house.a].n + '. Personne d’autre n’en a.' : 'Encore ' + n.house.t + ' mois de mise au point.'}</p></div>`) : '');
}
function cliHtml() {
  const n = S.net; return card('🧍 Qui vient chez toi', `<div class="sgrid">${SKEYS.filter(s => !spe() || SEG[s].like.includes(spe().k)).map(s => { const v = n.seg[s]; return `<button data-a="seg" data-k="${s}"><i>${SEG[s].e}</i><b>${SEG[s].n}</b><span class="bar"><b style="width:${v}%;background:${colV(v)}"></b></span><small>${esc(segSay(s))}</small></button>`; }).join('')}</div><p class="mut sm">Un groupe content achète plus de ce qu’il aime. Touche-le pour voir ses goûts.</p>`) +
    card('🧡 Tes habitués', n.hab.length ? `<div class="ulist">${n.hab.map(h => `<button class="ucard hab" data-a="hab" data-id="${h.id}">${face(habP(h), 46)}<span class="t"><b>${esc(h.n)}</b><small>${PRODS[h.k].e} ${esc(h.d)}</small></span><span class="v"><b class="${h.et < 36 ? 'bad' : ''}">${esc(habW(h.et))}</b></span></button>`).join('')}</div>` : '<p class="mut">Des visages vont finir par revenir. Tu apprendras leurs prénoms.</p>') + (S.stat.sorti || S.stat.perdu ? `<p class="mut sm ctr">${S.stat.sorti ? S.stat.sorti + ' sorti' + (S.stat.sorti > 1 ? 's' : '') + ' d’affaire. ' : ''}${S.stat.perdu ? S.stat.perdu + ' perdu' + (S.stat.perdu > 1 ? 's' : '') + '.' : ''}</p>` : '');
}
function supHtml() {
  return card('🤝 Fournisseurs', `<div class="ulist">${Object.keys(SUPS).map(s => { const U = SUPS[s], R = S.sup[s], no = !R.met || U.r > S.grade, dl = [R.ct && R.ct.t > 0 ? '📄 −' + Math.round(R.ct.d * 100) + ' %' : '', R.cr > 0 ? '🕰️ crédit' : '', R.ex > 0 ? '🔒 exclusif' : ''].filter(Boolean).join(' · '); return `<button class="ucard" data-a="sup" data-id="${s}" ${no ? 'disabled' : ''}>${no ? '<span class="ic soft">❔</span>' : face(supP(s), 46)}<span class="t"><b>${no ? 'Contact inconnu' : esc(U.n)}</b><small>${no ? 'Il te faut plus de respect' : (U.p.length > 5 ? 'Tout' : U.p.map(k => PRODS[k].n).join(', ')) + ' · qualité ' + U.q}</small>${dl ? `<small class="good">${dl}</small>` : ''}</span><span class="v"><b>${no ? '' : '×' + NF2.format(U.x * (1 - ctD(s)))}</b><small>${no ? '' : R.off > 0 ? 'injoignable' : 'prix'}</small></span></button>`; }).join('')}</div><p class="mut sm">Touche un visage pour négocier : contrat, crédit ou exclusivité. Ta parole vaut <b>${Math.round(S.parole)}</b>.</p>`);
}
function lavHtml() {
  const n = S.net, ks = Object.keys(n.fronts), cap = lavCap(), L = n.last;
  return card('🧼 Rendre l’argent propre', `<div class="kpis">${kpi('Liquide', fmt(S.sale))}${kpi('Propre', fmt(S.cash), S.cash < 0 ? 'bad' : '')}</div><h4>Intensité</h4>${seg('nset', 'lav', LAVN.map((x, i) => [i, x[1]]), n.lav)}<p class="mut sm">${ks.length ? 'Jusqu’à <b>' + fmt(cap * LAVN[n.lav][0]) + '</b> par mois, moins une commission de ' + Math.round(lavCom() * 100) + ' %. On garde toujours de quoi payer l’équipe et la came.' : 'Il te faut une façade : un commerce où l’argent entre sale et ressort propre.'}${S.law.gel > 0 ? ' <span class="bad">Comptes gelés encore ' + S.law.gel + ' mois.</span>' : ''}</p>${L && L.lav ? `<p class="good sm">Le mois dernier : ${fmt(L.lav - L.com)} de propre.</p>` : ''}` + acts(['cousin', 'offshore'])) +
    card('Tes façades', (ks.length ? `<div class="ulist">${ks.map(k => `<div class="ucard still"><span class="ic soft">${FRONTS[k].e}</span><span class="t"><b>${esc(FRONTS[k].n)}${n.fronts[k] > 1 ? ' ×' + n.fronts[k] : ''}</b><small>${esc(FRONTS[k].d)}</small></span><span class="v"><b>${fmt(FRONTS[k].cap * n.fronts[k] * S.eco.infl)}</b><small>par mois</small></span></div>`).join('')}</div>` : '') + `<div class="acts top">${actBtn('facade')}</div>`) + bilHtml() + geaHtml();
}
function jobHtml() {
  const j = S.job, b = PP(j.boss), G1 = GANGS[j.gang];
  return `<div class="scene">${jobScene()}</div><p class="cap">Touche les gens, touche les choses.</p>` + card(RANKS[j.rank].e + ' ' + esc(rankN(j.rank)), `<p class="mut">${esc(RANKS[j.rank].d)}</p><div class="kpis">${kpi('Paye en liquide', fmt(jobPay()))}${kpi('Coups d’éclat', RANKS[j.rank + 1] ? MONTS.m.faits() + ' sur ' + MONTS.m.need() : '✓')}</div>${gaugeRow('📊 Résultats', j.perf)}${gaugeRow('🤝 ' + esc(fullN(b)), j.rel)}${j.warn ? `<p class="bad sm">⚠️ ${j.warn} erreur${j.warn > 1 ? 's' : ''} sur 3.</p>` : ''}${MONTS.m.html(1)}` + acts(['guetjeu', 'heures', 'service', 'observer', 'monter'])) +
    card('À côté', `<h4>Ton petit carnet de clients</h4>${seg('jset', 'carnet', [[0, 'Non'], [1, 'Trois habitués'], [2, 'Un vrai carnet']], j.carnet)}<p class="mut sm">Tu vends un peu pour toi, avec sa came. Ça rapporte, jusqu’au jour où il l’apprend.</p>` + acts(['gratte', 'mates'])) +
    card('L’avenir', `<p class="mut">${esc(G1.n)} : ${esc(G1.d)}</p>` + acts(['lancer', 'coup', 'partir']));
}

// ---------- Équipe ----------
let GEROP = false;
function tabTeam() {
  const n = S.net; let h = '';
  if (n) {
    const tc = p => { const f = n.fours.find(x => x.ger === p.id), due = storyDue(p) && !isBras(p); return `<button class="tcard ${p.off > 0 ? 'off' : ''} ${due ? 'due' : ''}" data-a="crew" data-id="${p.id}">${face(p, 54)}<span><b>${esc(first(p))}</b><small>${ROLES[p.role].e} ${esc(roleN(p))}</small><small>${f ? esc(qName(f)) : '★'.repeat(p.sk)}</small></span><span class="mb"><span>Loyauté<i><b style="width:${p.loy}%;background:${colV(p.loy)}"></b></i></span><span>Humeur<i><b style="width:${p.mood}%;background:${colV(p.mood)}"></b></i></span></span>${due ? '<i class="bdg">!</i>' : ''}${p.spy ? `<em>🕵️ chez ${esc(GANGS[p.spy].c)}</em>` : p.off > 0 ? `<em>${p.jail ? 'en prison' : p.g === 'f' ? 'absente' : 'absent'}, ${p.off} mois</em>` : isBras(p) ? '<em>🤝 bras droit</em>' : ''}</button>`; };
    const by = (a, b) => isBras(b) - isBras(a) || storyDue(b) - storyDue(a) || b.sk - a.sk, pr = n.crew.filter(p => p.role !== 'ger').sort(by), ge = n.crew.filter(p => p.role === 'ger').sort((a, b) => isBras(b) - isBras(a) || storyDue(b) - storyDue(a) || a.loy - b.loy), no = n.fours.filter(f => !gerOf(f)).length, moi = n.fours.filter(bossOn).length, jl = S.law.prison > 0;
    h += tpHtml() + brasHtml() + card('Tes proches', (pr.length ? `<div class="team">${pr.map(tc).join('')}</div>` : n.crew.length ? '<p class="mut">Un gros bras pour les embrouilles, une nourrice pour la planque, un comptable pour le reste : chacun aide à sa façon.</p>' : '<p>Personne pour l’instant. Un gérant pour tes terrains, un gros bras pour les embrouilles, une nourrice pour la planque : chacun aide à sa façon.</p>') + `<div class="acts top"><button class="act" data-a="recruit" ${jl ? 'disabled' : ''}><span class="t"><b>🤫 Recruter</b><small>Quatre profils par mois · ${crewN()}/${crewMax()} proches, sans compter les gérants</small></span><span class="go">›</span></button></div>`);
    if (ge.length || no > 2) h += card('Tes gérants (' + ge.length + ')', (no > 1 ? `<div class="acts"><button class="act" data-a="gerall" ${jl ? 'disabled' : ''}><span class="t"><b>🗂️ Nommer partout d’un coup</b><small>${no > moi ? no - moi + ' terrain' + (no - moi > 1 ? 's' : '') + ' sans gérant' + (moi ? ', et ' + moi + ' que tu tiens toi-même' : '') : 'Tu en tiens encore ' + moi + ' toi-même'}</small></span><span class="go">›</span></button></div>` : '') + (ge.length > 6 ? `<details class="det"${GEROP ? ' open' : ''}><summary data-a="gerop">Voir les ${ge.length} gérants, les moins loyaux d’abord</summary>${GEROP ? `<div class="team">${ge.map(tc).join('')}</div>` : ''}</details>` : ge.length ? `<div class="team">${ge.map(tc).join('')}</div>` : ''));
    h += card('Ce que ton équipe apporte', RKEYS.filter(r => r !== 'ger').map(r => { const v = pow(r); return `<div class="pp-row"><span class="fc">${ROLES[r].e}</span><span><b>${ROLES[r].n} ${v ? '<span class="good">' + '★'.repeat(Math.round(Math.min(5, v))) + '</span>' : '<span class="mut">personne</span>'}</b><small>${ROLES[r].d}</small></span></div>`; }).join(''));
  } else if (S.job) {
    const b = PP(S.job.boss), ms = S.job.mates.map(PP).filter(Boolean);
    h += card('Le boss', `<button class="cv" data-a="in" data-k="boss">${face(b, 62)}<span><b>${esc(fullN(b))}</b><small>${esc(traitN(b))} · ${b.age} ans</small><small>Confiance : ${esc(relW(S.job.rel))}</small></span></button>`) + card('Tes collègues', ms.map(p => `<button class="cv" data-a="in" data-k="m:${p.id}">${face(p, 54)}<span><b>${esc(p.n)}</b><small>${esc(traitN(p))} : ${esc(TR(p).d)}</small><small>${esc(relW(p.rel))}</small></span></button>`).join('') + '<p class="mut sm">Si tu prends la place du boss un jour, c’est eux qui décideront.</p>' + acts(['mates']));
  } else h += card('Ton équipe', '<p>Personne. C’est reposant, et un peu silencieux.</p>');
  const o = Object.values(S.ppl).filter(p => ['partner', 'pote', 'contact'].includes(p.role));
  if (o.length) h += card('Ton carnet', o.map(p => `<div class="pp-row">${face(p, 44)}<span><b>${esc(p.n)}</b><small>${p.role === 'partner' ? 'En couple' + (p.jobn ? ', ' + esc(p.jobn) : '') : p.role === 'contact' ? 'Ancien collègue' : S.arc.frere && S.arc.frere.id === p.id ? 'Ta famille' : 'Ami d’enfance'} · ${esc(relW(p.rel))}</small></span></div>`).join(''));
  return h;
}

// ---------- Carte ----------
// place des noms de villes sur la carte : l gauche, r droite, t dessus, b dessous
const LBC = {strasbourg: 'l', clermont: 'l', valence: 'l', toulouse: 'l', montpellier: 't', marseille: 'b', lehavre: 't'};
function franceMap() {
  const n = S.net; return `<svg viewBox="0 0 400 ${MAPS.fr.h}" class="map" role="img" aria-label="Carte de France"><path d="${MAPS.fr.p}" class="land"/>${CKEYS.map(c => { const [x, y] = CITY_XY[c], C = CITIES[c], q = C.q.map((_, i) => nemHold(qk(c, i)) ? '!' : S.q[qk(c, i)]), m = q.filter(o => o === 'me').length, R = 9 + C.q.length * 1.1, w = q.some(o => o && S.gangs[o] && S.gangs[o].war); let a = -Math.PI / 2; const st = Math.PI * 2 / q.length; const sl = q.slice().sort((a1, b1) => (b1 === 'me') - (a1 === 'me')).map(o => { const x1 = x + Math.cos(a) * R, y1 = y + Math.sin(a) * R; a += st; const x2 = x + Math.cos(a - 0.09) * R, y2 = y + Math.sin(a - 0.09) * R; return `<path d="M${x} ${y}L${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${o === 'me' ? NET_COLS[n ? n.color : 'gris'] : o === '!' ? NC().col : o ? GANGS[o].col : 'var(--empty)'}" opacity="${o && o !== 'me' ? 0.72 : 1}"/>`; }).join('');
    const L = LBC[c] || 'r', lx = L === 'l' ? x - R - 4 : L === 'r' ? x + R + 4 : x, ly = L === 't' ? y - R - 6 : L === 'b' ? y + R + 14 : y + 4 + (c === 'valence' ? 4 : 0); return `<g class="city" data-a="city" data-c="${c}" role="button" aria-label="${C.n}"><circle cx="${x}" cy="${y}" r="${R + 13}" fill="transparent"/>${w ? `<circle cx="${x}" cy="${y}" r="${R + 4}" class="war"/>` : ''}<circle cx="${x}" cy="${y}" r="${R + 2}" class="rim"/>${sl}<circle cx="${x}" cy="${y}" r="${R * 0.52}" class="hub"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="num">${m || ''}</text><text x="${lx}" y="${ly}" text-anchor="${L === 'l' ? 'end' : L === 'r' ? 'start' : 'middle'}" class="cn">${C.n === 'Clermont-Ferrand' ? 'Clermont' : C.n}</text></g>`; }).join('')}</svg>`;
}
function worldMap(k) {
  const M = MAPS[k], n = S.net, l = Object.keys(COUNTRIES).filter(c => COUNTRIES[c].m === k);
  return `<svg viewBox="0 0 400 ${M.h}" class="map" role="img" aria-label="${k === 'eu' ? 'Carte d’Europe' : 'Carte du monde'}"><rect width="400" height="${M.h}" class="sea"/><path d="${M.land}" class="land dim"/>${k === 'eu' ? `<path d="${M.c.fr}" class="home"/><text x="177" y="172" text-anchor="middle" class="cn">France</text>` : ''}${l.map(c => { const on = n && n.intl[c], [x, y] = M.xy[c]; return `<g class="ctry ${on ? 'on' : ''}" data-a="ctry" data-k="${c}" role="button" aria-label="${COUNTRIES[c].n}"><path d="${M.c[c]}"/><circle cx="${x}" cy="${y}" r="${k === 'eu' ? 17 : 15}" fill="transparent"/><text x="${x}" y="${y + (k === 'eu' ? 6 : 4)}" text-anchor="middle" font-size="${k === 'eu' ? 19 : 14}">${COUNTRIES[c].e}</text>${on ? `<g transform="translate(${x + (k === 'eu' ? 13 : 10)} ${y - (k === 'eu' ? 11 : 9)})"><circle r="${k === 'eu' ? 9 : 7}" fill="${NET_COLS[n.color]}" stroke="#fff"/><text y="3.500" text-anchor="middle" class="num" style="font-size:${k === 'eu' ? 10 : 8.500}px">${on.u}</text></g>${(on.d || 0) >= 5 ? `<text x="${x}" y="${y - (k === 'eu' ? 13 : 10)}" text-anchor="middle" font-size="${k === 'eu' ? 15 : 12}">👑</text>` : ''}` : ''}</g>`; }).join('')}</svg>`;
}
function tabMap() {
  const n = S.net; let h = subT('mapk', [['fr', '🇫🇷', 'France'], ['eu', '🇪🇺', 'Europe'], ['wo', '🌍', 'Monde']]);
  if (MAPK === 'fr') {
    h += `<div class="mapw">${franceMap()}</div><p class="cap">Touche une ville. Chaque part du cercle est un quartier : ${n ? `<b style="color:var(--hd)">${myQ().length}</b> sur ${Object.keys(S.q).length} à toi.` : 'la couleur dit qui le tient.'}</p>`;
    if (n) h += nemHtml() + conqHtml();
    if (n) h += card('🗣️ Ta parole', `${gaugeRow('Ce qu’elle vaut', S.parole)}<p class="mut sm">${esc(parW(S.parole))}. Tenir un pacte la fait monter, trahir la fait plonger. Elle compte dans chaque négociation.</p>`);
    h += card('Les réseaux du pays', rankHtml() + '<p class="mut sm">Classés par quartiers tenus.</p>');
    const gsort = GKEYS.filter(k => !S.gangs[k].dead).sort((a, b) => S.gangs[b].war - S.gangs[a].war || gangPow(b) - gangPow(a)).concat(GKEYS.filter(k => S.gangs[k].dead));
    h += card('Les gangs', `<div class="ulist">${gsort.map(k => { const g = S.gangs[k], G1 = GANGS[k]; return `<button class="ucard" data-a="gang" data-id="${k}"><span class="ic" style="background:${g.dead ? 'var(--line)' : G1.col}">${G1.e}</span><span class="t"><b>${esc(G1.n)}</b><small>${g.dead ? 'Fini' : (S.job && S.job.gang === k ? 'Ton réseau · ' : g.war ? '<span class="bad">En guerre' + (g.w ? ' ' + g.w.a + '-' + g.w.b : '') + '</span> · ' : g.ally ? '<span class="good">Allié</span> · ' : g.pact > 0 ? '<span class="good">Pacte</span> · ' : '') + (g.spy ? '🕵️ · ' : '') + esc(chefP(k).n) + ' · ' + esc(relW(g.rel).toLowerCase())}</small></span><span class="v"><b>${g.dead ? '—' : gangPow(k)}</b><small>force</small></span></button>`; }).join('')}</div>`);
  } else {
    h += `<div class="mapw">${worldMap(MAPK)}</div><p class="cap">${n && S.grade >= 3 ? 'Touche un pays pour t’y implanter.' : 'Il faut être caïd pour t’implanter à l’étranger.'}</p>`;
    const l = Object.keys(COUNTRIES).filter(c => COUNTRIES[c].m === MAPK);
    if (n && S.grade >= 3) h += card('🏴 Tout d’un coup', '<div class="acts">' + cBtn('intla', MAPK === 'eu' ? '🇪🇺 Toute l’Europe' : '🌍 Le reste du monde', 'S’implanter, investir, ou prendre des pays entiers', conqJail()) + '</div>');
    h += card(MAPK === 'eu' ? 'L’Europe' : 'Plus loin', `<div class="ulist">${l.map(k => { const C = COUNTRIES[k], c = n && n.intl[k]; return `<button class="ucard" data-a="ctry" data-k="${k}"><span class="ic soft">${C.e}</span><span class="t"><b>${C.n}</b><small>${c ? nb(c.u) + ' points sur ' + C.pot + (c.d >= 5 ? ' · 👑 tout est à toi' : c.d ? ' · 👑 palier ' + c.d + ' sur 5' : ' · niveau ' + c.lv) : 'Prix ×' + NF2.format(C.rate) + (C.ch ? ' · ' + PRODS[C.ch].n.toLowerCase() + (C.ch === 'shit' ? ' moins cher' : ' moins chère') : '')}</small></span><span class="v"><b class="${c && c.inc < 0 ? 'bad' : ''}">${c ? sfmt(c.inc || 0) : fmt(inf(C.cost))}</b><small>${c ? 'par mois' : 'pour t’implanter'}</small></span></button>`; }).join('')}</div>`);
  }
  return h;
}

// ---------- Keufs ----------
// où vont les jauges le mois prochain, et pourquoi
function lawWhy() {
  const t = S.t + 1, H = heatParts(t), h2 = heatNext(S.heat, t), D = dosParts(h2, t), d2 = dosNext(S.dos, h2, t), seen = dosSeen(), nb1 = v => String(v >= 9.95 ? Math.round(v) : Math.round(v * 10) / 10).replace('.', ',');
  const mv = (a, b) => { const x = Math.round(b) - Math.round(a); return x > 0 ? `<b class="bad">+${x}</b>` : x < 0 ? `<b class="good">−${-x}</b>` : '<b>stable</b>'; }, li = (l, s, c) => l.filter(x => x[2] >= 0.05).map(x => row(x[0] + ' ' + esc(x[1]), s + nb1(x[2]), c)).join('');
  const dw = d2 > S.dos + 0.4 ? '<b class="bad">il grossit</b>' : d2 < S.dos - 0.4 ? '<b class="good">il maigrit</b>' : '<b>stable</b>', bd = brasOn('law') ? bras() : null;
  return `<div class="trd"><span>Le mois prochain</span><span>🔥 ${mv(S.heat, h2)}</span><span>🗂️ ${seen ? mv(S.dos, d2) : dw}</span></div>` + (bd ? `<p class="mut sm">${esc(first(bd))} s’en occupe dès que ça dépasse ${bdLim()}.</p>` : '') +
    `<details class="det"><summary>Pourquoi ça bouge ?</summary><h4>🔥 La chaleur</h4><div class="plan">${li(H.up, '+', 'bad')}${row('🌬️ Elle retombe seule', '−' + nb1(Math.min(S.heat, S.heat * H.r + H.f)), 'good')}</div><h4>🗂️ Le dossier</h4><div class="plan">${li(D.up, '+', 'bad')}${li(D.dn, '−', 'good')}</div><p class="mut sm">Des guetteurs, un ami au commissariat, du matériel et la consigne « Discret » : tout monte moins vite.</p></details>`;
}
function tabLoi() {
  const L = S.law, D = DST[S.dst]; let h = '';
  if (L.trial) h += card('⚖️ Procès dans ' + L.trial.m + ' mois', `${gaugeRow('📁 L’accusation', L.trial.str, true)}${gaugeRow('⚖️ Ta défense', clamp(defP()))}<p class="mut sm">Chances de relaxe aujourd’hui : <b>${Math.round(relaxP() * 100)} %</b>.</p>` + acts(['defense', 'expert', 'temoin', 'avocat']));
  if (L.hit > 0) h += card('🎯 Contrat sur ta tête', `<p>Encore ${L.hit} mois à regarder derrière toi. Tes gros bras te protègent : force <b>${force()}</b>.</p>`);
  if (L.cav > 0) h += card('🏃 En cavale', `<p>Encore <b>${L.cav} mois</b> à tenir. Pas de coup de fil à la famille.</p>`);
  h += card('L’enquête', `<div class="narr">${face(VASS, 64)}<p><b>Commandante Vasseur</b><br>${esc(D.d)}</p></div>${gaugeRow('🔥 Chaleur', S.heat, true)}${L.rip || S.grade >= 3 ? gaugeRow('🗂️ Dossier', S.dos, true) : `<p class="sm">🗂️ Dossier : <b>${esc(D.n)}</b></p>`}<p class="mut sm">La chaleur fait tomber les descentes. Le dossier, lui, finit au tribunal.${S.net && !L.rip ? ' Un ami au commissariat te montrerait son épaisseur exacte.' : ''}</p>` + (L.prison > 0 ? '' : lawWhy()));
  h += card('Calmer le jeu', acts(S.net ? ['profil', 'menage', 'fete'] : ['profil', 'menage']) + (S.net && S.net.crew.length ? `<button class="alert bdm" data-a="${brasHere() ? 'go' : 'bras'}" data-go="bras">${brasHere() ? '🤝 ' + esc(first(bras())) + (S.net.bd.on.law ? ' s’en occupe au-dessus de ' + bdLim() + '. Changer' : ' peut s’en occuper : à activer') : bras() ? '🤝 ' + esc(first(bras())) + ' n’est pas là. Choisir quelqu’un d’autre' : '🤝 Un bras droit peut s’en occuper à ta place'}<span>›</span></button>` : ''));
  if (S.net) h += card('Les gros moyens', acts(['rideau', 'lacher', 'vice']));
  h += celHtml() + traqueHtml();
  h += card('Tes appuis', acts(['avocat', 'ripou', 'elu']) + `<p class="mut sm">Avocat : <b>${esc(law().n)}</b>${L.rip ? ' · 📱 le cousin veille' : ''}${L.elu ? ' · 🏛️ la mairie aussi' : ''}${L.rec ? ' · ' + L.rec + ' condamnation' + (L.rec > 1 ? 's' : '') + ' au casier' : ' · casier vierge'}${L.brac > 0 ? ' · bracelet encore ' + L.brac + ' mois' : ''}</p>`);
  if (S.net || S.job) h += card('🌅 Arrêter', '<p class="mut">On peut toujours arrêter. Plus tu montes, plus la porte est lourde.</p>' + acts(['ranger']));
  return h;
}
function jailHtml() {
  const j = S.law.jail; if (!j) return ''; jailDef(j);
  let h = tab5('jsub', [['cell', '🛏️', 'Cellule'], ['cour', '🏀', 'Cour'], ['marche', '🍜', 'Marché'], ['belle', '🌙', 'La belle'], ['dehors', '📞', 'Dehors']], JSUB);
  if (JSUB === 'cell') h += card('🔒 Encore ' + S.law.prison + ' mois', `<div class="narr">${face(j.codet, 58)}<p>${S.g === 'f' ? 'Ta codétenue' : 'Ton codétenu'}, <b>${esc(j.codet.n)}</b>, est ${esc(j.codet.k)}.</p></div>${gaugeRow('🫡 Respect', j.resp)}${gaugeRow('🔥 Tension', j.tens, true)}${gaugeRow(S.g === 'f' ? '🛏️ Codétenue' : '🛏️ Codétenu', j.codet.rel)}<p class="mut sm">${j.clan ? CLANS[j.clan].e + ' Avec ' + esc(loN(CLANS[j.clan].n)) + '. ' : 'Sans clan pour l’instant : va faire un tour dans la cour. '}🍜 ${j.nou} paquet${j.nou > 1 ? 's' : ''} de nouilles.</p>` + acts(['codet', 'parloir', 'sportJ', 'biblio', 'bonneJ', 'respJ']));
  else if (JSUB === 'cour') h += card('Les quatre clans', `<div class="ulist">${CLK.map(c => `<button class="ucard" data-a="clan" data-k="${c}">${face(clanP(c), 46)}<span class="t"><b>${CLANS[c].e} ${esc(CLANS[c].n)}</b><small>${esc(CLANS[c].b)}</small></span><span class="v"><b class="${j.clan === c ? 'good' : ''}">${j.clan === c ? 'Ton clan' : Math.round(j.rc[c])}</b><small>relation</small></span></button>`).join('')}</div><p class="mut sm">Se rapprocher d’un clan en vexe un autre : Anciens contre Muscu, Cuistots contre Lecture. Les plans d’évasion passent par eux.</p>`);
  else if (JSUB === 'marche') h += card('🍜 ' + j.nou + ' paquet' + (j.nou > 1 ? 's' : ''), (j.rum ? `<p class="rum">👂 « ${esc(TROC[j.rum.k].n)} : ${j.rum.up ? 'ça va manquer le mois prochain' : 'un camion entier arrive'}. »</p>` : '') + `<div class="troc">${TRK.map(k => { const p = trocP(k), o = j.mp[k] || p; return `<div><i>${TROC[k].e}</i><span><b>${TROC[k].n}</b><small>${p} 🍜 <em class="${p > o ? 'up' : p < o ? 'dn' : ''}">${p > o ? '▲' : p < o ? '▼' : '●'}</em></small></span><button data-a="troc" data-k="${k}" data-d="-1" ${j.inv[k] ? '' : 'disabled'} aria-label="Vendre ${TROC[k].n}">−</button><b class="q">${j.inv[k]}</b><button data-a="troc" data-k="${k}" data-d="1" ${j.nou >= p && casN() < CASIER ? '' : 'disabled'} aria-label="Acheter ${TROC[k].n}">+</button></div>`; }).join('')}</div><p class="mut sm">Ton casier : ${casN()} sur ${CASIER}. Achète quand c’est bas, revends quand ça manque.</p>` + acts(['atelJ', 'gamelle'])) +
    card('À quoi ça sert', `<div class="acts">${DEPJ.map((d, i) => { const why = d.once && j[d.k] ? 'Déjà acheté' : S.used['dp' + d.k] ? 'Déjà fait ce mois-ci' : poorN(d.n) || ''; return `<button class="act" data-a="depj" data-i="${i}" ${why ? 'disabled' : ''}><span class="t"><b>${d.e} ${esc(d.l)}</b><small>${d.s}</small>${why ? `<small class="why">${esc(why)}</small>` : ''}</span><span class="ch"><span>${nouT(d.n)}</span></span></button>`; }).join('')}</div>`);
  else if (JSUB === 'belle') { const P = j.plan && PLANS[j.plan], n = P ? escS() : 0, rd = P && j.esc >= 99; h += card(P ? P.e + ' ' + esc(planN(j.plan)) : '🌙 La belle', P ? `<p>${esc(ME(P.d))}</p><div class="steps">${[0, 1, 2].map(i => `<div class="${i < n ? 'ok' : ''}"><i>${i < n ? '✓' : i + 1}</i>${esc(planSt(j.plan, i))}</div>`).join('')}</div>` + (rd ? '<button class="next big" data-a="belle">C’est cette nuit</button>' : acts(['evasion'])) + '<div class="acts"><button class="act" data-a="planp"><span class="t"><b>🔄 Changer de plan</b><small>Tu perds une étape</small></span></button></div>' : `<p>Trois plans, trois clans. On prépare pendant des mois, puis on passe sous les projecteurs en une minute. Raté, c’est cinq mois de plus. Réussi, c’est un an de cavale.</p><div class="acts"><button class="act" data-a="planp"><span class="t"><b>🗺️ Choisir un plan</b><small>Il faut l’appui d’un clan</small></span><span class="go">›</span></button></div>`); }
  else { const p = interim(), n = S.net; h += card('Qui tient la maison ?', n ? `<button class="ucard" data-a="interim">${p ? face(p, 46) : '<span class="ic soft">🪑</span>'}<span class="t"><b>${p ? esc(p.n) : 'Personne'}</b><small>${p ? '★'.repeat(p.sk) + ' · ' + esc(loyG(p)) : 'Choisis quelqu’un de sûr'}</small></span><span class="go">›</span></button>${j.news ? `<p class="rum">📨 ${esc(j.news)}</p>` : ''}<h4>Tes ordres</h4>${segI('ordj', 'ord', Object.keys(ORDJ).map(k => [k, ORDJ[k].e, ORDJ[k].n]), j.ord)}<p class="mut sm">${ORDJ[j.ord].d}</p>${n.last ? `<div class="kpis">${kpi('Le mois dernier', sfmt(n.last.prof), n.last.prof >= 0 ? 'good' : 'bad')}${kpi('Ça s’évapore', Math.round(jailSkim() * 100) + ' %')}</div>` : ''}` + acts(['telJ']) : '<p>Tu n’as pas de réseau dehors. Personne n’attend tes ordres. C’est presque reposant.</p>') + card('Tes affaires', acts(['avocat', ...(S.net || S.job ? ['ranger'] : [])])); }
  return h;
}

// ---------- Vie ----------
function tabVie() {
  const H1 = HOMES[S.home], C = CARS[S.car], p = PP(S.partner), M = S.mum;
  let h = card('Ta vie', `<div class="plan">${row('Logement', H1.e + ' ' + H1.n + (S.homeOwned ? ' (à toi)' : ''))}${row('Véhicule', C.e + ' ' + C.n)}${row('Amour', p ? (S.married ? '💍 ' : '💘 ') + esc(p.n) : 'Célibataire')}${row('Enfants', S.kids.length ? S.kids.map(k => esc(k.n.split(' ')[0]) + ' (' + kidAge(k) + ')').join(', ') : 'Aucun')}${S.flags.chat ? row('Chat', '🐈 ' + esc(S.flags.chat)) : ''}${Object.keys(S.lux).some(k => S.lux[k]) ? row('Objets', Object.keys(S.lux).filter(k => S.lux[k]).map(k => LUX[k].e).join(' ')) : ''}${row('Dépenses', fmt(livingCost()) + '/mois')}${invValue() > 1 ? row('Placements', fmt(invValue())) : ''}</div>${gaugeRow('❤️ Santé', S.health)}${gaugeRow('😊 Moral', S.happy)}${gaugeRow('😰 Stress', S.stress, true)}${p ? gaugeRow('💞 Couple', p.rel) : ''}${S.addict > 5 ? gaugeRow('🌀 Addiction', S.addict, true) : ''}`);
  if (S.law.prison > 0) return h + card('Tout le reste attend dehors', `<p>Pas de vacances, pas de médecin, pas de dimanche. Dans l’onglet Cellule, il te reste le parloir.</p>${M.alive ? gaugeRow('🌷 Ta mère', M.rel) : ''}`);
  h += M.alive ? card('Ta mère', `<div class="narr">${face(mumP(), 66)}<p>${esc(M.know > 85 ? 'Elle sait. Elle n’en parle pas, mais elle sait.' : M.know > 45 ? 'Elle se doute de quelque chose. Elle compte tes baskets.' : 'Elle croit que tu fais de la « logistique ».')}</p></div>${gaugeRow('🌷 Relation', M.rel)}` + acts(['appeler', 'dimanche', 'cadeau'])) : card('Ta mère', '<p>Son manteau est encore dans l’entrée.</p>');
  h += card('La famille', FAM8.html());
  h += card('Amour et famille', acts(p ? ['diner', 'foyer', 'mariage', 'bebe', 'potes'] : S.kids.length ? ['sortir', 'foyer', 'potes'] : ['sortir', 'potes']));
  h += card('Souffler', acts(['dormir', 'sport', 'vacances', 'psy', 'medecin', ...(S.addict > 12 ? ['cure'] : []), 'casino']));
  h += card('Train de vie', acts(['logement', 'voiture', 'luxe', 'placements']) + '<p class="mut sm">Ce qui se voit fait monter la chaleur. Payer en liquide aussi.</p>');
  h += folHtml() + paysHtml();
  h += card('L’avenir', acts(['etudes', ...(!S.job && !S.net ? ['taf', 'quitleg'] : []), ...(S.age >= 45 ? ['retraite'] : [])]));
  return h;
}

// ---------- Plus ----------
const GUIDE = [
  ['📅', 'Le temps', '« Mois suivant » fait tourner la rue. Entre deux mois, fais ce que tu veux : la plupart des actions se font une fois par mois.'],
  ['💵', 'Liquide et propre', 'La rue rapporte du liquide. La maison, les façades et la caution demandent du propre. Une façade transforme l’un en l’autre.'],
  ['👀', 'Bosser pour un réseau', 'Résultats, malice et confiance du boss font monter. Dès charbonneur, tu peux partir monter le tien. Plus haut, tu peux prendre sa chaise.'],
  ['📍', 'Tes terrains', 'Chaque quartier libre peut accueillir un terrain. Sans gérant, tu en suis deux toi-même. Au-delà, ça fuit.'],
  ['🤝', 'Le bras droit', 'Onglet Équipe : nomme quelqu’un, et il règle les demandes, les terrains, l’argent et la came. Il peut aussi ouvrir de nouveaux terrains. Tu fixes son budget, il ne le dépasse jamais.'],
  ['🏰', 'Tout prendre d’un coup', 'Onglet Carte : ouvre tous les quartiers libres, prends une ville ou un gang entier, avec une valise ou en une nuit. Une guerre gagnée peut finir en assaut final. Et un baron peut viser tout le pays.'],
  ['👑', 'Le cartel', 'Dès baron, avec trois pays. Tu produis, tu transportes, et ton empire écoule : le plus petit des trois décide. Plus tu tiens de terrains, de pays et de gangs, plus ça brasse. Une fois installé au maximum, un pays se prend palier par palier.'],
  ['🌐', 'La Brigade mondiale', 'Ingrid Falk suit les gros cartels. Au-dessus de 45 de traque, elle bloque des routes. Des dîners, un mois de silence ou une route offerte la calment. Ton bras droit peut s’en charger.'],
  ['🐀', 'Trop de billets', 'Au-delà de ce que ta réserve garde au sec, les rats se servent. Prends plus grand, engage des chats, ou blanchis avec des sociétés géantes.'],
  ['💛', 'Acheter le pays', 'Onglet Vie : de grands travaux te rendent populaire. Assez populaire, tu peux te présenter. Un mandat calme les keufs.'],
  ['🛋️', 'Déco et voisins', 'Touche un terrain : consigne, déco visible à l’écran, voisins. Au-dessus de 70, ils te préviennent. En dessous de 25, ils appellent les flics.'],
  ['🌙', 'La soirée', 'Une fois par mois, tiens la file toi-même : sers, refuse, aide.'],
  ['🕯️', 'Le grand ennemi', 'Dès chef de quartier, quelqu’un t’en veut. Affaiblis cette personne, cherche sa faille ou parle-lui : à 25 de puissance, c’est toi qui choisis la fin. Ton bras droit peut s’en charger.'],
  ['🕳️', 'La taupe', 'Les indices décrivent les habitudes de celui ou celle qui parle : compare avec tes cinq suspects. Un piège blanchit des innocents, un face-à-face donne une impression. Accuser à tort coûte cher.'],
  ['🎙️', 'Le procès', 'Trouve la phrase que le dossier contredit, attaque les pièces bancales, puis parle à chaque juré selon son caractère. Il te faut trois voix sur cinq.'],
  ['🎚️', 'La difficulté', 'Trois niveaux, à changer quand tu veux dans Plus, Réglages. Elle joue surtout sur la fin : ce que les milliards te coûtent, la Brigade mondiale et ton ennemi.'],
  ['🎯', 'La spécialité', 'Business, puis Came : ne vends plus qu’une came. Tu montes en rang, tu fixes les prix, et chaque came a son pouvoir. En face : pénuries, prix qui chutent, et une cellule de keufs dédiée. Changer coûte cher.'],
  ['📦', 'La came', 'Le ravitaillement est automatique tant que tu as du liquide, de la place et des fournisseurs. Le convoi divise le prix par deux, avec un risque : route, mer ou montagne.'],
  ['🏷️', 'Marques et clients', 'Un nom, un logo, et la qualité fait la renommée. Chaque groupe de clients a ses goûts : l’équipe te dit ce qui manque.'],
  ['🌱', 'Serre et labo', 'Produire coûte moitié moins cher qu’acheter. Un chef d’atelier évite les pannes.'],
  ['🗺️', 'Les quartiers', 'Un par mois : de force, avec une valise, ou en retournant quelqu’un. Un gang affaibli en guerre finit par déposer les armes.'],
  ['🗣️', 'Les chefs', 'Chacun a son caractère. En face à face, trois tours pour convaincre. En guerre, une manche par mois : tenir bat frapper, frapper bat ruser, ruser bat tenir.'],
  ['🐍', 'La loyauté', 'Paye à l’heure, parle à tes gars, garde leur moral : ils ne te lâcheront pas. Un infiltré mal traité peut changer de camp.'],
  ['🍜', 'En prison', 'Quatre clans, un marché en paquets de nouilles, quelqu’un qui tient la maison, et trois plans pour la belle.'],
  ['🔥', 'Chaleur et dossier', 'La chaleur amène les descentes, le dossier finit au tribunal. L’onglet Keufs montre ce qui les fait monter et comment les calmer. Ton bras droit peut les garder sous une limite.'],
  ['👥', 'Les gens', 'Un ❗ veut dire qu’on a un truc important à te dire. La loyauté se gagne en parlant, pas seulement en payant.'],
  ['🌅', 'Les sorties', 'Payer, passer la main, tout balancer ou disparaître. Tu peux te ranger, trouver un travail et tenir.'],
  ['🧬', 'Après toi', 'Un enfant ou ton bras droit peut continuer l’histoire.']];
function tabPlus() {
  const got = ACH.filter(a => S.ach[a[0]]).length;
  return card('💾 Sauvegardes', `<p class="mut sm">Sauvegarde automatique${CLOUD.state === 'on' ? ', aussi dans ton compte Claude' : ' dans ce navigateur'}. Emplacement ${SLOT}.</p>` + slotsHtml() + `<div class="acts top"><button class="act" data-a="export"><span class="t"><b>📋 Copier un code de sauvegarde</b><small>Pour garder une copie ou changer d’appareil</small></span></button><button class="act" data-a="import"><span class="t"><b>📥 Coller un code</b><small>Remplace la partie de cet emplacement</small></span></button><button class="act" data-a="newgame"><span class="t"><b>✨ Nouvelle partie</b><small>Un autre départ, une autre histoire</small></span></button></div>`) +
    card('🏆 Succès (' + got + '/' + ACH.length + ')', `<div class="achs">${ACH.map(a => `<div class="achv ${S.ach[a[0]] ? 'on' : ''}"><b>${a[1]} ${esc(a[2])}</b><small>${esc(a[3])}</small></div>`).join('')}</div>`) +
    card('📜 Chronique', S.log.slice(0, 40).map(l => `<div class="logl"><span>${esc(l.d)}</span>${esc(l.t)}</div>`).join('')) +
    card('❓ Comment jouer', GUIDE.map(g => `<div class="pp-row"><span class="fc">${g[0]}</span><span><b>${g[1]}</b><small>${g[2]}</small></span></div>`).join('')) +
    card('🔊 Réglages', difSeg() + '<h4>Sons des mini-jeux</h4>' + `<div class="seg">${[[1, 'Avec'], [0, 'Sans']].map(([v, l]) => `<button data-a="son" data-v="${v}" class="${SON.on === !!v ? 'on' : ''}">${l}</button>`).join('')}</div><h4>⏱️ Galères en direct</h4><div class="seg">${[[1, 'Avec chrono'], [0, 'Sans chrono']].map(([v, l]) => `<button data-a="chrono" data-v="${v}" class="${CHR.on === !!v ? 'on' : ''}">${l}</button>`).join('')}</div>`) + '<div class="share"><claude-share></claude-share></div>' + aideHtml();
}
// une seule fois, pour les parties commencées avant la mise à jour
const newsModal = () => ({e: '🆕', cat: 'net', title: 'Du nouveau partout', text: `<div class="nvl">${[['🛋️', 'Tes terrains', 'Déco, consigne, voisins et soirée à jouer. Touche un terrain.'], ['🏷️', 'La came', 'Marques, serre, labo, nouveaux produits et clients. Business, puis Came.'], ['🗣️', 'Les chefs', 'Négocier, faire la guerre en manches, infiltrer, trahir. Carte, puis touche un gang.'], ['🧭', 'Les convois', 'Route, mer ou montagne. Business, puis Coups.'], ['🍜', 'La prison', 'Clans, marché, intérim et évasion à jouer.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div><p class="mut sm">Ta partie continue comme avant. Ta fortune est aussi calculée plus justement : un terrain prend sa vraie valeur en six mois.</p>`, choices: [{l: 'On y va', f: () => { S.flags.nv2 = 1; return null; }}]});
// la mise à jour du bras droit et des conquêtes
const news3 = () => ({e: '🤝', cat: 'net', title: 'Moins de paperasse, plus de quartiers', text: `<div class="nvl">${[['🤝', 'Un bras droit', 'Il règle les demandes, nomme les gérants, agrandit, décore et blanchit. Onglet Équipe.'], ['🏗️', 'L’expansion toute seule', 'Tu fixes son budget et la zone, il ouvre des terrains.'], ['🏰', 'L’assaut final', 'Gagne une guerre, puis prends tous leurs quartiers en une nuit.'], ['🏴', 'Tout d’un coup', 'Onglet Carte : une ville entière, un gang entier, ou tous les quartiers libres.'], ['🌙', 'La grande nuit', 'Pour les barons : tous les gangs du pays, la même nuit.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div>`, choices: S && S.net && S.net.crew.some(p => !(p.off > 0) && !p.spy) && !bras() ? [{l: '🤝 Nommer mon bras droit', f: () => { S.flags.nv3 = 1; return brasPick(); }}, {l: 'Plus tard', f: () => { S.flags.nv3 = 1; return null; }}] : [{l: 'On y va', f: () => { S.flags.nv3 = 1; return null; }}]});
// ce qui a changé depuis la dernière fois que cette partie a été ouverte
const news4 = () => ({e: '🚔', cat: 'loi', title: 'Les keufs lâchent un peu l’affaire', text: `<div class="nvl">${[['🔥', 'Ça monte moins vite', 'Environ deux fois moins vite, et une descente alourdit moins le dossier.'], ['🕶️', 'Des gestes plus forts', 'Plus c’est haut, plus le profil bas, le ménage et la fête en enlèvent.'], ['🤝', 'Ton bras droit s’en occupe', 'Il garde la chaleur et le dossier sous ta limite. Onglet Équipe.'], ['🔒', 'Trois gros moyens', 'Baisser les rideaux, lâcher un terrain, chercher le vice de procédure. Onglet Keufs.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div>`, choices: [{l: 'On y va', f: () => { S.flags.nv4 = 1; return null; }}]});
const news5 = () => ({e: '👑', cat: 'net', title: 'On passe aux milliards', text: `<div class="nvl">${[['👑', 'Ton propre cartel', 'Dès baron, avec trois pays. Tu fournis le monde entier. Business, puis Cartel.'], ['🏴', 'Des pays entiers', 'Port, capitale, ministères : palier par palier, tout le pays est à toi. Onglet Carte.'], ['👊', 'Les gangs bossent pour toi', 'Dès parrain : un par un, ou tous ensemble au grand banquet.'], ['🏢', 'Un empire légal', 'Dix sociétés géantes, pour blanchir des centaines de millions. Business, puis Blanchir.'], ['🐀', 'Trop de billets', 'Les rats mangent ce qui dépasse. Des planques géantes, des chats, et une chasse à jouer.'], ['🎡', 'Folies et pays', 'Un domaine, un zoo, des hôpitaux, une élection. Onglet Vie.'], ['🌹', 'Le record à battre', 'Don Aurelio : 1,8 milliard en un mois, 30 milliards de fortune.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div><p class="mut sm">Rien n’a de date : tout dépend de la taille de ton empire.</p>`, choices: S && S.net && !car() && fondWhy() === false ? [{l: '👑 Fonder mon cartel', f: () => { S.flags.nv5 = 1; return fondModal(); }}, {l: 'Plus tard', f: () => { S.flags.nv5 = 1; return null; }}] : [{l: 'On y va', f: () => { S.flags.nv5 = 1; return null; }}]});
const news6 = () => ({e: '🎯', cat: 'came', title: 'Et si tu ne vendais qu’une came ?', text: `<div class="nvl">${[['🎯', 'Ta spécialité', 'Une seule came, et des clients qui viennent de partout. Business, puis Came.'], ['👑', 'Cinq rangs', 'De petit nouveau à ' + (S && S.g === 'f' ? 'reine' : 'roi') + ' de ta came. En route, c’est toi qui fixes les prix.'], ['⚡', 'Un pouvoir par came', 'Le shit attire la foule, la coke se vend plus cher, le CBD rapporte du propre…'], ['🔎', 'Une cellule rien que pour toi', 'Et des pénuries, et des prix qui chutent. Ton bras droit sait gérer.'], ['🧭', 'Ton cartel suit', 'Il ne produit plus que ça : les tonnes et les prix changent.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div>`, choices: S && S.net && S.net.fours.length && !spe() && speLock() === false ? [{l: '🎯 Choisir ma came', f: () => { S.flags.nv6 = 1; return spePick(); }}, {l: 'Plus tard', f: () => { S.flags.nv6 = 1; return null; }}] : [{l: 'Bien vu', f: () => { S.flags.nv6 = 1; return null; }}]});
const newsQ = o => { if (!o.flags.nv2) pushModal(newsModal()); if (!o.flags.nv3) pushModal(news3()); if (!o.flags.nv4) pushModal(news4()); if (!o.flags.nv5) pushModal(news5()); if (!o.flags.nv6) pushModal(news6()); if (!o.flags.nv7) pushModal(news7()); if (!o.flags.nv8) pushModal(news8()); };
const news8 = () => ({e: '🕳️', cat: 'loi', title: 'Méfie-toi, et prépare-toi', text: `<div class="nvl">${[['🕳️', 'La taupe', 'Un jour, quelqu’un de ton équipe parlera à Vasseur. N’importe qui, sauf ton bras droit.'], ['🔎', 'L’enquête', 'Des indices à recouper, des pièges, des face-à-face. Puis tu accuses, et tu décides.'], ['🎙️', 'Ton procès', 'Deux témoins, des preuves, cinq jurés et ta plaidoirie. Trois voix, et tu sors libre.'], ['💼', 'Pas envie ?', 'Ton avocat plaide à ta place, comme avant.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div>`, choices: [{l: 'Je garde l’œil ouvert', f: () => { S.flags.nv8 = 1; return null; }}]});
const aideHtml = () => `<p class="aide">Empire Clandestin est une fiction : gangs, quartiers et personnages sont inventés. Dans la vraie vie, ça finit en cellule ou au cimetière. Pour toi ou pour un proche : <b>Drogues info service, 0 800 23 13 13</b>, tous les jours de 8 h à 2 h, anonyme et gratuit.</p>`;
function slotsHtml() {
  let h = '<div class="slots">';
  for (let n = 1; n <= NSLOT; n++) { const o = n === SLOT && S ? S : readSlot(n), s = summary(o); h += `<div class="slot ${n === SLOT ? 'on' : ''}"><span class="sn">${n}</span><span class="t">${s ? `<b>${esc(s.name)}${s.over ? ' 🕯️' : ''}</b><small>${esc(s.status)} · ${esc(s.date)} · ${fmt(s.nw)}</small>` : '<b>Libre</b><small>Aucune partie</small>'}</span>` + (n === SLOT && S ? '<em>En cours</em>' : s ? `<span class="sb"><button class="mini" data-a="slot" data-n="${n}">Jouer</button><button class="mini" data-a="slotdel" data-n="${n}" aria-label="Supprimer l’emplacement ${n}">🗑️</button></span>` : `<button class="mini" data-a="slotnew" data-n="${n}">Créer</button>`) + '</div>'; }
  return h + '</div>';
}

// ---------- Écran de départ, écran de fin ----------
const STARTS = [['guetteur', '👀', 'Guetteur', '18 ans, 200 € en poche. Tu fais le guet en bas d’une tour, et tu grimpes jusqu’à la chaise du boss.'], ['solo', '🎒', 'Indé, en solo', '21 ans, une sacoche, un banc et ton propre nom. Zéro patron, zéro filet.'], ['heritier', '🧬', 'Héritier du clan', '25 ans. Ton père vient de tomber : à toi les terrains, 160 000 € de dette et une guerre en cours.'], ['prison', '🚪', 'Sortie de prison', '31 ans, un sac plastique et un bracelet à la cheville. Quelqu’un t’avait balancé.']];
function startHtml() {
  const has = [1, 2, 3].map(n => ({n, s: summary(readSlot(n))})).filter(x => x.s), sel = (k, l, cur, lab) => `<label class="fld">${lab}<select data-ng="${k}">${l.map(([v, t]) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const net = NG.start === 'solo' || NG.start === 'heritier';
  return `<div class="startwrap"><div class="hero"><div class="heros">${heroScene()}</div><h1>Empire<br>Clandestin</h1></div><div class="wrap"><p class="tag">D’une chaise en bas d’une tour au trône de toute la rue. Ton réseau, ta famille, Vasseur dans le rétro.</p>` +
    (has.length ? card('Continuer', has.map(x => `<button class="ucard" data-a="slot" data-n="${x.n}"><span class="ic soft">${x.n}</span><span class="t"><b>${esc(x.s.name)}${x.s.over ? ' 🕯️' : ''}</b><small>${esc(x.s.status)} · ${esc(x.s.date)}</small></span><span class="v"><b>${fmt(x.s.nw)}</b></span></button>`).join('')) : '') +
    card('Nouvelle partie', `<div class="two"><label class="fld">Prénom<input type="text" data-ng="name" id="ng-name" maxlength="16" placeholder="Sacha" value="${esc(NG.name)}" autocomplete="off"></label><label class="fld">Nom<input type="text" data-ng="sur" id="ng-sur" maxlength="18" placeholder="Minuit" value="${esc(NG.sur)}" autocomplete="off"></label></div><p class="fld">Ta tête</p>${looksHtml('ngset', NG.look || 0)}<h4>Ton départ</h4>` + STARTS.map(([k, e, t, d]) => `<button class="opt ${NG.start === k ? 'on' : ''}" data-a="ngset" data-k="start" data-v="${k}" aria-pressed="${NG.start === k}"><span class="oe">${e}</span><span><b>${t}</b><small>${d}</small></span></button>`).join('') +
      `<h4>Ta difficulté</h4>` + DIF.map((D, i) => `<button class="opt ${+NG.diff === i ? 'on' : ''}" data-a="ngset" data-k="diff" data-v="${i}" aria-pressed="${+NG.diff === i}"><span class="oe">${D.e}</span><span><b>${D.n}</b><small>${D.d}</small></span></button>`).join('') +
      sel('city', CKEYS.map(c => [c, CITIES[c].n]), NG.city, 'Ta ville') + (net ? `<div class="two"><label class="fld">Nom du réseau<input type="text" data-ng="netName" id="ng-net" maxlength="20" placeholder="${NG.start === 'heritier' ? 'Maison ' + esc(NG.sur || 'Minuit') : 'La Maison'}" value="${esc(NG.netName)}" autocomplete="off"></label>${sel('color', Object.keys(NET_COLS).map(c => [c, cap1(c)]), NG.color, 'Couleur')}</div>` : '') +
      sel('slot', [1, 2, 3].map(n => { const s = summary(readSlot(n)); return [n, n + ' · ' + (s ? 'remplace ' + s.name : 'libre')]; }), NG.slot || SLOT, 'Emplacement de sauvegarde') + `<button class="next big" data-a="start">Descendre en bas ▶</button>`) + aideHtml() + `</div></div>`;
}
function endHtml() {
  const r = S.over === 'range', got = ACH.filter(a => S.ach[a[0]]).length;
  return `<div class="startwrap"><div class="wrap"><div class="scene">${benchScene()}</div><h1 class="endt">${r ? 'Rangé pour de bon'.replace('Rangé', S.g === 'f' ? 'Rangée' : 'Rangé') : 'Fin de route'}</h1><p class="tag">${esc(S.name)} ${esc(S.sur)}, ${S.age} ans${S.gen > 1 ? ', génération ' + S.gen : ''}. ${r ? 'Une vie entière devant toi, et personne derrière.' : 'Le hall est plein. Il manque quelqu’un.'}</p>` + card('Le bilan', `<div class="kpis">${kpi('Fortune', fmt(netWorth()))}${kpi('Respect', nb(S.resp))}${kpi('Succès', got + '/' + ACH.length)}${kpi('Mois joués', nb(S.t))}</div>`) + card('Les grands moments', S.log.slice(0, 24).map(l => `<div class="logl"><span>${esc(l.d)}</span>${esc(l.t)}</div>`).join('')) + `<button class="next big" data-a="newgame">Nouvelle partie ▶</button>${aideHtml()}</div></div>`;
}

// ---------- Rendu ----------
const scroller = () => $('#app .scroller');
function toTop() { const s = scroller(); if (s) s.scrollTop = 0; try { window.scrollTo(0, 0); } catch (e) {} }
function render(keep) {
  syncHouse(); const app = $('#app'); if (!app) return; const old = scroller(), y = old ? old.scrollTop : 0; let body;
  if (!S || VIEW === 'start') body = `<div class="scroller">${startHtml()}</div>`; else if (S.over) body = `<div class="scroller">${endHtml()}</div>`;
  else { if (!navItems().some(n => n[0] === S.tab)) S.tab = 'home'; if (S.fv && !fourById(S.fv)) S.fv = null; body = `<div class="scroller">${headerHtml()}${pillsHtml()}<main class="wrap">${{home: tabHome, work: tabWork, team: tabTeam, map: tabMap, loi: tabLoi, vie: tabVie, plus: tabPlus}[S.tab]()}</main></div>${dockHtml()}`; }
  app.innerHTML = body; typo(app); app.querySelectorAll('svg.scn,svg.map').forEach(s => s.addEventListener('click', () => {}));   // sans écouteur direct, l'iPhone n'envoie pas de clic sur un dessin
  const s = scroller(); if (s) s.scrollTop = y; if (!keep) showModal();
}
const TYPO = /\u00ab | ([?!:;%\u20ac\u00bb])/g, nbsp = t => t.replace(TYPO, (m, c) => c ? '\u00a0' + c : '\u00ab\u00a0');
function typo(el) { if (!el || !document.createTreeWalker) return; const w = document.createTreeWalker(el, 4); let n; while ((n = w.nextNode())) { const t = n.nodeValue; if (t.length > 2 && / [?!:;%\u20ac\u00bb]|\u00ab /.test(t) && n.parentNode.tagName !== 'TEXTAREA') n.nodeValue = nbsp(t); } }
// les galères en direct : on peut couper le chrono dans l'onglet Plus
let TMR = null; const CHR = {on: true}; try { CHR.on = localStorage.getItem('empire-bitume-chrono') !== '0'; } catch (e) {}
function modalTimer(m) {
  if (TMR) { clearInterval(TMR); TMR = null; } if (!m || !m.tm || !CHR.on || typeof setInterval === 'undefined') return; if (m.left == null) m.left = m.tm; let last = Date.now();
  TMR = setInterval(() => {
    const n = Date.now(), dt = Math.min(0.5, (n - last) / 1000); last = n; if (Q[0] !== m) { clearInterval(TMR); TMR = null; return; } if (document.visibilityState === 'hidden' || GM) return; m.left -= dt; const b = $('#mtm'); if (b) { b.style.width = clamp(m.left / m.tm * 100) + '%'; b.classList.toggle('hot', m.left < 6); }
    if (m.left <= 0) { clearInterval(TMR); TMR = null; let r = null; try { r = m.td ? m.td() : null; } catch (e) { console.error(e); } const k = Q.indexOf(m); if (k >= 0) Q.splice(k, 1); if (typeof r === 'string' && r) { toast('⏱️ Trop tard. ' + r); logm(m.e + ' ' + m.title + ' : ' + r); } flushNotes(); if (S) save(); render(); }
  }, 100);
}
function showModal() {
  const el = $('#modal'), m = Q[0]; if (!m) { modalTimer(null); el.hidden = true; el.innerHTML = ''; if (!GM) document.body.classList.remove('lock'); return; }
  el.hidden = false; document.body.classList.add('lock');
  el.innerHTML = `<div class="sheet cat-${m.cat || 'sys'}" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="sh-head"><span class="badge">${m.e || '🏙️'}</span><h2 id="mt">${esc(m.title)}</h2>${Q.length > 1 ? `<em>+${Q.length - 1}</em>` : ''}</div>${m.tm && CHR.on ? `<div class="mtm"><i id="mtm" style="width:${clamp((m.left == null ? m.tm : m.left) / m.tm * 100)}%"></i></div>` : ''}<div class="sh-body">${m.text || ''}</div><div class="choices ${m.g2 ? 'g2' : ''}">${(m.choices || [{l: 'OK'}]).map((c, i) => `<button data-a="ch" data-i="${i}" ${c.w ? 'class="w"' : ''} ${c.dis ? 'disabled' : ''}><b>${esc(c.l)}</b>${c.s ? `<small>${esc(c.s)}</small>` : ''}${c.dis && String(c.dis).trim() && c.dis !== true ? `<small class="why">${esc(c.dis)}</small>` : ''}</button>`).join('')}</div></div>`;
  typo(el); el.querySelectorAll('svg.scn').forEach(s => s.addEventListener('click', () => {})); modalTimer(m);
}
function refreshModal() { const a = $('#modal .sheet'), y = a ? a.scrollTop : 0; showModal(); const b = $('#modal .sheet'); if (b) b.scrollTop = y; }
function toast(t) {
  const box = $('#toast'); if (!box || !t) return; const d = document.createElement('div'); d.className = 'tst'; d.textContent = nbsp(t); box.appendChild(d); while (box.children.length > 2) box.firstChild.remove();
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 300); }, clamp(1800 + t.length * 32, 2600, 6200));
}
function flushNotes() { const n = NOTES.splice(0); n.slice(-3).forEach(toast); }
function open1(m) { if (m) { Q.unshift(m); showModal(); } }
const done1 = r => { flushNotes(); if (typeof r === 'string' && r) toast(r); else if (r && r.title) Q.unshift(r); if (S) save(); render(); };
function collectVals() { const v = {}; document.querySelectorAll('#modal input[data-k],#modal select[data-k],#modal textarea[data-k]').forEach(i => { v[i.dataset.k] = i.value; }); return v; }
function choose(i) {
  const m = Q[0]; if (!m) return; const c = (m.choices || [{l: 'OK'}])[i]; if (!c || c.dis) return; let r = null;
  // la situation a pu changer pendant que la fenêtre attendait
  if (m.id && m.cat !== 'life' && m.cat !== 'job' && m.cat !== 'loi' && !S.net && !S.job && !/^(a_|s_|v_)/.test(m.id)) { Q.shift(); render(); return; }
  try { r = c.f ? c.f(collectVals()) : null; } catch (e) { console.error(e); toast('⚠️ Oups : ' + e.message); r = null; }
  if (r && typeof r === 'object' && r.title) Q[Q.indexOf(m) >= 0 ? Q.indexOf(m) : 0] = r;
  else { const k = Q.indexOf(m); if (k >= 0) Q.splice(k, 1); if (typeof r === 'string' && r) { toast(r); if (m.id && S) logm(m.e + ' ' + m.title + ' : ' + r); } }
  if (S && !S.net && !S.job) Q = Q.filter((x, k) => k === 0 && Q[0] === r || !(x.id && /^(n_|j_|k_|s_)/.test(x.id)));
  flushNotes(); if (S) save(); render(); const sh = $('#modal .sheet'); if (sh) sh.scrollTop = 0;
}
const looksModal = () => ({e: '🪞', cat: 'life', title: 'Ta tête', text: '<p class="mut sm">C’est elle qu’on voit sur la chaise.</p>' + looksHtml('look', S.look || 0), choices: [{l: 'Parfait'}]});
function mateModal(p) { return {e: '💬', cat: 'job', title: fullN(p), text: `<div class="pcard">${face(p, 72)}<div><b>${esc(traitN(p))}</b><small>${esc(TR(p).d)}</small><small>${p.age} ans · ${esc(relW(p.rel))}</small></div></div>` + bub(p, esc(G(p, pick(['« Tu crois que le boss sait qu’on parle de lui ? »', '« Moi je reste six mois. Ça fait quatre ans que je dis ça. »', '« T’as pas un chargeur ? »', '« Ma mère croit que je suis en alternance. »', '« Si je crie, c’est un flic. Si je crie deux fois, c’est une guêpe. »', '« J’ai mal au dos. J’ai dix-neuf ans et j’ai mal au dos. »', '« Un jour, je me casse d’ici. Lundi. Ou mardi. »'])))), choices: [{l: 'Partager un sandwich', dis: S.used['mt' + p.id] ? 'Déjà fait ce mois-ci' : false, f: () => { S.used['mt' + p.id] = 1; p.rel = clamp(p.rel + 6); return ok('Moitié-moitié. Il a pris la grosse moitié.'.replace('Il', p.g === 'f' ? 'Elle' : 'Il'), {happy: 2}); }}, F0]}; }
function bossModal() { const b = PP(S.job.boss), G1 = GANGS[S.job.gang]; return {e: G1.e, cat: 'job', title: fullN(b), text: `<div class="pcard">${face(b, 72)}<div><b>${esc(G1.n)}</b><small>${esc(traitN(b))} : ${esc(TR(b).d)}</small></div></div>${gaugeRow('🤝 Confiance', S.job.rel)}` + bub(b, esc(S.job.rel > 70 ? pick(['« T’as mangé ? » Venant de lui, c’est une déclaration.', '« Assieds-toi. » Il n’y a qu’une chaise. Il s’est levé.']) : S.job.rel > 40 ? pick(['« Parle vite. »', '« T’es pas à ton poste, là. »']) : pick(['Il ne te regarde pas. C’est volontaire.', '« T’es qui, déjà ? »']))), choices: [F0]}; }

// ---------- Clics ----------
const H = {
  tab: d => { if (S.tab === d.t && d.t === 'work') S.fv = null; S.tab = d.t; render(); toTop(); },
  go: d => { const [a, b] = d.go.split(':'); if (a === 'f') { S.fv = b; WSUB = 'ter'; S.tab = 'work'; } else if (a === 'w') { WSUB = b; S.fv = null; S.tab = 'work'; } else if (a === 's') { const p = PP(b), m = p && storyModal(p); if (!m) render(); open1(m || (p && crewModal(b))); return; } else if (a === 'g') return open1(gangModal(b)); else if (a === 'd') { const f = fourById(b); return open1(f && demModal(f)); } else if (a === 'h') return open1(habModal(b)); else if (a === 'p') return open1(crewModal(b)); else if (a === 'c') { CSUB = b; WSUB = 'came'; S.fv = null; S.tab = 'work'; } else if (a === 'tp') return open1(tpModal()); else if (a === 'bras') { if (!bras()) return open1(brasPick()); S.tab = 'team'; } else { S.tab = a; if (a === 'work') S.fv = null; } render(); toTop(); },
  act: d => { sonGo(); const r = doAct(d.id); done1(r); }, four: d => { S.fv = d.id; S.tab = 'work'; render(); toTop(); }, fback: () => { S.fv = null; render(); toTop(); },
  fa: d => { const f = fourById(d.id), c = f && fourActs(f)[+d.i]; if (!c || c.dis) return; done1(c.f()); }, fcity: d => { FCITY = d.c; const c = $('.chips'), x = c ? c.scrollLeft : 0; render(); const e = $('.chips'); if (e) e.scrollLeft = x; }, wsub: d => { WSUB = d.k; S.fv = null; render(); subTop(); }, mapk: d => { MAPK = d.k; render(); subTop(); },
  crew: d => open1(crewModal(d.id)), pa: d => { if (d.why) { toast(d.why); return; } const r = crewAct(d.id, d.k); if (r) toast(r); Q[0] = crewModal(d.id) || Q[0]; flushNotes(); save(); render(true); refreshModal(); },
  story: d => { const p = PP(d.id), m = p && storyModal(p); if (m) { Q[0] = m; showModal(); } else { Q.shift(); render(); } }, recruit: () => open1(recruitModal()), hire: d => { const r = hire(+d.i); Q[0] = recruitModal(); if (r) toast(r); save(); render(true); refreshModal(); },
  city: d => open1(cityModal(d.c)), cityq: d => { Q[0] = cityModal(d.c); showModal(); }, gangq: d => { Q[0] = gangModal(d.id); showModal(); }, cityp: () => open1(cityPick()), gangp: () => open1(gangPick()), allq: () => open1(openAll()), nuit: () => open1(assautModal(nuitX())), intla: () => open1(intlAll(MAPK)), qt: d => { Q[0] = quartModal(d.c, +d.i); showModal(); }, gang: d => open1(gangModal(d.id)), ctry: d => open1(countryModal(d.k)), sup: d => open1(supModal(d.id)), upg: d => done1(buyUpg(d.id)),
  sms: d => { smsReply(d.id, +d.i); flushNotes(); save(); render(); }, menu: d => { const n = S.net; if (spe()) { toast('Tu ne vends que ' + speQ(spe().k) + '.'); return; } if (n.menu[d.k]) delete n.menu[d.k]; else n.menu[d.k] = 1; if (!PKEYS.some(k => n.menu[k])) n.menu.shit = 1; save(); render(); },
  nset: d => { S.net[d.k] = d.k === 'auto' ? d.v === '1' : +d.v; save(); render(); }, jset: d => { S.job[d.k] = +d.v; save(); render(); },
  say: d => toast(sayK(d.k)), in: d => { const [t, v] = d.k.split(':'); if (t === 'p') { const p = PP(v); if (p && storyDue(p)) return open1(storyModal(p) || crewModal(v)); return open1(crewModal(v)); } if (t === 'm') return open1(mateModal(PP(v))); if (t === 'boss') return open1(bossModal()); if (t === 'troc') { JSUB = 'marche'; toast(sayK('troc')); return; } if (t === 'codet') { const r = canDo('codet'); return done1(r === true ? doAct('codet') : 'Il dort. Enfin, il fait semblant.'); } toast(S.law.prison > 0 ? 'Encore ' + S.law.prison + ' mois. Respire.' : pick(['Tu remets ta capuche. Tu as l’air d’avoir une capuche.', 'Tu vérifies ton téléphone. Les trois.', 'Tu t’étires. Un guetteur prend ça pour un signal.', 'Pas mal, tes baskets.'])); },
  // terrains : consigne, déco, demandes des voisins
  cons: d => { const f = fourById(d.k); if (!f || S.law.prison > 0) { toast('Impossible depuis ta cellule'); return; } f.cons = d.v; save(); render(); }, deco: d => { const f = fourById(d.id); if (f) open1(decoModal(f, d.k)); }, dem: d => { const f = fourById(d.id); if (f) open1(demModal(f)); }, vois: d => { const f = fourById(d.id); if (f) toast(voisP(f).n + ' : ' + voisSay(f)); },
  // le cartel et les milliards
  fond: () => open1(fondModal()), cdom: () => { const z = domP(), w = carWhy(z); if (w || !z) return w && toast(w); pay(z); const D = domUp(z); sfx('ok'); done1(ok(D.d, {resp: 12 + car().dom * 6})); }, crt: () => open1(rtModal()), cpay: () => { S.tab = 'map'; MAPK = 'eu'; render(); toTop(); }, criv: d => open1(rivModal(d.k)), cry: d => { car().ry = +d.v; sfx('tap'); save(); render(); }, banq: () => open1(banquet()),
  gea: () => open1(geaModal()), bilup: () => { const z = bilUp(); if (!z || poor(z)) return; pay(z); bilGo(); done1(ok(BILC[S.net.bil.lv].d, {resp: 8})); }, bilcat: () => { const c = bilCh().find(x => /chats/.test(x.l)); if (c && !c.dis) done1(c.f()); }, fol: () => open1(folModal()), trav: () => open1(travModal()), camp: () => open1(campModal()), dette: () => open1(detteModal()), rich: () => open1(richModal()),
  // le bras droit
  bras: () => open1(brasPick()), bdt: d => { const B = S.net.bd; B.on[d.k] = B.on[d.k] ? 0 : 1; if (d.k === 'ter' && !B.on.ter && B.disc) { for (const f of S.net.fours) if (f.cb) { f.cons = f.cb; delete f.cb; } B.disc = 0; } sfx('tap'); save(); render(); }, bdn: d => { S.net.bd[d.k] = d.k === 'z' ? d.v : +d.v; save(); render(); },
  gerop: () => { GEROP = !GEROP; render(); }, gerall: () => { const l = S.net.fours.filter(f => !gerOf(f)); for (const f of l) bdGer(f); if (l.length) { logm('🗂️ ' + l.length + ' gérants nommés d’un coup.'); done1(l.length + ' trousseaux de clés, ' + l.length + ' poignées de main. Tu as mal au bras.'); } },
  // la came
  tp: () => open1(tpModal()), nem: () => open1(nemModal()), dif: d => { S.diff = +d.v; save(); render(); toast(df().e + ' ' + df().n + ' : ' + df().d.charAt(0).toLowerCase() + df().d.slice(1) + '.'); }, spe: () => open1(spePick()), spepx: () => open1(pxModal()), csub: d => { CSUB = d.k; render(); }, tip: d => { const t = TIPS[+d.i]; if (!t) return; if (t.m) return open1(t.m()); done1(t.f()); },
  mqnew: () => open1(mqPick()), mqo: d => open1(mqModal(d.k)), mqd: d => { const v = collectVals(); if (v.name != null) MQD.n = v.name; MQD[d.k] = d.v; Q[0] = mqForm(); refreshModal(); }, atel: d => open1(atelModal(d.k)), atk: d => { const x = S.net && S.net.prod[d.k]; if (!x) return; x.k = d.v; save(); Q[0] = atelModal(d.k); render(true); refreshModal(); }, seg: d => open1(segModal(d.k)), hab: d => open1(habModal(d.id)),
  // la prison
  jsub: d => { JSUB = d.k; render(); subTop(); }, clan: d => open1(clanModal(d.k)), troc: d => { const r = troc(d.k, +d.d); if (r) toast(r); sfx('tap'); save(); render(); }, depj: d => { const x = DEPJ[+d.i], j = S.law.jail; if (!x || !j || poorN(x.n) || S.used['dp' + x.k] || (x.once && j[x.k])) return; noui(-x.n); S.used['dp' + x.k] = 1; done1(x.f()); }, ordj: d => { if (S.law.jail) S.law.jail.ord = d.v; save(); render(); }, interim: () => open1(interimModal()), planp: () => open1(planPick()), belle: () => open1(belleModal()),
  chrono: d => { CHR.on = +d.v === 1; try { localStorage.setItem('empire-bitume-chrono', CHR.on ? '1' : '0'); } catch (e) {} render(); },
  looks: () => open1(looksModal()), look: d => { S.look = +d.v; S.g = LOOKS[S.look][0]; Q[0] = looksModal(); save(); render(true); refreshModal(); }, son: d => { sonSet(+d.v === 1); render(); }, ch: d => choose(+d.i),
  next3: () => { let r = null, k = 0; while (k < 3 && !Q.length && !S.over && S.law.prison > 0) { r = nextMonth(); if (!r) break; k++; } if (!k) return; sonGo(); toast('📅 ' + dateStr() + ' · ' + k + ' mois de moins à faire'); flushNotes(); render(); if (!Q.length) toTop(); },
  next: () => { const f0 = S.sale + S.cash, r = nextMonth(); if (!r) return; sonGo(); toast('📅 ' + dateStr() + ' · ' + (r.net ? 'bénéfice ' + sfmt(r.net.prof) : 'poche ' + sfmt(S.sale + S.cash - f0))); flushNotes(); render(); if (!Q.length) toTop(); },
  ngset: d => { NG[d.k] = d.k === 'look' ? +d.v : d.v; render(); },
  start: () => {
    const slot = +(NG.slot || SLOT), look = +(NG.look || 0); SLOT = slot; Q = []; NOTES = []; WSUB = 'ter'; MAPK = 'fr';
    newGame({name: (NG.name || '').trim() || 'Sacha', sur: (NG.sur || '').trim() || 'Minuit', look, g: LOOKS[look][0], start: NG.start, city: NG.city, netName: (NG.netName || '').trim(), color: NG.color, diff: +NG.diff}); VIEW = 'game'; save();
    const X = {guetteur: ['Ta chaise', 'Un gilet, une chaise pliante et une seule consigne : si tu vois un flic, tu cries « ARAH ». Fais tes heures, gagne la confiance du boss, garde les yeux ouverts.'], solo: ['Ton banc', 'Le premier client arrive dans dix minutes. Ravitaillement automatique, prix corrects : tu n’as plus qu’à tenir. Vends la nuit, mets de côté, ouvre un deuxième terrain.'], heritier: ['Sa chaise', 'Tout le monde t’appelle « le fils de » ou « la fille de ». Tu as trois terrains, 160 000 € de dette, une guerre, et un oncle qui sourit trop.'], prison: ['La sortie', 'Tu as enterré quelque chose avant de tomber. Et quelqu’un t’avait balancé. Six mois de bracelet : trouve un vrai travail en attendant, ou attends ton heure.']}[NG.start];
    pushModal({e: STARTS.find(s => s[0] === NG.start)[1], cat: 'net', title: X[0], text: `<div class="uscene">${homeScene()[0]}</div><p>${X[1]}</p>`, choices: [{l: 'C’est parti'}]}); render(); toTop();
  },
  slot: d => { const n = +d.n, o = readSlot(n); if (!o) return; if (!o.flags.nv2 || !o.flags.nv3 || !o.flags.nv4 || !o.flags.nv5 || !o.flags.nv6 || !o.flags.nv7 || !o.flags.nv8) setTimeout(() => { if (S === o && !Q.length && !S.over) { newsQ(o); showModal(); } }, 30); if (S && !S.over && VIEW === 'game') save(); SLOT = n; S = o; Q = []; VIEW = 'game'; try { localStorage.setItem(SLOTKEY, String(n)); } catch (e) {} render(); toTop(); },
  slotnew: d => { NG.slot = +d.n; VIEW = 'start'; render(); toTop(); }, slotdel: d => { const n = +d.n; open1({e: '🗑️', cat: 'sys', title: 'Supprimer l’emplacement ' + n + ' ?', text: '<p>La partie sera effacée pour de bon.</p>', choices: [{l: 'Oui, supprimer', f: () => { wipeSlot(n); return 'Emplacement ' + n + ' vidé.'; }}, {l: 'Annuler'}]}); },
  newgame: () => { if (S && !S.over) save(); NG.slot = S && S.over ? SLOT : nextFreeSlot(); VIEW = 'start'; Q = []; render(); toTop(); },
  export: () => { const code = exportCode(); open1({e: '📋', cat: 'sys', title: 'Code de sauvegarde', text: `<p class="mut">Garde ce code quelque part, puis colle-le plus tard avec « Coller un code ».</p><textarea class="code" readonly rows="5" id="codeout">${esc(code)}</textarea><button class="next" data-a="copy" style="margin-top:10px">Copier</button>`, choices: [F0]}); },
  copy: () => { const t = $('#codeout'); if (!t) return; try { navigator.clipboard.writeText(t.value).then(() => toast('Code copié'), () => { t.select(); toast('Copie refusée : sélectionne le texte à la main'); }); } catch (e) { t.select(); toast('Sélectionne le texte à la main'); } },
  import: () => open1({e: '📥', cat: 'sys', title: 'Coller un code', text: `<p class="mut">La partie de l’emplacement ${SLOT} sera remplacée.</p><textarea class="code" data-k="code" rows="5" placeholder="Colle ton code ici"></textarea>`, choices: [{l: 'Importer', f: v => { const o = importCode(v.code || ''); if (!o) return '⚠️ Code invalide.'; S = o; save(); return 'Partie importée.'; }}, {l: 'Annuler'}]})
};
function nextFreeSlot() { for (let n = 1; n <= NSLOT; n++) if (n !== SLOT && !readSlot(n)) return n; return SLOT; }
function subTop() { const s = scroller(), t = s && s.querySelector('.subt'); if (t) { const y = t.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop - 10; if (s.scrollTop > y) s.scrollTop = Math.max(0, y); } }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = H[b.dataset.a]; if (!f) return; e.preventDefault();
  try { f(b.dataset, b); } catch (err) { console.error(err); toast('⚠️ Oups : ' + err.message); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', {bubbles: true})); }
  if (e.key === 'Escape' && Q.length && !GM) { const c = Q[0].choices || [], i = c.length - 1; if (c[i] && !c[i].f) choose(i); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.ng) { NG[t.dataset.ng] = t.value; if (t.tagName === 'SELECT') render(); } });
document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.ng && t.tagName === 'INPUT') NG[t.dataset.ng] = t.value; });
