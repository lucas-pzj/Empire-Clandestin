'use strict';
// ===================== LA CAME EN GRAND : clients, habitués, marques, serre, labo, convois =====================
// L'équipe s'occupe du quotidien. Toi, tu décides.

// ---------- Les clients et leurs goûts ----------
// like = ce qu'ils aiment, px = sensibles au prix, q = sensibles à la qualité
const SEG = {
  etud:  {n: 'Étudiants',     e: '🎓', like: ['shit', 'cbd', 'champi', 'beuh'],          px: 1.5, q: 0.6, d: 'Fauchés, nombreux, bavards.'},
  fetar: {n: 'Fêtards',       e: '🪩', like: ['ecsta', 'proto', 'mmc', 'keta'],          px: 0.7, q: 0.9, d: 'Ils vivent la nuit et dorment le lundi.'},
  cadre: {n: 'Costards',      e: '👔', like: ['coke', 'beuh', 'maison'],                 px: 0.3, q: 1.6, d: 'Ils paient sans regarder. Sauf si c’est mauvais.'},
  nuit:  {n: 'Gens de nuit',  e: '🌙', like: ['shit', 'coke', 'mmc'],                    px: 1.1, q: 0.7, d: 'Cuisiniers, chauffeurs, vigiles. Toujours pressés.'},
  arti:  {n: 'Artistes',      e: '🎨', like: ['beuh', 'champi', 'maison', 'keta'],       px: 1,   q: 1.2, d: 'Ils paient en retard, et avec un poème.'},
  vieux: {n: 'Les anciens',   e: '🪑', like: ['shit', 'beuh', 'cbd', 'hero'],            px: 0.9, q: 0.8, d: 'Là avant toi, là après toi.'}
};
const SKEYS = Object.keys(SEG);
const newSeg = () => { const o = {}; for (const k of ['etud', 'fetar', 'cadre', 'nuit', 'arti', 'vieux']) o[k] = 50; return o; };
const canSell = k => PRODS[k].r <= S.grade && (k !== 'maison' || !!(S.net.house && S.net.house.ok));
// un segment content fait grimper la demande de ce qu'il aime, un segment vexé la fait baisser
const tasteMul = k => { const l = SKEYS.filter(s => SEG[s].like.includes(k)); return (l.length ? 0.86 + 0.28 * avg(l.map(s => S.net.seg[s])) / 100 : 1) * (1 + mqRep(k) * 0.0012); };
const qOf = k => clamp(S.net.st[k].q + COUPES[S.net.coupe].q + speQl(k), 4, 99);
function segTarget(s) {
  const n = S.net, G1 = SEG[s], av = G1.like.filter(canSell), on = av.filter(k => n.menu[k]); if (!on.length) return 22;
  return clamp(50 + (1 - n.P) * 62 * G1.px + (avg(on.map(qOf)) - 62) * 0.42 * G1.q + ((spe() ? 1 : on.length / av.length) - 0.55) * 34 + avg(on.map(mqRep)) * 0.14 + (avg(fours().map(f => f.R)) - 3.6) * 8, 3, 97);
}
// « du shit », « de la beuh », « de l’ecsta », « des champis »
const duP = k => k === 'maison' ? 'ta création' : k === 'champi' ? 'des champis' : /^[aeiouhé]/i.test(pn(k)) ? 'de l’' + pn(k) : ['beuh', 'coke', 'keta', 'mmc'].includes(k) ? 'de la ' + pn(k) : 'du ' + pn(k);
function segSay(s) {
  const n = S.net, G1 = SEG[s], v = n.seg[s], miss = spe() ? null : G1.like.filter(k => canSell(k) && !n.menu[k])[0], on = G1.like.filter(k => canSell(k) && n.menu[k]);
  if (!on.length) return spe() ? 'Pas leur came' : 'Rien pour eux sur ta carte'; if (miss) return 'Réclament ' + duP(miss);
  if (n.P > 1.1 && G1.px >= 1) return 'Trouvent ça trop cher'; if (avg(on.map(qOf)) < 52) return 'Trouvent que ça a baissé'; return v > 72 ? 'Ne vont nulle part ailleurs' : v > 45 ? 'Viennent quand ils passent' : 'Regardent chez le voisin';
}
function segModal(s) {
  const n = S.net, G1 = SEG[s], v = n.seg[s], c = inf(350 + 900 * S.grade * S.grade), used = S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used.seg ? 'Un seul geste par mois' : false, miss = spe() ? [] : G1.like.filter(k => canSell(k) && !n.menu[k]);
  return {e: G1.e, cat: 'came', title: G1.n, text: `<p>${esc(G1.d)}</p>${gaugeRow('💛 Fidélité', v)}<div class="plan">${row('Ils aiment', G1.like.filter(k => k !== 'maison' || n.house).map(k => PRODS[k].e + ' ' + esc(PRODS[k].n)).join(', '))}${row('En ce moment', esc(segSay(s)))}${row('Le prix', G1.px >= 1.2 ? 'Très sensibles' : G1.px >= 0.8 ? 'Sensibles' : 'Ils s’en fichent')}${row('La qualité', G1.q >= 1.2 ? 'Très exigeants' : G1.q >= 0.8 ? 'Exigeants' : 'Pas regardants')}</div>`, choices: [
    ...miss.slice(0, 2).map(k => ({l: '➕ Ajouter à la carte : ' + PRODS[k].e + ' ' + PRODS[k].n, s: 'L’équipe s’occupe du ravitaillement', f: () => { n.menu[k] = 1; n.seg[s] = clamp(v + 4); return PRODS[k].n + ' : sur la carte dès ce mois-ci.'; }})),
    {l: '🎁 Un geste pour eux', s: fmt(c) + ' · fidélité ++', dis: used || poor(c), f: () => { S.used.seg = 1; pay(c); n.seg[s] = clamp(v + 15); return ok({etud: 'Soirée « rends ta copie » : tarif réduit sur présentation d’un livre. N’importe quel livre.', fetar: 'Bouchons d’oreilles et bouteilles d’eau offerts. Les pompiers t’ont mis cinq étoiles.', cadre: 'Une carte de visite noire. Il n’y a rien écrit dessus. Ils adorent.', nuit: 'Ouvert jusqu’à 6 h, avec du café. Un vigile a pleuré.', arti: 'Tu as acheté un tableau. Tu ne sais pas dans quel sens l’accrocher.', vieux: 'Des chaises avec un dossier. Et un coussin. Ils ne partent plus.'}[s], {resp: 1}); }},
    F0]};
}

// ---------- Les habitués : des gens, pas des chiffres ----------
const HABT = {etud: ['L3 de droit, deuxième tentative', 'prépare un master de socio'], fetar: ['connaît tous les DJ, aucun matin', 'a une collection de bracelets de festival'], cadre: ['[consultant/consultante], dort dans les trains', '[avocat/avocate], trois téléphones'], nuit: ['en cuisine jusqu’à 2 h', '[chauffeur/chauffeuse] de nuit, 5 étoiles'], arti: ['peint des chevaux bleus', 'écrit un roman depuis onze ans'], vieux: ['[ancien boxeur/ancienne boxeuse], mains en or', 'a connu le quartier avec des vaches']};
const habW = v => v > 74 ? 'Va bien' : v > 54 ? 'Ça va' : v > 36 ? 'Glisse un peu' : v > 18 ? 'Va mal' : 'Est en danger';
function newHab() {
  const n = S.net, on = PKEYS.filter(k => n.menu[k] && k !== 'cbd'); if (!on.length) return; const s = pick(SKEYS.filter(x => SEG[x].like.some(k => on.includes(k))) || SKEYS); if (!s) return;
  const k = pick(SEG[s].like.filter(x => on.includes(x))), p = mkPerson('hab', {age: s === 'vieux' ? ri(52, 70) : ri(21, 41)}); delete S.ppl[p.id];
  n.hab.push({id: p.id, n: p.n, g: p.g, e: p.e, age: p.age, s, k, d: G(p, pick(HABT[s])), et: ri(68, 86), t: S.t, lim: 0}); note('🧍 Un nouvel habitué : ' + first(p) + '.');
}
const habP = h => Object.assign({mood: h.et, nrj: h.et < 40 ? 15 : 70}, h);
function habModal(id) {
  const n = S.net, h = n && n.hab.find(x => x.id === id); if (!h) return null; const p = habP(h), used = S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used['hb' + id] ? 'Déjà fait ce mois-ci' : false, go = fn => () => { S.used['hb' + id] = 1; const r = fn(); return typeof r === 'string' ? G(p, r) : r; }, c = inf(900 + 700 * S.grade);
  return {e: '🧍', p, cat: 'life', title: h.n, text: `<div class="narr">${face(p, 66)}<p><b>${esc(first(p))}</b>, ${h.age} ans, ${esc(h.d)}.<br>Prend ${PRODS[h.k].e} ${esc(PRODS[h.k].n)} chez toi depuis ${S.t - h.t < 1 ? 'ce mois-ci' : S.t - h.t + ' mois'}.</p></div>${gaugeRow('🧡 Son état', h.et)}<p class="mut sm">${esc(habW(h.et))}.${h.lim ? ' Tu lui en vends moins.' : ''} ${h.et < 45 ? esc(G(p, pick(['{p} a maigri. Ses mains aussi.', '{p} vient trois fois par semaine, maintenant.', 'Hier, {p} t’a demandé un crédit. En regardant ses chaussures.']))) : ''}</p>`, choices: [
    {l: '💬 Prendre de ses nouvelles', s: 'Gratuit', dis: used, f: go(() => { h.et = clamp(h.et + 5); return okp(p, pick(['« Personne me demande jamais ça, ici. » {p} reste vingt minutes de plus.', 'Vous avez parlé d’autre chose. Ça faisait longtemps, pour vous deux.', '« Ça va. » Un silence. « Non, ça va pas trop, en fait. »']), {happy: 2}); })},
    {l: h.lim ? '↩️ Lui revendre comme avant' : '✋ Lui en vendre moins', s: h.lim ? '' : 'Un peu d’argent en moins, sa santé remonte doucement', dis: used, f: go(() => { h.lim = h.lim ? 0 : 1; return h.lim ? '{p} râle. Puis hoche la tête.' : '{p} te remercie. Tu n’aimes pas ce merci.'; })},
    {l: '🤝 L’accompagner vers des gens dont c’est le métier', s: fmt(c) + ' · tu perds un client', dis: used || poor(c), f: go(() => {
      pay(c); if (chance(0.5 + (h.et < 40 ? 0.1 : 0.22) + (h.lim ? 0.1 : 0))) { n.hab = n.hab.filter(x => x !== h); ach('client'); stat('sorti'); logm('🧡 ' + h.n + ' s’en sort.'); return okp(p, 'Tu l’as [conduit/conduite] jusqu’à la porte de l’association. Trois mois plus tard, une carte postale : « 94 jours. Merci. Je reviendrai pas. »', {happy: 14, stress: -5, resp: 2}); }
      h.et = clamp(h.et + 12); return okp(p, '{p} a tenu neuf jours. C’est neuf jours de plus que la dernière fois. On réessaiera.', {happy: 2}); })},
    F0]};
}
function habCrisis(h) {
  const p = habP(h), X = (t, o) => okp(p, t, o);
  return {id: 'n_hab', e: '🕯️', p, cat: 'life', title: first(p) + ' ne répond plus', text: `<div class="narr">${face(p, 62, {mood: 15})}<p>${G(p, 'Trois jours sans voir {p}. Un copain dit que ses volets sont fermés. Il a dit ça comme on dit autre chose.')}</p></div>`, choices: [
    {l: 'Y aller, et appeler les secours', f: () => { S.net.hab = S.net.hab.filter(x => x !== h); if (chance(0.82)) { ach('samu'); logm('🚑 ' + h.n + ' : retrouvé' + (h.g === 'f' ? 'e' : '') + ' à temps.'); return X('[Allongé/Allongée] dans la cuisine, [glacé/glacée], [vivant/vivante]. Tu es <resté/restée> jusqu’à l’hôpital. {p} ne reviendra pas chez toi. Tant mieux.', {happy: 4, stress: 10, dos: 4}); } logm('🕯️ ' + h.n + ' est mort' + (h.g === 'f' ? 'e' : '') + '.'); stat('perdu'); return X('Tu es <arrivé/arrivée> trop tard. Sur la table, il y avait ta carte de fidélité. Il manquait un tampon.', {happy: -24, stress: 20, dos: 5}); }},
    {l: 'Envoyer quelqu’un voir', f: () => { S.net.hab = S.net.hab.filter(x => x !== h); if (chance(0.5)) return X('Ton gars a appelé le 15 depuis le palier. {p} est à l’hôpital. Quelqu’un d’autre lui tient la main.', {happy: -6, stress: 6}); logm('🕯️ ' + h.n + ' est mort' + (h.g === 'f' ? 'e' : '') + '.'); stat('perdu'); return X('Ton gars est revenu sans parler. Il a rendu sa sacoche le soir même.', {happy: -20, stress: 14, loy: -5}); }},
    {l: '« Il a dû changer de quartier »'.replace('Il', h.g === 'f' ? 'Elle' : 'Il'), f: () => { S.net.hab = S.net.hab.filter(x => x !== h); logm('🕯️ ' + h.n + ' est mort' + (h.g === 'f' ? 'e' : '') + '.'); stat('perdu'); return X('Il y a eu des fleurs contre le hall, et une photo. Tout le monde sait à qui {p} achetait.', {happy: -28, stress: 18, heat: 8, resp: -8, dos: 5}); }}]};
}

// ---------- Les marques ----------
const LOGOS = {
  eclair: '<path d="M13.500 2L5 13.500h5.500L9 22l9.500-12.500H13z"/>', couronne: '<path d="M3 8l5 4 4-8 4 8 5-4-2 11H5z"/><rect x="5" y="20" width="14" height="2" rx="1"/>',
  oeil: '<path d="M2 12q10-11 20 0-10 11-20 0z"/><circle cx="12" cy="12" r="4" fill="var(--lc,#222)"/><circle cx="13.500" cy="10.500" r="1.300"/>', de: '<rect x="4" y="4" width="16" height="16" rx="4"/><g fill="var(--lc,#222)"><circle cx="8.500" cy="8.500" r="1.700"/><circle cx="15.500" cy="8.500" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8.500" cy="15.500" r="1.700"/><circle cx="15.500" cy="15.500" r="1.700"/></g>',
  flamme: '<path d="M12 2q7 6 6 13a6 6 0 0 1-12 0q0-4 3-6 0 3 2 3 2-4 1-10z"/>', lune: '<path d="M15 2.500a10 10 0 1 0 6 14.500A8.500 8.500 0 0 1 15 2.500z"/><path d="M18 5l.9 2 2 .3-1.500 1.400.4 2-1.800-1-1.800 1 .4-2-1.500-1.400 2-.3z"/>',
  cactus: '<path d="M10 22V5a2 2 0 0 1 4 0v9h2V9a1.700 1.700 0 0 1 3.400 0v5.500q0 3-3 3H14V22zM10 15H7.600q-3 0-3-3V8.500a1.700 1.700 0 0 1 3.400 0V12h2z"/>', fantome: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.400-2-2.300 2L12 19l-2.300 2-2.300-2z"/><circle cx="9.500" cy="10" r="1.500" fill="var(--lc,#222)"/><circle cx="14.500" cy="10" r="1.500" fill="var(--lc,#222)"/>',
  diamant: '<path d="M7 4h10l5 6-10 11L2 10z"/><path d="M2 10h20M8.500 10L12 21l3.500-11L12 4z" fill="none" stroke="var(--lc,#222)" stroke-width="1.200"/>', etoile: '<path d="M12 2l3 6.700 7.200.7-5.400 4.900 1.600 7.200L12 17.800 5.600 21.500l1.600-7.200L1.800 9.400 9 8.700z"/>',
  poisson: '<path d="M2 12q7-9 14-2l5-4v12l-5-4q-7 7-14-2z"/><circle cx="7" cy="11" r="1.300" fill="var(--lc,#222)"/>', tour: '<path d="M7 22V4h10v18z"/><g fill="var(--lc,#222)"><rect x="9" y="7" width="2" height="2.500"/><rect x="13" y="7" width="2" height="2.500"/><rect x="9" y="11.500" width="2" height="2.500"/><rect x="13" y="11.500" width="2" height="2.500"/><rect x="11" y="17" width="2" height="5"/></g>'
};
const LKEYS = Object.keys(LOGOS);
const logoG = (m, x, y, z) => `<g transform="translate(${x} ${y}) scale(${(z / 24).toFixed(3)})" fill="#fff" style="--lc:${NET_COLS[m.c]}">${LOGOS[m.lo] || LOGOS.eclair}</g>`;
const logoS = (m, z) => `<svg class="logo" width="${z}" height="${z}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="${NET_COLS[m.c]}"/><circle cx="24" cy="24" r="21" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.500"/>${logoG(m, 9, 9, 30)}</svg>`;
const mqRep = k => S && S.net && S.net.mq && S.net.mq[k] ? S.net.mq[k].rep : 0;
const mqTop = () => { const n = S.net, l = n ? Object.keys(n.mq) : []; if (spe() && n.mq[spe().k]) return n.mq[spe().k]; return l.length ? n.mq[l.sort((a, b) => n.mq[b].rep - n.mq[a].rep)[0]] : null; };
const mqMax = () => 1 + S.grade, mqN = () => Object.keys(S.net.mq).filter(k => !spe() || S.net.menu[k]).length;   // les marques qui dorment ne prennent pas la place
const mqCost = () => inf([700, 2600, 9000, 30000, 110000, 320000, 900000][S.grade]);
const mqW = v => v < 15 ? 'Inconnue' : v < 32 ? 'On en parle un peu' : v < 52 ? 'Connue dans le quartier' : v < 72 ? 'Connue dans toute la ville' : v < 88 ? 'Tout le monde la demande' : 'Une légende';
const MQN = ['Minuit Bleu', 'La Daronne', 'Béton Doux', 'Grand Huit', 'Satellite', 'Caviar du Bloc', 'Dernier Métro', 'Piscine Municipale', 'Vendredi Soir', 'Ticket d’Or', 'Septième Étage', 'Coton Noir', 'Zéro Pluie', 'Tante Rosa', 'Pleine Lucarne', 'Sieste Royale'];
let MQD = {};
function mqPick() {
  const n = S.net, l = PKEYS.filter(k => n.menu[k] && canSell(k) && !n.mq[k]);
  return {e: '🏷️', cat: 'came', title: 'Une marque pour quoi ?', text: l.length ? '<p class="mut">Un nom et un logo sur un produit de ta carte. Plus elle est connue, plus elle se vend, et plus elle se vend cher.</p>' : '<p>Tous tes produits ont déjà leur marque.</p>', choices: l.map(k => ({l: PRODS[k].e + ' ' + PRODS[k].n, s: 'Qualité ' + Math.round(qOf(k)) + (qOf(k) < 55 ? ' · trop juste pour se faire un nom' : ''), f: () => { MQD = {k, n: pick(MQN.filter(x => !Object.values(n.mq).some(m => m.n === x))), lo: pick(LKEYS), c: n.color}; return mqForm(); }})).concat([F0])};
}
const mqGrid = () => `<p class="fld">Le logo</p><div class="lgrid">${LKEYS.map(l => `<button data-a="mqd" data-k="lo" data-v="${l}" class="${MQD.lo === l ? 'on' : ''}" aria-pressed="${MQD.lo === l}" aria-label="Logo ${l}">${logoS({lo: l, c: MQD.c}, 46)}</button>`).join('')}</div><p class="fld">La couleur</p><div class="cgrid">${Object.keys(NET_COLS).map(c => `<button data-a="mqd" data-k="c" data-v="${c}" class="${MQD.c === c ? 'on' : ''}" aria-pressed="${MQD.c === c}" aria-label="${c}" style="background:${NET_COLS[c]}"></button>`).join('')}</div>`;
function mqForm() {
  const c = MQD.ed || MQD.house ? 0 : mqCost(), n = S.net;
  return {e: '🏷️', cat: 'came', title: MQD.house ? 'Ta création' : MQD.ed ? 'Changer le logo' : 'Ta marque', re: mqForm, text: `<div class="mqbig">${logoS(MQD, 92)}</div><label class="fld">Son nom<input type="text" data-k="name" maxlength="18" value="${esc(MQD.n)}" autocomplete="off"></label>${mqGrid()}`, choices: [
    {l: MQD.house ? 'Continuer' : MQD.ed ? 'Valider' : 'Lancer la marque', s: c ? fmt(c) : '', dis: c ? poor(c) : false, f: v => {
      const nm = String((v && v.name) || MQD.n || '').trim().slice(0, 18) || pick(MQN); if (MQD.house) { MQD.n = nm; return houseAmb(); }
      if (MQD.ed) { const m = n.mq[MQD.k]; Object.assign(m, {n: nm, lo: MQD.lo, c: MQD.c, fk: null}); m.rep = clamp(m.rep - 8); return 'Nouveau visuel. Les anciens stickers valent déjà cher.'; }
      pay(c); n.mq[MQD.k] = {n: nm, lo: MQD.lo, c: MQD.c, rep: 8, t: S.t, fk: null, ed: 0}; ach('marque'); stat('marque'); logm('🏷️ Nouvelle marque : « ' + nm + ' ».'); return ok('« ' + nm + ' » est sur toutes les lèvres. Enfin, sur trois lèvres. Ça commence.', {resp: 4, N: 0.8}); }},
    {l: 'Annuler'}]};
}
function mqModal(k) {
  const n = S.net, m = n.mq[k]; if (!m) return null; const jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, used = jail || (S.used['mq' + k] ? 'Déjà fait ce mois-ci' : false), c = Math.round(mqCost() * 0.55), ch = [];
  if (m.fk) ch.push({l: '🔎 S’occuper des copies', s: 'Quelqu’un vend une fausse « ' + m.n + ' »', dis: jail, f: () => fakeModal(k)});
  ch.push({l: '🎽 Stickers, t-shirts, cagnotte', s: fmt(c) + ' · renommée +, chaleur +', dis: used || poor(c), f: () => { S.used['mq' + k] = 1; pay(c); m.rep = clamp(m.rep + 7); return ok(pick(['Ta mère porte le t-shirt. Elle croit que c’est une marque de lessive.', 'Des stickers jusque sur la voiture de Vasseur. Personne ne sait qui.', 'Le bonnet est en rupture. Quelqu’un le revend 80 €.']), {heat: 3, dos: 0.5, N: 0.6}); }},
    {l: '✨ Une édition limitée', s: fmt(c * 0.7) + ' · un mois de folie, si la qualité suit', dis: used || poor(c * 0.7), f: () => { S.used['mq' + k] = 1; pay(c * 0.7); const q = qOf(k); if (q >= 62) { m.rep = clamp(m.rep + 9); for (const f of n.fours) f.boost += 0.08; return ok('Emballage doré, numéroté. Des gens ont dormi sur place. Sur TON canapé.'.replace('Sur TON canapé', n.fours.some(f => f.dec.canape) ? 'Sur TON canapé' : 'Par terre'), {resp: 4, heat: 3}); } m.rep = clamp(m.rep - 5); return ok('L’emballage était très beau. Dedans, c’était comme d’habitude, en moins bien. Ça s’est su.', {heat: 2}); }},
    {l: '🖌️ Changer le nom ou le logo', s: 'Gratuit · renommée −8', dis: jail, f: () => { MQD = {k, n: m.n, lo: m.lo, c: m.c, ed: 1}; return mqForm(); }});
  if (k !== 'maison') ch.push({l: '🗑️ Arrêter la marque', dis: jail, f: () => { delete n.mq[k]; return 'Fin de « ' + m.n + ' ». Quelqu’un a gardé le dernier sticker.'; }});
  return {e: PRODS[k].e, cat: 'came', title: '« ' + m.n + ' »', text: `<div class="mqbig">${logoS(m, 92)}</div>${gaugeRow('📣 Renommée', m.rep)}<div class="plan">${row('Produit', PRODS[k].e + ' ' + esc(PRODS[k].n))}${row('Réputation', esc(mqW(m.rep)))}${row('Qualité vendue', Math.round(qOf(k)) + '/100')}${row('Prix de vente', '+' + Math.round(m.rep * 0.16) + ' %')}${row('Clients', '+' + Math.round(m.rep * 0.12) + ' %')}</div><p class="mut sm">La renommée suit la qualité et la note de tes terrains. Trop couper la fait fondre. Vasseur, elle, collectionne les logos.</p>`, choices: ch.concat([F0])};
}
function fakeModal(k) {
  const n = S.net, m = n.mq[k]; if (!m || !m.fk) return null; const g = m.fk.g, G1 = GANGS[g], c = Math.round(mqCost() * 0.6), end = () => { m.fk = null; };
  return {e: '🏷️', cat: 'came', title: 'Une fausse « ' + m.n + ' »', text: `<div class="duo row">${logoS(m, 70)}<span class="fkl">${logoS({lo: m.lo, c: m.c === 'gris' ? 'orange' : 'gris'}, 70)}</span></div><p>Même nom, même logo, à un détail près : le leur est à l’envers. Et ce qu’il y a dedans est infect. Ça vient ${/^les /.test(G1.c) ? 'des ' + esc(G1.c.slice(4)) : /^le /.test(G1.c) ? 'du ' + esc(G1.c.slice(3)) : 'de ' + esc(G1.c)}.</p>`, choices: [
    {l: '🥊 Aller voir l’imprimeur', s: 'Avec tes gros bras', dis: crewOf('secu').length ? false : 'Il te faut un gros bras', f: () => { if (chance(0.45 + pow('secu') * 0.09)) { end(); m.rep = clamp(m.rep + 4); return ok('Trois imprimantes à la benne. L’imprimeur t’a fait tes prochains stickers gratuitement.', {resp: 9, heat: 3}); } return ok('Mauvais imprimeur. Il faisait des faire-part. Vous avez pris des dragées pour vous excuser.', {resp: -2, stress: 3}); }},
    {l: '🤝 En parler à leur chef', dis: S.gangs[g].war ? 'Vous êtes en guerre' : false, f: () => { if (chance(0.35 + S.malin / 260 + S.gangs[g].rel / 260)) { end(); return ok('« C’est un hommage. » Il a arrêté l’hommage.', {malin: 1}); } S.gangs[g].rel = clamp(S.gangs[g].rel - 6); return ok('« Prouve-le. » Il portait le t-shirt.', {stress: 3}); }},
    {l: '🔖 Ajouter un hologramme', s: fmt(c) + ' · réglé pour de bon', dis: poor(c), f: () => { pay(c); end(); m.rep = clamp(m.rep + 3); return 'Un petit reflet argenté. Même les faux-monnayeurs ont applaudi.'; }},
    {l: 'Laisser couler', s: 'La renommée baisse chaque mois', f: () => 'Il paraît qu’être copié, c’est flatteur. Il paraît.'}]};
}

// ---------- La serre et le labo ----------
// p prix de chaque niveau, cap kilos par mois ; aucun détail de fabrication : c'est un jeu de gestion
const ATEL = {
  serre: {n: 'La serre', e: '🌱', r: 1, ks: ['beuh', 'cbd', 'champi'], p: [42000, 120000, 400000, 1400000, 4800000], cap: [2.5, 9, 30, 100, 320], d: 'Des plantes, un arrosoir et une radio qui ne s’éteint jamais.', nv: ['Un fond de garage', 'Un vieux hangar', 'Une serre de maraîcher', 'Un domaine agricole', 'Une exploitation modèle']},
  labo:  {n: 'Le labo',  e: '⚗️', r: 2, ks: ['ecsta', 'mmc', 'keta', 'maison'], p: [65000, 200000, 650000, 2100000, 7000000], cap: [1.5, 5, 17, 55, 180], d: 'Une blouse, des bocaux, et trop d’étiquettes « ne pas toucher ».', nv: ['Une arrière-cuisine', 'Un ancien pressing', 'Une usine de confiture', 'Un vrai laboratoire', 'Un institut très privé']}
};
const atelValue = () => S.net && S.net.prod ? sum(['serre', 'labo'], a => S.net.prod[a] ? sum(ATEL[a].p.slice(0, S.net.prod[a].lv)) * 0.5 * S.eco.infl : 0) : 0;
const atelK = a => ATEL[a].ks.filter(canSell);
const atelQ = a => { const x = S.net.prod[a]; return clamp(58 + x.lv * 4 + best('atel') * 5 + (x.et - 70) * 0.25, 30, 97); };
const atelFee = a => inf(ATEL[a].p[S.net.prod[a].lv - 1] * 0.016);
const PRC = 0.42;   // coût d'un kilo fait maison, par rapport au prix du marché
function prodMonth() {
  const n = S.net; if (!n || !n.prod) return 0; let cost = 0; const ch = pow('atel'), need = n.prod.serre || n.prod.labo ? needKg() : null;
  for (const a of ['serre', 'labo']) {
    const x = n.prod[a]; if (!x) continue; cost += atelFee(a); x.out = 0; x.et = clamp(x.et - rnd(2, 7) - x.lv * 0.4 + ch * 2.2);
    if (ch && x.et < 55) { const c = inf(ATEL[a].p[x.lv - 1] * 0.03); if (S.sale > c * 3) { S.sale -= c; x.et = clamp(x.et + 28); } }
    if (x.stop > 0) { x.stop--; if (!x.stop) note(ATEL[a].e + ' ' + ATEL[a].n + ' repart.'); continue; }
    if (x.et < 30 && chance(0.35)) { x.stop = 1; note(ATEL[a].e + ' Panne : ' + ATEL[a].n.toLowerCase() + ' est à l’arrêt un mois.'); continue; }
    if (!atelK(a).includes(x.k)) x.k = atelK(a)[0] || ATEL[a].ks[0]; if (!canSell(x.k)) continue;
    const cap = ATEL[a].cap[x.lv - 1] * speAt(a, x.k) * (0.55 + 0.45 * x.et / 100) * (S.law.prison > 0 ? 0.85 : 1), q = Math.max(0, Math.min(cap, Math.max(0, need[x.k] * 1.6 - n.st[x.k].kg), stashCap() - stashKg()));
    if (q > 0.001) { const c = prodCost(x.k) * PRC * q; addStock(x.k, q, atelQ(a), c); cost += c; x.out = q; x.tot = (x.tot || 0) + q; }
  }
  return cost;
}
// ce qu'un mois d'atelier fait gagner par rapport aux fournisseurs
const atelGain = a => { const x = S.net.prod[a]; return x && x.out ? x.out * buyPrice(x.k) * (1 - PRC) - atelFee(a) : 0; };
function atelBuy(a) {
  const D = ATEL[a], c = inf(D.p[0]);
  return {e: D.e, cat: 'came', title: D.n, text: `<div class="uscene">${atelScene(a, 1)}</div><p>${esc(D.d)}</p><p class="mut sm">Ce que tu fais toi-même te coûte moitié moins cher que chez un fournisseur. L’équipe gère. Un chef d’atelier améliore la qualité et évite les pannes. Et si Vasseur tombe dessus, ça fait mal.</p>`, choices: [
    {l: 'L’ouvrir', s: fmt(c) + ' · ' + D.nv[0].toLowerCase(), dis: S.grade < D.r ? 'Il faut être ' + RG[D.r].n.toLowerCase() : S.law.prison > 0 ? 'Impossible depuis ta cellule' : poor(c), f: () => { pay(c); S.net.prod[a] = {lv: 1, k: atelK(a)[0], et: 82, dis: 0, stop: 0, out: 0, tot: 0, t: S.t}; ach('atelier'); logm(D.e + ' ' + D.n + ' ouvre : ' + D.nv[0].toLowerCase() + '.'); return ok(a === 'serre' ? 'Première pousse. Tout le monde s’est penché dessus. Quelqu’un lui a donné un prénom.' : 'Première étiquette collée. À l’envers. Tout le monde a mis des gants, même pour le café.', {resp: 10, dos: 2}); }}, F0]};
}
function atelModal(a) {
  const n = S.net, x = n.prod[a], D = ATEL[a]; if (!x) return atelBuy(a);
  const jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, up = inf(D.p[x.lv] || 0), fix = inf(D.p[x.lv - 1] * 0.05), dc = inf(D.p[0] * 0.5 * Math.pow(3, x.dis) * (1 + x.lv * 0.4)), ks = atelK(a), ch = [];
  if (x.lv < 5) ch.push({l: '⬆️ Agrandir : ' + D.nv[x.lv].toLowerCase(), s: fmt(up) + ' · jusqu’à ' + kg(D.cap[x.lv]) + ' par mois', dis: jail || (S.grade < D.r + Math.max(0, x.lv - 1) ? 'Il faut être ' + RG[Math.min(6, D.r + x.lv - 1)].n.toLowerCase() : poor(up)), f: () => { pay(up); x.lv++; x.et = 90; logm(D.e + ' ' + D.n + ' s’agrandit : ' + D.nv[x.lv - 1].toLowerCase() + '.'); return ok('On a poussé les murs. Littéralement. Il y avait un voisin.', {resp: 8 + x.lv * 4, dos: 1.5}); }});
  ch.push({l: '🔧 Tout remettre en état', s: fmt(fix) + ' · moins de pannes, meilleure qualité', dis: jail || (S.used['at' + a] ? 'Déjà fait ce mois-ci' : x.et > 92 ? 'Tout brille déjà' : poor(fix)), f: () => { S.used['at' + a] = 1; pay(fix); x.et = clamp(x.et + 35); x.stop = 0; return pick(['Révisé, graissé, rebranché. La radio aussi.', 'On a retrouvé un sandwich de mars. On ne sait pas de quelle année.']); }},
    {l: '🤫 Plus discret', s: x.dis >= 3 ? '' : fmt(dc) + ' · descentes −', dis: jail || (x.dis >= 3 ? 'On passe devant sans le voir' : poor(dc)), f: () => { pay(dc); x.dis++; return ['Une pancarte « Fermé pour travaux ». Depuis, personne ne regarde.', 'Un faux club de scrabble au rez-de-chaussée. Il a 40 membres.', 'Même toi, tu as mis dix minutes à retrouver l’entrée.'][x.dis - 1]; }});
  if (a === 'labo') ch.push(n.house ? {l: '✨ « ' + n.house.n + ' »', s: n.house.ok ? 'Ta création est prête' : 'Encore ' + n.house.t + ' mois de mise au point', dis: n.house.ok ? false : ' ', f: () => mqModal('maison')} : {l: '✨ Créer ton propre produit', s: x.lv < 2 ? '' : fmt(houseCost()) + ' · 3 mois de mise au point', dis: jail || (x.lv < 2 ? 'Il te faut un labo de niveau 2' : poor(houseCost())), f: () => { MQD = {k: 'maison', house: 1, n: pick(['Comète', 'Aurore', 'Nébuleuse', 'Marée Haute', 'Velours', 'Septembre', 'Tapis Volant']), lo: pick(LKEYS), c: n.color}; return mqForm(); }});
  ch.push({l: '🚪 Fermer définitivement', s: 'Tu récupères ' + fmt(sum(D.p.slice(0, x.lv)) * 0.3 * S.eco.infl), dis: jail, f: () => ({e: D.e, cat: 'came', title: 'Tout démonter ?', text: '<p>Tu gardes la moitié du matériel, et zéro trace.</p>', choices: [{l: 'Oui, on ferme', f: () => { const v = Math.round(sum(D.p.slice(0, x.lv)) * 0.3 * S.eco.infl); S.sale += v; n.prod[a] = null; return 'Tout est parti dans trois camions. +' + fmt(v) + '.'; }}, {l: 'Non, on garde'}]})}, F0);
  return {e: D.e, cat: 'came', title: D.n, re: () => atelModal(a), text: `<div class="uscene">${atelScene(a, x.lv, x)}</div><p><b>${esc(D.nv[x.lv - 1])}</b>, niveau ${x.lv} sur 5. ${x.stop > 0 ? '<span class="bad">À l’arrêt.</span>' : ''}</p><h4>On y fait quoi ?</h4>${seg('atk', a, ks.map(k => [k, PRODS[k].e + ' ' + esc(PRODS[k].n)]), x.k)}${gaugeRow('🔧 État', x.et)}<div class="plan">${row('Le mois dernier', x.out ? kg(x.out) + ' ' + esc(deProd(x.k)) : '—')}${row('Capacité', kg(D.cap[x.lv - 1] * speAt(a, x.k)) + ' par mois')}${row('Qualité', Math.round(atelQ(a)) + '/100')}${row('Frais fixes', fmt(atelFee(a)) + '/mois')}${row('Économisé', x.out ? sfmt(atelGain(a)) : '—', atelGain(a) >= 0 ? 'good' : 'bad')}${row('Discrétion', '●'.repeat(x.dis) + '○'.repeat(3 - x.dis))}</div>${pow('atel') ? '' : '<p class="mut sm">Sans chef d’atelier, l’état baisse plus vite. Tu peux en recruter dans l’onglet Équipe.</p>'}`, choices: ch};
}
// ta création : un nom, un logo, une ambiance. Le reste ne regarde personne
const AMB = {calme: {n: 'Le calme', e: '🌙', t: 40, dg: 0.9, like: 'vieux', d: 'Tout ralentit. Les anciens approuvent.'}, fete: {n: 'La fête', e: '🎉', t: 46, dg: 1.6, like: 'fetar', d: 'Personne ne dort. Les urgences non plus.'}, reve: {n: 'Le rêve', e: '🌈', t: 44, dg: 1.2, like: 'arti', d: 'Les murs racontent des histoires.'}};
const houseCost = () => inf(95000);
function syncHouse() { const h = S && S.net && S.net.house, P = PRODS.maison, A1 = h && AMB[h.a]; P.n = h ? h.n : 'Création maison'; P.t = A1 ? A1.t : 44; P.dg = A1 ? A1.dg : 1.2; for (const s of SKEYS) { const l = SEG[s].like; const want = h ? s === 'cadre' || s === A1.like : ['cadre', 'arti'].includes(s), has = l.includes('maison'); if (want && !has) l.push('maison'); else if (!want && has) l.splice(l.indexOf('maison'), 1); } }
function houseAmb() {
  return {e: '✨', cat: 'came', title: '« ' + MQD.n + ' », ça donne quoi ?', text: `<div class="mqbig">${logoS(MQD, 80)}</div><p class="mut">Tu choisis l’ambiance, le labo se débrouille. Personne ne sait vraiment ce qu’il y a dedans, et c’est bien le problème.</p>`, choices: Object.keys(AMB).map(a => ({l: AMB[a].e + ' ' + AMB[a].n, s: AMB[a].d, f: () => { const c = houseCost(); if (!canPay(c)) return 'Pas assez d’argent.'; pay(c); S.net.house = {n: MQD.n, a, lo: MQD.lo, c: MQD.c, t: 3, ok: 0}; syncHouse(); logm('✨ Le labo travaille sur « ' + MQD.n + ' ».'); return 'Le labo s’y met. Trois mois, et beaucoup de post-it.'; }})).concat([{l: 'Annuler'}])};
}
const houseReady = () => ({e: '✨', cat: 'came', title: '« ' + S.net.house.n + ' » est prête', text: `<div class="mqbig">${logoS(S.net.house, 96)}</div><p>Ton chef d’atelier retire ses lunettes. « C’est là. Ça n’existe nulle part ailleurs. » Il marque une pause. « Je ne sais pas si c’est une bonne nouvelle. »</p>`, choices: [
  {l: 'La sortir, en grand', s: 'Sur la carte, avec sa marque', f: () => { const n = S.net, h = n.house; h.ok = 1; n.mq.maison = {n: h.n, lo: h.lo, c: h.c, rep: 22, t: S.t, fk: null, ed: 0}; if (!spe()) n.menu.maison = 1; if (n.prod.labo) n.prod.labo.k = 'maison'; syncHouse(); ach('creation'); logm('✨ « ' + h.n + ' » sort du labo.'); return ok('Premier soir : une file jusqu’au rond-point. Deuxième soir : un médecin t’a laissé un message.', {resp: 26, heat: 8, dos: 4, N: 2}); }},
  {l: 'Tout jeter', s: 'Tu ne sais pas ce que ça fait aux gens', f: () => { S.net.house = null; syncHouse(); return ok('Trois mois de travail dans l’évier. Tu dors mieux que prévu.', {happy: 9, stress: -8, malin: 2}); }}]});
const houseBad = () => { const h = S.net.house; return {id: 'n_house', e: '🏥', cat: 'loi', title: 'Un médecin au téléphone', text: `<p>« Je m’appelle Claire, je suis urgentiste. J’ai quatre personnes devant moi qui ont pris “${esc(h.n)}”. Je ne sais pas ce que c’est. Vous, si. Aidez-moi à les aider. »</p>`, choices: [
  {l: 'Tout lui dire, et retirer le produit', s: speOn('maison') ? 'Ta spécialité s’arrête avec elle' : undefined, f: () => { const n = S.net; if (speOn('maison')) speStop(true); if (n.menu0) delete n.menu0.maison; delete n.menu.maison; delete n.mq.maison; n.house = null; if (n.prod.labo && n.prod.labo.k === 'maison') n.prod.labo.k = atelK('labo')[0] || 'ecsta'; syncHouse(); return ok('Ils sont sortis tous les quatre. Elle n’a jamais demandé ton nom.', {happy: 9, dos: 5, resp: -4}); }},
  {l: 'Lui dire, et arranger la recette', s: fmt(houseCost() * 0.5), dis: poor(houseCost() * 0.5), f: () => { pay(houseCost() * 0.5); h.fix = 1; return ok('Elle a raccroché sans dire au revoir. Les quatre vont bien. Pour cette fois.', {stress: 6, dos: 3}); }},
  {l: 'Raccrocher', f: () => { if (chance(0.45)) { stat('perdu'); return ok('L’un des quatre avait vingt ans. Son frère a trouvé ton adresse avant la police.', {happy: -26, stress: 20, dos: 14, heat: 14, resp: -10}); } return ok('Tu apprends par la radio qu’ils s’en sont sortis. Tu l’apprends par la radio.', {happy: -14, stress: 10, dos: 6}); }}]}; };
// les galères de l'atelier
const ATEV = [
  a => ({t: 'Le chat a adopté l’atelier', x: 'Il dort sur la machine la plus chère. Il y fait bon. Personne n’ose le déranger, et tout le monde a des poils sur la blouse.', ch: [['Lui installer un panier', '', () => { S.net.prod[a].et = clamp(S.net.prod[a].et + 6); return ok('Il a daigné. Productivité +12 %, ronronnements compris.', {happy: 5}); }], ['Le laisser faire', '', () => ok('Il fait la sieste. L’atelier aussi.', {happy: 3})]]}),
  a => ({t: 'Une fuite', x: 'Ça goutte. Puis ça coule. En dessous, il y a un cabinet de kiné, et un monsieur allongé qui regarde le plafond.', ch: [['Appeler un vrai plombier', fmt(inf(ATEL[a].p[0] * 0.04)), () => { pay(inf(ATEL[a].p[0] * 0.04)); return ok('Il n’a posé aucune question. Il a juste facturé très, très cher.', {stress: 2}); }, ATEL[a].p[0] * 0.04], ['Un seau, et de l’optimisme', '', () => { if (chance(0.45)) return ok('Le seau a tenu. On l’a décoré.', {happy: 3}); S.net.prod[a].stop = 1; S.net.prod[a].et = clamp(S.net.prod[a].et - 20); return ok('Le kiné a de l’eau jusqu’aux chevilles. Un mois d’arrêt, et une séance offerte.', {heat: 4}); }]]}),
  a => ({t: 'Deux inconnus en combinaison', x: '« Dératisation. » Ils ont le bon badge, le mauvais camion, et des chaussures de ville.', ch: [['Les laisser entrer dans la pièce d’à côté', '', () => ok('Ils ont dératisé un placard à balais pendant une heure. Très sérieusement.', {dos: -3, malin: 1})], ['Dire qu’il n’y a que des chats', '', () => chance(0.55) ? ok('« Ah. Des chats. » Ils ont noté « chats ».', {stress: 3}) : ok('Ils sont allergiques. Ils ont surtout pris des photos.', {dos: 8, stress: 5})], ['Tout éteindre et partir en silence', 'Un mois d’arrêt', () => { S.net.prod[a].stop = 1; return ok('Vous étiez neuf dans une Twingo. Personne n’a respiré pendant douze kilomètres.', {dos: -1, stress: 2}); }]]}),
  a => { const k = pick(liveGangs().filter(x => !S.gangs[x].ally)); return k && {t: 'On a forcé la porte', x: `Il manque la moitié de la production, et quelqu’un a laissé une carte : « Merci pour l’accueil. » C’est signé <b>${esc(loN(GANGS[k].n))}</b>.`, ch: [['Aller la rechercher', Math.round(winP(k) * 100) + ' % de réussite', () => { S.gangs[k].rel = clamp(S.gangs[k].rel - 10); if (chance(winP(k))) return ok('Tout est revenu, avec leur cafetière.', {resp: 12, heat: 4}); const kk = S.net.prod[a].k; S.net.st[kk].kg *= 0.6; return ok('Vous êtes tombés sur une fête d’anniversaire. Très bien gardée.', {resp: -5, health: -6}); }], ['Changer les serrures', fmt(inf(ATEL[a].p[0] * 0.05)), () => { pay(inf(ATEL[a].p[0] * 0.05)); const kk = S.net.prod[a].k; S.net.st[kk].kg *= 0.65; return ok('Neuf verrous. Il faut maintenant vingt minutes pour entrer.', {stress: 3}); }, ATEL[a].p[0] * 0.05]]}; }
];
function atelRaid(a) {
  const x = S.net.prod[a], D = ATEL[a], lose = (lv, r) => { x.lv = Math.max(0, x.lv - lv); S.net.st[x.k].kg *= 1 - r; if (!x.lv) { S.net.prod[a] = null; logm('🚨 ' + D.n + ' est tombé' + (a === 'serre' ? 'e' : '') + '.'); } else x.stop = 2; };
  return {e: '🚨', cat: 'loi', big: true, title: 'Vasseur a trouvé ' + (a === 'serre' ? 'la serre' : 'le labo'), text: `<div class="uscene">${atelScene(a, x.lv, x, 1)}</div><p>Un hélicoptère, deux camions, et la commandante qui enfile des bottes. « Joli travail. Vraiment. C’est presque dommage. »</p>`, choices: [
    {l: '🏃 Évacuer les gens d’abord', s: 'Personne ne tombe, le matériel si', f: () => { lose(1, 0.6); return ok('Tout le monde est sorti. Le matériel fait la une du journal, bien aligné sur une table.', {dos: 7, stress: 9, loy: 6}); }},
    {l: '📦 Sauver ce qu’on peut', s: 'Quitte ou double', f: () => { if (chance(0.45)) { x.stop = 2; return ok('Vous avez tout chargé dans le camion des glaces. La musique ne s’arrêtait pas. Personne ne vous a suivis.', {dos: 5, stress: 10, resp: 12}); } lose(2, 0.9); const p = crewOf('atel')[0]; if (p) { p.off = ri(4, 8); p.jail = 1; } return ok('Trop lourd, trop lent.' + (p ? ' ' + first(p) + ' est resté' + (p.g === 'f' ? 'e' : '') + ' pour fermer la porte.' : ''), {dos: 12, stress: 12}); }},
    {l: '⚖️ Ce n’est pas à toi', s: 'Le bail est au nom d’un certain Robert', f: () => { lose(1, 1); return ok('Ils cherchent Robert. Ils vont chercher longtemps.', {dos: S.law.av ? 2 : 9, stress: 6}); }}]};
}

// ---------- Le mois de la came ----------
function cameMonth() {
  const n = S.net; if (!n) return; const jail = S.law.prison > 0; syncHouse();
  for (const s of SKEYS) n.seg[s] = clamp(n.seg[s] + (segTarget(s) - n.seg[s]) * 0.13 + rnd(-1.8, 1.8));
  // les marques
  const aR = n.fours.length ? avg(n.fours.map(f => f.R)) : 3;
  for (const k of Object.keys(n.mq)) {
    if (spe() && !n.menu[k]) continue;   // les marques des autres produits dorment, elles ne fondent pas
    const m = n.mq[k], on = n.menu[k] && n.st[k].kg >= 0 && n.fours.length, t = on ? clamp((qOf(k) - 42) * 1.05 + (aR - 3) * 15 + 14, 0, 97) : 0; m.rep = clamp(m.rep + (t - m.rep) * 0.055 * (speOn('beuh') && k === 'beuh' && t > m.rep ? 2 : 1) - (m.fk ? 2.6 : 0)); S.dos = clamp(S.dos + m.rep * 0.0035);
    if (m.fk) { m.fk.t++; if (m.fk.t > 9) { m.fk = null; note('🏷️ Les fausses « ' + m.n + ' » ont disparu toutes seules.'); } }
    else if (m.rep > 34 && !jail && liveGangs().length && S.t - (S.seen.fake || -99) > 14 && chance(0.05)) { S.seen.fake = S.t; m.fk = {g: pick(liveGangs().filter(g => !S.gangs[g].ally).concat(liveGangs())), t: 0}; if (!brasOn('arg')) pushModal(fakeModal(k)); }
  }
  // ta création
  if (n.house && !n.house.ok && --n.house.t <= 0) { n.house.t = 0; pushModal(houseReady()); }
  else if (n.house && n.house.ok && n.menu.maison && !jail && S.t - (S.seen.n_house || -99) > 18 && chance(n.house.fix ? 0.02 : 0.06)) { S.seen.n_house = S.t; pushModal(houseBad()); }
  // les habitués
  for (const h of n.hab.slice()) {
    if (!n.menu[h.k]) { h.et = clamp(h.et + 2); if (chance(0.12)) n.hab = n.hab.filter(x => x !== h); continue; }
    h.et = clamp(h.et - (0.35 + PRODS[h.k].dg * 1.25) * [0.9, 1.2, 1.9][n.coupe] * (h.lim ? -0.9 : 1) + rnd(-1.4, 1.4));
    if (h.et < 14 && !jail && !Q.some(m => m.big)) { pushModal(habCrisis(h)); break; } if (h.et < 34 && !h.w) { h.w = 1; note('🧡 ' + first(h) + ' ne va pas bien du tout.'); }
  }
  if (n.fours.length && n.hab.length < 4 && S.t > 3 && S.t - (S.seen.hab || -99) >= 5 && chance(0.22)) { S.seen.hab = S.t; newHab(); }
  // l'atelier
  if (!jail) for (const a of ['serre', 'labo']) { const x = n.prod[a]; if (!x || Q.some(m => m.big)) continue;
    if (chance(clamp(0.0045 * (1 + x.lv * 0.5) * (S.heat / 42) * (1 - 0.27 * x.dis) * (S.eco.crs > 0 ? 1.5 : 1), 0, 0.06))) { pushModal(atelRaid(a)); break; }
    if (S.t - (S.seen.atev || -99) > 9 && chance(0.07)) { S.seen.atev = S.t; const e = pick(ATEV)(a); if (e) pushModal({id: 'n_atev', e: ATEL[a].e, cat: 'came', title: e.t, text: '<p>' + ME(e.x) + '</p>', choices: e.ch.map(([l, s, f, c]) => ({l, s: s || '', dis: c ? poor(inf(c)) : false, f}))}); break; } }
  // les contrats
  for (const s in S.sup) { const u = S.sup[s]; if (u.cr > 0) u.cr--; if (u.ex > 0 && --u.ex === 0) note('🔓 Fin de l’exclusivité avec ' + loN(SUPS[s].n) + '.'); if (u.ct && u.ct.t > 0) { if (u.rel < 18) { u.ct = null; note('📄 ' + SUPS[s].n + ' a déchiré le contrat.'); } else if (--u.ct.t <= 0) { u.ct = null; S.parole = clamp(S.parole + 2); note('📄 Fin du contrat avec ' + SUPS[s].n + ' : à renégocier.'); } } }
}

// ---------- Le conseil de l'équipe : deux ou trois décisions, un bouton ----------
function cameTips() {
  const n = S.net, o = [], bd = brasOn('arg'); if (!n || !n.fours.length) return o;
  for (const k of Object.keys(n.mq)) if (n.mq[k].fk && !(bd && n.mq[k].fk.t < 2)) o.push({t: 'Quelqu’un copie « ' + n.mq[k].n + ' ».', b: 'Régler ça', m: () => fakeModal(k)});
  const ws = spe() ? null : SKEYS.map(s => [s, SEG[s].like.filter(k => canSell(k) && !n.menu[k])]).filter(x => x[1].length).sort((a, b) => n.seg[a[0]] - n.seg[b[0]])[0];
  if (ws && ws[1][0] !== 'hero') { const k = ws[1][0]; o.push({t: SEG[ws[0]].e + ' ' + SEG[ws[0]].n + ' : « ' + PRODS[k].n + ', vous en avez ? »', b: 'L’ajouter', f: () => { n.menu[k] = 1; return PRODS[k].n + ' : sur la carte dès ce mois-ci.'; }}); }
  if (n.coupe === 2) o.push({t: 'La coupe charcutée abîme les clients, et la réputation.', b: 'Alléger', f: () => { n.coupe = 1; return 'On revient à « allongée ».'; }});
  if (n.miss === 'place' && !bd) { const i = n.stash + 1; if (STASH[i]) o.push({t: 'La planque déborde : on rate des ventes.', b: 'Changer', m: () => A.planque.f()}); }
  const k0 = PKEYS.filter(k => n.menu[k] && !n.mq[k] && canSell(k) && qOf(k) >= 58)[0]; if (k0 && mqN() < mqMax() && canPay(mqCost() * 1.6)) o.push({t: PRODS[k0].e + ' ' + PRODS[k0].n + ' : la qualité est là, il manque un nom.', b: 'Créer', m: () => { MQD = {k: k0, n: pick(MQN), lo: pick(LKEYS), c: n.color}; return mqForm(); }});
  for (const a of ['serre', 'labo']) { const D = ATEL[a], x = n.prod[a]; if (!x && S.grade >= D.r && canPay(inf(D.p[0]) * 1.5) && !o.some(q => q.at) && (!spe() || D.ks.includes(spe().k))) o.push({at: 1, t: spe() ? D.e + ' ' + (a === 'serre' ? 'Une serre' : 'Un labo') + ' à nous, et ' + speTa(spe().k) + (speNb(spe().k) ? ' nous coûtent' : ' nous coûte') + ' moitié moins cher.' : a === 'serre' ? '🌱 Une serre à nous, et la beuh coûte moitié moins cher.' : '⚗️ Et si on avait notre propre labo ?', b: 'Voir', m: () => atelBuy(a)}); else if (x && x.et < 38 && !bd) o.push({t: D.e + ' ' + D.n + ' tousse. Ça va lâcher.', b: 'Réparer', m: () => atelModal(a)}); }
  const u = Object.keys(S.sup).filter(s => supOk(s) && !(S.sup[s].ct && S.sup[s].ct.t > 0) && SUPS[s].p.some(k => n.menu[k]) && !S.used['ng' + s]).sort((a, b) => S.sup[b].rel - S.sup[a].rel)[0]; if (u && !bd && S.t > 2 && S.sup[u].rel >= 48) o.push({t: SUPS[u].e + ' ' + SUPS[u].n + ' : pas de contrat en ce moment.', b: 'Négocier', m: () => negoGoals('sup', u)});
  const hb = n.hab.filter(h => h.et < 40)[0]; if (hb) o.push({t: '🧡 ' + first(hb) + ' ' + habW(hb.et).toLowerCase() + '.', b: 'Aller voir', m: () => habModal(hb.id)});
  return S.law.prison > 0 ? [] : o.slice(0, 3);
}

// ---------- Les convois : trois routes ----------
// px prix du kilo, ld taille de charge, rk risque en plus si tu envoies quelqu'un
const ROUTES = {
  route: {n: 'L’autoroute',  e: '🛣️', px: 0.52, ld: 1,   rk: 0,     r: 0, d: 'Quarante secondes de route de nuit.', j: 'change de file, évite les barrages'},
  mont:  {n: 'La montagne',  e: '🏔️', px: 0.55, ld: 0.7, rk: -0.08, r: 0, d: 'Petite charge, peu de contrôles, beaucoup de virages.', j: 'prends chaque lacet au bon moment'},
  mer:   {n: 'La mer',       e: '🌊', px: 0.45, ld: 2,   rk: 0.05,  r: 1, d: 'Le moins cher et le plus gros. Et les vagues.', j: 'pilote le bateau, reste dans le noir'}
};
