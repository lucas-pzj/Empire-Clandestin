'use strict';
// ===================== SIMULATION : UN MOIS DE JEU =====================

// ---------- Un terrain ----------
const rivalShare = c => { const n = CITIES[c].q.length; let r = 0; for (let i = 0; i < n; i++) { const o = S.q[qk(c, i)]; if (o && o !== 'me') r++; } return r / n; };
// tu tiens toi-même un terrain quand il n'a pas de gérant (deux au maximum, et pas depuis une cellule)
function bossOn(f) { if (!S.net || S.job || S.legit || S.law.prison > 0 || gerOf(f)) return false; const a = S.net.fours.filter(x => !gerOf(x)); return a.indexOf(f) >= 0 && a.indexOf(f) < 2; }
function calcFour(f, ratio) {
  const n = S.net, K = KINDS[f.k], C = CITIES[f.city], g = gerOf(f), me1 = bossOn(f), CP = COUPES[n.coupe], M = terMul(f);
  const off = f.closed > 0 || f.pause;
  const nf = 0.62 + 0.55 * Math.min(100, n.N + (f.fame || 0)) / 100, rf = 0.62 + 0.11 * f.R, hf = 1 - Math.max(0, S.heat - 45) / 165;
  const base = off ? 0 : K.base * C.p * nf * rf * hf * (1 - 0.26 * rivalShare(f.city)) * (M.hiv ? Math.max(1, SEASON[S.m]) : SEASON[S.m]) * S.eco.conf * (1 + M.cl) * ((f.k === 'livr' || f.k === 'soir') && n.upg.scoot ? 1.15 : 1) * Math.max(0.3, 1 + (f.boost || 0)) * (S.eco.crs > 0 ? 0.88 : 1);
  let D = 0; const sp = spe(), dem = {}, sv = {}, kgs = {}, vf = sp ? speTr() : 1 / (1 + 0.035 * NEWP.filter(k => n.menu[k] && K.mix[k]).length) * speTr();
  let qs = 0;
  for (const k of PKEYS) {
    if (!n.menu[k]) { dem[k] = 0; continue; }
    const q = qOf(k);
    dem[k] = base * vf * (sp ? speMix(f.k, k) : K.mix[k] || 0) * tasteMul(k) * Math.pow(n.P, -(1.95 - q / 110) * speEl()) * (0.66 + 0.56 * q / 100) * S.mk[k].dem; D += dem[k]; qs += dem[k] * q;
  }
  const q = D > 0 ? qs / D : 50, cap = K.cap * (g ? 1 + 0.03 * g.sk : 1) * speCap(f.k), load = D / cap, s = Math.min(1, 1 / Math.max(0.0001, load));
  let ca = 0, cl = 0, cogs = 0;
  for (const k of PKEYS) { if (!dem[k]) { kgs[k] = 0; sv[k] = 0; continue; } sv[k] = dem[k] * s * (ratio ? ratio[k] : 1); cl += sv[k]; ca += sv[k] * sellPrice(k) * n.P * K.bk * (1 + M.bk); kgs[k] = sv[k] / PRODS[k].pk / CP.v; cogs += kgs[k] * (n.st[k].c || prodCost(k)); }
  const need = off ? 0 : Math.max(1, Math.round(K.crew * clamp(load, 0.4, 1)));
  const paid = Math.max(0, need - (me1 ? 1 : 0)), wages = paid * 1500 * [0.82, 1, 1.28][n.wage] * S.eco.infl, fxc = (off ? 0.4 : 1) * K.fx * S.eco.infl;
  let sk = 0.03 + (n.wage === 0 ? 0.04 : n.wage === 2 ? -0.015 : 0) + (g ? -0.01 + (g.loy < 40 ? 0.07 : 0) + (TR(g).skim ? 0.03 : 0) : me1 ? -0.02 : 0.07) + (S.law.prison > 0 ? jailSkim() : 0);
  sk = Math.max(0.004, sk) * (n.upg.compt ? 0.5 : 1); const skim = ca * sk;
  return {D, cl, dem, sv, kgs, ca, cogs, wages, fx: fxc, skim, load, q, need, me1, prof: ca - cogs - wages - fxc - skim};
}
function stepFour(f, r, R) {
  const n = S.net, g = gerOf(f), off = f.closed > 0 || f.pause;
  const speed = r.load < 0.88 ? 1 : Math.max(0, 1 - (r.load - 0.88) * 1.5), value = clamp(0.5 + (0.75 + 0.5 * r.q / 100 - n.P) * 1.3, 0, 1);
  if (!off) {
    const T = 1 + 4 * clamp(0.40 * r.q / 100 + 0.22 * speed + 0.18 * value + 0.06 * n.wage + (g ? 0.05 + 0.02 * g.sk : r.me1 ? 0.08 : -0.05) - (r.cl < r.D * 0.6 && r.load < 1 ? 0.12 : 0), 0, 1) + terMul(f).R;
    f.R = clamp(f.R + (T - f.R) * 0.17 + rnd(-0.06, 0.06), 1, 5); f.fame = clamp((f.fame || 0) + (f.R - 3.3) * 0.9 + 0.2, 0, 35);
    if (chance(0.35)) { const s = clamp(Math.round(f.R + rnd(-1.1, 0.9)), 1, 5); f.rv = f.rv || []; f.rv.unshift({s, x: pick(AVIS[s])}); if (f.rv.length > 3) f.rv.pop(); }
  }
  f.boost = Math.abs(f.boost) < 0.02 ? 0 : f.boost * 0.55;
  if (f.closed > 0) { f.closed--; if (!f.closed && S.flags.rid !== S.t) note('🔓 ' + qName(f) + (plQ(qName(f)) ? ' rouvrent.' : ' rouvre.')); }
  f.last = {cl: Math.round(r.cl), D: Math.round(r.D), ca: Math.round(r.ca), cogs: Math.round(r.cogs), wages: Math.round(r.wages), fx: Math.round(r.fx), skim: Math.round(r.skim), prof: Math.round(r.prof), load: +r.load.toFixed(2), need: r.need};
  f.hist.push(f.last.prof); if (f.hist.length > 12) f.hist.shift();
  for (const k of ['ca', 'cogs', 'wages', 'fx', 'skim']) R[k] += r[k]; R.cl += r.cl;
}

// ---------- La came : besoin, fournisseurs, commande ----------
function needKg() { const o = {}; for (const k of PKEYS) o[k] = 0; for (const f of fours()) { if (f.closed > 1 || f.pause) continue; const c = f.closed; f.closed = 0; const r = calcFour(f); f.closed = c; for (const k of PKEYS) o[k] += r.kgs[k] || 0; } return o; }
const stashCap = () => STASH[S.net.stash].cap, stashKg = () => sum(PKEYS, k => S.net.st[k].kg);
const supOk = s => S.sup[s].met && S.sup[s].off <= 0 && SUPS[s].r <= S.grade && S.sup[s].rel >= 15;
const supLeft = s => Math.max(0, SUPS[s].max * (0.7 + S.sup[s].rel / 160) * (S.net.upg.quai ? 1.5 : 1) * (S.sup[s].ex > 0 ? 1.6 : 1) * speSup(s) - (S.used['kg' + s] || 0));
const ctD = s => S.sup[s].ct && S.sup[s].ct.t > 0 ? S.sup[s].ct.d : 0;   // remise négociée
const supPrice = (s, k, q) => buyPrice(k) * SUPS[s].x * (1 - ctD(s)) * (1 - (S.sup[s].rel - 50) / 520) * (1 - clamp(Math.log10(1 + q / 25) * 0.035, 0, 0.1));
const supsFor = k => Object.keys(SUPS).filter(s => supOk(s) && SUPS[s].p.includes(k)).sort((a, b) => SUPS[a].x * (1 - ctD(a)) / (0.62 + SUPS[a].q / 240) - SUPS[b].x * (1 - ctD(b)) / (0.62 + SUPS[b].q / 240));
function addStock(k, q, ql, cost) { const s = S.net.st[k], t = s.kg + q; if (t <= 0) return; s.q = (s.q * s.kg + ql * q) / t; s.c = (s.c * s.kg + cost) / t; s.kg = t; }
function buyKg(s, k, q, cr1) { q = Math.min(q, supLeft(s), stashCap() - stashKg()); if (q <= 0.001) return 0; let c = supPrice(s, k, q) * q; if (cr1) { if (S.sale < c && !(S.sup[s].cr > 0)) c += (c - Math.max(0, S.sale)) * 0.08; S.sale -= Math.round(c); } else pay(c); S.used['kg' + s] = (S.used['kg' + s] || 0) + q; addStock(k, q, SUPS[s].q + rnd(-3, 3), c); S.sup[s].rel = clamp(S.sup[s].rel + 0.4); return c; }
// en automatique, les fournisseurs avancent une partie de la marchandise : elle est payée sur la recette du mois
function autoSupply() {
  const n = S.net, need = needKg(), out = []; let broke = false, full = false; const cred = (Object.values(S.sup).some(u => u.cr > 0) ? 0.8 : 0.5) * sum(PKEYS, k => need[k] * PRODS[k].pk * sellPrice(k)) * n.P;
  const ks = PKEYS.filter(k => k !== 'maison' && n.menu[k] && need[k] > 0).sort((a, b) => need[b] * prodCost(b) - need[a] * prodCost(a));
  const tot = sum(ks, k => need[k]), room = Math.min(1.2, stashCap() / Math.max(0.001, tot));
  for (const k of ks) {
    let miss = need[k] * room - n.st[k].kg; if (miss <= 0) continue;
    for (const s of supsFor(k)) { if (miss <= 0.001) break; const pr = supPrice(s, k, miss), q = Math.min(miss, supLeft(s), Math.max(0, S.sale + cred) / pr); if (Math.max(0, S.sale + cred) / pr < miss) broke = true; if (q > 0.001) { const b = n.st[k].kg; buyKg(s, k, q, 1); miss -= n.st[k].kg - b; } }
    if (miss > need[k] * 0.25) out.push(k);
  }
  if (room < 0.95) full = true;
  n.miss = out.length ? (broke ? 'liquide' : 'fourn') : full ? 'place' : 0;
}

// ---------- Le réseau ----------
function netMonth() {
  const n = S.net; if (!n) return null;
  const R = {ca: 0, cogs: 0, wages: 0, fx: 0, skim: 0, crew: 0, cl: 0, lav: 0, com: 0, fr: 0, intl: 0, gros: 0, trib: 0, bribe: 0, atel: 0, car: 0, carC: 0, gea: 0, rats: 0, tot: 0, n: n.fours.length}, sp0 = spe();
  R.atel = prodMonth(); if (n.auto) autoSupply();
  const need = needKg(), ratio = {}; for (const k of PKEYS) ratio[k] = need[k] > 0 ? Math.min(1, n.st[k].kg / need[k]) : 1;
  const use = {}; for (const k of PKEYS) use[k] = 0;
  for (const f of n.fours) { const r = calcFour(f, ratio); for (const k of PKEYS) use[k] += r.kgs[k] || 0; stepFour(f, r, R); }
  for (const k of PKEYS) n.st[k].kg = Math.max(0, n.st[k].kg - use[k]);
  S.sale += R.ca - R.skim;
  R.intl = intlMonth(); R.gros = grosMonth(); S.sale += R.intl + R.gros; carMonth(R);
  if (S.grade >= 5) { R.trib = inf(7000 * liveGangs().filter(g => !S.gangs[g].war && !S.gangs[g].ally).length); S.sale += R.trib; }
  // ceux qui bossent pour toi versent leur part
  { const v = sum(GKEYS.filter(isVas), vasPay) + sum(CRK.filter(rivOn), rivTrib); R.trib += v; S.sale += v; }
  // les payes
  R.bribe = (S.law.rip ? ripCost() : 0) + (S.law.elu ? eluCost() : 0);
  R.crew = sum(n.crew, p => crewPay(p) * (p.off > 0 ? 0.5 : 1));
  for (const k of liveGangs()) { const g = S.gangs[k]; if (g.tax && g.tax.t > 0) { R.trib += g.tax.a; S.sale += g.tax.a; } }
  const bill = R.wages + R.fx + R.crew + R.bribe + R.atel; let paid = true;
  if (canPay(bill)) pay(bill); else { paid = false; const have = S.sale + Math.max(0, S.cash); S.sale = 0; S.cash = Math.min(S.cash, 0); S.law.rip = S.law.elu = false; for (const f of n.fours) f.R = clamp(f.R - 0.3, 1, 5); note('💸 Il manquait ' + fmt(bill - have) + ' pour les payes : l’équipe grince des dents.'); n.unpaid = (n.unpaid || 0) + 1; }
  if (paid) n.unpaid = 0;
  if (S.sale < 0) { S.cash += S.sale; S.sale = 0; }   // l'avance des fournisseurs que la recette n'a pas couverte
  // les façades
  let cap = 0; for (const k in n.fronts) { cap += FRONTS[k].cap * n.fronts[k]; R.fr += FRONTS[k].inc * n.fronts[k] * rnd(0.8, 1.2); }
  R.fr = Math.round(R.fr * S.eco.infl); R.gea = geaMonth(); S.cash += R.fr + R.gea; cap += geaCap();
  const lv = LAVN[n.lav][0]; R.cap = Math.round(lavCap() * lv);
  if (lv && cap && S.law.gel <= 0) { const keep = 1.15 * (R.cogs + R.wages + R.fx + R.crew + R.bribe + R.atel), a = Math.min(Math.max(0, S.sale - keep), R.cap); if (a > 1) { S.sale -= a; R.lav = Math.round(a); R.com = Math.round(a * lavCom()); S.cash += a - R.com; ach('lave'); } }
  if (sp0) { const a = speClean(R, 1.15 * (R.cogs + R.wages + R.fx + R.crew + R.bribe + R.atel)); R.lav += a; }
  R.glo = gloMonth(R); R.rats = ratMonth();
  // notoriété
  const on = n.fours.filter(f => !f.closed), aR = on.length ? avg(on.map(f => f.R)) : 3, tgt = clamp(5 + 9 * Math.log(1 + n.fours.length * 1.1) + (aR - 3.4) * 9 + S.grade * 3.2 + Object.keys(n.intl).length * 1.5 + Math.min(8, sum(on, f => decV(f, 'N')) + sum(Object.values(n.mq), m => m.rep) / 40), 0, 97);
  n.N = clamp(n.N + (tgt - n.N) * 0.055, 0, 99);
  // respect
  const gain = 1.1 * Math.pow(n.fours.length, 0.8) + Math.pow(Math.max(0, R.ca) / 9000, 0.62) + myQ().length * 0.35 + Object.keys(n.intl).length * 3 + Math.pow(R.car / 1e6, 0.6) * 0.8 + (S.law.prison > 0 ? -2 : 0);
  S.resp = Math.max(0, S.resp + gain);
  R.prof = R.ca - R.cogs - R.wages - R.fx - R.skim - R.crew - R.bribe - R.atel + R.fr + R.intl + R.gros + R.trib - R.com + R.car - R.carC + R.gea - R.rats - R.glo;
  R.tot = R.ca + R.car + Math.max(0, R.intl) + R.gros + R.trib + R.fr + Math.max(0, R.gea); S.bestM = Math.max(S.bestM || 0, R.tot); if (R.tot >= REC.mois) ach('mois18');
  for (const k in R) if (typeof R[k] === 'number') R[k] = Math.round(R[k]);
  n.last = R; n.hist.push(R.prof); if (n.hist.length > 36) n.hist.shift();
  crewMonth(paid);
  if (n.unpaid >= 3 && n.fours.length) pushModal(mutinyModal());
  // produit dangereux : les clients trinquent
  const dg = sum(PKEYS, k => use[k] * PRODS[k].pk * PRODS[k].dg) * [0.6, 1.4, 3.6][n.coupe] / 9000;
  if (dg > 0 && chance(clamp(dg * 0.05, 0, 0.3)) && !(S.t - (S.seen.n_od || -99) < 7)) { S.seen.n_od = S.t; pushModal(odModal()); }
  return R;
}
const lavMul = () => (S.net.upg.ecran ? 1.3 : 1) * (1 + 0.1 * pow('compta')) * S.eco.infl;
const lavCap = () => { const n = S.net; let c = geaCap(); for (const k in n.fronts) c += FRONTS[k].cap * n.fronts[k]; return c * lavMul(); };
const lavCom = () => Math.max(0.1, 0.32 - 0.024 * pow('compta') - S.grade * 0.008);
function intlMonth() {
  let t = 0; for (const k in S.net.intl) {
    const c = S.net.intl[k], C = COUNTRIES[k];
    c.u += poisson(C.pot * 0.011 * c.lv * (0.4 + S.net.N / 90) * Math.max(0, 1 - c.u / C.pot) * (c.rel < 25 ? 0.4 : 1));
    c.rel = clamp((c.rel == null ? 50 : c.rel) + rnd(-3, 2.6) + pow('nego') * 0.3);
    if (chance(0.012 * C.pol * ((c.d || 0) >= 4 ? 0.5 : 1) + (c.rel < 20 ? 0.05 : 0))) { const l = Math.max(1, Math.round(c.u * rnd(0.12, 0.3))); c.u = Math.max(0, c.u - l); note(C.e + ' Coup dur ' + enP(k) + ' : ' + l + ' point' + (l > 1 ? 's' : '') + ' de vente en moins.'); S.dos = clamp(S.dos + 2); }
    c.inc = Math.round(c.u * 12500 * C.rate * S.eco.infl * (0.55 + S.net.N / 180) * PMUL[c.d || 0] - inf(15000)); c.av = c.av == null ? c.inc : c.av + (c.inc - c.av) * 0.22; t += c.inc; c.tot = (c.tot || 0) + c.inc;
  } return t;
}
function grosMonth() { const g = S.net.gros; if (!g) return 0; g.u += poisson((0.5 + S.grade * 0.35 + avg(liveGangs().map(k => S.gangs[k].rel)) / 90) * Math.max(0, 1 - g.u / 160)); if (chance(0.14)) g.u = Math.max(0, g.u - ri(1, 3)); g.inc = Math.round(g.u * 8200 * S.eco.infl * (S.net.upg.quai ? 1.12 : 1)); g.av = g.av == null ? g.inc : g.av + (g.inc - g.av) * 0.22; return g.inc; }

// ---------- Le marché ----------
function ecoMonth() {
  const e = S.eco; e.infl *= 1 + rnd(0.0004, 0.0028); e.conf = clamp(e.conf + rnd(-0.012, 0.012) + (1 - e.conf) * 0.06, 0.8, 1.2);
  if (e.crs > 0) e.crs--; if (e.grv > 0) e.grv--;
  for (const k of PKEYS) { const m = S.mk[k], t = m.sh ? m.sh.m : 1; m.m = clamp(m.m + (t - m.m) * (m.sh ? 0.45 : 0.1) + rnd(-0.035, 0.035), 0.6, 1.6); if (m.sh && --m.sh.t <= 0) m.sh = null; m.dem = m.dem + (1 - m.dem) * 0.18; m.h.push(+m.m.toFixed(3)); if (m.h.length > 24) m.h.shift(); }
  if (chance(0.09) && S.t - (S.seen.shock || -99) >= 4) { S.seen.shock = S.t; const s = pick(SHOCKS); s.f(); S.news = {d: dateStr(), t: s.t, hot: true}; logm('📰 ' + s.t); }
  else if (chance(0.55)) S.news = {d: dateStr(), t: pick(NEWS)};
  for (const s in S.sup) { const x = S.sup[s]; if (x.off > 0) { x.off--; if (!x.off) note('📞 ' + SUPS[s].n + ' reprend du service.'); } x.rel = clamp(x.rel + (50 - x.rel) * 0.012 + pow('nego') * 0.12);
    if (!x.met && SUPS[s].r <= S.grade && S.net && s !== 'brouil') { x.met = true; note('🤝 Nouveau contact : ' + SUPS[s].n + '.'); logm('🤝 Nouveau contact : ' + SUPS[s].n + '.'); }
    if (!x.met && s === 'brouil' && S.grade >= 4 && S.net && chance(0.25)) pushModal(brouilModal()); }
}

// ---------- Dans le réseau d'un autre ----------
const jobPay = () => { const j = S.job; return Math.round(RANKS[j.rank].s * S.eco.infl * (0.85 + j.perf / 330) * (1 + (j.raise || 0))); };
function jobMonth() {
  const j = S.job; if (!j) return; const b = PP(j.boss);
  if (S.law.prison > 0) { j.away = (j.away || 0) + 1; return; }
  j.months++; const p = jobPay(); S.sale += p; ach('paie'); j.lastPay = p;
  S.malin = clamp(S.malin + 0.45 + j.rank * 0.08); S.resp += 0.4 + j.rank * 0.9;
  j.perf = clamp(j.perf + (52 - j.perf) * 0.1 + (S.malin - 25) * 0.03 - (S.stress > 72 ? 3 : 0) - (S.addict > 40 ? 4 : 0) + rnd(-4, 4));
  j.rel = clamp(j.rel + (50 - j.rel) * 0.025 + (j.perf - 55) * 0.05);
  if (j.carnet > 0) { const g = inf(180 * j.carnet * (1 + j.rank * 0.35)); S.sale += g; if (chance(0.03 + j.carnet * 0.025)) { j.carnet = 0; pushModal(carnetModal()); } }
  for (const id of j.mates) { const m = PP(id); if (m) { m.rel = clamp((m.rel || 50) + (50 - (m.rel || 50)) * 0.04 + rnd(-1, 1)); m.mood = clamp(m.mood + rnd(-5, 5)); } }
  if (chance(0.07) && j.mates.length) { const i = ri(0, j.mates.length - 1), o = PP(j.mates[i]); if (o) delete S.ppl[o.id]; const q = mkPerson('mate', {}); j.mates[i] = q.id; note('👋 ' + (o ? first(o) + ' ne vient plus. ' : '') + first(q) + ' arrive dans l’équipe.'); }
  const nx = RANKS[j.rank + 1];
  if (nx && promoOk() === true && chance(0.22 + (j.perf - 55) / 130)) pushModal(promoModal());
  if (j.warn >= 3) pushModal(firedModal('Trois erreurs. Ton boss n’en compte jamais quatre.'));
  if (j.rank === 6 && j.months >= 8 && !S.flags.succ && chance(0.09)) { S.flags.succ = 1; pushModal(successionModal()); }
}
function promoOk() {
  const j = S.job, nx = RANKS[j.rank + 1]; if (!nx) return 'Au-dessus, il n’y a plus que le boss';
  if (j.months < nx.min) return 'Pas encore : ' + nx.min + ' mois au poste (tu en as ' + j.months + ')';
  if (S.malin < nx.sk) return 'Il te faut ' + nx.sk + ' de malice (tu as ' + Math.round(S.malin) + ')';
  if (j.rel < nx.rel) return 'Le boss ne te fait pas assez confiance (' + Math.round(j.rel) + '/' + nx.rel + ')';
  if (j.perf < 52) return 'Tes résultats sont trop justes';
  return true;
}
function legitMonth() {
  const L = S.legit; if (!L) return; if (S.law.prison > 0) { S.legit = null; note('📄 Ton employeur a appris où tu étais. Contrat terminé.'); return; }
  const J = LEGIT.find(x => x.k === L.k); L.m++; const s = Math.round(J.s * S.eco.infl * (1 + Math.min(0.6, L.m * 0.006))); S.cash += s; L.last = s; S.happy = clamp(S.happy + 0.4);
}

// ---------- Vie perso ----------
const kidAge = k => Math.floor((S.t - k.t) / 12);
const flashy = () => CARS[S.car].fl + sum(Object.keys(S.lux), k => S.lux[k] ? LUX[k].fl : 0);
function livingCost() {
  if (window.MEGA) return 0;
  const H = HOMES[S.home]; const home = S.homeOwned ? H.buy * 0.0009 : H.r;
  return Math.round((home + CARS[S.car].u + (S.home === 'mere' ? 140 : 430) * (S.partner ? 0.8 : 1) + sum(S.kids, k => kidAge(k) < 20 ? 420 : 0) + sum(Object.keys(S.lux), k => S.lux[k] ? LUX[k].u : 0) + LAWS[S.law.av].s + folUp()) * S.eco.infl);
}
function personalMonth() {
  const jail = S.law.prison > 0, cost = Math.round(livingCost() * (jail ? 0.6 : 1));
  // un peu de liquide passe inaperçu, le reste sort du compte
  const small = Math.min(Math.max(0, S.sale), Math.min(cost, inf(1600))); S.sale -= small; let rest = cost - small;
  if (S.cash >= rest) S.cash -= rest; else { const c = Math.max(0, S.cash); rest -= c; S.cash -= c; const l = Math.min(Math.max(0, S.sale), rest); S.sale -= l; rest -= l; if (l > 0) S.heat = clamp(S.heat + Math.min(3, 1 + l / inf(12000))); S.cash -= rest; }
  S.inv.livret *= 1.0024; S.inv.etf *= Math.exp(rnd(-0.055, 0.062) + 0.002); S.inv.crypto *= Math.exp(rnd(-0.27, 0.29));
  const H = HOMES[S.home], nF = S.net ? S.net.fours.length : 0, wars = liveGangs().filter(k => S.gangs[k].war).length;
  const load = jail ? 5 : S.job ? 3 + S.job.rank * 0.7 : S.net ? 3.2 + Math.sqrt(nF) * 1.1 + wars * 2 : S.legit ? 1.5 : 1.5;
  S.stress = clamp(S.stress + load - (S.stress - 16) * 0.14 - (S.partner ? 1.4 : 0) - H.h * 0.3 + (S.cash < 0 ? 4 : 0) + (S.heat > 60 ? 2.5 : 0) + (S.dos > 55 ? 2 : 0) + (S.law.hit > 0 ? 3 : 0));
  const ht = 45 + H.h * 3 + CARS[S.car].r * 0.7 + (S.partner ? 10 : 0) + (S.married ? 3 : 0) + Math.min(9, S.kids.length * 3) + (S.mum.alive ? (S.mum.rel - 50) * 0.12 : -4) + (S.legit ? 8 : 0) - (S.stress > 70 ? 10 : 0) - (S.cash < 0 ? 8 : 0) - (S.home === 'mere' && S.age > 25 ? 5 : 0) - (jail ? 20 : 0) - S.addict * 0.16;
  S.happy = clamp(S.happy + (ht - S.happy) * 0.15 + rnd(-1.5, 1.5));
  S.health = clamp(S.health - 0.1 - Math.max(0, S.age - 45) * 0.025 - (S.stress > 75 ? 0.5 : 0) - S.addict * 0.03 + (S.happy > 70 ? 0.15 : 0) + (S.health < 60 && S.age < 50 ? 0.35 : 0));
  if (S.addict > 0) { S.addict = clamp(S.addict - 0.9); if (S.addict > 45 && chance(0.2)) { const l = Math.round(Math.max(200, Math.max(0, S.sale) * 0.04)); fx({sale: -l, health: -2}); note('🌀 Tu as encore craqué. Ça se voit, et ça coûte : ' + fmt(l)); } }
  if (S.mum.alive) { S.mum.last = (S.mum.last || 0) + 1; S.mum.rel = clamp(S.mum.rel - (S.mum.last > 3 ? 1.4 : 0.3) - (jail ? 0.6 : 0)); if (!jail) S.mum.know = clamp(S.mum.know + (S.home === 'mere' && (S.job || S.net) ? 1.3 : 0.4) * ((S.job || S.net) ? 1 : 0)); }
  if (S.edu.cur) { const c = S.edu.cur, E = EDU[c.k]; if (--c.left <= 0) { S.edu.done[c.k] = true; S.edu.cur = null; fx({malin: E.mal, happy: 10, mum: 8}); note('🎓 Diplôme en poche : ' + E.n); logm('🎓 Tu valides : ' + E.n); if (c.k === 'bac') ach('bac'); } else S.stress = clamp(S.stress + 1.6); }
  if (S.net) S.malin = clamp(S.malin + 0.35); else if (S.legit) S.malin = clamp(S.malin + 0.15);
  if (S.partner) { const p = PP(S.partner); if (p) { p.rel = clamp(p.rel - 1.1 - (S.stress > 70 ? 1.3 : 0) - (jail ? 3 : 0) - (S.heat > 70 ? 1 : 0)); if (p.rel < 12 && chance(0.25)) pushModal(breakupModal()); } }
  if (S.health < 20 && !jail && S.t - (S.flags.hosp || -99) > 6) { S.flags.hosp = S.t; pushModal(hospitalModal()); }
  if (S.cash < -2500) { S.flags.debtM = (S.flags.debtM || 0) + 1; if (S.flags.debtM >= 3) { S.flags.debtM = 0; pushModal(bailiffModal()); } } else S.flags.debtM = 0;
  if (S.health <= 0) pushModal(deathModal('Ton corps a lâché.')); else if (S.age >= 68 && chance(0.0012 * Math.pow(S.age - 66, 1.6))) pushModal(deathModal('Tu t’éteins dans ton sommeil.'));
}

// ---------- Fin d'année, grades, succès ----------
function yearly() { S.age++; const nw = netWorth(), d = nw - (S.yearStart || 0); S.yearStart = nw; if (S.t >= 6) pushModal(yearModal(d)); }
function gradeUp() {
  if (!S.net || S.grade >= 6 || S.resp < RG[S.grade + 1].r || S.law.prison > 0) return; S.grade++; const R = RG[S.grade];
  logm(R.e + ' Dans la rue, on t’appelle maintenant : ' + R.n.toLowerCase() + '.'); if (S.grade === 3) ach('caid'); if (S.grade === 5) ach('parrain'); if (S.grade === 6) ach('legende');
  pushModal({e: R.e, cat: 'net', title: R.n, text: `<div class="narr">${face(me(), 66)}<p>On te regarde autrement. On baisse la voix quand tu passes, on te tient la porte. Débloqué : <b>${RG_UP[S.grade]}</b>.</p></div>`, choices: [{l: S.grade === 6 ? 'Voilà.' : 'Normal'}]});
}
function checkAch() {
  const n = S.net, nw = netWorth(), k = n ? n.fours.length : 0; if (k >= 3) ach('t3'); if (k >= 10) ach('t10'); if (k >= 25) ach('t25');
  if (n && n.fours.some(f => f.R >= 4.6)) ach('avis'); if (n && Object.keys(n.intl).length >= 6) ach('monde'); if (nw >= 1e6) ach('m1'); if (nw >= 1e8) ach('m100'); if (nw >= 1e9) ach('b1');
  if (S.partner) ach('love'); if (S.married) ach('mariage'); if (S.kids.length) ach('parent'); if (S.mum.alive && S.mum.rel >= 95) ach('mere'); if (S.lux.tigre) ach('tigre');
  for (const c of CKEYS) if (CITIES[c].q.length >= 3 && CITIES[c].q.every((_, i) => S.q[qk(c, i)] === 'me')) ach('ville');
}

// ---------- Le bouton « Mois suivant » ----------
function nextMonth() {
  if (!S || S.over || Q.length) return null;
  const nw0 = netWorth(), c0 = S.cash, s0 = S.sale;
  S.t++; S.m++; if (S.m > 11) { S.m = 0; S.y++; }
  ecoMonth(); jobMonth(); const R = netMonth(); terMonth(); cameMonth(); legitMonth(); personalMonth(); loiMonth(); traqueMonth(); gangMonth(); chefMonth(); smsMonth(); brasMonth(); speMonth(); milMonth(); nemMonth(); tpMonth();
  if (S.debt) debtMonth();
  if (!S.job && !S.net && S.law.prison <= 0) { S.clean++; if (S.clean === 24 && S.flags.range) { ach('clean'); pushModal(cleanModal()); } } else S.clean = 0;
  if (S.m === 0) yearly();
  gradeUp(); goalCheck();
  if (!S.over && !Q.some(m => m.big)) monthEvents();
  checkAch(); S.used = {};
  const nw = netWorth(); S.hist.nw.push(Math.round(nw)); if (S.hist.nw.length > 480) S.hist.nw.shift();
  S.last = {dNW: Math.round(nw - nw0), dCash: Math.round(S.cash - c0), dSale: Math.round(S.sale - s0), net: R};
  save(); return S.last;
}

// ---------- Les objectifs : un cap à la fois ----------
const GOALS = [
  {k: 'j1', c: () => !!S.job, t: 'Gagner la confiance du boss', d: 'Fais tes heures, rends des services, joue le guet.', v: () => [S.job ? S.job.rel : 0, 58], r: {resp: 4, malin: 1}},
  {k: 'j2', c: () => !!S.job, t: 'Passer charbonneur', d: 'Onglet Taf : ancienneté, malice et confiance.', v: () => [S.job ? S.job.rank : 9, 2], r: {resp: 6, sale: 500}},
  {k: 'j3', c: () => !!S.job, t: 'Mettre 8 000 € de côté', d: 'De quoi lancer ton propre terrain un jour.', v: () => [S.sale + Math.max(0, S.cash), 8000], r: {resp: 6}},
  {k: 'j4', c: () => !!S.job, t: 'Devenir gérant de four', d: 'Ou te mettre à ton compte, si tu te sens prêt.', v: () => [S.job ? S.job.rank : 9, 4], r: {resp: 12, sale: 2000}},
  {k: 'j5', c: () => !!S.job, t: 'Devenir bras droit', d: 'Le trône n’est plus très loin.', v: () => [S.job ? S.job.rank : 9, 6], r: {resp: 30}},
  {k: 'n1', c: () => !!S.net, t: 'Tenir 2 terrains', d: 'Onglet Business : ouvre dans un quartier libre.', v: () => [fours().length, 2], r: {resp: 8, sale: 800}},
  {k: 'n2', c: () => !!S.net, t: 'Recruter un proche', d: 'Un gérant, un gros bras, un chef des guetteurs…', v: () => [S.net ? S.net.crew.length : 0, 1], r: {resp: 6}},
  {k: 'b1', c: () => !!(S.net && S.net.crew.length && S.flags.bdno == null), t: 'Nommer un bras droit', d: 'Onglet Équipe. Il règle les demandes et fait tourner la maison.', v: () => [bras() ? 1 : 0, 1], r: {resp: 8}},
  {k: 'm1', c: () => !!(S.net && S.net.fours.length), t: 'Aménager un terrain', d: 'Business, touche un terrain, puis « La déco » : deux éléments.', v: () => [Math.max(0, ...fours().map(decN)), 2], r: {resp: 6, sale: 400}},
  {k: 'n3', c: () => !!S.net, t: 'Devenir dealer installé', d: 'Le respect monte chaque mois avec tes terrains et tes coups.', v: () => [S.resp, RG[1].r], r: {sale: 2000}},
  {k: 'n4', c: () => !!S.net, t: 'Ouvrir une façade', d: 'Un barber shop suffit pour commencer à blanchir.', v: () => [S.net ? sum(Object.values(S.net.fronts)) : 0, 1], r: {resp: 10}},
  {k: 'm2', c: () => !!S.net, t: 'Lancer ta première marque', d: 'Business, Came, puis « Marques ».', v: () => [S.net ? Object.keys(S.net.mq).length : 0, 1], r: {resp: 12}},
  {k: 'sp1', c: () => !!spe(), t: 'Devenir la référence', d: 'Ta spécialité monte avec la qualité, la marque et le nombre de terrains.', v: () => [spe() ? spe().x : 0, SPX[2]], r: {resp: 20}},
  {k: 'n5', c: () => !!S.net, t: 'Avoir 25 000 € de propre', d: 'Le propre paie les façades, la maison et l’avocat.', v: () => [Math.max(0, S.cash), 25000], r: {resp: 12}},
  {k: 'n6', c: () => !!S.net, t: 'Prendre un quartier à un rival', d: 'Onglet Carte : touche une ville, choisis un quartier.', v: () => [S.stat.take || 0, 1], r: {resp: 20}},
  {k: 'm3', c: () => !!S.net && S.grade >= 1, t: 'Conclure un accord avec un chef', d: 'Carte, touche un gang, puis « Le rencontrer ».', v: () => [S.stat.accord || 0, 1], r: {resp: 18}},
  {k: 'm4', c: () => !!S.net && S.grade >= 1, t: 'Ouvrir ta serre ou ton labo', d: 'Business, Came, puis « Ateliers ».', v: () => [S.net && (S.net.prod.serre || S.net.prod.labo) ? 1 : 0, 1], r: {resp: 20}},
  {k: 'n7', c: () => !!S.net, t: 'Ouvrir un gros four', d: 'Business, ouvrir un terrain, ou agrandir un hall. Dès chef de quartier.', v: () => [fours(f => f.k === 'four' || f.k === 'super').length, 1], r: {resp: 25, sale: 10000}},
  {k: 'n8', c: () => !!S.net, t: 'Être présent dans 3 villes', d: 'Plus de villes, plus de clients, plus d’ennemis.', v: () => [new Set(fours().map(f => f.city)).size, 3], r: {resp: 30}},
  {k: 'n9', c: () => !!S.net, t: 'Devenir caïd', d: nb(RG[3].r) + ' de respect.', v: () => [S.resp, RG[3].r], r: {sale: 40000}},
  {k: 'n10', c: () => !!S.net, t: 'Mettre un pied à l’étranger', d: 'Onglet Carte, puis Europe.', v: () => [S.net ? Object.keys(S.net.intl).length : 0, 1], r: {resp: 60}},
  {k: 'n11', c: () => !!S.net, t: 'Faire tomber un gang', d: 'Affaiblis-le jusqu’à ce qu’il dépose les armes.', v: () => [GKEYS.filter(k => S.gangs[k].dead).length, 1], r: {resp: 80}},
  {k: 'sp2', c: () => !!spe(), t: 'Devenir le numéro un de ta came', d: 'Garde ta spécialité jusqu’au dernier rang.', v: () => [spe() ? spe().x : 0, 100], r: {resp: 120}},
  {k: 'n12', c: () => !!S.net, t: 'Contrôler une ville entière', d: 'Tous les quartiers à ton nom.', v: () => [Math.max(...CKEYS.map(c => CITIES[c].q.filter((_, i) => S.q[qk(c, i)] === 'me').length / CITIES[c].q.length)) * 100, 100], r: {resp: 100, sale: 150000}},
  {k: 'n13', c: () => !!S.net, t: 'Devenir baron', d: nb(RG[4].r) + ' de respect.', v: () => [S.resp, RG[4].r], r: {sale: 200000}},
  {k: 'n14', c: () => !!S.net, t: 'Lancer la vente en gros', d: 'Les autres gangs deviennent tes clients.', v: () => [S.net && S.net.gros ? 1 : 0, 1], r: {resp: 120}},
  {k: 'c1', c: () => !!S.net && S.grade >= 4, t: 'Fonder ton cartel', d: 'Onglet Business, puis Cartel. De là, tu fournis le monde entier.', v: () => [car() ? 1 : 0, 1], r: {resp: 150}},
  {k: 'n15', c: () => !!S.net, t: 'Peser 10 millions', d: 'Tout compris : liquide, propre, terrains, façades.', v: () => [netWorth(), 1e7], r: {resp: 150}},
  {k: 'n16', c: () => !!S.net, t: 'Devenir parrain', d: nb(RG[5].r) + ' de respect.', v: () => [S.resp, RG[5].r], r: {sale: 2000000}},
  {k: 'c2', c: () => !!car(), t: 'Vendre une tonne en un mois', d: 'Business, Cartel : desserre le levier qui te freine.', v: () => [car() && car().last ? car().last.q : 0, 1], r: {resp: 150}},
  {k: 'n17', c: () => !!S.net, t: 'Être présent dans 6 pays', d: 'Le bitume est le même partout.', v: () => [S.net ? Object.keys(S.net.intl).length : 0, 6], r: {resp: 300}},
  {k: 'c3', c: () => !!car(), t: 'Avoir un pays entier à toi', d: 'Onglet Carte : investis au maximum, puis prends-le palier par palier.', v: () => [Math.max(0, ...Object.values(S.net.intl).map(c => c.d || 0)), 5], r: {resp: 220}},
  {k: 'n18', c: () => !!S.net, t: 'Devenir une légende', d: 'Ou te ranger. C’est peut-être plus dur.', v: () => [S.resp, RG[6].r], r: {sale: 20000000}},
  {k: 'c4', c: () => !!car(), t: 'Faire bosser un autre cartel pour toi', d: 'Business, Cartel : ils te reçoivent quand tu vends assez.', v: () => [CRK.filter(rivOn).length, 1], r: {resp: 250}},
  {k: 'c5', c: () => !!car(), t: 'Prendre 10 % du marché mondial', d: 'Domaines, routes, pays : les trois ensemble.', v: () => [car() && car().last ? car().last.part * 100 : 0, 10], r: {resp: 300}},
  {k: 'c6', c: () => !!car(), t: 'Peser 10 milliards', d: 'Tout compris. Et il faudra bien stocker tout ça.', v: () => [netWorth(), 1e10], r: {resp: 400}},
  {k: 'c7', c: () => !!car(), t: 'Prendre la moitié du marché mondial', d: 'Un gramme sur deux, partout, vient de chez toi.', v: () => [car() && car().last ? car().last.part * 100 : 0, 50], r: {resp: 500}},
  {k: 'c8', c: () => !!car(), t: 'Brasser 1,8 milliard en un mois', d: 'Le record de Don Aurelio, 1989.', v: () => [S.bestM || 0, REC.mois], r: {resp: 800}},
  {k: 'c9', c: () => !!car(), t: 'Peser 30 milliards', d: 'Plus riche que n’importe qui, dans ce métier ou dans un autre siècle.', v: () => [netWorth(), REC.nw], r: {resp: 1000}},
  {k: 'r1', c: () => !S.job && !S.net && S.flags.range, t: 'Tenir deux ans rangé', d: 'Pas de coup de fil, pas de « dernier service ».', v: () => [S.clean, 24], r: {happy: 15, mum: 15}}
];
const curGoal = () => { S.goals = S.goals || {}; return GOALS.find(g => !S.goals[g.k] && g.c()) || null; };
function goalCheck() {
  for (let i = 0; i < 3; i++) { const g = curGoal(); if (!g) return; const [a, b] = g.v(); if (a < b) return; S.goals[g.k] = S.t; const r = Object.assign({}, g.r); if (r.sale) r.sale = inf(r.sale); note('🎯 Objectif atteint : ' + g.t + fx(r)); logm('🎯 Objectif : ' + g.t); }
}
