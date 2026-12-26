'use strict';
// ===================== LA DIFFICULTÉ : trois niveaux, à changer quand on veut =====================
// glo part des gros gains que tout le monde vient prendre, tr traque de la Brigade mondiale, prix des domaines, routes et pays, law chaleur et dossier, rat appétit des rats, nem force du grand ennemi, gap mois entre ses coups
const DIF = [
  {n: 'Tranquille', e: '🛋️', d: 'Comme avant. Ton ennemi frappe rarement', glo: 0, tr: 1, prix: 1, law: 1, rat: 1, nem: 0.75, gap: [5, 7]},
  {n: 'Normal', e: '🙂', d: 'Plus tu brasses, plus on se sert, et tout coûte plus cher au sommet', glo: 0.24, tr: 1.2, prix: 1.25, law: 1, rat: 1.25, nem: 1, gap: [3, 5]},
  {n: 'Sans pitié', e: '💀', d: 'La police serre, les milliards fuient, et ton ennemi ne dort pas', glo: 0.42, tr: 1.5, prix: 1.6, law: 1.2, rat: 1.7, nem: 1.3, gap: [2, 3]}
];
const df = () => DIF[S && S.diff != null ? S.diff : 1];
// rien en dessous de trois millions par mois, le maximum autour du milliard
const gloRate = v => df().glo * clamp(Math.log10(Math.max(1, v / mil(3))) / 2.6, 0, 1);
function gloMonth(R) {
  const v = R.ca + R.car + Math.max(0, R.intl) + R.gros + Math.max(0, R.gea), a = Math.min(Math.max(0, S.sale), v * gloRate(v)); if (a < 1000) return 0;
  S.sale -= a; if (!S.flags.glo) { S.flags.glo = 1; note('🪙 Tu brasses gros : tout le monde vient se servir. Regarde le détail du mois.'); } return Math.round(a);
}
const difSeg = () => `<h4>🎚️ Difficulté</h4><div class="seg">${DIF.map((D, i) => `<button data-a="dif" data-v="${i}" class="${S.diff === i ? 'on' : ''}" aria-pressed="${S.diff === i}">${D.e} ${D.n}</button>`).join('')}</div><p class="mut sm">${df().d}.</p>`;

// ===================== LE GRAND ENNEMI : quelqu'un, quelque part, t'en veut personnellement =====================
// s en début de phrase, m au milieu, d « de … », a « à … », fav son coup préféré, sg ce qu'il laisse derrière lui
const NEMS = {
  pote: {n: 'Nino Palier', s: 'Nino', m: 'Nino', d: 'de Nino', a: 'à Nino', g: 'h', e: '👨🏽', col: '#b5542f', fav: 'team', sg: '🪑',
    cl: ['Une chaise pliante attend devant ta porte. Dessous, gravé au couteau : « On était deux. »', 'Quelqu’un a payé toutes les ardoises de ton ancien quartier. Il a dit : « De la part de celui qui est resté. »', 'Une vieille photo dans ta boîte aux lettres. Toi, plus jeune. À côté, un visage découpé, bien proprement.'],
    x: 'Nino Palier. Le même étage, le même banc, la même sacoche au début. Tu as pris l’ascenseur. Il a pris les escaliers.', hi: ['« T’as changé de numéro, pas d’habitudes. »', '« Tu te souviens du banc ? Je l’ai racheté. »', '« On avait dit moitié-moitié. J’ai compté. »'],
    lo: ['« Tu frappes encore comme sur le parking. »', 'Il a souri. Une seconde. Comme avant.'], ruin: 'Il a posé ses clés sur la chaise pliante. « Au moins, cette fois, tu m’as regardé. »', taule: 'Avant de monter dans le camion, il s’est retourné. « Tu garderas ma chaise ? » Tu n’as pas répondu.', asso: '« Moitié-moitié ? » Non. « Un tiers ? » Non plus. Il a ri, et il s’est assis à côté de toi.'},
  heir: {n: 'Ambre Castelnau', s: 'Ambre', m: 'Ambre', d: 'd’Ambre', a: 'à Ambre', g: 'f', e: '👩🏼', age: 29, col: '#3d6fb0', fav: 'terr', sg: '🧤',
    cl: ['Un gant blanc est posé sur chacune de tes chaises. Rien que le gauche.', 'Un géomètre très poli mesure tes halls depuis lundi. Il ne sait pas pour qui.', 'Un carton d’invitation, sans adresse : « Pour la restitution des biens de famille ».'],
    x: 'Ambre Castelnau. Son père tenait la moitié de ces quartiers avant que quelqu’un ne les prenne. Elle a gardé la liste. Ton nom est en haut, souligné deux fois.', hi: ['« C’était le hall de mon père. Vous l’avez repeint. Quelle horreur. »', '« Je ne prends rien. Je récupère. »', '« Il vous reste combien d’adresses ? Moi, je sais. »'],
    lo: ['Elle a retiré un gant. L’autre, elle l’a jeté.', '« Mon père aussi gagnait la première manche. »'], ruin: 'Elle a rayé ton nom de sa liste. Puis elle a posé la liste. « Il aurait détesté vous connaître. »', taule: 'Elle est montée dans le camion sans qu’on lui tienne le bras. Elle a demandé une cellule avec vue sur ses halls.', asso: '« Je veux le hall de mon père. Un seul. » C’est d’accord. Elle a remis ses deux gants pour te serrer la main.'},
  nota: {n: 'Maître Octave Sablier', s: 'Sablier', m: 'Sablier', d: 'de Sablier', a: 'à Sablier', g: 'h', e: '👨🏻', age: 59, col: '#6a5a3a', fav: 'cash', sg: '⏳',
    cl: ['Un sablier trône sur ton bureau. Il est retourné. Personne n’est entré.', 'Trois de tes propriétaires ont vendu la même semaine, au même acheteur, avec la même plume.', 'Une facture de zéro euro, tamponnée : « Patience ».'],
    x: 'Maître Octave Sablier, notaire. Il n’a jamais tenu un hall. Il possède les murs, le trottoir, et depuis ce matin, la banque d’en face.', hi: ['« Rien d’illégal, voyez-vous. C’est là tout le charme. »', '« Vous avez la rue. J’ai l’acte de propriété. »', '« Signez ici. Non ? Demain, alors. »'],
    lo: ['Il a retourné son sablier. Il tremblait un peu.', '« Une rature. Voilà tout. Une rature. »'], ruin: 'Il a signé la dernière page de sa plus belle écriture. Puis il t’a demandé un reçu.', taule: 'Il a relu le mandat, corrigé deux fautes, et tendu les poignets. « Tout est en ordre. »', asso: 'Quarante-deux pages, chacune paraphée. Tu n’en as lu aucune. Il l’a noté.'},
  star: {n: 'Kelyan Soleil', s: 'Kelyan', m: 'Kelyan', d: 'de Kelyan', a: 'à Kelyan', g: 'h', e: '👱🏼‍♂️', age: 26, col: '#d98a12', fav: 'loi', sg: '🤳',
    cl: ['Un téléphone, posé contre un mur, filme ton entrée. Il compte déjà quarante mille personnes.', 'On t’a demandé un selfie quatre fois aujourd’hui. Tu n’avais rien demandé à personne.', 'Une vidéo tourne : ta silhouette, ta démarche, et un compte à rebours.'],
    x: 'Kelyan Soleil, neuf millions d’abonnés. Il vend des casquettes le jour. La nuit, il vend le reste, et il filme tout sauf lui.', hi: ['« Souris ! Non, l’autre profil. »', '« Tu fais huit pour cent de mes vues. Merci. »', '« Épisode douze : je lui prends tout. »'],
    lo: ['Il a coupé le direct. Pour la première fois.', '« On la refait ? » Personne n’a répondu.'], ruin: 'Dernière vidéo : lui, sans lumière, sans musique. Trois vues. Dont ta mère.', taule: 'Les policiers ont saisi quatorze téléphones. Le quinzième filmait encore.', asso: '« On fait une collab ! » Tu as dit oui, à une condition : qu’il se taise. Il tient depuis quatre minutes.'},
  flic: {n: 'Solveig Karst', s: 'Karst', m: 'Karst', d: 'de Karst', a: 'à Karst', g: 'f', e: '👩🏻', age: 48, col: '#3f5a55', fav: 'loi', sg: '📁',
    cl: ['Une enveloppe kraft, numérotée 1 sur 312. Dedans, le plan de ta planque. À l’échelle.', 'Quelqu’un connaît tes horaires, tes trajets et ta pointure. Il a corrigé une erreur sur ta pointure.', 'Enveloppe 312 sur 312. Dedans, une seule phrase : « J’ai fini de lire. »'],
    x: 'Solveig Karst. Quinze ans à traquer les gens comme toi, et une démission un mardi. Elle a gardé les méthodes. Elle a changé de côté.', hi: ['« Page 88, vous mentez. Page 89 aussi. »', '« J’ai fait votre métier à l’envers. C’est plus simple dans ce sens. »', '« Vous tournez toujours à gauche. Toujours. »'],
    lo: ['Elle a pris une note. Le crayon a cassé.', '« Ce n’était pas dans le dossier. »'], ruin: 'Elle t’a remis les 312 enveloppes. « Vous devriez lire la 40. C’est la seule qui vous défend. »', taule: 'Ses anciens collègues ne savaient pas où regarder. Elle leur a expliqué comment lui passer les menottes.', asso: '« Je travaille seule. » Silence. « Dans le bureau d’à côté, alors. » Elle a déjà changé tes serrures.'},
  autr: {n: 'L’Autre', s: 'L’Autre', m: 'l’Autre', d: 'de l’Autre', a: 'à l’Autre', col: '#55506a', fav: 'team', sg: '🪞',
    cl: ['Le boulanger jure t’avoir vu ce matin. Tu dormais.', 'Un de tes gars a reçu un ordre de toi. Tu ne l’as jamais donné. L’ordre était bon.', 'Quelqu’un s’est assis à ta place, hier, à ta table, avec ta commande. Le pourboire était meilleur que le tien.'],
    x: 'Les mêmes vêtements. La même façon de s’asseoir. Personne ne connaît son nom, et tout le monde lui répond quand il se présente avec le tien.', hi: ['« Je fais toi, en mieux. »', '« Hier, j’ai appelé ta mère. Elle m’a [trouvé/trouvée] en forme. »', '« On n’a pas besoin de deux chaises. »'],
    lo: ['Pendant une seconde, son visage n’a ressemblé à personne.', '« C’est exactement ce que j’aurais fait. »'], ruin: '[Il/Elle] a retiré ta veste, l’a pliée et te l’a rendue. Dessous, il n’y avait pas grand-chose.', taule: 'Au commissariat, [il/elle] a donné ton nom. Il a fallu quatre heures, et une empreinte, pour les convaincre.', asso: 'Désormais, tu peux être à deux endroits à la fois. Ta mère, elle, ne s’est jamais trompée.'}
};
const NEK = Object.keys(NEMS);
const nem = () => S && S.nem ? S.nem : null, nemOn = () => !!(nem() && S.net && nem().st === 2), NC = () => NEMS[nem().k];
const nemHold = x => !!(S && S.nem && S.nem.q.includes(x));
function nemP() { const N = nem(), C = NC(); return {id: 'nem' + N.k, n: C.n, g: C.g || N.g, e: C.e || N.e, age: C.age || N.age, mood: N.st === 4 ? clamp(N.rel + 15) : clamp(60 - N.pw * 0.2 + (N.pw < 30 ? -25 : 0)), nrj: 80}; }
// accords selon la personne : [il/elle]
const nG = t => G(nemP(), t);
const nemF = (sz, o) => nem().st === 1 ? `<span class="sil">${face(nemP(), sz, o)}</span>` : face(nemP(), sz, Object.assign({top: NC().col}, o));
const nemW = v => v < 26 ? 'À terre' : v < 45 ? 'Affaibli' : v < 65 ? 'Solide' : v < 82 ? 'Dangereux' : 'Partout';
const nmem = x => { const N = nem(); N.mem.unshift({t: S.t, x}); if (N.mem.length > 4) N.mem.pop(); };
// ce que ça coûte : une part de ton mois, et un peu de ce que tu as de côté
const nemZ = x => Math.round(Math.max(inf(4000), x * ((S.net.last && S.net.last.tot) || 0), x * 0.08 * (Math.max(0, S.sale) + Math.max(0, S.cash))));
const nemWin = a => clamp(0.9 - nem().pw * 0.0066 * df().nem + Math.min(0.13, pow('secu') * 0.02) + (a || 0), 0.08, 0.9);
const nemHit = v => { const N = nem(); N.pw = clamp(N.pw - v, 5, 100); };
const nemUp = v => { const N = nem(); N.pw = clamp(N.pw + v * df().nem, 5, 100); };
const pcT = p => Math.round(p * 100) + ' % de réussite';
const nemEndOk = () => nem().pw <= 25;

// ---------- Il arrive ----------
function nemStart() {
  const past = (S.nemP || []).map(x => x.k); let l = NEK.filter(k => !past.includes(k)); if (!l.length) l = NEK.filter(k => k !== past[past.length - 1]); const k = pick(l);
  S.nem = {k, st: 1, cl: 0, pw: 0, fa: 0, rel: 22, nx: S.t, q: [], mem: [], w: 0, l: 0, lm: null, au: 0, g: S.g, e: LOOKS[S.look || 0][1], age: Math.max(20, S.age)};
}
// la scène : quelqu'un sur un toit, d'abord une ombre
function nemS(rev) {
  const p = nemP(), C = NC();
  return `<svg viewBox="0 0 400 190" class="sc" role="img" aria-label="${rev ? esc(C.n) : 'Une silhouette sur un toit'}"><defs><linearGradient id="nmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1330"/><stop offset="1" stop-color="${rev ? C.col : '#4a2a55'}"/></linearGradient></defs><rect width="400" height="190" fill="url(#nmsky)"/><circle cx="200" cy="82" r="62" fill="#f7e3b0" opacity=".92"/><g fill="#fff" opacity=".7"><circle cx="40" cy="28" r="1.500"/><circle cx="92" cy="58" r="1.200"/><circle cx="330" cy="34" r="1.600"/><circle cx="368" cy="78" r="1.200"/><circle cx="290" cy="18" r="1"/></g><g fill="#120b1e"><path d="M0 128h54v-26h40v44h36v44H0zM400 118h-46v-24h-38v52h-44v44h128z"/></g><g transform="translate(154 44) scale(1.920)" ${rev ? '' : 'class="silg"'}>${faceIn(p, {top: C.col, mood: 24})}</g><path d="M120 136h160v54H120z" fill="#1c1229"/><path d="M114 130h172v9H114z" fill="#2c1d3d"/><g fill="#f5b041"><rect x="136" y="152" width="13" height="15"/><rect x="190" y="152" width="13" height="15" opacity=".25"/><rect x="244" y="152" width="13" height="15"/><rect x="18" y="142" width="10" height="12"/><rect x="340" y="136" width="10" height="12"/><rect x="372" y="156" width="10" height="12" opacity=".3"/></g></svg>`;
}
function nemClue() {
  const N = nem(), C = NC(), i = N.cl; N.cl++; N.nx = S.t + (N.cl >= 3 ? 1 : ri(1, 2));
  return {id: 'n_nem', e: C.sg, cat: 'net', big: i === 0, title: ['Quelqu’un est passé', 'Encore lui, ou elle', 'Ça se rapproche'][i], text: `<div class="uscene">${nemS(0)}</div><p>${esc(nG(C.cl[i]))}</p>`, choices: [
    {l: '🔎 Chercher qui c’est', s: fmt(nemZ(0.01)) + ' · tu trouves un premier fil', dis: poor(nemZ(0.01)), f: () => { pay(nemZ(0.01)); N.fa = clamp(N.fa + 11); return ok(pick(['Une caméra, une ombre, une plaque illisible. Mais une habitude, déjà.', 'Un gardien a vu passer quelqu’un. Il a vu ses chaussures. C’est un début.', 'Tu as fait suivre l’ombre. L’ombre a fait demi-tour, et elle a salué.']), {malin: 1}); }},
    {l: '💪 Doubler la garde', s: 'Ça rassure l’équipe', f: () => { N.gd = 1; return ok('Deux gars de plus devant chaque porte. Ils se surveillent entre eux.', {loy: 3, stress: 1}); }},
    {l: '😴 Ne pas s’en occuper', f: () => ok('C’est sûrement rien. Tu as quand même mal dormi.', {stress: 4})}]};
}
function nemShow() {
  const N = nem(), C = NC(); N.st = 2; N.pw = clamp((42 + S.grade * 6 - (N.gd ? 5 : 0)) * (0.75 + 0.25 * df().nem), 30, 90); N.nx = S.t + ri(...df().gap); N.t0 = S.t; ach('nemvu'); logm(C.sg + ' ' + C.n + ' sort de l’ombre.'); nmem('Première rencontre');
  return {id: 'n_nem', e: C.sg, cat: 'loi', big: true, title: C.n, text: `<div class="uscene">${nemS(1)}</div><p>${esc(nG(C.x))}</p><p><b>${esc(nG(pick(C.hi)))}</b></p><p class="mut sm">${nG('[Il/Elle] va s’en prendre à tes terrains, à ton équipe, à ton argent. Affaiblis-[le/la], cherche sa faille, ou apprends à lui parler.')} C’est toi qui choisiras comment ça finit.</p>`, choices: [
    {l: '👊 « Ça va mal finir »', f: () => { N.rel = clamp(N.rel - 8); return ok('Tout le monde a entendu. C’était le but.', {resp: 15, loy: 3}); }},
    {l: '🗣️ « On peut parler »', f: () => { N.rel = clamp(N.rel + 10); return ok(nG('« Plus tard. » [Il/Elle] n’a pas dit non.'), {malin: 1}); }},
    {l: '👀 Ne rien dire, et observer', f: () => { N.fa = clamp(N.fa + 10); return ok(nG('Tu as noté trois détails. [Il/Elle] en a noté quatre.'), {stress: 2}); }}]};
}

// ---------- Ses coups ----------
function nemTake(f) { S.net.fours = S.net.fours.filter(x => x !== f); const x = qk(f.city, f.qi); S.q[x] = null; nem().q.push(x); if (S.fv === f.id) S.fv = null; }
const nemSay = () => `<p class="nmq">${esc(nG(pick(NC().hi)))}</p>`;
const nemTxt = (x, sm) => `<div class="narr">${nemF(64)}<div><p>${x}</p>${nemSay()}</div></div>${sm ? `<p class="mut sm">${sm}</p>` : ''}`;
const nemBlock = v => { const N = nem(); N.w++; nemHit(v); return ' ' + nG(pick(NC().lo)); };
const nemLand = v => { const N = nem(); N.l++; nemUp(v); };
const nmMv = {
  terr: {c: () => fours(f => !f.pause).length >= 4, f: () => {
    const N = nem(), C = NC(), nF = fours().length, n = Math.min(6, Math.max(1, Math.round(nF * 0.055 * df().nem))), l = shuf(fours()).sort((a, b) => voisV(a) - voisV(b)).slice(0, n), p = nemWin(), z = nemZ(0.05), nom = etL(l.slice(0, 3).map(f => loQ(qName(f)))) + (n > 3 ? ' et ' + (n - 3) + (n > 4 ? ' autres' : ' autre') : ''), go = q => { S.stress = clamp(S.stress + 3); if (chance(q)) return ok('Ils ont tenu. ' + (n > 1 ? 'Partout.' : 'Toute la nuit.') + nemBlock(5), {resp: 12 + 4 * n, heat: 4}); for (const f of l) nemTake(f); nemLand(4); logm(C.sg + ' ' + C.s + ' prend ' + (n > 1 ? n + ' terrains.' : nom + '.')); return ok((n > 1 ? n + ' terrains perdus' : 'Perdu') + '. Au matin, il restait ' + C.sg + ' sur chaque chaise.', {resp: -10, heat: 5}); };
    return {t: n > 1 ? 'Une nuit, ' + n + ' adresses' : 'Cette nuit, chez toi', x: C.s + ' vise ' + esc(nom) + '.', sm: 'Ce qui tombe peut se reprendre plus tard.', ch: [
      {l: '✊ Défendre', s: pcT(p), f: () => go(p)}, {l: '💸 Payer des renforts', s: pcT(clamp(p + 0.22, 0, 0.95)) + ' · ' + fmt(z), dis: poor(z), f: () => { pay(z); return go(clamp(p + 0.22, 0, 0.95)); }},
      {l: '🌫️ Reculer, et bien regarder', s: (n > 1 ? 'Tu perds la moitié' : 'Tu perds le terrain') + ', mais tu apprends beaucoup', f: () => { for (const f of l.slice(0, Math.ceil(n / 2))) nemTake(f); nemLand(2); N.fa = clamp(N.fa + 16); return ok('Tu as compté les voitures, les gars et les pauses café. Tout est dans le carnet.', {resp: -5, malin: 1}); }}]}; }},
  team: {c: () => S.net.crew.filter(p => p.role !== 'ger' && !(p.off > 0) && !p.spy).length >= 3, f: () => {
    const N = nem(), C = NC(), l = S.net.crew.filter(p => p.role !== 'ger' && !(p.off > 0) && !p.spy && !(isBras(p) && p.loy >= 40)).sort((a, b) => a.loy - b.loy); if (!l.length) return null; const p = l[ri(0, Math.min(2, l.length - 1))], z = Math.max(inf(p.sal) * 6, nemZ(0.025)), q = clamp(0.12 + p.loy / 110 + S.malin / 500, 0.1, 0.92), bye = () => { dropCrew(p); nemLand(4); logm('👋 ' + first(p) + ' passe chez ' + C.m + '.'); };
    return {t: first(p) + ' a reçu une offre', x: C.s + ' propose le double ' + 'à ' + esc(first(p)) + ', ' + esc(roleN(p).toLowerCase()) + '. Et une chaise neuve.', sm: 'Loyauté : ' + esc(loyG(p).toLowerCase()) + '.', ch: [
      {l: '💸 Payer plus', s: fmt(z), dis: poor(z), f: () => { pay(z); p.loy = clamp(p.loy + 16); remember(p, 'Tu as payé pour [le/la] garder'); return okp(p, '{p} a déchiré l’autre contrat. En tout petits morceaux.') + nemBlock(2); }},
      {l: '🗣️ Lui parler', s: Math.round(q * 100) + ' % de chances', f: () => { if (chance(q)) { p.loy = clamp(p.loy + 10); return okp(p, '« Je partais pas. Je voulais voir si tu viendrais. » {p} a rangé son carton.', {loy: 2}) + nemBlock(3); } bye(); return okp(p, '{p} t’a <écouté/écoutée> jusqu’au bout. Puis {p} est [parti/partie] quand même.', {happy: -5, loy: -3}); }},
      p.loy >= 55 ? {l: '🕵️ L’envoyer dire oui', s: 'Absence de trois mois, et des secrets à la sortie', f: () => { p.off = 3; N.fa = clamp(N.fa + 26); return okp(p, '{p} a signé avec un grand sourire. Trop grand. Il faudra travailler ça.', {malin: 1}); }} : {l: '🚪 [Le/La] laisser partir'.replace('[Le/La]', p.g === 'f' ? 'La' : 'Le'), s: 'Tu perds quelqu’un', f: () => { bye(); return okp(p, '{p} a rendu les clés. Et gardé le briquet.', {happy: -3}); }}]}; }},
  loi: {c: () => true, f: () => {
    const N = nem(), C = NC(), D = df().nem, h = Math.round(15 * D), d = Math.round(9 * D), z = nemZ(0.035), q = clamp(0.3 + S.malin / 190, 0.2, 0.85), take = (k, t, o) => { nemLand(k > 0.6 ? 3 : 0); return ok(t, Object.assign({heat: h * k, dos: d * k}, car() ? {tr: 8 * k * D} : {}, o)); };
    return {t: 'Un colis pour Vasseur', x: nG('Des photos, des dates, une carte de tes terrains. [Il/Elle] a tout mis dans un joli paquet, avec un ruban, au nom de la commandante.'), sm: 'Si tu laisses faire : chaleur +' + h + ', dossier +' + d + '.', ch: [
      {l: '⚖️ Payer des avocats', s: fmt(z) + ' · le paquet perd les deux tiers de son poids', dis: poor(z), f: () => { pay(z); nemHit(2); return take(0.33, 'Pièces 4 à 90 : irrecevables. Le ruban aussi.'); }},
      {l: '📦 Échanger le colis', s: pcT(q), f: () => chance(q) ? ok('Vasseur a ouvert une très belle boîte de pâtes de fruits. Elle cherche encore le message caché.', {heat: -3, resp: 8}) + nemBlock(5) : take(1.15, 'Le livreur était un vrai livreur. Il a tenu bon.', {stress: 4})},
      {l: '🧘 Encaisser', f: () => take(1, 'Vasseur a punaisé les photos. Tu es bien, sur la troisième.', {stress: 3})}]}; }},
  prix: {c: () => true, f: () => {
    const N = nem(), C = NC(), c = car(), k = spe() ? spe().k : PKEYS.filter(x => S.net.menu[x] && x !== 'maison').sort((a, b) => PRODS[b].t * PRODS[b].pk - PRODS[a].t * PRODS[a].pk)[0] || 'shit', z = nemZ(0.06), q = clamp(0.28 + S.malin / 220 + pow('nego') * 0.03, 0.2, 0.85), fall = () => { if (c) c.sh = {m: 0.76, t: 4}; mkShock(k, 0.72, 4); };
    return {t: c ? 'La guerre des prix, en tonnes' : 'La guerre des prix', x: nG('[Il/Elle] vend à perte, exprès. ') + (c ? 'Sur trois continents, tes acheteurs demandent une remise.' : 'Dans tes halls, on compare.'), sm: c ? 'Si tu laisses faire : un quart de moins pour le cartel pendant quatre mois.' : 'Si tu laisses faire : tes prix baissent pendant quatre mois.', ch: [
      {l: '🌊 Vendre encore moins cher', s: fmt(z) + ' · ' + nG('[il/elle] craque avant toi'), dis: poor(z), f: () => { pay(z); return ok('Tu as tenu onze jours de plus. Ça s’est joué à onze jours.', {resp: 14}) + nemBlock(8); }},
      {l: '🤝 Retourner ses acheteurs', s: Math.round(q * 100) + ' % de chances', f: () => { if (chance(q)) return ok('Ils sont revenus un par un, avec des croissants.', {resp: 10}) + nemBlock(6); fall(); nemLand(4); return ok('Ils ont pris les croissants. Ils sont restés en face.', {stress: 4}); }},
      {l: '🧘 Laisser passer l’orage', f: () => { fall(); nemLand(3); return ok('Les prix dégringolent. Tu regardes ailleurs. Ailleurs, c’est pareil.', {stress: 2}); }}]}; }},
  cash: {c: () => S.sale > inf(400000) && S.sale > 1.5 * ((S.net.last && S.net.last.tot) || 0), f: () => {
    const N = nem(), C = NC(), v = Math.round(S.sale * 0.11 * df().nem), p = nemWin(-0.04), q = clamp(0.2 + pow('guet') * 0.09 + S.malin / 500, 0.15, 0.85);
    return {t: 'On a trouvé ta cachette', x: C.s + ' sait où dorment tes billets. ' + nG('[Il/Elle] a loué un camion. Un grand.'), sm: 'Ce que tu risques : ' + fmt(v) + '.', ch: [
      {l: '✊ Défendre la cachette', s: pcT(p), f: () => { if (chance(p)) return ok('Le camion est reparti vide. Tu as gardé le camion.', {resp: 16, heat: 4}) + nemBlock(6); nemLand(5); return ok('Le camion est reparti plein.', {sale: -v, stress: 7, happy: -4}); }},
      {l: '🚚 Tout déménager cette nuit', s: 'Tu perds un quart de cette somme en route', f: () => ok('Quarante allers-retours, et une palette tombée dans un rond-point. Les gens ont été très honnêtes. Enfin, trois.', {sale: -v * 0.25, stress: 3})},
      {l: '🪤 Remplir les cartons de prospectus', s: pcT(q), f: () => { if (chance(q)) { N.fa = clamp(N.fa + 8); return ok(nG('[Il/Elle] possède désormais deux tonnes de publicités pour des matelas.'), {happy: 6, resp: 10}) + nemBlock(8); } nemLand(5); return ok('Ils ont ouvert un carton avant de charger. Le bon.', {sale: -v, stress: 6}); }}]}; }},
  appel: {c: () => true, f: () => {
    const N = nem();
    return {t: 'Un appel, à trois heures du matin', x: 'Pas de menace. Juste une respiration, et une question : « Pourquoi tu continues ? »', ch: [
      {l: '👂 Répondre pour de vrai', s: 'Vous vous comprenez un peu mieux', f: () => { N.rel = clamp(N.rel + 13); return ok(nG('Vous avez parlé une heure. À la fin, [il/elle] a dit « bon ». C’était presque gentil.'), {stress: -4}); }},
      {l: '📡 Faire durer, et repérer l’appel', s: 'Sa faille +', f: () => { N.fa = clamp(N.fa + 14); N.rel = clamp(N.rel - 4); return ok('Une cabine, un parking, une horloge derrière. Quelle ville a encore une cabine ?', {malin: 1}); }},
      {l: '📵 Raccrocher', f: () => ok('Le silence d’après était pire.', {stress: 3})}]}; }}
};
function nemMove() {
  const N = nem(), l = Object.keys(nmMv).filter(k => k !== N.lm && nmMv[k].c()), w = k => k === NC().fav ? 2.2 : k === 'appel' ? 0.6 : k === 'cash' ? 1.7 : 1; let r = Math.random() * sum(l, w), k = l[0]; for (const x of l) { r -= w(x); if (r <= 0) { k = x; break; } }
  const m = nmMv[k].f(); N.nx = S.t + ri(...df().gap); if (!m) return null; N.lm = k; nmem(m.t);
  return {id: 'n_nem', e: NC().sg, cat: 'loi', big: true, title: m.t, text: nemTxt(m.x, m.sm), choices: m.ch};
}

// ---------- Tes coups : un par mois ----------
const nemWhy = () => S.law.prison > 0 ? 'Impossible depuis ta cellule' : S.used.nem ? 'Un seul coup par mois' : false;
const nemDig = () => clamp(0.4 + S.malin / 230 + pow('guet') * 0.03, 0.3, 0.92), nemTalk = () => clamp(0.4 + nem().rel / 180 + pow('nego') * 0.04, 0.3, 0.92), nemBack = () => Math.min(nem().q.length, 2 + S.grade);
function nemGive(n) { const N = nem(), l = N.q.slice(0, n).map(x => { const [c, i] = x.split(':'); return [c, +i]; }); N.q = N.q.slice(l.length); annex(l, {R: 3.4}); return l.length; }
function nemModal() {
  const N = nem(); if (!N || !S.net) return null; const C = NC(), w = nemWhy(), done = f => () => { S.used.nem = 1; return f(); };
  if (N.st === 1) return {e: '🕯️', cat: 'net', title: 'Quelqu’un t’en veut', text: `<div class="uscene">${nemS(0)}</div><p>Pas de nom, pas de visage. Seulement des traces.</p><div class="plan">${C.cl.slice(0, N.cl).map(x => `<div><span>${C.sg} ${esc(nG(x))}</span></div>`).join('')}</div>`, choices: [F0]};
  if (N.st === 4) { const z = nemZ(0.01); return {e: '🤝', cat: 'net', title: C.n, re: nemModal, text: `<div class="narr">${nemF(74)}<p>${nG('[Ton associé/Ton associée].')} ${N.rel < 35 ? nG('[Il/Elle] ne finit plus ses phrases. Méfie-toi.') : 'Pour l’instant, ça tient.'}</p></div>${gaugeRow('🤝 Entente', N.rel)}<div class="plan">${row('Sa part pour toi', fmt(nemShare()) + '/mois', 'good')}</div><p class="mut sm">Si l’entente tombe trop bas, tout peut recommencer.</p>`, choices: [
    {l: '🍽️ Dîner ensemble', s: fmt(z) + ' · entente +', dis: w || poor(z), f: done(() => { pay(z); N.rel = clamp(N.rel + 14); return ok('Deux entrées, un silence, un fou rire. Personne ne sait pourquoi.', {stress: -2}); })}, F0]}; }
  const p = nemWin(), z1 = nemZ(0.02), z2 = nemZ(0.08), q = nemDig(), t = nemTalk(), nb1 = nemBack(), b = brasHere();
  return {e: C.sg, cat: 'loi', title: C.n, re: nemModal, text: `<div class="narr">${nemF(74)}<div><p>${esc(nG(C.x))}</p>${nemSay()}</div></div>${gaugeRow('🥊 Sa puissance', N.pw, true)}${gaugeRow('🔓 Sa faille', N.fa)}${gaugeRow('🤝 Entente', N.rel)}<p class="mut sm">${nemW(N.pw)}. À 25 de puissance, ${nG('[il/elle]')} est à terre et tu choisis la fin. La taule demande 60 de faille, l’association 45 d’entente.${N.q.length ? ' Terrains pris : <b>' + N.q.length + '</b>.' : ''}</p>`, choices: [
    ...(nemEndOk() ? [{l: '🏁 En finir', s: 'Tu choisis comment', dis: S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, f: () => nemEnd()}] : []),
    {l: '👊 Frapper', s: pcT(p) + ' · sa puissance baisse', dis: w, f: done(() => { if (chance(p)) { nemHit(rnd(9, 14)); N.w++; return ok('Coup propre, coup net. ' + nG(pick(C.lo)), {resp: 12, heat: 5}); } nemUp(3); const x = pick(crewOf('secu')); if (x) x.off = 2; return ok(nG('[Il/Elle] t’attendait. Avec des chaises, et du café pour deux.') + (x ? ' ' + first(x) + ' est à l’hôpital deux mois.' : ''), {stress: 6, heat: 5, resp: -6}); })},
    {l: '✂️ Couper ses revenus', s: fmt(z2) + ' · sûr, mais cher', dis: w || poor(z2), f: done(() => { pay(z2); nemHit(8); N.rel = clamp(N.rel - 3); return ok('Tu as racheté ses fournisseurs, ses clients et sa machine à café.', {resp: 6}); })},
    {l: '🔎 Chercher sa faille', s: Math.round(q * 100) + ' % de chances · ' + fmt(z1), dis: w || (N.fa >= 100 ? 'Tu sais déjà tout' : poor(z1)), f: done(() => { pay(z1); if (!chance(q)) return ok('Trois semaines de filature. C’était son cousin.', {stress: 2}); N.fa = clamp(N.fa + ri(17, 25)); return ok(N.fa >= 60 ? nG('Tout est là. Avec ça, [il/elle] peut tomber pour longtemps.') : pick(['Un compte, un prénom, une boîte aux lettres vide. Ça commence à raconter quelque chose.', 'Quelqu’un a parlé. Il a parlé pendant quatre heures.']), {malin: 1}); })},
    {l: '🗣️ Proposer un café', s: Math.round(t * 100) + ' % de chances · entente +', dis: w, f: done(() => { if (chance(t)) { N.rel = clamp(N.rel + 14); return ok(nG(pick(['[Il/Elle] est venu[/e] [seul/seule]. Toi aussi. C’est déjà beaucoup.', 'Vous n’êtes d’accord sur rien. Sauf sur le café.'])), {stress: -2}); } N.rel = clamp(N.rel - 4); return ok('Une chaise vide, deux cafés froids.', {happy: -2}); })},
    ...(N.q.length ? [{l: '📍 Reprendre ' + (nb1 > 1 ? nb1 + ' terrains' : 'le terrain'), s: pcT(clamp(p + 0.08)), dis: w, f: done(() => { if (chance(clamp(p + 0.08))) { const n = nemGive(nb1); nemHit(4); return ok((n > 1 ? n + ' terrains' : 'Le terrain') + ' de retour à la maison. Les chaises sont encore tièdes.', {resp: 8 + 4 * n, heat: 5}); } nemUp(2); return ok('Ils ont changé les serrures. Et les portes. Et le bâtiment, presque.', {stress: 4, resp: -4}); })}] : []),
    ...(b ? [{l: N.au ? '✋ Reprendre la main' : '🤝 Confier ça à ' + first(b), s: N.au ? first(b) + ' s’en occupe chaque mois' : 'Un coup par mois à ta place, un peu moins fort. La fin reste à toi', f: () => { N.au = N.au ? 0 : 1; return nemModal(); }}] : []), F0]};
}
// ---------- La fin : c'est toi qui choisis ----------
const nemShare = () => Math.round(0.045 * ((S.net && S.net.last && S.net.last.tot) || 0));
function nemClose(how) { const C = NC(); (S.nemP = S.nemP || []).push({k: S.nem.k, n: C.n, how, t: S.t}); S.nem = null; S.nemT = S.t + Math.round(ri(26, 42) / df().nem); }
function nemEnd() {
  const N = nem(), C = NC(), pr = Math.round(2 * ((S.net.last && S.net.last.tot) || inf(20000))), out = (e, t, x, o, more) => ({e, cat: 'net', big: true, title: t, text: `<p>${esc(nG(x))}</p>${more ? '<p>' + more + '</p>' : ''}<p class="mut sm">${esc(fx(o).replace(/^ \(|\)$/g, ''))}</p>`, choices: [{l: 'Tourner la page'}]});
  return {id: 'n_nem', e: '🏁', cat: 'net', big: true, title: C.n + ' est à terre', text: `<div class="uscene">${nemS(1)}</div><p>Plus d’argent, plus de gars, plus de cachette. ${nG('[Il/Elle]')} t’attend, là où tout a commencé. À toi de voir.</p>`, choices: [
    {l: '💥 [Le/La] ruiner'.replace('[Le/La]', nemP().g === 'f' ? 'La' : 'Le'), s: 'Tu prends tout : ' + fmt(pr) + (N.q.length ? ', et tes terrains reviennent' : ''), f: () => { const n = nemGive(99), m = out('💥', 'Il ne reste rien', C.ruin, {sale: pr, resp: 90 + 40 * S.grade, happy: 3, heat: 6}, n ? n + (n > 1 ? ' terrains reviennent' : ' terrain revient') + ' chez toi.' : ''); ach('nemruin'); logm('💥 ' + C.n + ' : ruiné' + (nemP().g === 'f' ? 'e' : '') + '.'); nemClose('ruin'); return m; }},
    {l: '🔒 [L’envoyer en taule]'.replace(/[\[\]]/g, ''), s: 'Chaleur, dossier et traque dégringolent', dis: N.fa < 60 ? 'Il te faut 60 de faille (' + Math.round(N.fa) + ')' : false, f: () => { const n = nemGive(99), m = out('🔒', 'Tout le dossier, sauf ton nom', C.taule, Object.assign({heat: -45, dos: -35, resp: 40, happy: -3}, car() ? {tr: -30} : {}), n ? 'Tes terrains sont libérés, et ils reviennent chez toi.' : ''); ach('nemtaule'); logm('🔒 ' + C.n + ' tombe pour dix ans.'); nemClose('taule'); return m; }},
    {l: '🤝 En faire ton associé'.replace('associé', nemP().g === 'f' ? 'associée' : 'associé'), s: 'Une part chaque mois, tant que l’entente tient', dis: N.rel < 45 ? 'Il te faut 45 d’entente (' + Math.round(N.rel) + ')' : false, f: () => { const n = nemGive(99), m = out('🤝', 'Deux chaises', C.asso, {resp: 50, happy: 8, stress: -8}, (n ? 'Tes terrains reviennent. ' : '') + 'Sa part pour toi : <b>' + fmt(nemShare()) + '</b> par mois.'); ach('nemasso'); logm('🤝 ' + C.n + ' devient ton associé' + (nemP().g === 'f' ? 'e' : '') + '.'); N.st = 4; N.rel = clamp(N.rel + 15); N.tA = S.t; N.q = []; return m; }},
    {l: 'Pas encore'}]};
}
function nemBack2() {
  const N = nem(), C = NC(); N.st = 2; N.pw = clamp(58 * (0.75 + 0.25 * df().nem)); N.rel = 12; N.nx = S.t + 2; logm(C.sg + ' ' + C.n + ' te trahit.');
  return {id: 'n_nem', e: C.sg, cat: 'loi', big: true, title: 'La deuxième chaise est vide', text: `<div class="uscene">${nemS(1)}</div><p>${esc(C.s)} est ${nG('[parti/partie]')} avec les codes, les clés et la cafetière. ${nG('Tu connaissais l’odeur de cette fin. Tu l’avais écrite avec [lui/elle].')}</p>`, choices: [{l: 'On recommence', f: () => ok('Tu as gardé sa chaise. On ne sait jamais.', {happy: -6, stress: 6})}]};
}
// ton bras droit frappe à ta place, un peu moins fort
function nemAuto(p) {
  const N = nem(), n = S.net; let r; if (nemEndOk()) return; S.used.nem = 1; const z = nemZ(0.08), say = (e, x, c) => { if (n.bd.rep) { n.bd.rep.l.unshift({e, x, c: c || 0, w: 9}); n.bd.rep.c += c || 0; } };
  if (N.q.length && chance(0.5)) { if (chance(nemWin(-0.05))) { const k = nemGive(nemBack()); nemHit(2); return say('📍', k > 1 ? k + ' terrains repris ' + NC().a : 'Un terrain repris ' + NC().a); } return say('📍', 'On n’a pas réussi à reprendre nos terrains'); }
  if (N.fa < 60 && chance(0.4)) { if (chance(nemDig())) N.fa = clamp(N.fa + 12); return say('🔎', 'On fouille la vie ' + NC().d); }
  if (canPay(z * 6)) { pay(z); nemHit(5); return say('✂️', 'On coupe les revenus ' + NC().d, z); }
  if (chance(nemWin(-0.06))) { nemHit(7); say('👊', 'On a secoué ' + NC().m); } else { nemUp(2); say('👊', NC().s + ' nous attendait'); }
}

// ---------- Chaque mois ----------
function nemMonth() {
  const n = S.net; if (!n || S.over) return; let N = nem(); const jail = S.law.prison > 0, busy = Q.some(m => m.big);
  if (!N) { if (!jail && !S.job && S.grade >= 2 && n.fours.length >= 3 && S.t >= (S.nemT || 0) && chance(0.3)) nemStart(); return; }
  if (N.st === 4) {
    const v = nemShare(); if (v && n.last) { S.sale += v; n.last.nem = v; n.last.prof += v; } N.rel = clamp(N.rel - 0.9 * df().nem);
    if (!jail && !busy && S.t - N.tA > 8 && N.rel < 34 && chance(0.1 * df().nem)) pushModal(nemBack2()); return;
  }
  if (N.st === 2) { const T = clamp(36 + S.grade * 8 + Math.min(14, N.q.length), 0, 94); N.pw = clamp(N.pw + Math.max(-0.4, (T - N.pw) * 0.03) * df().nem, 5, 100); if (N.au && !jail && brasHere()) nemAuto(bras()); if (nemEndOk() && !N.lw) { N.lw = 1; note('🏁 ' + NC().s + ' est à terre : à toi de choisir la fin.'); } if (N.pw > 32) N.lw = 0; }
  if (jail || busy || S.t < N.nx) return;
  if (N.st === 1) { pushModal(N.cl < 3 ? nemClue() : nemShow()); return; }
  if (nemEndOk()) { N.nx = S.t + 1; return; }   // à terre, il ne frappe plus : il attend, et il se refait
  const m = nemMove(); if (m) pushModal(m);
}

// ---------- Ce qu'on voit ----------
function nemHtml() {
  const N = nem(); if (!N || !S.net || (N.st === 1 && !N.cl)) return ''; const C = NC(), b = N.st === 2;
  return `<section class="card nmc" style="--nm:${N.st === 1 ? '#4a2a55' : C.col}"><button class="nmb" data-a="nem">${nemF(62)}<span class="t"><small>${N.st === 1 ? 'Dans l’ombre' : N.st === 4 ? nG('[Ton associé/Ton associée]') : 'Ton ennemi' + (nemP().g === 'f' ? 'e' : '')}</small><b>${N.st === 1 ? 'Quelqu’un t’en veut' : esc(C.n)}</b>${b ? `<i class="nmg"><i style="width:${N.pw}%"></i></i><small>${nemEndOk() ? '🏁 À toi de choisir la fin' : nemW(N.pw) + (N.q.length ? ' · ' + N.q.length + (N.q.length > 1 ? ' terrains pris' : ' terrain pris') : '')}</small>` : `<small>${N.st === 1 ? N.cl + (N.cl > 1 ? ' traces laissées' : ' trace laissée') : 'Entente ' + Math.round(N.rel) + ' · ' + fmt(nemShare()) + '/mois'}</small>`}</span><span class="go">›</span></button></section>`;
}
// un quartier qu'il t'a pris
function nemQuart(c, i) { return {e: NC().sg, cat: 'map', title: CITIES[c].q[i], text: nemTxt('Ce quartier est à ' + esc(NC().m) + ', depuis qu’on te l’a pris.'), choices: [{l: '👊 S’en occuper', f: () => nemModal()}, {l: 'Retour', f: () => cityModal(c)}]}; }

// la fenêtre de nouveauté : on choisit son niveau tout de suite
const news7 = () => ({e: '🎚️', cat: 'net', title: 'C’était trop facile ?', text: `<div class="nvl">${[['🎚️', 'Trois niveaux', 'Surtout pour la fin, avec les milliards. Tu changes quand tu veux dans Plus, Réglages.'], ['🕯️', 'Quelqu’un t’observe', 'Un grand ennemi, différent à chaque partie. Il se montrera quand tu seras chef de quartier.'], ['🏁', 'C’est toi qui finis', 'Le jour où il est à terre, tu choisis comment ça se termine.'], ['🤝', 'Moins de corvées', 'Ton bras droit peut lui taper dessus à ta place.']].map(x => `<div class="pp-row"><span class="fc">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div><p><b>Tu joues comment ?</b></p>`, choices: DIF.map((D, i) => ({l: D.e + ' ' + D.n, s: D.d, f: () => { S.flags.nv7 = 1; S.diff = i; return null; }}))});
