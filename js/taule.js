'use strict';
// ===================== LA PRISON EN GRAND : clans, marché des nouilles, intérim, la belle =====================
const CLANS = {
  anc:  {n: 'Les Anciens',      e: '🃏', h: ['Le Doyen', '👨🏻', 71],         f: ['La Doyenne', '👩🏻', 70],         v: 'musc', d: 'Ils jouent aux cartes depuis 1987. La même partie.', b: 'La tension retombe, et la juge les écoute'},
  musc: {n: 'La Muscu',         e: '🏋️', h: ['Titan', '👨🏿', 34],            f: ['Titane', '👩🏿', 33],             v: 'anc',  d: 'Ils soulèvent des bancs. Avec des gens dessus.',      b: 'Plus personne ne te cherche'},
  cuis: {n: 'Les Cuistots',     e: '🍳', h: ['Chef Paulo', '👨🏽', 49],       f: ['Cheffe Paula', '👩🏽', 48],       v: 'livr', d: 'Trois réchauds, douze épices, zéro autorisation.',    b: '+5 paquets de nouilles par mois'},
  livr: {n: 'Le Club Lecture',  e: '📚', h: ['Monsieur Virgule', '👨🏼', 45], f: ['Madame Virgule', '👩🏼', 44],      v: 'cuis', d: 'Ils ont tout lu. Même le règlement. Surtout le règlement.', b: 'Malice +, et des mois en moins plus souvent'}
};
const CLK = Object.keys(CLANS);
const TROC = {timbre: {n: 'Timbres', e: '✉️', p: 3}, cafe: {n: 'Café', e: '☕', p: 4}, gateau: {n: 'Gâteaux', e: '🍪', p: 6}, savon: {n: 'Bon savon', e: '🧼', p: 8}, pile: {n: 'Piles', e: '🔋', p: 11}, bd: {n: 'BD', e: '📘', p: 14}};
const TRK = Object.keys(TROC), CASIER = 16;
const ORDJ = {d: {n: 'Discret', e: '🤫', cl: -0.1, ht: -0.35, d: 'On baisse la tête, le dossier se calme.'}, n: {n: 'Normal', e: '🙂', cl: 0, ht: 0, d: 'Comme si tu étais là.'}, o: {n: 'Offensif', e: '🔥', cl: 0.09, ht: 0.25, d: 'On pousse. Plus d’argent, plus de bruit.'}};
const PLANS = {
  linge:  {n: 'Le camion de linge',  e: '🧺', c: 'cuis', dif: 1,    d: 'Il passe deux fois par semaine. Personne ne compte les sacs.', st: ['Te faire une place à la buanderie', 'Devenir ami avec le chauffeur', 'Choisir un sac à ta taille'], ok: 'Dans une odeur d’adoucissant, tu passes la grille. Le chauffeur siffle.'},
  toits:  {n: 'Par les toits',       e: '🌙', c: 'musc', dif: 1.18, d: 'Haut, venteux, et très mal éclairé un soir sur quatre.', st: ['Repérer le chemin pendant les pompes', 'Convaincre Titan de faire la courte échelle', 'Attendre une nuit sans lune'], ok: 'Une cheminée, une gouttière, un figuier. Merci, le figuier.'},
  erreur: {n: '<Libéré/Libérée> par erreur', e: '📄', c: 'livr', dif: 0.84, d: 'Il y a <un autre toi/une autre toi> au bâtiment C. Et <lui, il/elle, elle> sort mardi.', st: ['Trouver ton homonyme', 'Apprendre à marcher comme <lui/elle>', 'Te couper les cheveux comme <lui/elle>'], ok: '« Bonne chance dehors ! » Le gardien t’a même tenu la porte.'}
};
let JSUB = 'cell';
// complète une détention, neuve ou venue d'une ancienne sauvegarde
function jailDef(j) {
  const d = {nou: 6, clan: null, rc: {}, mk: {}, mp: {}, inv: {}, rum: null, boss: null, ord: 'n', plan: null, news: '', mat: 0}; for (const k in d) if (j[k] === undefined) j[k] = d[k];
  for (const c of CLK) if (j.rc[c] == null) j.rc[c] = 30 + Math.floor(Math.random() * 14); for (const t of TRK) { if (j.mk[t] == null) j.mk[t] = 1; if (j.inv[t] == null) j.inv[t] = 0; } return j;
}
function startJail() {
  if (S.law.jail) return; JSUB = 'cell';
  S.law.jail = jailDef({resp: 12 + S.grade * 10 + (S.job ? S.job.rank * 4 : 0), tens: 30, prot: null, biz: 0, stash: 0, esc: 0, tel: 0, tot: S.law.prison, codet: {id: 'co' + uid(), g: S.g, n: S.g === 'f' ? pick(PRENOMS_F) : pick(PRENOMS_H), e: S.g === 'f' ? pick(FACES_F) : pick(FACES_H), age: ri(28, 60), k: pick(['un faux-monnayeur qui se trompait de couleur', 'un ancien prof de maths qui compte tout', 'un braqueur de boulangeries, allergique au gluten', 'un pirate informatique sans ordinateur', 'un pickpocket qui te rend tes affaires', 'un voleur de vélos qui rêve du Tour de France']).replace(/^un ([^ ]+)/, (m, w) => S.g === 'f' ? 'une complice d’' + m : m), rel: 45, mood: 60, nrj: 60}});
  // qui tient la maison dès le premier soir : ton bras droit, sinon le plus sûr de l'équipe
  if (S.net) { const l = brasHere() || S.net.crew.filter(p => !(p.off > 0)).sort((a, b) => b.loy + b.sk * 6 - a.loy - a.sk * 6)[0]; if (l) { S.law.jail.boss = l.id; S.law.jail.news = first(l) + ' s’est assis' + (l.g === 'f' ? 'e' : '') + ' sur ta chaise. Sur le bord, par respect.'; } }
}
const interim = () => { const j = S.law.jail; return S.law.prison > 0 && j && j.boss && S.net ? S.net.crew.find(p => p.id === j.boss && !(p.off > 0)) || null : null; };
// ce qui s'évapore pendant ton absence
function jailSkim() { const j = S.law.jail; if (!j) return 0.17; const p = interim(); return p ? Math.max(0.025, 0.125 - 0.013 * p.sk + (p.loy < 35 ? 0.05 : 0) - (j.tel ? 0.04 : 0)) : j.tel ? 0.05 : 0.17; }
const clanP = c => { const x = CLANS[c][S.g === 'f' ? 'f' : 'h']; return {id: 'clan' + c + S.g, n: x[0], g: S.g, e: x[1], age: x[2], mood: S.law.jail ? S.law.jail.rc[c] : 50, nrj: 70}; };
const inClan = c => !!(S.law.jail && S.law.jail.clan === c);
const nouT = n => n + ' 🍜';
function noui(n) { const j = S.law.jail; j.nou = Math.max(0, j.nou + n); if (j.nou >= 100) ach('nouilles'); }
const poorN = n => S.law.jail.nou >= n ? false : 'Il te manque ' + (n - S.law.jail.nou) + ' paquet' + (n - S.law.jail.nou > 1 ? 's' : '');
function clanUp(c, v) { const j = S.law.jail; j.rc[c] = clamp(j.rc[c] + v); if (v > 4) j.rc[CLANS[c].v] = clamp(j.rc[CLANS[c].v] - v * 0.35); }

// ---------- Ta cellule ----------
act('codet', {l: 'Discuter avec <ton codétenu/ta codétenue>', d: 'Un allié en cellule, ça change les nuits', max: 2, jail: true, ok: inJail, f: () => J({co: 9, stress: -3}, pick(['<Il/Elle> te raconte son procès. Pour la neuvième fois. <Il/Elle> gagne à chaque version.', 'Vous refaites le monde. Il manque toujours une chaise.', '<Il/Elle> ronfle en rythme. Tu commences à aimer.', 'Vous jouez aux cartes avec un jeu de 47.']))});
act('sportJ', {l: 'Pompes, tractions, pompes', d: 'Santé +, stress −', max: 1, jail: true, ok: inJail, f: () => { clanUp('musc', 2); return J({health: 5, stress: -7, resp: 2}, pick(['Cent pompes. Tu en as compté cent douze, <ton codétenu/ta codétenue> quatre-vingts.', 'La barre de traction, c’est la porte. La porte tient. Dommage.'])); }});
act('biblio', {l: 'Aller à la bibliothèque', d: 'Malice +, et le silence', max: 1, jail: true, ok: inJail, f: () => { clanUp('livr', 2); return J({malin: 2.5, stress: -3, tens: -2}, pick(['Tu lis un roman sur un homme qui s’évade. La dernière page est arrachée.', 'Le code pénal est très emprunté. Et très annoté.', 'Tu écris une lettre. Tu ne l’envoies pas. Pas encore.'])); }});
act('respJ', {l: 'Te faire respecter', d: 'Respect +, tension +', max: 1, jail: true, ok: inJail, f: () => chance(inClan('musc') ? 0.85 : 0.64) ? J({resp: 12, tens: 8}, 'Plus personne ne touche à ton dessert.') : J({resp: -5, tens: 10, health: -10, stress: 6}, 'Mauvais adversaire. Très mauvais choix d’heure, aussi.')});
act('parloir', {l: 'Parloir', d: 'Quelqu’un t’attend derrière la vitre', max: 1, jail: true, ok: () => inJail() !== true ? inJail() : S.mum.alive || S.partner ? true : 'Personne ne vient te voir', f: () => { const p = PP(S.partner); if (p) p.rel = clamp(p.rel + 8); S.mum.last = 0; return J({happy: 7, stress: -6, mum: 5}, p && chance(0.5) ? first(p) + ' a mis son plus beau pull. Vous avez parlé du chauffe-eau. C’était bien.' : S.mum.alive ? 'Ta mère a apporté des chaussettes, des reproches et des dattes. Dans cet ordre.' : 'Dix minutes. Ça tient la semaine.'); }});
act('bonneJ', {l: 'Filer droit', d: 'Une chance de sortir plus tôt', max: 1, jail: true, ok: inJail, f: () => { if (S.law.prison > 1 && chance(0.32 + (inClan('livr') || inClan('anc') ? 0.14 : 0))) { S.law.prison--; return J({tens: -5}, 'La juge enlève un mois. Tu gardes la lettre sous ton oreiller.'); } return J({tens: -4, resp: -2}, 'Tu fais ton lit au carré. Personne n’a rien dit. Quelqu’un l’a noté.'); }});

// ---------- Le marché de la débrouille : on paie en paquets de nouilles ----------
act('atelJ', {l: 'Bosser à l’atelier', d: 'Cinq à huit paquets de nouilles', max: 1, jail: true, ok: inJail, f: () => { const n = ri(5, 8); noui(n); return J({stress: 2, tens: -1}, pick(['Trois cents enveloppes pliées. +', 'Tu as monté quarante chaises pliantes. Tu connais. +', 'Tu as collé des étiquettes sur des étiquettes. +']) + nouT(n)); }});
act('gamelle', {l: 'Monter une cantine de cellule', d: 'Un réchaud, des clients, des euros et des nouilles', max: 1, jail: true, ok: () => inJail() !== true ? inJail() : S.law.jail.biz >= 3 ? 'Déjà au maximum' : true, f: () => { S.law.jail.biz++; clanUp('cuis', 3); return J({resp: 8, tens: 4}, S.law.jail.biz === 1 ? '« Chez {me} », deux étoiles, une table. Complet dès le premier soir.' : 'Tu ouvres une deuxième cellule. Enfin, un deuxième point de vente.'); }});
const trocP = k => Math.max(1, Math.round(TROC[k].p * S.law.jail.mk[k]));
const casN = () => sum(TRK, k => S.law.jail.inv[k]);
function troc(k, d) {
  const j = S.law.jail; if (!j) return null; const p = trocP(k);
  if (d > 0) { if (casN() >= CASIER) return 'Ton casier est plein.'; if (j.nou < p) return 'Pas assez de nouilles.'; j.nou -= p; j.inv[k]++; } else { if (!j.inv[k]) return null; j.inv[k]--; noui(p); stat('troc'); }
  return null;
}
const DEPJ = [
  {k: 'tournee', e: '🍜', l: 'La tournée générale', n: 10, s: 'Tension −−, respect +', f: () => J({tens: -16, resp: 5}, 'Difficile d’en vouloir à quelqu’un la bouche pleine.')},
  {k: 'appel', e: '📞', l: 'Un appel sans que personne compte les minutes', n: 9, s: 'Moins de pertes dehors, équipe +', f: () => { S.law.jail.tel = 1; return J({happy: 3}, 'Vingt-deux minutes. Tu as même eu le chat.') + fx({loy: 2}); }},
  {k: 'mat', e: '🛏️', l: 'Un matelas qui a connu moins de gens', n: 16, s: 'Moral ++, stress −−', once: 1, f: () => { S.law.jail.mat = 1; return J({happy: 9, stress: -9, health: 3}, 'Tu as dormi. Vraiment dormi. Tu avais oublié.'); }},
  {k: 'mot', e: '✉️', l: 'Un mot gentil dans ton dossier', n: 42, s: 'Un mois de moins', f: () => { if (S.law.prison > 1) S.law.prison--; return J({}, '« Détenu exemplaire, plie très bien les draps. » Un mois de moins.'.replace('Détenu', S.g === 'f' ? 'Détenue' : 'Détenu')); }}
];

// ---------- La cour et ses clans ----------
function clanModal(c) {
  const j = S.law.jail; if (!j) return null; const C = CLANS[c], p = clanP(c), used = S.used['cl' + c] ? 'Déjà fait ce mois-ci' : false, me1 = j.clan === c, go = f => () => { S.used['cl' + c] = 1; return f(); };
  return {e: C.e, p, cat: 'loi', title: C.n, re: () => clanModal(c), text: `<div class="narr">${face(p, 66)}<p><b>${esc(p.n)}</b>. ${esc(C.d)}</p></div>${gaugeRow('🤝 Relation', j.rc[c])}<p class="mut sm">${me1 ? '✅ C’est ton clan. ' : ''}Avec eux : ${esc(C.b.charAt(0).toLowerCase() + C.b.slice(1))}. Ils ne supportent pas ${esc(loN(CLANS[C.v].n))}.</p>`, choices: [
    {l: '🪑 Traîner avec eux', s: 'Relation +', dis: used, f: go(() => { clanUp(c, 9); return J({stress: -2}, {anc: 'Tu as perdu onze parties. Ils t’ont trouvé très poli.'.replace('trouvé très poli', S.g === 'f' ? 'trouvée très polie' : 'trouvé très poli'), musc: 'Tu as soulevé un banc. Il restait des gens dessus.', cuis: 'Tu as épluché des oignons pendant deux heures. Tout le monde pleurait. C’était beau.', livr: 'Débat sur la virgule. Il a duré trois heures. Il y a eu une abstention.'}[c]); })},
    {l: '🎁 Leur offrir 8 paquets', s: 'Relation ++', dis: poorN(8), f: () => { noui(-8); clanUp(c, 13); return J({}, 'Huit paquets, saveur poulet. Un silence respectueux.'); }},
    me1 ? {l: '🚪 Quitter le clan', s: 'Ils vont mal le prendre', f: () => { j.clan = null; j.rc[c] = clamp(j.rc[c] - 34); return J({tens: 9}, 'Ton banc est redevenu un banc.'); }}
      : {l: '✊ Rejoindre le clan', s: C.b, dis: j.rc[c] < 58 ? 'Il faut 58 de relation (tu as ' + Math.round(j.rc[c]) + ')' : j.clan ? 'Tu es déjà avec ' + loN(CLANS[j.clan].n) : false, f: () => { j.clan = c; ach('clan'); stat('clan'); j.rc[CLANS[c].v] = clamp(j.rc[CLANS[c].v] - 16); return J({resp: 8, tens: c === 'musc' ? -12 : -3}, 'Tu as ta place sur le banc. Une vraie, avec un coussin.'); }},
    ...(me1 ? [{l: '🙏 Leur demander un service', s: {anc: 'Un mot à la juge', musc: 'Calmer quelqu’un pour toi', cuis: 'Une avance de nouilles', livr: 'Relire ton dossier'}[c], dis: S.used.serv ? 'Un service par mois' : j.rc[c] < 45 ? 'Ils t’ont déjà beaucoup aidé' : false, f: () => { S.used.serv = 1; j.rc[c] = clamp(j.rc[c] - 11); if (c === 'anc') { if (S.law.prison > 2 && chance(0.6)) { S.law.prison--; return J({}, 'Le Doyen a connu le grand-père de la juge. Un mois de moins.'.replace('Le Doyen', p.n)); } return J({happy: 2}, 'Elle a souri. Elle a dit non. Mais elle a souri.'); } if (c === 'musc') return J({tens: -26, resp: 6}, 'Il s’est excusé avant même qu’on lui parle.'); if (c === 'cuis') { noui(9); return 'Neuf paquets, saveur crevette. « Tu nous rendras ça en épluchures. »'; } return ok('Ils ont corrigé 41 fautes et trouvé une vraie erreur de date.', {dos: -7, malin: 1.5}); }}] : []),
    F0]};
}

// ---------- Dehors : quelqu'un tient la maison ----------
function interimModal() {
  const j = S.law.jail; if (!j || !S.net) return null;
  return {e: '🪑', cat: 'team', title: 'Qui tient la maison ?', text: '<p class="mut">Quelqu’un de doué limite les pertes. Quelqu’un de loyal te rendra la chaise. Quelqu’un que tu as négligé… peut-être pas.</p>', choices: S.net.crew.filter(p => !(p.off > 0)).sort((a, b) => b.loy - a.loy).slice(0, 9).map(p => ({l: ROLES[p.role].e + ' ' + p.n + (j.boss === p.id ? ' ✓' : ''), s: '★'.repeat(p.sk) + ' · ' + loyG(p), dis: j.boss === p.id ? ' ' : false, f: () => { j.boss = p.id; p.loy = clamp(p.loy + 4); return G(p, '{p} prend ta chaise. [Il/Elle] a promis de ne pas régler la hauteur.'); }})).concat([F0])};
}
act('telJ', {l: 'Faire passer un message', d: 'Beaucoup moins de pertes ce mois-ci', max: 1, jail: true, ok: () => inJail() !== true ? inJail() : S.net ? true : 'Tu n’as pas de réseau', f: () => { S.law.jail.tel = 1; return chance(0.14) ? J({tens: 10, stress: 5, dos: 3}, 'Le gardien a trouvé le téléphone dans la purée. Tes ordres étaient déjà passés.') : 'Message reçu dehors. Avec un cœur. Étrange.'; }});
function throneModal(p) {
  const k = clamp(0.35 + S.resp / (RG[S.grade].r * 3 + 400) * 0.3 + avg(S.net.crew.map(x => x.loy)) / 300, 0.3, 0.85), c = mny(4200);
  return {e: '🪑', p, cat: 'team', big: true, title: 'Quelqu’un est assis à ta place', text: `<div class="narr">${face(p, 66, {mood: 74})}<p>${G(p, '{p} ne se lève pas. « Pendant que tu comptais les barreaux, moi, je comptais la caisse. On a voté. T’étais pas là. »')}</p></div><p class="mut sm">On se parlait mal, avant ta peine. Ça s’est réglé sans toi.</p>`, choices: [
    {l: 'Demander à l’équipe de choisir', s: Math.round(k * 100) + ' % de chances qu’elle te suive', f: () => { dropCrew(p); if (chance(k)) return okp(p, 'Un silence. Puis une chaise qu’on tire, pour toi. {p} rend les clés et s’en va.', {resp: 20, happy: 10, loy: 5}); const l = S.net.fours.slice().sort((a, b) => fourValue(b) - fourValue(a)).slice(0, Math.ceil(S.net.fours.length / 3)); if (l.length < S.net.fours.length) for (const f of l) { S.net.fours = S.net.fours.filter(x => x !== f); S.q[qk(f.city, f.qi)] = null; } return okp(p, '{p} part avec un tiers des terrains, et le bon café.', {resp: -18, stress: 12, happy: -10}); }},
    {l: 'Partager : ' + first(p) + ' garde un terrain', s: fmt(c) + ' et une poignée de main', dis: poor(c), f: () => { pay(c); p.loy = 60; p.mood = 70; remember(p, 'Tu as partagé au lieu de te battre'); return okp(p, '{p} se lève enfin. « Je t’ai gardé ton mug. »', {malin: 2, stress: -4}); }}]};
}

// ---------- La belle ----------
const planN = k => ME(PLANS[k].n), planSt = (k, i) => ME(PLANS[k].st[i].replace('Titan', clanP('musc').n)), escS = () => clamp(Math.floor((S.law.jail.esc + 1) / 33), 0, 3);
function planPick() {
  const j = S.law.jail;
  return {e: '🌙', cat: 'loi', title: 'Quel plan ?', text: '<p class="mut">Trois étapes à préparer, puis une nuit pour passer sous les projecteurs. Toi, en personne.</p>', choices: Object.keys(PLANS).map(k => { const P = PLANS[k], r = j.rc[P.c], dis = r < 45 ? 'Il faut 45 de relation avec ' + loN(CLANS[P.c].n) + ' (tu as ' + Math.round(r) + ')' : k === 'erreur' && S.malin < 35 ? 'Il te faut 35 de malice' : false; return {l: P.e + ' ' + planN(k) + (j.plan === k ? ' ✓' : ''), s: ME(P.d) + ' ' + (P.dif > 1.1 ? 'Difficile.' : P.dif < 0.9 ? 'Plus facile.' : 'Moyen.'), dis: j.plan === k ? ' ' : dis, f: () => { if (j.plan) j.esc = Math.max(0, j.esc - 33); j.plan = k; return 'Le plan est dessiné au dos du menu. Tu manges le menu.'; }}; }).concat([F0])};
}
act('evasion', {l: 'Préparer la belle', d: 'Une étape par mois, et une fouille peut tout casser', max: 1, jail: true, cost: () => 0, tagc: () => nouT(4), ok: () => inJail() !== true ? inJail() : !S.law.jail.plan ? 'Choisis d’abord un plan' : S.law.jail.esc >= 99 ? 'Tout est prêt' : poorN(4) || true, f: () => {
  const j = S.law.jail, P = PLANS[j.plan], n = escS(); noui(-4); if (chance(0.12)) return J({esc: -33, tens: 12, stress: 8}, 'Fouille surprise. Ton plan était dessiné au dos du menu. Ils ont gardé le menu.');
  j.esc = clamp(j.esc + 33 + (j.codet.rel > 65 ? 6 : 0) + (j.rc[P.c] > 70 ? 5 : 0)); return J({stress: 2}, '✓ ' + planSt(j.plan, Math.min(2, n)) + '. ' + pick(['Personne n’a rien vu.', '<Ton codétenu/Ta codétenue> a fait diversion en chantant.', 'Tu transpires. C’est peut-être la soupe.'])); }});
const belleP = () => { const j = S.law.jail; return clamp((0.44 + j.codet.rel / 480 + j.resp / 620) / PLANS[j.plan].dif, 0.3, 0.72); };
function belleEnd(win) {
  const j = S.law.jail, P = PLANS[j.plan]; if (!j) return null;
  if (win) { S.law.prison = 0; S.sale += j.stash; S.law.jail = null; S.law.cav = 12; S.dos = 62; S.dst = 3; ach('evade'); logm('🌙 Évadé' + (S.g === 'f' ? 'e' : '') + ' !'); S.tab = 'home'; return {e: '🌙', cat: 'loi', big: true, title: 'Dehors', text: `<div class="uscene">${gateScene()}</div><p>${esc(ME(P.ok))}</p><p>${esc(ok('L’air a un goût. Tu avais oublié ça. Maintenant, un an de cavale : pas de vagues.', {resp: 55, stress: 10, happy: 12}))}</p>`, choices: [{l: 'Courir', f: () => S.net && S.net.crew.some(p => p.id === j.boss && p.loy < 32) ? throneModal(S.net.crew.find(p => p.id === j.boss)) : null}]}; }
  j.esc = 0; S.law.prison += 5; return {e: '🔦', cat: 'loi', title: 'Repris', text: `<p>${esc(J({tens: 16, stress: 14, resp: 9}, 'Un rond de lumière, et toi au milieu. « Bonsoir. » +5 mois. Dans la cour, on t’applaudit quand même.'))}</p>`, choices: [{l: 'Saluer le public'}]};
}
function belleModal() {
  const j = S.law.jail; if (!j || !j.plan) return null; const P = PLANS[j.plan];
  return {e: P.e, cat: 'loi', title: 'C’est cette nuit', text: `<div class="uscene">${wallScene()}</div><p>${esc(planN(j.plan))}. Tout est prêt depuis des mois. Il reste une cour à traverser, et deux projecteurs qui ne dorment jamais.</p>`, choices: [
    {l: '🔦 Y aller, toi-même', s: 'Mini-jeu : avance dans le noir, fige-toi dans la lumière', f: () => { setTimeout(() => playBelle({dif: P.dif}, r => { if (!r.none && S.law.jail) pushModal(belleEnd(!!r.ok)); save(); render(); }), 40); return null; }},
    {l: '🙈 Fermer les yeux et courir', s: Math.round(belleP() * 100) + ' % de réussite', f: () => belleEnd(chance(belleP()))}, {l: 'Pas ce soir'}]};
}

// ---------- Le mois en prison ----------
function jailMonth() {
  const L = S.law; startJail(); const j = jailDef(L.jail); L.prison--;
  if (j.biz) { j.stash += Math.round(inf(190) * j.biz * (0.6 + j.resp / 100)); noui(j.biz); } if (j.clan === 'cuis') noui(5); if (j.clan === 'livr') S.malin = clamp(S.malin + 0.7); if (j.mat) S.stress = clamp(S.stress - 1.5);
  j.tens = clamp(j.tens + rnd(-6, 5) - (j.prot || j.clan === 'musc' ? 5 : 0) - (j.clan === 'anc' ? 4 : 0)); j.codet.rel = clamp(j.codet.rel - 1); for (const c of CLK) j.rc[c] = clamp(j.rc[c] - (j.clan === c ? 1 : 0.5));
  if (j.clan && j.rc[j.clan] < 28) { note('🪑 ' + CLANS[j.clan].n + ' ne te gardent plus de place.'.replace('gardent', j.clan === 'musc' || j.clan === 'livr' ? 'garde' : 'gardent')); j.clan = null; }
  // les prix bougent, et une rumeur prévient un mois avant
  for (const t of TRK) { j.mp[t] = trocP(t); j.mk[t] = clamp(j.mk[t] + (1 - j.mk[t]) * 0.34 + rnd(-0.32, 0.32), 0.45, 1.8); }
  if (j.rum) { j.mk[j.rum.k] = j.rum.up ? rnd(1.9, 2.4) : rnd(0.35, 0.5); j.rum = null; } if (chance(0.55)) { const k = pick(TRK); j.rum = {k, up: chance(0.65) ? 1 : 0}; }
  // la maison tourne sans toi
  const p = interim(); if (S.net) { if (j.boss && !p) { j.boss = null; j.news = 'Plus personne ne tient la chaise. Choisis quelqu’un.'; } if (p) interimMonth(j, p); }
  j.tel = 0; S.dos = clamp(S.dos - 2 - (p && j.ord === 'd' ? 1 : 0)); S.heat = clamp(S.heat - 6 + (S.net ? 2 : 0));
  if (L.prison <= 0) { L.prison = 0; freeModal(); return; }
  if (chance(0.56) && !Q.some(q => q.big)) {
    // chaque histoire passe une fois avant de revenir
    j.vu = j.vu || []; if (j.vu.length >= JEV.length - 1) j.vu = j.vu.slice(-3); const e0 = shuf(JEV.map((_, i) => i).filter(i => !j.vu.includes(i))).map(i => [i, JEV[i]()]).find(x => x[1]); if (!e0) return; j.vu.push(e0[0]); const e = e0[1]; pushModal({id: 'jail', e: e.e, cat: 'loi', title: e.title, text: '<p>' + ME(e.x) + '</p>', choices: e.ch.map(([l2, s, f]) => ({l: ME(l2), s: s[0] === '!' ? '' : s, dis: s[0] === '!' ? s.slice(1) : false, f}))}); }
  else if (j.tens > 76 && !j.prot && j.clan !== 'musc' && chance(0.35)) pushModal({e: '🌑', cat: 'loi', title: 'On t’attend dans le couloir', text: '<p>Trois ombres, une ampoule qui clignote, et personne pour te couvrir.</p>', choices: [{l: 'Avancer', s: riskTxt(0.045), f: () => riskDie(0.045, 'Une bagarre en prison a mal fini.', J({health: -17, resp: 13, tens: -25}, 'Tu tiens debout. À peine. Mais debout.'))}, {l: 'Appeler les gardiens', s: 'Sans danger, respect −', f: () => J({resp: -16, tens: -20}, 'Une semaine à l’isolement. Au moins, c’est calme.')}]});
}
function interimMonth(j, p) {
  const n = S.net, f = n.fours.length ? pick(n.fours) : null, prof = n.last ? n.last.prof : 0; p.loy = clamp(p.loy + (p.loy > 45 ? 0.9 : -0.6)); p.xp = (p.xp || 0) + 1; const q = f ? qName(f) : '';
  j.news = G(p, pick(p.loy < 35 ? ['{p} a changé la photo au-dessus de la caisse. La tienne est dans un tiroir.', '{p} signe « la direction », maintenant.', '{p} n’a pas rappelé. {p} rappelle toujours, d’habitude.'] : prof < 0 ? ['« Mauvais mois. On a mangé des pâtes. On a pensé à toi. »', '« C’est serré, mais personne n’a bougé. »'] : ['« Tout roule. ' + (q ? cap1(aQ(q)) + ', on a repeint le banc. »' : 'On t’attend. »'), '« Ta chaise est propre. On passe un chiffon tous les lundis. »', '« Bon mois. Ta mère a fait un gâteau pour toute l’équipe. »', '« Vasseur est passée. Elle a demandé de tes nouvelles. Vraiment. »']));
  if (j.ord === 'o') { if (chance(0.16)) { const c = pick(CKEYS.filter(x => emptyQ(x).length && n.fours.some(y => y.city === x)).concat([])); if (c && S.sale > setupCost('hall', c) * 1.6 && S.grade >= 1) { const i = emptyQ(c)[0], pr = setupCost('hall', c); pay(pr); S.q[qk(c, i)] = 'me'; n.fours.push(mkFour('hall', c, i, {p: pr})); j.news = G(p, '« On a ouvert ' + aQ(CITIES[c].q[i]) + '. Tu nous gronderas en sortant. »'); logm('📍 Pendant ton absence : ' + CITIES[c].q[i] + '.'); } } if (chance(0.09)) { const k = pick(liveGangs().filter(x => !S.gangs[x].war && !S.gangs[x].ally)); if (k) { S.gangs[k].rel = clamp(S.gangs[k].rel - 12); S.resp += 6; j.news = G(p, '« Petite embrouille avec ' + GANGS[k].c + '. On a gagné. Je crois. »'); } } }
}
function freeModal() {
  const j = S.law.jail, b = j && S.net ? S.net.crew.find(p => p.id === j.boss && !(p.off > 0)) : null; S.law.jail = null; S.sale += j.stash; logm('🔓 Sortie de prison.'); if (S.job) { S.job.rank = Math.max(1, S.job.rank); }
  const nou = j.nou || 0, coup = b && b.loy < 32; if (b && !coup) { b.loy = clamp(b.loy + 7); remember(b, 'Tu m’as confié ta chaise. Je te l’ai rendue'); }
  pushModal({e: '🔓', cat: 'loi', big: true, title: 'La porte s’ouvre', text: `<div class="uscene">${gateScene()}</div><p>Un sac plastique, un ticket de bus${j.stash ? ' et ' + fmt(j.stash) + ' gagnés avec tes pâtes' : ''}. ${nou > 5 ? 'Tu as laissé tes ' + nou + ' paquets de nouilles au petit nouveau. ' : ''}${S.mum.alive ? 'Au bout du parking, ta mère fait de grands signes, comme si tu pouvais ne pas la voir.' : 'Il n’y a personne au bout du parking.'}</p>${b && !coup ? '<p>' + esc(G(b, '{p} t’attend devant le hall, et te rend les clés. « Ta chaise est à la bonne hauteur. »')) + '</p>' : ''}`, choices: [
    {l: S.net ? 'Reprendre les affaires' : S.job ? 'Retourner voir le boss' : 'Respirer un grand coup', f: () => { const t = ok('Le premier café dehors est tiède. C’est le meilleur de ta vie.', {happy: 14, stress: -10, mum: 6}); if (coup && S.net && S.net.crew.includes(b)) { note(t); return throneModal(b); } return t; }},
    ...(S.net || S.job ? [{l: 'Et si c’était fini ?', s: 'Voir comment sortir du milieu', f: () => rangeModal()}] : [])]});
}

// ---------- De nouvelles histoires de couloir ----------
JEV.push(
  () => { const j = S.law.jail, a = pick(CLK), b = CLANS[a].v; return {e: '🏀', title: 'La cour coupée en deux', x: `${esc(CLANS[a].n)} d’un côté, ${esc(loN(CLANS[b].n))} de l’autre, et le seul ballon au milieu. Tout le monde regarde où tu vas t’asseoir.`, ch: [
    ['Avec ' + loN(CLANS[a].n), '', () => { clanUp(a, 14); return J({tens: 6, resp: 4}, 'Ton camp est choisi. L’autre camp l’a noté.'); }], ['Avec ' + loN(CLANS[b].n), '', () => { clanUp(b, 14); return J({tens: 6, resp: 4}, 'Tu t’assois. Quelqu’un se pousse. C’est un très bon signe.'); }],
    ['Prendre le ballon, et proposer un match', 'Selon ta malice', () => { if (chance(0.45 + S.malin / 230)) { j.rc[a] = clamp(j.rc[a] + 8); j.rc[b] = clamp(j.rc[b] + 8); return J({resp: 13, tens: -14, happy: 5}, 'Onze contre onze, un arbitre de 71 ans, zéro blessé. Un miracle.'); } return J({tens: 12, health: -5}, 'Ils se sont mis d’accord sur une chose : toi.'); }]]}; },
  () => { const j = S.law.jail; return casN() > 2 && {e: '🔎', title: 'Fouille des casiers', x: 'Un nouveau surveillant, très motivé, avec une lampe et une liste. Ton casier est le troisième.', ch: [
    ['Tout distribuer avant qu’il arrive', '', () => { const n = casN(); for (const t of TRK) j.inv[t] = 0; for (const c of CLK) j.rc[c] = clamp(j.rc[c] + 5); return J({resp: 7, happy: 2}, 'Cadeaux pour tout l’étage : ' + n + ' objets. On t’appelle « le père Noël ».'.replace('le père', S.g === 'f' ? 'la mère' : 'le père')); }],
    ['Lui offrir un café', '', () => chance(0.55) ? J({tens: -3}, 'Il a pris le café. Il a coché « rien à signaler ». Il a repris un café.') : (TRK.forEach(t => { j.inv[t] = Math.floor(j.inv[t] / 2); }), J({tens: 4}, 'Il a pris le café. Et la moitié du reste.'))],
    ['Dire que c’est à <ton codétenu/ta codétenue>', '', () => J({co: -24, tens: 3}, '<Il/Elle> n’a rien dit. <Il/Elle> n’a plus rien dit pendant une semaine.')]]}; },
  () => { const p = interim(); return p && {e: '📞', title: 'Un appel de dehors', x: G(p, '« C’est {p}. On nous propose un plan. Gros. Mais c’est maintenant ou jamais, et toi, t’es pas là pour voir leurs yeux. »'), ch: [
    ['« Vas-y, je te fais confiance »', 'Selon son talent', () => { p.loy = clamp(p.loy + 8); if (chance(0.38 + p.sk * 0.09)) return okp(p, '{p} avait raison. Il y a même eu du champagne. Ta part est dans le frigo.', {sale: mny(2600), resp: 6}); return okp(p, 'Les yeux n’étaient pas bons. Du tout.', {sale: -Math.min(Math.max(0, S.sale), mny(1500)), stress: 6}); }],
    ['« On ne bouge pas tant que je suis là »', '', () => okp(p, '« C’est toi le patron. » Un petit silence avant « patron ».', {heat: -4})]]}; },
  () => ({e: '📰', title: 'Ta tête dans le journal', x: 'Page 7. La photo est mauvaise, le titre est pire : « Le bon, la brute et la chaise pliante ». Tout l’étage l’a découpé.', ch: [
    ['Le signer pour tout le monde', '', () => { noui(6); return J({resp: 9, happy: 4}, 'Un paquet de nouilles l’autographe. +6 🍜'); }], ['Écrire au journal pour corriger les fautes', '', () => { clanUp('livr', 10); return J({malin: 1.5}, 'Le Club Lecture a relu ta lettre. Elle a été publiée. Entièrement.'); }], ['Le cacher à ta mère', S.mum.alive ? '' : '!Elle n’est plus là', () => J({mum: -3, stress: 3}, 'Elle l’avait déjà. Encadré. Elle ne sait pas si elle doit pleurer.')]]}),
  () => ({e: '🌧️', title: 'Il pleut dans la 212', x: 'Le plafond goutte juste au-dessus de ton lit. Le plombier de la prison purge quatre ans, et il est susceptible.', ch: [
    ['Le flatter', '', () => J({happy: 4, stress: -3}, '« Enfin quelqu’un qui comprend les joints. » Réparé, et repeint en bleu.')], ['Le payer six paquets', S.law.jail.nou < 6 ? '!Il te faut 6 paquets' : '', () => { noui(-6); return J({happy: 5, stress: -4}, 'Il a aussi réglé la chasse d’eau. Elle parlait la nuit.'); }], ['Dormir avec un parapluie', '', () => J({stress: 5, health: -3, resp: 2}, 'La photo a fait le tour du bâtiment. On te salue avec un parapluie.')]]}),
  () => { const j = S.law.jail; return {e: '🎂', title: 'Ton anniversaire', x: 'Quelqu’un a parlé. À 18 h, toute la coursive chante, très faux, avec des couverts en plastique. Il y a un gâteau. Il est fait avec des nouilles.', ch: [
    ['Souffler l’allumette', '', () => { j.rc[pick(CLK)] += 6; return J({happy: 13, stress: -9, tens: -6}, 'Tu as fait un vœu. Tout le monde a deviné lequel.'); }], ['Partager le gâteau en quarante', '', () => { for (const c of CLK) j.rc[c] = clamp(j.rc[c] + 6); return J({happy: 9, resp: 6, tens: -9}, 'Une nouille chacun. Personne n’a triché.'); }]]}; }
);
