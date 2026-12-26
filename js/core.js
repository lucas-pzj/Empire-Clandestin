'use strict';
// ===================== CŒUR : OUTILS, ÉTAT, VALEURS, SAUVEGARDES =====================
let S = null;          // la partie en cours
let SLOT = 1;          // emplacement de sauvegarde actif
let Q = [];            // file des fenêtres (événements, menus)
let NOTES = [];        // messages courts à afficher

const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const sum = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
const uid = () => Math.random().toString(36).slice(2, 9);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function poisson(l) { if (l <= 0) return 0; if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * (Math.random() + Math.random() + Math.random() - 1.5) * 2)); const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
function hsh(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }

const NF0 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 0});
const NF2 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
const NF1 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1, minimumFractionDigits: 1});
const NFK = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
function fmt(n) {
  n = +n || 0; const a = Math.abs(n), s = n <= -0.5 ? '−' : '';
  if (a >= 1e9) return s + NF2.format(a / 1e9) + '\u00a0Md€';
  if (a >= 1e6) return s + NF2.format(a / 1e6) + '\u00a0M€';
  return s + NF0.format(Math.round(a)) + ' €';
}
const sfmt = n => (n >= 0.5 ? '+' : '') + fmt(n);
const nb = n => NF0.format(Math.round(n || 0));
const kg = n => n >= 1000 ? NF2.format(n / 1000) + ' t' : n >= 20 ? nb(n) + ' kg' : n >= 1 ? NFK.format(n) + ' kg' : nb(n * 1000) + ' g';
const stars = r => NF1.format(r) + '★';
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const de = s => /^([aeiouhéèêâîïôû]|y(?![aeiouéè]))/i.test(s) ? 'd’' + s : 'de ' + s;
function dateStr() { return cap1(MOIS[S.m]) + ' ' + S.y; }
function note(t) { NOTES.push(t); }
function logm(t) { S.log.unshift({d: dateStr(), t}); if (S.log.length > 160) S.log.pop(); }
function ach(k) {
  if (!S || S.ach[k]) return; const a = ACH.find(x => x[0] === k); if (!a) return;
  S.ach[k] = S.t + 1; note('🏆 Succès : ' + a[2]); logm('🏆 Succès : ' + a[2]);
}
function pushModal(m) { if (m) Q.push(m); }
const inf = a => Math.round(a * S.eco.infl);
const stat = (k, n) => { S.stat[k] = (S.stat[k] || 0) + (n == null ? 1 : n); return S.stat[k]; };

// ---------- L'argent : le liquide (sale) et le propre ----------
const canPay = a => S.sale + Math.max(0, S.cash) >= a;               // au noir : liquide d'abord, puis le propre
function pay(a) { a = Math.round(a); const d = Math.min(Math.max(0, S.sale), a); S.sale -= d; S.cash -= a - d; }
const poor = a => canPay(a) ? false : 'Il te manque ' + fmt(a - S.sale - Math.max(0, S.cash));
// Achat visible : en propre, ou en liquide avec de la chaleur
function buyOpts(cost, label, f, fl) {
  const h = Math.max(1, Math.round((fl || 0) + 2 * Math.log10(1 + cost / 4000)));
  return [
    {l: label + ' en argent propre', s: fmt(cost), dis: S.cash < cost ? 'Il te manque ' + fmt(cost - Math.max(0, S.cash)) + ' de propre' : false, f: () => { S.cash -= cost; return f(false); }},
    {l: label + ' en liquide', s: fmt(cost) + ' · chaleur +' + h + ', ça fait parler', dis: S.sale < cost ? 'Il te manque ' + fmt(cost - S.sale) + ' de liquide' : false, f: () => { S.sale -= cost; S.heat = clamp(S.heat + h); return f(true); }}
  ];
}

// ---------- Le réseau ----------
function newNet(name, color) {
  const st = {}; for (const k of PKEYS) st[k] = {kg: 0, q: 60, c: 0};
  return {name, color, N: 5, fours: [], st, menu: {shit: 1, beuh: 1}, auto: true, coupe: 0, P: 1, wage: 1, stash: 0, crew: [], upg: {}, fronts: {}, lav: 0, gros: null, intl: {}, hist: [], last: null, since: S.t, cand: null, miss: 0, mq: {}, prod: {serre: null, labo: null}, seg: newSeg(), hab: [], house: null, bd: newBd(), car: null, gea: {}, bil: {lv: 0, cats: 0, eat: 0, tot: 0}, spe: null, speM: 0, speN: 0, menu0: null, tp: null};
}
function mkFour(k, city, qi, o) {
  return Object.assign({id: uid(), k, city, qi, R: 3.5, fame: 0, ger: null, closed: 0, boost: 0, own: S.t, last: null, hist: [], pause: false, p: Math.round(KINDS[k].p * S.eco.infl), rv: [], dec: {}, vois: 50, cons: 'n', dm: null}, o || {});
}
const fours = f => S.net ? S.net.fours.filter(f || (() => true)) : [];
const fourById = id => S.net && S.net.fours.find(f => f.id === id) || null;
const qName = f => CITIES[f.city].q[f.qi];
// accords : « aux Boulons », « au Cube », « à la Friche », « à l’Éléphant Gris », « à Cité Jupiter »
// gangs : « aux Fantômes », « au Syndicat », « à la Marquise »
const aG = k => GANGS[k].c.replace(/^les /, 'aux ').replace(/^le /, 'au ').replace(/^la /, 'à la ');
const plG = k => /^les /.test(GANGS[k].c);   // nom de gang au pluriel
const deProd = k => de(pn(k));
const aV = c => c === 'lehavre' ? 'au Havre' : 'à ' + CITIES[c].n, deV = c => c === 'lehavre' ? 'du Havre' : 'de ' + CITIES[c].n;
// pays : « en Espagne », « au Maroc », « aux Pays-Bas »
const enP = k => { const n = COUNTRIES[k].n; return /^(Pays-Bas|Émirats|États-Unis)/.test(n) ? 'aux ' + n : /^(Maroc|Royaume-Uni|Japon)/.test(n) ? 'au ' + n : 'en ' + n; };
const aQ = q => /^Les /.test(q) ? 'aux ' + q.slice(4) : /^Le /.test(q) ? 'au ' + q.slice(3) : /^La /.test(q) ? 'à la ' + q.slice(3) : /^L’/.test(q) ? 'à l’' + q.slice(2) : 'à ' + q;
const loQ = q => /^(Les?|La) /.test(q) || /^L’/.test(q) ? 'l' + q.slice(1) : q;
const plQ = q => /^Les /.test(q);
const fourName = f => qName(f) + ' (' + CITIES[f.city].n + ')';
const qk = (c, i) => c + ':' + i;
const myQ = () => Object.keys(S.q).filter(k => S.q[k] === 'me');
const crewOf = r => S.net ? S.net.crew.filter(p => p.role === r && !(p.off > 0)) : [];
const best = r => crewOf(r).reduce((a, p) => Math.max(a, p.sk), 0);
// force d'un rôle : le meilleur compte plein, les autres un peu
const pow = r => { const a = crewOf(r).map(p => p.sk).sort((x, y) => y - x); return a.length ? Math.min(7, a[0] + 0.3 * sum(a.slice(1))) : 0; };
const crewMax = () => [2, 4, 6, 8, 11, 15, 20][S.grade];
const crewN = () => S.net ? S.net.crew.filter(p => p.role !== 'ger').length : 0;
const setupCost = (k, city) => Math.round(KINDS[k].p * (0.75 + 0.25 * CITIES[city].p) * (1 + 0.05 * Math.max(0, fours().length - 1)) * S.eco.infl);
// la valeur d'un terrain grimpe sur ses six premiers mois, au lieu de sauter dès la première recette
const fourValue = f => Math.max(0.45 * f.p, 2 * Math.max(0, sum(f.hist.slice(-6))));
const stockValue = () => S.net ? sum(PKEYS, k => S.net.st[k].kg * buyPrice(k)) : 0;
const frontValue = () => S.net ? sum(Object.keys(S.net.fronts), k => S.net.fronts[k] * FRONTS[k].p * 0.7 * S.eco.infl) : 0;
const ctryValue = c => 10 * Math.max(0, c.av == null ? c.inc || 0 : c.av);
const intlValue = () => S.net ? sum(Object.values(S.net.intl), ctryValue) : 0;
const grosValue = () => S.net && S.net.gros ? ctryValue(S.net.gros) : 0;
function netValue() { return S.net ? sum(S.net.fours, fourValue) + stockValue() + frontValue() + intlValue() + grosValue() + atelValue() + carValue() + geaValue() : 0; }
const homeValue = () => S.homeOwned ? HOMES[S.home].buy * S.eco.infl : 0;
const luxValue = () => sum(Object.keys(S.lux), k => S.lux[k] ? LUX[k].p * 0.6 : 0) + CARS[S.car].p * 0.45 + folValue();
const invValue = () => S.inv.livret + S.inv.etf + S.inv.crypto;
const netWorth = () => S.cash + S.sale + S.off + netValue() + homeValue() + luxValue() + invValue() - (S.debt ? S.debt.a : 0);

// ---------- Prix des produits ----------
const prodCost = k => PRODS[k].t * PRODS[k].f * PRODS[k].pk * S.eco.infl;            // prix de base d'un kilo
function buyPrice(k) { const u = S.net ? S.net.upg : {}, c = COUNTRIES, ch = S.net ? Object.keys(S.net.intl).filter(x => c[x].ch === k).length : 0; return prodCost(k) * Math.pow(S.mk[k].m, 0.85) * (u.quai ? 0.88 : 1) * (1 - 0.02 * pow('nego')) * (ch ? 0.86 : 1) * speBuy(k); }
const sellPrice = k => PRODS[k].t * S.eco.infl * Math.pow(S.mk[k].m, 0.45) * (1 + mqRep(k) * 0.0016) * speSell(k);   // panier moyen d'un client ; une marque connue se paie plus cher
function mkShock(k, m, t) { S.mk[k].sh = {m, t}; }

// ---------- Nouvelle partie ----------
function baseState(o) {
  const q = {}, gangs = {}, mk = {}, sup = {};
  for (const c of CKEYS) {
    const gs = GKEYS.filter(g => GANGS[g].ci.includes(c)), n = CITIES[c].q.length;
    CITIES[c].q.forEach((_, i) => { q[qk(c, i)] = i === n - 1 || (n > 3 && i === n - 2) ? null : gs[i % gs.length]; });
  }
  for (const k of GKEYS) gangs[k] = {pow: GANGS[k].pow + ri(-4, 4), rel: ri(40, 50), war: false, ally: false, dead: false, mem: [], seen: 0, pact: 0, tax: null, w: null, spy: null};
  for (const k of PKEYS) mk[k] = {m: rnd(0.95, 1.05), h: [1], sh: null, dem: 1};
  for (const k in SUPS) sup[k] = {rel: 50, met: SUPS[k].r === 0, off: 0, ct: null, cr: 0, ex: 0};
  S = {v: VERSION, name: o.name || 'Sacha', sur: o.sur || 'Minuit', g: o.g || 'h', look: o.look || 0, start: o.start, city: o.city || 'marseille', y: START_YEAR, m: 0, t: 0, age: 18, gen: 1,
    cash: 0, sale: 0, off: 0, offOn: false, health: 88, happy: 60, stress: 20, malin: 6, resp: 0, grade: 0, heat: 4, dos: 0, dst: 0, addict: 0,
    mum: {rel: 72, know: 4, alive: true, last: 0}, job: null, net: null, legit: null, clean: 0, xp: {best: -1},
    ppl: {}, partner: null, married: false, kids: [], wantKid: false, home: 'mere', homeOwned: false, car: 'pied', lux: {}, inv: {livret: 0, etf: 0, crypto: 0}, edu: {done: {}, cur: null},
    gangs, q, mk, sup, law: {av: 0, rec: 0, prison: 0, jail: null, trial: null, cav: 0, hit: 0, gel: 0, rip: false, elu: false, brac: 0}, debt: null,
    eco: {infl: 1, conf: 1, crs: 0, grv: 0}, used: {}, seen: {}, flags: {}, arc: {}, ach: {}, log: [], hist: {nw: []}, sms: [], stat: {}, news: null, goal: 0, over: false, savedAt: 0, last: null, tab: 'home', yearStart: 0, parole: 60, fol: {}, pop: 0, pol: {r: 0, t: null, c: {}, det: 0}, rk: 0, rkb: 0, bestM: 0, diff: o.diff == null ? 1 : o.diff, nem: null, nemP: [], nemT: 0};
  S.flags.nv2 = S.flags.nv3 = S.flags.nv4 = S.flags.nv5 = S.flags.nv6 = S.flags.nv7 = S.flags.nv8 = 1; return S;
}
const START_G = {turbo: 'marseille'};
const cityGang = c => { const a = GKEYS.filter(g => GANGS[g].ci.includes(c) && !S.gangs[g].dead && Object.keys(S.q).some(k => k.startsWith(c + ':') && S.q[k] === g)); return a[0] || GKEYS.find(g => GANGS[g].ci.includes(c) && !S.gangs[g].dead) || pick(liveGangs()); };
function startJob(g, rank, city) {
  const boss = mkPerson('boss', {age: ri(34, 55), sur2: pick(SURNOMS)});
  if (S.job) closeJob();
  const c = city || GANGS[g].ci[0], own = Object.keys(S.q).filter(k => k.startsWith(c + ':') && S.q[k] === g);
  const qi = own.length ? +own[0].split(':')[1] : 0;
  S.job = {gang: g, rank, months: 0, rel: 48, perf: 55, boss: boss.id, warn: 0, city: c, qi, mates: [0, 1, 2].map(() => mkPerson('mate', {}).id), miss: 0, carnet: 0};
  S.gangs[g].rel = Math.max(60, S.gangs[g].rel); S.xp.best = Math.max(S.xp.best, rank);
}
function closeJob() { if (!S.job) return; for (const id of S.job.mates) { const p = PP(id); if (p && p.rel >= 62) p.role = 'contact'; else delete S.ppl[id]; } S.job = null; }
function newGame(o) {
  baseState(o); const c = S.city;
  if (o.start === 'guetteur') {
    S.age = 18; S.sale = 120; S.cash = 80; S.malin = 6;
    startJob(cityGang(c), 0, c);
    logm('👀 Première nuit comme guetteur pour ' + loN(GANGS[S.job.gang].n) + ', ' + CITIES[c].q[S.job.qi] + '.');
  } else if (o.start === 'solo') {
    S.age = 21; S.sale = 2600; S.cash = 300; S.malin = 16; S.resp = 6; S.heat = 6; S.home = 'mere'; S.car = 'scoot';
    S.net = newNet(o.netName || pick(NET_NAMES), o.color || 'orange'); openOwn('coin', c); seedStock(1.1); ach('boss');
    logm('🎒 Ta sacoche, ton banc, ton nom : ' + S.net.name + ' commence ' + aV(c) + '.');
  } else if (o.start === 'heritier') {
    S.age = 25; S.sale = 46000; S.cash = 9000; S.malin = 26; S.resp = 240; S.grade = 2; S.heat = 34; S.dos = 24; S.dst = 1; S.home = 't3'; S.car = 'compacte'; S.mum.rel = 60; S.mum.know = 92; S.flags.pere = 1;
    S.net = newNet(o.netName || 'Maison ' + S.sur, o.color || 'violet'); S.net.N = 24; S.net.stash = 2; S.net.menu.coke = 1; S.net.fronts = {barber: 1}; S.net.lav = 1;
    for (const k of ['morue', 'baronne', 'cachou']) S.sup[k].met = true;
    openOwn('four', c); openOwn('hall', c); openOwn('hall', c); seedStock(1.3);
    const cr = [['secu', 3], ['nego', 2], ['compta', 2], ['ger', 3], ['ger', 2]].map(([r, sk]) => mkCrew(r, sk, {loy: ri(48, 70)}));
    cr[1].loy = 26; cr[1].fl.oncle = 1; cr[1].age = 54; cr[1].g = 'h'; cr[1].n = 'Tonton ' + pick(['Gérard', 'Rémi', 'Farid', 'Paulo']); cr[1].e = '🧔🏻'; cr[1].trait = 'ambi';
    S.net.fours[0].ger = cr[3].id; S.net.fours[1].ger = cr[4].id;
    const w = GKEYS.find(g => GANGS[g].ci.includes(c)) || 'turbo'; S.gangs[w].war = true; S.gangs[w].rel = 8;
    S.debt = {who: 'baronne', a: 160000, t: 0}; ach('boss'); ach('four'); ach('t3');
    logm('🧬 Ton père est tombé. ' + S.net.name + ' est à toi : les terrains, les dettes et les ennemis.');
  } else {
    S.age = 31; S.sale = 0; S.cash = 210; S.malin = 34; S.resp = 95; S.grade = 1; S.heat = 14; S.dos = 16; S.dst = 1; S.home = 'mere'; S.law.rec = 1; S.law.brac = 4; S.mum.rel = 55; S.mum.know = 100; S.happy = 48; S.stress = 38;
    S.flags.magot = 1; S.flags.traitre = mkPerson('traitre', {age: 33, sur2: pick(SURNOMS)}).id; S.flags.trG = cityGang(c);
    logm('🚪 Six ans dedans. Un sac plastique, 210 € et un bracelet à la cheville. Quelqu’un t’avait balancé.');
  }
  S.yearStart = netWorth(); S.hist.nw.push(Math.round(netWorth()));
  S.news = {d: dateStr(), t: pick(NEWS)};
  firstSms(); return S;
}
const NET_NAMES = ['La Maison', 'Les Cousins', 'Le Bloc', 'Minuit Pile', 'La Fabrique', 'Les Insomniaques', 'La Compagnie', 'Béton Brut', 'Les Étoiles', 'Le Conservatoire'];
const NET_COLS = {orange: '#f07a24', violet: '#8a3f9e', rouge: '#d23a3a', bleu: '#2c72cf', vert: '#1f9a62', rose: '#df4f92', jaune: '#e2a312', gris: '#5e6472'};
function seedStock(mo) { const nd = needKg(); for (const k of PKEYS) if (S.net.menu[k]) S.net.st[k] = {kg: nd[k] * mo, q: 58, c: prodCost(k)}; }
function freeQ(c) { return CITIES[c].q.map((_, i) => i).filter(i => S.q[qk(c, i)] == null && !nemHold(qk(c, i))); }
// ouvre un terrain dans un quartier libre, sinon en prend un au gang le plus faible (départs seulement)
function openOwn(k, c) {
  let i = freeQ(c)[0]; if (i == null) i = CITIES[c].q.map((_, j) => j).filter(j => S.q[qk(c, j)] !== 'me').pop(); if (i == null) return null;
  S.q[qk(c, i)] = 'me'; const f = mkFour(k, c, i); S.net.fours.push(f); return f;
}

// ---------- Compatibilité des sauvegardes ----------
function ensure(o) {
  if (!o || typeof o !== 'object' || !o.name || o.y == null || !o.q) return null;
  const d = {law: {av: 0, rec: 0, prison: 0, jail: null, trial: null, cav: 0, hit: 0, gel: 0, rip: false, elu: false, brac: 0}, mum: {rel: 72, know: 4, alive: true, last: 0}, edu: {done: {}, cur: null}, inv: {livret: 0, etf: 0, crypto: 0},
    lux: {}, ppl: {}, flags: {}, seen: {}, ach: {}, log: [], hist: {nw: []}, used: {}, kids: [], arc: {}, sms: [], stat: {}, xp: {best: -1}, eco: {infl: 1, conf: 1, crs: 0, grv: 0}, fol: {}, pop: 0, pol: {r: 0, t: null, c: {}, det: 0}, rk: 0, rkb: 0, bestM: 0};
  for (const k in d) { if (o[k] == null) o[k] = d[k]; else if (typeof d[k] === 'object' && !Array.isArray(d[k])) o[k] = Object.assign({}, d[k], o[k]); }
  for (const k of PKEYS) { if (!o.mk[k]) o.mk[k] = {m: 1, h: [1], sh: null, dem: 1}; if (o.net && !o.net.st[k]) o.net.st[k] = {kg: 0, q: 60, c: 0}; }
  for (const k of GKEYS) { if (!o.gangs[k]) o.gangs[k] = {pow: GANGS[k].pow, rel: 45, war: false, ally: false, dead: false}; const g = o.gangs[k]; if (!g.mem) g.mem = []; for (const x of ['seen', 'pact']) if (g[x] == null) g[x] = 0; for (const x of ['tax', 'w', 'spy']) if (g[x] === undefined) g[x] = null; }
  for (const k in SUPS) { if (!o.sup[k]) o.sup[k] = {rel: 50, met: false, off: 0}; const u = o.sup[k]; if (u.ct === undefined) u.ct = null; u.cr = u.cr || 0; u.ex = u.ex || 0; }
  if (o.parole == null) o.parole = 60; if (o.diff == null) o.diff = 1; if (o.nem === undefined) o.nem = null; o.nemP = o.nemP || []; o.nemT = o.nemT || 0;
  // ce que la grosse mise à jour a ajouté : les anciennes parties le reçoivent en douceur
  if (o.net) {
    const n = o.net; n.mq = n.mq || {}; n.prod = Object.assign({serre: null, labo: null}, n.prod); n.seg = Object.assign(newSeg(), n.seg); n.hab = n.hab || []; if (n.house === undefined) n.house = null; n.bd = Object.assign(newBd(), n.bd); n.bd.on = Object.assign(newBd().on, n.bd.on); n.gea = n.gea || {}; n.bil = Object.assign({lv: 0, cats: 0, eat: 0, tot: 0}, n.bil); if (n.car === undefined) n.car = null; if (n.spe === undefined) n.spe = null; n.speM = n.speM || 0; n.speN = n.speN || 0; if (n.menu0 === undefined) n.menu0 = null;
    for (const f of n.fours) { f.dec = f.dec || {}; if (f.vois == null) f.vois = 50; f.cons = f.cons || 'n'; if (f.dm === undefined) f.dm = null; }
  }
  if (o.law.jail) jailDef(o.law.jail, o);
  for (const c of CKEYS) CITIES[c].q.forEach((_, i) => { if (o.q[qk(c, i)] === undefined) o.q[qk(c, i)] = null; });
  return o;
}

// ---------- Sauvegardes (navigateur + compte) ----------
// « bitume » est l’ancien nom du jeu : les clés restent les mêmes pour ne perdre aucune partie
const SKEY = n => 'empire-bitume-slot-' + n, SLOTKEY = 'empire-bitume-slot';
const CLOUD = {db: null, id: null, state: 'off', timer: null, saves: {}};
try { SLOT = Math.min(NSLOT, Math.max(1, +localStorage.getItem(SLOTKEY) || 1)); } catch (e) {}
function summary(o) {
  if (!o) return null;
  let nw = 0, status = ''; const prev = S; try { S = o; nw = netWorth(); status = statusLine(); } catch (e) {} S = prev;
  return {name: o.name + ' ' + o.sur, age: o.age, date: cap1(MOIS[o.m]) + ' ' + o.y, nw, status, savedAt: o.savedAt || 0, over: !!o.over, gen: o.gen || 1};
}
function localRead(n) { try { const t = localStorage.getItem(SKEY(n)); return t ? ensure(JSON.parse(t)) : null; } catch (e) { return null; } }
function readSlot(n) { const a = localRead(n), b = CLOUD.saves[n] || null; if (a && b) return (b.savedAt || 0) > (a.savedAt || 0) ? b : a; return a || b; }
function save() {
  if (!S) return; S.savedAt = Date.now();
  const json = JSON.stringify(S);
  try { localStorage.setItem(SKEY(SLOT), json); localStorage.setItem(SLOTKEY, String(SLOT)); } catch (e) {}
  CLOUD.saves[SLOT] = null;   // la version locale est la plus récente
  if (CLOUD.db && CLOUD.id) { clearTimeout(CLOUD.timer); const slot = SLOT; CLOUD.timer = setTimeout(() => cloudWrite(slot, json), 1200); }
}
function cloudWrite(slot, json) {
  if (!CLOUD.db || !CLOUD.id) return;
  try { CLOUD.db.doc('data/users/' + CLOUD.id + '/slot' + slot).set({json, t: Date.now()}).then(() => { CLOUD.state = 'on'; }).catch(() => { CLOUD.state = 'err'; }); } catch (e) { CLOUD.state = 'err'; }
}
function wipeSlot(n) {
  try { localStorage.removeItem(SKEY(n)); } catch (e) {}
  CLOUD.saves[n] = null;
  if (CLOUD.db && CLOUD.id) { try { CLOUD.db.doc('data/users/' + CLOUD.id + '/slot' + n).delete().catch(() => {}); } catch (e) {} }
}
function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(code) { try { return ensure(JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))))); } catch (e) { return null; } }
