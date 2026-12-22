'use strict';
// ===================== LES TERRAINS VIVANTS : déco, consigne, voisins, soirée, galères en direct =====================
const KM = {coin: 1, hall: 2.4, livr: 3, soir: 4.5, four: 9, super: 28};   // échelle de prix selon la formule
const DSLOT = {coin: 3, hall: 5, livr: 4, soir: 5, four: 7, super: 8};     // places pour la déco
// cl clients, R note, bk panier, v voisins, ht exposition, rd descentes, N renom, sv part sauvée d'une saisie, g posé au sol
const DECO = {
  canape: {n: 'Canapé en cuir', s: 'Canapé',     e: '🛋️', p: 700,  g: 1, R: 0.16, v: 2, d: 'Trois places, une tache suspecte. La file attend mieux, assise.', x: 'Note des clients +'},
  lumi:   {n: 'Guirlandes', s: 'Guirlandes',         e: '💡', p: 450,  cl: 0.04, v: 3, d: 'On dirait une guinguette. Avec un digicode.', x: 'Clients +4 %, voisins +'},
  plant:  {n: 'Jardinières', s: 'Jardinières',        e: '🪴', p: 400,  g: 1, v: 9, d: 'Des géraniums, des vrais. Madame Kowalski vérifie tous les matins.', x: 'Voisins ++'},
  frigo:  {n: 'Frigo à canettes', s: 'Frigo',   e: '🧃', p: 900,  g: 1, bk: 0.03, R: 0.04, d: '« Et une petite canette avec ça ? » La phrase la plus rentable du quartier.', x: 'Panier +3 %'},
  pong:   {n: 'Table de ping-pong', s: 'Ping-pong', e: '🏓', p: 1200, g: 1, v: 6, R: 0.1, d: 'Le tournoi du dimanche rassemble tout l’immeuble. Même le syndic.', x: 'Voisins +, note +'},
  braz:   {n: 'Brasero', s: 'Brasero',            e: '🔥', p: 350,  g: 1, R: 0.03, d: 'L’hiver, plus personne ne part avant d’avoir acheté.', x: 'Fini le creux de l’hiver'},
  sono:   {n: 'Grosse sono', s: 'Sono',        e: '🔊', p: 1500, g: 1, cl: 0.08, v: -10, ht: 0.12, d: 'On l’entend du périph. Le périph s’est plaint.', x: 'Clients +8 %, voisins −'},
  fres:   {n: 'Fresque géante', s: 'Fresque',     e: '🎨', p: 2600, v: 5, N: 1.2, d: 'Douze mètres de haut. Des touristes viennent la prendre en photo.', x: 'Renom +, voisins +'},
  cam:    {n: 'Caméras maison', s: 'Caméras',     e: '📹', p: 1800, rd: -0.2, d: 'Huit écrans, un seul gars, énormément de café.', x: 'Descentes −20 %'},
  porte:  {n: 'Porte blindée', s: 'Porte',      e: '🚪', p: 2400, rd: -0.06, sv: 0.5, d: 'Elle pèse autant qu’une voiture, et elle ferme mieux.', x: 'Saisies divisées par deux'}
};
const CONS = {
  n: {n: 'Normal',   e: '🙂', d: 'On ouvre, on vend, on ferme.'},
  d: {n: 'Discret',  e: '🤫', cl: -0.12, ht: -0.35, rd: -0.3, v: 3, d: 'Moins de clients, beaucoup moins de descentes.'},
  f: {n: 'À fond',   e: '🔥', cl: 0.14, ht: 0.35, rd: 0.2, v: -8, R: -0.1, d: 'Plus de monde, plus de bruit, plus de flics.'},
  q: {n: 'Quartier', e: '🤝', cl: -0.04, v: 10, R: 0.05, d: 'On porte, on répare, on dit bonjour. Les voisins suivent.'}
};
const decN = f => Object.keys(f.dec || {}).length;
const decV = (f, x) => sum(Object.keys(f.dec || {}), k => (DECO[k] && DECO[k][x]) || 0);
const decoCost = (f, k) => inf(DECO[k].p * KM[f.k]);
const voisV = f => f.vois == null ? 50 : f.vois;
// tout ce que l'ambiance d'un terrain change à ses chiffres
function terMul(f) {
  const C = CONS[f.cons] || CONS.n, v = voisV(f), J1 = S.law.prison > 0 && interim() ? ORDJ[S.law.jail.ord] || {} : {}, g = x => decV(f, x) + (C[x] || 0) + (J1[x] || 0);
  return {cl: g('cl'), bk: g('bk'), R: g('R'), ht: g('ht') + (v <= 25 ? 0.15 : 0), rd: g('rd') + (v >= 70 ? -0.25 : v <= 25 ? 0.35 : 0), hiv: !!(f.dec && f.dec.braz)};
}
function decoModal(f, k) {
  const D = DECO[k], has = f.dec[k], c = decoCost(f, k), full = decN(f) >= DSLOT[f.k], jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false;
  return {e: D.e, cat: 'net', title: D.n, text: `<p>${esc(D.d)}</p><div class="plan">${row('Effet', esc(D.x))}${row('Prix ici', fmt(c))}${row('Places prises', decN(f) + ' sur ' + DSLOT[f.k])}</div>`, choices: [
    has ? {l: '🗑️ L’enlever', s: 'Tu récupères ' + fmt(c * 0.3), dis: jail, f: () => { delete f.dec[k]; S.sale += Math.round(c * 0.3); return 'Emporté par un voisin avant même d’être sur le trottoir.'; }}
      : {l: 'L’installer ' + aQ(qName(f)), s: fmt(c), dis: jail || (full ? 'Plus de place : enlève quelque chose, ou agrandis' : poor(c)), f: () => { pay(c); f.dec[k] = S.t + 1; stat('deco'); f.vois = clamp(voisV(f) + (D.v > 0 ? 3 : 0)); return ok(pick(['Installé. Tout le monde a donné son avis sur l’emplacement.', 'Monté sans la notice. Il reste deux vis.', 'La file applaudit. Mollement, mais elle applaudit.', 'Ça change tout. Enfin, ça change le hall.']), {resp: 1}); }},
    F0]};
}

// ---------- Les voisins ----------
const VOIS = [
  {n: 'Madame Kowalski',  g: 'f', e: '👩🏻', age: 79, w: 'du 7ᵉ étage'},
  {n: 'Monsieur Pereira', g: 'h', e: '👨🏽', age: 58, w: 'le gardien'},
  {n: 'Samira',           g: 'f', e: '👩🏽', age: 41, w: 'la boulangère'},
  {n: 'Coach Dembélé',    g: 'h', e: '👨🏿', age: 46, w: 'le club de foot'},
  {n: 'Madame Tran',      g: 'f', e: '👩🏻', age: 52, w: 'l’aide aux devoirs'},
  {n: 'Monsieur Roland',  g: 'h', e: '👨🏼', age: 66, w: 'le syndic'},
  {n: 'Léonie',           g: 'f', e: '👩🏾', age: 27, w: 'l’infirmière de nuit'},
  {n: 'Papi Marcel',      g: 'h', e: '👨🏻', age: 83, w: 'le banc d’en face'}
];
const voisI = (f, j) => (hsh(f.id) + (j || 0) * 3) % VOIS.length;
const voisP = (f, i) => { const j = i == null ? voisI(f) : i; return Object.assign({id: 'vois' + j, nrj: 70, mood: clamp(voisV(f) + 8)}, VOIS[j]); };
const voisW = v => v < 16 ? 'Ils ont le 17 en favori' : v < 26 ? 'Ils appellent les flics' : v < 42 ? 'Ils soupirent très fort' : v < 58 ? 'Ils font avec' : v < 70 ? 'Ils te disent bonjour' : v < 86 ? 'Ils te préviennent' : 'Tu fais partie de l’immeuble';
const VSAY = [
  ['« J’ai le 17 en numéro favori, <jeune homme/jeune fille>. »', '« Je note tout. Avec l’heure. »', 'Le rideau se referme. Très fort.'],
  ['« Ça va encore durer longtemps, tout ça ? »', '« Moi je ne dis rien. Mais je vois. »', '« Et l’ascenseur, on en parle ? »'],
  ['« Rien vu, rien entendu. Et votre plante a soif. »', '« Je tape trois fois sur le radiateur si je les vois. »', '« Vous avez mangé ? Il reste du gratin. »']];
const voisSay = f => ME(pick(VSAY[voisV(f) <= 30 ? 0 : voisV(f) < 62 ? 1 : 2]));
const soinCost = f => inf(400 + KINDS[f.k].base * 0.35);
function voisModal(f) {
  const p = voisP(f), q = voisP(f, voisI(f, 1)), c = soinCost(f), used = S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used['s' + f.id] ? 'Déjà fait ce mois-ci' : false, go = (v, fn) => () => { S.used['s' + f.id] = 1; f.vois = clamp(voisV(f) + v); return fn(); };
  return {e: '🏘️', cat: 'life', title: 'Les voisins', text: `<div class="narr">${face(p, 60)}<p><b>${esc(p.n)}</b>, ${esc(p.w)}.<br>${esc(voisSay(f))}</p></div>${gaugeRow('🏘️ Voisinage', voisV(f))}<p class="mut sm">${esc(voisW(voisV(f)))}. À 70, ils te préviennent avant les descentes. À 25, ils les appellent. ${esc(q.n)} (${esc(q.w)}) a son mot à dire aussi.</p>`, choices: [
    {l: '🛠️ Réparer un truc dans l’immeuble', s: fmt(c) + ' · voisins ++, chaleur −, clients +', dis: used || poor(c), f: go(12, () => { pay(c); f.boost += 0.07; return ok(pick(['L’ascenseur remarche. On t’applaudit dans la cage d’escalier.', 'Trois bancs, un panier de basket et un lampadaire. La mairie prend ça pour elle.', 'La minuterie tient plus de quatre secondes. Personne n’avait jamais vu le 2ᵉ étage allumé.']), {heat: -5, resp: 2}); })},
    {l: '🛒 Monter les courses', s: 'Gratuit · voisins +', dis: used, f: go(6, () => ok(pick(['Six étages, quatre packs d’eau, une histoire de 1962.', 'Elle t’a donné un caramel. Il date de l’ancien franc.', 'Au troisième voyage, on t’a proposé un café. Au quatrième, la garde du chat.']), {happy: 2, stress: 1}))},
    {l: '🎪 La fête des voisins', s: fmt(c * 2.4) + ' · voisins +++, chaleur −−', dis: used || poor(c * 2.4), f: go(21, () => { pay(c * 2.4); return ok(pick(['Trois tables, douze salades de riz, une chenille. Monsieur Roland a dansé.', 'Papi Marcel a gagné au bras de fer. Personne n’a osé dire qu’on le laissait gagner.']), {heat: -8, N: 0.6, happy: 4}); })},
    {l: '⚽ Payer les licences du club', s: fmt(c * 1.3) + ' · voisins ++, respect +', dis: used || poor(c * 1.3), f: go(11, () => { pay(c * 1.3); return ok('Trente gamins en maillot neuf. Aucun ne traîne dans le hall le mercredi.', {resp: 6, happy: 3}); })},
    F0]};
}
// une demande de temps en temps : [titre, phrase, coût, réponse payante, réponse à la main, refus]
const VDEM = [
  {w: 0, t: 'L’ascenseur, encore', x: '« Trois semaines. Moi, je monte au 7ᵉ avec les genoux que Dieu m’a laissés. »', p: 900, a: ['Payer le réparateur', 'Il remarche. Il dit même « ouverture des portes », avec un accent.'], b: ['Lui monter ses courses tous les jours', 'Vingt-deux jours, sept étages. Tu connais tous ses petits-enfants.'], c: ['« Voyez avec le syndic »', '« Le syndic, c’est vous qui lui faites peur. »']},
  {w: 6, t: 'Le bruit après 22 h', x: '« Je fais les nuits à l’hôpital. Quand je dors, c’est maintenant. Et maintenant, y’a votre enceinte. »', p: 350, a: ['Lui offrir des volets et un vrai casque', 'Elle a dormi neuf heures. Elle a l’air d’avoir dix ans de moins.'], b: ['Couper la musique à 22 h', 'Un silence étrange. On entend le frigo, et des oiseaux.', -0.05], c: ['Monter le son', 'Elle a coupé le courant de l’étage. À la main.']},
  {w: 3, t: 'Les maillots des U11', x: '« Il me manque des maillots. Et des buts. Et un terrain, mais commençons par les maillots. »', p: 700, a: ['Payer les maillots', 'Bleus, avec un numéro. Ils ont perdu 9 à 0, mais avec classe.'], b: ['Entraîner les petits un mercredi', 'Ils t’ont fait courir. Tu as découvert un muscle.'], c: ['« Fais-les jouer torse nu »', 'Il ne rit pas. Il ne rit jamais avec les petits.']},
  {w: 4, t: 'La salle des devoirs', x: '« Le chauffage est mort. Ils font leurs divisions en doudoune. »', p: 1100, a: ['Payer une chaudière', 'Dix-neuf degrés. Quelqu’un a enlevé son bonnet pour la première fois depuis novembre.'], b: ['Prêter ta planque deux soirs par semaine', 'Tes gars ont révisé le théorème de Thalès. Ils n’en parlent à personne.'], c: ['« Les maths, ça réchauffe »', 'Elle note ta phrase. Elle la lira à la réunion.']},
  {w: 5, t: 'Le règlement de copropriété', x: '« Article 14 : pas de chaises dans les parties communes. J’en compte onze. »', p: 500, a: ['Payer les charges de tout l’immeuble', 'Il plie le règlement en quatre. Il s’assoit sur la douzième chaise.'], b: ['L’inviter à s’asseoir', 'Il a regardé la file pendant deux heures. « C’est mieux tenu que le conseil municipal. »'], c: ['Lui lire l’article 15', 'Il n’y a pas d’article 15. Il l’a écrit pendant la nuit.']},
  {w: 7, t: 'L’anniversaire de Papi Marcel', x: '« J’ai 83 ans samedi. Ma fille vient. J’aimerais bien qu’elle voie un banc propre. »', p: 250, a: ['Repeindre le banc et commander un gâteau', 'Sa fille a pleuré. Lui aussi. Toi, tu avais une poussière.'], b: ['Tout nettoyer avec les gars', 'Le banc n’avait jamais été bleu. Personne ne le savait.'], c: ['Oublier', 'Il a attendu sur le banc. Il a mis une cravate.']},
  {w: 2, t: 'La vitrine de Samira', x: '« Quelqu’un a cassé ma vitrine en courant. Il courait de chez vous. »', p: 800, a: ['Payer la vitrine', 'Double vitrage. Elle te met un croissant de côté tous les matins.'], b: ['Envoyer le coupable s’excuser, et balayer', 'Il a balayé une semaine. Il sait faire les chouquettes, maintenant.'], c: ['« Prouvez-le »', 'Elle a la vidéo. Et 4 000 abonnés.']},
  {w: 1, t: 'Le local à poubelles', x: '« Vos clients prennent mon local pour des toilettes. Je suis gardien, pas dresseur. »', p: 600, a: ['Installer de vraies toilettes', 'Une cabine de chantier, avec un pot-pourri. Un client a mis cinq étoiles.'], b: ['Le nettoyer toi-même', 'Tu as frotté deux heures. Il t’a donné une médaille. C’était un enjoliveur.'], c: ['Hausser les épaules', 'Il a changé la serrure. Avec vos poubelles dedans.']}
];
const demOf = f => f.dm ? VDEM[f.dm.i] : null;
function demModal(f) {
  const D = demOf(f); if (!D) return null; const p = voisP(f, D.w), c = inf(D.p * Math.pow(KM[f.k], 0.55)), end = (v, t, o) => { f.dm = null; f.vois = clamp(voisV(f) + v); stat('dem'); return ok(t, o); };
  return {e: '🏘️', p, cat: 'life', title: D.t, text: `<div class="narr">${face(p, 60)}<p>${esc(D.x)}</p></div><p class="mut sm">${esc(p.n)}, ${esc(p.w)} · ${esc(fourName(f))}</p>`, choices: [
    {l: D.a[0], s: fmt(c), dis: poor(c), f: () => { pay(c); return end(17, D.a[1], {heat: -4, happy: 3, resp: 2}); }},
    {l: D.b[0], s: 'Gratuit, mais ça prend du temps', f: () => { if (D.b[2]) f.boost += D.b[2]; return end(9, D.b[1], {stress: 2, happy: 2}); }},
    {l: D.c[0], f: () => end(-13, D.c[1], {heat: 3})}]};
}
function terMonth() {
  const n = S.net; if (!n) return; const jail = S.law.prison > 0; let bad = 0, good = 0;
  for (const f of n.fours) {
    if (f.pause) { f.vois = clamp(voisV(f) + (55 - voisV(f)) * 0.05); continue; }
    const C = CONS[f.cons] || CONS.n, t = clamp(47 + decV(f, 'v') + (C.v || 0) + (f.R - 3.5) * 5 - Math.max(0, S.heat - 50) * 0.22 - (KINDS[f.k].x - 1) * 7, 4, 96);
    f.vois = clamp(voisV(f) + (t - voisV(f)) * 0.08 + rnd(-1.4, 1.4)); if (f.vois >= 90) ach('voisins'); if (f.vois <= 25) bad++; else if (f.vois >= 70) good++;
    if (f.dm && S.t - f.dm.t >= 3) { const p = voisP(f, VDEM[f.dm.i].w); f.dm = null; f.vois = clamp(f.vois - 8); if (!jail) note('🏘️ ' + p.n + ' n’attend plus ta réponse.'); }
  }
  if (bad || good) S.heat = clamp(S.heat + Math.min(5, bad * 1.2) - Math.min(4, good * 0.5));
  const l = n.fours.filter(f => !f.pause && !f.closed); if (!jail && l.length && S.t > 1 && !n.fours.some(f => f.dm) && chance(0.22)) { const f = pick(l), i = pick(VDEM.map((_, j) => j).filter(j => S.t - (S.seen['vd' + j] || -99) > 20)); if (i != null) { S.seen['vd' + i] = S.t; f.dm = {i, t: S.t}; } }
}

// ---------- La soirée : tu tiens la file toi-même ----------
const soirGain = (f, sc) => Math.max(inf(260), (f.last ? f.last.ca : estFour(f.k, f.city, f.qi).ca) * 0.07) * sc / 100;
function soireeDone(f, r) {
  if (r.none) { render(); return; } S.used.soiree = 1; stat('soiree'); if (r.quit) { note('🌙 Tu remontes. Quelqu’un d’autre finit la nuit.'); flushNotes(); save(); render(); return; }
  if (r.score >= 90) ach('soiree'); S.stat.soirBest = Math.max(S.stat.soirBest || 0, r.score);
  const g = soirGain(f, r.score), good = r.score >= 75, mid = r.score >= 45; f.R = clamp(f.R + (good ? 0.16 : mid ? 0.05 : -0.12), 1, 5); f.vois = clamp(voisV(f) + (r.kid ? -r.kid * 6 : good ? 5 : 1) + r.help * 3);
  const o = ok((good ? 'Presque pas une erreur. La file a applaudi.' : mid ? 'Une nuit correcte. Deux ou trois têtes à oublier.' : 'Une nuit à ne pas raconter.') + (r.cop ? ' ' + (r.cop > 1 ? r.cop + ' flics en civil sont repartis' : 'Un flic en civil est reparti') + ' avec un souvenir.' : '') + (r.help ? ' Quelqu’un va mieux grâce à toi.' : ''), {sale: g, resp: good ? 6 : 1, heat: 1 + r.cop * 4, dos: r.cop * 3, stress: 4, happy: r.help ? 4 : 0, malin: good ? 1 : 0.3});
  pushModal({e: '🌙', cat: 'net', title: good ? 'Quelle nuit' : mid ? 'Fin de service' : 'On ferme', text: `<div class="kpis">${kpi('Score', r.score + '/100')}${kpi('Servis', nb(r.ok))}</div><p>${esc(o)}</p>`, choices: [{l: 'Aller dormir'}]}); save(); render();
}

// ---------- Les réglages d'un terrain ----------
function terActs(f) {
  const jail = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false;
  return {k: 'soiree', l: '🌙 Tenir la soirée', s: 'Mini-jeu : trie la file, sers les bons, refuse les autres', dis: jail || (f.pause ? 'Terrain en sommeil' : f.closed > 0 ? 'Terrain fermé' : S.used.soiree ? 'Une soirée par mois. Dors un peu' : false), f: () => { setTimeout(() => playSoiree(f, r => soireeDone(f, r)), 40); return null; }};
}

// ---------- Les galères en direct : un compte à rebours, et il faut choisir ----------
const evF = (f, v) => { f.vois = clamp(voisV(f) + v); };
const caF = f => Math.max(inf(300), f.last ? f.last.ca : inf(900));
const GAL = [
  {id: 'x_gris', c: () => true, m: f => ({e: '🚙', t: 'Deux voitures grises', x: `Phares éteints, au bout de la rue. Quatre têtes dans chacune. Personne ne mange de sandwich. C’est mauvais signe.`, ch: [
    ['Tout replier, maintenant', '', () => ok('Onze secondes. Il ne reste qu’une chaise, et un mot : « Fermé pour inventaire ».', {sale: -caF(f) * 0.04, heat: -6})],
    ['Attendre de voir', 'Pile ou face', () => { if (chance(0.5)) return ok('C’était un enterrement de vie de garçon. Ils ont pris huit canettes.', {happy: 3, sale: inf(60)}); f.closed = Math.max(f.closed, 1); return ok('Ce n’était pas un enterrement de vie de garçon.', {dos: 5, heat: 4, stress: 6}); }],
    ['Envoyer quelqu’un leur demander l’heure', '', () => chance(0.45 + S.malin / 220) ? ok('« 22 h 14. » Et une radio qui grésille. Tout le monde a compris, tout le monde est rentré.', {heat: -3, resp: 4}) : ok('Il est revenu avec l’heure exacte. Et une convocation.', {dos: 4, stress: 3})]],
    d: () => ok('Personne n’a rien dit, personne n’a rien fait. Eux, ils ont tout filmé.', {dos: 5, heat: 6})})},
  {id: 'x_file', c: () => true, m: f => ({e: '🥊', t: 'Ça chauffe dans la file', x: 'Un grand en doudoune était là avant. Un petit en claquettes dit que non. Toute la file a déjà choisi son camp.', ch: [
    ['Te mettre au milieu', '', () => chance(0.6 + S.health / 500) ? ok('Tu as regardé les claquettes. Longtemps. Tout le monde s’est calmé.', {resp: 6, stress: 2}) : ok('Tu as pris la doudoune, puis les claquettes.', {health: -6, resp: 2, stress: 4})],
    ['Sortir les merguez', fmt(inf(120)), () => { pay(inf(120)); evF(f, 3); f.R = clamp(f.R + 0.1, 1, 5); return ok('On ne se bat pas avec une merguez à la main. C’est une loi physique.', {happy: 3}); }, 120],
    ['Fermer la file dix minutes', '', () => { f.boost -= 0.06; return ok('Dix minutes de silence. Puis une file parfaitement droite.', {heat: -2}); }]],
    d: () => { f.R = clamp(f.R - 0.25, 1, 5); evF(f, -6); return ok('La vitre du hall n’a pas survécu. Les claquettes non plus.', {heat: 6, sale: -inf(250)}); }})},
  {id: 'x_petit', c: () => true, m: f => ({e: '🎒', t: 'Il a douze ans', x: 'Il fait la queue, cartable sur le dos, un billet de dix plié en huit. « C’est pour mon grand frère. » Il est 14 h 10, un mardi.', ch: [
    ['Le ramener au collège', '', () => { ach('petit'); evF(f, 9); return ok('Vous avez parlé de volcans tout le trajet. Il a un exposé demain. Le billet est retourné dans la tirelire.', {happy: 7, stress: -2}); }],
    ['Appeler sa mère', '', () => { evF(f, 8); return ok('Elle est arrivée en chaussons, avec une louche. Le grand frère non plus ne reviendra pas.', {happy: 3}); }],
    ['Lui payer un kebab et lui parler', fmt(inf(9)), () => { pay(inf(9)); evF(f, 5); return ok('« Tu veux faire quoi, plus tard ? » « Toi. » Tu n’as pas fini ton kebab.', {happy: -2, malin: 2}); }, 9]],
    d: () => { evF(f, -13); return ok('Tes gars l’ont renvoyé chez lui, mais tout l’immeuble l’avait vu dans la file.', {happy: -7, stress: 3}); }})},
  {id: 'x_sac', c: f => !!f.last, m: f => { const a = caF(f) * 0.09; return {e: '👜', t: 'Où est la sacoche ?', x: `Elle était sur la chaise. La chaise est là. La sacoche, non. Dedans : <b>${fmt(a)}</b>.`, ch: [
    ['Fermer la cour et tout fouiller', '', () => chance(0.6) ? ok('Dans le frigo, derrière le rosé. Quelqu’un voulait « la garder au frais ».', {heat: 1, resp: 2}) : ok('Vous avez trouvé trois chargeurs, un hamster et une dent. Pas la sacoche.', {sale: -a, stress: 3})],
    ['Promettre une récompense', fmt(a * 0.15), () => { if (chance(0.78)) return ok('Papi Marcel te la rend. Il a recompté. Il manque le prix d’un tiercé.', {sale: -a * 0.15, happy: 2}); return ok('Quatre personnes t’ont rapporté une sacoche. Aucune n’était la tienne.', {sale: -a}); }],
    ['Accuser le premier qui transpire', '', () => chance(0.3) ? ok('C’était lui. Il transpirait vraiment beaucoup.', {resp: 6}) : ok('Il avait 39 de fièvre. Et une mère très bavarde.', {sale: -a, loy: -3})]],
    d: () => ok('La sacoche a pris le bus 32. Avec la recette du jour.', {sale: -a, stress: 4})}; }},
  {id: 'x_mal', c: () => true, m: f => ({e: '🚑', t: 'Quelqu’un s’effondre', x: 'Un client glisse le long du mur. Il est tout blanc, et il parle à un ami qui n’est pas là.', ch: [
    ['Appeler le 15 et rester avec lui', '', () => { evF(f, 6); return ok('Il s’appelle Mehdi. Les pompiers disent que les premières minutes comptent double. Tu es resté jusqu’à la portière.'.replace('resté', S.g === 'f' ? 'restée' : 'resté'), {heat: 4, happy: 6, stress: 3}); }],
    ['Courir chercher Léonie, l’infirmière', '', () => { if (voisV(f) >= 45) { evF(f, 4); return ok('Elle descend en chaussons, prend son pouls et appelle le 15 elle-même. Il s’en sort. Elle ne te regarde pas.', {happy: 4, heat: 2}); } return ok('Elle n’a pas ouvert tout de suite. Le 15 a été appelé cinq minutes trop tard. Il s’en est sorti, de justesse.', {happy: -6, stress: 9, heat: 6}); }],
    ['L’asseoir à l’écart, et attendre', 'Mauvaise idée', () => { evF(f, -15); return ok('Au bout de dix minutes, une voisine a appelé le 15 à ta place. Il est vivant. Elle, elle ne te dit plus bonjour.', {happy: -11, dos: 4, heat: 6}); }]],
    d: () => { evF(f, -15); return ok('Une voisine a appelé le 15. Toi, tu regardais ton téléphone.', {happy: -11, dos: 4, heat: 6}); }})},
  {id: 'x_vass', c: () => S.dos > 6 || S.heat > 20, m: f => ({e: '🥐', p: VASS, t: 'Elle est seule, à pied', x: 'La commandante Vasseur traverse la cour avec deux cafés. Elle marche lentement. Elle regarde ta déco.', ch: [
    ['Prendre le café', '', () => chance(0.45 + S.malin / 240) ? ok('Vous avez parlé de la pluie. Elle en sait beaucoup sur la pluie. Rien sur le reste.', {dos: -5, malin: 1}) : ok('Tu as dit « nous » au lieu de « je ». Une seule fois. Elle a souri.', {dos: 5, stress: 3})],
    ['Disparaître par la cave', '', () => ok('Tu ressors deux rues plus loin, avec une toile d’araignée sur la tête.', {stress: 4, resp: -2})],
    ['Lui montrer les géraniums', '', () => { evF(f, 2); return ok('« Ils ont soif. » Elle les a arrosés. Avec ton café.', {heat: -5, happy: 2}); }, 0, f.dec.plant ? false : 'Il te faudrait des jardinières']],
    d: () => ok('Elle a posé le deuxième café sur ta chaise vide. Avec un mot : « À demain. »', {dos: 3, stress: 5})})},
  {id: 'x_scoot', c: () => true, m: f => ({e: '🔥', t: 'Le scooter fume', x: 'Une petite fumée, puis une moins petite. Il est garé contre le hall. Quelqu’un dit « c’est normal ». Ce n’est pas normal.', ch: [
    ['L’extincteur !', '', () => chance(0.7) ? ok('Il datait de 1994, et il a tout donné. Tout le monde est blanc comme à Noël.', {happy: 3, resp: 3}) : ok('Vide. Tu l’as lancé sur le feu. Étonnamment, ça a presque marché.', {health: -3, sale: -inf(400)})],
    ['Le pousser loin du mur', '', () => ok('Il a brûlé tout seul, au milieu du parking, comme dans un film. Le hall est intact.', {health: -3, resp: 6, heat: 3})],
    ['Appeler les pompiers', '', () => { evF(f, 4); return ok('Six minutes. Ils ont éteint le scooter, puis la cigarette d’un guetteur.', {heat: 4}); }]],
    d: () => { evF(f, -9); f.boost -= 0.12; return ok('La façade est noire jusqu’au 2ᵉ. Le digicode a fondu. Il ne marchait pas, de toute façon.', {sale: -inf(700 * KM[f.k]), heat: 6}); }})},
  {id: 'x_noce', c: () => true, m: f => ({e: '👰', t: 'La noce s’est trompée d’adresse', x: 'Deux cents invités, une mariée et un accordéon entrent dans ton hall. Ils cherchent la salle des fêtes. Ils ont soif.', ch: [
    ['Les guider, klaxons compris', '', () => ok('Tes scooters ont ouvert la route. Le marié t’a fait promettre de venir au baptême.', {happy: 7, resp: 3})],
    ['Leur prêter la cour', '', () => { evF(f, 11); f.boost -= 0.08; return ok('On a dansé jusqu’à 4 h. Madame Kowalski a attrapé le bouquet.', {happy: 8, stress: -4, heat: -4}); }],
    ['Leur vendre toutes les canettes', '', () => ok('Deux cents canettes en neuf minutes. L’accordéon a pris un café.', {sale: inf(620), malin: 0.5}), 0, f.dec.frigo ? false : 'Il te faudrait un frigo']],
    d: () => { f.boost -= 0.1; return ok('Ils ont cherché la sortie pendant deux heures. Il y a du riz jusque dans la planque.', {stress: 3, happy: 2}); }})},
  {id: 'x_drone', c: () => S.heat > 15, m: f => ({e: '🛸', t: 'Quelque chose bourdonne', x: 'Un drone, juste au-dessus de la cour. Il clignote. Il descend un peu. Il te regarde, toi.', ch: [
    ['Rentrer tout le monde', '', () => { f.boost -= 0.06; return ok('Il a filmé onze chaises vides pendant vingt minutes. Un très bon film.', {heat: -5}); }],
    ['Lui faire coucou', '', () => chance(0.5) ? ok('C’était le petit du 4ᵉ, il l’a eu à Noël. Il t’a fait un looping.', {happy: 5}) : ok('Ta main, ton sourire, ta montre. En ultra haute définition.', {dos: 6})],
    ['Shooter dedans avec un ballon', 'Une seule chance', () => chance(0.35) ? ok('PLEINE LUCARNE. Toute la cour court en rond, le maillot sur la tête.', {resp: 12, happy: 6, heat: 3}) : ok('Le ballon est sur le toit. Le drone, lui, est toujours là.', {happy: -1, dos: 3})]],
    d: () => ok('Il est resté une heure. Il connaît la cour mieux que toi.', {dos: 6})})},
  {id: 'x_tag', c: () => liveGangs().some(k => !S.gangs[k].ally), m: f => { const k = pick(liveGangs().filter(x => !S.gangs[x].ally)), g = S.gangs[k]; return {e: GANGS[k].e, t: 'On repeint ton mur', x: `Trois gars taguent le hall au nom ${/^les /.test(GANGS[k].c) ? 'des ' + esc(GANGS[k].c.slice(4)) : /^le /.test(GANGS[k].c) ? 'du ' + esc(GANGS[k].c.slice(3)) : 'de ' + esc(GANGS[k].c)}. Le pochoir est à l’envers, mais l’intention est là.`, ch: [
    ['Leur courir après', '', () => { g.rel = clamp(g.rel - 5); return chance(winP(k)) ? ok('Ils ont laissé les bombes, le pochoir et une chaussure.', {resp: 7, heat: 2}) : ok('Ils couraient très bien. Tu as un point de côté.', {resp: -3, health: -2}); }],
    ['Corriger la faute d’orthographe', '', () => { g.rel = clamp(g.rel + 6); return ok('Tu as ajouté le S. Ils ont dit merci. C’était bizarre pour tout le monde.', {happy: 4, malin: 1}); }],
    ['Leur proposer le mur d’en face', '', () => { g.rel = clamp(g.rel + 3); evF(f, 3); return ok('C’est le mur du commissariat annexe. Ils l’ont compris trop tard.', {resp: 5}); }]],
    d: () => ok('Le lendemain, tout le quartier lit leur nom sur ta porte. À l’envers.', {resp: -7})}; }},
  {id: 'x_asc', c: f => f.k !== 'livr' && f.k !== 'soir', m: f => ({e: '🛗', p: voisP(f, 0), t: 'Coincée entre le 3ᵉ et le 4ᵉ', x: 'L’ascenseur vient de s’arrêter avec Madame Kowalski dedans. On l’entend chanter pour garder le moral. Elle attaque le deuxième couplet.', ch: [
    ['Ouvrir à la main, à quatre', '', () => { evF(f, 13); return ok('Elle sort, défroisse son manteau et distribue des caramels. « Vous êtes sales. »', {happy: 5, resp: 3, stress: 2}); }],
    ['Payer un dépannage en urgence', fmt(inf(450)), () => { pay(inf(450)); evF(f, 11); return ok('Il a mis huit minutes. Il a demandé si c’était toujours elle qui chantait.', {happy: 2}); }, 450],
    ['Lui parler pendant que ça vient', '', () => { evF(f, 8); return ok('Vingt-cinq minutes. Tu connais le vrai nom de son premier fiancé.', {happy: 4, malin: 1}); }]],
    d: () => { evF(f, -14); return ok('Les pompiers l’ont sortie au bout d’une heure. Elle ne chantait plus.', {heat: 4, happy: -6}); }})}
];
function galereModal() {
  const l = fours(f => !f.pause && !f.closed); if (!l.length) return null; const f = pick(l), P = GAL.filter(g => S.t - (S.seen[g.id] == null ? -99 : S.seen[g.id]) >= 16 && g.c(f)); if (!P.length) return null;
  const g = pick(P), m = g.m(f); S.seen[g.id] = S.t; S.seen.gal = S.t; stat('galere'); const X = t => m.p ? G(m.p, t) : ME(t);
  return {id: g.id, e: m.e, p: m.p || null, cat: 'loi', tm: 22, td: m.d, title: m.t, text: `<p class="mut sm">⏱️ En direct ${esc(aQ(fourName(f)))}</p>` + (m.p ? `<div class="narr">${face(m.p, 60)}<p>${X(m.x)}</p></div>` : `<p>${X(m.x)}</p>`), choices: m.ch.map(([l1, s, fn, c, dis]) => ({l: X(l1), s: s || '', dis: dis || (c ? poor(inf(c)) : false), f: fn}))};
}
