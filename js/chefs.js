'use strict';
// ===================== LES CHEFS : face-à-face, guerres en manches, infiltrés, trahisons =====================
// a = ce que chaque approche lui fait (−2 à +2), w = ce qu'il joue le plus souvent en guerre (T tenir, F frapper, R ruser)
const CARA = {
  orgueil: {n: 'Orgueilleux',  nf: 'Orgueilleuse',  d: 'Fond devant un compliment, explose devant une menace.',  a: {flat: 2, deal: 0, blag: -1, bluf: 1, men: -2},  w: 'FFR'},
  calcul:  {n: 'Calculateur',  nf: 'Calculatrice',  d: 'Ne croit que les chiffres, et les vérifie.',          a: {flat: -1, deal: 2, blag: 0, bluf: -2, men: 0},  w: 'RRT'},
  sanguin: {n: 'Sanguin',      nf: 'Sanguine',      d: 'S’énerve vite. Respecte ceux qui lui tiennent tête.',    a: {flat: 0, deal: -1, blag: 1, bluf: 0, men: 1},   w: 'FFFT'},
  loyal:   {n: 'Droit',        nf: 'Droite',        d: 'La parole avant tout. Déteste qu’on lui mente.',         a: {flat: 0, deal: 1, blag: 1, bluf: -2, men: -1},  w: 'TTF'},
  parano:  {n: 'Parano',       nf: 'Parano',        d: 'Voit des pièges partout. Rire le détend.',               a: {flat: -2, deal: 1, blag: 2, bluf: -1, men: -1}, w: 'TRR'},
  radin:   {n: 'Radin',        nf: 'Radine',        d: 'Compte les petites cuillères. Aime les affaires qui rapportent.', a: {flat: 0, deal: 2, blag: -1, bluf: 1, men: 0}, w: 'TRF'}
};
const CHIEFS = {
  turbo:   {n: 'Sami Turbo',        g: 'h', e: '👨🏽', age: 31, k: 'sanguin', hi: 'Parle vite, j’ai un scooter en double file.',              ok: 'Ça roule. » Il démarre avant la fin de ta phrase. « Appelle.', no: 'Descends de mon trottoir.'},
  bonne:   {n: 'Madame Bonnemaison', g: 'f', e: '👩🏻', age: 68, k: 'orgueil', hi: 'On ne parle jamais affaires avant le thé. Asseyez-vous.', ok: 'Vous avez de l’éducation. C’est devenu rare.', no: 'Raccompagnez cette personne. Par l’escalier de service.'},
  syndic:  {n: 'Bernard Cotis',     g: 'h', e: '👨🏻', age: 57, k: 'calcul',  hi: 'Point un de l’ordre du jour : toi. Point deux : le café est à un euro.', ok: 'Adopté à l’unanimité. J’étais seul à voter.', no: 'Motion rejetée. Et tu dois un euro pour le café.'},
  marq:    {n: 'La Marquise',       g: 'f', e: '👩🏾', age: 44, k: 'orgueil', hi: 'Tes ongles. On en parle, ou on fait semblant ?',          ok: 'Tu me plais. Reviens mardi, on s’occupera de tes cuticules.', no: 'La porte est derrière toi. Ne raye pas le parquet.'},
  huitre:  {n: 'Yann Le Perlec',    g: 'h', e: '🧔🏻', age: 52, k: 'radin',   hi: 'Une douzaine pour commencer. C’est toi qui régales.',     ok: 'Topons là. La main, elle est propre, c’est de l’iode.', no: 'La marée descend, et toi avec.'},
  jumeaux: {n: 'Castor Carillon',   g: 'h', e: '👨🏼', age: 38, k: 'parano',  hi: 'Mon frère dit non. Moi, je n’ai pas encore dit.',         ok: 'On est d’accord. C’est la première fois depuis 2009.', no: 'Mon frère avait raison. Ne lui répète jamais ça.'},
  fantom:  {n: 'Le Treizième',      g: 'h', e: '👨🏿', age: 40, k: 'parano',  hi: 'Tu ne m’as pas vu. D’ailleurs, tu parles à un pilier.',   ok: 'Marché conclu. Oublie mon visage. Oublie ce pilier.', no: 'Il n’y a personne ici. Il n’y a jamais eu personne.'},
  zen:     {n: 'Maître Cyprien',    g: 'h', e: '👨🏼', age: 50, k: 'loyal',   hi: 'Inspire. Expire. Combien de quartiers ?',                 ok: 'L’énergie circule. Le reste aussi.', no: 'Je sens un nœud. C’est toi, le nœud.'},
  dock:    {n: 'Gwen Le Dock',      g: 'f', e: '👱🏼‍♀️', age: 47, k: 'loyal',  hi: 'Ici, on dit les choses une fois. Le vent emporte le reste.', ok: 'Parole donnée. Chez nous, ça vaut du béton.', no: 'La grue est libre, si tu veux prendre de la hauteur.'},
  chasse:  {n: 'Dédé Sanglier',     g: 'h', e: '🧔🏻', age: 58, k: 'sanguin', hi: 'T’as mangé ? Non ? Alors on peut pas discuter.',          ok: 'Voilà ! Reprends du pâté. C’est pas une question.', no: 'Cours. Je compte jusqu’à dix. Je sais compter jusqu’à six.'},
  karao:   {n: 'Johnny Refrain',    g: 'h', e: '👨🏾', age: 45, k: 'orgueil', hi: 'Avant de parler, tu m’écoutes chanter. C’est la règle.',  ok: 'On a trouvé la bonne note. Enfin, moi, je l’ai trouvée.', no: 'Tu chantes faux. Et je ne parle pas de musique.'},
  papys:   {n: 'Papy Lucien',       g: 'h', e: '👨🏻', age: 81, k: 'calcul',  hi: 'J’étais là quand ton quartier était un champ. Parle fort.', ok: 'Marché conclu. Note-le, moi j’oublie. Lui, il n’oublie pas.', no: 'C’est l’heure de ma sieste. Et de la fin de ton rendez-vous.'},
  edel:    {n: 'Heidi Edelmann',    g: 'f', e: '👱🏼‍♀️', age: 42, k: 'radin',  hi: 'La route est fermée. Elle rouvre à partir de dix mille.',  ok: 'La route est ouverte. Jusqu’à nouvel ordre.', no: 'Attention à la descente. Elle est verglacée.'}
};
// après une relève, c'est quelqu'un d'autre qui s'assoit en face de toi
function chefP(k) {
  const g = S.gangs[k], gen = g.gen || 1, C = CHIEFS[k]; if (gen === 1) return Object.assign({id: 'chef' + k, nrj: 75, mood: clamp(g.rel + (g.war ? -25 : 0))}, C);
  const z = hsh(k + gen), f = z % 2, n = (f ? PRENOMS_F : PRENOMS_H)[(z >>> 3) % (f ? PRENOMS_F : PRENOMS_H).length], ks = Object.keys(CARA);
  return {id: 'chef' + k + gen, n: n + ' « la Relève »', g: f ? 'f' : 'h', e: (f ? FACES_F : FACES_H)[(z >>> 8) % 8], age: 24 + (z >>> 12) % 14, k: ks[(z >>> 16) % ks.length], nrj: 75, mood: clamp(g.rel + (g.war ? -25 : 0)),
    hi: f ? 'On m’a dit de me méfier de toi. J’ai dit : c’est qui ?' : 'Mon oncle te sous-estimait. Pas moi. Enfin, un peu.', ok: 'Ça me va. On fera mieux que les anciens.', no: 'T’es de l’ancienne époque, toi. Rentre.'};
}
const SUPC = {josette: 'loyal', loulou: 'radin', morue: 'sanguin', cachou: 'sanguin', bergere: 'loyal', gege: 'radin', baronne: 'orgueil', sourire: 'calcul', brouil: 'parano'};
const SUPF = {josette: ['👩🏻', 72], loulou: ['👨🏽', 46], morue: ['🧔🏻', 61], cachou: ['👨🏾', 34], bergere: ['👩🏼', 39], gege: ['👨🏼', 55], baronne: ['👩🏻', 58], sourire: ['👨🏻', 53], brouil: ['👨🏿', 50]};
const SUPHI = {josette: 'Finis ton assiette, on parlera après.', loulou: 'J’ai quatre minutes. Trois, maintenant.', morue: 'Monte à bord. Et ne touche pas au poisson.', cachou: 'QUOI ? AH, C’EST TOI ! ASSIEDS-TOI !', bergere: 'Attends, il y en a un qui manque. Douze… Voilà. Je t’écoute.', gege: 'Tu veux un caniche ou une épée ? Non ? Dommage.', baronne: 'Vous êtes en retard. Je le suis aussi, mais moi, c’est voulu.', sourire: 'Ouvrez la bouche. Pardon, vieille habitude.', brouil: 'Vous êtes venu seul. Je le sais. Vous, non.'};
const supP = s => ({id: 'sup' + s, n: SUPS[s].n, g: SUPS[s].g, e: SUPF[s][0], age: SUPF[s][1], k: SUPC[s], nrj: 70, mood: S.sup[s].rel, hi: ME(s === 'brouil' ? SUPHI[s].replace('venu seul', '<venu seul/venue seule>') : SUPHI[s]), ok: {josette: 'Marché conclu, mon petit. Prends de la confiture.', cachou: 'ON EST D’ACCORD ! TOUT LE MONDE A ENTENDU ?'}[s] || 'Marché conclu.', no: {josette: 'Non. Et tu n’auras pas de confiture.', brouil: 'Le brouillard se referme.'}[s] || 'On n’a plus rien à se dire.'});
const loN = n => n.replace(/^(Les?|La) /, m => m.toLowerCase()), aN = n => /^Le /.test(n) ? 'au ' + n.slice(3) : /^La /.test(n) ? 'à la ' + n.slice(3) : /^Les /.test(n) ? 'aux ' + n.slice(4) : 'à ' + n, deN = n => /^Le /.test(n) ? 'du ' + n.slice(3) : /^Les /.test(n) ? 'des ' + n.slice(4) : /^La /.test(n) ? 'de la ' + n.slice(3) : de(n);   // « face à la Marquise », « face au Treizième »
const carN = p => p.g === 'f' ? CARA[p.k].nf : CARA[p.k].n;
const isPast = k => /^les /.test(GANGS[k].c);
const duG = k => { const c = GANGS[k].c; return /^les /.test(c) ? 'des ' + c.slice(4) : /^le /.test(c) ? 'du ' + c.slice(3) : 'de ' + c; };   // « des Fantômes », « du Syndicat »
const gmem = (k, x) => { const g = S.gangs[k]; g.mem = g.mem || []; g.mem.unshift({t: S.t, x}); if (g.mem.length > 4) g.mem.pop(); };
const parW = v => v < 20 ? 'Ta parole ne vaut plus rien' : v < 40 ? 'On recompte derrière toi' : v < 60 ? 'On te croit à moitié' : v < 80 ? 'On peut compter sur toi' : 'Ta parole vaut une signature';

// ---------- Le face-à-face : trois tours pour convaincre ----------
const APPR = {
  flat: {n: 'Flatter',         e: '🌹', ten: -4, l: ['On m’a dit que vous étiez la seule personne sérieuse de la ville.', 'Votre quartier est mieux tenu que l’Élysée.', 'J’ai copié votre façon de plier les chaises. Personne n’a vu la différence.']},
  deal: {n: 'Parler chiffres', e: '📊', ten: 0,  l: ['Troisième colonne. C’est toi, en plus riche.', 'Chacun sa rue, chacun sa caisse, zéro ambulance.', 'J’ai fait un tableau. Avec des couleurs.']},
  blag: {n: 'Blaguer',         e: '😂', ten: -7, l: ['Votre videur m’a fouillé partout. Je me suis <senti aimé/sentie aimée>.', 'Vasseur m’a offert un café. Il était plus corsé que son dossier.', 'C’est l’histoire de deux guetteurs. Aucun des deux n’a rien vu.']},
  bluf: {n: 'Bluffer',         e: '🃏', ten: 7,  l: ['J’ai déjà l’accord de tous les autres.', 'J’ai soixante gars dehors. » Tu en as deux. Et un pigeon. « Soixante.', 'La mairie rase ta tour en mars. Je peux arranger ça.']},
  men:  {n: 'Menacer',         e: '👊', ten: 16, l: ['Je peux aussi revenir avec les chaises, les gars et la mauvaise humeur.', 'Elle est jolie, ta rue. Ce serait dommage.', 'Je demande une fois.']}
};
const REACT = {
  flat: [['« Garde le miel pour tes tartines. »', '« Tu dis ça à tout le monde. J’ai appelé. »', 'Le compliment tombe par terre. Personne ne le ramasse.'], ['« Hm. Continue. »', 'Un demi-sourire. L’autre moitié réfléchit.'], ['« Ah. Enfin quelqu’un qui a des yeux. »', '[Il/Elle] se redresse et ajuste un col déjà parfait.', '« Vous entendez, vous autres ? Prenez des notes. »']],
  deal: [['« Des chiffres, des chiffres… Tu me prends pour un tableur ? »', '[Il/Elle] regarde ta feuille comme une facture d’eau.'], ['« Ça se tient. Presque. »', '« Repasse-moi la deuxième ligne. »'], ['« Là, on parle la même langue. »', '[Il/Elle] sort une calculette. C’est bon signe.', '« J’aime pas, mais c’est propre et carré. »']],
  blag: [['Silence. Quelqu’un tousse dans le fond.', '« C’était une blague ? » Oui. « Ah. »', '[Il/Elle] ne rit pas. Le chien non plus.'], ['Un petit souffle par le nez. C’est déjà ça.', '« J’en connais une meilleure, mais plus tard. »'], ['[Il/Elle] rit si fort que les gardes du corps sursautent.', '« Arrête, j’ai mal aux côtes. Non, continue. »', 'Toute la table rigole. La tension s’en va chercher son manteau.']],
  bluf: [['« Tu transpires. »', '« J’ai vérifié pendant que tu parlais. C’est faux. »', '[Il/Elle] pose une photo sur la table. Toi, en train de mentir. Hier.'], ['« Peut-être. » [Il/Elle] ne te quitte pas des yeux.', '« Si tu le dis. »'], ['« … Tant que ça ? » [Il/Elle] a un peu pâli.', '[Il/Elle] pense à vérifier, puis n’ose pas.', '« Pourquoi personne ne m’a [prévenu/prévenue] ?! »']],
  men:  [['Quatre chaises raclent le sol en même temps.', '« Répète ? » Non, finalement.', 'Le chien se lève. Tu n’avais pas vu le chien.'], ['« On m’a déjà [menacé/menacée]. Des gens plus grands. »', '[Il/Elle] soutient ton regard, sans ciller.'], ['« Doucement. On discute, là. »', 'Pour la première fois, [il/elle] regarde la porte avant toi.', '« Respect. J’aurais dit pareil. »']]
};
let NEG = null;
// ce qu'on peut demander ; b = accord de départ, need = accord nécessaire
const GOALN = {
  paix:   {n: 'La paix',                   e: '🕊️', b: 2,   need: 48, d: 'Arrêter la guerre. Meilleur accord, meilleur prix'},
  pacte:  {n: 'Un pacte d’un an',          e: '🤝', b: 4,   need: 46, d: 'Ils ne t’attaquent plus, tu ne les attaques plus'},
  ally:   {n: 'Une alliance',              e: '🤜', b: -12, need: 62, d: 'Force +7, et on se défend ensemble'},
  quart:  {n: 'Un de leurs quartiers',     e: '🏘️', b: -8,  need: 55, d: 'À l’amiable, avec une valise. Meilleur accord, meilleur prix'},
  tribut: {n: 'Qu’ils te versent une part', e: '💰', b: -16, need: 58, d: 'Tous les mois pendant un an. Il faut être plus fort qu’eux'},
  tout:   {n: 'Toute la maison',           e: '🧳', b: -18, need: 60, d: 'Une énorme valise, et tous leurs quartiers passent chez toi'},
  contrat:{n: 'Un contrat de six mois',    e: '📄', b: 6,   need: 45, d: 'Une remise fixe sur tout ce qu’il te vend'},
  credit: {n: 'Du crédit',                 e: '🕰️', b: 0,   need: 50, d: 'Tu paies après avoir vendu, sans frais, pendant six mois'},
  exclu:  {n: 'L’exclusivité',             e: '🔒', b: -12, need: 60, d: 'Il ne livre plus que toi : bien plus de kilos, et des rivaux furieux'}
};
function negoGoals(kind, k) {
  const jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : !S.net ? 'Il te faut ton propre réseau' : false, p = kind === 'gang' ? chefP(k) : supP(k), g = kind === 'gang' ? S.gangs[k] : S.sup[k], used = jail || (S.used['ng' + k] ? 'Vous vous êtes déjà vus ce mois-ci' : false);
  const why = {ally: () => S.grade < 2 ? 'Il faut être chef de quartier' : S.parole < 28 ? 'Plus personne ne s’allie avec toi' : false, tribut: () => force() < gangPow(k) + 8 ? 'Il faut être nettement plus fort qu’eux' : g.tax && g.tax.t > 0 ? 'Ils paient déjà' : false, quart: () => S.used.turf ? 'Un seul mouvement par mois' : !gangQ(k).length ? 'Ils n’ont plus de quartier' : S.grade < 1 ? 'Il faut être dealer installé' : false,
    tout: () => S.grade < 2 ? 'Il faut être chef de quartier' : !gangQ(k).length ? 'Ils n’ont plus de quartier' : S.used.conq ? 'Une seule conquête par mois' : false,
    contrat: () => g.ct && g.ct.t > 0 ? 'Déjà un contrat en cours' : false, credit: () => g.cr > 0 ? 'Déjà en cours' : false, exclu: () => g.ex > 0 ? 'Déjà en cours' : S.grade < 1 ? 'Il faut être dealer installé' : false};
  const l = kind === 'gang' ? (g.war ? ['paix'] : [...(g.pact > 0 || g.ally ? [] : ['pacte']), ...(g.ally ? [] : ['ally']), 'quart', 'tout', 'tribut']) : ['contrat', 'credit', 'exclu'];
  return {e: kind === 'gang' ? GANGS[k].e : SUPS[k].e, p, cat: kind === 'gang' ? 'map' : 'came', title: 'Face ' + aN(p.n), text: `<div class="narr">${face(p, 74)}<p>« ${esc(p.hi)} »</p></div><p class="mut sm">${g.seen || kind === 'sup' ? '<b>' + esc(carN(p)) + '.</b> ' + esc(CARA[p.k].d) : 'Tu ne sais pas encore à qui tu as affaire.'} Ta parole : <b>${Math.round(S.parole)}</b>. Trois tours pour convaincre.</p><h4>Tu viens demander quoi ?</h4>`, choices: l.map(x => ({l: GOALN[x].e + ' ' + GOALN[x].n, s: x === 'tout' && gangQ(k).length ? 'Leurs ' + gangQ(k).length + ' quartiers contre une énorme valise : autour de ' + fmt(gangPrice(k)) : GOALN[x].d, dis: used || (why[x] && why[x]()) || false, f: () => negoStart(kind, k, x)})).concat([{l: 'Repartir'}])};
}
function negoStart(kind, k, goal) {
  const g = kind === 'gang' ? S.gangs[k] : S.sup[k], p = kind === 'gang' ? chefP(k) : supP(k); S.used['ng' + k] = 1; stat('nego');
  NEG = {kind, k, goal, p, acc: clamp(24 + GOALN[goal].b + (g.rel - 45) * 0.32 + (S.parole - 55) * 0.2 + pow('nego') * 2.4 + (S.malin - 25) * 0.08 + (kind === 'gang' && g.spy ? 6 : 0), 4, 60), ten: clamp(30 - (g.rel - 45) * 0.35 + (g.war ? 16 : 0), 5, 70), r: 1, u: {}, last: null, me1: null};
  return negoTurn();
}
function negoTurn() {
  const N = NEG, p = Object.assign({}, N.p, {mood: clamp(N.acc - N.ten * 0.35 + 22)}), kn = N.kind === 'sup' || S.gangs[N.k].seen;
  return {e: GOALN[N.goal].e, p, g2: 1, cat: N.kind === 'gang' ? 'map' : 'came', title: GOALN[N.goal].n, text: `<div class="face2">${face(p, 86)}<div><b>${esc(p.n)}</b><small>${kn ? esc(carN(p)) + '. ' + esc(CARA[p.k].d) : 'Caractère inconnu'}</small></div></div>` + (N.me1 ? `<div class="talk"><p class="mine">« ${esc(N.me1)} »</p><p>${esc(N.last)}</p></div>` : `<div class="talk"><p>« ${esc(p.hi)} »</p></div>`) + gaugeRow('🤝 Accord', N.acc) + gaugeRow('🌡️ Tension', N.ten, true) + `<p class="mut sm">Tour ${N.r} sur 3 · il faut <b>${GOALN[N.goal].need}</b> d’accord. À 100 de tension, la porte claque.</p>`,
    choices: Object.keys(APPR).map(a => ({l: APPR[a].e + ' ' + APPR[a].n, s: N.u[a] ? 'Déjà joué : moins fort' : '', f: () => negoPlay(a)})).concat([{l: '🚪 Partir', f: () => { NEG = null; return 'Tu te lèves. Personne ne te raccompagne.'; }}])};
}
function negoPlay(a) {
  const N = NEG, p = N.p, C = CARA[p.k]; let v = C.a[a] - (N.u[a] ? 1.1 : 0) + rnd(-0.75, 0.75); if (a === 'men' && N.kind === 'gang') v += clamp((force() - gangPow(N.k)) / 22, -1, 1.2); if (a === 'bluf') v += (S.malin - 35) / 55; if (a === 'deal') v += pow('compta') * 0.12;
  N.u[a] = 1; const b = v > 0.8 ? 2 : v > -0.6 ? 1 : 0; N.acc = clamp(N.acc + (b === 2 ? 15 + v * 4 : b === 1 ? 6 : -5 + v * 3)); N.ten = clamp(N.ten + APPR[a].ten + (b === 0 ? 17 : b === 2 ? -4 : 2)); N.me1 = ME(pick(APPR[a].l)); N.last = G(p, pick(REACT[a][b]));
  if (N.kind === 'gang') { if (a === 'men' && b === 0) gmem(N.k, 'Tu l’as ' + (p.g === 'f' ? 'menacée chez elle' : 'menacé chez lui')); if (a === 'bluf' && b === 0) S.parole = clamp(S.parole - 2); }
  if (N.ten >= 100) return negoSlam(); if (N.r >= 3) return negoEnd(); N.r++; return negoTurn();
}
function negoSlam() {
  const N = NEG, g = N.kind === 'gang' ? S.gangs[N.k] : S.sup[N.k], p = N.p; NEG = null; g.seen = 1; g.rel = clamp(g.rel - 16);
  if (N.kind === 'sup') { g.off = Math.max(g.off, 2); return {e: '🚪', cat: 'came', title: 'La porte claque', text: `<div class="narr">${face(p, 70, {mood: 12})}<p>« ${esc(p.no)} »</p></div><p class="mut sm">Injoignable pendant deux mois.</p>`, choices: [{l: 'Récupérer ton manteau', f: () => ok('Il manque un gant.', {stress: 6})}]}; }
  const w = !g.war && chance(0.3); if (w) startWar(N.k); gmem(N.k, 'Tu es <parti/partie> en claquant la porte'); return {e: '🚪', cat: 'map', title: 'La porte claque', text: `<div class="narr">${face(p, 70, {mood: 8})}<p>« ${esc(p.no)} »</p></div>${w ? '<p class="bad">C’est la guerre.</p>' : ''}`, choices: [{l: 'Récupérer ton manteau', f: () => ok('Il manque un gant. Et un bouton.', {stress: 8, resp: -3})}]};
}
function negoEnd() {
  const N = NEG, p = N.p, a = Math.round(N.acc), need = GOALN[N.goal].need, gang = N.kind === 'gang', k = N.k, g = gang ? S.gangs[k] : S.sup[k], cat = gang ? 'map' : 'came'; NEG = null; g.seen = 1;
  const head = m => `<div class="narr">${face(p, 74, {mood: m})}<p>`, f1 = clamp((a - need) / (100 - need), 0, 1);
  if (a < need) { g.rel = clamp(g.rel + (a > need - 12 ? 1 : -4)); return {e: '🤷', cat, title: 'Pas cette fois', text: head(34) + `« ${a > need - 12 ? 'C’est presque ça. Presque.' : esc(p.no)} »</p></div><p class="mut sm">Accord final : ${a}, il fallait ${need}. ${g.seen ? 'Au moins, tu sais maintenant à qui tu parles : ' + esc(carN(p).toLowerCase()) + '.' : ''}</p>`, choices: [{l: 'On retentera', f: () => ok(a > need - 12 ? 'Il ne manquait pas grand-chose.' : 'Le trajet du retour est très long.', {stress: 2, malin: 0.6})}]}; }
  if (a >= 90 && gang) ach('nego'); if (gang) stat('accord'); const win = (t, o) => ({e: '🤝', cat, title: 'Marché conclu', text: head(88) + `« ${esc(p.ok)} »</p></div><p>${t}</p><p class="mut sm">Accord final : ${a}.</p>`, choices: o});
  if (N.goal === 'paix') { const pr = inf((9000 + g.pow * 450 * (1 + S.grade * 0.5)) * (1.05 - f1 * 0.95)); return win('La paix, contre <b>' + fmt(pr) + '</b>.', [{l: 'Signer', s: fmt(pr), dis: poor(pr), f: () => { pay(pr); g.war = false; g.w = null; g.rel = 40 + Math.round(f1 * 14); g.pact = 6; gmem(k, 'Tu as signé la paix'); ach('paix'); logm('🕊️ Paix signée avec ' + loN(GANGS[k].n) + '.'); return ok('Signée sur une nappe en papier. Quelqu’un a dessiné un canard dessus.', {stress: -9, resp: 6}); }}, {l: 'Finalement, non', f: () => { g.rel = clamp(g.rel - 8); return 'Le canard restera sans signature.'; }}]); }
  if (N.goal === 'pacte') { const t = a >= 78 ? 18 : 12; return win(`Pendant <b>${t} mois</b>, personne ne touche à personne.`, [{l: 'Se serrer la main', f: () => { g.pact = t; g.rel = clamp(g.rel + 8 + f1 * 8); gmem(k, 'Vous avez signé un pacte'); logm('🤝 Pacte de ' + t + ' mois avec ' + loN(GANGS[k].n) + '.'); return ok('Une poignée de main un peu longue. Un peu forte. Mais sincère.', {stress: -4, resp: 5}); }}]); }
  if (N.goal === 'ally') return win('Alliés. Vos ennemis sont les mêmes, et vos fêtes aussi.', [{l: 'Trinquer', f: () => { g.ally = true; g.pact = 0; g.rel = clamp(Math.max(g.rel, 62) + f1 * 14); ach('allie'); gmem(k, 'Vous êtes alliés'); logm('🤜 Alliance avec ' + loN(GANGS[k].n) + '.'); return ok('Il y a eu un discours. Il y a eu un buffet.', {resp: 12, happy: 3}); }}]);
  if (N.goal === 'quart') { const q = gangQ(k).map(x => { const [c, i] = x.split(':'); return [c, +i]; }).sort((x, y) => CITIES[y[0]].p - CITIES[x[0]].p).slice(0, 3), fx1 = 1.02 - f1 * 0.55; return win('Lequel ? La remise dépend de votre bonne entente : <b>−' + Math.round((1 - fx1) * 100 + 0.4) + ' %</b>.', q.map(([c, i]) => { const pr = Math.round(quartPrice(k, c) * fx1); return {l: CITIES[c].q[i] + ' (' + CITIES[c].n + ')', s: fmt(pr), dis: poor(pr), f: () => { pay(pr); S.used.turf = 1; g.rel = clamp(g.rel - 2); return takeQ(c, i, ok('Une valise, une poignée de main, un quartier.', {resp: 14, dos: 2})); }}; }).concat([{l: 'Trop cher'}])); }
  if (N.goal === 'tout') { const l = conqL(k), pr = Math.round(gangPrice(k) * (1.1 - f1 * 0.45)); return win(`Toute la maison, <b>${l.length} quartier${l.length > 1 ? 's' : ''}</b> et leurs gérants, contre <b>${fmt(pr)}</b>.`, [{l: '🧳 Poser la valise', s: fmt(pr), dis: poor(pr), f: () => buyGang(k, pr)}, {l: 'Trop cher', f: () => { g.rel = clamp(g.rel - 3); return 'La valise repart. Elle a l’air déçue.'; }}]); }
  if (N.goal === 'tribut') { const v = inf((1600 + gangQ(k).length * 1500) * (1 + S.grade * 0.9) * (0.7 + f1 * 0.8)); return win(`Ils te versent <b>${fmt(v)}</b> par mois pendant un an. Avec le sourire. Un petit sourire.`, [{l: 'Tendre la main', f: () => { g.tax = {a: v, t: 12}; g.rel = clamp(g.rel - 9); gmem(k, 'Tu leur prends une part tous les mois'); logm('💰 ' + GANGS[k].n + ' : tribut de ' + fmt(v) + ' par mois.'); return ok('Première enveloppe. Ils ont compté devant toi, très lentement.', {resp: 14}); }}]); }
  if (N.goal === 'contrat') { const d = 0.06 + f1 * 0.12; return win(`Six mois à <b>−${Math.round(d * 100)} %</b> sur tout.`, [{l: 'Signer', f: () => { g.ct = {d, t: 6}; g.rel = clamp(g.rel + 5); return ok('Signé au dos d’un ticket de caisse. En trois exemplaires.', {resp: 2}); }}]); }
  if (N.goal === 'credit') return win('Tu paies après avoir vendu, sans frais, pendant six mois.', [{l: 'Topper', f: () => { g.cr = 6; g.rel = clamp(g.rel + 3); return ok('Il note ton nom dans un petit carnet. Il souligne deux fois.', {resp: 2}); }}]);
  return win('Il ne livre plus que toi, pendant huit mois. Les autres vont l’apprendre.', [{l: 'Trinquer', f: () => { g.ex = 8; g.rel = clamp(g.rel + 6); for (const x of liveGangs()) { S.gangs[x].rel = clamp(S.gangs[x].rel - 4); S.gangs[x].pow = clamp(S.gangs[x].pow - 2); } return ok('Les rivaux cherchent un nouveau fournisseur. Et un coupable.', {resp: 9}); }}]);
}

// ---------- Prendre un quartier ----------
const quartPrice = (o, c) => inf(26000 * CITIES[c].p * (1 + gangQ(o).length * 0.12) * (1 + S.grade * 0.35));
function takeQ(c, i, why) {
  const q = CITIES[c].q[i], k = S.grade >= 1 ? 'hall' : 'coin', nf = mkFour(k, c, i, {R: 3.2, p: Math.round(KINDS[k].p * S.eco.infl * 0.6), vois: 38}); S.q[qk(c, i)] = 'me'; S.net.fours.push(nf); stat('take'); logm('🗺️ ' + q + ' (' + CITIES[c].n + ')' + (plQ(q) ? ' passent' : ' passe') + ' sous ton nom.');
  return why + ' Leur hall tourne déjà : il change juste de nom.';
}
// rompre un pacte se paie en parole
const breakPact = k => { const g = S.gangs[k]; if (!(g.pact > 0)) return ''; g.pact = 0; S.parole = clamp(S.parole - 18); gmem(k, 'Tu as rompu le pacte'); g.rel = clamp(g.rel - 20); return ' Et le pacte ? Quel pacte ?'; };
function quartModal(c, i) {
  if (nemHold(qk(c, i))) return nemQuart(c, i);
  const o = S.q[qk(c, i)], q = CITIES[c].q[i], f = fours(x => x.city === c && x.qi === i)[0], back = {l: 'Retour', f: () => cityModal(c)};
  if (o === 'me' && f) return {e: KINDS[f.k].e, cat: 'net', title: q, text: `<div class="uscene">${fourScene(f, true)}</div>`, choices: [{l: '📍 Y aller', f: () => { S.tab = 'work'; WSUB = 'ter'; S.fv = f.id; return null; }}, back]};
  if (o === 'me' || !o) return S.net ? openKind(c, i) : {e: '🏚️', cat: 'map', title: q, text: '<p>Personne ne tient ce quartier. Pas encore.</p>', choices: [{l: '🎒 Monter ton réseau', dis: canDo('lancer') === true ? false : canDo('lancer'), f: () => launchName()}, back]};
  const G1 = GANGS[o], g = S.gangs[o], p = winP(o), price = quartPrice(o, c), tr = inf(6000 * (1 + S.grade)), pt = clamp(0.2 + S.malin / 190 + pow('nego') * 0.03 + (g.spy ? 0.18 : 0), 0.15, 0.85), ch = chefP(o);
  const block = !S.net ? 'Il te faut ton propre réseau' : S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.grade < 1 ? 'Il faut être dealer installé' : g.ally ? 'C’est ton allié' : S.used.turf ? 'Un seul mouvement par mois' : false, pc = g.pact > 0 ? ' · rompt votre pacte, parole −18' : '';
  return {e: G1.e, cat: 'map', title: q, text: `<div class="narr">${face(ch, 58)}<p>Tenu par <b>${esc(loN(G1.n))}</b>. ${esc(G1.d)}</p></div>${gaugeRow('💪 Ta force', force())}${gaugeRow('🥊 Leur force', gangPow(o))}`, choices: [
    {l: '✊ Le prendre de force', s: Math.round(p * 100) + ' % de réussite · ' + riskTxt(dieP(o)) + pc, dis: block, f: () => { S.used.turf = 1; const bp = breakPact(o); g.rel = clamp(g.rel - 24); gmem(o, 'Tu as attaqué ' + loQ(q)); if (chance(p)) { g.pow = clamp(g.pow - 8); if (!g.war && chance(0.35)) startWar(o); return takeQ(c, i, ok('Ils sont partis en courant. L’un d’eux a oublié sa chaussure.', {resp: 26, heat: 9, dos: 4, stress: 6}) + bp); } if (!g.war && chance(0.5)) startWar(o); for (const x of crewOf('secu')) x.loy = clamp(x.loy - 5); if (crewOf('secu').length && chance(0.3)) { const x = pick(crewOf('secu')); x.off = 2; } return riskDie(dieP(o), 'Une embrouille de quartier de trop, un soir, ' + aV(c) + '.', ok('Repoussés. Tes gars rentrent en boitant, et toi aussi.', {health: -13, resp: -8, heat: 8, dos: 4, stress: 10}) + bp); }},
    {l: '💼 Le racheter au prix fort', s: fmt(price) + ' · moins cher en négociant avec le chef', dis: block || (g.war ? 'Vous êtes en guerre' : g.rel < 45 ? 'Ils ne te font pas confiance (' + Math.round(g.rel) + '/45)' : poor(price)), f: () => { S.used.turf = 1; pay(price); g.rel = clamp(g.rel - 4); return takeQ(c, i, ok('Une valise, une poignée de main, un quartier.', {resp: 14, dos: 2})); }},
    {l: '🐍 Retourner un de leurs gars', s: fmt(tr) + ' · ' + Math.round(pt * 100) + ' % de réussite' + pc, dis: block || poor(tr), f: () => { S.used.turf = 1; pay(tr); const bp = breakPact(o); if (chance(pt)) { g.pow = clamp(g.pow - 5); return takeQ(c, i, ok('Un matin, tout le quartier a changé de casquette.', {resp: 18, malin: 1}) + bp); } g.rel = clamp(g.rel - 26); if (chance(0.35)) startWar(o); return ok('Il a pris l’enveloppe, et il a tout raconté à son patron. Avec des gestes.', {resp: -5, stress: 5}) + bp; }},
    {l: G1.e + ' Voir ' + loN(ch.n), f: () => gangModal(o)}, back]};
}

// ---------- La page d'un gang ----------
function gangModal(k) {
  const g = S.gangs[k], G1 = GANGS[k]; if (g.dead) return {e: G1.e, cat: 'map', title: G1.n, text: '<p>Ce gang n’existe plus. On en parle encore au bar.</p>', choices: [F0]};
  const p = chefP(k), prison = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, jl = prison || (!S.net ? 'Il te faut ton propre réseau' : false), gift = inf(2500 + S.grade * 3500), sp = g.spy && S.net ? S.net.crew.find(x => x.id === g.spy.id) : null, ch = [];
  const X = {m: 'eclair', k, l: conqL(k)}, nq = X.l.length, tw = !S.net ? jl : conqWhy() || (g.ally ? (isPast(k) ? 'Ce sont tes alliés' : 'C’est ton allié') : !nq ? 'Ils n’ont plus de quartier' : false), met = S.used['ng' + k] ? 'Vous vous êtes déjà vus ce mois-ci' : false;
  if (g.war) { const w = warO(k); ch.push({w: 1, l: '⚔️ Jouer la manche ' + w.n, s: S.used['wr' + k] ? '' : 'Tiens, frappe ou ruse. À trois, tu peux tout prendre', dis: jl || (S.used['wr' + k] ? 'Prochaine manche le mois prochain' : false), f: () => warModal(k)}); }
  ch.push({w: 1, l: '🗣️ Le rencontrer'.replace('Le', p.g === 'f' ? 'La' : 'Le'), s: g.war ? 'Négocier la paix en face à face' : 'Pacte, alliance, quartier, tribut', dis: jl || met, f: () => negoGoals('gang', k)});
  if (g.ally) ch.push({w: 1, l: '🗡️ Les trahir', s: 'Gros gain, et ta parole ne vaudra plus grand-chose', dis: jl, f: () => betrayModal(k)});
  if (!g.war) ch.push(g.ally ? {w: 1, l: '💔 Rompre l’alliance proprement', s: 'Relation −, parole intacte', dis: jl, f: () => { g.ally = false; g.rel = clamp(g.rel - 22); gmem(k, 'Tu as rompu l’alliance'); return 'Vous ne vous suivez plus sur les réseaux non plus.'; }} : {w: 1, l: '⚔️ Leur déclarer la guerre', s: 'Une manche par mois. À trois, tu peux tout prendre' + (g.pact > 0 ? ' · rompt votre pacte, parole −18' : ''), dis: jl || (S.grade < 1 ? 'Il faut être dealer installé' : false), f: () => { breakPact(k); startWar(k); return warModal(k); }});
  if (S.net && S.grade >= 4 && !isVas(k)) ch.push({w: 1, l: '👊 Les faire bosser pour toi', s: nq ? Math.round(vasP(k) * 100) + ' % de chances · ' + fmt(vasPay(k)) + '/mois pour toi, ils gardent leurs quartiers' : '', dis: vasWhy(k), f: () => vasGo(k)});
  if (!g.ally) ch.push({w: 1, l: '⚡ L’attaque éclair', s: nq > 1 ? 'Leurs ' + nq + ' quartiers en une nuit, sans prévenir' : 'Leur quartier en une nuit, sans prévenir', dis: tw, f: () => assautModal(X)});
  if (!g.war) ch.push({w: 1, l: '🧳 Racheter tout le gang', s: nq ? 'Autour de ' + fmt(gangPrice(k)) + ', à négocier en face à face' : '', dis: jl || (S.grade < 2 ? 'Il faut être chef de quartier' : !nq ? 'Ils n’ont plus de quartier' : S.used.conq ? 'Une seule conquête par mois' : met), f: () => negoStart('gang', k, 'tout')});
  ch.push({l: '🎁 Un cadeau', s: fmt(gift) + ' · relation +', dis: prison || (S.used['gf' + k] ? 'Déjà fait ce mois-ci' : poor(gift)), f: () => { S.used['gf' + k] = 1; pay(gift); g.rel = clamp(g.rel + (p.k === 'radin' ? 15 : 11)); gmem(k, 'Tu as envoyé un cadeau'); return pick(['Un jambon entier et une enveloppe. Le jambon a fait plus d’effet.', 'Une montre. Ils ont vérifié qu’elle ne faisait pas tic-tac.', 'Un karaoké portable. Tu le regrettes déjà.']); }});
  if (sp) ch.push({l: '🕵️ Faire rentrer ' + first(sp), s: 'Couverture : ' + Math.round(g.spy.cov) + '/100', dis: prison, f: () => spyHome(k)}); else ch.push({l: '🕵️ Un infiltré', s: 'Leurs plans, en direct', dis: jl || (S.grade < 1 ? 'Il faut être dealer installé' : S.net && S.net.crew.some(x => x.role !== 'ger' && !(x.off > 0) && !isBras(x)) ? false : 'Personne de disponible'), f: () => spyPick(k)});
  ch.push({l: '🐀 Les balancer', s: 'Force −, mais si ça se sait…', dis: jl || (S.used.bal ? 'Déjà fait ce mois-ci' : false), f: () => { S.used.bal = 1; if (chance(0.68)) { g.pow = clamp(g.pow - ri(6, 12)); return ok('Descente chez eux à l’aube. Ils cherchent qui a parlé.', {heat: -5}); } g.rel = 0; gmem(k, 'Tu les as balancés'); S.parole = clamp(S.parole - 12); startWar(k); return ok('Quelqu’un a reconnu ta voix. Tu aurais dû faire un accent.', {resp: -25}); }}, F0);
  const st = g.war ? '⚔️ En guerre contre toi' : isVas(k) ? '👊 ' + (isPast(k) ? 'Ils bossent' : 'Bosse') + ' pour toi : ' + fmt(vasPay(k)) + ' par mois' : g.ally ? '🤜 Ton allié' : g.pact > 0 ? '🤝 Pacte, encore ' + g.pact + ' mois' : 'Neutre', w = g.war ? warO(k) : null, qs = gangQ(k);
  return {e: G1.e, g2: 1, cat: 'map', title: G1.n, re: () => gangModal(k), text: `<div class="face2">${face(p, 80)}<div><b>${esc(p.n)}</b><small>${g.seen || sp ? esc(carN(p)) + '. ' + esc(CARA[p.k].d) : 'Vous ne vous êtes jamais parlé.'}</small><small>« ${esc(p.hi)} »</small></div></div>${w ? warPips(w) : ''}${gaugeRow('🤝 Relation', g.rel)}${gaugeRow('🥊 Leur force', gangPow(k))}${S.net ? gaugeRow('💪 Ta force', force()) : ''}${sp ? gaugeRow('🕵️ ' + esc(first(sp)) + ', infiltré' + (sp.g === 'f' ? 'e' : ''), g.spy.cov) : ''}<p class="mut sm">${st}.${g.tax && g.tax.t > 0 ? ' Ils te versent ' + fmt(g.tax.a) + ' par mois, encore ' + g.tax.t + ' mois.' : ''} ${qs.length} quartier${qs.length > 1 ? 's' : ''}${qs.length ? ' : ' + esc(qs.slice(0, 5).map(x => { const [c, i] = x.split(':'); return CITIES[c].q[i]; }).join(', ')) : ''}.</p>` + (g.mem && g.mem.length ? `<h4>Ce que ${p.g === 'f' ? 'la cheffe' : 'le chef'} retient de toi</h4>` + g.mem.map(m => `<div class="logl">${esc(ME(m.x))}</div>`).join('') : ''), choices: ch};
}

// ---------- La guerre, manche par manche ----------
const TAC = {
  T: {n: 'Tenir le quartier', e: '🧱', bat: 'F', d: 'Bat ceux qui foncent. Perd contre la ruse.'},
  F: {n: 'Leur rentrer dedans', e: '👊', bat: 'R', d: 'Bat ceux qui rusent. Perd contre ceux qui tiennent.'},
  R: {n: 'Les embrouiller', e: '🦊', bat: 'T', d: 'Bat ceux qui tiennent. Perd contre ceux qui foncent.'}
};
const WHINT = {T: ['Ils empilent des frigos devant leur hall.', 'Personne n’est sorti de chez eux depuis deux jours.', 'Ils ont commandé trente pizzas et quarante cadenas.'], F: ['Huit scooters font le plein en même temps.', 'Leurs gars font des pompes dans la cour. En rythme.', 'Quelqu’un a acheté tout le stock de talc et de battes en mousse.'], R: ['Quelqu’un a loué trente perruques.', 'Un camion de glaces tourne dans ton quartier. En janvier.', 'Leur chef a passé la matinée dans un magasin de farces et attrapes.']};
const WRES = {
  T: {w: ['Ils ont foncé droit dans trente-huit caddies. Le bruit était magnifique.', 'Ils ont chargé. La porte n’a pas bougé. Eux, si.'], n: ['Deux heures à se regarder derrière des frigos. Match nul.', 'Tout le monde a tenu. Personne n’a rien gagné, à part un rhume.'], l: ['Pendant que tu gardais le hall, ils sont passés par la laverie. Et repartis avec la recette.', 'Tu gardais la porte. Elle donnait sur un placard.']},
  F: {w: ['Ils enfilaient leurs perruques. Personne n’a eu le temps de finir.', 'Leur plan tenait sur trois pages. Vous êtes arrivés à la première.'], n: ['Deux équipes ont foncé en même temps. On a fini aux urgences, dans la même salle d’attente.', 'Grosse mêlée, petit résultat. Quelqu’un a perdu une dent. On ne sait pas qui.'], l: ['Vous avez chargé un mur de frigos. Les frigos ont gagné.', 'Ils vous attendaient assis. Avec des chips.']},
  R: {w: ['Ils gardaient la porte de devant. Vous êtes sortis par celle de derrière, avec leur canapé.', 'Une fausse livraison, un faux facteur, une vraie victoire.'], n: ['Ton faux camion a croisé leur faux camion. Tout le monde s’est salué.', 'Deux plans géniaux, zéro résultat. Beaucoup de perruques par terre.'], l: ['Ton plan était brillant. Ils ont frappé avant la fin de l’explication.', 'Tes gars étaient déguisés en plombiers. Eux, ils avaient des bras.']}
};
const warO = k => { const g = S.gangs[k]; if (!g.w) g.w = {a: 0, b: 0, n: 1, h: [], rf: 0}; return g.w; };
const warPips = w => `<div class="pips"><span>Toi</span>${[0, 1, 2].map(i => `<i class="${i < w.a ? 'me' : ''}"></i>`).join('')}<b>Manche ${w.n}</b>${[2, 1, 0].map(i => `<i class="${i < w.b ? 'eux' : ''}"></i>`).join('')}<span>Eux</span></div>`;
function warModal(k) {
  const g = S.gangs[k], w = warO(k), p = chefP(k), rc = inf(3500 + 4500 * S.grade * S.grade), C = CARA[p.k];
  if (!w.nx) { w.nx = pick(C.w.split('')); const right = chance(clamp(0.52 + S.malin / 320 + (g.spy ? 0.3 : 0) + pow('guet') * 0.02, 0, 0.96)); w.hi = pick(WHINT[right ? w.nx : pick('TFR'.split('').filter(x => x !== w.nx))]); w.sure = g.spy ? 2 : S.malin > 45 ? 1 : 0; }
  const b = winP(k), pr = x => clamp(b + (TAC[x].bat === w.nx ? 0.32 : x === w.nx ? 0 : -0.27) + (w.rf ? 0.12 : 0), 0.05, 0.96); w.pr = {T: pr('T'), F: pr('F'), R: pr('R')};
  return {e: '⚔️', p, g2: 1, cat: 'map', title: 'Contre ' + GANGS[k].c, re: () => warModal(k), text: `<div class="face2">${face(p, 72, {mood: 16})}<div><b>${esc(p.n)}</b><small>${g.seen || g.spy ? esc(carN(p)) + '. ' + esc(CARA[p.k].d) : 'Tu ne connais pas encore ses habitudes.'}</small></div></div>${warPips(w)}<div class="hint"><b>👀 On te rapporte</b><p>« ${esc(w.hi)} »</p><small>${['Source : un guetteur, de loin, sans ses lunettes', 'Source : plutôt sérieuse', 'Source : ton infiltré'][w.sure]}</small></div><p class="mut sm ctr">Ta force : <b>${force()}</b> · la leur : <b>${gangPow(k)}</b></p>`, choices: [
    ...Object.keys(TAC).map(x => ({w: 1, l: TAC[x].e + ' ' + TAC[x].n, s: TAC[x].d, f: () => warPlay(k, x)})),
    {l: w.rf ? '🚐 Renforts ✓' : '🚐 Renforts', s: w.rf ? 'En place' : fmt(rc) + ' · chances +12 %', dis: w.rf ? ' ' : poor(rc), f: () => { pay(rc); w.rf = 1; return warModal(k); }},
    {l: 'Plus tard', s: riskTxt(dieP(k) * 0.35)}]};
}
function warPlay(k, x) {
  const g = S.gangs[k], w = warO(k), en = w.nx, r = TAC[x].bat === en ? 'w' : x === en ? 'n' : 'l', win = chance(w.pr[x]); S.used['wr' + k] = 1; const p = chefP(k), die = dieP(k) * 0.35; g.seen = 1;
  w.nx = null; w.rf = 0; w.n++; const T1 = WRES[x], txt = win ? pick(r === 'l' ? ['Mauvais plan, bonne équipe. Ça passe, de justesse.', 'Rien ne s’est passé comme prévu. Mais ça s’est passé.'] : T1.w) : pick(r === 'w' ? ['C’était le bon plan. Il manquait juste des bras.', 'Ils étaient plus nombreux que ton idée.'] : r === 'n' ? T1.n : T1.l);
  let o; if (win) { w.a++; w.h.push(1); g.pow = clamp(g.pow - 6); o = ok(txt, {resp: 8 + S.grade * 4, heat: 5, dos: 2, stress: 3}); } else { w.b++; w.h.push(0); g.pow = clamp(g.pow + 1); const c = crewOf('secu'), hurt = c.length && chance(0.3) ? pick(c) : null; if (hurt) hurt.off = 2; o = ok(txt + (hurt ? ' ' + first(hurt) + ' est à l’hôpital pour deux mois.' : ''), {resp: -5, health: -7, heat: 6, dos: 2, stress: 8, sale: -Math.min(Math.max(0, S.sale) * 0.06, mny(1800))}); if (chance(die * (S.net.upg.clini ? 0.5 : 1))) { pushModal(deathModal('La manche de trop, contre ' + GANGS[k].c + '.')); return null; } }
  logm('⚔️ Contre ' + GANGS[k].c + ' : manche ' + (win ? 'gagnée' : 'perdue') + ', ' + w.a + ' à ' + w.b + '.');
  const next = w.a >= 3 ? {l: 'En finir', f: () => warWon(k)} : w.b >= 3 ? {l: 'Encaisser', f: () => warLost(k)} : {l: 'Rentrer', s: 'Prochaine manche le mois prochain'};
  return {e: win ? '🏅' : '🩹', p, cat: 'map', big: true, title: win ? 'Manche gagnée' : 'Manche perdue', text: `<div class="vs"><span>${TAC[x].e}<small>Toi</small></span><b>contre</b><span>${TAC[en].e}<small>Eux</small></span></div>${warPips(Object.assign({}, w, {n: w.n - 1}))}<p>${esc(o)}</p>`, choices: [next]};
}
function warWon(k) {
  const g = S.gangs[k], w = warO(k), p = chefP(k), q = gangQ(k), t = inf((2200 + q.length * 1900) * (1 + S.grade)); if (!w.fin) { w.fin = 1; if (!w.b) ach('manches'); stat('guerre'); }
  const end = () => { g.war = false; g.w = null; };
  return {e: '🏆', p, cat: 'map', big: true, title: 'Ils demandent la fin', text: `<div class="narr">${face(p, 74, {mood: 22})}<p>Trois manches. ${esc(p.n)} pose un drapeau blanc sur la table. C’est une serviette de restaurant. « Bon. On fait quoi, maintenant ? »</p></div>`, choices: [
    {l: '🏰 L’assaut final : tout prendre', s: q.length > 1 ? 'Leurs ' + q.length + ' quartiers d’un coup. Raté, tu prends cher' : 'Leur dernier quartier, et le gang disparaît', dis: !q.length ? 'Ils n’ont plus de quartier' : S.used.conq ? 'Une seule conquête par mois' : false, f: () => assautModal({m: 'final', k, l: conqL(k)})},
    {l: '🏘️ Un quartier, et on se serre la main', s: 'Paix, respect, et ta parole y gagne', dis: q.length ? false : 'Ils n’ont plus de quartier', f: () => { end(); g.rel = 40; g.pow = clamp(g.pow - 10); g.pact = 12; S.parole = clamp(S.parole + 7); gmem(k, 'Tu as gagné la guerre sans les humilier'); const [c, i] = pick(q).split(':'); logm('🏆 Guerre gagnée contre ' + loN(GANGS[k].n) + '.'); return takeQ(c, +i, ok('Propre. On en parlera longtemps, et en bien.', {resp: 40, happy: 6, stress: -10})); }},
    ...(S.grade >= 5 && q.length ? [{l: '👊 Qu’ils bossent pour toi', s: fmt(vasPay(k)) + ' par mois, et ils vendent pour ton cartel', f: () => { end(); vasSet(k); logm('🏆 Guerre gagnée contre ' + loN(GANGS[k].n) + '.'); return ok(G(p, '[Il/Elle] plie le drapeau blanc, en fait une serviette, et te sert un verre. « À vos ordres. »'), {resp: 55, stress: -6}); }}] : []),
    {l: '💰 Qu’ils paient, pendant un an', s: fmt(t) + ' par mois · rancune', f: () => { end(); g.rel = 16; g.pow = clamp(g.pow - 8); g.tax = {a: t, t: 12}; gmem(k, 'Tu as gagné la guerre, et ils paient encore'); logm('🏆 Guerre gagnée contre ' + loN(GANGS[k].n) + ' : ils paient.'); return ok('Première enveloppe. Dedans, il y a aussi un dessin. Il n’est pas gentil.', {resp: 32, stress: -5}); }},
    {l: '🏳️ Leur retirer leur nom', s: 'Le gang disparaît, tu récupères jusqu’à trois quartiers', dis: q.length > 3 || g.pow > 42 ? 'Encore trop solides : force ' + Math.round(g.pow) + ', ' + q.length + ' quartiers. Il faut 42 et 3 au plus' : false, f: () => { end(); S.parole = clamp(S.parole - 4); killGang(k); return null; }}]};
}
function warLost(k) {
  const g = S.gangs[k], p = chefP(k), c = inf((12000 + g.pow * 500) * (1 + S.grade * 0.7)), l = S.net.fours.slice().sort((a, b) => fourValue(a) - fourValue(b)), f = l[0], end = r => { g.war = false; g.w = null; g.rel = r; };
  return {e: '🏳️', p, cat: 'map', big: true, title: 'Trois manches pour eux', text: `<div class="narr">${face(p, 74, {mood: 90})}<p>${esc(p.n)} s’assoit sur ta chaise. Il croise les jambes. « Elle est confortable. Tu proposes quoi ? »</p></div>`.replace('Il croise', p.g === 'f' ? 'Elle croise' : 'Il croise'), choices: [
    {l: '🏘️ Leur céder ' + (f ? loQ(qName(f)) : 'un quartier'), s: 'La guerre s’arrête', dis: l.length > 1 ? false : 'C’est ton dernier terrain', f: () => { end(38); S.net.fours = S.net.fours.filter(x => x !== f); S.q[qk(f.city, f.qi)] = k; if (S.fv === f.id) S.fv = null; logm('🏳️ Guerre perdue contre ' + loN(GANGS[k].n) + '.'); return ok('Ils ont changé le tag dans l’heure. Le canapé est resté.', {resp: -20, stress: -4, happy: -8}); }},
    {l: '💶 Payer pour que ça s’arrête', s: fmt(c), dis: poor(c), f: () => { pay(c); end(32); logm('🏳️ Guerre perdue contre ' + loN(GANGS[k].n) + '.'); return ok('Ils ont recompté. Deux fois. En chantant.', {resp: -16, stress: -2, happy: -5}); }},
    {l: '😤 Refuser. On repart à zéro', s: 'La guerre continue, l’équipe fatigue', f: () => { g.w = null; warO(k); return ok('« Très bien. » Il se lève, et il emporte la chaise.'.replace('Il se lève, et il', p.g === 'f' ? 'Elle se lève, et elle' : 'Il se lève, et il'), {loy: -6, stress: 8, resp: 4}); }}]};
}

// ---------- L'infiltré ----------
function spyPick(k) {
  const l = S.net.crew.filter(p => p.role !== 'ger' && !(p.off > 0) && !isBras(p)).sort((a, b) => spyFit(b) - spyFit(a));
  return {e: '🕵️', cat: 'map', title: 'Qui envoyer ?', text: `<p class="mut">Pendant sa mission, tu te passes de ses services. Chaque mois, sa couverture s’use. Un discret tient plus longtemps qu’un bavard, et quelqu’un que tu traites mal peut se plaire là-bas.</p>`, choices: l.slice(0, 7).map(p => ({l: ROLES[p.role].e + ' ' + p.n, s: '★'.repeat(p.sk) + ' · ' + traitN(p) + ' · ' + loyG(p) + ' · ' + (spyFit(p) > 5 ? 'parfait pour ça' : spyFit(p) > 1 ? 'peut le faire' : 'mauvaise idée'), f: () => { S.gangs[k].spy = {id: p.id, m: 0, cov: clamp(58 + spyFit(p) * 5, 30, 92), mad: p.loy < 40 ? 1 : 0}; p.off = 99; p.spy = k; logm('🕵️ ' + p.n + ' part chez ' + loN(GANGS[k].n) + '.'); return ok(G(p, pick(['Nouvelle casquette, nouveau prénom. {p} a choisi « Jean-Michel ». On ne sait pas pourquoi.', '{p} te rend ses clés. « Si ça tourne mal, arrose ma plante. »'])), {malin: 1}); }})).concat([{l: 'Personne'}])};
}
const spyFit = p => p.sk * 1.6 + ({muet: 4, malin: 4, pro: 2, fidele: 2, parano: 1, coeur: -1, nerveux: -3, bavard: -5, influ: -6, flambeur: -2}[p.trait] || 0) + (p.loy - 55) / 14;
function spyBack(k) { const g = S.gangs[k], s = g.spy; g.spy = null; const p = s && S.net && S.net.crew.find(x => x.id === s.id); if (p) { p.off = 0; delete p.spy; } return p; }
function spyHome(k) { const m = S.gangs[k].spy ? S.gangs[k].spy.m : 0, p = spyBack(k); if (!p) return null; p.xp = 20; loyF(p, 9, 'Tu l’as fait rentrer à temps de chez ' + GANGS[k].c); return okp(p, '{p} rentre avec ' + (m > 3 ? 'des plans, des noms et leur recette de tiramisu.' : 'une casquette et trois anecdotes.'), {resp: 3 + m, malin: 0.5 * m}); }
function spyMonth(k) {
  const g = S.gangs[k], s = g.spy; if (!s) return; const p = S.net && S.net.crew.find(x => x.id === s.id); if (!p) { g.spy = null; return; } if (g.dead) { spyBack(k); note('🕵️ ' + first(p) + ' rentre : il n’y a plus personne à espionner.'); return; }
  s.m++; g.seen = 1; if (s.m === 6) ach('infil'); s.cov = clamp(s.cov - rnd(4, 11) + p.sk * 0.9 + spyFit(p) * 0.35 - (g.war ? 2 : 0));
  // quelqu'un de négligé finit par se plaire chez eux
  if (s.mad && s.m >= 3 && chance(0.3)) { spyBack(k); dropCrew(p); g.pow = clamp(g.pow + 5); pushModal({e: '🕵️', p, cat: 'team', title: first(p) + ' ne rentrera pas', text: `<div class="narr">${face(p, 64)}<p>${G(p, 'Un message, un seul : « Ici, on me dit merci. » {p} bosse pour eux, maintenant. Pour de vrai.')}</p></div><p class="mut sm">Tu l’avais envoyé là-bas alors qu’on se parlait à peine.</p>`.replace('envoyé', p.g === 'f' ? 'envoyée' : 'envoyé'), choices: [{l: 'Tu ne l’avais pas écouté'.replace('écouté', p.g === 'f' ? 'écoutée' : 'écouté'), f: () => ok('Et ça s’est vu.', {dos: 5, resp: -8, stress: 7})}]}); logm('🕵️ ' + p.n + ' est passé' + (p.g === 'f' ? 'e' : '') + ' chez ' + GANGS[k].n + '.'); return; }
  if (S.law.prison <= 0 && s.cov < 24 && chance(0.5)) { pushModal(spyAlert(k, p)); return; }
  if (chance(0.34)) { const v = mny(900 * rnd(0.6, 1.5)); note(G(p, pick([['🕵️ {p} a mélangé leurs plannings.', () => { g.pow = clamp(g.pow - 4); }], ['🕵️ Tuyau de {p} : un coup facile, +' + fmt(v) + '.', () => { S.sale += v; }], ['🕵️ {p} a perdu leur dossier. Exprès.', () => { g.pow = clamp(g.pow - 2); S.dos = clamp(S.dos - 2); }], ['🕵️ {p} a gagné leur tournoi de baby. Tout le monde l’adore.', () => { s.cov = clamp(s.cov + 9); }]].map(x => () => { x[1](); return x[0]; }))())); }
}
function spyAlert(k, p) {
  const g = S.gangs[k], s = g.spy, on = f => () => g.spy ? f() : okp(p, '{p} est déjà [rentré/rentrée]. La cabine d’essayage est vide.');
  return {e: '🕵️', p, cat: 'map', title: 'On se méfie ' + de(first(p)), text: `<div class="narr">${face(p, 64)}<p>${G(p, '« Ils ont changé le mot de passe sans me le dire. Et le chef m’a demandé d’où je venais. Deux fois. » {p} chuchote, dans une cabine d’essayage.')}</p></div>${gaugeRow('🎭 Couverture', s.cov)}`, choices: [
    {l: 'Rentre, maintenant', s: 'Presque sans risque', f: on(() => chance(0.93) ? spyHome(k) : spyCaught(k, p))},
    {l: 'Leur donner un faux traître', s: 'Selon ta malice', f: on(() => { if (chance(0.38 + S.malin / 210)) { s.cov = clamp(s.cov + 32); g.pow = clamp(g.pow - 5); return okp(p, 'Ils ont viré leur meilleur gars. {p} a eu sa place, et son casier.', {malin: 2}); } return spyCaught(k, p); })},
    {l: 'Encore un mois', s: 'Très risqué', f: on(() => { if (chance(0.45)) { s.cov = clamp(s.cov - 5); return okp(p, '{p} raccroche. Tu regardes ton téléphone toute la nuit.', {stress: 6}); } return spyCaught(k, p); })}]};
}
function spyCaught(k, p) {
  const g = S.gangs[k], ch = chefP(k), c = mny(5200), back = () => { const q = spyBack(k); if (q) q.off = 2; }; gmem(k, 'Tu as envoyé quelqu’un chez eux'); g.rel = clamp(g.rel - 30);
  return {e: '📦', p: ch, cat: 'map', title: 'Ils ont trouvé ' + first(p), text: `<div class="narr">${face(ch, 66, {mood: 14})}<p>« On a un truc à toi. ${p.g === 'f' ? 'Elle' : 'Il'} parle peu, ${p.g === 'f' ? 'elle' : 'il'} mange beaucoup. Tu viens ${p.g === 'f' ? 'la' : 'le'} chercher, ou on ${p.g === 'f' ? 'la' : 'le'} garde ? »</p></div>`, choices: [
    {l: 'Payer', s: fmt(c), dis: poor(c), f: () => { pay(c); back(); loyF(p, 28, 'Tu as payé pour me sortir de là'); return okp(p, '{p} monte dans la voiture sans un mot. Au bout de dix minutes : « Ils ont un très bon tiramisu. »', {resp: -3, stress: 4}); }},
    {l: 'Aller [le/la] chercher'.replace('[le/la]', p.g === 'f' ? 'la' : 'le'), s: Math.round(winP(k) * 100) + ' % de réussite · ' + riskTxt(dieP(k)), f: () => { back(); if (!g.war && chance(0.6)) startWar(k); if (chance(winP(k))) { loyF(p, 34, 'Tu es <venu/venue> me chercher, en personne'); return okp(p, 'La porte, le couloir, {p}, la porte. Quarante secondes. Personne ne laisse personne.', {resp: 22, heat: 6, loy: 7}); } p.off = 4; loyF(p, 12); return riskDie(dieP(k), 'Tu étais venu chercher quelqu’un.', okp(p, 'Vous êtes ressortis tous les deux, mais pas entiers.', {health: -16, stress: 12})); }},
    {l: '« Connais pas »', s: 'Toute l’équipe l’apprendra', f: () => { spyBack(k); dropCrew(p); return okp(p, 'Un silence au téléphone. Puis un rire. {p} a tout entendu.', {loy: -17, happy: -12, dos: 7, resp: -8}); }}]};
}

// ---------- Trahir un allié ----------
function betrayModal(k) {
  const g = S.gangs[k], p = chefP(k), v = mny(9500 * (0.8 + g.pow / 110)), q = gangQ(k), cost = (n, more) => { S.parole = clamp(S.parole - n); g.ally = false; g.rel = 0; g.pact = 0; ach('judas'); stat('trahi'); for (const x of liveGangs()) if (x !== k) { S.gangs[x].rel = clamp(S.gangs[x].rel - 7); if (S.gangs[x].ally && chance(0.35)) { S.gangs[x].ally = false; note('💔 ' + GANGS[x].n + ' : fin de l’alliance. Ils ont vu ce que tu faisais aux autres.'); } } startWar(k); gmem(k, 'Tu les as trahis'); logm('🗡️ Tu as trahi ' + GANGS[k].n + '.'); if (more) more(); };
  return {e: '🗡️', p, cat: 'map', title: 'Trahir ' + GANGS[k].c + ' ?', text: `<div class="narr">${face(p, 72, {mood: 84})}<p>${esc(p.n)} t’a gardé une place à table, une part de gâteau, et les clés du garage. « Fais comme chez toi. »</p></div>${gaugeRow('🗣️ Ta parole', S.parole)}<p class="mut sm">Tout le milieu le saura. Pactes, alliances et contrats seront plus durs à obtenir, et longtemps.</p>`, choices: [
    {l: '💶 Vider leur coffre', s: '≈ ' + fmt(v) + ' · parole −38', f: () => { cost(38); g.pow = clamp(g.pow - 6); return ok('Tu avais les clés du garage. Le coffre était dans le garage.', {sale: v, resp: 6, happy: -8, stress: 8}); }},
    {l: '🏘️ Prendre deux de leurs quartiers', s: 'Parole −42', dis: q.length ? false : 'Ils n’en ont plus', f: () => { cost(42); g.pow = clamp(g.pow - 10); let t = ''; for (const x of shuf(q).slice(0, 2)) { const [c, i] = x.split(':'); t = takeQ(c, +i, ''); } return ok('Ils t’avaient demandé de surveiller pendant leurs vacances.', {resp: 18, heat: 5, happy: -9}); }},
    {l: '📞 Les vendre à Vasseur', s: 'Ton dossier fond · parole −46', f: () => { cost(46); g.pow = clamp(g.pow - 26); return ok('Elle n’a pas dit merci. Elle a dit : « Vous aussi, un jour, quelqu’un fera ça. »', {dos: -30, heat: -18, resp: -14, happy: -12}); }},
    {l: 'Non. Manger le gâteau', f: () => { g.rel = clamp(g.rel + 4); return ok('Il était au citron. Tu n’as rien dit. Il t’a resservi.'.replace('Il t’a', p.g === 'f' ? 'Elle t’a' : 'Il t’a'), {happy: 4}); }}]};
}
function betrayedModal(k) {
  const g = S.gangs[k], p = chefP(k), a = Math.min(Math.max(0, S.sale) * 0.3, mny(6000)); g.ally = false; g.rel = 14; S.sale -= Math.round(a);
  return {e: '🗡️', p, cat: 'map', title: GANGS[k].n + (isPast(k) ? ' t’ont trahi' : ' t’a trahi') + (S.g === 'f' ? 'e' : ''), text: `<div class="narr">${face(p, 70, {mood: 70})}<p>Ta caisse est vide, il manque <b>${fmt(a)}</b>, et ${esc(loN(p.n))} ne répond plus. Sur la table, un mot : « Tu aurais fait pareil. » ${S.stat.trahi ? 'Le pire, c’est que c’est vrai.' : ''}</p></div>`, choices: [{l: '⚔️ La guerre', f: () => { startWar(k); return warModal(k); }}, {l: 'Encaisser, et retenir', f: () => ok('Tu plies le mot en quatre. Tu le gardes.', {stress: 8, malin: 3, resp: -5})}]};
}

// ---------- Le mois des chefs ----------
function chefMonth() {
  if (!S.net) { for (const k of GKEYS) S.gangs[k].spy = null; return; }
  S.parole = clamp(S.parole + (62 - S.parole) * 0.012); const jail = S.law.prison > 0;
  for (const k of liveGangs()) {
    const g = S.gangs[k]; if (g.pact > 0 && --g.pact === 0) { S.parole = clamp(S.parole + 5); gmem(k, 'Tu as tenu parole jusqu’au bout du pacte'); note('🤝 Fin du pacte avec ' + GANGS[k].c + '. Tu as tenu parole.'); }
    if (g.tax && --g.tax.t <= 0) { g.tax = null; note('💰 ' + GANGS[k].n + (isPast(k) ? ' ne te versent plus rien.' : ' ne te verse plus rien.')); }
    if (g.spy) spyMonth(k); if (!g.war && g.w) g.w = null;
    // un allié ne te lâche que si ta parole ne vaut plus rien, ou si tu l'as laissé tomber
    if (g.ally && !jail && !Q.some(m => m.big) && (S.parole < 30 || g.rel < 34) && chance(0.05)) pushModal(betrayedModal(k));
  }
  for (const k of GKEYS) if (S.gangs[k].dead) { S.gangs[k].pact = 0; S.gangs[k].tax = null; if (S.gangs[k].spy) spyMonth(k); }
}

// ---------- L'équipe : on ne te lâche que si tu déconnes ----------
function crewWhy(p) {
  const n = S.net, o = []; if (n.unpaid) o.push('paye en retard'); if (p.mood < 38) o.push('moral à zéro'); if (n.wage === 0) o.push('petites mains mal payées'); if (S.law.prison > 0) o.push('tu es en prison'); if (S.t - (p.lt == null ? p.t || 0 : p.lt) > 7) o.push('tu ne lui parles jamais'); if (p.mem && p.mem.some(m => /laissé|obligé|fait bosser|douté|interdit|accusé|jamais pris/.test(m.x))) o.push('une vieille rancune'); return o;
}
// un gérant négligé peut passer à l'ennemi avec les clés
function turnModal(p, f, k) {
  const c = mny(3800); return {e: '🐍', p, cat: 'team', big: true, title: first(p) + ' a changé les serrures', text: `<div class="narr">${face(p, 64, {mood: 60})}<p>${G(p, 'Ta clé ne tourne plus ' + aQ(qName(f)) + '. Sur le mur, un autre nom : ' + GANGS[k].n + '. {p} est assis[/e] à ta place. « Des mois que j’attends un merci. Eux, ils l’ont dit tout de suite. »')}</p></div><p class="mut sm">Ce qui l’a fait craquer : ${esc(crewWhy(p).join(', ') || 'trop de silence')}.</p>`, choices: [
    {l: 'Reprendre le terrain', s: Math.round(winP(k) * 100) + ' % de réussite', f: () => { dropCrew(p); if (chance(winP(k))) return okp(p, '{p} a rendu la clé sans te regarder.', {resp: 10, heat: 5}); S.net.fours = S.net.fours.filter(x => x !== f); S.q[qk(f.city, f.qi)] = k; return ok('Ils étaient nombreux. Et mieux payés.', {resp: -10, health: -8, stress: 8}); }},
    {l: 'T’excuser, et doubler sa paye', s: fmt(c), dis: poor(c), f: () => { pay(c); p.loy = 58; p.mood = 66; remember(p, 'Tu t’es <excusé/excusée>. Devant tout le monde'); return okp(p, 'Un long silence. {p} remet l’ancienne serrure. « La prochaine fois, dis-le avant. »', {happy: 5, resp: -3, malin: 2}); }},
    {l: 'Laisser tomber ce terrain', f: () => { dropCrew(p); S.net.fours = S.net.fours.filter(x => x !== f); S.q[qk(f.city, f.qi)] = k; if (S.fv === f.id) S.fv = null; return ok('Tu passes devant tous les jours. Ils ont gardé le canapé.', {resp: -8, stress: 6}); }}]};
}
