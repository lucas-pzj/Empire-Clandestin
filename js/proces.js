'use strict';
// ===================== LE PROCÈS EN GRAND : témoins, preuves, jury, plaidoirie =====================
// Cinq jurés, chacun ses goûts : f les faits, c le cœur, h l'humour, a l'assurance. Trois voix pour toi, et tu sors libre.
const JUR = [
  {k: 'compta', n: 'Madame Virgule', g: 'f', e: '👩🏻', age: 54, d: 'Elle aligne ses stylos par taille', t: {f: 2, c: -1, h: -1, a: 0}},
  {k: 'mamie', n: 'Odette', g: 'f', e: '👩🏼', age: 77, d: 'Elle tricote. Elle a déjà pleuré deux fois', t: {f: 0, c: 2, h: 1, a: -2}},
  {k: 'boucher', n: 'Gérard Bavette', g: 'h', e: '👨🏼', age: 51, d: 'Il rit avant la fin des phrases', t: {f: -1, c: 0, h: 2, a: 1}},
  {k: 'adjud', n: 'L’adjudant Clairon', g: 'h', e: '👨🏻', age: 66, d: 'Il est assis au garde-à-vous', t: {f: 1, c: -1, h: -2, a: 2}},
  {k: 'etud', n: 'Inaya', g: 'f', e: '👩🏽', age: 22, d: 'Elle note tout, et souligne deux fois', t: {f: 2, c: 1, h: 0, a: -2}},
  {k: 'coif', n: 'Jean-Luc Brushing', g: 'h', e: '👨🏽', age: 43, d: 'Il commente tout bas, avec les mains', t: {f: -1, c: 1, h: 2, a: 0}},
  {k: 'infi', n: 'Mariam', g: 'f', e: '👩🏿', age: 39, d: 'Elle sort d’une nuit de garde, et elle regarde les visages', t: {f: 1, c: 2, h: 0, a: -1}},
  {k: 'coach', n: 'Tony Podium', g: 'h', e: '👨🏿', age: 35, d: 'Il hoche la tête quand quelqu’un parle fort', t: {f: -1, c: 0, h: 1, a: 2}},
  {k: 'prof', n: 'Monsieur Craie', g: 'h', e: '👨🏼', age: 60, d: 'Il corrige la greffière à mi-voix', t: {f: 2, c: 0, h: 1, a: -1}}
];
const JAP = {f: ['📊', 'Les faits'], c: ['❤️', 'Le cœur'], h: ['😄', 'L’humour'], a: ['🦁', 'L’assurance']};
// le témoin dit trois choses ; le dossier en contredit une (w)
const TEM = [
  {n: 'Le gardien de nuit', g: 'h', e: '👨🏻', age: 58, p: 'Le planning : il était en congé du 3 au 17.', l: ['« Je connais bien le bâtiment. »', '« Le 12, je faisais ma ronde. »', '« J’ai une excellente mémoire. »'], w: 1},
  {n: 'La voisine du deuxième', g: 'f', e: '👩🏼', age: 63, p: 'Le plan : sa fenêtre donne sur la cour, pas sur la rue.', l: ['« De ma fenêtre, je voyais toute la rue. »', '« J’habite là depuis vingt ans. »', '« Mon chat s’appelle Commissaire. »'], w: 0},
  {n: 'Le livreur', g: 'h', e: '👨🏽', age: 27, p: 'La météo : il a plu toute la soirée, sans arrêt.', l: ['« Je livre ce quartier tous les soirs. »', '« J’ai attendu dix minutes en bas. »', '« Le sol était sec, je m’étais assis par terre. »'], w: 2},
  {n: 'L’expert en écriture', g: 'h', e: '👨🏼', age: 49, p: 'Le scellé 7 : le carnet est tapé à la machine.', l: ['« J’ai trente ans de métier. »', '« J’ai reconnu l’écriture au premier coup d’œil. »', '« J’ai rendu mon rapport à temps. »'], w: 1},
  {n: 'Un ancien client', g: 'h', e: '👨🏻', age: 34, p: 'Le registre : le hall était muré depuis juin.', l: ['« C’était en juillet, dans ce hall. »', '« Je ne viens plus dans le quartier. »', '« J’ai arrêté depuis. »'], w: 0},
  {n: 'La contractuelle', g: 'f', e: '👩🏽', age: 41, p: 'La carte grise : le scooter est jaune.', l: ['« Le stationnement était interdit. »', '« J’ai relevé la plaque. »', '« Un scooter bleu, j’en suis certaine. »'], w: 2},
  {n: 'Le photographe', g: 'h', e: '👨🏿', age: 30, p: 'L’horloge, sur sa photo : 16 h 10.', l: ['« La photo n’est pas retouchée. »', '« Elle a été prise à la nuit tombée, en plein été. »', '« J’étais sur le trottoir d’en face. »'], w: 1},
  {n: 'Le concierge', g: 'h', e: '👨🏼', age: 67, p: 'La facture : l’ascenseur était en panne tout le mois.', l: ['« Je les ai vus sortir de l’ascenseur. »', '« Je nettoie le hall le lundi. »', '« On ne me dit jamais bonjour. »'], w: 0}
];
// les pièces du dossier : b = bancale, donc annulable
const PIE = [
  {e: '📄', n: 'Le procès-verbal', d: 'Signé le 31 novembre', b: 1}, {e: '📼', n: 'La vidéo du hall', d: 'Filmée sans autorisation du juge', b: 1}, {e: '⚖️', n: 'La pesée', d: 'Balance vérifiée en 1998', b: 1}, {e: '📞', n: 'Les écoutes', d: 'Trois heures de recette de blanquette', b: 1}, {e: '🔑', n: 'La clé', d: 'Scellé ouvert, puis recollé', b: 1}, {e: '🐕', n: 'Le flair du chien', d: 'Le chien était en vacances', b: 1},
  {e: '🧾', n: 'Les relevés de compte', d: 'Complets, signés, tamponnés', b: 0}, {e: '👟', n: 'L’empreinte', d: 'Nette, datée, deux experts d’accord', b: 0}, {e: '📸', n: 'La photo de face', d: 'Prise en pleine rue, à midi', b: 0}, {e: '📓', n: 'Le carnet', d: 'Trouvé chez toi, devant deux témoins', b: 0}, {e: '🧪', n: 'L’analyse du labo', d: 'Faite deux fois, même résultat', b: 0}
];
const PLA = [
  {t: 'Tu te lèves. Tu commences comment ?', o: [['f', '« Reprenons les dates, une par une. »'], ['c', '« Ma mère est là. Elle m’a repassé cette chemise. »'], ['h', '« Je voudrais remercier la chaise. Elle est dure, mais juste. »'], ['a', '« Regardez-moi. Je ne baisserai pas les yeux. »']]},
  {t: 'Ils t’écoutent. Tu tiens le milieu.', o: [['f', '« Sur quarante pièces, combien tiennent encore debout ? »'], ['c', '« J’ai grandi là où personne ne venait. Pas même le bus. »'], ['h', '« On m’accuse d’être partout à la fois. J’arrive déjà en retard partout. »'], ['a', '« On me juge sur mon adresse. Pas sur mes actes. »']]},
  {t: 'Dernière phrase. La salle ne respire plus.', o: [['f', '« Un doute, ça suffit. C’est écrit dans vos lois. »'], ['c', '« Je voudrais juste rentrer dîner. »'], ['h', '« Si je sors, promis, je me gare mieux. »'], ['a', '« Jugez. Je suis prêt. »']]}
];
// ---------- La peine, les saisies : communes à toutes les façons de plaider ----------
const trBase = () => { const t = S.law.trial; return Math.max(4, Math.round(4 + S.grade * 3 + (S.job ? S.job.rank * 1.3 : 0) + t.str * 0.12 + Math.min(4, S.law.rec) * 1.5 - lawBonus() * 0.05)); };
function trSeize(r) {
  const k = r * (S.law.elu ? 0.5 : 1) * (1 - law().t / 260), a = Math.max(0, S.sale) * Math.min(1, 0.85 * k), b = Math.max(0, S.cash) * 0.4 * k; S.sale -= a; S.cash -= b; S.law.gel = 6; let x = 'Saisies : ' + fmt(a + b) + '.';
  if (S.net) { const l = S.net.fours.filter(f => !f.closed), c = Math.ceil(l.length * 0.3 * k); shuf(l).slice(0, c).forEach(f => { f.closed = 3; }); const fr = Object.keys(S.net.fronts).filter(q => FRONTS[q].cap); if (fr.length && chance(0.45 * k)) { const q = pick(fr); S.net.fronts[q]--; if (!S.net.fronts[q]) delete S.net.fronts[q]; x += ' ' + FRONTS[q].n + ' confisqué.'; } } return x + ' Comptes gelés 6 mois.';
}
function trGuilty(mo, r) { const why = S.law.trial.ch; S.law.trial = null; S.dos = 8; S.dst = 0; const s = trSeize(r); return goPrison(Math.max(3, Math.round(mo)), why) + ' ' + s; }
function trFree() { S.law.trial = null; S.dos = 5; S.dst = 0; ach('relaxe'); logm('⚖️ Relaxé' + (S.g === 'f' ? 'e' : '') + ' !'); return {happy: 18, stress: -14, resp: 34, mum: 5}; }

// ---------- L'audience ----------
const pj = () => S.law.trial && S.law.trial.P;
function pjNew() {
  const t = S.law.trial, b = 27 + (defP() - t.str * 0.62) * 0.48 - 4 * ((S.diff == null ? 1 : S.diff) - 1), js = shuf(JUR.map((_, i) => i)).slice(0, 5), wt = shuf(TEM.map((_, i) => i)).slice(0, 2), bad = shuf(PIE.map((x, i) => x.b ? i : -1).filter(i => i >= 0)).slice(0, 2), good = shuf(PIE.map((x, i) => x.b ? -1 : i).filter(i => i >= 0)).slice(0, 2);
  t.P = {j: js.map(i => ({i, v: clamp(b + rnd(-9, 9), 8, 82), s: 0})), wt, ps: shuf(bad.concat(good)), st: 0, x: '', d: [], ph: [], sp: 0};
}
const jur = q => JUR[q.i], jP = q => { const J = jur(q); return {id: 'jur' + J.k, n: J.n, g: J.g, e: J.e, age: J.age, mood: q.v, nrj: 70}; };
const pjAll = d => { for (const q of pj().j) { q.v = clamp(q.v + d, 2, 98); q.s = d; } };
const pjAp = (a, m, only) => { for (const q of pj().j) { const d = jur(q).t[a] * m * (only == null || only === q ? 1 : 0.2) + 0; q.v = clamp(q.v + d, 2, 98); q.s = d; } };
const jW = v => v >= 62 ? 'avec toi' : v >= 50 ? 'penche pour toi' : v >= 38 ? 'hésite' : 'contre toi';
const juryHtml = () => `<div class="jury">${pj().j.map(q => `<div class="${q.v >= 50 ? 'y' : 'n'}">${face(jP(q), 48, {mood: q.v})}<i><b style="width:${q.v}%"></b></i><small>${q.s > 0.9 ? '▲' : q.s < -0.9 ? '▼' : '·'}</small></div>`).join('')}</div>`;
const pjWin = (t, body, ch, e) => ({id: 'a_proces', e: e || '⚖️', cat: 'loi', big: true, title: t, text: juryHtml() + (pj().x ? `<p class="pjx">${pj().x}</p>` : '') + body, choices: ch});
const pjNext = x => { pj().st++; pj().x = x || ''; return pjStep(); };
function pjStep() {
  const P = pj(), s = P.st, votes = P.j.filter(q => q.v >= 50).length;
  if (s < 2) {
    const T = TEM[P.wt[s]];
    return pjWin('Témoin ' + (s + 1) + ' sur 2', `<div class="narr">${face({id: 'tem' + P.wt[s], n: T.n, g: T.g, e: T.e, age: T.age, mood: 55, nrj: 70}, 60)}<p><b>${esc(T.n)}</b> dit trois choses.<br><span class="pjd">📁 ${esc(T.p)}</span></p></div><p class="mut sm">Le dossier en contredit une. Laquelle ?</p>`, T.l.map((l, i) => ({l, f: () => { const w = i === T.w; pjAll(w ? 5 : -6); return pjNext(w ? pick(['Murmure dans la salle. Le témoin réclame un verre d’eau, puis un deuxième.', 'Le procureur a refermé son stylo. Très fort.']) : 'La phrase était vraie. Le procureur a souri, de profil.'); }})), '🗣️');
  }
  if (s < 4) {
    const chap = S.law.trial.chap, l = P.ps.filter(i => !P.d.includes(i));
    return pjWin(s === 2 ? 'Les preuves' : 'Une deuxième pièce', `<p>Tu peux en attaquer deux. Vise celle qui ne tient pas debout.</p>`, l.map(i => ({l: PIE[i].e + ' ' + PIE[i].n, s: PIE[i].d, f: () => { const b = PIE[i].b; P.d.push(i); pjAll(b ? 6 : -7); return pjNext(b ? 'La pièce est annulée. Direction la corbeille, sous les yeux du procureur.' : 'La juge a relu la pièce, puis t’a relu, toi.'.replace('relu, toi', S.g === 'f' ? 'relue, toi' : 'relu, toi')); }})).concat(chap && !P.ch ? [{l: '🎩 Accuser ' + chap, s: 'Le chapeau est déjà prêt', f: () => { P.ch = 1; pjAll(10); return pjNext('Tout le monde a regardé la chaise vide de ' + esc(chap) + '. Toi, tu as regardé tes mains.'); }}] : []), '📁');
  }
  if (s < 6) return pjWin(s === 4 ? 'Le jury' : 'Un deuxième regard', `<p>À qui tu t’adresses ? Observe bien, puis choisis le ton.</p>`, P.j.map(q => ({l: jur(q).n, s: jur(q).d + ' · ' + jW(q.v), dis: P.ph.includes(q.i) ? 'Tu as déjà parlé à cette personne' : false, f: () => pjWin('Face à ' + jur(q).n, `<div class="narr">${face(jP(q), 74)}<p>${esc(jur(q).d)}.<br>Pour l’instant : <b>${jW(q.v)}</b>.</p></div>`, Object.keys(JAP).map(a => ({l: JAP[a][0] + ' ' + JAP[a][1], f: () => { const t = jur(q).t[a]; P.ph.push(q.i); pjAp(a, 7, q); return pjNext(esc(jur(q).n) + (t > 1 ? ' : dans le mille.' : t > 0 ? ' : ça passe plutôt bien.' : t === 0 ? ' : aucune réaction.' : ' : très mauvaise idée.')); }})), '👀')})), '👥');
  if (s < 9) { const L = PLA[s - 6]; return pjWin('Ta plaidoirie', `<p>${L.t}</p>`, L.o.map(([a, l]) => ({l: JAP[a][0] + ' ' + (/Ma mère/.test(l) && !S.mum.alive ? '« J’ai mis la chemise que ma mère gardait pour les grands jours. »' : l).replace('Je suis prêt', S.g === 'f' ? 'Je suis prête' : 'Je suis prêt'), f: () => { pjAp(a, 2.8); return pjNext(s < 8 ? pick(['Quelqu’un a hoché la tête. Quelqu’un d’autre, non.', 'La greffière a arrêté de taper, une seconde.']) : ''); }})), '🎙️'); }
  // le verdict
  const win = votes >= 3, base = trBase(), mo = Math.max(3, Math.round(base * [1.1, 1, 0.75][Math.min(2, votes)])), th = P.j.map(q => `<div class="${q.v >= 50 ? 'y' : 'n'}">${face(jP(q), 48, {mood: q.v >= 50 ? 82 : 20})}<small>${q.v >= 50 ? '✋ Libre' : '👎 Coupable'}</small></div>`).join('');
  return {id: 'a_proces', e: '⚖️', cat: 'loi', big: true, title: win ? 'Relaxé'.replace('é', S.g === 'f' ? 'ée' : 'é') : 'Coupable', text: `<div class="jury v">${th}</div><p><b>${votes} voix sur 5</b> pour toi. ${win ? 'Vasseur referme son carnet, très doucement.' + (S.mum.alive ? ' Ta mère pleure, puis te met une claque.' : '') : 'La juge lit la feuille sans lever les yeux. ' + mo + ' mois.' + (votes === 2 ? ' À une voix près.' : '')}</p>`, choices: [{l: win ? 'Sortir par la grande porte' : 'Tendre les poignets', f: () => { if (!S.law.trial) return null; if (win) { if (votes === 5) ach('unani'); return ok('Dehors, il fait un temps magnifique. Il pleut.', trFree()); } return trGuilty(mo, votes === 2 ? 0.8 : 1); }}]};
}
