'use strict';
// ===================== LA RUE : actions, terrains, quartiers, gangs, fournisseurs, convois, façades, pays =====================
const A = {};
function act(id, o) { A[id] = Object.assign({id, max: 1}, o); }
function canDo(id) {
  const a = A[id]; if (!a || !S) return 'Indisponible';
  if (S.over) return 'Partie terminée';
  if (S.law.prison > 0 && !a.jail) return 'Impossible depuis ta cellule';
  if (a.ok) { const r = a.ok(); if (r !== true) return r || 'Indisponible'; }
  if ((S.used[id] || 0) >= a.max) return a.max === 1 ? 'Déjà fait ce mois-ci' : 'Déjà fait ' + a.max + ' fois ce mois-ci';
  const c = a.cost ? a.cost() : 0;
  if (c > 0) { if (a.cl ? S.cash < c : !canPay(c)) return a.cl ? 'Pas assez d’argent propre' : 'Pas assez d’argent'; }
  return true;
}
function doAct(id) {
  if (canDo(id) !== true) return null; const a = A[id], c = a.cost ? a.cost() : 0;
  if (!a.menu) { S.used[id] = (S.used[id] || 0) + 1; if (c) { if (a.cl) S.cash -= c; else pay(c); } }
  return a.f();
}
const hasNet = () => S.net ? true : 'Il te faut ton propre réseau';
const hasFour = () => S.net && S.net.fours.length ? true : 'Il te faut au moins un terrain';
const isJob = () => S.job ? true : 'Tu ne bosses pour personne';
const okGr = r => () => !S.net ? 'Il te faut ton propre réseau' : S.grade < r ? 'Il faut être ' + RG[r].n.toLowerCase() : true;
const F0 = {l: 'Fermer'};

// ---------- Se lancer ----------
act('lancer', {l: 'Monter ton réseau', d: 'Un nom, une ville, un premier coin de rue', menu: true, max: 99, ok: () => S.net ? 'Tu as déjà ton réseau' : S.job && S.job.rank < 2 ? 'Personne ne te suivrait encore : deviens charbonneur d’abord' : S.law.brac > 0 ? 'Avec le bracelet, tu ne peux pas bouger (' + S.law.brac + ' mois)' : canPay(inf(3000)) ? true : 'Il te faut au moins ' + fmt(inf(3000)), f: () => launchName()});
const WZ = {};
function launchName() {
  const sg = pick(NET_NAMES); WZ.n = {};
  return {e: '✍️', cat: 'net', title: 'Comment ça s’appelle ?', text: `<label class="fld">Nom de ton réseau<input type="text" data-k="name" maxlength="22" value="${esc(sg)}" autocomplete="off"></label><p class="mut">${S.job ? 'Tu vas quitter ' + esc(GANGS[S.job.gang].n) + '. Ça peut mal se passer, ou se négocier.' : 'C’est ce nom qu’on verra tagué sur les murs.'}</p>`,
    choices: [{l: 'C’est ça', f: v => { WZ.n.name = String(v && v.name || '').trim().slice(0, 22) || sg; return launchCity(); }}, {l: 'Annuler'}]};
}
function launchCity() {
  const h = S.job ? S.job.city : S.city, cs = CKEYS.filter(c => freeQ(c).length).sort((a, b) => (b === h) - (a === h));
  return {e: '📍', cat: 'net', title: 'Dans quelle ville ?', text: '<p class="mut">Il te faut un quartier libre. Tu pourras t’étendre ensuite.</p>', choices: cs.map(c => ({l: CITIES[c].n, s: cityLine(c), f: () => { WZ.n.city = c; return S.job ? launchQuit() : launchGo(0); }})).concat([{l: 'Annuler'}])};
}
const cityLine = c => 'Clients ' + '●'.repeat(Math.round(CITIES[c].p * 3)) + ' · flics ' + '●'.repeat(Math.round((CITIES[c].pol - 0.6) * 6)) + ' · ' + freeQ(c).length + ' quartier' + (freeQ(c).length > 1 ? 's' : '') + ' libre' + (freeQ(c).length > 1 ? 's' : '');
function launchQuit() {
  const j = S.job, g = j.gang, b = PP(j.boss), dep = inf(1500 + j.rank * 3500), pB = clamp(0.25 + j.rank * 0.09 - j.rel / 400, 0.1, 0.8);
  return {e: '🚪', p: b, cat: 'net', title: 'Partir de chez ' + GANGS[g].c, text: `<div class="narr">${face(b, 60)}<p>${esc(fullN(b))} te regarde sans cligner. « Alors comme ça, on veut voler de ses propres ailes. »</p></div>`, choices: [
    {l: 'Payer ton départ', s: fmt(dep) + ' · ils restent corrects', dis: poor(dep + inf(1500)), f: () => { pay(dep); S.gangs[g].rel = clamp(S.gangs[g].rel - 5); return launchGo(1); }},
    {l: 'Négocier un pacte', s: 'Tu leur reverses 15 % pendant un an', dis: j.rel < 55 ? 'Il faut 55 de confiance' : false, f: () => { S.flags.pacte = {g, t: 12}; S.gangs[g].rel = clamp(S.gangs[g].rel + 4); return launchGo(1); }},
    {l: 'Partir sans prévenir', s: Math.round(pB * 100) + ' % de risque de guerre', f: () => { S.gangs[g].rel = clamp(S.gangs[g].rel - 35); if (chance(pB)) startWar(g); return launchGo(0); }},
    {l: 'Finalement, je reste'}]};
}
function launchGo(ok1) {
  const c = WZ.n.city, r = S.job ? S.job.rank : 0; if (S.job) { logm('🚪 Tu quittes ' + GANGS[S.job.gang].n + '.'); closeJob(); }
  S.legit = null; if (S.job == null) S.resp += 6 + r * 12;
  S.net = newNet(WZ.n.name, pick(Object.keys(NET_COLS))); pay(inf(1500)); openOwn('coin', c); seedStock(0.4); ach('boss'); S.flags.range = 0;
  logm('🎒 ' + S.net.name + ' ouvre son premier coin de rue ' + aV(c) + '.'); while (S.grade < 6 && S.resp >= RG[S.grade + 1].r) S.grade++;
  return {e: '🎒', cat: 'net', title: S.net.name + ' est né', text: `<div class="uscene">${fourScene(S.net.fours[0], true)}</div><p>Un banc, une sacoche, ton nom. ${ok1 ? 'Et personne aux trousses, pour l’instant.' : 'Regarde derrière toi de temps en temps.'}</p>`, choices: [{l: 'Au boulot', f: () => { S.tab = 'work'; return null; }}]};
}

// ---------- Ouvrir un terrain ----------
act('ouvrir', {l: 'Ouvrir un terrain', d: 'Choisis une ville, un quartier libre, une formule', menu: true, max: 99, ok: hasNet, f: () => openCity()});
const emptyQ = c => CITIES[c].q.map((_, i) => i).filter(i => (S.q[qk(c, i)] == null || S.q[qk(c, i)] === 'me') && !fours(f => f.city === c && f.qi === i).length);
function openCity() {
  const mine = [...new Set(fours().map(f => f.city))], cs = CKEYS.filter(c => emptyQ(c).length).sort((a, b) => mine.includes(b) - mine.includes(a) || CITIES[b].p - CITIES[a].p);
  return {e: '📍', cat: 'net', title: 'Dans quelle ville ?', text: cs.length ? '' : '<p>Plus un seul quartier libre dans le pays. Il va falloir en prendre un à quelqu’un.</p>', choices: cs.map(c => ({l: CITIES[c].n + (mine.includes(c) ? ' · tu y es déjà' : ''), s: cityLine(c), f: () => openQ(c)})).concat([{l: 'Annuler'}])};
}
function openQ(c) {
  const l = emptyQ(c); if (l.length === 1) return openKind(c, l[0]);
  return {e: '📍', cat: 'net', title: 'Quel quartier ' + deV(c) + ' ?', text: '', choices: l.map(i => ({l: CITIES[c].q[i], s: S.q[qk(c, i)] === 'me' ? 'À toi, mais vide' : 'Personne ne le tient', f: () => openKind(c, i)})).concat([{l: 'Annuler'}])};
}
function estFour(k, c, i) { const f = mkFour(k, c, i); S.net.fours.push(f); const r = calcFour(f); S.net.fours.pop(); return r; }
function openKind(c, i) {
  return {e: '🏗️', cat: 'net', title: CITIES[c].q[i], text: `<p class="mut">${CITIES[c].n}. Quelle formule ?</p>`, choices: KIND_ORDER.map(k => { const K = KINDS[k], p = setupCost(k, c), r = estFour(k, c, i), lock = K.r > S.grade ? 'Il faut être ' + RG[K.r].n.toLowerCase() : false; return {l: K.e + ' ' + K.n, s: fmt(p) + ' · ≈ ' + sfmt(r.prof) + '/mois · ' + K.d, dis: lock || poor(p), f: () => { pay(p); S.q[qk(c, i)] = 'me'; const f = mkFour(k, c, i, {p}); S.net.fours.push(f); S.heat = clamp(S.heat + 3 * K.x); if (k === 'four') ach('four'); if (k === 'super') ach('super'); logm('📍 Nouveau terrain : ' + K.n.toLowerCase() + ' ' + aQ(fourName(f)) + '.'); const n = fours(x => !gerOf(x)).length; return ok(pick(['Les chaises sont dépliées. C’est ouvert.', 'Premier client en onze minutes. Record à battre.', 'Le tag est encore frais, la file est déjà là.']) + (n > 2 ? ' Pense à nommer un gérant : tu ne peux pas être partout.' : ''), {resp: 3 + K.r * 4}); }}; }).concat([{l: 'Annuler'}])};
}

// ---------- La page d'un terrain : ses réglages ----------
function sellFour(f) { const v = Math.round(fourValue(f) * 0.75); S.sale += v; S.net.fours = S.net.fours.filter(x => x !== f); S.q[qk(f.city, f.qi)] = null; if (S.fv === f.id) S.fv = null; logm('🤝 Tu cèdes ' + fourName(f) + ' pour ' + fmt(v) + '.'); return 'Vendu ' + fmt(v) + '. Le banc n’était pas compris.'; }
function fourActs(f) {
  const g = gerOf(f), up = KIND_ORDER.filter(k => ['coin', 'hall', 'four', 'super'].includes(k)), i = up.indexOf(f.k), nx = i >= 0 ? up[i + 1] : null, once = 'f' + f.id, jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false;
  const ch = [];
  if (nx) { const p = Math.round(Math.max(KINDS[nx].p * S.eco.infl * 0.3, setupCost(nx, f.city) - f.p * 0.7)); ch.push({k: 'up', l: '⬆️ Passer en ' + KINDS[nx].n.toLowerCase(), s: fmt(p) + ' · jusqu’à ' + nb(KINDS[nx].cap) + ' clients/mois', dis: jail || (S.grade < KINDS[nx].r ? 'Il faut être ' + RG[KINDS[nx].r].n.toLowerCase() : poor(p)), f: () => { pay(p); f.k = nx; f.p += p; f.boost -= 0.1; if (nx === 'four') ach('four'); if (nx === 'super') ach('super'); logm('⬆️ ' + qName(f) + (plQ(qName(f)) ? ' deviennent : ' : ' devient : ') + KINDS[nx].n.toLowerCase() + '.'); return ok('Nouvelles chaises, nouvelles files, nouveau niveau.', {resp: 8, heat: 4}); }}); }
  ch.push({k: 'ger', l: g ? '🗂️ ' + first(g) + ' tient la maison' : '🗂️ Nommer un gérant', s: g ? 'Talent ' + '★'.repeat(g.sk) + ' · loyauté ' + Math.round(g.loy) : 'Sans gérant, tu en suis deux toi-même. Au-delà, ça fuit de partout', dis: jail, f: () => g ? crewModal(g.id) : pickGer(f)});
  ch.push({k: 'pep', l: '👋 Passer dire bonjour', s: 'Note +, moral +, et on te voit', dis: jail || (S.used[once] ? 'Déjà fait ce mois-ci' : false), f: () => { S.used[once] = 1; f.R = clamp(f.R + 0.16, 1, 5); if (g) g.mood = clamp(g.mood + 6); return ok(pick(['Tu serres vingt-deux mains. Une collante.', 'Tu goûtes le café du thermos. Tu fais semblant d’aimer.', 'Tu répares une chaise. Tout le monde regarde comme si c’était un miracle.', 'Une voisine te demande de porter ses courses. Évidemment que tu les portes.']), {heat: 1, stress: 1, resp: 1}); }});
  ch.push({k: 'soin', l: '🌳 Soigner les voisins', s: fmt(inf(400 + KINDS[f.k].base * 0.35)) + ' · chaleur −, clients +', dis: jail || (S.used['s' + f.id] ? 'Déjà fait ce mois-ci' : poor(inf(400 + KINDS[f.k].base * 0.35))), f: () => { S.used['s' + f.id] = 1; pay(inf(400 + KINDS[f.k].base * 0.35)); f.boost += 0.07; return ok(pick(['L’ascenseur remarche. On t’applaudit dans la cage d’escalier.', 'Trois bancs, un panier de basket et un lampadaire. La mairie prend ça pour elle.', 'Goûter pour tout l’immeuble. Personne n’a rien vu, personne n’a rien entendu.']), {heat: -5, resp: 2}); }});
  ch.push({k: 'pause', l: f.pause ? '▶️ Rouvrir' : '⏸️ Mettre en sommeil', s: f.pause ? 'Les chaises sont pliées dans le local' : 'Ni clients ni descentes, moitié des frais', dis: jail, f: () => { f.pause = !f.pause; return f.pause ? 'Rideau. Les habitués font la tête.' : 'Les chaises ressortent.'; }});
  ch.push({k: 'sell', l: '💰 Céder le terrain', s: '≈ ' + fmt(fourValue(f) * 0.75) + ' en liquide', dis: jail, f: () => ({e: '💰', cat: 'net', title: 'Céder ' + qName(f) + ' ?', text: '<p>Le quartier redevient libre, et quelqu’un le prendra vite.</p>', choices: [{l: 'Vendre pour ' + fmt(fourValue(f) * 0.75), f: () => sellFour(f)}, {l: 'Je garde'}]})});
  return ch;
}
function pickGer(f) {
  const l = S.net.crew.filter(p => p.role === 'ger' && !(p.off > 0));
  return {e: '🗂️', cat: 'team', title: 'Qui tient ' + qName(f) + ' ?', text: l.length ? '' : '<p>Tu n’as pas encore de gérant disponible.</p>', choices: l.map(p => { const o = S.net.fours.find(x => x.ger === p.id); return {l: p.n, s: '★'.repeat(p.sk) + ' · ' + loyW(p.loy) + (o ? ' · tient déjà ' + loQ(qName(o)) : ' · libre'), f: () => { for (const x of S.net.fours) if (x.ger === p.id) x.ger = null; f.ger = p.id; return first(p) + ' prend les clés.'; }}; }).concat([{l: '🤫 Recruter quelqu’un', f: () => recruitModal()}, F0])};
}

// ---------- Quartiers, villes ----------
const allies = () => liveGangs().filter(k => S.gangs[k].ally);
const force = () => Math.round(8 + S.grade * 8 + pow('secu') * 7 + (S.net ? S.net.crew.length * 1.3 + S.net.fours.length * 0.7 + sum(S.net.crew, p => TR(p).force || 0) : 0) + allies().length * 7);
const gangQ = k => Object.keys(S.q).filter(x => S.q[x] === k);
const gangPow = k => Math.round(S.gangs[k].pow * 0.8 + gangQ(k).length * 2.2);
const winP = k => clamp(0.5 + (force() - gangPow(k)) / 85, 0.05, 0.93);
const dieP = k => clamp(0.012 + (gangPow(k) - force()) / 800, 0.005, 0.09);
function cityModal(c) {
  const C = CITIES[c];
  return {e: '🏙️', cat: 'map', title: C.n, re: () => cityModal(c), text: `<p class="mut">${cityLine(c)}${S.net ? ' · ta force : <b>' + force() + '</b>' : ''}</p><div class="ulist">` + C.q.map((q, i) => { const o = S.q[qk(c, i)], f = fours(x => x.city === c && x.qi === i)[0], w = o && o !== 'me' && S.gangs[o]; return `<button class="ucard" data-a="qt" data-c="${c}" data-i="${i}"><span class="ic" style="background:${o === 'me' ? NET_COLS[S.net ? S.net.color : 'gris'] : o ? GANGS[o].col : 'var(--line)'}">${o === 'me' ? (f ? KINDS[f.k].e : '🏴') : o ? GANGS[o].e : '➕'}</span><span class="t"><b>${esc(q)}</b><small>${o === 'me' ? 'À toi' + (f ? ' · ' + KINDS[f.k].n.toLowerCase() : ' · vide') : o ? esc(GANGS[o].n) + (w && w.war ? ' · <span class="bad">en guerre</span>' : w && w.ally ? ' · allié' : '') : 'Libre'}</small></span><span class="go">›</span></button>`; }).join('') + '</div>', choices: [F0]};
}
function quartModal(c, i) {
  const o = S.q[qk(c, i)], q = CITIES[c].q[i], f = fours(x => x.city === c && x.qi === i)[0], back = {l: 'Retour', f: () => cityModal(c)};
  if (o === 'me' && f) return {e: KINDS[f.k].e, cat: 'net', title: q, text: `<div class="uscene">${fourScene(f, true)}</div>`, choices: [{l: '📍 Y aller', f: () => { S.tab = 'work'; WSUB = 'ter'; S.fv = f.id; return null; }}, back]};
  if (o === 'me' || !o) return S.net ? openKind(c, i) : {e: '🏚️', cat: 'map', title: q, text: '<p>Personne ne tient ce quartier. Pas encore.</p>', choices: [{l: '🎒 Monter ton réseau', dis: canDo('lancer') === true ? false : canDo('lancer'), f: () => launchName()}, back]};
  const G1 = GANGS[o], g = S.gangs[o], p = winP(o), price = inf(26000 * CITIES[c].p * (1 + gangQ(o).length * 0.12) * (1 + S.grade * 0.35)), tr = inf(6000 * (1 + S.grade)), pt = clamp(0.2 + S.malin / 190 + pow('nego') * 0.03, 0.15, 0.8);
  const block = !S.net ? 'Il te faut ton propre réseau' : S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.grade < 1 ? 'Il faut être dealer installé' : g.ally ? 'C’est ton allié' : S.used.turf ? 'Un seul mouvement par mois' : false;
  const win = why => { S.q[qk(c, i)] = 'me'; const k = S.grade >= 1 ? 'hall' : 'coin', nf = mkFour(k, c, i, {R: 3.2, p: Math.round(KINDS[k].p * S.eco.infl * 0.6)}); S.net.fours.push(nf); stat('take'); logm('🗺️ ' + q + ' (' + CITIES[c].n + ')' + (plQ(q) ? ' passent' : ' passe') + ' sous ton nom.'); return why + ' Leur hall tourne déjà : il change juste de nom.'; };
  return {e: G1.e, cat: 'map', title: q, text: `<p>Tenu par <b>${esc(G1.n)}</b>. ${esc(G1.d)}</p>${gaugeRow('💪 Ta force', force())}${gaugeRow('🥊 Leur force', gangPow(o))}`, choices: [
    {l: '✊ Le prendre de force', s: Math.round(p * 100) + ' % de réussite · ' + riskTxt(dieP(o)), dis: block, f: () => { S.used.turf = 1; g.rel = clamp(g.rel - 24); if (chance(p)) { g.pow = clamp(g.pow - 8); if (!g.war && chance(0.35)) startWar(o); return win(ok('Ils sont partis en courant. L’un d’eux a oublié sa chaussure.', {resp: 26, heat: 9, dos: 4, stress: 6})); } if (!g.war && chance(0.5)) startWar(o); for (const x of crewOf('secu')) x.loy = clamp(x.loy - 5); if (crewOf('secu').length && chance(0.3)) { const x = pick(crewOf('secu')); x.off = 2; } return riskDie(dieP(o), 'Une embrouille de quartier de trop, un soir, ' + aV(c) + '.', ok('Repoussés. Tes gars rentrent en boitant, et toi aussi.', {health: -13, resp: -8, heat: 8, dos: 4, stress: 10})); }},
    {l: '💼 Le racheter', s: fmt(price) + ' · personne ne saigne', dis: block || (g.war ? 'Vous êtes en guerre' : g.rel < 45 ? 'Ils ne te font pas confiance (' + Math.round(g.rel) + '/45)' : poor(price)), f: () => { S.used.turf = 1; pay(price); g.rel = clamp(g.rel - 4); return win(ok('Une valise, une poignée de main, un quartier.', {resp: 14, dos: 2})); }},
    {l: '🐍 Retourner un de leurs gars', s: fmt(tr) + ' · ' + Math.round(pt * 100) + ' % de réussite', dis: block || poor(tr), f: () => { S.used.turf = 1; pay(tr); if (chance(pt)) { g.pow = clamp(g.pow - 5); return win(ok('Un matin, tout le quartier a changé de casquette.', {resp: 18, malin: 1})); } g.rel = clamp(g.rel - 26); if (chance(0.35)) startWar(o); return ok('Il a pris l’enveloppe, et il a tout raconté à son patron. Avec des gestes.', {resp: -5, stress: 5}); }},
    {l: G1.e + ' Parler ' + aG(o), f: () => gangModal(o)}, back]};
}

// ---------- Gangs ----------
function startWar(k) { const g = S.gangs[k]; if (g.dead || g.war) return; g.war = true; g.ally = false; g.rel = Math.min(g.rel, 10); logm('⚔️ Guerre avec ' + GANGS[k].n + '.'); note('⚔️ C’est la guerre avec ' + GANGS[k].c + '.'); }
function killGang(k) {
  const g = S.gangs[k]; g.dead = true; g.dT = S.t; g.war = g.ally = false; let n = 0;
  for (const x of gangQ(k)) { const [c, i] = x.split(':'); if (S.net && n < 3) { S.q[x] = 'me'; S.net.fours.push(mkFour('hall', c, +i, {R: 3.1, p: Math.round(KINDS.hall.p * S.eco.infl * 0.6)})); n++; } else S.q[x] = null; }
  S.resp += 90; ach('gang'); logm('🏳️ ' + GANGS[k].n + ' : c’est fini.');
  pushModal({e: '🏳️', cat: 'map', title: GANGS[k].n + ' : c’est fini', text: `<p>Ils ont plié les chaises, rendu les clés et laissé un mot : « Prenez soin du chat. »</p><p>${n ? '<b>' + n + ' quartier' + (n > 1 ? 's' : '') + '</b> passe' + (n > 1 ? 'nt' : '') + ' sous ton nom. ' : ''}Le reste est à prendre.</p>`, choices: [{l: 'Et le chat ?', f: () => { S.flags.chat = S.flags.chat || pick(['Bitume', 'Caddie', 'Parrain', 'Croquette']); return ok('Il s’appelle ' + S.flags.chat + '. Il dort déjà sur ta caisse.', {happy: 6}); }}]});
}
function gangModal(k) {
  const g = S.gangs[k], G1 = GANGS[k]; if (g.dead) return {e: G1.e, cat: 'map', title: G1.n, text: '<p>Ce gang n’existe plus. On en parle encore au bar.</p>', choices: [F0]};
  const jl = S.law.prison > 0 ? 'Impossible depuis ta cellule' : !S.net ? 'Il te faut ton propre réseau' : false, gift = inf(2500 + S.grade * 3500), peace = inf(9000 + g.pow * 450 * (1 + S.grade * 0.5));
  const ch = [{l: '🎁 Leur offrir un cadeau', s: fmt(gift) + ' · relation +', dis: S.law.prison > 0 ? jl : S.used['gf' + k] ? 'Déjà fait ce mois-ci' : poor(gift), f: () => { S.used['gf' + k] = 1; pay(gift); g.rel = clamp(g.rel + 11); return pick(['Un jambon entier et une enveloppe. Le jambon a fait plus d’effet.', 'Une montre. Ils ont vérifié qu’elle ne faisait pas tic-tac.', 'Un karaoké portable. Tu le regrettes déjà.']); }}];
  if (g.war) ch.push({l: '🕊️ Négocier la paix', s: fmt(peace), dis: jl || poor(peace), f: () => { pay(peace); g.war = false; g.rel = 36; ach('paix'); logm('🕊️ Paix signée avec ' + G1.n + '.'); return ok('La paix est signée sur une nappe en papier. Quelqu’un a dessiné un canard dessus.', {stress: -8}); }});
  else { ch.push(g.ally ? {l: '💔 Rompre l’alliance', s: 'Ils vont mal le prendre', dis: jl, f: () => { g.ally = false; g.rel = clamp(g.rel - 35); return 'Vous ne vous suivez plus sur les réseaux non plus.'; }} : {l: '🤜 Proposer une alliance', s: 'Force +7, et ils ne t’attaquent plus', dis: jl || (S.grade < 2 ? 'Il faut être chef de quartier' : g.rel < 68 ? 'Relation trop basse (' + Math.round(g.rel) + '/68)' : false), f: () => { g.ally = true; ach('allie'); return ok('Alliance conclue. Il y a eu un discours. Il y a eu un buffet.', {resp: 12}); }});
    ch.push({l: '⚔️ Leur déclarer la guerre', s: 'Ils vont s’affaiblir, et toi prendre des risques', dis: jl || (S.grade < 1 ? 'Il faut être dealer installé' : g.ally ? 'Romps d’abord l’alliance' : false), f: () => { startWar(k); return 'C’est la guerre avec ' + G1.c + '.'; }}); }
  ch.push({l: '🐀 Les balancer anonymement', s: 'Puissance −, mais si ça se sait…', dis: jl || (S.used.bal ? 'Déjà fait ce mois-ci' : false), f: () => { S.used.bal = 1; if (chance(0.68)) { g.pow = clamp(g.pow - ri(6, 12)); return ok('Descente chez eux à l’aube. Ils cherchent qui a parlé.', {heat: -5}); } g.rel = 0; startWar(k); return ok('Quelqu’un a reconnu ta voix. Tu aurais dû faire un accent.', {resp: -25}); }});
  ch.push(F0);
  return {e: G1.e, cat: 'map', title: G1.n, text: `<p>${esc(G1.d)}</p>${gaugeRow('🤝 Relation', g.rel)}${gaugeRow('🥊 Leur force', gangPow(k))}${S.net ? gaugeRow('💪 Ta force', force()) : ''}<p class="mut sm">${g.war ? '⚔️ En guerre contre toi.' : g.ally ? '🤜 Allié.' : 'Neutre.'} ${gangQ(k).length} quartier${gangQ(k).length > 1 ? 's' : ''} : ${esc(gangQ(k).slice(0, 5).map(x => { const [c, i] = x.split(':'); return CITIES[c].q[i]; }).join(', '))}.</p>`, choices: ch};
}
function gangMonth() {
  const f = force();
  for (const k of liveGangs()) {
    const g = S.gangs[k]; g.pow = clamp(g.pow + rnd(-1.5, 1.8) - (g.war ? 1.1 + f / 65 : 0) + (S.y - START_YEAR) * 0.02, 5, 96);
    g.rel = clamp(g.rel + (45 - g.rel) * 0.014 + pow('nego') * 0.35);
    if (S.net && g.war && g.pow <= 13) { killGang(k); continue; }
    if (S.net && S.law.prison <= 0 && S.grade >= 1 && !g.war && !g.ally && g.rel < 14 && chance(0.12)) startWar(k);
    else if (S.net && g.war && S.law.hit <= 0 && S.law.prison <= 0 && chance(0.045)) { S.law.hit = 3; }
    // les gangs s'étendent dans les quartiers libres
    if (chance(0.025)) { const c = pick(GANGS[k].ci), fr = freeQ(c); if (fr.length) S.q[qk(c, pick(fr))] = k; }
  }
  // la relève : un gang tombé finit par revenir avec une nouvelle équipe
  for (const k of GKEYS) {
    const g = S.gangs[k]; if (!g.dead || S.t - (g.dT || 0) < 16 || !chance(0.022 + 0.004 * GKEYS.filter(x => S.gangs[x].dead).length)) continue;
    const fr = []; for (const c of GANGS[k].ci) for (const i of freeQ(c)) fr.push(qk(c, i)); if (!fr.length && !(S.net && S.grade >= 3)) continue;
    g.dead = false; g.gen = (g.gen || 1) + 1; g.pow = clamp(38 + S.grade * 6 + ri(-4, 8), 20, 90); g.rel = ri(26, 40); for (const x of shuf(fr).slice(0, 2)) S.q[x] = k;
    note('👥 La relève : ' + GANGS[k].n + ', de retour avec une nouvelle équipe.'); logm('👥 La relève : ' + GANGS[k].n + ', saison ' + g.gen + '.'); S.news = {d: dateStr(), t: 'On les croyait finis : ' + GANGS[k].c + ' de retour, saison ' + g.gen + '.', hot: true}; if (!fr.length) startWar(k); break;
  }
  if (S.flags.pacte && S.net) { const P = S.flags.pacte, a = Math.round(Math.max(0, (S.net.last && S.net.last.ca) || 0) * 0.15); if (a) { S.sale -= Math.min(a, Math.max(0, S.sale)); } if (--P.t <= 0) { S.flags.pacte = null; note('🤝 Le pacte est terminé : tu ne dois plus rien ' + aG(P.g) + '.'); } }
  if (S.stat.dead == null && !liveGangs().length) { S.stat.dead = 1; note('🌃 Plus un seul gang rival en France.'); }
}

// ---------- Fournisseurs ----------
function supModal(s) {
  const U = SUPS[s], R = S.sup[s], once = S.used['sd' + s], din = inf(300 + S.grade * 900);
  return {e: U.e, cat: 'came', title: U.n, re: () => supModal(s), text: `<p>${esc(U.d)}</p>${gaugeRow('🤝 Relation', R.rel)}${gaugeRow('💎 Qualité', U.q)}<p class="mut sm">Peut encore livrer <b>${kg(supLeft(s))}</b> ce mois-ci. ${R.off > 0 ? '<span class="bad">Injoignable pendant ' + R.off + ' mois.</span>' : 'Meilleure relation = meilleurs prix.'}</p><div class="plan">${U.p.map(k => `<div><span>${PRODS[k].e} ${PRODS[k].n}</span><b>${fmt(supPrice(s, k, 1))}/kg</b></div>`).join('')}</div>`,
    choices: U.p.filter(k => PRODS[k].r <= S.grade).map(k => ({l: '📦 Commander ' + PRODS[k].e + ' ' + PRODS[k].n, s: 'En stock : ' + kg(S.net.st[k].kg), dis: supOk(s) ? false : 'Indisponible', f: () => orderModal(s, k)})).concat([
      {l: '🍽️ L’inviter au resto', s: fmt(din) + ' · relation +', dis: once ? 'Déjà fait ce mois-ci' : poor(din), f: () => { S.used['sd' + s] = 1; pay(din); R.rel = clamp(R.rel + 9); return {josette: 'Elle a pris une verveine et trois desserts.', loulou: 'Il a mangé debout, en regardant l’heure.', morue: 'Il a renvoyé le poisson. « Celui-là, il a pas vu la mer. »', cachou: 'IL A PARLÉ COMME ÇA TOUTE LA SOIRÉE.', baronne: 'Elle a commandé au nom de quelqu’un d’autre. Et fait mettre sur ta note.', sourire: 'Il a regardé tes dents pendant tout le repas.', brouil: 'La chaise en face est restée vide. L’addition, elle, est arrivée.'}[s]; }}, F0])};
}
function orderModal(s, k) {
  const nd = needKg()[k] || 0.2, room = stashCap() - stashKg(), left = supLeft(s);
  return {e: PRODS[k].e, cat: 'came', title: 'Commander : ' + PRODS[k].n, text: `<p>Chez ${esc(SUPS[s].n)}. Tu en écoules environ <b>${kg(nd)}</b> par mois, tu en as <b>${kg(S.net.st[k].kg)}</b>. Place dans la planque : <b>${kg(Math.max(0, room))}</b>.</p>`,
    choices: [0.5, 1, 2, 4].map(m => { const q = Math.min(nd * m, left, Math.max(0, room)), c = supPrice(s, k, q) * q; return {l: kg(q) + ' · ' + fmt(c), s: m === 0.5 ? 'Deux semaines de ventes' : m + ' mois de ventes', dis: q < 0.01 ? (room <= 0.01 ? 'La planque est pleine' : 'Il n’a plus rien ce mois-ci') : poor(c), f: () => { buyKg(s, k, q); return pick(['Livré dans un carton de couches.', 'Le coffre sent la lavande. C’est fait exprès.', 'Livré, pesé, rangé.']); }}; }).concat([{l: 'Retour', f: () => supModal(s)}])};
}
const brouilModal = () => ({e: '🌫️', cat: 'came', title: 'Un appel sans numéro', text: '<p>Une voix sans âge. « Vous faites du bruit. J’aime les gens qui font du bruit et dont personne ne parle. Un taxi vous attend en bas. Ne lui parlez pas. »</p>', choices: [
  {l: 'Monter dans le taxi', f: () => { S.sup.brouil.met = true; S.sup.brouil.rel = 55; logm('🌫️ Tu as rencontré Monsieur Brouillard. Enfin, son manteau.'); return ok('Une heure de route, une chaise, un rideau. Il connaît le prénom de ta mère. Tu as ses prix, il a ta parole.', {resp: 60, stress: 8}); }},
  {l: 'Raccrocher', f: () => 'Le téléphone se remet à sonner. Il est éteint, pourtant.'}]});
act('reveil', {l: 'Tout rouvrir', d: 'Tes terrains en sommeil repartent dès ce mois-ci', max: 99, ok: () => hasNet() !== true ? hasNet() : fours(f => f.pause).length ? true : 'Rien n’est en sommeil', f: () => { const l = fours(f => f.pause); for (const f of l) f.pause = false; return l.length + (l.length > 1 ? ' terrains rouvrent.' : ' terrain rouvre.') + ' Les chaises sont déjà dehors.'; }});
act('planque', {l: 'Changer de planque', d: 'Plus grande, plus discrète', menu: true, max: 99, ok: hasNet, f: () => ({e: '🗝️', cat: 'came', title: 'La planque', text: `<p>Actuellement : <b>${STASH[S.net.stash].e} ${STASH[S.net.stash].n}</b>, ${kg(stashKg())} sur ${kg(stashCap())}.</p>`, choices: STASH.map((x, i) => ({l: x.e + ' ' + x.n + (i === S.net.stash ? ' ✓' : ''), s: kg(x.cap) + ' · ' + (x.p ? fmt(inf(x.p)) : 'gratuit'), dis: i <= S.net.stash ? ' ' : x.r > S.grade ? 'Il faut être ' + RG[x.r].n.toLowerCase() : poor(inf(x.p)), f: () => { pay(inf(x.p)); S.net.stash = i; return 'Déménagement de nuit. Personne n’a rien vu, sauf un chat.'; }})).concat([F0])})});

// ---------- Les coups ----------
const goRisk = () => clamp(0.34 - pow('chauf') * 0.042 + (S.eco.crs > 0 ? 0.1 : 0) - (S.eco.grv > 0 ? 0.08 : 0) + S.dos / 700, 0.05, 0.6);
act('gofast', {l: 'Monter un convoi', d: 'La came à moitié prix, si elle arrive', menu: true, max: 1, ok: () => hasFour() !== true ? hasFour() : S.used.gofast ? 'Un convoi par mois' : true, f: () => ({e: '🏎️', cat: 'came', title: 'Le convoi : quel produit ?', text: '<p class="mut">Tu vas la chercher toi-même, loin. Près de deux fois moins cher, mais la route est longue.</p>', choices: PKEYS.filter(k => PRODS[k].r <= S.grade).map(k => ({l: PRODS[k].e + ' ' + PRODS[k].n, s: 'Prix du marché : ' + fmt(buyPrice(k)) + '/kg · en stock : ' + kg(S.net.st[k].kg), f: () => goSize(k)})).concat([F0])})});
function goSize(k) {
  const nd = Math.max(needKg()[k] || 0, 0.3), room = Math.max(0, stashCap() - stashKg()), up = S.net.upg.quai ? 2 : 1, price = buyPrice(k) * 0.52;
  return {e: '🏎️', cat: 'came', title: 'Quelle charge ?', text: `<p>Place dans la planque : <b>${kg(room)}</b>. Plus c’est gros, plus ça se remarque.</p>`, choices: [[1, 'Un coffre', 0], [2.5, 'Deux voitures', 0.05], [6, 'La totale', 0.11]].map(([m, l, r]) => { const q = Math.min(nd * m * up, room), c = q * price; return {l: l + ' · ' + kg(q), s: fmt(c) + ' · risque ' + Math.round(clamp(goRisk() + r, 0.03, 0.8) * 100) + ' % en l’envoyant sans toi', dis: q < 0.02 ? 'La planque est pleine' : poor(c), f: () => goHow(k, q, c, r)}; }).concat([{l: 'Annuler'}])};
}
function goHow(k, q, c, r) {
  const p = clamp(goRisk() + r, 0.03, 0.8), dr = crewOf('chauf').sort((a, b) => b.sk - a.sk)[0], win = (part, hits) => { const g = q * part; addStock(k, g, 76 + rnd(-6, 8), c); stat('convoi'); return kg(g) + ' ' + deProd(k) + ' à la planque'; };
  return {e: '🏎️', cat: 'came', title: 'Qui prend la route ?', text: `<p><b>${kg(q)}</b> ${deProd(k)} pour <b>${fmt(c)}</b>, soit ${fmt(c / q)}/kg.</p>`, choices: [
    {l: '🔥 Toi, au volant', s: 'Mini-jeu : 40 secondes de route de nuit', f: () => { S.used.gofast = 1; pay(c); setTimeout(() => playGoFast(res => { const o = res.ok ? ok('Arrivé ! ' + win(1 - res.hits * 0.12), {resp: 6 + (res.hits ? 0 : 6), dos: 2 + res.hits, heat: 3 + res.hits * 2, stress: 5}) : ok(res.quit ? 'Tu as fait demi-tour. La came est restée là-bas, ton argent aussi.' : 'Fin de route dans un champ de betteraves. Le chargement est perdu, toi tu as couru.', {dos: 8, heat: 10, stress: 12, health: -4}); if (res.ok && !res.hits) ach('gofast'); pushModal({e: res.ok ? '🏁' : '💥', cat: 'came', title: res.ok ? 'Convoi arrivé' : 'Convoi perdu', text: '<p>' + esc(o) + '</p>', choices: [{l: 'OK'}]}); save(); render(); }), 60); return null; }},
    {l: dr ? '🏎️ Envoyer ' + first(dr) : '🏎️ Envoyer un gars au hasard', s: 'Risque ' + Math.round((dr ? p : p + 0.06) * 100) + ' %', f: () => { S.used.gofast = 1; pay(c); if (!chance(dr ? p : p + 0.06)) return ok(pick(['Retour à 5 h 12. Il a même fait le plein.', 'Zéro contrôle, un péage, un sandwich triangle.', 'Il a roulé à 130. Pile. Le plus dur.']) + ' ' + cap1(win(1)) + '.', {resp: 3, dos: 1.5, heat: 2}); if (dr && chance(0.45)) { dr.off = ri(3, 7); dr.jail = 1; return ok('Barrage à la sortie 14. ' + first(dr) + ' est tombé' + (dr.g === 'f' ? 'e' : '') + ' avec le chargement. Et n’a rien dit.', {dos: 9, heat: 9, stress: 8}); } return ok('Il a tout jeté par la fenêtre à la vue d’un gyrophare. C’était une dépanneuse.', {dos: 4, heat: 5, stress: 6}); }},
    {l: 'Laisser tomber'}]};
}
act('depouille', {l: 'Dépouiller une planque rivale', d: 'De la came et du liquide, et un ennemi', menu: true, max: 1, ok: () => { const r = okGr(1)(); return r !== true ? r : S.used.depouille ? 'Déjà fait ce mois-ci' : crewOf('secu').length ? true : 'Il te faut un gros bras'; }, f: () => ({e: '🎭', cat: 'net', title: 'Chez qui ?', text: `<p>Ta force : <b>${force()}</b>.</p>`, choices: liveGangs().filter(k => !S.gangs[k].ally).sort((a, b) => winP(b) - winP(a)).slice(0, 6).map(k => ({l: GANGS[k].e + ' ' + GANGS[k].n, s: Math.round(winP(k) * 92) + ' % de réussite · ' + riskTxt(dieP(k)), f: () => { S.used.depouille = 1; const g = S.gangs[k]; g.rel = clamp(g.rel - 28); if (chance(winP(k) * 0.92)) { g.pow = clamp(g.pow - 7); const v = inf([0, 9000, 26000, 80000, 260000, 800000, 2000000][S.grade] * rnd(0.8, 1.4)), pk = pick(PKEYS.filter(x => PRODS[x].r <= S.grade)), q = Math.min(v / prodCost(pk) * 0.8, Math.max(0, stashCap() - stashKg())); addStock(pk, q, 62, 0.0001); if (chance(0.3)) startWar(k); return ok('Dedans, dehors, quatre minutes. ' + kg(q) + ' ' + deProd(pk) + ' et une machine à croque-monsieur.', {sale: v, resp: 18, heat: 7, dos: 5, stress: 6}); } if (chance(0.55)) startWar(k); return riskDie(dieP(k), 'La planque était un piège.', ok('Ils vous attendaient. Avec du café. Et des battes.', {health: -14, resp: -8, heat: 6, stress: 12})); }})).concat([F0])})});
act('nuit', {l: 'Vendre toi-même toute la nuit', d: 'Un peu de liquide, beaucoup de cernes', max: 2, ok: () => hasFour() !== true ? hasFour() : S.grade > 1 ? 'Plus de ton niveau, chef' : true, f: () => ok(pick(['Trente-deux clients, un chien et un témoin de Jéhovah.', 'Le banc est gelé, la recette est chaude.', 'Un client t’a raconté sa vie. Il a acheté pour vingt balles et vidé son sac pour mille.']), {sale: inf(rnd(420, 900)), heat: 3, stress: 5, malin: 0.6, resp: 1})});
act('promo', {l: 'Journée à prix cassés', d: 'La file fait le tour du bloc', ok: hasFour, f: () => ok('Quelqu’un a accroché des ballons. DES BALLONS.', {dem: 0.24, heat: 6})});
act('fete', {l: 'Offrir une fête au quartier', d: 'Structures gonflables, merguez, silence des voisins', cost: () => inf(1800 + fours().length * 1200), ok: hasFour, f: () => ok(pick(['La mairie a envoyé un mot de remerciement. À la mauvaise personne.', 'La présidente du syndic a gagné la tombola : une année de tranquillité.', 'Même la patrouille a pris une merguez.']), {heat: -11, resp: 5, N: 1.5, happy: 3, R: 0.06})});
act('clip', {l: 'Faire tourner un clip chez toi', d: 'Notoriété +, discrétion −', cost: () => inf(6000 + S.grade * 6000), ok: okGr(1), f: () => chance(0.2) ? ok('Le clip a fait 11 vues. Dont 9 de la brigade.', {heat: 6, dos: 3}) : ok('Deux millions de vues. On voit ton hall, ton scooter et ta mère qui passe avec ses courses.', {N: 4.5, heat: 7, dos: 2, resp: 6, know: 8})});
act('tournee', {l: 'Tournée de tes terrains', d: 'Tu serres des mains, tout le monde se tient droit', ok: hasFour, f: () => { for (const f of S.net.fours) f.R = clamp(f.R + 0.1, 1, 5); return ok('Tu as bu ' + Math.min(14, fours().length * 2) + ' cafés. Tu ne dormiras plus jamais.', {loy: 3, stress: 3, heat: 2, resp: 2}); }});
act('gros', {l: 'Lancer la vente en gros', d: 'Les petits réseaux se fournissent chez toi', menu: true, max: 99, ok: () => { const r = okGr(4)(); return r !== true ? r : S.net.gros ? 'Déjà lancé' : true; }, f: () => { const c = inf(600000); return {e: '📦', cat: 'net', title: 'Passer grossiste', text: `<p>Fini de compter les clients : tu comptes les réseaux. Mise de départ : <b>${fmt(c)}</b> en logistique et en silence.</p>`, choices: [{l: 'On y va', s: fmt(c), dis: poor(c), f: () => { pay(c); S.net.gros = {u: 4, inc: 0}; ach('gros'); logm('📦 ' + S.net.name + ' se lance dans la vente en gros.'); return ok('Quatre réseaux ont déjà appelé. L’un d’eux voulait un catalogue.', {resp: 60, dos: 5}); }}, {l: 'Pas encore'}]}; }});

// ---------- Façades et blanchiment ----------
act('facade', {l: 'Ouvrir une façade', d: 'Un commerce légal pour rendre ton argent propre', menu: true, max: 99, ok: hasNet, f: () => frontModal()});
function frontModal() {
  return {e: '🧼', cat: 'lav', title: 'Quelle façade ?', text: `<p class="mut">Une façade s’achète en argent propre, ou en liquide si tu acceptes que ça jase. Trois maximum de chaque.</p>`, re: () => frontModal(),
    choices: Object.keys(FRONTS).map(k => { const F = FRONTS[k], n = S.net.fronts[k] || 0, c = inf(F.p); return {l: F.e + ' ' + F.n + (n ? ' ×' + n : ''), s: fmt(c) + ' · blanchit ' + fmt(F.cap * S.eco.infl) + '/mois · ' + F.d, dis: F.r > S.grade ? 'Il faut être ' + RG[F.r].n.toLowerCase() : n >= 3 ? 'Tu en as déjà trois' : S.cash < c && S.sale < c ? 'Il te manque ' + fmt(c - Math.max(S.cash, S.sale)) : false, f: () => ({e: F.e, cat: 'lav', title: F.n, text: `<p>${esc(F.d)}</p>`, choices: buyOpts(c, 'Payer', liq => { S.net.fronts[k] = n + 1; if (liq) S.dos = clamp(S.dos + 3); if (!S.net.lav) S.net.lav = 2; if (k === 'burger') ach('clin'); if (k === 'banque') ach('banque'); logm('🧼 Nouvelle façade : ' + F.n + '.'); return ok(k === 'burger' ? 'Le burger est vraiment bon. Tu connais le patron, paraît-il.' : k === 'banque' ? 'Le directeur t’appelle « Monsieur ». Même ta mère n’en revient pas.' : 'Inauguration, ciseaux, ruban, mousseux tiède.', {resp: 6 + F.r * 8}); }).concat([{l: 'Annuler'}])})}; }).concat([F0])};
}
const cousinA = () => Math.min(Math.max(0, S.sale), inf(1500 + S.grade * 3500));
act('cousin', {l: 'Passer par un cousin', d: 'Petites sommes, sans façade, il garde 40 %', max: 1, ok: () => S.sale < 100 ? 'Pas de liquide à blanchir' : S.law.gel > 0 ? 'Tes comptes sont gelés' : true, f: () => { const a = cousinA(); S.sale -= a; S.cash += Math.round(a * 0.6); ach('lave'); return ok('« Vente de mobilier de jardin », dit la facture. Tu n’as pas de jardin. +' + fmt(a * 0.6) + ' de propre.', {dos: 1}); }});
act('offshore', {l: 'Un compte très loin', d: 'À l’abri des saisies', menu: true, max: 99, ok: () => S.offOn || S.grade >= 2 ? (S.law.gel > 0 ? 'Tes comptes sont gelés' : true) : 'Il faut être chef de quartier', f: () => offModal()});
function offModal() {
  if (!S.offOn) { const c = inf(30000); return {e: '🏝️', cat: 'lav', title: 'Les îles Turquoise', text: `<p>Un banquier bronzé, une plante verte, aucune question. Ouverture du compte : ${fmt(c)}.</p>`, choices: [{l: 'Ouvrir le compte', dis: poor(c), f: () => { pay(c); S.offOn = true; return offModal(); }}, {l: 'Annuler'}]}; }
  const dep = p => ({l: 'Y envoyer ' + (p === 1 ? 'tout' : 'la moitié de') + ' ton liquide', s: fmt(Math.max(0, S.sale) * p) + ' · frais 10 %', dis: S.sale < 100 ? 'Pas de liquide' : false, f: () => { const a = S.sale * p; S.sale -= a; S.off += a * 0.9; return offModal(); }}), cap = Math.min(S.off, inf(70000 * Math.pow(2.4, S.grade - 1)));
  return {e: '🏝️', cat: 'lav', title: 'Les îles Turquoise', text: `<div class="plan"><div><span>Au soleil</span><b>${fmt(S.off)}</b></div><div><span>Liquide chez toi</span><b>${fmt(S.sale)}</b></div></div><p class="mut sm">Ce qui est là-bas échappe aux saisies. Le retour finit propre, une fois par mois.</p>`, choices: [dep(0.5), dep(1), {l: 'Faire revenir ' + fmt(cap), s: 'Frais 15 % · le dossier monte un peu', dis: S.used.rapat ? 'Déjà fait ce mois-ci' : S.off < 100 ? 'Compte vide' : false, f: () => { S.used.rapat = 1; S.off -= cap; ach('lave'); return ok('L’argent rentre par la grande porte, avec un léger bronzage.', {cash: Math.round(cap * 0.85), dos: 3}); }}, F0]};
}

// ---------- L'étranger ----------
function countryModal(k) {
  const C = COUNTRIES[k], c = S.net && S.net.intl[k], cost = inf(C.cost), jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false;
  if (!c) return {e: C.e, cat: 'map', title: C.n, text: `<div class="plan"><div><span>Points de vente possibles</span><b>${C.pot}</b></div><div><span>Prix</span><b>×${NF2.format(C.rate)}</b></div><div><span>Pression des flics</span><b>${'●'.repeat(Math.round(C.pol * 3))}</b></div>${C.ch ? `<div><span>Bonus</span><b>${PRODS[C.ch].e} ${PRODS[C.ch].n} −14 % partout</b></div>` : ''}<div><span>Déjà sur place</span><b>${C.oe} ${esc(C.op)}</b></div></div>`, choices: [
    {l: '✈️ T’implanter', s: fmt(cost), dis: jail || (okGr(3)() !== true ? okGr(3)() : poor(cost)), f: () => { pay(cost); S.net.intl[k] = {u: 2, lv: 1, inc: 0, rel: 42, tot: 0, since: S.t}; ach('etr'); logm(C.e + ' ' + S.net.name + ' s’installe ' + enP(k) + '.'); return ok(C.e + ' Deux points de vente, un interprète, et beaucoup de gens qui se demandent qui tu es.', {resp: 40, dos: 3}); }}, F0]};
  const inv = inf(C.cost * 0.7 * c.lv), gift = inf(C.cost * 0.06);
  return {e: C.e, cat: 'map', title: C.n, re: () => countryModal(k), text: `<div class="kpis">${kpi('Points de vente', nb(c.u) + ' / ' + C.pot)}${kpi('Par mois', sfmt(c.inc || 0), (c.inc || 0) >= 0 ? 'good' : 'bad')}</div>${gaugeRow('📈 Implantation', c.lv * 20)}${gaugeRow(C.oe + ' ' + esc(C.op), c.rel)}<p class="mut sm">Rapporté depuis le début : ${fmt(c.tot || 0)}. En dessous de 25 de relation, ${esc(C.op)} te met des bâtons dans les roues.</p>`, choices: [
    {l: '🏗️ Investir sur place', s: fmt(inv) + ' · grandit plus vite', dis: jail || (c.lv >= 5 ? 'Au maximum' : poor(inv)), f: () => { pay(inv); c.lv++; c.u = Math.min(C.pot, c.u + 2); return ok('Nouvelles équipes, nouvelles adresses, nouvelle cravate.', {resp: 12}); }},
    {l: '🎁 Soigner ' + C.op, s: fmt(gift) + ' · relation +', dis: jail || (S.used['cg' + k] ? 'Déjà fait ce mois-ci' : poor(gift)), f: () => { S.used['cg' + k] = 1; pay(gift); c.rel = clamp(c.rel + 14); return 'Le cadeau est arrivé. La réponse aussi : un sourire, avec une date.'; }},
    {l: '✊ Les bousculer', s: 'Des points en plus, ou en moins', dis: jail || (S.used['cw' + k] ? 'Déjà fait ce mois-ci' : false), f: () => { S.used['cw' + k] = 1; const p = clamp(0.35 + force() / 260 - (C.pol - 1) * 0.3, 0.15, 0.8); c.rel = clamp(c.rel - 22); if (chance(p)) { const n = ri(2, 6); c.u = Math.min(C.pot, c.u + n); return ok(n + ' points de vente changent de main pendant la nuit.', {resp: 16, dos: 2}); } const n = Math.min(c.u, ri(2, 5)); c.u -= n; return ok('Ils connaissent mieux les rues que toi. ' + n + ' points perdus.', {resp: -8, stress: 6}); }},
    {l: '🚪 Tout revendre et partir', s: '≈ ' + fmt(10 * Math.max(0, c.inc || 0)), dis: jail, f: () => { const v = 10 * Math.max(0, c.inc || 0); S.sale += v; delete S.net.intl[k]; logm(C.e + ' Tu quittes : ' + C.n + '.'); return 'Tu repars avec ' + fmt(v) + ' et un magnet.'; }}, F0]};
}

// ---------- Améliorations ----------
function buyUpg(k) { const U = UPG[k]; if (!S.net || S.net.upg[k] || U.r > S.grade) return 'Indisponible.'; const c = inf(U.p); if (!canPay(c)) return 'Pas assez d’argent.'; pay(c); S.net.upg[k] = S.t + 1; logm(U.e + ' ' + U.n + '.'); return ok(U.e + ' ' + U.n + ' : en place.', {resp: 6 + U.r * 6}); }
