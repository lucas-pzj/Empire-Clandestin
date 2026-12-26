'use strict';
// ===================== LA SPÉCIALITÉ : une seule came, et tout le monde vient pour elle =====================
// Des rangs à monter, un pouvoir différent par came, des prix que tu fixes, des pénuries, une cellule de keufs dédiée, et un cartel qui suit.
// Réglages d'un pouvoir : cl clients, bk panier, buy prix d'achat, hm bruit dans la rue, el sensibilité au prix, on = formule favorite et son bonus, ch = intérêt des keufs
// Côté cartel : pr production, tr transport, ve vente, px prix, tq traque (par rapport à un cartel qui fait de tout)
const SPE = {
  shit:   {p: 'Tout le quartier en prend', x: '+20 % de clients, toute l’année', cl: 1.2, ch: 0.9, v: 0.89,
    c: {pr: 3, tr: 2, ve: 3, px: 0.35, tq: 0.9, d: 'Des tonnes et des tonnes, à petit prix. Il te faut surtout des routes.'}},
  beuh:   {p: 'La main verte', x: 'Ta serre produit le double, et ta marque monte deux fois plus vite', ch: 0.8, v: 0.98,
    c: {pr: 2.7, tr: 1.8, ve: 2.5, px: 0.41, tq: 0.85, d: 'Ça pousse vite, ça prend de la place. Les domaines suivent, les camions moins.'}},
  cbd:    {p: 'C’est légal', x: 'Presque aucune chaleur, et l’argent arrive déjà propre. Mais ça rapporte moins', hm: 0.15, ch: 0.2, v: 0.8,
    c: {pr: 4, tr: 3, ve: 3.6, px: 0.22, tq: 0.25, d: 'Tout est légal, même la facture. Falk a relu trois fois.'}},
  champi: {p: 'La balade en forêt', x: 'Deux fois moins de chaleur, et ton stress redescend tout seul', hm: 0.5, ch: 0.6, v: 1.04,
    c: {pr: 0.85, tr: 1.6, ve: 0.8, px: 1.2, tq: 0.6, d: 'De petits paniers, de bons prix, et des douaniers qui sourient.'}},
  proto:  {p: 'Des ballons partout', x: 'Jamais de pénurie, et 25 % moins cher à l’achat. Mais ça prend une place folle', buy: 0.75, ch: 0.8, v: 1.05,
    c: {pr: 3.6, tr: 1.9, ve: 3.3, px: 0.31, tq: 0.8, d: 'C’est surtout de l’air. Il faut beaucoup, beaucoup de camions.'}},
  ecsta:  {p: 'La saison des festivals', x: 'Ventes ×1,5 l’été et en décembre', ch: 1, v: 0.97,
    c: {pr: 1.4, tr: 2.2, ve: 1, px: 1, tq: 1, d: 'Ça tient dans une boîte à chaussures. Dix mille boîtes à chaussures.'}},
  coke:   {p: 'Ils ne regardent pas le prix', x: '+20 % sur chaque vente. Les keufs, eux, regardent', bk: 1.2, hm: 1.12, ch: 1.25, v: 0.9,
    c: {pr: 1, tr: 1.4, ve: 1, px: 1.06, tq: 1.15, d: 'Peu de place dans les cales, de très gros prix, et Falk juste derrière.'}},
  keta:   {p: 'Les clubs d’abord', x: 'Tes réseaux de soirées rapportent moitié plus', on: 'soir', ch: 1, v: 1.07,
    c: {pr: 1.25, tr: 1.8, ve: 0.92, px: 1.09, tq: 1, d: 'Peu de tonnes, de bons prix, et des clubs sur quatre continents.'}},
  mmc:    {p: 'Tout par téléphone', x: 'Tes centrales de livraison rapportent moitié plus, et la rue chauffe moins', on: 'livr', hm: 0.75, ch: 0.9, v: 1.04,
    c: {pr: 1.5, tr: 2, ve: 0.95, px: 1.02, tq: 0.9, d: 'Des labos plutôt que des champs, et des colis plutôt que des cargos.'}},
  hero:   {p: 'Ils reviennent toujours', x: 'Les ventes ne baissent jamais. Ton moral et ton équipe, si', el: 0.3, hm: 1.18, ch: 1.3, v: 1,
    c: {pr: 0.8, tr: 1.5, ve: 0.7, px: 1.5, tq: 1.3, d: 'Peu de tonnes, un prix énorme. Même tes chauffeurs ne disent plus bonjour.'}},
  maison: {p: 'Introuvable ailleurs', x: '+25 % sur chaque vente, aucune pénurie. Ton labo doit suivre', bk: 1.25, ch: 1.1, v: 0.88,
    c: {pr: 0.95, tr: 1.6, ve: 0.8, px: 1.34, tq: 1.1, d: 'Le monde entier la demande. Personne d’autre ne sait la faire.'}}
};
const SPX = [0, 18, 42, 70, 100];                    // maîtrise à atteindre pour chaque rang
const SPR = [0.98, 1.07, 1.17, 1.28, 1.4];             // ventes par rapport à une carte complète, là où ta came marche le mieux
const spe = () => S && S.net && S.net.spe ? S.net.spe : null;
const speOn = k => { const s = spe(); return !!s && s.k === k; };
const speF = (f, d) => { const s = spe(); return s && SPE[s.k][f] != null ? SPE[s.k][f] : d; };

// ---------- Les mots ----------
// « du shit », « de la coke », « de l’ecsta », « des champis » ; pour ta création, son nom
const speHn = () => '« ' + PRODS.maison.n + ' »';
const speD = k => k === 'maison' ? 'de ' + speHn() : duP(k);
const speQ = k => k === 'maison' ? speHn() : duP(k);
const speLe = k => k === 'maison' ? speHn() : duP(k).replace(/^du /, 'le ').replace(/^de la /, 'la ').replace(/^de l’/, 'l’').replace(/^des /, 'les ');
const speTa = k => k === 'maison' ? speHn() : duP(k).replace(/^du /, 'ton ').replace(/^de la /, 'ta ').replace(/^de l’/, 'ton ').replace(/^des /, 'tes ');
const speNb = k => k === 'champi';
function speR(lv, k, g) {
  const f = (g || (S && S.g)) === 'f';
  return [k === 'maison' ? (f ? 'L’inventrice ' : 'L’inventeur ') + speD(k) : (f ? 'Nouvelle dans ' : 'Nouveau dans ') + speLe(k), 'Une bonne adresse', 'La référence ' + speD(k), (f ? 'Maîtresse ' : 'Maître ') + speD(k), (f ? 'Reine ' : 'Roi ') + speD(k)][lv];
}

// le même, au milieu d'une phrase déjà entre guillemets
const speRq = (lv, k) => { const r = speR(lv, k); return r.charAt(0).toLowerCase() + r.slice(1).replace(/« /g, '“').replace(/ »/g, '”'); };

// ---------- Ce que ça change dans la rue ----------
const speBest = {};
const speTop = k => speBest[k] || (speBest[k] = Math.max(...Object.keys(KINDS).map(x => KINDS[x].mix[k] || 0)) || 1);
// chaque came a ses endroits : une soirée ne vend pas comme un hall
const speAf = (kd, k) => 0.7 + 0.3 * Math.sqrt((KINDS[kd].mix[k] || 0) / speTop(k));
// l'étalon : ce qu'une carte complète vendrait au même endroit, à ton grade (t : argent, m : clients)
const SPEF = {};
function speFull(kd) {
  const c = SPEF[kd]; if (c && c.g === S.grade) return c; const M = KINDS[kd].mix, l = PKEYS.filter(x => x !== 'maison' && PRODS[x].r <= S.grade && M[x]), vf = 1 / (1 + 0.035 * l.filter(x => NEWP.includes(x)).length);
  return SPEF[kd] = {g: S.grade, t: sum(l, x => M[x] * PRODS[x].t) * vf, m: sum(l, x => M[x]) * vf};
}
const speSea = k => k === 'ecsta' ? [5, 6, 7, 11].includes(S.m) ? 1.5 : 0.96 : 1;
const SPT = [1, 0.9, 0.78, 0.65];                    // les mois qui suivent un changement
const speTr = () => S.net ? SPT[clamp(S.net.speM || 0, 0, 3)] : 1;
// combien de fois l'étalon : ton rang, l'endroit, le pouvoir, la saison
function speMul(kd, k) { const s = spe(), P = SPE[k]; return speAf(kd, k) * SPR[s.lv] * (P.v || 1) * (P.cl || 1) * (P.on === kd ? 1.5 : 1) * speSea(k) * (s.px && s.px.t > 0 && s.px.v < 1 ? 1.25 : 1) * (s.sh && s.sh.pr ? 1.3 : 1); }
const speMix = (kd, k) => speFull(kd).t / PRODS[k].t * speMul(kd, k) * (spe().sh && spe().sh.st ? 0.6 : 1);
// une seule came, un seul prix : la file avance d'autant plus vite
const speCap = kd => { const s = spe(); if (!s) return 1; const F = speFull(kd); return F.m ? F.t / F.m / PRODS[s.k].t * speMul(kd, s.k) : 1; };
const speEl = () => speF('el', 1);
const speQl = k => speOn(k) ? 1.5 * spe().lv : 0;    // la qualité monte avec le métier
function speSell(k) { if (!speOn(k)) return 1; const s = spe(), h = s.sh; return (1 + 0.02 * s.lv) * (SPE[k].bk || 1) * (s.px && s.px.t > 0 ? s.px.v : 1) * (h ? h.ty === 'pen' ? 1.12 : 0.72 : 1); }
function speBuy(k) { if (!speOn(k)) return 1; const s = spe(), h = s.sh; return (1 - 0.04 * s.lv) * (SPE[k].buy || 1) * (h && h.ty === 'pen' ? h.ok ? 1.2 : 1.55 : 1); }
// tes fournisseurs ne bossent presque plus que pour toi, sauf quand il n'y a plus rien nulle part
function speSup(u) { const s = spe(); if (!s || !SUPS[u].p.includes(s.k)) return 1; return (4 + 2 * s.lv) * (s.sh && s.sh.ty === 'pen' && !s.sh.ok ? 0.12 : 1); }
const speExp = kd => { const s = spe(); return (0.8 + 0.2 * PRODS[s.k].h * (0.95 + 0.07 * s.lv)) * Math.pow(SPE[s.k].hm || 1, 2.4); };   // la chaleur suit le bruit à la puissance 0,42
// un labo de spécialiste fait travailler les labos des autres ; une serre de spécialiste ne dort jamais
const speAt = (a, k) => !speOn(k) ? 1 : k === 'maison' ? 6 : a === 'serre' && k === 'beuh' ? 2 : 1;

// ---------- Ce que ça change pour le cartel ----------
const CS0 = {pr: 1, tr: 1, ve: 1, px: 1, tq: 1};
const cs = () => { const s = spe(); return s ? SPE[s.k].c : CS0; };
const csPx = () => { const s = spe(); if (!s) return 1; const h = s.sh; return cs().px * (1 + 0.03 * s.lv) * (s.px && s.px.t > 0 ? 1 + (s.px.v - 1) * 0.5 : 1) * (h ? h.ty === 'pen' ? 1.25 : 0.8 : 1); };
// ton rang fait déjà gonfler la recette des terrains : on ne le compte pas deux fois
const csCa = () => { const s = spe(); return s ? 1 + 0.09 * s.lv : 1; };
const domT = D => D.t * cs().pr, rtT = k => CROUT[k].t * cs().tr;

// ta création ne s'achète nulle part : ce que ton labo sait sortir, contre ce qu'il te faudrait
const labKg = () => { const x = S.net.prod.labo; return x && !(x.stop > 0) ? ATEL.labo.cap[x.lv - 1] * 6 * (0.55 + 0.45 * x.et / 100) : 0; };
const labShort = () => { if (!speOn('maison')) return false; const x = S.net.prod.labo; return !x || x.k !== 'maison' || (needKg().maison || 0) > labKg() * 1.08; };

// ---------- Choisir, changer, arrêter ----------
const speWhy = k => PRODS[k].r > S.grade ? 'Il faut être ' + RG[PRODS[k].r].n.toLowerCase() : k === 'maison' && !(S.net.house && S.net.house.ok) ? 'Il te faut ta propre création : labo de niveau 2' : speOn(k) ? 'C’est déjà la tienne' : false;
const speLock = () => S.law.prison > 0 ? 'Impossible depuis ta cellule' : !S.net || !S.net.fours.length ? 'Il te faut un terrain' : S.net.speM > 0 ? 'Tu viens de changer : attends ' + S.net.speM + ' mois' : false;
const speCost = () => S.net.speN ? Math.max(inf(5000), Math.round((S.net.last ? S.net.last.ca : 0) * 0.9)) : 0;
// ce que tes terrains feraient avec cette came, à ce rang ; sans came, avec ta carte d'aujourd'hui
function speEst(k, lv) {
  const n = S.net, m0 = n.menu, s0 = n.spe, M0 = n.speM; let v = 0, q0 = 0;
  if (k) { n.menu = {[k]: 1}; n.spe = {k, lv, x: 0, cel: 0, t: S.t}; n.speM = 0; q0 = n.st[k].q; if (n.st[k].kg < 0.01) { const u = supsFor(k)[0]; n.st[k].q = u ? SUPS[u].q : 66; } }
  for (const f of n.fours) { const c = f.closed; f.closed = 0; v += calcFour(f).ca; f.closed = c; }
  if (k) { n.st[k].q = q0; n.menu = m0; n.spe = s0; n.speM = M0; } return v;
}
function speKg(k) { const n = S.net, m0 = n.menu, s0 = n.spe, M0 = n.speM; n.menu = {[k]: 1}; n.spe = {k, lv: 0, x: 0, cel: 0, t: S.t}; n.speM = 0; const v = needKg()[k] || 0; n.menu = m0; n.spe = s0; n.speM = M0; return v; }
const speWhere = k => { const l = Object.keys(KINDS).sort((a, b) => speAf(b, k) * (SPE[k].on === b ? 1.5 : 1) - speAf(a, k) * (SPE[k].on === a ? 1.5 : 1)).slice(0, 2); return l.map(x => KINDS[x].e + ' ' + KINDS[x].n.toLowerCase()).join(', '); };
function spePick() {
  const s = spe(), w = speLock();
  return {e: '🎯', cat: 'came', title: s ? 'Changer de spécialité' : 'Une seule came', text: s ? `<p>Tu repars de zéro : trois mois au ralenti${s.lv ? ', et plus personne ne t’appelle « ' + esc(speRq(s.lv, s.k)) + ' »' : ''}.</p>` : '<p>Tu ne vendras plus que celle-là. En échange, elle te rend meilleur que tout le monde. Chacune a son pouvoir.</p>', choices: PKEYS.map(k => ({l: PRODS[k].e + ' ' + PRODS[k].n, s: SPE[k].p + ' : ' + SPE[k].x.charAt(0).toLowerCase() + SPE[k].x.slice(1), dis: w || speWhy(k), f: () => speConf(k)})).concat(s ? [{l: '↩️ Revendre de tout', s: 'Gratuit · deux mois au ralenti, tu perds ton rang', dis: w, f: () => speStop() }] : []).concat([{l: s ? 'Je garde la mienne' : 'Plus tard'}])};
}
function speConf(k) {
  const c = speCost(), a = speEst(null, 0), d0 = speEst(k, 0), d4 = speEst(k, 4), pc = v => a > 0 ? Math.round(v / a * 100) : 100, P = PRODS[k];
  return {e: P.e, cat: 'came', title: k === 'maison' ? P.n : 'Rien que ' + speQ(k), text: `<div class="mqbig">${speBadge(k, 0, 104)}</div><p><b>${SPE[k].p}.</b> ${SPE[k].x}.</p><div class="plan">${row('Ta recette aujourd’hui', fmt(a) + '/mois')}${row('Au début', '≈ ' + fmt(d0) + ' (' + pc(d0) + ' %)', pc(d0) >= 100 ? 'good' : '')}${row('Tout en haut', '≈ ' + fmt(d4) + ' (' + pc(d4) + ' %)', 'good')}${row('Là où ça marche le mieux', esc(speWhere(k)))}${k === 'maison' ? row('Ton labo peut en sortir', kg(labKg()) + ' par mois') + row('Il t’en faudrait', kg(speKg(k)) + ' par mois', speKg(k) > labKg() ? 'bad' : 'good') : ''}</div><p class="mut sm">Le reste de ton stock est bradé. En face : ${k === 'maison' ? 'une cellule de keufs qui veut savoir ce que c’est' : (k === 'cbd' ? '' : 'une cellule de keufs rien que pour toi, ') + (k === 'proto' || k === 'cbd' ? 'des prix qui peuvent s’écrouler' : k === 'hero' ? 'et des pénuries' : 'des pénuries et des prix qui s’écroulent')}.</p>`, choices: [
    {l: '🎯 ' + (k === 'maison' ? 'Ne vendre qu’elle' : 'Ne vendre que ' + (speNb(k) ? 'ça' : speQ(k))), s: c ? fmt(c) + ' · trois mois au ralenti' : 'Gratuit, la première fois', dis: speLock() || speWhy(k) || (c ? poor(c) : false), f: () => speGo(k, c)},
    {l: 'En choisir une autre', f: () => spePick()}]};
}
// ce qui reste des autres produits part à moitié prix
function speSold(k) { let g = 0; for (const x of PKEYS) if (x !== k && S.net.st[x].kg > 0) { g += S.net.st[x].kg * (S.net.st[x].c || prodCost(x)) * 0.5; S.net.st[x].kg = 0; } S.sale += Math.round(g); return Math.round(g); }
function speGo(k, c) {
  const n = S.net, old = spe(); if (c) pay(c); if (!old) n.menu0 = n.menu; const g = speSold(k);
  n.menu = {[k]: 1}; n.spe = {k, t: S.t, x: 0, lv: 0, cel: old ? clamp(old.cel * 0.3) : 0, sh: null, sc: S.t, px: null, pt: null}; n.speM = old || n.speN ? 3 : 0; n.speN = (n.speN || 0) + 1;
  for (const a of ['serre', 'labo']) if (n.prod[a] && ATEL[a].ks.includes(k) && atelK(a).includes(k)) n.prod[a].k = k;
  ach('mono'); if (old) ach('veste'); logm('🎯 Spécialité : ' + PRODS[k].n + '.');
  const o = fx({resp: 6}); return {e: '🎯', cat: 'came', big: true, title: 'Rien que ça', text: `<div class="mqbig">${speBadge(k, 0, 120)}</div><p>${SPEGO[k]}</p><p class="mut sm">${g > 0 ? 'Stock bradé : +' + fmt(g) + '. ' : ''}${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: 'Au travail'}]};
}
const SPEGO = {
  shit: 'On a repeint le menu : une seule ligne. Madame Kowalski a demandé si la boulangerie allait faire pareil.', beuh: 'Le menu ne fait plus qu’une ligne. Quelqu’un a dessiné une petite feuille à côté. Elle est très réussie.', cbd: 'Tu as affiché tes papiers. Tous en règle. Le premier client est ressorti, vexé.', champi: 'Trois randonneurs, un professeur de philo et un monsieur qui cherchait des cèpes. C’est parti.', proto: 'Le hall est plein de ballons. Un enfant du troisième a demandé à qui était l’anniversaire. Tu as eu honte, un peu.', ecsta: 'On a rangé tout le reste. Les basses arrivent déjà de la rue d’à côté.', coke: 'Un menu, une ligne, un prix. Le premier client n’a même pas regardé le prix.', keta: 'Le videur du plus grand club de la ville t’a envoyé un pouce. Juste un pouce.', mmc: 'Quarante téléphones neufs, une seule réponse : « On arrive. »', hero: 'Personne n’a applaudi. Deux de tes gars ont demandé à changer de terrain.', maison: 'Un seul nom sur le mur, et personne d’autre ne peut l’écrire.'
};
function speStop(silent) {
  const n = S.net, s = spe(); if (!s) return null; const m = {}; for (const k of Object.keys(n.menu0 || {shit: 1, beuh: 1})) if (canSell(k)) m[k] = 1; if (!Object.keys(m).length) m.shit = 1;
  n.menu = m; n.menu0 = null; n.spe = null; n.speM = 2; logm('↩️ Fin de la spécialité : ' + PRODS[s.k].n + '.'); return silent ? null : ok('Le menu a repris ses dix lignes. Les habitués lisent lentement. Il faut deux mois pour que tout reparte.', {resp: -4});
}

// ---------- Les prix : c'est toi qui décides ----------
const pxWhy = () => { const s = spe(); return !s ? 'Il te faut une spécialité' : S.law.prison > 0 ? 'Impossible depuis ta cellule' : s.lv < 2 ? 'Quand tu seras la référence' : s.pt != null && S.t - s.pt < 6 ? 'À refaire dans ' + (6 - S.t + s.pt) + ' mois' : false; };
function pxSet(up) { const s = spe(); s.px = {v: up ? 1.12 : 0.9, t: 4}; s.pt = S.t; if (!up) for (const k of liveGangs()) { const g = S.gangs[k]; if (!g.ally) { g.pow = clamp(g.pow - 5, 5, 99); g.rel = clamp(g.rel - 3); } } }
function pxModal() {
  const s = spe(), k = s.k, w = pxWhy();
  return {e: '📊', cat: 'came', title: 'Le prix ' + speD(k), text: `<p>${pick(['Quand tu changes un chiffre sur ton mur, toute la ville sort son feutre.', 'Les autres attendent de voir ton prix avant d’écrire le leur. Certains t’appellent.'])}</p><p class="mut sm">Un panier vaut <b>${fmt(sellPrice(k) * S.net.P)}</b> chez toi en ce moment.</p>`, choices: [
    {l: '📈 Le faire monter', s: '+12 % par vente pendant quatre mois. Tout le monde s’aligne', dis: w, f: () => { pxSet(true); return ok(pick(['Tu as écrit un chiffre. À midi, il était sur tous les murs.', 'Un rival a râlé. Puis il a copié. Avec la même faute.']), {resp: 6}); }},
    {l: '📉 Le casser', s: 'Un quart de clients en plus, −10 % par vente, et les gangs d’en face s’affaiblissent', dis: w, f: () => { pxSet(false); return ok('En face, ils ont essayé de suivre. Ils vendent maintenant leur canapé.', {resp: 8, heat: 3}); }},
    {l: 'Ne rien toucher'}]};
}

// ---------- Les secousses : plus rien nulle part, ou trop de tout ----------
// qui d'autre que toi en fabrique ? ton cartel, ou un atelier qui couvre au moins la moitié de tes ventes
function speOwn() { const s = spe(), n = S.net; if (!s) return null; if (car()) return 'cartel'; for (const a of ['serre', 'labo']) { const x = n.prod[a]; if (x && x.k === s.k && !(x.stop > 0) && ATEL[a].cap[x.lv - 1] * speAt(a, s.k) * 0.8 >= (needKg()[s.k] || 0) * 0.5) return a; } return null; }
const auG = c => /^les /.test(c) ? 'aux ' + c.slice(4) : /^le /.test(c) ? 'au ' + c.slice(3) : 'à ' + c;
const shBest = () => liveGangs().filter(k => !S.gangs[k].war).sort((a, b) => S.gangs[b].rel - S.gangs[a].rel)[0];
const penCost = () => Math.max(inf(1500), Math.round((S.net.last ? S.net.last.ca : 0) * 0.2));
function penOwn() { const s = spe(), c = car(), g = Math.round(Math.max(c && c.last ? c.last.gross * 0.3 : 0, (S.net.last ? S.net.last.ca : 0) * 0.45)); s.sh = null; S.sale += g; ach('jackpot'); logm('🎰 Pénurie partout, sauf chez toi : +' + fmt(g) + '.'); return g; }
function penModal() {
  const s = spe(), k = s.k, o = speOwn(), g = shBest(), p = g ? clamp(0.2 + S.gangs[g].rel / 135, 0.15, 0.92) : 0, z = penCost(), ch = [];
  if (o) ch.push({l: o === 'cartel' ? '👑 Ouvrir les vannes du cartel' : ATEL[o].e + ' Tourner jour et nuit', s: 'Tu es ' + (S.g === 'f' ? 'la seule' : 'le seul') + ' à en avoir : tu fournis tout le monde', f: () => { const v = penOwn(); return ok(pick(['Tes rivaux font la queue chez toi. En costume.', 'On t’appelle « chef », « patron », et une fois « monseigneur ».']).replace('chef', S.g === 'f' ? 'cheffe' : 'chef').replace('patron', S.g === 'f' ? 'patronne' : 'patron').replace('monseigneur', S.g === 'f' ? 'majesté' : 'monseigneur') + ' +' + fmt(v) + '.', {resp: 25, heat: 4}); }});
  ch.push({l: '💸 Payer le prix fort', s: fmt(z) + ' · tes terrains restent servis', dis: poor(z), f: () => { pay(z); s.sh.ok = 1; return ok('Un entrepôt, un hayon, une liasse. Le type a compté deux fois. Toi aussi.', {stress: 2}); }});
  if (g) ch.push({l: '🤝 Demander ' + auG(GANGS[g].c), s: Math.round(p * 100) + ' % de chances · une faveur, ça se paie', f: () => { if (chance(p)) { s.sh.ok = 1; S.gangs[g].rel = clamp(S.gangs[g].rel - 6); return ok('« On partage. Cette fois. » Le « cette fois » a duré longtemps.', {stress: 1}); } S.gangs[g].rel = clamp(S.gangs[g].rel - 4); return ok('« Désolé, on n’en a plus non plus. » Derrière, quelqu’un pesait quelque chose.', {stress: 4}); }});
  ch.push({l: '✂️ Allonger ce qu’il reste', s: 'Tu tiens un peu, et ça se remarque', f: () => { const x = S.net.st[k]; x.kg *= 1.3; x.q = clamp(x.q - 12, 10, 99); return ok('Les habitués n’ont rien dit. Ils ont juste reniflé, très longtemps.', {resp: -3, sx: -4}); }}, {l: '🧘 Attendre que ça passe', s: 'Trois mois à moitié vides', f: () => ok('Le menu affiche « bientôt ». Tout le monde prend le mur en photo.', {stress: 3})});
  return {id: 'n_pen', e: '📦', cat: 'came', big: true, title: 'Plus un gramme nulle part', text: `<p>Pénurie ${esc(k === 'maison' ? speD(k) : deProd(k))}. Un cargo en panne, un hangar vidé, une rumeur : plus personne n’en a. Les fournisseurs laissent sonner. Tes clients, eux, viennent quand même.</p>`, choices: ch};
}
function krModal() {
  const s = spe(), k = s.k, g = pick(liveGangs().filter(x => !S.gangs[x].ally).concat(liveGangs())), p = clamp(0.3 + S.malin / 170, 0.3, 0.88), z = Math.max(inf(900), Math.round((S.net.last ? S.net.last.ca : 0) * 0.08));
  return {id: 'n_kr', e: '📉', cat: 'came', big: true, title: 'Le prix s’écroule', text: `<p>Quelqu’un inonde la ville ${esc(k === 'maison' ? 'd’imitations de ' + speHn() : deProd(k))}. ${speNb(k) ? 'Ils se vendent' : 'Ça se vend'} au prix du pain, avec le pain. Chaque vente te rapporte un quart de moins.</p>`, choices: [
    {l: '🔒 Fermer le robinet', s: 'Tu vends moins, et tu te refais quand les prix remontent', f: () => { s.sh.st = 1; return ok('Tu gardes tout au frais. En face, ils vendent, ils vendent, ils vendent. Ils n’en auront bientôt plus.', {malin: 1}); }},
    {l: '📣 Vendre plus que jamais', s: fmt(z) + ' · un tiers de clients en plus, un peu de bruit', dis: poor(z), f: () => { pay(z); s.sh.pr = 1; return ok('Trois pour le prix de deux. Une mamie a fait la queue une heure. Elle croyait que c’était la Poste.', {heat: 5}); }},
    ...(g ? [{l: '🔎 Trouver qui fait ça', s: Math.round(p * 100) + ' % de chances · avec ta malice', f: () => { if (chance(p)) { s.sh = null; S.gangs[g].pow = clamp(S.gangs[g].pow - 10, 5, 99); return ok('C’était ' + GANGS[g].c + '. Leur entrepôt a eu un dégât des eaux. Un gros.', {resp: 12, malin: 1}); } return ok('Trois nuits dans une camionnette. C’était la camionnette d’un vrai plombier.', {stress: 5}); }}] : []),
    {l: '🧘 Laisser passer', s: 'Trois mois de petites marges', f: () => ok('Tu regardes les prix comme on regarde la pluie.', {stress: 2})}]};
}
// le bras droit prend la meilleure porte tout seul
function shAuto(p) {
  const s = spe(), k = s.k; if (s.sh.ty === 'pen') { if (speOwn()) { const v = penOwn(); return ['🎰', 'Pénurie partout, sauf chez nous : +' + fmt(v), 0]; } const z = penCost(); if (canPay(z * 1.5)) { pay(z); s.sh.ok = 1; return ['📦', 'Pénurie ' + deProd(k) + ' : on paie le prix fort, les terrains sont servis', z]; } return ['📦', 'Pénurie ' + deProd(k) + ' : on tient avec ce qu’on a', 0]; }
  if (chance(0.25 + p.sk * 0.1)) { s.sh = null; return ['🔎', 'Quelqu’un cassait les prix. Il a arrêté', 0]; } s.sh.st = 1; return ['🔒', 'Les prix s’écroulent : on ferme le robinet en attendant', 0];
}
function speShock(ty) {
  const s = spe(), k = s.k, N = k === 'maison' ? speHn() : PRODS[k].n.toLowerCase(); s.sh = {ty, t: 3}; s.sc = S.t; S.news = {d: dateStr(), t: ty === 'pen' ? 'Pénurie ' + deProd(k) + ' : les prix s’envolent, et les nerfs aussi.' : cap1(speLe(k)) + (speNb(k) ? ' ne valent' : ' ne vaut') + ' presque plus rien : la rue déborde.', hot: true}; logm('📰 ' + S.news.t); return N;
}

// ---------- La cellule : une petite équipe de keufs, rien que pour ta came ----------
const CEL = {
  shit:   {n: 'Savonnette',   op: 'Lessive',        p: ['Basile Brique', 'h', '👨🏻', 51, 'cel2shit'], l: ['« Ça sent toujours le même parfum, ici. »', '« J’ai compté vos chaises. Il y en a une de plus qu’hier. »', '« Je rêve en marron, maintenant. Merci. »'], s: 'Trois jours de thalasso, savon offert'},
  beuh:   {n: 'Arrosoir',     op: 'Tondeuse',       p: ['Flore Delaplante', 'f', '👩🏼', 44, 'cel5beuh'], l: ['« Joli balcon. Très joli balcon. »', '« Mon ficus est mort. Le vôtre va bien ? »', '« Je tonds. Toute l’année, je tonds. »'], s: 'Un stage de jardinage, avec diplôme'},
  cbd:    {n: 'Tisane',       op: 'Verveine',       p: ['Émile Camomille', 'h', '👨🏼', 58, 'cel5cbd'], l: ['« Vos papiers sont en règle. J’ai vérifié deux fois. »', '« C’est légal, alors ? Tout ? Même ça ? »', '« Je reprendrais bien une tasse. »'], s: 'Une théière en fonte, sincèrement offerte'},
  champi: {n: 'Panier',       op: 'Omelette',       p: ['Sylvain Dubois', 'h', '👨🏻', 49, 'cel_champi'], l: ['« Je les reconnais tous. Sauf les vôtres. »', '« J’ai suivi un sentier. Il parlait. »', '« Ma femme dit que je sens la mousse. »'], s: 'Une randonnée de quatre jours, sans réseau'},
  proto:  {n: 'Ballon',       op: 'Épingle',        p: ['Axel Gonfle', 'h', '👨🏽', 38, 'cel7proto'], l: ['« Encore un anniversaire ? C’est le neuvième cette semaine. »', '« J’ai marché sur un ballon. Toute la rue s’est couchée. »', '« Je n’ai plus ri depuis mars. »'], s: 'Un séjour en montgolfière'},
  ecsta:  {n: 'Confetti',     op: 'Balai',          p: ['Jade Serpentin', 'f', '👩🏽', 36, 'cel_ecsta'], l: ['« J’ai fait onze festivals. En service. »', '« Mon badge brille dans le noir, maintenant. »', '« Vous dansez toujours aussi mal ? »'], s: 'Un festival. De musique de chambre'},
  coke:   {n: 'Flocon',       op: 'Chasse-neige',   p: ['Blanche Givre', 'f', '👩🏻', 46, 'cel6coke'], l: ['« Il neige beaucoup, chez vous. En juillet. »', '« J’ai un mur entier avec votre dos. »', '« L’hiver arrive. C’est moi. »'], s: 'Une semaine au ski, forfaits compris'},
  keta:   {n: 'Poney',        op: 'Grand Galop',    p: ['Édouard Sabot', 'h', '👨🏻‍🦰', 42, 'cel6keta'], l: ['« Mon cheval vous passe le bonjour. »', '« J’ai fouillé onze boîtes. À la douzième, j’ai dansé. »', '« Vos clubs ferment tard. Moi aussi. »'], s: 'Un week-end à la ferme'},
  mmc:    {n: 'Insomnie',     op: 'Gros Dodo',      p: ['Nadège Veille', 'f', '👩🏾', 40, 'cel8mmc'], l: ['« Trois jours que je n’ai pas dormi. À cause de vous. »', '« J’ai commandé. Vous êtes arrivés en douze minutes. »', '« Je note tout. Même quand je dors. Je ne dors pas. »'], s: 'Une cure de sommeil, chambre double'},
  hero:   {n: 'Volets clos',  op: 'Lumière',        p: ['Marthe Silence', 'f', '👵🏻', 60, 'cel1hero'], l: ['« Je connaissais votre client du quatrième. Depuis qu’il était petit. »', '« Je ne crie jamais. Demandez aux autres. »', '« Il en reste onze sur ma liste. Ils étaient trente. »'], s: 'Elle a refusé. Vous avez parlé une heure, quand même'},
  maison: {n: 'Étiquette',    op: 'Grand Mystère',  p: ['Igor Éprouvette', 'h', '👨🏼‍🦳', 53, 'cel7maison'], l: ['« C’est quoi, exactement ? »', '« Le labo a renvoyé l’échantillon. Avec un point d’interrogation. »', '« Je finirai par trouver le nom. Le vrai. »'], s: 'Un congrès de chimie, au bord d’un lac'}
};
const celP = k => { const p = CEL[k].p; return {id: p[4], n: p[0], g: p[1], e: p[2], age: p[3], mood: 42, nrj: 74}; };
const celN = k => 'La cellule ' + CEL[k].n, celT = k => k === 'cbd' ? 'le brigadier' : CEL[k].p[1] === 'f' ? 'la capitaine' : 'le capitaine';
const CELS = ['Elle cherche encore ton nom', 'Elle prend des photos', 'Elle travaille tard', 'Elle prépare quelque chose'];
const celS = v => v < 25 ? 0 : v < 50 ? 1 : v < 80 ? 2 : 3;
function celParts() {
  const s = spe(), up = [], dn = [], add = (l, e, x, v) => { if (v > 0.04) l.push([e, x, v]); }, c = SPE[s.k].ch;
  add(up, '🎯', 'Ton rang', 0.6 * s.lv * c); add(up, '📍', fours().length > 1 ? 'Tes ' + fours().length + ' terrains' : 'Ton terrain', (0.35 + 0.27 * Math.log2(1 + fours().length)) * c); add(up, '🏷️', 'Ta marque, un peu partout', mqRep(s.k) * 0.008 * c);
  add(dn, '🌬️', 'Le temps qui passe', 1.2); if (S.law.rip) add(dn, '📱', 'Le cousin', 0.6); if (S.net.gea.media) add(dn, '📺', 'Ton groupe de médias', 0.4); if (S.pol.r) add(dn, '🎗️', 'Ton écharpe', 0.5 * S.pol.r);
  return {up, dn, d: sum(up, x => x[2]) - sum(dn, x => x[2])};
}
const celW = () => { const s = spe(); return s ? Math.max(0, (s.cel - 50) / 50) : 0; };   // au-dessus de 50, elle nourrit la chaleur et le dossier
const semDrop = () => 16 + spe().cel * 0.18, zitDrop = () => 9 + spe().cel * 0.12;
const semCost = () => Math.max(inf(1200), Math.round((S.net.last ? S.net.last.ca : 0) * 0.05));
const celOk = () => !spe() ? 'Il te faut une spécialité' : spe().cel < 1 ? 'Personne ne te cherche' : true;
const celCut = v => { const s = spe(), a = s.cel; s.cel = clamp(s.cel - v); s.mx = Math.max(s.mx || 0, a); if (s.cel <= 8 && s.mx >= 60) { ach('celnul'); s.mx = 0; } return a - s.cel; };
act('celsem', {l: 'Leur offrir un séminaire', d: () => (spe().cel < 1 ? '' : 'Pression −' + Math.round(Math.min(spe().cel, semDrop())) + '. ') + CEL[spe().k].s, cost: () => semCost(), ok: celOk, f: () => { const k = spe().k; celCut(semDrop()); return ok(k === 'hero' ? 'Elle a refusé l’enveloppe, et gardé le café. En partant, elle a laissé une adresse. C’est un centre de soins.' : pick(['Toute la cellule est partie. Quelqu’un a oublié d’éteindre la machine à café.', 'Ils ont envoyé une carte postale. Tout le monde a signé, même le stagiaire.', 'À leur retour, ils sont bronzés, détendus, et ils ont perdu ton dossier dans le car.'])); }});
act('celzit', {l: 'Un mois sans se montrer', d: () => (spe().cel < 1 ? '' : 'Pression −' + Math.round(Math.min(spe().cel, zitDrop())) + '. ') + 'Un peu moins de clients ce mois-ci', f: () => { const s = spe(); celCut(zitDrop()); for (const f of S.net.fours) f.boost -= 0.07; s.x = clamp(s.x - 1, SPX[s.lv], 100); return ok(pick(['On a retourné la pancarte. Derrière, il y avait écrit « crêperie ».', 'Pas de stickers, pas de musique, pas de file. Un voisin a cru que tu étais mort.']).replace('mort', S.g === 'f' ? 'morte' : 'mort')); }, ok: celOk});
function opModal() {
  const s = spe(), k = s.k, C = CEL[k], n = S.net, p = celP(k), m = Math.max(1, Math.round(fours().length / 4)), z = Math.max(inf(5000), Math.round((n.last ? n.last.ca : 0) * 0.35)), end = v => { s.cel = v; };
  return {id: 'n_op', e: '🔎', p, cat: 'loi', big: true, title: 'Opération ' + C.op, text: `<div class="narr">${face(p, 74)}<p>Six heures du matin, onze camionnettes. ${cap1(celT(k))} ${esc(p.n)} a un gilet neuf et un croissant. « ${k === 'cbd' ? 'C’est légal, je sais. Je voulais juste en faire une, une fois' : 'Depuis le temps que je l’attends, celle-là'}. »</p></div>`, choices: [
    {l: '🚪 Tout le monde rentre', s: m + (m > 1 ? ' terrains fermés' : ' terrain fermé') + ' deux mois', f: () => { for (const f of fours().slice().sort((a, b) => (b.last ? b.last.ca : 0) - (a.last ? a.last.ca : 0)).slice(0, m)) f.closed = Math.max(f.closed, 2); end(34); return ok('Onze camionnettes, zéro client, quarante chaises vides. La photo est quand même très belle.', {dos: 3, stress: 5}); }},
    {l: '📦 Leur laisser l’entrepôt', s: 'Tout ton stock y passe', f: () => { for (const x of PKEYS) n.st[x].kg = 0; end(26); return ok('Tout est aligné sur une table, avec une petite étiquette. On dirait un vide-grenier.', {dos: 2, stress: 3}); }},
    {l: '⚖️ Envoyer les avocats', s: fmt(z), dis: !S.law.av ? 'Il te faut un vrai avocat' : poor(z), f: () => { pay(z); end(42); return ok(law().n + ' a lu le mandat à voix haute. Il manquait une page. La bonne.', {dos: 1}); }}]};
}

// ---------- Chaque mois ----------
function speMonth() {
  const n = S.net; if (!n) return; if (n.speM > 0) n.speM--; const s = spe(); if (!s) return; const k = s.k, jail = S.law.prison > 0;
  if (!canSell(k)) { speStop(true); note('🎯 Plus possible de vendre ' + speQ(k) + ' : tu revends de tout.'); return; }
  n.menu = {[k]: 1};
  // le métier rentre : qualité, terrains ouverts, marque connue
  const on = fours(f => !f.closed && !f.pause).length; let g = on ? 0.9 + clamp((qOf(k) - 45) / 30, -0.6, 1.4) + 0.35 * Math.log2(1 + on) + mqRep(k) / 70 - n.coupe * 0.7 : -0.4; g *= 0.78; if (g > 0) g *= (n.speM > 0 ? 0.5 : 1) * (jail ? 0.6 : 1); s.x = clamp(s.x + g, SPX[s.lv], 100);
  if (s.lv < 4 && s.x >= SPX[s.lv + 1]) speUp();
  // le caractère de chaque came
  if (k === 'champi') S.stress = clamp(S.stress - 2.4); if (k === 'hero') { S.happy = clamp(S.happy - 1.7); for (const p of n.crew) p.loy = clamp(p.loy - 0.45); }
  // le prix que tu as fixé retombe, la secousse passe
  if (s.px && --s.px.t <= 0) { s.px = null; note('📊 Le prix ' + speD(k) + ' redevient normal.'); }
  if (s.sh) { if (--s.sh.t <= 0) { const h = s.sh; s.sh = null; s.sc = S.t; if (h.ty === 'kr' && h.st) { s.px = {v: 1.14, t: 3}; S.mk[k].dem = Math.max(S.mk[k].dem, 1.3); note('📈 Les prix remontent, et tu es ' + (S.g === 'f' ? 'la seule' : 'le seul') + ' à avoir du stock.'); } else note(h.ty === 'pen' ? '📦 Fin de la pénurie ' + deProd(k) + '.' : '📈 Le prix ' + speD(k) + ' remonte.'); } }
  else if (!jail && on && S.t - s.t >= 6 && S.t - s.sc >= 10 && k !== 'maison' && chance(0.075)) {
    const ty = k === 'proto' || k === 'cbd' ? 'kr' : k === 'hero' ? 'pen' : chance(0.5) ? 'pen' : 'kr'; speShock(ty);
    if (brasOn('arg')) { const r = shAuto(bras()); if (n.bd.rep) { n.bd.rep.l.unshift({e: r[0], x: r[1], c: r[2], w: 9}); n.bd.rep.c += r[2]; } } else pushModal(ty === 'pen' ? penModal() : krModal());
  }
  // la cellule
  const a = celS(s.cel); s.cel = clamp(s.cel + (jail ? -2 : celParts().d)); const b = celS(s.cel); if (b > a && b >= 1) note('🔎 ' + celN(k) + ' : ' + CELS[b].charAt(0).toLowerCase() + CELS[b].slice(1) + '.');
  if (s.cel >= 100 && !jail && !Q.some(m => m.big)) { pushModal(opModal()); logm('🔎 Opération ' + CEL[k].op + ' : la cellule débarque.'); }
}
function speUp() {
  const s = spe(), k = s.k; s.lv++; logm('🎯 Nouveau rang : ' + speR(s.lv, k) + '.'); if (s.lv === 2) ach('refer'); if (s.lv === 4) { ach('roispe'); if (k === 'cbd') ach('tisane'); }
  if (s.lv === 1) { fx({resp: 10}); note('🎯 On commence à venir exprès pour ' + speTa(k) + '.'); return; } if (s.lv === 3) { fx({resp: 40}); note('🎯 ' + speR(3, k) + ' : on traverse la région pour ' + speTa(k) + '.'); return; }
  const o = fx({resp: s.lv === 2 ? 24 : 60 + S.grade * 30, happy: 8, N: 3}), K1 = s.lv === 4;
  pushModal({e: K1 ? '👑' : '🏅', cat: 'came', big: true, title: speR(s.lv, k), text: `<div class="mqbig">${speBadge(k, s.lv, 124)}</div><p>${K1 ? 'Une seule chose dans la vie, mais mieux que tout le monde. Il y a une chanson, une rumeur, et un rival qui a plié sa chaise.' : 'Plus personne ne dit « je vais en acheter ». On dit « je vais chez toi ». Certains prennent le train.'}</p><p>${K1 ? '<b>' + (k === 'cbd' ? 'Une recette toute propre' : 'Moitié plus de recette') + '</b>' + (k === 'cbd' ? '' : ' qu’avec une carte complète') + ', des achats 16 % moins chers, et ton prix fait loi.' : '<b>Tu peux fixer les prix</b> : onglet Business, puis Came.'}</p><p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: K1 ? 'Ajuster la couronne' : 'Tenir son rang'}]});
}
// l'argent du CBD arrive propre : pas de lessive, pas de commission
function speClean(R, keep) { if (!speOn('cbd')) return 0; const a = Math.min(Math.max(0, S.sale - keep), 0.65 * R.ca + 0.9 * Math.max(0, R.car - R.carC)); if (a < 1) return 0; S.sale -= a; S.cash += a; return Math.round(a); }

// ---------- Le bras droit ----------
function bdSpe(lim) { const s = spe(); if (!s || s.cel <= Math.max(45, lim)) return; const z = semCost(); if (bdBuyL(z)) { const a = celCut(semDrop() * (0.75 + BR.p.sk * 0.06)); bdSee('🔎', 'Séminaire pour ' + celN(s.k).replace('La', 'la') + ' : pression −' + Math.round(a), z, 5); } }
function bdPx() { const s = spe(); if (s && pxWhy() === false && !s.sh) { pxSet(true); s.px.t = 5; bdSee('📊', 'Le prix ' + speD(s.k) + ' monte de 12 %, et tout le monde suit', 0, 5); } }

// ---------- Ce qu'on voit ----------
// l'insigne : une cocarde à la couleur de la came, avec ses étoiles, et la couronne tout en haut
function speBadge(k, lv, z) {
  const P = PRODS[k], m = S.net && S.net.mq[k], n = 16, pt = (r, i) => { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2; return (50 + r * Math.cos(a)).toFixed(1) + ' ' + (56 + r * Math.sin(a)).toFixed(1); };
  return `<svg class="spb" width="${z}" height="${z}" viewBox="0 0 100 108" role="img" aria-label="${esc(speR(lv, k))}">${lv >= 2 ? `<path d="M31 84l-9 21 11-4 6 6 7-20zM69 84l9 21-11-4-6 6-7-20z" fill="${P.c}"/><path d="M31 84l-9 21 11-4 6 6 7-20zM69 84l9 21-11-4-6 6-7-20z" fill="rgba(0,0,0,.2)"/>` : ''}<path d="M${[...Array(n * 2)].map((_, i) => pt(i % 2 ? 37.500 : 42, i)).join('L')}z" fill="${P.c}"/><circle cx="50" cy="56" r="33" fill="#fffaf2"/><circle cx="50" cy="56" r="33" fill="${P.c}" opacity=".16"/><circle cx="50" cy="56" r="30" fill="none" stroke="${P.c}" stroke-width="1.600" stroke-dasharray="2.500 3"/>${m ? `<circle cx="50" cy="53" r="19" fill="${NET_COLS[m.c]}"/>${logoG(m, 37, 40, 26)}` : `<text x="50" y="66" font-size="31" text-anchor="middle">${P.e}</text>`}${lv ? [...Array(lv)].map((_, i) => `<path transform="translate(${50 + (i - (lv - 1) / 2) * 10.500} 77.500) scale(.42)" d="M0-10l3 6.700 7.200.7-5.400 4.900 1.600 7.200L0 5.800-6.400 9.500l1.600-7.200L-10.200-2.600-3-3.300z" fill="#e2a312"/>`).join('') : ''}${lv >= 4 ? '<path d="M31 17l3-15 10 9 6-11 6 11 10-9 3 15z" fill="#f3b61f" stroke="#b97d06" stroke-width="1.400" stroke-linejoin="round"/><g fill="#d6425c"><circle cx="50" cy="12" r="2.400"/><circle cx="39" cy="13" r="1.700"/><circle cx="61" cy="13" r="1.700"/></g>' : ''}</svg>`;
}
function speHtml() {
  const n = S.net, s = spe(), w = speLock(); if (!n.fours.length) return '';
  if (!s) return card('🎯 Une seule came ?', `<p>Arrête de tout vendre. Choisis-en une, deviens la référence, et on viendra de partout pour la tienne.</p>${n.speM > 0 ? '<p class="mut sm">La carte complète repart doucement : encore ' + n.speM + ' mois.</p>' : ''}<div class="acts">${cAct('spe', '🎯 Choisir ma spécialité', 'Des rangs, un pouvoir par came, et tu fixes les prix', '', w)}</div>`);
  const k = s.k, lv = s.lv, nx = SPX[lv + 1], pc = lv >= 4 ? 100 : clamp((s.x - SPX[lv]) / (nx - SPX[lv]) * 100, 0, 99), P = SPE[k], h = s.sh, m = S.t - s.t;
  return card('🎯 Ta spécialité', `<div class="spe">${speBadge(k, lv, 92)}<div><b>${esc(speR(lv, k))}</b><small>${esc(PRODS[k].n)}${n.mq[k] && k !== 'maison' ? ' « ' + esc(n.mq[k].n) + ' »' : ''}${m > 0 ? ', depuis ' + (m >= 24 ? Math.floor(m / 12) + ' ans' : m + ' mois') : ''}</small><span class="gbar"><i style="width:${Math.max(3, pc)}%;background:${PRODS[k].c}"></i></span><small>${lv >= 4 ? 'Personne au-dessus' : 'Ensuite : ' + esc(speR(lv + 1, k).charAt(0).toLowerCase() + speR(lv + 1, k).slice(1))}</small></div></div>` +
    (h ? `<p class="spa ${h.ty}">${h.ty === 'pen' ? '📦 Pénurie' + (h.ok ? ', mais tes terrains sont servis' : ' : tes terrains tournent à moitié vides') : '📉 Les prix se sont écroulés' + (h.st ? ', tu gardes ton stock au frais' : '')}. Encore ${h.t} mois.</p>` : '') + (n.speM > 0 ? `<p class="spa kr">🔄 Les clients cherchent encore la nouvelle adresse : ${n.speM} mois au ralenti.</p>` : '') +
    (labShort() ? `<p class="spa pen">⚗️ Ton labo ne suit pas : il en sort ${kg(n.prod.labo && n.prod.labo.k === 'maison' ? labKg() : 0)}, il t’en faudrait ${kg(needKg().maison || 0)}. Agrandis-le dans « Ateliers ».</p>` : '') + `<p class="sm">⚡ <b>${P.p}.</b> ${P.x}.</p><p class="spl">${spC('🏷️', 'Prix de vente', speSell(k) - 1, 1)}${spC('📥', 'À l’achat', speBuy(k) - 1, -1)}<span>⭐ Qualité <b>+${NFK.format(1.5 * lv)}</b></span>${lv ? `<span>🚆 <b>${Math.round((1 - 1 / (1 + 0.14 * lv)) * 100)} %</b> de clients venus d’ailleurs</span>` : ''}</p>` +
    `<div class="acts top">${cAct('spepx', '📊 Fixer le prix ' + esc(speD(k)), s.px && s.px.t > 0 ? (s.px.v > 1 ? '📈 Plus cher' : '📉 Prix cassé') + ', encore ' + s.px.t + ' mois' : 'Le faire monter, ou le casser', '', pxWhy())}${cAct('spe', '🔄 Changer de came', 'Tu repars de zéro', n.speN ? fmt(speCost()) : '', w)}</div><button class="alert ${s.cel >= 70 ? 'bad' : ''}" data-a="go" data-go="loi">🔎 ${celN(k)} : pression ${Math.round(s.cel)}<span>›</span></button>`);
}
const spC = (e, l, v, w) => `<span>${e} ${l} <b class="${Math.abs(v) < 0.005 ? '' : v * w > 0 ? 'good' : 'bad'}">${sfmtP(v)}</b></span>`;
const sfmtP = x => { const v = Math.round(x * 100); return v > 0 ? '+' + v + ' %' : v < 0 ? '−' + -v + ' %' : 'normal'; };
function celHtml() {
  const s = spe(); if (!s) return ''; const k = s.k, C = CEL[k], p = celP(k), x = celParts(), nx = clamp(s.cel + x.d), d = Math.round(nx) - Math.round(s.cel), li = (l, g, c) => l.map(q => row(q[0] + ' ' + esc(q[1]), g + String(Math.round(q[2] * 10) / 10).replace('.', ','), c)).join(''), bp = brasOn('law') ? bras() : null;
  return card('🔎 ' + celN(k), `<div class="narr">${face(p, 64)}<p><b>${k === 'cbd' ? 'Brigadier' : 'Capitaine'} ${esc(p.n)}</b><br>${esc(C.l[Math.min(2, celS(s.cel))])}</p></div>${gaugeRow('🔎 Pression', s.cel, true)}<p class="mut sm">Une petite équipe, rien que pour ${esc(speTa(k))}. ${CELS[celS(s.cel)]}. ${s.cel > 50 ? 'Elle nourrit ton dossier et fait monter la chaleur.' : 'Au-dessus de 50, elle nourrit ton dossier.'}</p><div class="trd"><span>Le mois prochain</span><span>🔎 ${d > 0 ? `<b class="bad">+${d}</b>` : d < 0 ? `<b class="good">−${-d}</b>` : '<b>stable</b>'}</span></div>${bp ? `<p class="mut sm">${esc(first(bp))} s’en occupe dès que ça dépasse ${Math.max(45, bdLim())}.</p>` : ''}<details class="det"><summary>Pourquoi ça bouge ?</summary><div class="plan">${li(x.up, '+', 'bad')}${li(x.dn, '−', 'good')}</div></details>` + acts(['celsem', 'celzit']));
}
// la pancarte du hall : une seule ligne, en grand
function speSign(x, y, P) {
  const s = spe(), k = s.k, m = S.net.mq[k];
  return `${s.lv >= 4 ? `<path d="M${x + 14} ${y - 1}l1.500-8 5 4.500 2.500-6 2.500 6 5-4.500 1.500 8z" fill="#f3b61f" stroke="#8a5d05" stroke-width=".7"/>` : ''}<rect x="${x}" y="${y}" width="46" height="45" rx="2.500" fill="#fdfbf4" stroke="#2b2230" stroke-width="1.200"/><rect x="${x + 1}" y="${y + 1}" width="44" height="9.500" rx="1.500" fill="${PRODS[k].c}"/>${T(x + 23, y + 8.200, 6.200, '#fff', s.lv >= 2 ? 'LA RÉFÉRENCE' : 'SPÉCIALITÉ')}${m ? `<circle cx="${x + 23}" cy="${y + 22}" r="9.500" fill="${NET_COLS[m.c]}"/>${logoG(m, x + 16.500, y + 15.500, 13)}` : `<text x="${x + 23}" y="${y + 28}" font-size="16" text-anchor="middle">${PRODS[k].e}</text>`}${T(x + 23, y + 41.500, 9.500, '#2b2230', Math.round(sellPrice(k) * (P || 1)) + ' €')}`;
}
