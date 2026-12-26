'use strict';
// ===================== LES CONQUÊTES : tout prendre d'un coup =====================
// Avec les bras : l'assaut final après une guerre gagnée, l'attaque éclair sur un gang, la rafle d'une ville, la grande nuit sur tout le pays.
// Avec une valise : racheter un gang, racheter une ville, ouvrir tous les quartiers libres, s'implanter partout.
const conqL = k => gangQ(k).map(x => { const [c, i] = x.split(':'); return [c, +i, k]; });
const cityL = c => CITIES[c].q.map((_, i) => [c, i, S.q[qk(c, i)]]).filter(x => x[2] && x[2] !== 'me' && !S.gangs[x[2]].ally);
const rivals = () => liveGangs().filter(k => !S.gangs[k].ally && gangQ(k).length);
const conqRest = () => S.flags.raf != null && S.t - S.flags.raf < 3 ? 'L’équipe récupère encore ' + (3 - S.t + S.flags.raf) + ' mois' : false;
const conqJail = () => S.law.prison > 0 ? 'Impossible depuis ta cellule' : !S.net ? 'Il te faut ton propre réseau' : false;
const conqWhy = () => conqJail() || (S.grade < 1 ? 'Il faut être dealer installé' : S.net.crew.length < 3 ? 'Il faut au moins trois personnes dans l’équipe' : S.used.conq ? 'Une seule conquête par mois' : conqRest());
const conqCost = n => inf(2200 * n * [1, 1.5, 2.4, 4.5, 8, 15, 28][S.grade]);
const CQH = {final: 1, eclair: 1.28, ville: 1.18, pays: 1.08};
const conqPow = X => { const g = [...new Set(X.l.map(x => x[2]))], n = g.length - 1; return Math.round(Math.max(...g.map(gangPow)) + (X.m === 'pays' ? Math.min(45, n * 5) : n * 6)); };
const conqR = X => clamp((force() + 12) / (conqPow(X) + 12), 0.45, 2.3);
const conqP = X => X.m === 'final' ? clamp(0.2 + (conqR(X) - 0.6) * 0.45, 0.08, 0.9) : clamp(0.05 + (conqR(X) - 0.8) * 0.38, 0.03, 0.62);   // sans toi
const gangPrice = k => Math.round(sum(conqL(k), ([c]) => quartPrice(k, c)) * 1.2);
// la grande nuit : tous les gangs du pays à la fois, sauf tes alliés
const nuitX = () => { const ks = rivals().sort((a, b) => gangPow(b) - gangPow(a)); return {m: 'pays', ks, l: ks.flatMap(conqL)}; };
const nuitWhy = () => conqJail() || (S.grade < 4 ? 'Il faut être baron' : S.net.crew.length < 8 ? 'Il faut au moins huit personnes dans l’équipe' : conqWhy());
// les cibles, telles qu'on les voit : un quartier par tour, ou un gang entier par tour pour la grande nuit
const conqT = X => X.m === 'pays' ? X.ks.map(k => ({g: 1, n: cap1(GANGS[k].c), e: GANGS[k].e, col: GANGS[k].col, l: conqL(k)})) : X.l.map(x => ({n: CITIES[x[0]].q[x[1]], e: x[2] ? GANGS[x[2]].e : '', col: x[2] ? GANGS[x[2]].col : null, l: [x]}));
// ta couleur, sauf quand elle ressemble trop à la leur : là, on prend la plus différente
const colD = (a, b) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), u = p(a), v = p(b), m = (u[0] + v[0]) / 512; return Math.sqrt((2 + m) * (u[0] - v[0]) ** 2 + 4 * (u[1] - v[1]) ** 2 + (3 - m) * (u[2] - v[2]) ** 2); };
const myCol = T => { const c = [...new Set(T.map(x => x.col).filter(Boolean))], m = NET_COLS[S.net.color]; if (!c.length) return m; const d = x => Math.min(...c.map(y => colD(x, y))); return d(m) > 170 ? m : Object.keys(NET_COLS).filter(k => k !== 'gris').map(k => NET_COLS[k]).concat(['#b6f03c', '#19d3e6']).sort((x, y) => d(y) - d(x))[0]; };
const qChips = (T, on) => `<div class="qch">${T.slice(0, 14).map((t, i) => `<span class="${on && on.includes(i) ? 'on' : ''}">${on && on.includes(i) ? '✓ ' : ''}${t.g ? t.e + ' ' : ''}${esc(t.n)}${t.g ? ' · ' + t.l.length : ''}</span>`).join('')}${T.length > 14 ? `<span>et ${T.length - 14} autres</span>` : ''}</div>`;

// les quartiers changent de main avec leur hall et leur gérant
function annex(l, o) {
  o = Object.assign({R: 3.1, v: 38, loy: [36, 56]}, o); const k = S.grade >= 1 ? 'hall' : 'coin';
  for (const [c, i] of l) { const f = mkFour(k, c, i, {R: o.R, p: Math.round(KINDS[k].p * S.eco.infl * 0.6), vois: o.v}); S.q[qk(c, i)] = 'me'; S.net.fours.push(f); f.ger = mkCrew('ger', clamp(ri(1, 2) + Math.floor(S.grade / 2), 1, 5), {age: ri(20, 46), loy: ri(...o.loy)}).id; stat('take'); }
  if (l.length >= 5) ach('razzia');
}
function foldGang(k) { const g = S.gangs[k]; for (const x of gangQ(k)) S.q[x] = null; g.dead = true; g.dT = S.t; g.war = g.ally = false; g.w = null; g.pact = 0; g.tax = null; if (g.spy) { const p = spyBack(k); if (p) note('🕵️ ' + first(p) + ' rentre : mission terminée.'); } ach('gang'); }

// le résultat, en image : une tour par cible, un drapeau par tour
function skyline(T, on) {
  const n = Math.min(12, T.length), w = 372 / n, tw = Math.min(48, w * 0.74), mc = myCol(T);
  return frame({label: 'Les quartiers pris', dry: 1, sky: 'matin', h: 212}, nt => T.slice(0, n).map((t, i) => { const cx = 14 + w * (i + 0.5), z = hsh(t.n + i), top = 168 - 56 - z % 44, m = on.includes(i), col = m ? mc : t.col || '#8a8496'; return towerS(+(cx - tw / 2).toFixed(1), +tw.toFixed(1), top, BETON[z % BETON.length], 'cq' + i + z, nt) + `<path d="M${cx.toFixed(1)} ${top - 4}v-25" stroke="#4a4550" stroke-width="2"/><path d="M${cx.toFixed(1)} ${top - 29}q9-5 18 0v13q-9-5-18 0z" fill="${col}"/>` + (m ? `<circle cx="${(cx + 9).toFixed(1)}" cy="${top - 23}" r="3" fill="#fff"/>` : `<text x="${(cx + 9).toFixed(1)}" y="${top - 19}" font-size="9" text-anchor="middle">${t.e}</text>`); }).join('') + guy(me(), 200, 206, {s: 0.52}));
}

// ---------- Y aller ----------
// X = {m: 'final' | 'eclair' | 'ville' | 'pays', k: gang, c: ville, ks: gangs, l: quartiers visés}
const CQN = {final: ['🏰', 'L’assaut final'], eclair: ['⚡', 'L’attaque éclair'], ville: ['⚡', 'La rafle'], pays: ['🌙', 'La grande nuit']};
function assautModal(X) {
  const T = conqT(X), n = X.l.length, c = X.m === 'final' ? 0 : conqCost(n), ch = X.k && chefP(X.k), gs = [...new Set(X.l.map(x => x[2]))], pc = gs.filter(k => S.gangs[k].pact > 0).length, sv = X.m === 'ville' ? gs.filter(k => gangQ(k).length > X.l.filter(x => x[2] === k).length) : [], pays = X.m === 'pays', why = pays ? nuitWhy() : false;
  return {e: CQN[X.m][0], cat: 'map', title: X.m === 'ville' ? 'Rafler ' + CITIES[X.c].n : CQN[X.m][1],
    text: `<div class="narr">${ch ? face(ch, 60, {mood: 20}) : `<span class="bige">${pays ? '🌙' : '🏙️'}</span>`}<p>${X.m === 'final' ? 'Ils sont à genoux. Une dernière nuit, et tout ce qu’ils tiennent change de main.' : X.m === 'eclair' ? 'Pas de guerre, pas de manches, pas de faire-part. Toute l’équipe, partout, en même temps.' : pays ? 'Tous les gangs du pays, la même nuit, à la même heure. Au matin, il ne restera qu’un seul nom sur les murs.' : `Une seule nuit, tous les halls de la ville à la fois. ${gs.length > 1 ? 'Même quand ils ne sont pas du même gang.' : ''}`}</p></div>${qChips(T)}${gaugeRow('💪 Ta force', force())}${gaugeRow('🥊 Leur force', conqPow(X))}<div class="wl"><p><b class="good">Gagné</b> ${n > 1 ? n + ' quartiers' : 'leur quartier'}${pays ? ' dans tout le pays' : ''}, gérants compris${X.m === 'ville' || pays ? '' : ', et le gang disparaît'}.${sv.length ? ' Mais ce sera la guerre avec ' + esc(etL(sv.map(k => GANGS[k].c))) + ', qui ' + (sv.length > 1 || isPast(sv[0]) ? 'tiennent' : 'tient') + ' d’autres quartiers ailleurs.' : ''}</p><p><b class="bad">Raté</b> ${pays ? 'Jusqu’à quatre terrains perdus, des blessés, et la guerre partout à la fois.' : `Des terrains perdus, des blessés, et ${X.m === 'final' ? 'la guerre qui repart' : 'la guerre'}.`}${X.m === 'final' ? '' : ' Ta parole prend cher, gagné ou pas' + (pc ? ' : tu romps ' + (pc > 1 ? pc + ' pactes' : 'un pacte') : '') + '.'}</p></div>`, choices: [
      {l: '🔥 Mener l’assaut toi-même', s: 'Mini-jeu : 75 secondes, un doigt. Tu gardes ce que tu tiens' + (c ? ' · ' + fmt(c) : ''), dis: why || (c ? poor(c) : false), f: () => assautGo(X)},
      {l: '👥 Envoyer l’équipe sans toi', s: Math.round(conqP(X) * 100) + ' % de tout prendre' + (c ? ' · ' + fmt(c) : ''), dis: why || (c ? poor(c) : false), f: () => assautAuto(X)},
      {l: 'Pas ce soir', f: () => X.m === 'final' ? warWon(X.k) : X.m === 'ville' ? cityModal(X.c) : pays ? null : gangModal(X.k)}]};
}
function conqStart(X) {
  S.used.conq = 1; stat('assaut'); if (X.m === 'final') return; const pays = X.m === 'pays'; pay(conqCost(X.l.length)); S.flags.raf = S.t + (pays ? 3 : 0); let cold = 0;
  for (const k of new Set(X.l.map(x => x[2]))) { const g = S.gangs[k]; if (!g.war) cold = 1; if (g.pact > 0) breakPact(k); gmem(k, 'Tu as attaqué de nuit, sans prévenir'); g.rel = clamp(g.rel - 26); } if (cold) S.parole = clamp(S.parole - (pays ? 20 : 10));
}
function assautGo(X) {
  const T = conqT(X), N = Math.min(12, T.length), o = {e: CQN[X.m][0], t: CQN[X.m][1], x: X.m === 'pays' ? (T.length > 12 ? 'Les douze plus gros gangs' : T.length + ' gangs') + ', une seule nuit, soixante-quinze secondes. Chaque tour est un gang entier.' + (T.length > 12 ? ' Quand ils tombent tous, le reste suit.' : '') : (N > 1 ? 'Leurs ' + N + ' quartiers' : 'Leur quartier') + ', une seule nuit, soixante-quinze secondes.', q: T.slice(0, 12).map(t => ({n: t.n, e: t.e, col: t.col})), r: conqR(X), h: CQH[X.m], col: myCol(T)};
  setTimeout(() => playAssaut(o, r => { if (r.none || !S.net) { if (S.net && X.m === 'final') pushModal(warWon(X.k)); render(); return; } conqStart(X); pushModal(conqEnd(X, r)); flushNotes(); save(); render(); }), 60); return null;
}
function assautAuto(X) {
  conqStart(X); const n = Math.min(12, conqT(X).length), p = conqP(X), x = Math.random(), idx = [...Array(n).keys()]; if (x < p) return conqEnd(X, {ok: 1, idx});
  const g = n < 2 ? 0 : x < p + (1 - p) * 0.4 ? ri(Math.ceil(n / 2), n - 1) : ri(0, Math.floor((n - 1) / 2)); return conqEnd(X, {ok: 0, idx: shuf(idx).slice(0, g)});
}
const CQT = {
  all: ['Au lever du jour, tous les halls ont changé de chaises. Les anciens gérants, eux, ont gardé la leur.', 'Quarante caddies, six scooters, zéro discours. Au petit-déjeuner, tout le monde connaît ton nom.', 'Ils se sont couchés avec un empire. Ils se réveillent avec un sac de sport.'],
  half: ['Pas tout, mais presque. Ils se sont repliés derrière leurs derniers frigos.', 'Le jour s’est levé trop tôt. Ce qui est pris est pris, le reste attendra.'],
  bad: ['Ils vous attendaient. Tout le monde est rentré à pied, et par des chemins différents.', 'Trop loin, trop vite, trop peu. Au matin, c’est chez toi que les chaises ont bougé.'],
  pays: ['À six heures, ton téléphone n’arrête plus. À sept heures, il s’arrête : il n’y a plus personne en face pour appeler.', 'Une nuit, un pays. Le lendemain, les boulangeries ont vendu deux fois plus de croissants. Personne n’a dormi.']
};
function conqEnd(X, r) {
  const T = conqT(X), n = X.l.length, all = !!r.ok || (r.idx || []).length === T.length, on = all ? T.map((_, i) => i) : (r.idx || []).filter(i => T[i]), got = on.flatMap(i => T[i].l), g = got.length, B = all ? 'all' : on.length && on.length * 2 >= T.length ? 'half' : 'bad', gs = [...new Set(X.l.map(x => x[2]))], pays = X.m === 'pays', out = []; let o;
  if (B === 'bad' && chance((X.m === 'final' ? 0.6 : pays ? 2 : 1.2) * dieP(X.k || gs[0]) * (S.net.upg.clini ? 0.5 : 1))) return deathModal('La nuit de trop. ' + (pays ? 'Tout un pays' : X.m === 'ville' ? 'Toute une ville' : 'Tout un gang') + ' d’un coup, c’était beaucoup.');
  annex(got); const left = gs.filter(k => gangQ(k).length), gone = gs.filter(k => !gangQ(k).length);
  if (B === 'all') {
    stat('conq'); for (const k of gone) { foldGang(k); out.push(cap1(GANGS[k].c) + ' : c’est terminé.'); } for (const k of left) startWar(k); if (left.length) out.push('C’est la guerre avec ' + etL(left.map(k => GANGS[k].c)) + '.');
    if (pays) { ach('nuit'); out.splice(0, 99, gone.length + ' gangs de moins. Sur tous les murs du pays, un seul nom : ' + S.net.name + '.'); }
    o = fx({resp: Math.min(420, 36 + 11 * n), heat: Math.min(pays ? 45 : 30, 8 + n * 1.6), dos: pays ? 10 : 4, happy: 8});
  } else {
    if (X.m === 'final') { const w = S.gangs[X.k]; if (B === 'half') { w.war = false; w.w = null; w.pow = clamp(w.pow - 20); w.rel = 6; out.push('La guerre est finie. Il leur reste ' + gangQ(X.k).length + ' quartier' + (gangQ(X.k).length > 1 ? 's' : '') + ', et une rancune.'); } else { w.w = null; w.pow = clamp(w.pow + 8); warO(X.k); out.push('La guerre repart à zéro.'); } }
    else {
      for (const k of gone) foldGang(k); for (const k of left) { startWar(k); const w = warO(k); if (X.m === 'eclair') { if (B === 'half') w.a = 1; else w.b = 1; } }
      if (gone.length) out.push(gone.length > 3 ? gone.length + ' gangs de moins.' : gone.map(k => cap1(GANGS[k].c) + ' : c’est terminé.').join(' '));
      if (left.length) out.push(left.length > 1 ? 'C’est la guerre avec ' + left.length + ' gangs.' : 'C’est la guerre' + (X.m === 'ville' || pays ? ' avec ' + GANGS[left[0]].c + '.' : B === 'half' ? ', avec une manche d’avance.' : ', et ils ont déjà une manche.'));
    }
    if (B === 'bad') {
      const l = S.net.fours.filter(f => !got.some(x => x[0] === f.city && x[1] === f.qi)).sort((a, b) => fourValue(a) - fourValue(b)).slice(0, Math.min(pays ? 4 : X.m === 'eclair' ? 2 : 1, Math.max(0, S.net.fours.length - 2))); for (const f of l) { S.net.fours = S.net.fours.filter(x => x !== f); S.q[qk(f.city, f.qi)] = pick(left) || null; if (S.fv === f.id) S.fv = null; } if (l.length) out.push('Ils prennent ' + etL(l.map(f => loQ(qName(f)))) + '.');
      const h = shuf(S.net.crew.filter(p => p.role !== 'ger' && !p.spy && !(p.off > 0))).slice(0, pays ? 4 : 2); for (const p of h) p.off = 2; if (h.length) out.push(etL(h.map(first)) + (h.length > 1 ? ' sont' : ' est') + ' à l’hôpital pour deux mois.');
      o = fx({resp: pays ? -40 : -14, health: -14, heat: pays ? 24 : 14, dos: 6, stress: 14});
    } else o = fx({resp: Math.min(300, 12 + 9 * g), heat: Math.min(pays ? 38 : 26, 9 + n * 1.4), dos: pays ? 9 : 5, stress: 6});
  }
  logm((B === 'bad' ? '🩹 ' : pays ? '🌙 ' : '🏴 ') + (pays ? 'La grande nuit : ' + on.length + ' gang' + (on.length > 1 ? 's' : '') + ' sur ' + T.length + '.' : (X.m === 'ville' ? 'Rafle ' + aV(X.c) : X.m === 'final' ? 'Assaut final contre ' + GANGS[X.k].c : 'Attaque éclair contre ' + GANGS[X.k].c) + ' : ' + g + ' quartier' + (g > 1 ? 's' : '') + ' sur ' + n + '.'));
  return {e: B === 'bad' ? '🩹' : pays ? '🌙' : '🏴', cat: 'map', big: true, title: B === 'all' ? (pays ? 'Le pays est à toi' : n > 1 ? 'Tout est à toi' : 'C’est à toi') : g ? (pays ? on.length + ' gang' + (on.length > 1 ? 's' : '') + ' sur ' + T.length : g + ' quartier' + (g > 1 ? 's' : '') + ' sur ' + n) : 'Repoussés', text: `<div class="uscene">${skyline(T, on)}</div><p>${esc(pick(pays && B === 'all' ? CQT.pays : CQT[B]))}</p>${qChips(T, on)}<p>${esc(out.join(' '))}</p><p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: B === 'all' ? 'Changer les tags' : B === 'half' ? 'C’est déjà ça' : 'Compter les bleus', f: () => { if (B !== 'bad') toTer(); return null; }}]};
}
const etL = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
const toTer = () => { S.tab = 'work'; WSUB = 'ter'; S.fv = null; };

// ---------- Avec une valise ----------
function buyGang(k, pr) {
  const T = conqT({l: conqL(k)}), l = T.flatMap(t => t.l), on = T.map((_, i) => i), p = chefP(k), cn = p.n.replace(/ «.*$/, ''); pay(pr); S.used.conq = 1; annex(l, {R: 3.6, v: 52, loy: [52, 74]}); foldGang(k); ach('valise'); const o = fx({resp: 34 + 8 * l.length, dos: 5, heat: 3}); logm('🧳 ' + GANGS[k].n + ' : racheté' + (/^Les/.test(GANGS[k].n) ? 's' : /^La/.test(GANGS[k].n) ? 'e' : '') + ' en entier.');
  return {e: '🧳', p, cat: 'map', big: true, title: 'La grosse valise', text: `<div class="uscene">${skyline(T, on)}</div><p>${esc(G(p, pick([cn + ' pose les clés une par une. Il y en a ' + (l.length * 3 + 2) + '. « Le chauffage de la cave, c’est la petite rouge. »', '« J’ai toujours voulu ouvrir une chambre d’hôtes. » Un regard pour la valise, un autre pour la fenêtre.', cn + ' recompte. Puis [il/elle] sourit, pour la première fois depuis 2011.'])))}</p>${qChips(T, on)}<p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: 'Lui souhaiter bonne route', f: () => { toTer(); return null; }}]};
}
// racheter une ville : chaque gang vend selon vos rapports, et on ouvre ce qui est libre
const sells = k => !S.gangs[k].war && S.gangs[k].rel >= 25;
const sellP = (k, c) => Math.round(quartPrice(k, c) * (1.9 - S.gangs[k].rel / 110));
function cityDeal(c) { const a = cityL(c), y = a.filter(x => sells(x[2])), f = emptyQ(c).map(i => [c, i, null]), k = S.grade >= 1 ? 'hall' : 'coin'; return {y, f, k, no: [...new Set(a.filter(x => !sells(x[2])).map(x => x[2]))], p: Math.round(sum(y, x => sellP(x[2], c)) + f.length * setupCost(k, c))}; }
function cityBuy(c) {
  const D = cityDeal(c), n = D.y.length + D.f.length, gs = [...new Set(D.y.map(x => x[2]))], nq = k => D.y.filter(x => x[2] === k).length;
  return {e: '🧳', cat: 'map', title: 'Racheter ' + CITIES[c].n, text: `<p>Un tour de table, une valise par gang. Personne ne court, personne ne crie.</p><div class="plan">${gs.map(k => row(GANGS[k].e + ' ' + esc(GANGS[k].n), (nq(k) > 1 ? nq(k) + ' × ' : '') + fmt(sellP(k, c)))).join('')}${D.f.length ? row('➕ ' + (D.f.length > 1 ? D.f.length + ' quartiers libres' : 'Le quartier libre'), fmt(D.f.length * setupCost(D.k, c))) : ''}${D.no.map(k => row(GANGS[k].e + ' ' + esc(GANGS[k].n), isPast(k) ? 'refusent' : 'refuse', 'bad')).join('')}</div><p class="mut sm">Plus un gang t’apprécie, moins il est cher.${D.no.length ? ' En guerre ou en froid, il ne vend pas.' : ''}</p>`, choices: [
    {l: '🧳 ' + (n > 1 ? 'Prendre les ' + n + ' quartiers' : 'Prendre le quartier'), s: fmt(D.p) + ' · gérants compris', dis: conqJail() || (S.grade < 1 ? 'Il faut être dealer installé' : S.used.conq ? 'Une seule conquête par mois' : !n ? 'Personne ne veut vendre' : poor(D.p)), f: () => cityBuyGo(c)},
    {l: 'Retour', f: () => cityModal(c)}]};
}
function openQs(l, k, p) { for (const [c, i] of l) { S.q[qk(c, i)] = 'me'; const f = mkFour(k, c, i, {p}); S.net.fours.push(f); bdGer(f); } if (l.length && (k === 'four' || k === 'super')) ach(k); if (l.length > 1) ach('cles'); }
function cityBuyGo(c) {
  const D = cityDeal(c), l = D.y.concat(D.f), T = conqT({l}), on = T.map((_, i) => i), gs = [...new Set(D.y.map(x => x[2]))], out = []; pay(D.p); S.used.conq = 1; openQs(D.f, D.k, setupCost(D.k, c)); annex(D.y, {R: 3.5, v: 50, loy: [50, 72]});
  for (const k of gs) { const g = S.gangs[k], m = D.y.filter(x => x[2] === k).length; gmem(k, 'Tu leur as racheté ' + (m > 1 ? m + ' quartiers' : 'un quartier')); g.rel = clamp(g.rel - 3); g.pow = clamp(g.pow - 2 * m); if (!gangQ(k).length) { foldGang(k); out.push(cap1(GANGS[k].c) + ' : ' + (isPast(k) ? 'ils raccrochent' : 'ça raccroche') + '.'); } }
  const full = CITIES[c].q.every((_, i) => S.q[qk(c, i)] === 'me'); if (full && CITIES[c].q.length >= 3) ach('ville'); const o = fx({resp: 14 + 7 * l.length, dos: 5, heat: 4}); logm('🧳 ' + CITIES[c].n + ' : ' + l.length + ' quartier' + (l.length > 1 ? 's' : '') + ' d’un coup.');
  return {e: '🧳', cat: 'map', big: true, title: full ? CITIES[c].n + ' est à toi' : l.length + (l.length > 1 ? ' quartiers' : ' quartier') + ' de plus', text: `<div class="uscene">${skyline(T, on)}</div><p>${esc(pick(['Une table, des nappes en papier, et beaucoup de recomptages. À minuit, tout le monde se serrait la main avec l’autre dans la poche.', 'Le notaire n’en était pas un. Le stylo, lui, était très beau.', 'Ils sont repartis avec des valises, et toi avec un trousseau qui ne tient plus dans la main.']))}</p>${qChips(T, on)}${out.length ? `<p>${esc(out.join(' '))}</p>` : ''}<p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: 'Essayer toutes les clés', f: () => { toTer(); return null; }}]};
}

// ---------- Ouvrir tout ce qui est libre ----------
const freeL = c => (c ? [c] : CKEYS).flatMap(x => emptyQ(x).map(i => [x, i]));
// les plus rentables d'abord ; si l'argent ne suffit pas pour tout, on garde de quoi finir le mois
function bulk(k, l) {
  const K = KINDS[k], n0 = fours().length, have = S.sale + Math.max(0, S.cash), s = l.map(([c, i]) => [c, i, estFour(k, c, i).prof]).sort((a, b) => b[2] - a[2]), z = s.map((x, j) => K.p * (0.75 + 0.25 * CITIES[x[0]].p) * (1 + 0.05 * Math.max(0, n0 + j - 1)) * S.eco.infl * 0.9), all = sum(z, x => x);
  let m = s.length, p = all; if (all > have) for (m = 0, p = 0; m < s.length && p + z[m] <= have * 0.85; m++) p += z[m]; const t = s.slice(0, m); return {l: t, m, p: Math.round(p), z: Math.round(z[0] || 0), e: sum(t, x => x[2])};
}
function openAll(c) {
  const l = freeL(c), n = l.length, nc = new Set(l.map(x => x[0])).size, jail = conqJail(), back = {l: 'Retour', f: () => c ? cityModal(c) : null};
  if (!n) return {e: '🏗️', cat: 'net', title: 'Plus rien à ouvrir', text: '<p>Plus un seul quartier libre. Pour la suite, il faudra demander à quelqu’un. Gentiment, ou pas.</p>', choices: [back]};
  return {e: '🏗️', cat: 'net', title: c ? 'Ouvrir toute la ville' : 'Ouvrir partout', text: `<p><b>${n > 1 ? n + ' quartiers libres' : 'Un quartier libre'}</b> ${c ? deV(c) : nc > 1 ? 'dans ' + nc + ' villes' : aV(l[0][0])}. Même formule partout, 10 % moins cher, gérants compris.</p>${c ? qChips(conqT({l: l.map(x => [x[0], x[1], null])})) : ''}${S.net.miss === 'fourn' ? '<p class="bad sm">Tes fournisseurs ont déjà du mal à suivre. Sans marchandise, un terrain coûte plus qu’il ne rapporte.</p>' : S.heat > 55 ? '<p class="bad sm">Ça chauffe déjà, et tout ouvrir d’un coup, ça se voit.</p>' : ''}`, choices: KIND_ORDER.map(k => { const K = KINDS[k], lock = K.r > S.grade ? 'Il faut être ' + RG[K.r].n.toLowerCase() : false, D = bulk(k, l), m = D.m; return {l: K.e + ' ' + (m || n) + ' × ' + K.n.toLowerCase(), s: m ? fmt(D.p) + ' · ≈ ' + sfmt(D.e) + '/mois' + (m < n ? m > 1 ? ' · les ' + m + ' meilleurs' : ' · le meilleur' : '') : fmt(D.z) + ' le premier', dis: jail || lock || (m ? false : poor(Math.ceil(D.z / 0.85))), f: () => {
    pay(D.p); openQs(D.l, k, Math.round(D.p / m)); logm('🏗️ ' + (m > 1 ? m + ' terrains ouverts d’un coup' : 'Un terrain ouvert') + (c ? ' ' + aV(c) : '') + '.');
    return ok(m > 1 ? pick(['Le même matin, ' + m + ' rideaux de fer se lèvent. On dirait un concert.', 'Le peintre a fait tous les tags dans la nuit. Il ne sent plus son bras.']) : 'Un rideau de fer se lève. Tout seul, il fait un peu timide.', {resp: Math.round((3 + K.r * 4) * m * 0.8), heat: Math.min(24, 2.6 * K.x * m)}); }}; }).concat([back])};
}

// ---------- L'étranger, d'un coup ----------
function intlAll(m) {
  const n = S.net, lock = conqJail() || (S.grade < 3 ? 'Il faut être caïd' : false), have = S.sale + Math.max(0, S.cash), C = COUNTRIES, zN = k => inf(C[k].cost), zU = k => inf(C[k].cost * 0.7 * n.intl[k].lv);
  const cut = (l, f) => { l = l.sort((a, b) => f(a) - f(b)); const a = sum(l, f); if (a <= have) return {l, p: a}; const t = []; let p = 0; for (const k of l) { if (p + f(k) > have * 0.85) break; p += f(k); t.push(k); } return {l: t, p}; };
  const nw = Object.keys(C).filter(k => C[k].m === m && !n.intl[k]), up = Object.keys(n.intl).filter(k => C[k].m === m && n.intl[k].lv < 5), A = cut(nw, zN), U = cut(up, zU), fl = l => l.slice(0, 9).map(k => C[k].e).join(' ');
  return {e: m === 'eu' ? '🇪🇺' : '🌍', cat: 'map', title: m === 'eu' ? 'Toute l’Europe d’un coup' : 'Le reste du monde', text: `<div class="narr"><span class="bige">🧳</span><p>${pick(['Un avion, une valise, et une phrase apprise par cœur dans chaque langue : « On peut s’arranger. »', 'Des interprètes, des cousins, et des cousins d’interprètes. Tout le monde part lundi.'])}</p></div>`, choices: [
    {l: '✈️ S’implanter ' + (A.l.length > 1 ? 'dans ' + A.l.length + ' pays' : A.l.length ? enP(A.l[0]) : 'partout'), s: A.l.length ? fl(A.l) + ' · ' + fmt(A.p) : '', dis: lock || (!nw.length ? 'Tu y es déjà partout' : !A.l.length ? poor(Math.ceil(zN(nw[0]) / 0.85)) : false), f: () => { pay(A.p); for (const k of A.l) { n.intl[k] = {u: 2, lv: 1, inc: 0, av: 0, rel: 42, tot: 0, since: S.t}; logm(C[k].e + ' ' + n.name + ' s’installe ' + enP(k) + '.'); } ach('etr'); return ok(A.l.length > 1 ? A.l.length + ' pays, ' + A.l.length + ' décalages horaires, et toi qui n’as toujours pas ton permis moto.' : 'Deux points de vente, un interprète, et beaucoup de gens qui se demandent qui tu es.', {resp: 40 * A.l.length, dos: Math.min(14, 3 * A.l.length)}); }},
    {l: '🏗️ Investir ' + (U.l.length > 1 ? 'dans ' + U.l.length + ' pays' : U.l.length ? enP(U.l[0]) : 'partout'), s: U.l.length ? 'Un niveau de plus partout · ' + fmt(U.p) : 'Grandir plus vite sur place', dis: lock || (!Object.keys(n.intl).some(k => C[k].m === m) ? 'Tu n’y es pas encore' : !up.length ? 'Déjà au maximum partout' : !U.l.length ? poor(Math.ceil(zU(up[0]) / 0.85)) : false), f: () => { pay(U.p); for (const k of U.l) { const c = n.intl[k]; c.lv++; c.u = Math.min(C[k].pot, c.u + 2); } return ok('Nouvelles équipes, nouvelles adresses, et une facture de téléphone à encadrer.', {resp: 12 * U.l.length}); }}, ...(n && Object.keys(n.intl).some(k => C[k].m === m && n.intl[k].lv >= 5) ? [palAll(m, cut)] : []), F0]};
}
// un palier de plus dans tous les pays où tu es déjà bien installé
function palAll(m, cut) {
  const n = S.net, C = COUNTRIES, l0 = Object.keys(n.intl).filter(k => C[k].m === m && n.intl[k].lv >= 5 && (n.intl[k].d || 0) < 5), l = l0.filter(k => !palWhy(k)), P = cut(l, palP);
  return {l: '👑 Un palier de plus ' + (P.l.length > 1 ? 'dans ' + P.l.length + ' pays' : P.l.length ? enP(P.l[0]) : 'partout'), s: P.l.length ? P.l.map(k => C[k].e).join(' ') + ' · ' + fmt(P.p) : 'Port, capitale, villes, ministères, puis tout le pays', dis: !l0.length ? 'Tous les pays sont déjà à toi' : !l.length ? palWhy(l0[0]) : !P.l.length ? poor(Math.ceil(palP(l.sort((a, b) => palP(a) - palP(b))[0]) / 0.85)) : false, f: () => { pay(P.p); const own0 = paysOwn().length; for (const k of P.l) palUp(k); const a = paysOwn().length - own0; return ok(a ? (a > 1 ? a + ' pays entiers' : 'Un pays entier') + ' de plus à ton nom. Tu as dû racheter une carte du monde.' : pick(['Douze poignées de main, douze pays, un seul gel hydroalcoolique.', 'Partout, on t’a offert un porte-clés. Tu en as assez pour ouvrir une boutique.']), {resp: 24 * P.l.length, dos: Math.min(6, P.l.length)}); }};
}

// ---------- La carte « Tout d'un coup » et ses listes ----------
const cBtn = (a, b, t, why) => `<button class="act" data-a="${a}" ${why ? 'disabled' : ''}><span class="t"><b>${b}</b><small>${t}</small>${why ? `<small class="why">${esc(why)}</small>` : ''}</span><span class="go">›</span></button>`;
function conqHtml() {
  const l = freeL(), nc = new Set(l.map(x => x[0])).size, r = rivals().length, j = conqJail(); if (!l.length && !r) return card('🏴 Tout d’un coup', '<p>Tout est déjà à toi. Le pays entier. Va dormir.</p>');
  return card('🏴 Tout d’un coup', '<div class="acts">' + (l.length > 1 ? cBtn('allq', '🏗️ Ouvrir tous les quartiers libres', l.length + ' quartiers' + (nc > 1 ? ' dans ' + nc + ' villes' : ' ' + aV(l[0][0])) + ', gérants compris', j) : '') + cBtn('cityp', '🏙️ Prendre une ville entière', 'Avec une valise, ou en une nuit', j) + (r ? cBtn('gangp', '🥊 Prendre un gang entier', 'Ses quartiers, ses gérants, son nom', j) : '') + (r > 2 ? cBtn('nuit', '🌙 La grande nuit', 'Les ' + r + ' gangs du pays, la même nuit', nuitWhy()) : '') + (S.grade >= 4 && liveGangs().some(k => !isVas(k) && gangQ(k).length) ? cBtn('banq', '🍽️ Le grand banquet', 'Tous les chefs à table : ils bossent pour toi', conqJail() || (S.grade < 5 ? 'Il faut être parrain' : false)) : '') + '</div>');
}
// le petit cercle d'une ville : une part par quartier, comme sur la carte
function ringS(c) {
  const q = CITIES[c].q.map((_, i) => nemHold(qk(c, i)) ? '!' : S.q[qk(c, i)]).sort((a, b) => (b === 'me') - (a === 'me')), st = Math.PI * 2 / q.length, R = 20, P = a => (23 + Math.cos(a) * R).toFixed(1) + ' ' + (23 + Math.sin(a) * R).toFixed(1), m = q.filter(o => o === 'me').length;
  return `<svg viewBox="0 0 46 46" width="46" height="46" class="map" aria-hidden="true">${q.map((o, i) => { const a = -Math.PI / 2 + st * i; return `<path d="M23 23L${P(a)}A${R} ${R} 0 0 1 ${P(a + st - 0.09)}Z" fill="${o === 'me' ? NET_COLS[S.net.color] : o === '!' ? NC().col : o ? GANGS[o].col : 'var(--empty)'}"/>`; }).join('')}<circle cx="23" cy="23" r="10.500" class="hub"/><text x="23" y="27.500" text-anchor="middle" class="num">${m || ''}</text></svg>`;
}
function cityPick() {
  const l = CKEYS.map(c => ({c, t: CITIES[c].q.length, r: cityL(c).length, f: emptyQ(c).length, a: CITIES[c].q.filter((_, i) => { const o = S.q[qk(c, i)]; return o && o !== 'me' && S.gangs[o].ally; }).length, D: cityDeal(c)})).filter(x => x.r + x.f).sort((a, b) => a.r + a.f - b.r - b.f || a.D.p - b.D.p);
  return {e: '🏙️', cat: 'map', title: 'Quelle ville ?', text: `<p class="mut sm">Les plus proches du but d’abord. Le prix, c’est la valise pour tout ce qui est à vendre.</p><div class="ulist">${l.map(x => { const me1 = x.t - x.r - x.f - x.a; return `<button class="ucard" data-a="cityq" data-c="${x.c}"><span class="ic ring">${ringS(x.c)}</span><span class="t"><b>${esc(CITIES[x.c].n)}</b><small>${me1} sur ${x.t} à toi${x.f ? ' · ' + x.f + ' libre' + (x.f > 1 ? 's' : '') : ''}${x.D.no.length ? ` · <span class="bad">${x.D.no.map(k => GANGS[k].e).join('')} refuse${x.D.no.length > 1 || isPast(x.D.no[0]) ? 'nt' : ''}</span>` : ''}</small></span><span class="v"><b>${x.D.p ? fmt(x.D.p) : '—'}</b><small>la valise</small></span></button>`; }).join('')}</div>`, choices: [F0]};
}
function gangPick() {
  const l = rivals().sort((a, b) => S.gangs[b].war - S.gangs[a].war || gangPrice(a) - gangPrice(b));
  return {e: '🥊', cat: 'map', title: 'Quel gang ?', text: `<p class="mut sm">Ta force : <b>${force()}</b>. Le prix, c’est la valise pour le gang entier, à négocier.</p><div class="ulist">${l.map(k => { const g = S.gangs[k], n = gangQ(k).length; return `<button class="ucard" data-a="gangq" data-id="${k}"><span class="ic" style="background:${GANGS[k].col}">${GANGS[k].e}</span><span class="t"><b>${esc(GANGS[k].n)}</b><small>${n} quartier${n > 1 ? 's' : ''} · force ${gangPow(k)}${g.war ? ' · <span class="bad">en guerre</span>' : g.pact > 0 ? ' · <span class="good">pacte</span>' : ''}</small></span><span class="v"><b>${fmt(gangPrice(k))}</b><small>la valise</small></span></button>`; }).join('')}</div>`, choices: [F0]};
}
