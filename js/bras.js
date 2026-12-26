'use strict';
// ===================== LE BRAS DROIT : il règle les demandes et fait tourner la maison =====================
// Il garde son poste dans l'équipe. Plus il a d'étoiles, plus il en fait chaque mois. Il ne dépense jamais plus que le budget choisi.
const BDT = {
  law: {n: 'Les keufs', e: '🚔', d: 'Fait redescendre la chaleur et le dossier dès que ça dépasse ta limite'},
  dem: {n: 'Les demandes', e: '💬', d: 'L’équipe, les guetteurs, les voisins : tout passe par lui'},
  ter: {n: 'Les terrains', e: '📍', d: 'Nomme les gérants, agrandit, décore, calme les voisins'},
  exp: {n: 'L’expansion', e: '🏗️', d: 'Ouvre de nouveaux terrains, gérant compris'},
  arg: {n: 'L’argent et la came', e: '🧼', d: 'Blanchit, achète façades et matériel, soigne les fournisseurs et ta spécialité'},
  car: {n: 'Le cartel', e: '👑', d: 'Domaines, routes, pays, cartels : il desserre le levier qui te freine'}
};
const BDK = ['dem', 'ter', 'exp', 'arg', 'car', 'law'], BDL = [30, 45, 60];
const BDB = [[0.15, 'Prudent'], [0.35, 'Normal'], [0.65, 'À fond']];
const BDZ = {ici: 'Mes villes', fr: 'La France', wo: 'Le monde'};
const newBd = () => ({id: null, on: {dem: 1, ter: 1, exp: 0, arg: 1, law: 1, car: 1}, bud: 1, z: 'ici', lim: 1, rep: null, tot: {d: 0, o: 0}, t: 0, disc: 0});
const bras = () => S && S.net && S.net.bd && S.net.bd.id ? S.net.crew.find(p => p.id === S.net.bd.id) || null : null;
const brasHere = () => { const p = bras(); return p && !(p.off > 0) ? p : null; };
const brasOn = k => { const p = brasHere(); return !!(p && S.net.bd.on[k]); };
const bdLim = () => BDL[S.net.bd.lim] || 45;
const isBras = p => !!(p && S.net && S.net.bd && S.net.bd.id === p.id);
// son supplément, en plus de sa paye : jamais plus de 5 % de la recette
const bdPay = () => { const L = S.net && S.net.last; return Math.round(Math.min(inf(800) * [1, 1.5, 2.5, 5, 9, 16, 28][S.grade], Math.max(inf(120), L ? L.ca * 0.05 : 0))); };
const bdFit = p => p.sk * 14 + p.loy * 0.45 + ({pro: 12, fidele: 12, malin: 7, muet: 6, coeur: 5, maman: 3, bavard: -6, flambeur: -7, gourmand: -9, nerveux: -5, ambi: -10}[p.trait] || 0);
const BDS = ['« Tu veux la version courte ou la version longue ? »', '« C’est réglé. Ne me demande pas comment. »', '« J’ai fait une liste. Elle est finie. J’en ai fait une autre. »', '« Assieds-toi. Pour une fois, y’a rien à signer. »', '« Quarante messages, trente-neuf réponses. Le dernier, c’était ta mère. »', '« Dors. Moi, je m’occupe du reste. »'];
const bdSay = p => G(p, p.loy < 35 ? '« C’est réglé. » [Il/Elle] ne te regarde pas en le disant.' : BDS[hsh(p.id + S.t) % BDS.length]);

// ---------- Le choisir ----------
function brasPick() {
  const n = S.net; if (!n) return null; const B = n.bd, l = n.crew.filter(p => !(p.off > 0) && !p.spy).sort((a, b) => bdFit(b) - bdFit(a));
  if (!l.length) return {e: '🤝', cat: 'team', title: 'Ton bras droit', text: '<p>Il te faut d’abord quelqu’un dans l’équipe. N’importe qui, tant que tu lui fais confiance.</p>', choices: [{l: '🤫 Recruter quelqu’un', dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, f: () => recruitModal()}, {l: 'Plus tard'}]};
  return {e: '🤝', cat: 'team', title: 'Qui, comme bras droit ?', text: `<p>Il garde son poste, et il règle le reste à ta place. Plus il a d’étoiles, plus il en fait chaque mois.</p><p class="mut sm">Une seule personne à bien traiter, au lieu de toute l’équipe. Supplément : <b>${fmt(bdPay())}</b> par mois.</p>`,
    choices: l.slice(0, 8).map((p, i) => ({l: ROLES[p.role].e + ' ' + p.n, s: '★'.repeat(p.sk) + ' · ' + loyG(p) + (i === 0 ? ' · le meilleur choix' : ''), dis: B.id === p.id ? (p.g === 'f' ? 'Déjà nommée' : 'Déjà nommé') : false, f: () => brasSet(p)})).concat([{l: B.id ? 'On ne change rien' : 'Plus tard', f: () => { if (!B.id) S.flags.bdno = S.t; return null; }}])};
}
function brasSet(p) {
  const B = S.net.bd, o = bras(); if (o && o !== p) { o.loy = clamp(o.loy - 7); remember(o, 'Tu as donné ma place à ' + first(p)); }
  B.id = p.id; B.t = S.t; loyF(p, 8, 'Tu m’as [nommé/nommée] bras droit'); p.lt = S.t; ach('bras'); logm('🤝 ' + p.n + ' devient ton bras droit.');
  const k = brasRun(true);
  return {e: '🤝', cat: 'team', title: first(p) + ', bras droit', text: `<div class="narr">${face(p, 76, {mood: 88})}<p>${esc(G(p, pick(['[Il/Elle] prend ton deuxième téléphone, puis le troisième. « Respire. »', '[Il/Elle] ouvre un cahier neuf. Page une : « Ce que le patron ne veut plus entendre. »', '[Il/Elle] pousse une chaise à côté de la tienne. Un peu plus basse. À peine.'])))}</p></div>${k ? `<p><b>${k} demande${k > 1 ? 's' : ''}</b> ${k > 1 ? 'attendaient' : 'attendait'}. C’est déjà réglé.</p>` : ''}<p class="mut sm">Tout se règle dans l’onglet Équipe : ce qu’il gère, son budget, et où il ouvre.</p>`.replace('ce qu’il gère', p.g === 'f' ? 'ce qu’elle gère' : 'ce qu’il gère').replace('où il ouvre', p.g === 'f' ? 'où elle ouvre' : 'où il ouvre'),
    choices: [
      {l: '🏗️ Ouvrir aussi des terrains', s: 'Avec 35 % de ton liquide disponible par mois, au plus', f: () => { B.on.exp = 1; B.bud = 1; return first(p) + ' a déjà trois adresses en tête.'; }},
      {l: '🪑 Juste gérer ce qui existe', s: 'Demandes, terrains, argent et came', f: () => { B.on.exp = 0; return G(p, '« Comme tu veux. C’est toi le patron. » [Il/Elle] a souligné « toi ».'); }},
      {l: '⚙️ Régler en détail', f: () => { S.tab = 'team'; setTimeout(toTop, 30); return null; }}]};
}

// ---------- Son mois ----------
let BR = null;   // {left: budget en liquide, cl: budget en propre, r: rapport, p: bras droit}
const bdSee = (e, x, c, w) => { BR.r.l.push({e, x, c: c || 0, w: w || 0}); };
const bdBuy = c => { c = Math.round(c); if (c > BR.left || !canPay(c)) return false; pay(c); BR.left -= c; BR.r.c += c; return true; };
// les keufs n'attendent pas : si le liquide est parti au lavage, on tape dans le propre, avec la même limite
const bdBuyC = c => { c = Math.round(c); if (S.law.gel > 0 || c > BR.cl || c > S.cash) return false; S.cash -= c; BR.cl -= c; BR.r.c += c; return true; };
const bdBuyL = c => bdBuy(c) || bdBuyC(c);
const bdMax = () => Math.max(BR.left, S.law.gel > 0 ? 0 : BR.cl);
const bdBill = () => { const L = S.net.last; return L ? L.cogs + L.wages + L.fx + L.crew + L.bribe + (L.atel || 0) : inf(1500); };
const bdFree = () => Math.max(0, S.sale - bdBill() * 0.75 - inf(500));   // on garde toujours de quoi payer le mois
const BDQ = ['{p} voulait une chaise avec des accoudoirs. [Il/Elle] l’a.', '{p} a perdu les clés du local. Deux fois. C’est réglé.', '{p} voulait son mardi. [Il/Elle] a eu son mercredi.', '{p} s’est [fâché/fâchée] avec le chat du hall. Médiation réussie.', '{p} demandait qui avait mangé son sandwich. Enquête classée.', '{p} trouvait son talkie « trop vert ». Il est noir, maintenant.', '{p} cherchait un cadeau pour sa mère. Ce sera une bougie.', '{p} avait froid aux pieds. Chaussettes fournies.', '{p} voulait changer de banc. On a changé le banc.', '{p} avait une idée. [Il/Elle] l’a expliquée pendant une heure.', '{p} voulait juste qu’on l’écoute. C’est fait.', '{p} trouvait la file « trop longue ». C’est le but, {p}.'];
function brasRun(first1) {
  const n = S.net, p = brasHere(); if (!p) return 0; const B = n.bd;
  // le jour où tu le nommes, il vide la pile des demandes et place des gérants, sans toucher au budget
  BR = {left: bdFree() * (first1 ? 0.05 : BDB[B.bud][0]), cl: first1 ? 0 : Math.max(0, S.cash) * BDB[B.bud][0], p, r: {t: S.t, l: [], c: 0, d: 0}}; B.rep = BR.r;
  if (B.on.dem) bdDem(first1); if (B.on.law) bdLaw(); if (B.on.arg && !first1) bdArg(); if (B.on.car && !first1) bdCar(); if (B.on.ter) bdTer(first1); if (B.on.exp && !first1) bdExp();
  B.rep.l.sort((a, b) => b.w - a.w); return BR.r.d;
}
function brasMonth() {
  const n = S.net; if (!n || !n.bd) return; const B = n.bd, p = bras();
  if (!p) { if (B.id) { B.id = null; B.rep = null; note('🤝 Tu n’as plus de bras droit. Il t’en faut un autre.'); } return; }
  if (p.off > 0) { B.rep = {t: S.t, l: [], c: 0, d: 0, off: 1}; return; }
  brasRun(false);
}
// les demandes : l'équipe, les voisins, le moral
function bdDem(all) {
  const n = S.net, p = BR.p, q = all ? 999 : 3 + p.sk * 2; let k = 0, who = null;
  for (const x of n.crew) if (x !== p && x.story && x.story.at <= S.t && !(x.off > 0) && k < q) { x.story.at = S.t + ri(9, 18); x.story.k = null; x.story.s = 0; x.loy = clamp(x.loy + 2 + p.sk * 0.5); x.lt = S.t; who = who || x; k++; }
  const small = Math.min(6, poisson(n.crew.length * 0.07)); k += small; if (!who && small) who = pick(n.crew.filter(x => x !== p && !(x.off > 0)));
  let v = null; for (const f of n.fours) if (f.dm) { const D = VDEM[f.dm.i], w = voisP(f, D.w); f.vois = clamp(voisV(f) + (bdBuy(inf(D.p * Math.pow(KM[f.k], 0.55))) ? 15 : 8)); f.dm = null; S.heat = clamp(S.heat - 2); stat('dem'); v = w; k++; }
  if (k) { BR.r.d += k; S.net.bd.tot.d += k; bdSee('💬', k + ' demande' + (k > 1 ? 's' : '') + ' réglée' + (k > 1 ? 's' : '') + '. ' + (who ? G(who, pick(BDQ)) : v ? v.n + ' te remercie.' : ''), 0, 3); }
  const sad = n.crew.filter(x => x !== p && !x.spy && !(x.off > 0) && (x.loy < 48 || x.mood < 34)).sort((a, b) => a.loy - b.loy).slice(0, 1 + p.sk); let m = 0, c = 0;
  for (const x of sad) { const z = Math.max(inf(200), crewPay(x) * 0.4); if (!bdBuy(z)) break; c += z; x.loy = clamp(x.loy + 6 + p.sk); x.mood = clamp(x.mood + 14); x.lt = S.t; m++; }
  if (m) bdSee('🫱', m > 1 ? 'Le moral remonte : ' + first(sad[0]) + ' et ' + (m - 1) + ' autre' + (m > 2 ? 's' : '') : 'Le moral ' + de(first(sad[0])) + ' remonte', c, 1);
}
// les keufs : le plus urgent d'abord, avec plus ou moins de talent selon ses étoiles
function bdLaw() {
  const n = S.net, p = BR.p, lim = bdLim(), k = 0.6 + p.sk * 0.08; if (S.law.prison > 0) return; let m = p.sk >= 3 ? 3 : 2;
  const hot = () => { if (!m || S.heat <= lim) return; m--; const a = profDrop() * k; for (const f of n.fours) f.boost -= 0.04; S.heat = clamp(S.heat - a); bdSee('🕶️', 'Profil bas partout : chaleur −' + Math.round(a), 0, 5); };
  const dos = () => { const z = A.menage.cost(); if (!m || S.dos <= lim) return; if (!bdBuyL(z)) { bdSee('🧽', 'Pas assez d’argent pour le grand ménage', 0, 6); return; } m--; const a = menDrop() * k; S.dos = clamp(S.dos - a); bdSee('🧽', 'Grand ménage : ' + (dosSeen() ? 'dossier −' + Math.round(a) : 'le dossier maigrit'), z, 5); };
  if (S.heat >= S.dos) { hot(); dos(); } else { dos(); hot(); }
  // ça dépasse encore : on sort la sono, ou l'avocat
  if (m && S.heat > lim + 4) { const z = A.fete.cost(); if (bdBuyL(z)) { m--; const a = feteDrop() * k; S.heat = clamp(S.heat - a); for (const f of n.fours) f.vois = clamp(voisV(f) + 2); bdSee('🎪', 'Fête de quartier : chaleur −' + Math.round(a), z, 5); } }
  if (m && S.dos > lim + 4 && S.law.av && !S.law.trial && waitM('vice', 3) === true) { const z = A.vice.cost(); if (bdBuyL(z)) { S.flags.vice = S.t; const w = chance(viceP()), a = w ? viceDos() : 4; S.dos = clamp(S.dos - a); bdSee('⚖️', w ? law().n + ' a trouvé la faille' : law().n + ' n’a rien trouvé, cette fois', z, 6); } }
  S.dst = DST.reduce((a, x, i) => S.dos >= x.v ? i : a, 0);
  bdSpe(lim);
  // Falk : un dîner de ministres dès que la traque dépasse la limite
  const c = car(); if (c && c.tr > lim) { const z = cmy(0.03), a = dinDrop() * (k + 0.1); if (bdBuyL(z)) { c.tr = clamp(c.tr - a); bdSee('🌐', 'Dîner avec des ministres : traque −' + Math.round(a), z, 6); } else bdSee('🌐', 'Pas de quoi inviter les ministres ce mois-ci', 0, 6); }
}
// donne un gérant à un terrain : quelqu'un de libre, sinon une nouvelle tête
function bdGer(f, o) {
  const n = S.net; let g = n.crew.find(x => x.role === 'ger' && !(x.off > 0) && x !== bras() && !n.fours.some(y => y.ger === x.id));
  if (!g) g = mkCrew('ger', clamp(ri(1, 2) + Math.floor(S.grade / 2) + (chance(0.2) ? 1 : 0), 1, 5), Object.assign({age: ri(19, 47), loy: ri(46, 74)}, o)); f.ger = g.id; return g;
}
// passer un terrain à la formule au-dessus : laquelle, et à quel prix
const upKind = f => { const u = ['coin', 'hall', 'four', 'super'], k = u[u.indexOf(f.k) + 1]; return u.includes(f.k) && k ? {k, p: Math.round(Math.max(KINDS[k].p * S.eco.infl * 0.3, setupCost(k, f.city) - f.p * 0.7))} : null; };
const BDDEC = ['plant', 'lumi', 'canape', 'cam', 'braz', 'frigo', 'pong', 'porte', 'fres'];
function bdTer(all) {
  const n = S.net, p = BR.p;
  // les gérants
  const no = n.fours.filter(f => !gerOf(f) && !bossOn(f)).slice(0, all ? 99 : 4 + p.sk * 2); for (const f of no) bdGer(f); if (no.length) bdSee('🗂️', no.length > 1 ? no.length + ' gérants nommés' : 'Un gérant nommé ' + aQ(qName(no[0])), 0, 4); if (all) return;
  // ce qui dort depuis un moment rouvre quand c'est calme
  let z1 = 0; for (const f of n.fours) { f.pz = f.pause ? (f.pz || 0) + 1 : 0; if (f.pz > 1 && S.heat < 45 && S.dst < 4) { f.pause = false; f.pz = 0; z1++; } } if (z1) bdSee('▶️', z1 > 1 ? z1 + ' terrains rouverts : c’est calme' : 'Un terrain rouvert : c’est calme', 0, 5);
  // la consigne suit la chaleur ; ton propre choix revient dès que ça se calme
  const lw = n.bd.on.law ? bdLim() : 0, hot = S.heat > (lw ? lw + 15 : 68) || S.dst >= 4; if (hot) { let k = 0; for (const f of n.fours) if (f.cons !== 'd') { f.cb = f.cons || 'n'; f.cons = 'd'; k++; } if (k) { n.bd.disc = 1; bdSee('🤫', 'Ça chauffe : tout le monde passe en discret', 0, 4); } }
  else if (n.bd.disc && S.heat < (lw ? Math.max(24, lw - 6) : 46)) { for (const f of n.fours) if (f.cb) { f.cons = f.cb; delete f.cb; } n.bd.disc = 0; bdSee('🙂', 'Ça s’est calmé : retour à la normale', 0, 2); }
  // les voisins
  let k = 0, c = 0; for (const f of n.fours.filter(f => !f.pause && voisV(f) < 46).sort((a, b) => voisV(a) - voisV(b)).slice(0, 1 + p.sk)) { const z = soinCost(f); if (!bdBuy(z)) break; f.vois = clamp(voisV(f) + 14); f.boost += 0.05; S.heat = clamp(S.heat - 1.5); k++; c += z; } if (k) bdSee('🏘️', k > 1 ? 'Voisins calmés dans ' + k + ' quartiers' : 'Voisins calmés', c, 1);
  // les travaux : ce qui se rembourse vite ; quand l'argent déborde, on regarde plus loin
  const cand = n.fours.filter(f => !f.closed && !f.pause && f.last && f.last.load > 0.72).map(f => { const u = upKind(f); if (!u || KINDS[u.k].r > S.grade) return null; const a = calcFour(f).prof, o = f.k; f.k = u.k; const b = calcFour(f).prof; f.k = o; return b > a ? {f, u, t: u.p / (b - a)} : null; }).filter(x => x && x.t < (x.u.p < BR.left * 0.15 ? 40 : 15)).sort((a, b) => a.t - b.t); let m = 1 + Math.floor(p.sk / 2);
  for (const x of cand) { if (!m) break; const cut = n.bd.on.exp ? 0.7 : 1; if (x.u.p > BR.left * cut || !bdBuy(x.u.p)) continue; m--; const f = x.f; f.k = x.u.k; f.p += x.u.p; f.boost -= 0.08; if (f.k === 'four' || f.k === 'super') ach(f.k); fx({resp: 6, heat: 3}); logm('⬆️ ' + qName(f) + (plQ(qName(f)) ? ' deviennent : ' : ' devient : ') + KINDS[f.k].n.toLowerCase() + '.'); bdSee('⬆️', qName(f) + ' : ' + KINDS[f.k].n.toLowerCase(), x.u.p, 6); }
  // la déco
  k = c = 0; for (const f of shuf(n.fours.filter(f => !f.pause && decN(f) < DSLOT[f.k]))) { if (k >= 1 + p.sk) break; const d = BDDEC.find(x => !f.dec[x]); if (!d) continue; const z = decoCost(f, d); if (z > BR.left * 0.2 || !bdBuy(z)) continue; f.dec[d] = S.t + 1; f.vois = clamp(voisV(f) + (DECO[d].v > 0 ? 3 : 0)); stat('deco'); k++; c += z; } if (k) bdSee('🛋️', k > 1 ? k + ' éléments de déco posés' : 'Un élément de déco posé', c, 0);
}
function bdExp() {
  const n = S.net, p = BR.p, B = n.bd; if (S.law.prison > 0 && !(S.law.jail && S.law.jail.ord === 'o')) return;   // depuis la cellule, seulement si tu as donné l'ordre d'attaquer
  // inutile d'ouvrir quand les fournisseurs ne suivent pas, ou quand Vasseur est déjà dans l'escalier
  if (n.miss === 'fourn' || n.miss === 'liquide' || S.heat > 80 || S.dst >= 4) { if (n.miss === 'fourn' && S.t - (S.seen.bdf || -99) >= 6) { S.seen.bdf = S.t; if (!n.bd.on.arg) bdSee('📦', 'Les fournisseurs ne suivent plus. On attend avant d’ouvrir', 0, 5); } return; }
  const mine = [...new Set(n.fours.map(f => f.city))], cs = CKEYS.filter(c => (B.z !== 'ici' || mine.includes(c)) && emptyQ(c).length); let m = 1 + Math.floor(p.sk / 2) + (B.bud === 2 ? 1 : 0), did = 0;
  while (m > 0 && cs.length) {
    let b = null; for (const c of cs) { const i = emptyQ(c)[0]; if (i == null) continue; for (const k of KIND_ORDER) { if (KINDS[k].r > S.grade) continue; const z = Math.round(setupCost(k, c) * 1.05); if (z > BR.left) continue; const e = estFour(k, c, i).prof; if (e <= 0 || z / e > 20) continue; const v = e / Math.pow(z, 0.6); if (!b || v > b.v) b = {c, i, k, z, v}; } }
    if (!b || !bdBuy(b.z)) break; m--; did++; const f = mkFour(b.k, b.c, b.i, {p: b.z}); S.q[qk(b.c, b.i)] = 'me'; n.fours.push(f); bdGer(f); fx({resp: 3 + KINDS[b.k].r * 4, heat: 2.4 * KINDS[b.k].x}); if (b.k === 'four' || b.k === 'super') ach(b.k); B.tot.o++; logm('📍 ' + first(p) + ' ouvre : ' + KINDS[b.k].n.toLowerCase() + ' ' + aQ(fourName(f)) + '.'); bdSee('📍', KINDS[b.k].n + ' ' + aQ(fourName(f)), b.z, 8);
  }
  if (B.z === 'wo' && S.grade >= 3) {
    const nw = Object.keys(COUNTRIES).filter(k => !n.intl[k] && inf(COUNTRIES[k].cost) <= BR.left).sort((a, b) => COUNTRIES[b].pot * COUNTRIES[b].rate / COUNTRIES[b].cost - COUNTRIES[a].pot * COUNTRIES[a].rate / COUNTRIES[a].cost)[0];
    const up = Object.keys(n.intl).filter(k => n.intl[k].lv < 5 && inf(COUNTRIES[k].cost * 0.7 * n.intl[k].lv) <= BR.left).sort((a, b) => n.intl[a].lv - n.intl[b].lv)[0];
    if (nw && (!up || chance(0.6))) { const C = COUNTRIES[nw], z = inf(C.cost); if (bdBuy(z)) { n.intl[nw] = {u: 2, lv: 1, inc: 0, av: 0, rel: 42, tot: 0, since: S.t}; ach('etr'); fx({resp: 40, dos: 3}); B.tot.o++; did++; logm(C.e + ' ' + n.name + ' s’installe ' + enP(nw) + '.'); bdSee(C.e, 'Installés ' + enP(nw), z, 9); } }
    else if (up) { const C = COUNTRIES[up], c = n.intl[up], z = inf(C.cost * 0.7 * c.lv); if (bdBuy(z)) { c.lv++; c.u = Math.min(C.pot, c.u + 2); did++; bdSee(C.e, 'On grossit ' + enP(up) + ' : niveau ' + c.lv, z, 7); } }
  }
  if (!did && !cs.length && S.t - (S.seen.bdz || -99) >= 6) { S.seen.bdz = S.t; bdSee('🗺️', B.z === 'ici' ? 'Plus un quartier libre dans tes villes. Élargis sa zone' : 'Plus un quartier libre en France. Il va falloir en prendre à quelqu’un', 0, 5); }
}
function bdArg() {
  const n = S.net, p = BR.p; n.auto = true;
  // la planque suit les ventes
  const X = STASH[n.stash + 1]; if (X && X.r <= S.grade && sum(Object.values(needKg()), x => x) * 1.2 > stashCap() && bdBuy(inf(X.p))) { n.stash++; bdSee('🗝️', 'Nouvelle planque : ' + X.n.toLowerCase(), inf(X.p), 6); }
  // le blanchiment, et des façades quand le liquide déborde
  if (S.law.gel <= 0) {
    bdGea();
    if (lavCap() > 0) n.lav = S.dos > 66 ? 1 : S.dos < 30 && S.sale > lavCap() * 4 ? 3 : 2;
    const keep = 1.15 * bdBill(), over = S.sale - keep - lavCap() * LAVN[Math.max(1, n.lav)][0]; const l = over > lavCap() * 0.5 ? Object.keys(FRONTS).filter(k => FRONTS[k].r <= S.grade && (n.fronts[k] || 0) < 3).map(k => ({k, z: inf(FRONTS[k].p)})).filter(x => x.z <= BR.left || x.z <= BR.cl).sort((a, b) => FRONTS[b.k].cap - FRONTS[a.k].cap)[0] : null;
    if (l) { let good = false; if (bdBuyC(l.z)) good = true; else if (bdBuy(l.z)) { S.dos = clamp(S.dos + 2); good = true; } if (good) { n.fronts[l.k] = (n.fronts[l.k] || 0) + 1; if (!n.lav) n.lav = 2; if (l.k === 'burger') ach('clin'); if (l.k === 'banque') ach('banque'); fx({resp: 6 + FRONTS[l.k].r * 6}); logm('🧼 Nouvelle façade : ' + FRONTS[l.k].n + '.'); bdSee(FRONTS[l.k].e, 'Nouvelle façade : ' + FRONTS[l.k].n, l.z, 7); } }
  }
  // les billets au sec, et des chats si les rats sont passés
  if (S.sale > bilCap() * 0.7 && bilUp() && bdBuyL(bilUp())) { bilGo(); bdSee(BILC[n.bil.lv].e, 'Les billets déménagent : ' + BILC[n.bil.lv].n.toLowerCase(), 0, 6); }
  if (n.bil.tot && !n.bil.cats && bdBuyL(catP())) { n.bil.cats = 1; ach('chats'); logm('🐈 Quarante chats prennent leur service.'); bdSee('🐈', 'Quarante chats engagés contre les rats', catP(), 5); }
  // les contrats fournisseurs
  let m = p.sk >= 4 ? 2 : 1; for (const s of Object.keys(S.sup).filter(s => supOk(s) && !(S.sup[s].ct && S.sup[s].ct.t > 0) && SUPS[s].p.some(k => n.menu[k])).sort((a, b) => S.sup[b].rel - S.sup[a].rel)) {
    if (!m) break; m--; const u = S.sup[s]; if (chance(clamp(0.3 + p.sk * 0.08 + (u.rel - 50) / 120 + (S.parole - 55) / 260 + pow('nego') * 0.03, 0.1, 0.92))) { u.ct = {d: clamp(0.045 + p.sk * 0.012 + rnd(0, 0.025), 0.05, 0.14), t: 6}; u.rel = clamp(u.rel + 3); bdSee('📄', 'Contrat avec ' + loN(SUPS[s].n) + ' : −' + Math.round(u.ct.d * 100) + ' % pendant six mois', 0, 5); } else u.rel = clamp(u.rel - 1);
  }
  // la marchandise manque : un dîner, parfois une exclusivité
  if (n.miss === 'fourn') {
    let d = p.sk >= 3 ? 2 : 1, did = 0; const dry = Object.keys(S.sup).filter(s => supOk(s) && SUPS[s].p.some(k => n.menu[k]) && supLeft(s) < SUPS[s].max * 0.12).sort((a, b) => S.sup[a].rel - S.sup[b].rel);
    for (const s of dry) {
      if (!d) break; const u = S.sup[s], U = SUPS[s], z = inf(300 + S.grade * 900), who = loN(U.n), il = U.g === 'f' ? 'elle' : 'il';
      if (u.rel >= 62 && !(u.ex > 0) && chance(0.22 + p.sk * 0.07 + (S.parole - 50) / 300)) { u.ex = 6; u.rel = clamp(u.rel + 3); for (const x of liveGangs()) S.gangs[x].rel = clamp(S.gangs[x].rel - 2); bdSee('🔒', cap1(who) + ' ne livre plus que nous, pendant six mois', 0, 6); d--; did++; }
      else if (u.rel < 94 && bdBuy(z)) { u.rel = clamp(u.rel + 9); bdSee('🍽️', 'Dîner avec ' + who + ' : ' + il + ' livrera plus', z, 4); d--; did++; }
    }
    if (!did && S.t - (S.seen.bds || -99) >= 6) { S.seen.bds = S.t; bdSee('📦', 'Nos fournisseurs sont au maximum. Un convoi, ou de plus gros contacts, et ça repart', 0, 5); }
  }
  bdPx();
  // une marque copiée : un reflet argenté sur l'étiquette, et on n'en parle plus
  for (const k of Object.keys(n.mq)) { const x = n.mq[k], z = Math.round(mqCost() * 0.6); if (x.fk && bdBuy(z)) { x.fk = null; x.rep = clamp(x.rep + 3); bdSee('🏷️', 'Fausses « ' + x.n + ' » : c’est réglé', z, 5); } }
  // le matériel du réseau, quand il ne pèse pas lourd
  const G1 = Object.keys(UPG).filter(k => !n.upg[k] && UPG[k].r <= S.grade && inf(UPG[k].p) <= BR.left * 0.6).sort((a, b) => UPG[a].p - UPG[b].p)[0]; if (G1 && bdBuy(inf(UPG[G1].p))) { const U = UPG[G1]; n.upg[G1] = S.t + 1; fx({resp: 6 + U.r * 6}); logm(U.e + ' ' + U.n + '.'); bdSee(U.e, U.n + ' : en place', inf(U.p), 6); }
  // la serre et le labo
  for (const a of ['serre', 'labo']) { const x = n.prod[a]; if (!x || x.et > 48) continue; const z = inf(ATEL[a].p[x.lv - 1] * 0.05); if (!bdBuy(z)) continue; x.et = clamp(x.et + 38); x.stop = 0; bdSee('🔧', a === 'serre' ? 'Serre révisée' : 'Labo révisé', z, 2); }
}

// une société géante, quand le liquide ou le propre débordent
function bdGea() {
  const n = S.net, pot = S.sale - 1.15 * bdBill() - lavCap(); if (S.grade < 5 || (pot < lavCap() * 0.3 && S.cash < 3e9)) return;
  const k = GEK.filter(x => !n.gea[x] && GEA[x].inc > 0 && geaP(x) <= BR.cl).sort((a, b) => GEA[b].cap - GEA[a].cap)[0]; if (!k) return; const z = geaP(k); if (S.cash < z) return;
  geaBuy(k); BR.cl -= z; BR.r.c += z; fx({resp: 40}); bdSee(GEA[k].e, 'Nouvelle société : ' + GEA[k].n, z, 9);
}
// le cartel : il desserre le levier qui bloque, et il s'arrête quand le budget ne suit plus
function bdCar() {
  const n = S.net, c = car(), p = BR.p; if (!c || (S.law.prison > 0 && !(S.law.jail && S.law.jail.ord === 'o'))) return; let m = 1 + Math.floor(p.sk / 2), did = 0, tot = 0;
  while (m-- > 0) {
    const P = carPlan(); let done = false;
    if (P.bl === 'pr') { const z = domP(); if (z && bdBuyL(z)) { const D = domUp(z); bdSee('🌱', 'Le domaine grandit : ' + D.n.charAt(0).toLowerCase() + D.n.slice(1), z, 9); done = true; } }
    else if (P.bl === 'tr') { const l = RTK.filter(k => (c.rt[k] || 0) < CROUT[k].mx && rtP(k) <= bdMax()).sort((a, b) => CROUT[b].t - CROUT[a].t)[0]; if (l) { const z = rtP(l); if (bdBuyL(z)) { rtUp(l, z); bdSee(CROUT[l].e, 'Nouvelle route : ' + CROUT[l].n.toLowerCase(), z, 9); done = true; } } }
    else {
      const rv = CRK.find(k => !rivOn(k) && !rivWhy(k) && rivO(k).rel >= 25 && rivP(k) <= bdMax()), py = Object.keys(n.intl).filter(k => !palWhy(k) && palP(k) <= bdMax()).sort((a, b) => palP(a) - palP(b))[0];
      if (rv) { const z = rivP(rv); if (bdBuyL(z)) { c.inv += z; rivWin(rv, 60); fx({resp: 60}); bdSee(CRIV[rv].e, CRIV[rv].n + (/^La /.test(CRIV[rv].n) ? ' bosse' : ' bossent') + ' maintenant pour toi', z, 10); done = true; } }
      else if (py) { const z = palP(py); if (bdBuyL(z)) { const X = palUp(py); fx({resp: 14, dos: 1}); bdSee(COUNTRIES[py].e, cap1(X.n) + ' ' + enP(py) + ' : à nous', z, 9); done = true; } }
    }
    if (!done) break; did++;
  }
  // les cartels qui s'éloignent : un cadeau avant qu'il soit trop tard
  for (const k of CRK) if (rivOn(k) && c.riv[k].rel < 42) { const z = mil(CRIV[k].w * 1.2); if (bdBuyL(z)) { c.riv[k].rel = clamp(c.riv[k].rel + 14); bdSee('🎁', 'Un cadeau pour ' + CRIV[k].b.n, z, 3); } }
  if (!did && S.t - (S.seen.bdk || -99) >= 6) { const P = carPlan(); S.seen.bdk = S.t; bdSee('👑', {pr: domP() ? 'Le cartel attend le prochain domaine : ' + fmt(domP()) : 'Le cartel produit déjà au maximum', tr: 'Le cartel attend de quoi payer une route de plus', ve: 'Ton réseau de vente est plein : il faut des terrains ou des pays de plus'}[P.bl], 0, 4); }
}

// ---------- Les petits events qu'il règle sans te déranger ----------
const BDEV = {
  n_greve:   () => ['🪧', 'Les guetteurs ont eu leurs chaises avec dossier', mny(450), {loy: 3, heat: -2}],
  n_caisse:  () => ['🧾', 'Un 7 pris pour un 1 dans les comptes. Tout est retrouvé', 0, null],
  n_scooter: () => ['🛵', 'Un livreur est tombé : soigné, et payé jusqu’au bout', mny(1600), {loy: 4, resp: 2}],
  n_mere_gars: () => { const p = cr(); return ['🥄', 'La mère ' + de(first(p)) + ' est repartie rassurée, avec sa louche', 0, {loy: 1}]; },
  n_voisine: () => ['👵', 'L’ascenseur remarche. Madame Kowalski chante dedans', mny(900), {heat: -8, resp: 4}],
  n_ripou:   () => ['📱', 'Le cousin a eu sa piscine. Hors sol', mny(1500), {heat: -8, dos: -3}],
  n_faux:    () => ['💶', 'Des faux billets repérés avant d’entrer dans la sacoche', 0, null],
  n_file:    () => ['🚏', 'Des flèches au sol : la file ne bloque plus le bus 32', mny(150), {R: 0.02}],
  n_controle: () => ['🧼', chance(0.8) ? 'Un contrôleur est reparti avec un tampon et un sandwich' : 'Un contrôleur a trouvé la compta « trop belle ». Il reviendra', mny(900), {dos: chance(0.8) ? -2 : 4}]
};
function bdTake(ev) {
  if (!BDEV[ev.id] || !brasOn('dem') || !S.net.bd.rep) return false; const [e, x, c, o] = BDEV[ev.id](); if (c) { if (!canPay(c)) return false; pay(c); S.net.bd.rep.c += c; } fx(o); S.net.bd.rep.l.push({e, x, c, w: 2}); S.net.bd.rep.l.sort((a, b) => b.w - a.w); S.net.bd.rep.d++; S.net.bd.tot.d++; return true;
}

// ---------- Ce qu'on en voit ----------
const bdLine = x => `<div class="bdl"><i>${x.e}</i><span>${esc(x.x)}</span>${x.c ? `<b>−${fmt(x.c)}</b>` : ''}</div>`;
const bdAbs = p => G(p, p.jail ? '{p} est en prison pour encore ' : '{p} est [absent/absente] pour encore ') + p.off + ' mois. Plus personne ne gère.';
// la petite carte de l'accueil : pas de fenêtre, juste un coup d'œil
function brasHome() {
  const p = bras(), n = S.net; if (!p) return ''; const R = n.bd.rep;
  if (p.off > 0) return card('🤝 Ton bras droit', `<p class="bad">${esc(bdAbs(p))}</p><div class="acts"><button class="act" data-a="bras"><span class="t"><b>Choisir quelqu’un d’autre</b></span><span class="go">›</span></button></div>`);
  const l = R && R.t === S.t ? R.l : [];
  return card('', `<button class="bdt" data-a="go" data-go="bras">${face(p, 48)}<span><b>${esc(first(p))} s’occupe de tout</b><small>${l.length ? 'Ce mois-ci' + (R.c > 0 ? ' : ' + fmt(R.c) + ' dépensés' : '') : 'Rien à signaler. C’est louche, mais reposant.'}</small></span><span class="go">›</span></button>` + l.slice(0, 4).map(bdLine).join('') + (l.length > 4 ? `<p class="mut sm">Et ${l.length - 4} autre${l.length > 5 ? 's' : ''} chose${l.length > 5 ? 's' : ''}, dans l’onglet Équipe.</p>` : ''), 'bras');
}
function brasHtml() {
  const n = S.net, B = n.bd, p = bras();
  if (!p) return card('🤝 Ton bras droit', `<p>Les demandes, les gérants à nommer, les façades à trouver : quelqu’un de l’équipe peut tout régler à ta place.</p><div class="acts"><button class="act" data-a="bras"><span class="t"><b>Nommer un bras droit</b><small>Tu choisis ce que tu lui confies</small></span><span class="go">›</span></button></div>`, 'bras');
  const f = p.g === 'f', due = storyDue(p), R = B.rep, free = bdFree() * BDB[B.bud][0];
  return card('🤝 Ton bras droit', `<div class="bdh"><button data-a="crew" data-id="${p.id}" aria-label="Fiche ${esc(de(first(p)))}">${face(p, 68)}</button><div><b>${esc(p.n)}</b><small>${'★'.repeat(p.sk)}${'☆'.repeat(5 - p.sk)} · ${esc(loyG(p))}</small><small>${p.off > 0 ? `<span class="bad">${esc(bdAbs(p))}</span>` : esc(bdSay(p))}</small></div></div><div class="bdb"><button class="mini" data-a="crew" data-id="${p.id}">Sa fiche</button><button class="mini" data-a="bras">Changer</button></div>` +
    (due ? `<button class="alert mid" data-a="go" data-go="s:${p.id}">💬 ${f ? 'Elle' : 'Il'} a un truc à te raconter, quand tu veux<span>›</span></button>` : '') +
    `<h4>${f ? 'Elle' : 'Il'} s’occupe de quoi ?</h4>` + BDK.filter(k => k !== 'car' || car()).map(k => `<div class="bdr"><i>${BDT[k].e}</i><span><b>${BDT[k].n}</b><small>${BDT[k].d.replace('par lui', f ? 'par elle' : 'par lui')}</small></span><button class="sw ${B.on[k] ? 'on' : ''}" data-a="bdt" data-k="${k}" aria-pressed="${!!B.on[k]}" aria-label="${esc(BDT[k].n)}"><i></i></button></div>`).join('') +
    (B.on.exp ? `<h4>${f ? 'Elle' : 'Il'} ouvre où ?</h4>${seg('bdn', 'z', Object.keys(BDZ).map(k => [k, BDZ[k]]), B.z)}${B.z === 'wo' && S.grade < 3 ? '<p class="mut sm">L’étranger s’ouvre quand tu seras caïd.</p>' : ''}` : '') +
    (B.on.law ? `<h4>Les keufs, sous quelle limite ?</h4>${seg('bdn', 'lim', BDL.map((x, i) => [i, x]), B.lim)}<p class="mut sm">Au-dessus, ${f ? 'elle' : 'il'} fait profil bas et le ménage. Les ventes ralentissent un peu à chaque fois.</p>` : '') +
    `<h4>Son budget</h4>${seg('bdn', 'bud', BDB.map((x, i) => [i, x[1]]), B.bud)}<p class="mut sm">Jamais plus de ${Math.round(BDB[B.bud][0] * 100)} % de ton liquide disponible par mois. Là, ça fait <b>${fmt(free)}</b>. De quoi payer l’équipe est toujours mis de côté. Si le liquide manque, les façades, les keufs${car() ? ' et le cartel' : ''} se paient en propre, avec la même limite.</p>` +
    (R && R.t === S.t && R.l.length ? `<h4>Ce mois-ci${R.c > 0 ? ' · ' + fmt(R.c) : ''}</h4>${R.l.map(bdLine).join('')}` : '') + (B.tot.d + B.tot.o ? `<p class="mut sm">Depuis le début : ${nb(B.tot.d)} demande${B.tot.d > 1 ? 's' : ''} réglée${B.tot.d > 1 ? 's' : ''}${B.tot.o ? ', ' + nb(B.tot.o) + ' ouverture' + (B.tot.o > 1 ? 's' : '') : ''}.</p>` : ''), 'bras');
}
