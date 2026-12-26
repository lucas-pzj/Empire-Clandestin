'use strict';
// ===================== LE CARTEL : produire, transporter, vendre au monde entier =====================
// Trois leviers : ce que tu produis, ce que tu transportes, ce que ton empire peut écouler. Le plus petit des trois décide.
// Tout suit la taille de l'empire : plus tes terrains et tes pays tournent, plus tu peux vendre.
const TMONDE = 75;                       // ce que le monde achète en un mois, en tonnes
const mil = x => inf(x * 1e6);           // des millions, au prix du jour
const REC = {mois: 1.8e9, nw: 3e10, part: 80};   // le record à battre

// les domaines : t = tonnes par mois, p = millions pour passer à ce palier
const CDOM = [
  {n: 'Une clairière', t: 0.3, p: 15, d: 'Trois rangées, un épouvantail, beaucoup d’ambition.'},
  {n: 'Trois collines', t: 0.8, p: 25, d: 'Tu as acheté la vue. Le reste est venu avec.'},
  {n: 'Une vallée', t: 1.6, p: 40, d: 'La rivière passe au milieu. Elle ne dit rien.'},
  {n: 'Deux vallées et un âne', t: 3, p: 70, d: 'L’âne s’appelle Directeur. Lui seul connaît le chemin.'},
  {n: 'Une plaine entière', t: 5, p: 100, d: 'Vingt minutes pour la traverser. Une heure avec l’âne.'},
  {n: 'Un flanc de montagne', t: 8, p: 150, d: 'Les nuages passent en dessous. Les factures, au-dessus.'},
  {n: 'Toute la montagne', t: 12, p: 200, d: 'Elle a un nom sur les cartes. Bientôt, ce sera le tien.'},
  {n: 'Deux montagnes', t: 18, p: 300, d: 'Un téléphérique relie les deux. Il ne sert qu’à l’âne.'},
  {n: 'Une province', t: 26, p: 400, d: 'Avec sa mairie, son équipe de foot et son fromage.'},
  {n: 'Deux provinces', t: 36, p: 520, d: 'Elles ne s’entendent pas. Tu fais l’arbitre le dimanche.'},
  {n: 'Un climat à toi', t: 50, p: 720, d: 'La météo t’appelle avant de se prononcer.'},
  {n: 'On te voit de l’espace', t: 74, p: 1000, d: 'Un astronaute a fait coucou. Directeur a répondu.'}
];
const CROUT = {
  camion: {n: 'Camion de déménagement', s: 'camion', e: '🚚', t: 0.3, p: 10, mx: 4, d: 'Officiellement, une dame déménage. Depuis trois ans.'},
  avion:  {n: 'Petit avion du dimanche', s: 'petit avion', e: '🛩️', t: 0.8, p: 30, mx: 4, d: 'Le pilote s’applaudit lui-même à l’atterrissage.'},
  cargo:  {n: 'Cargo de bananes', s: 'cargo', e: '🚢', t: 3, p: 120, mx: 4, d: 'Vingt mille bananes par voyage. Il faut bien les manger, après.'},
  sous:   {n: 'Sous-marin', s: 'sous-marin', e: '🐋', t: 6, p: 260, mx: 3, d: 'Repeint en baleine. Les vraies baleines ont des doutes.'},
  ligne:  {n: 'Compagnie de fret', s: 'avion-cargo', e: '✈️', t: 10, p: 460, mx: 3, d: 'Zéro passager. Les plateaux-repas sont pourtant excellents.'},
  port:   {n: 'Port à ton nom', s: 'port', e: '🏗️', t: 20, p: 1000, mx: 2, d: 'Douze grues, un phare, aucun touriste.'}
};
const RTK = Object.keys(CROUT);
const RYT = [
  {n: 'Discret', e: '🤫', v: 0.65, px: 1.08, tr: 0.5, d: 'Moins de ventes, meilleurs prix. La Brigade bâille.'},
  {n: 'Normal', e: '🙂', v: 1, px: 1, tr: 1, d: 'Ni trop, ni trop peu.'},
  {n: 'Inonder', e: '🌊', v: 1.25, px: 0.9, tr: 1.6, d: 'Tu pousses ton réseau à fond. Les prix baissent, la traque monte.'}
];
// les cinq cartels d'en face : w = tonnes qu'ils savent écouler, et qui passent chez toi quand ils bossent pour toi
const CRIV = {
  perro: {n: 'Les Perroquets', c: 'les Perroquets', e: '🦜', col: '#1f9a62', w: 1.5, b: {id: 'cr1', n: 'Tonton Plumage', g: 'h', e: '👨🏽', age: 58}, d: 'Ils répètent tout ce que tu fais. Avec un mois de retard.'},
  crabe: {n: 'La Compagnie du Crabe', c: 'la Compagnie du Crabe', e: '🦀', col: '#d2483a', w: 2, b: {id: 'cr2', n: 'Capitaine Pince', g: 'f', e: '👩🏻‍🦰', age: 49}, d: 'Ils avancent de côté. Mais ils avancent.'},
  the:   {n: 'La Confrérie du Thé', c: 'la Confrérie du Thé', e: '🫖', col: '#3f9a7a', w: 3, b: {id: 'cr3', n: 'Maître Bergamote', g: 'h', e: '👨🏼', age: 71}, d: 'Rien ne se signe avant la troisième tasse.'},
  banq:  {n: 'Les Banquiers de la Nuit', c: 'les Banquiers de la Nuit', e: '🕴️', col: '#4b5a78', w: 4, b: {id: 'cr4', n: 'Monsieur Virgule', g: 'h', e: '👨🏻', age: 55}, d: 'Ils ne vendent rien. Ils déplacent des virgules.'},
  oura:  {n: 'Les Frères Ouragan', c: 'les Frères Ouragan', e: '🌪️', col: '#6f7585', w: 5, b: {id: 'cr5', n: 'Ouragan l’Aîné', g: 'h', e: '🧔🏽', age: 44}, d: 'Sept frères. Une seule porte a survécu à leur enfance.'}
};
const CRK = Object.keys(CRIV);
const FALK = {id: 'falk2', n: 'Ingrid Falk', g: 'f', e: '👱🏼‍♀️', age: 53, mood: 40, nrj: 80};
// un pays se prend palier par palier : m = ce que ça multiplie
const PAL = [
  {n: 'le port', e: '⚓', x: 'Les douaniers t’appellent par ton prénom. Tu ne connais pas le leur.'},
  {n: 'la capitale', e: '🏙️', x: 'Un immeuble entier, douze étages, une seule plante verte.'},
  {n: 'les grandes villes', e: '🌆', x: 'Partout, quelqu’un connaît quelqu’un qui te connaît.'},
  {n: 'les ministères', e: '🏛️', x: 'Trois ministres, deux directeurs, et un huissier qui, lui, a refusé. Respect à lui.'},
  {n: 'tout le pays', e: '👑', x: 'On ne voit ton nom nulle part. C’est à ça qu’on sait que tout est à toi.'}
];
const PMUL = [1, 2, 3.4, 5.4, 8, 12];

const car = () => S && S.net && S.net.car ? S.net.car : null;
const rivOn = k => { const c = car(); return !!(c && c.riv[k] && c.riv[k].on); };
const isVas = k => { const g = S.gangs[k]; return !!(g && g.vas && g.ally && !g.dead); };
const paysOwn = () => S.net ? Object.keys(S.net.intl).filter(k => (S.net.intl[k].d || 0) >= 5) : [];
const ton = t => t >= 10 ? NFK.format(Math.round(t)) + ' t' : t >= 0.95 ? NFK.format(t) + ' t' : t > 0 ? nb(t * 1000) + ' kg' : '0 t';
const pct = x => x >= 0.0995 ? Math.round(x * 100) + ' %' : NF1.format(x * 100) + ' %';

// ---------- Les trois leviers ----------
const carProd = () => domT(CDOM[car().dom - 1]) * (car().sec > 0 ? 0.6 : 1);
const offN = k => car().off.filter(x => x.k === k).length;
const carTrans = () => sum(RTK, k => rtT(k) * Math.max(0, (car().rt[k] || 0) - offN(k)));
function carVente(ca) {
  const n = S.net, l = [], add = (e, x, v) => { if (v > 0.0005) l.push([e, x, v * cs().ve]); };   // en tonnes de ta came à toi
  add('📍', 'Tes terrains', Math.max(0, ca == null ? (n.last ? n.last.ca : 0) : ca) / inf(3.6e6) / csCa());
  add('🌍', 'Tes pays', sum(Object.values(n.intl), c => Math.max(0, c.av == null ? c.inc || 0 : c.av)) / inf(6.2e6));
  add('👊', 'Les gangs à ta botte', 0.12 * sum(GKEYS.filter(isVas), k => gangQ(k).length));
  add('👑', 'Les cartels à ta botte', sum(CRK.filter(rivOn), k => CRIV[k].w));
  return l;
}
// t = le mois visé : l'écran montre le mois prochain, le moteur joue le mois en cours
function carPlan(ca, t) {
  const c = car(), r = RYT[c.ry], V = carVente(ca), ve = sum(V, x => x[2]), T0 = t == null ? S.t + 1 : t, sl = c.slow >= T0 ? 0.5 : 1, jl = S.law.prison > 0 ? interim() ? 0.85 : 0.6 : 1;
  const dem = ve * r.v * sl * jl, pr = carProd(), tr = carTrans(), q = Math.max(0, Math.min(pr, tr, dem)), part = q / (TMONDE * cs().ve);
  const px = inf(22e6) * (1.15 - 0.45 * Math.min(1, part)) * r.px * (c.sh ? c.sh.m : 1) * csPx(), gross = q * px;
  return {V, ve, dem, pr, tr, q, part, px, gross, cost: gross * 0.24, sl, bl: dem <= pr && dem <= tr ? 've' : tr <= pr ? 'tr' : 'pr'};
}
const domP = () => { const D = CDOM[car().dom]; return D ? Math.round(mil(D.p) * df().prix) : 0; };
const rtP = k => Math.round(mil(CROUT[k].p) * df().prix * (1 + 0.1 * (car().rt[k] || 0)));
const carValue = () => { const c = car(); return c ? Math.max(0.5 * c.inv, 6 * Math.max(0, c.av || 0)) : 0; };
// une part de ce que le cartel brasse : sert à doser les prix et les événements
const cmy = x => { const c = car(); return Math.max(inf(600000), Math.round((c && c.last ? c.last.gross : 0) * x)); };

// ---------- Fonder ----------
const FONDP = 25;
const fondL = () => [['Être baron', S.grade >= 4], ['Être présent dans trois pays', S.net && Object.keys(S.net.intl).length >= 3], [fmt(mil(FONDP)) + ', liquide ou propre', canPay(mil(FONDP))]];
const fondWhy = () => S.law.prison > 0 ? 'Impossible depuis ta cellule' : !S.net ? 'Il te faut ton propre réseau' : S.grade < 4 ? 'Il faut être baron' : Object.keys(S.net.intl).length < 3 ? 'Il faut être présent dans trois pays' : poor(mil(FONDP));
function fondModal() {
  return {e: '👑', cat: 'net', title: 'Fonder ton cartel', text: `<div class="narr">${face(me(), 74)}<p>Fini de vendre au coin de la rue. Tu vas fournir ceux qui fournissent ceux qui fournissent les autres.</p></div><label class="fld">Son nom<input data-k="name" maxlength="26" value="${esc('Le Cartel ' + S.sur)}" autocomplete="off"></label><p class="mut sm">Pour ce prix : une clairière quelque part au soleil, un camion, et un âne. L’âne n’était pas prévu.</p>`, choices: [
    {l: 'Couper le ruban', s: fmt(mil(FONDP)), dis: fondWhy(), f: v => {
      const nm = String((v && v.name) || '').trim().slice(0, 26) || 'Le Cartel ' + S.sur; pay(mil(FONDP));
      S.net.car = {n: nm, t0: S.t, dom: 1, rt: {camion: 1}, off: [], ry: 1, tr: 4, st: 0, sh: null, sec: 0, slow: -1, riv: {}, last: null, tot: 0, best: 0, av: 0, inv: mil(FONDP), h: []};
      ach('cartel'); logm('👑 ' + nm + ' est né.'); WSUB = 'cart'; S.fv = null; const b = brasHere(), o = fx({resp: 180, happy: 8});
      return {e: '👑', cat: 'net', big: true, title: nm, text: `<div class="uscene">${domS()}</div><p>Une clairière, un épouvantail, un camion qui tousse. L’âne regarde l’horizon. Toi aussi.</p><p class="mut sm">Ce que tu vends dépend de ton empire : terrains, pays, gangs qui bossent pour toi. ${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: b ? [{l: '🤝 ' + first(b) + ' l’agrandit pour moi', s: 'Avec son budget habituel. Ça se coupe dans l’onglet Équipe', f: () => { S.net.bd.on.car = 1; S.tab = 'work'; return null; }}, {l: 'Je m’en occupe moi-même', f: () => { S.net.bd.on.car = 0; S.tab = 'work'; return null; }}] : [{l: 'Au travail', f: () => { S.tab = 'work'; return null; }}]}; }},
    {l: 'Pas encore'}]};
}

// ---------- Agrandir ----------
const carWhy = z => S.law.prison > 0 ? 'Impossible depuis ta cellule' : poor(z);
function domUp(z) { const c = car(), D = CDOM[c.dom]; if (!D) return null; c.dom++; c.inv += z; logm('🌱 ' + c.n + ' : ' + D.n.charAt(0).toLowerCase() + D.n.slice(1) + '.'); return D; }
function rtUp(k, z) { const c = car(); c.rt[k] = (c.rt[k] || 0) + 1; c.inv += z; logm(CROUT[k].e + ' Nouvelle route : ' + CROUT[k].n.toLowerCase() + '.'); }
function rtModal() {
  const c = car();
  return {e: '🧭', cat: 'net', title: 'Une route de plus', re: rtModal, text: `<p>Aujourd’hui, tu peux transporter <b>${ton(carTrans())}</b> par mois.</p>`, choices: RTK.map(k => { const R = CROUT[k], z = rtP(k), m = c.rt[k] || 0; return {l: R.e + ' ' + R.n + (m ? ' ×' + m : ''), s: '+' + ton(rtT(k)) + ' par mois · ' + fmt(z) + '. ' + R.d, dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : m >= R.mx ? 'Tu en as déjà ' + m + ', c’est le maximum' : poor(z), f: () => { pay(z); rtUp(k, z); return ok(pick(['Premier voyage cette nuit. Personne n’a dormi, sauf le chauffeur.', 'Ça roule, ça vole ou ça flotte. Dans tous les cas, ça arrive.', 'Baptême à la limonade. Le champagne était dans la cargaison.']), {resp: 10 + Math.round(R.t * 4)}); }}; }).concat([F0])};
}

// ---------- Les autres cartels ----------
const rivO = k => { const c = car(); if (!c.riv[k]) c.riv[k] = {rel: 46, on: 0, no: 0}; return c.riv[k]; };
const rivP = k => Math.round(mil(CRIV[k].w * 90) * (1.5 - rivO(k).rel / 125));
// ils ne parlent qu'à ceux qui pèsent par eux-mêmes : ton empire à toi, sans les autres cartels
const ownV = () => sum(carVente().filter(x => x[0] !== '👑'), x => x[2]), rivN = k => CRIV[k].w * 2 * cs().ve;
const rivF = k => clamp(0.2 + 0.3 * Math.min(2, ownV() / rivN(k)) + force() / 420, 0.12, 0.88);
const rivWhy = k => S.law.prison > 0 ? 'Impossible depuis ta cellule' : ownV() < rivN(k) ? 'Ils ne te reçoivent pas : ton empire doit pouvoir écouler ' + ton(rivN(k)) + ' par mois à lui seul' : false;
const rivTrib = k => inf(CRIV[k].w * 1.6e6);
function rivWin(k, rel) { const o = rivO(k); o.on = 1; o.rel = rel; o.t = S.t; ach('couronne'); if (CRK.every(rivOn)) ach('seul'); logm('👑 ' + CRIV[k].n + (/^La /.test(CRIV[k].n) ? ' bosse' : ' bossent') + ' maintenant pour toi.'); }
function rivModal(k) {
  const V = CRIV[k], o = rivO(k), w = rivWhy(k), gift = mil(V.w * 1.2), il = V.b.g === 'f' ? 'Elle' : 'Il', b = Object.assign({mood: o.rel, nrj: 70}, V.b);
  return {e: V.e, cat: 'map', title: V.n, re: () => rivModal(k), text: `<div class="narr">${face(b, 74, {mood: o.rel})}<p><b>${esc(V.b.n)}</b><br>${esc(V.d)}</p></div>${gaugeRow('🤝 Relation', o.rel)}<div class="plan">${row('Ce qu’ils savent vendre', ton(V.w * cs().ve) + ' par mois')}${o.on ? row('Leur part pour toi', fmt(rivTrib(k)) + '/mois', 'good') : ''}</div><p class="mut sm">${o.on ? 'Ils bossent pour toi : leur réseau vend ta marchandise. En dessous de 30 de relation, ils peuvent reprendre leur liberté.' : 'S’ils bossent pour toi, leur réseau vend ta marchandise.'}</p>`, choices: o.on ? [
    {l: '🎁 Soigner ' + V.b.n, s: fmt(gift) + ' · relation +', dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used['rg' + k] ? 'Déjà fait ce mois-ci' : poor(gift), f: () => { S.used['rg' + k] = 1; pay(gift); o.rel = clamp(o.rel + 16); return pick(['Un cheval. ' + il + ' a écrit un poème. Sur le cheval.', 'Une montre en or, à l’heure de chez toi. Message reçu.', 'Un orchestre entier, pour son anniversaire. Livré.']); }}, F0] : [
    {l: '💼 Racheter le cartel', s: fmt(rivP(k)) + ' · ils gardent leur nom', dis: w || poor(rivP(k)), f: () => { const z = rivP(k); pay(z); car().inv += z; rivWin(k, 66); return ok(G(b, pick(['« Vendu. Mais je garde le bureau. Et la chaise. Et le bateau. »', '« J’attendais votre appel depuis deux ans. » [Il/Elle] signe avec trois stylos différents.'])), {resp: 60 + V.w * 30}); }},
    {l: '👊 Leur faire plier le genou', s: Math.round(rivF(k) * 100) + ' % de chances. Raté : une route perdue, et la traque monte', dis: w || (S.used.crf ? 'Un seul coup de force par mois' : false), f: () => {
      S.used.crf = 1; const c = car(); if (chance(rivF(k))) { rivWin(k, 38); return ok(G(b, pick(['Trois nuits, trois ports, zéro coup de fil. Au matin, [il/elle] a posé ses clés sur ta table.', '« D’accord. D’accord ! » [Il/Elle] a dit d’accord deux fois. La deuxième, c’était au téléphone, à toute son équipe.'])), {resp: 90 + V.w * 40, stress: 6}); }
      o.rel = clamp(o.rel - 24); c.tr = clamp(c.tr + 7); const x = rtLose(1); return ok(pick(['Ils savaient. Ils avaient même préparé des petits gâteaux.', 'Mauvais port, mauvaise nuit, mauvais bateau.']) + (x ? ' Tu perds ' + x + '.' : ''), {resp: -30, stress: 12}); }},
    {l: '🎁 Un cadeau, pour commencer', s: fmt(gift) + ' · relation +, et un meilleur prix', dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used['rg' + k] ? 'Déjà fait ce mois-ci' : poor(gift), f: () => { S.used['rg' + k] = 1; pay(gift); o.rel = clamp(o.rel + 14); return rivModal(k); }}, F0]};
}
// perd n routes, les plus petites d'abord ; renvoie de quoi l'écrire
function rtLose(n, big) {
  const c = car(), out = []; for (let i = 0; i < n; i++) { const l = RTK.filter(k => c.rt[k] > 0); if (!l.length || (sum(l, k => c.rt[k]) < 2 && !big)) break; const k = big ? l[l.length - 1] : l[0]; c.rt[k]--; if (offN(k) > c.rt[k]) c.off.splice(c.off.findIndex(x => x.k === k), 1); out.push(CROUT[k].s); }
  return out.length ? out.length > 1 ? 'deux routes (' + out.join(', ') + ')' : 'un ' + out[0] : '';
}

// ---------- Le mois du cartel (appelé par netMonth) ----------
const CSH = [
  [1.25, 4, 'Mauvaise récolte chez les autres : les prix mondiaux s’envolent.'], [0.8, 4, 'Tout le monde vend en même temps : les prix mondiaux s’écroulent.'],
  [1.16, 3, 'Un été de fêtes sur trois continents : la demande explose.'], [0.86, 3, 'Une campagne mondiale fait réfléchir beaucoup de monde. Les ventes ralentissent.']
];
function carMonth(R) {
  const c = car(); R.car = R.carC = 0; if (!c) return;
  if (c.sh && --c.sh.t <= 0) c.sh = null; if (c.sec > 0) c.sec--;
  const P = carPlan(R.ca, S.t), o = c.last;
  R.car = Math.round(P.gross); R.carC = Math.round(P.cost); S.sale += R.car - R.carC;
  c.last = {q: P.q, part: P.part, gross: P.gross, cost: P.cost, px: P.px, bl: P.bl, pr: P.pr, tr: P.tr, dem: P.dem}; c.tot += P.gross; c.best = Math.max(c.best, P.gross); const nt = P.gross - P.cost; c.av = c.av ? c.av + (nt - c.av) * 0.2 : nt * 0.4;
  c.h.push(Math.round(P.gross)); if (c.h.length > 36) c.h.shift();
  c.off = c.off.filter(x => { if (--x.t > 0) return true; note('🔓 Route rouverte : ' + CROUT[x.k].n.toLowerCase() + '.'); return false; });
  if (P.q >= 1) ach('tonne'); if (P.part >= 0.5) ach('moitie'); if (P.part * 100 >= REC.part) ach('monde80');
  for (const [v, x] of [[0.01, '1 %'], [0.05, '5 %'], [0.1, '10 %'], [0.25, 'Un quart'], [0.5, 'La moitié']]) if (P.part >= v && !(c.mk >= v)) { c.mk = v; if (o) { note('🌍 ' + x + ' du marché mondial passe par toi.'); logm('🌍 ' + c.n + ' : ' + x.toLowerCase() + ' du marché mondial.'); } }
  for (const k of CRK) { const r = c.riv[k]; if (!r) continue; r.rel = clamp(r.rel + (r.on ? -0.35 : (46 - r.rel) * 0.02) + rnd(-1, 1) + pow('nego') * 0.08); if (r.on && r.rel < 30 && chance(0.07)) { r.on = 0; r.rel = 14; note(CRIV[k].e + ' ' + CRIV[k].n + ' : ils ne bossent plus pour toi.'); logm(CRIV[k].e + ' ' + CRIV[k].n + ' : la fin de l’accord.'); } }
  if (!c.sh && chance(0.05)) { const s = pick(CSH); c.sh = {m: s[0], t: s[1]}; S.news = {d: dateStr(), t: s[2], hot: true}; logm('📰 ' + s[2]); }
}

// ---------- Des pays entiers ----------
// ce qu'un pays rapporte quand il est plein, au prix du jour
const ctyFull = k => COUNTRIES[k].pot * 12500 * COUNTRIES[k].rate * S.eco.infl;
const palP = k => Math.round(df().prix * 10 * ctyFull(k) * (PMUL[(S.net.intl[k].d || 0) + 1] - PMUL[S.net.intl[k].d || 0]));
const palWhy = k => { const c = S.net.intl[k], C = COUNTRIES[k]; return S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.grade < 4 ? 'Il faut être baron' : (c.d || 0) >= 5 ? 'Le pays est déjà à toi' : c.lv < 5 ? 'Investis d’abord sur place jusqu’au maximum' : c.u < C.pot * 0.5 ? 'Il te faut la moitié des points de vente' : c.rel < 25 ? C.op + ' : relation trop basse' : false; };
function palUp(k) { const c = S.net.intl[k], C = COUNTRIES[k]; c.d = (c.d || 0) + 1; c.rel = clamp(c.rel + 4); if (c.d >= 5) { c.rel = Math.max(c.rel, 82); ach('paysE'); if (paysOwn().length >= 5) ach('pays5'); logm(C.e + ' ' + C.n + ' : tout le pays est à toi.'); } else logm(C.e + ' ' + C.n + ' : ' + PAL[c.d - 1].n + '.'); return PAL[c.d - 1]; }
function palGo(k) {
  const C = COUNTRIES[k], z = palP(k); pay(z); const P = palUp(k), c = S.net.intl[k], full = c.d >= 5, o = fx({resp: 14 + c.d * 10, dos: full ? 3 : 1});
  if (!full) return ok(C.e + ' ' + cap1(P.n) + ' : c’est fait. ' + P.x) + o;
  return {e: C.e, cat: 'map', big: true, title: 'Le pays est à toi', text: `<div class="uscene">${paysS(k)}</div><p>${P.x}</p><p>${esc(C.op)} ${opPl(C.op) ? 'bossent' : 'bosse'} maintenant pour toi. Le pays rapporte douze fois plus qu’au début.</p><p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: 'Regarder la carte', f: () => { S.tab = 'map'; MAPK = C.m; return null; }}]};
}

// ---------- Les gangs bossent pour toi ----------
const vasPay = k => gangQ(k).length * inf(240000);
const vasP = k => { const g = S.gangs[k], w = g.war && g.w ? g.w.a - g.w.b : 0; return clamp(0.42 * (force() + 10) / (gangPow(k) + 10) + (g.rel - 40) / 170 + w * 0.12 - (g.war ? 0.1 : 0), 0.05, 0.95); };
const vasWhy = k => conqJail() || (S.grade < 5 ? 'Il faut être parrain' : isVas(k) ? 'Ils bossent déjà pour toi' : !gangQ(k).length ? 'Ils n’ont plus de quartier' : S.used['vas' + k] ? 'Déjà demandé ce mois-ci' : false);
function vasSet(k) { const g = S.gangs[k]; g.vas = 1; g.ally = true; g.war = false; g.w = null; g.pact = 0; g.tax = null; g.rel = clamp(Math.max(g.rel, 54)); gmem(k, 'Tu es devenu le patron. Le leur aussi'); ach('vassal'); logm('👊 ' + GANGS[k].n + (isPast(k) ? ' bossent' : ' bosse') + ' pour toi.'); }
function vasNo(k) { const g = S.gangs[k]; g.rel = clamp(g.rel - 14); gmem(k, 'Tu as voulu être leur patron'); if (!g.war && !g.ally && chance(0.3)) startWar(k); }
function vasGo(k) {
  const p = chefP(k); S.used['vas' + k] = 1; if (chance(vasP(k))) { vasSet(k); return ok(G(p, pick(['Long silence. Puis [il/elle] pousse sa chaise vers toi. Un tout petit peu. C’est oui.', '« Patron. » [Il/Elle] a mis quatre secondes à le dire. [Il/Elle] l’a dit.', '« On garde nos halls, notre nom et nos chaises ? » Oui. « Alors c’est d’accord. »'])), {resp: 45, happy: 4}); }
  vasNo(k); return ok(G(p, pick(['[Il/Elle] rit. Longtemps. Toute la table rit. Puis plus personne.', '« Bosser pour toi ? J’ai des plantes plus vieilles que ton réseau. »'])) + (S.gangs[k].war ? ' C’est la guerre.' : ''), {resp: -10, stress: 4});
}
// le grand banquet : tous les chefs à la même table
function banquet() {
  const l = liveGangs().filter(k => !isVas(k) && gangQ(k).length), z = inf(260000 * l.length), why = conqJail() || (S.grade < 5 ? 'Il faut être parrain' : !l.length ? 'Ils bossent déjà tous pour toi' : S.t - (S.flags.banq == null ? -99 : S.flags.banq) < 6 ? 'Prochain banquet dans ' + (6 - S.t + S.flags.banq) + ' mois' : poor(z));
  return {e: '🍽️', cat: 'map', title: 'Le grand banquet', text: `<p>${l.length > 1 ? 'Tous les chefs du pays' : 'Le dernier chef du pays'}, une seule table, et c’est toi qui places les gens. Au dessert, tu annonces la nouvelle : ils bossent pour toi.</p><div class="ulist">${l.sort((a, b) => vasP(b) - vasP(a)).map(k => `<div class="ucard still"><span class="ic" style="background:${GANGS[k].col}">${GANGS[k].e}</span><span class="t"><b>${esc(GANGS[k].n)}</b><small>${gangQ(k).length} quartier${gangQ(k).length > 1 ? 's' : ''} · ${fmt(vasPay(k))}/mois pour toi</small></span><span class="v"><b class="${vasP(k) > 0.6 ? 'good' : vasP(k) < 0.35 ? 'bad' : ''}">${Math.round(vasP(k) * 100)} %</b><small>dit oui</small></span></div>`).join('')}</div>`, choices: [
    {l: '🍽️ Envoyer les invitations', s: fmt(z) + ' · tous les six mois', dis: why, f: () => {
      pay(z); S.flags.banq = S.t; const y = [], n = []; for (const k of l) { S.used['vas' + k] = 1; if (chance(vasP(k))) { vasSet(k); y.push(k); } else { vasNo(k); n.push(k); } } const o = fx({resp: 40 * y.length - 6 * n.length, stress: n.length ? 5 : -4});
      return {e: '🍽️', cat: 'map', big: true, title: y.length ? y.length + (y.length > 1 ? ' gangs bossent' : ' gang bosse') + ' pour toi' : 'Personne n’a touché au dessert', text: `<p>${y.length ? pick(['Le toast a duré onze minutes. À la fin, on t’appelait « patron » jusqu’en cuisine.', 'Quelqu’un a renversé son verre. Tout le monde a renversé son verre. Par respect.']) : 'Ils sont partis un par un, avec leur chaise. C’étaient les tiennes.'}</p>${y.length ? `<p><b class="good">D’accord :</b> ${esc(etL(y.map(k => GANGS[k].c)))}.</p>` : ''}${n.length ? `<p><b class="bad">Jamais de la vie :</b> ${esc(etL(n.map(k => GANGS[k].c)))}.</p>` : ''}<p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: y.length ? 'Reprendre du dessert' : 'Ranger les chaises'}]}; }},
    {l: 'Une autre fois'}]};
}

// ---------- La Brigade mondiale ----------
const trF = () => RYT[car().ry].tr;
function trParts() {
  const c = car(), up = [], dn = [], add = (l, e, x, v) => { if (v > 0.04) l.push([e, x, v]); }, part = c.last ? c.last.part : 0, d4 = Object.values(S.net.intl).filter(x => (x.d || 0) >= 4).length;
  add(up, '📦', 'Ce que tu vends', 7 * Math.pow(part, 0.6) * trF() * cs().tq * df().tr); add(up, '👑', 'Tes pays entiers', 0.15 * paysOwn().length); add(up, '🎡', 'Tes folies', 0.1 * folFl()); if (S.rk && S.rk <= 3) add(up, '📰', 'Tu es dans le classement', 0.8);
  add(dn, '🌬️', 'Le temps qui passe', 2.2); add(dn, '🏛️', 'Des ministres aimables', Math.min(1.4, 0.14 * d4)); if (S.net.gea.media) add(dn, '📺', 'Ton groupe de médias', 0.8); if (S.pol.r) add(dn, '🎗️', 'Ton écharpe', 0.35 * S.pol.r);
  return {up, dn, d: sum(up, x => x[2]) - sum(dn, x => x[2])};
}
const trNext = v => clamp(v + trParts().d);
const TST = ['Elle ne sait pas encore épeler ton nom', 'Elle a ouvert un classeur', 'Elle a pris un billet d’avion', 'Elle dort avec ton dossier', 'Elle est dans l’avion'];
const trS = v => v < 25 ? 0 : v < 45 ? 1 : v < 65 ? 2 : v < 85 ? 3 : 4;
const dinDrop = () => 11 + car().tr * 0.2, disDrop = () => 14 + car().tr * 0.25, donDrop = () => 26 + car().tr * 0.15;
const trOk = () => !car() ? 'Il te faut un cartel' : car().tr < 1 ? 'Personne ne te cherche' : true;
act('tdiner', {l: 'Dîner avec des ministres', d: () => 'Traque −' + Math.round(Math.min(car().tr, dinDrop())) + '. Quatre fourchettes, aucune pour la salade', cost: () => cmy(0.03), ok: trOk, f: () => { car().tr = clamp(car().tr - dinDrop()); return ok(pick(['Au fromage, un dossier a changé d’étage. Au café, il a changé de pays.', 'Ils ont parlé golf pendant trois heures. À la fin, la réunion de Falk était annulée.', 'Un ministre a demandé un selfie. Tu as fait une photo de lui, plutôt.']), {stress: 1}); }});
act('tdisp', {l: 'Disparaître un mois', d: () => 'Traque −' + Math.round(Math.min(car().tr, disDrop())) + '. Le cartel tourne à moitié', ok: () => trOk() !== true ? trOk() : waitM('disp', 3), f: () => { const c = car(); S.flags.disp = S.t; c.slow = S.t + 1; c.tr = clamp(c.tr - disDrop()); return ok(pick(['Un mois sans téléphone. Directeur, l’âne, n’a rien remarqué.', 'Tu as lu quatre livres. Tu en as fini zéro.', 'Personne ne sait où tu étais. Ta mère, si.']), {stress: -14, happy: 3}); }});
act('tdon', {l: 'Lui offrir une route', d: () => 'Falk pose devant la saisie : traque −' + Math.round(Math.min(car().tr, donDrop())), menu: true, max: 99, ok: () => trOk() !== true ? trOk() : sum(Object.values(car().rt), x => x) < 2 ? 'C’est ta seule route' : waitM('tdon', 3), f: () => { const c = car(); return {e: '📸', p: FALK, cat: 'loi', title: 'Laquelle tu lui laisses ?', text: `<div class="narr">${face(FALK, 66)}<p>Une belle saisie, une belle photo, une belle promotion. Et personne ne regarde derrière elle.</p></div>`, choices: RTK.filter(k => c.rt[k]).map(k => ({l: CROUT[k].e + ' ' + CROUT[k].n, s: 'Tu perds ' + ton(rtT(k)) + ' par mois', f: () => { S.flags.tdon = S.t; c.rt[k]--; if (offN(k) > c.rt[k]) c.off.splice(c.off.findIndex(x => x.k === k), 1); c.tr = clamp(c.tr - donDrop()); return ok(k === 'cargo' ? 'Vingt mille bananes saisies. La brigade a mangé des smoothies pendant six semaines.' : 'La photo a fait le tour du monde. On te voit au fond, à gauche. Personne n’a remarqué.', {stress: -3}); }})).concat([{l: 'Aucune'}])}; }});
function traqueMonth() {
  const c = car(); if (!c) return; if (S.law.prison > 0) { c.tr = clamp(c.tr - 4); return; }
  const a = c.st || 0; c.tr = trNext(c.tr); c.st = trS(c.tr); if (c.st > a && c.st >= 1) note('🌐 Falk : ' + TST[c.st].charAt(0).toLowerCase() + TST[c.st].slice(1) + '.');
  if (Q.some(m => m.big)) return;
  if (c.tr >= 90 && chance(0.35)) { pushModal(mandatModal()); return; }
  if (c.tr >= 72 && chance(0.1 * df().tr * df().tr)) {
    const g = Object.keys(S.net.gea).filter(k => !S.net.gea[k].off); if (g.length && chance(0.6)) { const k = pick(g); S.net.gea[k].off = 6; note('🧊 ' + GEA[k].n + ' : comptes gelés six mois.'); logm('🧊 Falk gèle : ' + GEA[k].n + '.'); return; }
    const f = Math.round(Math.min(Math.max(0, S.cash) * 0.05, mil(250))); if (f > 1000) { S.cash -= f; note('🌐 Falk saisit un compte : −' + fmt(f)); logm('🌐 La Brigade mondiale saisit ' + fmt(f) + '.'); return; }
  }
  if (c.tr >= 45 && chance((c.tr - 38) / 380)) {
    const l = RTK.flatMap(k => Array(Math.max(0, (c.rt[k] || 0) - offN(k))).fill(k)); if (!l.length) return; const k = pick(l), t = ri(2, 4); c.off.push({k, t}); note('🌐 Saisie : ' + CROUT[k].n.toLowerCase() + ', bloqué' + (k === 'ligne' ? 'e ' : ' ') + t + ' mois.' + (k === 'cargo' ? ' Elle garde aussi les bananes.' : '')); logm('🌐 Falk bloque une route : ' + CROUT[k].n.toLowerCase() + '.');
  }
}
function mandatModal() {
  const c = car(), z = Math.round(Math.max(mil(20), 0.12 * (Math.max(0, S.cash) + S.off))), two = sum(Object.values(c.rt), x => x) >= 3;
  return {e: '🌐', p: FALK, cat: 'loi', big: true, title: 'Mandat mondial', text: `<div class="narr">${face(FALK, 76)}<p>« Bonjour. Cent quarante pays, un seul dossier. J’ai pris le train. J’ai eu le temps de tout lire. » Ingrid Falk pose un tampon sur la table. Il est neuf.</p></div>`, choices: [
    {l: '✒️ Négocier avec elle', s: fmt(z) + ' de propre, et tu respires', dis: S.cash < z ? 'Il te manque ' + fmt(z - Math.max(0, S.cash)) + ' de propre' : false, f: () => { S.cash -= z; c.tr = 32; c.st = 1; return ok('Une amende, un reçu, une poignée de main glaciale. « À bientôt », dit-elle. Elle le pense.', {stress: 8}); }},
    {l: '🚢 Lui livrer tes deux plus grosses routes', s: 'Traque divisée par deux', dis: two ? false : 'Tu n’as pas assez de routes', f: () => { const x = rtLose(2, 1); c.tr = 44; c.st = 1; return ok('Tu perds ' + x + '. Elle gagne une médaille. Tout le monde est décoré, sauf toi.', {stress: 6, resp: -20}); }},
    {l: '🏝️ Te réfugier sur ton île', s: 'Quatre mois au soleil. Le cartel tourne à moitié', dis: S.fol.ile ? false : 'Il te faudrait une île', f: () => { c.slow = S.t + 4; c.tr = 38; c.st = 1; return ok('Quatre mois, un hamac, zéro réseau. Falk a envoyé une carte postale. Elle est bien arrivée. C’est ça qui est inquiétant.', {stress: -16, happy: 5}); }},
    {l: '🚪 Te rendre', s: 'De la prison, mais elle referme le dossier', f: () => { c.tr = 6; c.st = 0; logm('🌐 Tu te rends à Ingrid Falk.'); return goPrison(16, 'trafic international') + ' Falk t’ouvre la portière. Elle est très polie.'; }}]};
}
const FALKL = ['« Je ne suis pas pressée. J’ai commencé avec un voleur de vélos. J’ai mis onze ans. »', '« J’ai une carte du monde dans mon bureau. J’ai mis une punaise. Juste une. »', '« J’ai encore raté l’anniversaire de mon fils. Je note ça aussi dans votre dossier. »', '« Vos bananes sont excellentes. Vraiment. »', '« On se verra. Je préférerais que ce soit un mardi. »'];

// ---------- Ce qu'on en voit : l'onglet Cartel ----------
const levH = (e, t, s, v, mx, bl) => `<div class="lev ${bl ? 'bl' : ''}"><i>${e}</i><span><b>${t}</b><small>${s}</small></span><em>${ton(v)}</em><u><b style="width:${clamp(v / mx * 100, 2, 100)}%"></b></u></div>`;
const cAct = (a, b, t, z, why, x) => `<button class="act" data-a="${a}" ${x || ''} ${why ? 'disabled' : ''}><span class="t"><b>${b}</b><small>${t}</small>${why ? `<small class="why">${esc(why)}</small>` : ''}</span>${z ? `<span class="ch"><span>${z}</span></span>` : '<span class="go">›</span>'}</button>`;
function cartelHtml() {
  const c = car(), n = S.net;
  if (!c) return card('👑 Ton cartel', `<div class="uscene">${domS()}</div><p>Pour brasser des milliards, il ne suffit plus de vendre : il faut fournir le monde entier. Tu produis, tu transportes, et tout ton empire écoule.</p><div class="steps">${fondL().map(([t, v], i) => `<div class="${v ? 'ok' : ''}"><i>${v ? '✓' : i + 1}</i>${esc(t)}</div>`).join('')}</div><div class="acts">${cAct('fond', '👑 Fonder ton cartel', 'Un nom, une clairière, un camion', fmt(mil(FONDP)), fondWhy())}</div>`) + recCard();
  const P = carPlan(), L = c.last, D = CDOM[c.dom - 1], N = CDOM[c.dom], mx = Math.max(P.pr, P.tr, P.dem, 0.1), jl = S.law.prison > 0, bp = brasOn('car') ? bras() : null, why = {pr: ['Ta production', 'Agrandis les domaines'], tr: ['Ton transport', 'Ajoute des routes'], ve: ['Ton réseau de vente', 'Prends des terrains, des pays, des gangs, des cartels']}[P.bl];
  let h = `<div class="scene">${carScene()}</div><p class="cap">${esc(c.n)}, ${c.ry === 2 ? 'à plein régime' : c.ry ? 'en vitesse de croisière' : 'sur la pointe des pieds'}</p>`;
  h += card('👑 ' + esc(c.n), (bp ? `<button class="alert bdm" data-a="go" data-go="bras">🤝 ${esc(first(bp))} l’agrandit pour toi<span>›</span></button>` : '') + `<div class="kpis">${kpi('Le mois dernier', L ? fmt(L.gross) : '—', 'good')}${kpi('Marché mondial', L ? pct(L.part) : '—')}</div>` +
    (spe() ? `<p class="sm spec">${PRODS[spe().k].e} <b>Il ne fait que ${esc(speQ(spe().k))}.</b> ${cs().d}</p>` : '') + `<h4>Les trois leviers</h4>` + levH('🌱', 'Produire', esc(D.n) + (c.sec > 0 ? ' · sécheresse' : ''), P.pr, mx, P.bl === 'pr') + levH('🧭', 'Transporter', sum(RTK, k => c.rt[k] || 0) + ' route' + (sum(RTK, k => c.rt[k] || 0) > 1 ? 's' : '') + (c.off.length ? ', <span class="bad">' + c.off.length + ' bloquée' + (c.off.length > 1 ? 's' : '') + '</span>' : ''), P.tr, mx, P.bl === 'tr') + levH('🌍', 'Écouler', 'Ce que ton empire peut vendre', P.dem, mx, P.bl === 've') +
    `<p class="sm">C’est le plus petit des trois qui décide. <b>${why[0]}</b> te freine : ${why[1].charAt(0).toLowerCase() + why[1].slice(1)}.</p><p class="mut sm">Le mois prochain : ${ton(P.q)} à ${fmt(P.px)} la tonne, soit <b>${fmt(P.gross)}</b>, moins un quart de frais.${c.sh ? ' ' + (c.sh.m > 1 ? '📈 Les prix sont hauts en ce moment.' : '📉 Les prix sont bas en ce moment.') : ''}</p>`);
  h += card('Agrandir', '<div class="acts top">' + (N ? cAct('cdom', '🌱 ' + esc(N.n), ton(domT(N)) + ' par mois au lieu de ' + ton(domT(D)) + '. ' + esc(N.d), fmt(domP()), carWhy(domP())) : '<p class="good">🌱 Plus rien à acheter : on te voit déjà de l’espace.</p>') + cAct('crt', '🧭 Ajouter une route', RTK.filter(k => c.rt[k]).map(k => CROUT[k].e + '×' + c.rt[k]).join(' '), '', jl ? 'Impossible depuis ta cellule' : '') + cAct('cpay', '🌍 Écouler plus', 'Un pays de plus, ou un palier de plus', '', '') + '</div>' +
    `<details class="det"><summary>Ce que ton empire peut vendre</summary><div class="plan">${P.V.map(x => row(x[0] + ' ' + x[1], ton(x[2]))).join('') || row('Rien pour l’instant', '0 t')}</div><p class="mut sm">Plus tes terrains et tes pays gagnent, plus ce chiffre monte. Un gang ou un cartel qui bosse pour toi vend aussi ta marchandise.</p></details><h4>Le rythme</h4>${segI('cry', 'ry', RYT.map((x, i) => [i, x.e, x.n]), c.ry)}<p class="mut sm">${RYT[c.ry].d}</p>`);
  h += card('🌐 La Brigade mondiale', `${gaugeRow('🌐 Traque', c.tr, true)}<p class="mut sm">${TST[trS(c.tr)]}.</p><button class="alert ${c.tr >= 60 ? 'bad' : ''}" data-a="go" data-go="loi">Calmer Ingrid Falk<span>›</span></button>`);
  const mine = L ? L.part : 0;
  h += card('👑 Les autres cartels', `<div class="mkt"><i style="width:${clamp(mine * 100, 1, 100)}%;background:${NET_COLS[n.color]}" title="Toi"></i>${CRK.filter(k => !rivOn(k)).map(k => `<i style="width:${(CRIV[k].w * 3.4 * (1 - mine)).toFixed(1)}%;background:${CRIV[k].col}" title="${esc(CRIV[k].n)}"></i>`).join('')}</div><div class="ulist">${CRK.map(k => { const V = CRIV[k], on = rivOn(k), w = rivWhy(k); return `<button class="ucard" data-a="criv" data-k="${k}"><span class="ic" style="background:${V.col}">${V.e}</span><span class="t"><b>${esc(V.n)}</b><small>${on ? '<span class="good">' + (/^La /.test(V.n) ? 'Bosse' : 'Bossent') + ' pour toi</span> · ' + esc(relW(c.riv[k].rel).toLowerCase()) : w && !jl ? (/^La /.test(V.n) ? 'Te reçoit' : 'Te reçoivent') + ' quand ton empire écoule ' + ton(rivN(k)) + ' à lui seul' : esc(V.b.n) + ' · te reçoit'}</small></span><span class="v"><b>${ton(V.w * cs().ve)}</b><small>par mois</small></span></button>`; }).join('')}</div>`);
  h += recCard(); return h;
}
// le record de la légende : un personnage inventé, et trois barres à remplir
function recCard() {
  const c = car(), b = S.bestM || 0, nw = netWorth(), p = c && c.last ? c.last.part * 100 : 0, line = (t, v, m, s) => `<div class="lev ${v >= m ? 'okk' : ''}"><i>${v >= m ? '🏆' : '🎯'}</i><span><b>${t}</b><small>${s}</small></span><em>${Math.min(999, Math.floor(v / m * 100))} %</em><u><b style="width:${clamp(v / m * 100, 1, 100)}%"></b></u></div>`;
  return card('🌹 Le record à battre', `<p>Don Aurelio, dit le Jardinier. 1989. Personne n’a jamais brassé autant. On raconte que les rats de ses hangars roulaient en décapotable.</p>` + line('Brassé en un mois', b, REC.mois, fmt(b) + ' sur ' + fmt(REC.mois)) + line('La fortune', nw, REC.nw, fmt(nw) + ' sur ' + fmt(REC.nw)) + line('Le marché mondial', p, REC.part, pct(p / 100) + ' sur ' + REC.part + ' %'));
}
// la carte de Falk, dans l'onglet Keufs
function traqueHtml() {
  const c = car(); if (!c) return ''; const x = trParts(), nx = trNext(c.tr), d = Math.round(nx) - Math.round(c.tr), li = (l, s, k) => l.map(q => row(q[0] + ' ' + esc(q[1]), s + String(Math.round(q[2] * 10) / 10).replace('.', ','), k)).join(''), bp = brasOn('law') ? bras() : null;
  return card('🌐 La Brigade mondiale', `<div class="narr">${face(FALK, 64)}<p><b>Ingrid Falk</b><br>${esc(FALKL[hsh('fk' + Math.floor(S.t / 2)) % FALKL.length])}</p></div>${gaugeRow('🌐 Traque', c.tr, true)}<p class="mut sm">${TST[trS(c.tr)]}. ${c.tr >= 45 ? 'Elle peut bloquer tes routes' + (c.tr >= 72 ? ', et geler tes sociétés' : '') + '.' : 'À partir de 45, elle peut bloquer tes routes.'}</p><div class="trd"><span>Le mois prochain</span><span>🌐 ${d > 0 ? `<b class="bad">+${d}</b>` : d < 0 ? `<b class="good">−${-d}</b>` : '<b>stable</b>'}</span></div>${bp ? `<p class="mut sm">${esc(first(bp))} s’en occupe dès que ça dépasse ${bdLim()}.</p>` : ''}<details class="det"><summary>Pourquoi ça bouge ?</summary><div class="plan">${li(x.up, '+', 'bad')}${li(x.dn, '−', 'good')}</div><p class="mut sm">Le rythme « Discret » divise la traque par deux.</p></details>` + acts(['tdiner', 'tdisp', 'tdon']));
}
