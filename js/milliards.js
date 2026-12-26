'use strict';
// ===================== TROP DE BILLETS : rats, planques géantes, sociétés, folies, acheter le pays, classement =====================

// ---------- Où dorment les billets ----------
// cap = ce que ça garde au sec, en millions ; au-dessus, les rats se servent
const BILC = [
  {n: 'Les boîtes à biscuits', e: '🍪', cap: 60, p: 0, d: 'Et les faux plafonds. Et le piano.'},
  {n: 'Un garage et des palettes', e: '📦', cap: 250, p: 4, d: 'On a sorti la voiture. Elle ne reviendra pas.'},
  {n: 'Un hangar climatisé', e: '🏭', cap: 900, p: 18, d: 'Les billets sont à 19 degrés. Toi, à 26.'},
  {n: 'Une piscine olympique', e: '🏊', cap: 3000, p: 70, d: 'Vide d’eau. Pleine du reste.'},
  {n: 'Un bunker sous une montagne', e: '⛰️', cap: 10000, p: 260, d: 'Trois portes, deux codes, un gardien qui ne sait pas ce qu’il garde.'},
  {n: 'Une île-coffre', e: '🏝️', cap: 60000, p: 900, d: 'Le sable est faux. Le reste est vrai.'}
];
const bil = () => S.net.bil, bilCap = () => mil(BILC[bil().lv].cap);
const bilUp = () => BILC[bil().lv + 1] ? mil(BILC[bil().lv + 1].p) : 0;
const catP = () => mil(0.4);
const elast = () => Math.round(Math.max(0, S.sale) / 1e6 * 0.9 + 12);   // les élastiques, pour tenir les liasses
function ratMonth() {
  const B = bil(), over = S.sale - bilCap(); B.eat = 0; if (over <= 0) return 0;
  const e = Math.round(over * (B.cats ? 0.03 : 0.08) * df().rat); if (e < 1000) return 0; S.sale -= e; B.eat = e; B.tot += e;
  if (!S.flags.rats) { S.flags.rats = 1; pushModal(ratsModal(e)); } else note('🐀 Les rats ont mangé ' + fmt(e) + '.');
  return e;
}
const ratP = {id: 'rat1', n: 'Le plus gros'};
function ratsModal(e) {
  return {e: '🐀', cat: 'net', big: true, title: 'Un bruit de papier', text: `<div class="uscene">${cashScene(1)}</div><p>Tu ouvres la porte du fond. Onze rats, assis en cercle sur une palette. Le plus gros mâche un billet de cent en te regardant dans les yeux. Il manque déjà <b>${fmt(e)}</b>.</p><p class="mut sm">Au-delà de ${fmt(bilCap())} de liquide, ce qui dépasse se fait grignoter chaque mois.</p>`, choices: [
    {l: '🔦 La chasse aux rats', s: 'Mini-jeu : 25 secondes, un doigt. Tu récupères une partie', f: () => { S.used.chasse = 1; return chasseGo(); }}, ...bilCh(), {l: 'Refermer la porte', s: 'Tout doucement'}]};
}
const bilCh = () => { const B = bil(), N = BILC[B.lv + 1], z = bilUp(); return [...(N ? [{l: N.e + ' ' + N.n, s: 'Garde jusqu’à ' + fmt(mil(N.cap)) + ' · ' + fmt(z), dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : poor(z), f: () => { pay(z); bilGo(); return ok(N.d, {resp: 8}); }}] : []), ...(B.cats ? [] : [{l: '🐈 Engager quarante chats', s: 'Les rats mangent deux fois et demie moins · ' + fmt(catP()), dis: poor(catP()), f: () => { pay(catP()); B.cats = 1; ach('chats'); logm('🐈 Quarante chats prennent leur service.'); return ok('Quarante chats, un seul contrat, zéro ponctualité. Les rats ont demandé une réunion.', {happy: 4}); }}])]; };
function bilGo() { const B = bil(); B.lv++; logm(BILC[B.lv].e + ' Les billets déménagent : ' + BILC[B.lv].n.toLowerCase() + '.'); }
act('chasse', {l: 'La chasse aux rats', d: () => bil().eat ? 'Mini-jeu : récupère une partie des ' + fmt(bil().eat) + ' mangés' : 'Mini-jeu, pour s’entraîner', ok: () => S.net ? S.net.bil.tot ? true : 'Pas un rat à l’horizon' : 'Il te faut ton propre réseau', f: () => chasseGo()});
function chasseGo() {
  setTimeout(() => playRats(r => { if (r.none || !S.net) { if (S.net) S.used.chasse = 0; render(); return; } const B = bil(), g = Math.round(B.eat * 0.9 * r.score / 100); B.eat = 0; if (r.score >= 90) ach('chasseur'); const o = fx({sale: g, happy: r.score > 60 ? 3 : 0, stress: -2}); pushModal({e: '🐀', cat: 'net', title: r.score >= 80 ? 'Le hangar est à toi' : r.score >= 45 ? 'Ils se sont repliés' : 'Les rats 1, toi 0', text: `<p>${r.score >= 80 ? 'Le plus gros a laissé tomber son billet, puis il a salué. Respect mutuel.' : r.score >= 45 ? 'Ils sont repartis avec moins que prévu. Ils ont pris un ticket.' : 'Ils ont changé la serrure. Tu ne sais pas comment.'}</p><p class="mut sm">Touchés : ${r.hit} sur ${r.hit + r.miss}${r.cat ? ' · et ' + r.cat + ' chat' + (r.cat > 1 ? 's' : '') + ', qui s’en souviendra' + (r.cat > 1 ? 'ont' : '') : ''}. ${g ? 'Récupéré : <b>' + fmt(g) + '</b>.' : ''}</p>`, choices: [{l: 'Se laver les mains'}]}); flushNotes(); save(); render(); }), 60);
  return null;
}
function bilHtml() {
  const B = bil(), C = BILC[B.lv], cap = bilCap(), v = Math.max(0, S.sale), N = BILC[B.lv + 1];
  return card('💵 Où dorment les billets', `<div class="uscene">${cashScene()}</div><p>${C.e} <b>${C.n}</b>. ${C.d}</p>${`<div class="lev ${v > cap ? 'bl' : ''}"><i>${v > cap ? '🐀' : '🧱'}</i><span><b>${fmt(v)}</b><small>sur ${fmt(cap)} au sec</small></span><em>${Math.min(999, Math.round(v / cap * 100))} %</em><u><b style="width:${clamp(v / cap * 100, 1, 100)}%"></b></u></div>`}<p class="mut sm">${B.eat ? '<span class="bad">Les rats ont mangé ' + fmt(B.eat) + ' le mois dernier.</span> ' : ''}${B.cats ? 'Quarante chats montent la garde. ' : ''}Élastiques : ${fmt(elast())} par mois.</p>` +
    `<div class="acts">${N ? cAct('bilup', N.e + ' ' + esc(N.n), 'Garde jusqu’à ' + fmt(mil(N.cap)) + '. ' + esc(N.d), fmt(bilUp()), S.law.prison > 0 ? 'Impossible depuis ta cellule' : poor(bilUp())) : ''}${B.cats ? '' : cAct('bilcat', '🐈 Engager quarante chats', 'Les rats mangent deux fois et demie moins', fmt(catP()), poor(catP()))}${B.tot ? actBtn('chasse') : ''}</div>`);
}

// ---------- L'empire légal : des sociétés géantes ----------
// cap = millions blanchis par mois, inc = bénéfice propre par mois, en millions
const GEA = {
  hotels: {n: 'Chaîne d’hôtels mondiale',       e: '🏨', p: 250,  cap: 15,  inc: 3,   d: 'Quatre cents hôtels. Le peignoir est à ton nom.'},
  disque: {n: 'Empire Platine, la major',       e: '🎤', p: 300,  cap: 18,  inc: 3.5, d: 'Un tube sur trois. Les deux autres, tu les rachètes.'},
  air:    {n: 'Compagnie aérienne',             e: '🛫', p: 420,  cap: 25,  inc: 4,   d: 'Le café est mauvais, les horaires sont faux, tout est légal.'},
  media:  {n: 'Groupe de médias',               e: '📺', p: 550,  cap: 28,  inc: 5,   d: 'On y parle beaucoup de météo. La traque redescend plus vite.'},
  fast:   {n: 'Empire Fast-Food, le groupe',    e: '🍔', p: 700,  cap: 42,  inc: 9,   d: 'Onze mille restos. Tu commandes toujours le même menu.'},
  club:   {n: 'Un très grand club de foot',     e: '🏟️', p: 800,  cap: 46,  inc: -6,  d: 'Il perd de l’argent et des finales. Le pays t’adore.'},
  sup:    {n: 'De vrais supermarchés',          e: '🛒', p: 1000, cap: 60,  inc: 13,  d: 'Avec des tomates. Personne n’y croit.'},
  banque: {n: 'Empire Bancaire, le siège',      e: '🏦', p: 1600, cap: 100, inc: 22,  d: 'Tu te prêtes de l’argent à toi-même. Le dossier est accepté.'},
  casino: {n: 'Une ville de casinos',           e: '🎰', p: 2200, cap: 145, inc: 30,  d: 'Le désert, des néons, et la maison qui gagne. La maison, c’est toi.'},
  fusee:  {n: 'Un programme spatial',           e: '🚀', p: 4000, cap: 270, inc: 10,  d: 'Personne n’ose vérifier la facture d’une fusée.'}
};
const GEK = Object.keys(GEA);
const geaP = k => mil(GEA[k].p), geaOn = k => !!(S.net && S.net.gea[k] && !S.net.gea[k].off);
const geaCap = () => S.net ? sum(GEK.filter(geaOn), k => GEA[k].cap * 1e6) : 0;
const geaValue = () => S.net ? sum(Object.keys(S.net.gea), k => geaP(k) * 0.9) : 0;
function geaMonth() {
  let t = 0; for (const k of Object.keys(S.net.gea)) { const x = S.net.gea[k]; if (x.off > 0) { if (--x.off === 0) { delete x.off; note('🔓 ' + GEA[k].n + ' : comptes dégelés.'); } continue; } t += mil(GEA[k].inc) * rnd(0.85, 1.15); }
  if (geaOn('club')) S.pop = clamp(S.pop + 0.5); if (geaOn('media')) S.pop = clamp(S.pop + 0.25); return Math.round(t);
}
const geaWhy = k => S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.grade < 5 ? 'Il faut être parrain' : S.law.gel > 0 ? 'Tes comptes sont gelés' : S.cash < geaP(k) ? 'Il te manque ' + fmt(geaP(k) - Math.max(0, S.cash)) + ' de propre' : false;
function geaBuy(k) { const G1 = GEA[k]; S.cash -= geaP(k); S.net.gea[k] = {t: S.t}; if (!S.net.lav) S.net.lav = 2; ach('geant'); if (GEK.every(x => S.net.gea[x])) ach('holding'); logm(G1.e + ' ' + G1.n + ' : à toi.'); }
function geaModal() {
  return {e: '🏢', cat: 'lav', title: 'Une société géante', re: geaModal, text: `<p>Achetées avec du propre, elles rapportent du propre, et elles blanchissent ce qu’aucun kebab ne pourrait avaler.</p><p class="mut sm">Tu as <b>${fmt(S.cash)}</b> de propre.</p>`, choices: GEK.map(k => { const G1 = GEA[k], has = S.net.gea[k]; if (has) return {l: G1.e + ' ' + G1.n + ' ✓', s: 'À toi · touche pour revendre', dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, f: () => geaSell(k)}; return {l: G1.e + ' ' + G1.n, s: fmt(geaP(k)) + ' · blanchit ' + fmt(lavMul() * G1.cap * 1e6) + '/mois · ' + sfmt(mil(G1.inc)) + '/mois. ' + G1.d, dis: geaWhy(k), f: () => { geaBuy(k); return ok(G1.e + ' ' + G1.n + ' : signé. ' + pick(['Le notaire a relu le nombre de zéros à voix haute. Il a dû s’asseoir.', 'Le conseil d’administration t’a applaudi. Il est payé pour.', 'On t’a offert un stylo. Il vaut 4 €. Tu l’adores.']), {resp: 40 + G1.p / 20, happy: 5}); }}; }).concat([F0])};
}
function geaSell(k) {
  const G1 = GEA[k], x = S.net.gea[k], z = Math.round(geaP(k) * 0.6); return {e: G1.e, cat: 'lav', title: G1.n, text: `<p>${G1.d}</p><p class="mut sm">${sfmt(mil(G1.inc))} par mois, et ${fmt(lavMul() * G1.cap * 1e6)} blanchis par mois.</p>`, choices: [
    {l: '🤝 Revendre', s: '+' + fmt(z) + ' de propre', dis: x.off ? 'Comptes gelés, encore ' + x.off + ' mois' : false, f: () => { delete S.net.gea[k]; S.cash += z; logm(G1.e + ' Vendu : ' + G1.n + '.'); return ok('Signé, tamponné, envolé. Tu gardes le stylo.'); }}, {l: 'Garder', f: () => geaModal()}]};
}
function geaHtml() {
  const ks = Object.keys(S.net.gea).sort((a, b) => GEA[b].p - GEA[a].p), lk = S.grade < 5;
  return card('🏢 L’empire légal', (ks.length ? `<div class="ulist">${ks.map(k => { const G1 = GEA[k], x = S.net.gea[k]; return `<div class="ucard still"><span class="ic soft">${G1.e}</span><span class="t"><b>${esc(G1.n)}</b><small>${x.off ? '<span class="bad">Comptes gelés, ' + x.off + ' mois</span>' : esc(G1.d)}</small></span><span class="v"><b class="${G1.inc < 0 ? 'bad' : ''}">${x.off ? '—' : sfmt(mil(G1.inc))}</b><small>par mois</small></span></div>`; }).join('')}</div>` : '<p>Des sociétés géantes, tout à fait légales. Elles rapportent du propre et blanchissent par dizaines de millions.</p>') + `<div class="acts top">${cAct('gea', '🏢 Acheter une société', ks.length + ' sur ' + GEK.length + ', payées en propre', '', lk ? 'Il faut être parrain' : S.law.prison > 0 ? 'Impossible depuis ta cellule' : '')}</div>`);
}

// ---------- Les folies ----------
// p en millions, u = entretien par mois en millions, pp = le pays t'aime un peu plus, fl = ça se voit
const FOL = {
  dom:    {n: 'Le domaine',                     e: '🏛️', p: 40,  u: 0.2,  pp: 0, fl: 1, h: 8, d: 'Quarante pièces. Tu dors toujours dans la même.'},
  tobog:  {n: 'Un toboggan, du toit à la piscine', e: '🛝', p: 5, u: 0.02, pp: 1, fl: 0, h: 6, d: 'Officiellement, c’est pour les enfants.'},
  statue: {n: 'Ta statue, douze mètres',        e: '🗿', p: 12,  u: 0.01, pp: 0, fl: 2, h: 4, d: 'Plaquée or. Les pigeons l’ont validée en une heure.'},
  roue:   {n: 'Une grande roue dans le jardin', e: '🎡', p: 30,  u: 0.08, pp: 2, fl: 2, h: 5, d: 'De là-haut, on voit presque chez Falk.'},
  dino:   {n: 'Un squelette de dinosaure',      e: '🦖', p: 35,  u: 0.03, pp: 1, fl: 1, h: 4, d: 'Il s’appelle Jean-Pierre. Il est là depuis longtemps.'},
  heli:   {n: 'Un hélicoptère en or',           e: '🚁', p: 45,  u: 0.15, pp: 0, fl: 3, h: 4, d: 'Plaqué or. En or massif, il ne décollait pas. On a essayé.'},
  zoo:    {n: 'Un zoo privé',                   e: '🦛', p: 60,  u: 0.4,  pp: 3, fl: 2, h: 7, d: 'Les hippopotames ont leur propre avocat.'},
  feu:    {n: 'Un feu d’artifice tous les soirs', e: '🎆', p: 25, u: 1.5, pp: 3, fl: 3, h: 4, d: 'Les voisins ont écrit. Puis ils ont pris des chaises.'},
  ile:    {n: 'Une île',                        e: '🏝️', p: 150, u: 0.6,  pp: 0, fl: 1, h: 7, d: 'Un palmier, un ponton, zéro réseau. Un refuge, si Falk frappe.'},
  yacht2: {n: 'Le plus grand yacht du monde',   e: '🛳️', p: 400, u: 3,    pp: 0, fl: 4, h: 6, d: 'Il a son propre code postal.'}
};
const FOK = Object.keys(FOL);
const folFl = () => sum(FOK, k => S.fol[k] ? FOL[k].fl : 0), folUp = () => sum(FOK, k => S.fol[k] ? FOL[k].u * 1e6 : 0);
const folValue = () => sum(FOK, k => S.fol[k] ? mil(FOL[k].p) * 0.6 : 0);
const folN = () => FOK.filter(k => S.fol[k]).length;
function folModal() {
  return {e: '🎡', cat: 'life', title: 'Une folie', re: folModal, text: `<p>Personne n’en a besoin. C’est tout l’intérêt.</p>`, choices: FOK.map(k => { const F = FOL[k], has = S.fol[k], z = mil(F.p); return {l: F.e + ' ' + F.n + (has ? ' ✓' : ''), s: has ? 'À toi · touche pour revendre' : fmt(z) + ' · ' + fmt(F.u * 1e6 * S.eco.infl) + '/mois. ' + F.d, dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : has ? false : folGard(k) && !S.fol.dom ? 'Il te faut d’abord le domaine' : poor(z), f: () => {
    if (has) return folSell(k); pay(z); S.fol[k] = S.t + 1; S.pop = clamp(S.pop + F.pp); logm(F.e + ' ' + F.n + '.'); ach('folie'); if (k === 'zoo') ach('hippo'); if (folN() >= 8) ach('xanadu'); return ok({dom: 'Quarante pièces, neuf cheminées, une ampoule grillée. Personne ne trouve laquelle.', tobog: 'Tu l’as essayé en premier. En costume. Tu as recommencé.', statue: 'Elle te ressemble. En plus musclé. En beaucoup plus musclé.', roue: 'Un tour dure douze minutes. Tu as pris trois décisions importantes là-haut.', dino: 'Le livreur a demandé où le poser. Il manque un os. Le chien a l’air coupable.', heli: 'On le voit de loin. On l’entend de plus loin. On en parle encore plus loin.', zoo: 'Quatre hippopotames, deux girafes, un lama non commandé. Le lama commande.', feu: 'Premier soir : magnifique. Deuxième soir : magnifique. Le facteur a peur.', ile: 'Tu as planté un drapeau. Le vent l’a retourné. Tu as laissé comme ça.', yacht2: 'Il ne rentre dans aucun port. Tu as acheté le port.'}[k], {happy: F.h, resp: 10 + F.p / 5}); }}; }).concat([F0])};
}
const folGard = k => k !== 'dom' && k !== 'ile' && k !== 'yacht2';
function folSell(k) {
  const F = FOL[k], z = Math.round(mil(F.p) * 0.5); return {e: F.e, cat: 'life', title: F.n, text: `<p>${F.d}</p><p class="mut sm">Entretien : ${fmt(F.u * 1e6 * S.eco.infl)} par mois.</p>`, choices: [
    {l: '🤝 Revendre', s: '+' + fmt(z) + ' de propre', dis: k === 'dom' && FOK.some(x => S.fol[x] && folGard(x)) ? 'Vends d’abord ce qu’il y a dans le jardin' : false, f: () => { delete S.fol[k]; S.cash += z; S.pop = clamp(S.pop - F.pp); logm(F.e + ' Vendu : ' + F.n + '.'); return ok(k === 'zoo' ? 'Le lama a refusé de monter dans le camion. Il conduit.' : 'Moitié prix, et une poignée de main. Ça résonne un peu, maintenant.', {happy: -2}); }}, {l: 'Garder', f: () => folModal()}]};
}
// les huissiers emportent tout, au tiers du prix
function folSeize() { let g = 0; for (const k of FOK) if (S.fol[k]) g += Math.round(mil(FOL[k].p) * 0.3); S.fol = {}; return g; }
function folHtml() {
  const on = FOK.filter(k => S.fol[k]); if (!on.length && !(S.net && S.grade >= 4) && netWorth() < 3e7) return '';
  return card('🎡 Tes folies', (S.fol.dom || on.length ? `<div class="uscene">${domScene()}</div>` : '') + `<p>${on.length ? 'Entretien : <b>' + fmt(folUp() * S.eco.infl) + '</b> par mois. ' + (S.fol.zoo ? 'Les hippopotames vont bien.' : 'Le jardinier a démissionné deux fois.') : 'Quand l’argent déborde, il faut bien le mettre quelque part. Un domaine, un zoo, une grande roue.'}</p><div class="acts">${cAct('fol', '🎡 Faire une folie', on.length + ' sur ' + FOK.length, '', S.law.prison > 0 ? 'Impossible depuis ta cellule' : '')}</div>`);
}

// ---------- Acheter le pays ----------
// p en millions, pp = popularité ; chaque chantier coûte plus cher et étonne moins la fois d'après
const TRAV = {
  banc:  {n: 'Des bancs neufs partout',            e: '🪑', p: 8,   pp: 3,  d: 'Tu sais mieux que personne ce que vaut une chaise en bas d’une tour.'},
  foot:  {n: 'Un terrain de foot par quartier',    e: '⚽', p: 30,  pp: 5,  d: 'Avec des vrais filets. Les filets, c’est important.'},
  ecole: {n: 'Cent écoles repeintes',              e: '🏫', p: 60,  pp: 6,  d: 'Et des radiateurs qui chauffent. Les profs ont pleuré.'},
  logt:  {n: 'Un quartier entier, clés offertes',  e: '🏘️', p: 110, pp: 8,  d: 'Mille familles, mille clés. Personne n’a demandé d’où vient l’argent. Presque personne.'},
  hop:   {n: 'Un hôpital',                         e: '🏥', p: 180, pp: 10, d: 'Avec un service d’addictologie. Le médecin-chef t’a regardé longtemps.'},
  train: {n: 'Un train qui arrive à l’heure',      e: '🚆', p: 500, pp: 14, d: 'Le pays entier est descendu sur le quai pour voir ça.'}
};
const TVK = Object.keys(TRAV);
const travP = k => Math.round(mil(TRAV[k].p) * Math.pow(1.35, S.pol.c[k] || 0)), travG = k => Math.max(1, Math.round(TRAV[k].pp * Math.pow(0.8, S.pol.c[k] || 0)));
const POP = [[12, 'Personne ne connaît ton nom'], [28, 'On te confond avec un footballeur'], [45, 'Les vieilles dames t’aiment bien'], [62, 'On t’arrête dans la rue pour des photos'], [80, 'Des enfants portent ton prénom'], [101, 'Le pays chante ton nom au karaoké']];
const popW = v => POP.find(x => v < x[0])[1];
const MAND = [
  null,
  {n: 'Maire', nf: 'Maire', e: '🎗️', pop: 35, p: 25, x: 'La ville entière a une clé de la ville. Tu en avais commandé trop.'},
  {n: 'Député', nf: 'Députée', e: '🏛️', pop: 55, p: 120, x: 'Premier jour à l’Assemblée. Ta chaise grince. Tu te sens comme à la maison.'},
  {n: 'Président', nf: 'Présidente', e: '🦚', pop: 78, p: 900, x: 'Le palais a trois cent soixante-cinq pièces et un seul bon canapé. Ta mère l’a trouvé tout de suite.'}
];
const mandN = r => S.g === 'f' ? MAND[r].nf : MAND[r].n;
const eluP = r => clamp(0.35 + (S.pop - MAND[r].pop) / 45 + (S.net && S.net.gea.media ? 0.08 : 0) - S.law.rec * 0.04, 0.1, 0.95);
function travModal() {
  return {e: '🏗️', cat: 'life', title: 'Les grands travaux', re: travModal, text: `<p>Un chantier par mois. Le pays s’en souvient longtemps.</p>${gaugeRow('💛 Popularité', S.pop)}`, choices: TVK.map(k => { const W = TRAV[k], z = travP(k), m = S.pol.c[k] || 0; return {l: W.e + ' ' + W.n + (m ? ' (encore)' : ''), s: fmt(z) + ' · popularité +' + travG(k) + '. ' + W.d, dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used.trav ? 'Un seul chantier par mois' : poor(z), f: () => { S.used.trav = 1; const g = travG(k); pay(z); S.pol.c[k] = m + 1; S.pop = clamp(S.pop + g); ach('mecene'); logm(W.e + ' ' + W.n + '.'); return ok(pick(['Ruban coupé. Fanfare fausse, sourires vrais.', 'Une plaque avec ton nom. Quelqu’un a ajouté un cœur au feutre.', S.pol.r ? 'Ton discours a duré quatre mots. Ils les ont applaudis séparément.' : 'La maire a fait un discours de quarante minutes. Toi, de quatre mots.']), {happy: 4, resp: 20}); }}; }).concat([F0])};
}
const DETTE = 1e10;
function detteModal() {
  return {e: '💶', cat: 'life', title: 'Payer la dette du pays', text: `<p>Pas toute. Mais une belle part : <b>${fmt(DETTE)}</b>, un seul virement, et un petit mot. « De la part de quelqu’un qui a grandi ici. »</p><p class="mut sm">Popularité +30, et Falk aura beaucoup de mal à expliquer pourquoi elle te cherche.</p>`, choices: [
    {l: '💶 Faire le virement', s: fmt(DETTE) + ' de propre', dis: S.cash < DETTE ? 'Il te manque ' + fmt(DETTE - Math.max(0, S.cash)) + ' de propre' : false, f: () => { S.cash -= DETTE; S.pol.det = (S.pol.det || 0) + 1; S.pop = clamp(S.pop + 30); if (car()) car().tr = clamp(car().tr - 30); ach('dette'); logm('💶 Tu paies une part de la dette du pays.'); return {e: '💶', cat: 'life', big: true, title: 'Le pays te dit merci', text: '<p>Le ministre des Finances a appelé pour vérifier que ce n’était pas une erreur. Puis il a rappelé pour demander si, par hasard, il en restait.</p><p>Il restait 3 490 milliards de dette. Mais c’est l’intention qui compte.</p>', choices: [{l: 'De rien'}]}; }}, {l: 'Garder tes milliards'}]};
}
function campModal() {
  const r = S.pol.r + 1, M = MAND[r], z = mil(M.p), w = S.t - (S.pol.t == null ? -99 : S.pol.t) < 12 ? 'Prochaine élection dans ' + (12 - S.t + S.pol.t) + ' mois' : S.pop < M.pop ? 'Il te faut ' + M.pop + ' de popularité (tu as ' + Math.round(S.pop) + ')' : S.law.trial ? 'Avec un procès en cours, mauvaise idée' : S.cash < z ? 'Il te faut ' + fmt(z) + ' de propre' : false;
  return {e: '🗳️', cat: 'life', title: 'Te présenter : ' + mandN(r).toLowerCase(), text: `<p>Des affiches, des marchés, des mains à serrer. Et une question qui reviendra à chaque réunion : « Et votre argent, il vient d’où ? »</p>${gaugeRow('💛 Popularité', S.pop)}<p class="mut sm">Chances d’être ${S.g === 'f' ? 'élue' : 'élu'} : <b>${Math.round(eluP(r) * 100)} %</b>.</p>`, choices: [
    {l: '🗳️ Lancer la campagne', s: fmt(z) + ' de propre', dis: w, f: () => {
      S.cash -= z; S.pol.t = S.t; if (!chance(eluP(r))) { S.pop = clamp(S.pop - 7); return ok(pick(['Battu de peu. Par un vendeur de matelas.', 'Le débat a mal tourné au mot « logistique ».']).replace('Battu', S.g === 'f' ? 'Battue' : 'Battu'), {stress: 8, happy: -6}); }
      S.pol.r = r; ach(r === 3 ? 'presid' : 'elu'); logm(M.e + ' ' + (S.g === 'f' ? 'Élue' : 'Élu') + ' : ' + mandN(r).toLowerCase() + '.'); let x = ''; if (r === 3) { S.dos = 0; S.dst = 0; S.heat = clamp(S.heat - 40); S.law.rec = 0; x = ' Première décision : une grande amnistie. Tu es dedans. Quel hasard.'; }
      const o = fx({resp: 120 * r, happy: 12, stress: 6, mum: 6}); return {e: M.e, cat: 'life', big: true, title: mandN(r), text: `<div class="narr">${face(me(), 76, {mood: 90})}<p>${M.x}${x}</p></div><p class="mut sm">${esc(o.replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: r === 3 ? 'Mes chers compatriotes' : 'Saluer au balcon'}]}; }},
    {l: 'Rester dans l’ombre'}]};
}
function paysHtml() {
  if (!(S.net && S.grade >= 4) && !S.pop) return ''; const r = S.pol.r, nx = r < 3 ? MAND[r + 1] : null;
  return card('💛 Le pays', `${gaugeRow('💛 Popularité', S.pop)}<p class="mut sm">${popW(S.pop)}.${r ? ' ' + MAND[r].e + ' ' + mandN(r) + ' : ' + ['', 'la chaleur retombe plus vite.', 'la chaleur retombe plus vite, et le dossier monte moins.', 'la chaleur retombe vite, et le dossier ne monte presque plus.'][r] : ''}</p><div class="acts">${cAct('trav', '🏗️ Les grands travaux', 'Écoles, hôpitaux, terrains de foot : le pays t’aime', '', S.law.prison > 0 ? 'Impossible depuis ta cellule' : '')}${nx ? cAct('camp', '🗳️ Te présenter : ' + mandN(r + 1).toLowerCase(), 'Dès ' + nx.pop + ' de popularité. Un mandat calme les keufs', '', S.law.prison > 0 ? 'Impossible depuis ta cellule' : '') : ''}${netWorth() > 2e9 ? cAct('dette', '💶 Payer la dette du pays', 'Une part, disons ' + fmt(DETTE), '', S.law.prison > 0 ? 'Impossible depuis ta cellule' : '') : ''}</div>`);
}
function popMonth() {
  const b = S.pol.r * 8 + (S.fol.zoo ? 3 : 0); if (S.pop > b) S.pop = clamp(S.pop - 0.4); if (S.law.prison > 0) S.pop = clamp(S.pop - 1);
  // en cellule, plus d'écharpe
  if (S.law.prison > 0 && S.pol.r) { note('🎗️ On t’a repris ton écharpe. Elle était au pressing.'); logm('🎗️ Fin de mandat : on ne gouverne pas depuis une cellule.'); S.pol.r = 0; S.pop = clamp(S.pop - 25); }
  if (S.pol.r) S.stress = clamp(S.stress + S.pol.r * 0.6);
}

// ---------- Le classement des plus riches ----------
// des personnages inventés, en millions
const RICH = [
  ['Don Aurelio', '🌹', 30000, 'Dit le Jardinier. Le record, 1989.'], ['Madame Nuit', '🌙', 18000, 'On ne l’a jamais vue de jour.'], ['Le Colonel Biscotte', '🎖️', 11000, 'Colonel de rien. Biscotte de tout.'], ['Tía Relámpago', '⚡', 7000, 'Elle signe ses contrats debout.'], ['Monsieur Zéro', '⭕', 4200, 'Il en a dix sur son compte.'],
  ['La Veuve Caramel', '🍮', 2600, 'Veuve quatre fois. Riche cinq.'], ['Gustave le Silencieux', '🤐', 1500, '« … »'], ['Les Sœurs Pamplemousse', '🍊', 900, 'Trois sœurs, deux passeports, une seule recette.'], ['Docteur Nuage', '☁️', 500, 'Ni docteur, ni très clair.'], ['Le Comte des Parkings', '🅿️', 250, 'Niveau −4, place 212.'], ['Babette Dynamite', '🧨', 120, 'Elle fait aussi des gâteaux.'], ['Jojo Trois-Téléphones', '📱', 50, 'Il en a six, maintenant.']
];
// leurs fortunes bougent un peu, sauf le record
const richV = i => RICH[i][2] * 1e6 * (i ? 1 + 0.12 * Math.sin(S.t / 9 + i * 1.7) : 1);
const richLo = n => n.replace(/^(Le|La|Les) /, m => m.toLowerCase());
const richRank = () => { const w = netWorth(); return 1 + RICH.filter((_, i) => richV(i) > w).length; };
function rankMonth() {
  // rkb = ta meilleure place : on ne l'annonce qu'une fois
  const r = richRank(); S.rk = r > RICH.length ? 0 : r; if (!S.rk || (S.rkb && r >= S.rkb)) return;
  if (S.rkb) note('📈 Tu passes devant ' + richLo(RICH[r - 1][0]) + '.'); else { note('📈 Tu entres dans le classement des plus riches.'); ach('classe'); }
  logm('📈 ' + (r === 1 ? 'Première' : r + 'ᵉ') + ' fortune du milieu.'); if (r <= 3) ach('podium'); if (r === 1) ach('legende30'); S.rkb = r;
}
function rankLine() {
  const r = richRank(), w = netWorth(), nx = RICH[Math.min(r, RICH.length + 1) - 2]; if (w < 1e6) return '';
  return `<button class="alert" data-a="rich">${r > RICH.length ? '📈 Pas encore dans le classement des plus riches' : r === 1 ? '🏆 Plus grosse fortune de tous les temps' : '📈 ' + r + 'ᵉ fortune du milieu, derrière ' + esc(richLo(nx[0]))}<span>›</span></button>`;
}
function richModal() {
  const w = netWorth(), l = RICH.map((x, i) => ({n: x[0], e: x[1], v: richV(i), d: x[3]})).concat([{me: 1, n: S.name + ' ' + S.sur, v: w, d: S.net && S.net.car ? S.net.car.n : S.net ? S.net.name : ''}]).sort((a, b) => b.v - a.v), k = l.findIndex(x => x.me), up = l[k - 1];
  return {e: '📈', cat: 'net', title: 'Les plus riches du milieu', text: `<p class="mut sm">${up ? 'Il te manque <b>' + fmt(up.v - w) + '</b> pour passer devant ' + esc(richLo(up.n)) + '.' : 'Personne devant toi. Personne derrière non plus, à cette altitude.'}</p><div class="ulist rich">${l.map((x, i) => `<div class="ucard still ${x.me ? 'me' : ''}">${x.me ? face(me(), 46) : `<span class="ic soft">${x.e}</span>`}<span class="t"><b>${i + 1}. ${esc(x.n)}</b><small>${esc(x.d)}</small></span><span class="v"><b>${fmt(x.v)}</b></span></div>`).join('')}</div>`, choices: [{l: up ? 'Encore un effort' : 'Vertigineux'}]};
}

// ---------- Chaque mois ----------
function milMonth() { popMonth(); rankMonth(); if (!S.net) return; for (const k of GKEYS) { const g = S.gangs[k]; if (!g.vas) continue; if (!g.ally || g.dead) { g.vas = 0; continue; } g.rel = clamp(g.rel - 0.5); if (g.rel < 30 && chance(0.08)) { g.vas = 0; g.ally = false; note('👊 ' + GANGS[k].n + (isPast(k) ? ' ne veulent' : ' ne veut') + ' plus bosser pour toi.'); logm('👊 ' + GANGS[k].n + ' : la fin de l’accord.'); } } }
