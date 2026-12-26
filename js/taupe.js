'use strict';
// ===================== LA TAUPE : quelqu'un, dans ton équipe, parle à Vasseur =====================
// Cinq suspects, trois habitudes chacun. Trois indices décrivent la taupe : on recoupe, on piège, on interroge, puis on accuse.
const TPA = {
  pied: {q: 'Aux pieds', o: [['👟', 'baskets rouges'], ['🥾', 'grosses bottes'], ['🩴', 'claquettes']], i: ['Un planton a vu quelqu’un sortir du commissariat par la porte des livreurs. Il n’a retenu que les pieds : <b>{x}</b>.', 'Une trace dans la boue, sous la fenêtre de Vasseur. Pas de doute : <b>{x}</b>.']},
  boit: {q: 'À la pause', o: [['🍵', 'thé à la menthe'], ['☕', 'café serré'], ['🥤', 'sirop de fraise']], i: ['Dans la corbeille de Vasseur, deux gobelets. Le sien, et un autre : <b>{x}</b>.', 'La serveuse d’en face se souvient de la commande de l’informateur : <b>{x}</b>, et pas un mot.']},
  rate: {q: 'Absences', o: [['🌅', 'souvent à l’aube'], ['🍽️', 'souvent à midi'], ['🌙', 'souvent à minuit']], i: ['Les descentes sont décidées juste après un coup de fil. Et ce coup de fil part toujours au même moment : <b>{x}</b>.', 'Une cabine sonne chez Vasseur trois fois par semaine. Toujours pareil : <b>{x}</b>.']}
};
const TPK = Object.keys(TPA), tp = () => S && S.net && S.net.tp ? S.net.tp : null, tpC = id => S.net.crew.find(p => p.id === id) || null;
const tpZ = () => Math.max(inf(900), Math.round(((S.net.last && S.net.last.tot) || 0) * 0.02));
// toute l'équipe sauf le bras droit ; plus on est mal traité, plus on risque de parler
const tpPool = () => S.net.crew.filter(p => !isBras(p) && !p.spy && !(p.off > 0) && !(p.fl && p.fl.dbl));
function tpStart() {
  const l = tpPool(); if (l.length < 5) return false; let r = Math.random() * sum(l, p => 115 - p.loy), m = l[0]; for (const p of l) { r -= 115 - p.loy; if (r <= 0) { m = p; break; } }
  const rest = shuf(l.filter(p => p !== m)).slice(0, 4), a = [ri(0, 2), ri(0, 2), ri(0, 2)], at = {[m.id]: a};
  // chacun partage au plus deux habitudes avec la taupe : à trois indices, il n'en reste qu'un
  rest.forEach((p, n) => { const b = a.slice(), d = n % 3; b[d] = (a[d] + ri(1, 2)) % 3; for (let j = 0; j < 3; j++) if (j !== d && chance(0.4)) b[j] = ri(0, 2); at[p.id] = b; });
  S.net.tp = {id: m.id, t: S.t, su: shuf([m].concat(rest)).map(p => p.id), at, cl: [], or: shuf([0, 1, 2]), ok: [], no: [], au: 0, say: {}}; return true;
}
const tpFind = () => { const T = tp(), k = T.or[T.cl.length]; if (k == null) return null; T.cl.push([k, ri(0, 1)]); return k; };
const tpClue = c => TPA[TPK[c[0]]].i[c[1]].replace('{x}', TPA[TPK[c[0]]].o[tp().at[tp().id][c[0]]][1]);
const tpLive = () => tp().su.map(tpC).filter(p => p && !tp().ok.includes(p.id));
// ceux qui collent encore à tous les indices
const tpFit = () => { const T = tp(); return tpLive().filter(p => !T.no.includes(p.id) && T.cl.every(c => T.at[p.id][c[0]] === T.at[T.id][c[0]])); };
function tpEnd(q) { S.net.tp = null; S.tpT = S.t + ri(18, 32); if (q) logm('🕳️ ' + q); }
function tpFirst() {
  const b = brasHere();
  return {id: 'n_tp', e: '🕳️', cat: 'team', big: true, title: 'Quelqu’un parle', text: `<div class="tprow">${tp().su.map(id => face(tpC(id), 50)).join('')}</div><p>Trois descentes au bon endroit, à la bonne heure. Quelqu’un de chez toi raconte tout à Vasseur. Ils sont cinq à en savoir assez.</p><p class="mut sm">Tant que ça dure, le dossier grossit. Attends trop longtemps, et cette personne finira par témoigner.</p>`, choices: [{l: '🔎 Regarder les suspects', f: () => tpModal()}, ...(b ? [{l: '🤝 ' + first(b) + ' mène l’enquête', s: G(b, '[Il/Elle] cherche les indices. C’est toi qui accuses'), f: () => { tp().au = 1; return okp(b, '{p} a sorti un carnet neuf et un air très sérieux.'); }}] : []), {l: 'Pas maintenant'}]};
}
function tpModal() {
  const T = tp(); if (!T) return null; const jl = S.law.prison > 0 ? 'Impossible depuis ta cellule' : false, w = jl || (S.used.tp ? 'Un seul geste par mois' : false), fit = tpFit(), z = tpZ(), b = brasHere(), done = f => () => { S.used.tp = 1; return f(); }, pI = clamp(0.5 + S.malin / 230, 0.4, 0.92), pP = clamp(0.45 + S.malin / 220, 0.4, 0.9);
  const line = p => { const no = T.ok.includes(p.id), f = fit.includes(p); return `<div class="tps ${no || !f ? 'out' : ''}">${face(p, 44)}<div><b>${esc(first(p))}</b><small>${esc(roleN(p))}${T.say[p.id] ? ' · ' + T.say[p.id] : ''}${no ? ' · innocent' + (p.g === 'f' ? 'e' : '') : ''}</small><div class="tpa">${TPK.map((k, i) => { const o = TPA[k].o[T.at[p.id][i]], c = T.cl.find(x => x[0] === i), m = c && T.at[p.id][i] === T.at[T.id][i]; return `<span class="${c ? m ? 'hit' : 'mis' : ''}">${o[0]} ${o[1]}</span>`; }).join('')}</div></div></div>`; };
  return {e: '🕳️', cat: 'team', title: 'Qui parle à Vasseur ?', re: tpModal, text: (T.cl.length ? T.cl.map((c, i) => `<p class="tpc">🔎 ${tpClue(c)}</p>`).join('') : '<p>Aucun indice pour l’instant. Chacun a ses habitudes. Celles de la taupe vont finir par se voir.</p>') + T.su.map(tpC).filter(Boolean).map(line).join('') + `<p class="mut sm">${T.cl.length ? fit.length > 1 ? 'Ils sont encore ' + fit.length + ' à coller aux indices.' : fit.length ? 'Une seule personne colle à tout.' : '' : ''} Ça dure depuis ${Math.max(1, S.t - T.t)} mois.</p>`, choices: [
    {l: '🔎 Chercher un indice', s: Math.round(pI * 100) + ' % de chances · ' + fmt(z), dis: w || (T.cl.length >= 3 ? 'Tu as déjà les trois' : poor(z)), f: done(() => { pay(z); if (!chance(pI)) return ok('Tu as suivi quelqu’un toute la nuit. Il promenait son chien. Il n’a pas de chien.', {stress: 2}); tpFind(); return tpModal(); })},
    {l: '🪤 Tendre un piège', s: Math.round(pP * 100) + ' % de chances · une fausse adresse différente à chacun', dis: w, f: done(() => { const l = tpLive().filter(p => p.id !== T.id); if (!chance(pP) || !l.length) return ok('Ils se sont raconté les cinq adresses entre eux. Tu as l’air un peu bête.', {happy: -3}); const x = shuf(l).slice(0, Math.min(2, l.length)); for (const p of x) T.ok.push(p.id); return ok('Vasseur a fouillé une péniche vide. ' + etL(x.map(first)) + (x.length > 1 ? ' n’en avaient' : ' n’en avait') + ' jamais entendu parler : ' + (x.length > 1 ? 'innocents.' : 'hors de cause.'), {malin: 1}); })},
    {l: '🪑 Face-à-face', s: 'Quelqu’un s’assoit devant toi, et tu regardes ses mains', dis: w, f: () => ({e: '🪑', cat: 'team', title: 'Qui s’assoit ?', text: '<p class="mut">Un innocent interrogé t’en veut un peu.</p>', choices: tpLive().map(p => ({l: first(p), s: roleN(p), f: done(() => tpTalk(p))})).concat([{l: 'Retour', f: () => tpModal()}])})},
    {l: '👉 Accuser quelqu’un', s: 'Si tu te trompes, toute l’équipe s’en souvient', dis: jl, f: () => ({e: '👉', cat: 'team', title: 'Tu accuses qui ?', text: '<p>Devant tout le monde. Il n’y aura pas de retour en arrière.</p>', choices: tpLive().map(p => ({l: first(p), s: fit.includes(p) ? T.cl.length ? 'Colle aux indices' : roleN(p) : 'Ne colle pas aux indices', f: () => tpAcc(p)})).concat([{l: 'Pas encore', f: () => tpModal()}])})},
    ...(b ? [{l: T.au ? '✋ Reprendre l’enquête' : '🤝 ' + first(b) + ' cherche à ma place', s: T.au ? first(b) + ' trouve un indice de temps en temps' : 'Sans rien payer, à son rythme', f: () => { T.au = T.au ? 0 : 1; return tpModal(); }}] : []), F0]};
}
function tpTalk(p) {
  const T = tp(), m = p.id === T.id, r = clamp(0.58 + S.malin / 300 + (p.trait === 'bavard' || p.trait === 'nerveux' ? 0.08 : 0) - (p.trait === 'muet' ? 0.1 : 0), 0.5, 0.94), say = chance(r) ? m : !m; T.say[p.id] = say ? 'cache quelque chose' : 'a l’air sincère'; if (!m) p.loy = clamp(p.loy - 4);
  return {e: '🪑', cat: 'team', title: 'Face à ' + first(p), text: `<div class="narr">${face(p, 74, {mood: say ? 22 : 58})}<p>${esc(G(p, say ? pick(['{p} répond avant la fin de ta question. Trois fois.', '« Pourquoi moi ? » Tu n’avais encore rien demandé.', '{p} regarde la porte, puis toi, puis la porte.']) : pick(['{p} hausse les épaules. « Fouille mon téléphone. Attends, j’enlève juste les photos de mon chat. »', '« T’es sérieux ? » {p} a l’air vraiment [vexé/vexée].', '{p} finit son sandwich, tranquillement, et te propose la moitié.'])))}</p></div><p>Ton impression : <b>${say ? 'ça sent le mensonge' : 'plutôt sincère'}</b>.</p><p class="mut sm">Tu lis juste environ ${Math.round(r * 10)} fois sur 10.</p>`, choices: [{l: 'Noter ça', f: () => tpModal()}]};
}
function tpAcc(p) {
  const T = tp(); if (p.id === T.id) return tpGot(p);
  T.ok.push(p.id); S.used.tp = 1; p.loy = clamp(p.loy - 34); remember(p, 'Tu m’as [accusé/accusée] devant tout le monde'); for (const x of S.net.crew) if (x !== p) x.loy = clamp(x.loy - 5); const go = p.loy < 26 && chance(0.55); if (go) dropCrew(p);
  return okp(p, 'Ce n’était pas [lui/elle]. Tout le monde l’a compris avant toi.' + (go ? ' {p} a rendu ses clés sans un mot.' : ''), {happy: -7, stress: 6, dos: 3});
}
// ---------- Démasquée : cinq façons d'en finir ----------
const TPY = ['« Ils m’ont [attrapé/attrapée] il y a un an. J’ai pas eu le choix. »', '« Tu m’as jamais demandé si ça allait. Elle, si. »', '« Je voulais juste dormir la nuit. »', '« Au début, c’était rien. Une adresse. Et puis une autre. »'];
function tpGot(p) {
  ach('taupe'); logm('🕳️ La taupe, c’était ' + p.n + '.'); const T = tp(), pr = clamp(0.42 + S.malin / 260 + p.loy / 500, 0.35, 0.9), z = 'Les fuites s’arrêtent';
  return {id: 'n_tp', e: '🕳️', cat: 'team', big: true, title: 'C’était ' + first(p), text: `<div class="narr">${face(p, 78, {mood: 18})}<p>${esc(G(p, pick(TPY)))}</p></div><p>${esc(G(p, 'Le silence dure. Tout le monde te regarde, et {p} regarde ses chaussures.'))}</p>`, choices: [
    {l: '🚪 [Le/La] virer'.replace('[Le/La]', p.g === 'f' ? 'La' : 'Le'), s: z, f: () => { dropCrew(p); tpEnd(first(p) + ' est ' + (p.g === 'f' ? 'virée' : 'viré') + '.'); return okp(p, 'Un sac, une porte, et personne pour dire au revoir. {p} a laissé sa tasse.', {dos: -5, happy: -2, resp: 6}); }},
    {l: '🤲 Lui pardonner', s: 'Tu gardes quelqu’un qui te doit tout. Ou qui recommencera', f: () => { p.loy = clamp(Math.max(p.loy, 60) + 22); p.fl.pard = S.t; remember(p, 'Tu m’as [pardonné/pardonnée] quand personne ne l’aurait fait'.replace('[pardonné/pardonnée]', 'pardonné')); tpEnd(first(p) + ' est ' + (p.g === 'f' ? 'pardonnée' : 'pardonné') + '.'); return okp(p, '{p} a voulu parler. Tu as dit « demain ». Le lendemain, {p} était là avant toi.', {dos: -6, happy: 7, loy: 3}); }},
    {l: '🎭 [Le/La] retourner contre Vasseur'.replace('[Le/La]', p.g === 'f' ? 'La' : 'Le'), s: Math.round(pr * 100) + ' % de chances · huit mois de fausses pistes', f: () => { if (chance(pr)) { p.fl.dbl = S.t + 8; p.loy = clamp(p.loy + 12); tpEnd(first(p) + ' joue pour nous.'); return okp(p, 'La brigade reçoit désormais des rapports très détaillés. Sur un club de pétanque.', {dos: -8, malin: 2, resp: 6}); } dropCrew(p); tpEnd(first(p) + ' a tout répété.'); return okp(p, '{p} a dit oui, puis a tout répété. Mot pour mot. Avec ton accent.', {dos: 14, stress: 7}); }},
    {l: '🎩 Lui faire porter le chapeau', s: S.law.trial ? 'Ta défense prend 26 points tout de suite' : 'Au prochain procès, tout sera de sa faute', f: () => { const n = p.n; dropCrew(p); if (S.law.trial) { S.law.trial.def += 26; S.law.trial.chap = n; } else S.flags.chap = {n, t: S.t}; tpEnd(n + ' portera le chapeau.'); return okp(p, 'Ses empreintes sont sur tout, désormais. Même sur la cafetière. Tu n’es pas très fier de toi.'.replace('fier', S.g === 'f' ? 'fière' : 'fier'), {happy: -8, dos: -4, malin: 1}); }},
    {l: '🌑 L’éliminer', s: 'Personne ne revient de ça. Toi non plus', f: () => ({e: '🌑', cat: 'team', title: 'Tu es sûr ?'.replace('sûr', S.g === 'f' ? 'sûre' : 'sûr'), text: `<div class="narr">${face(p, 74, {mood: 30})}<p>${esc(G(p, p.know && p.know.dream ? '{p} rêve toujours ' + de(DREAMS[p.dream][0]) + '. Tu t’en souviens maintenant.' : '{p} a quelqu’un qui l’attend pour dîner. Tu le sais. Tu l’as toujours su.'))}</p></div>`, choices: [
      {l: 'Donner l’ordre', f: () => { dropCrew(p); S.flags.elim = {n: first(p), g: p.g, t: S.t, f: 0}; stat('perdu'); tpEnd(first(p) + ' n’est jamais ' + (p.g === 'f' ? 'rentrée' : 'rentré') + '.'); for (const x of S.net.crew) x.mood = clamp(x.mood - 22); return okp(p, '{p} n’est jamais [rentré/rentrée] chez [lui/elle]. Dans la planque, plus personne ne finit ses phrases.', {happy: -24, stress: 20, dos: 17, heat: 14, loy: -11}); }},
      {l: 'Non. Autre chose', f: () => tpGot(p)}]})}]};
}
// ce que ça laisse derrière
function elimMonth() {
  const E = S.flags.elim; if (!E) return; const m = S.t - E.t; if (m <= 14) { S.happy = clamp(S.happy - 1.6); S.stress = clamp(S.stress + 1.2); }
  if (E.f || m < 3 || S.law.prison > 0 || Q.some(x => x.big)) return; E.f = 1; const z = mny(6000);
  pushModal({id: 'n_elim', e: '🕯️', cat: 'life', big: true, title: 'Une femme à ta porte', text: `<p>C’est la mère ${de(E.n)}. Elle n’accuse personne. Elle montre une photo aux gens, un par un, depuis trois mois. « Vous ${E.g === 'f' ? 'la' : 'le'} connaissiez ? »</p>`, choices: [
    {l: 'Dire non', f: () => ok('Elle t’a remercié. Elle a dit que tu avais de bons yeux.'.replace('remercié', S.g === 'f' ? 'remerciée' : 'remercié'), {happy: -16, stress: 8})},
    {l: 'Payer ses recherches, sans dire pourquoi', s: fmt(z), dis: poor(z), f: () => { pay(z); return ok('Elle a imprimé mille affiches. Il y en a une en face de chez toi.', {happy: -10, stress: 6}); }},
    {l: 'Lui dire où chercher', s: 'Le dossier prend un coup énorme', f: () => ok('Elle a pu l’enterrer. Tu étais loin, derrière un arbre. Vasseur t’a vu.'.replace('t’a vu', S.g === 'f' ? 't’a vue' : 't’a vu'), {dos: 26, happy: 4, stress: 5})}]});
}
function tpMonth() {
  const n = S.net; elimMonth(); if (!n) return; const jail = S.law.prison > 0;
  for (const p of n.crew) if (p.fl && p.fl.dbl) { if (S.t >= p.fl.dbl) { delete p.fl.dbl; note('🎭 Vasseur n’appelle plus ' + first(p) + ' : la fausse piste est finie.'); } else { S.dos = clamp(S.dos - 2.4); S.heat = clamp(S.heat - 1.5); } } else if (p.fl && p.fl.pard && S.t - p.fl.pard > 6 && p.loy < 34 && !jail && chance(0.08)) { dropCrew(p); S.dos = clamp(S.dos + 12); note('🕳️ ' + first(p) + ' a recommencé, puis a disparu avec ton carnet.'); }
  const T = tp();
  if (!T) { if (!jail && S.grade >= 1 && S.dos > 14 && S.t >= (S.tpT || 6) && !Q.some(m => m.big) && chance(0.05 * df().nem) && tpStart()) pushModal(tpFirst()); return; }
  const m = tpC(T.id); if (!m) { tpEnd(); note('🕳️ Plus une fuite depuis un mois. La taupe n’est plus chez toi.'); return; }
  if (jail || m.off > 0) return;
  S.dos = clamp(S.dos + 1.3 * df().nem); S.heat = clamp(S.heat + 1.6 * df().nem); const b = brasHere();
  if (T.au && b && T.cl.length < 3 && chance(0.34 + b.sk * 0.07)) { tpFind(); note('🔎 ' + first(b) + ' a trouvé un indice sur la taupe.'); }
  if (S.t - T.t > 13 / df().nem && !Q.some(x => x.big) && chance(0.3)) { dropCrew(m); if (S.law.trial) S.law.trial.str = clamp(S.law.trial.str + 16); tpEnd(m.n + ' est ' + (m.g === 'f' ? 'partie' : 'parti') + ' témoigner.'); pushModal({id: 'n_tp', e: '🕳️', cat: 'loi', big: true, title: 'C’était ' + first(m), text: `<div class="narr">${face(m, 74)}<p>${esc(G(m, 'Tu as trop attendu. {p} est au troisième étage du commissariat, avec une couverture sur les épaules et deux cents pages à signer.'))}</p></div>`, choices: [{l: 'Encaisser', f: () => ok('Sa chaise est encore réglée à sa hauteur.', {dos: 21, stress: 9, happy: -8, loy: -4})}]}); }
}
const tpHtml = () => { const T = tp(); if (!T) return ''; const k = tpFit().length; return card('🕳️ Quelqu’un parle', `<p>${T.cl.length ? T.cl.length + ' indice' + (T.cl.length > 1 ? 's' : '') + ' sur 3. ' + (k > 1 ? k + ' suspects collent encore.' : 'Une seule personne colle à tout.') : 'Cinq suspects, zéro indice. Et le dossier grossit.'}</p><div class="tprow">${T.su.map(tpC).filter(Boolean).map(p => `<span class="${tpFit().includes(p) ? '' : 'out'}">${face(p, 46)}</span>`).join('')}</div><div class="acts top">${cAct('tp', '🔎 Mener l’enquête', T.au && brasHere() ? esc(first(brasHere())) + ' cherche aussi de son côté' : 'Indices, pièges, face-à-face', '')}</div>`); };
