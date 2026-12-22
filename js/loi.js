'use strict';
// ===================== LA LOI : chaleur, descentes, dossier, procès, prison, contrats, sortie =====================
const law = () => LAWS[S.law.av];
const lawBonus = () => law().t + (S.edu.done.droit ? 15 : 0);
// les appuis coûtent un fixe plus une part de la recette
const ripCost = () => inf(700 + 600 * S.grade) + Math.round((S.net && S.net.last ? S.net.last.ca : 0) * 0.03);
const eluCost = () => inf(4000 + 3000 * S.grade) + Math.round((S.net && S.net.last ? S.net.last.ca : 0) * 0.025);
const expo = () => sum(fours(f => !f.closed && !f.pause), f => KINDS[f.k].x * (0.8 + 0.2 * sum(PKEYS, k => S.net.menu[k] ? PRODS[k].h * (KINDS[f.k].mix[k] || 0) : 0)));
const polAvg = () => { const a = fours(); return a.length ? avg(a.map(f => CITIES[f.city].pol)) : 1; };

act('profil', {l: 'Faire profil bas', d: 'La chaleur retombe, les affaires ralentissent un peu', jail: true, f: () => { if (S.net) for (const f of S.net.fours) f.boost -= 0.06; return ok(pick(['Tu rases les murs. Les murs te saluent.', 'Une semaine sans survêtement. Personne ne t’a reconnu.', 'Tu as même acheté une baguette. En payant.']), {heat: -14}); }});
act('menage', {l: 'Faire le ménage', d: 'Numéros changés, téléphones à l’eau : le dossier baisse', max: 1, cost: () => inf(300 + S.grade * 1500), ok: () => S.dos > 2 ? true : 'Rien à nettoyer', f: () => ok(pick(['Trois téléphones au fond du canal. Un pêcheur en remonte un.', 'Tu changes de numéro. Ta mère est vexée de l’apprendre par la voisine.', 'Tout est propre. Même derrière le frigo.']), {dos: -7, heat: -3, stress: 2})});
act('avocat', {l: 'Choisir ton avocat', d: 'Payé chaque mois, précieux le jour J', menu: true, max: 99, jail: true, f: () => ({e: '⚖️', cat: 'loi', title: 'Ton avocat', text: `<p>Actuellement : <b>${esc(law().n)}</b>. Un bon avocat allège le dossier, la peine et les saisies.</p>`, choices: LAWS.map((L, i) => ({l: L.n + (i === S.law.av ? ' ✓' : ''), s: (L.s ? fmt(inf(L.s)) + '/mois' : 'Gratuit') + ' · talent ' + L.t + ' · ' + L.d, dis: i === S.law.av ? ' ' : false, f: () => { S.law.av = i; return i ? L.n + ' prend le dossier.' : 'Retour au commis d’office. Il cherche ton nom dans sa pile.'; }})).concat([F0])})});
act('ripou', {l: 'Un ami au commissariat', d: 'Chaleur et dossier montent moins vite, et tu vois ton dossier', cost: () => 0, tagc: () => S.law.rip ? 'En place' : fmt(ripCost()) + '/mois', menu: true, max: 99, ok: () => S.law.rip ? true : okGr(1)(), f: () => { S.law.rip = !S.law.rip; return S.law.rip ? 'Il s’appelle « le cousin ». Il coûte environ ' + fmt(ripCost()) + ' par mois.' : 'Le cousin range son téléphone. Dommage, il aimait bien ta mère.'; }});
act('elu', {l: 'Un ami à la mairie', d: 'Procès plus doux, saisies divisées par deux', cost: () => 0, tagc: () => S.law.elu ? 'En place' : fmt(eluCost()) + '/mois', menu: true, max: 99, ok: () => S.law.elu ? true : okGr(3)(), f: () => { S.law.elu = !S.law.elu; return S.law.elu ? 'Il inaugure tes façades avec un grand sourire. Environ ' + fmt(eluCost()) + ' par mois.' : 'Il ne te connaît plus. Il a même supprimé la photo.'; }});

// ---------- Le mois de la loi ----------
function loiMonth() {
  const L = S.law, n = S.net, jail = L.prison > 0;
  if (L.brac > 0 && --L.brac === 0) { note('🦶 Le bracelet est retiré. Ta cheville te remercie.'); logm('🦶 Fin du bracelet électronique.'); }
  if (L.gel > 0) L.gel--;
  if (jail) { jailMonth(); return; }
  if (L.jail) freeModal();
  // la chaleur
  const E = n ? expo() : 0, w = liveGangs().filter(k => S.gangs[k].war).length, job = S.job;
  let g = n && E ? 3.3 * Math.pow(E, 0.55) * polAvg() : job ? 1.5 + job.rank * 0.5 : 0;
  g += flashy() * 0.35 + w * 1.6 + (S.eco.crs > 0 ? 3 : 0) + (n && n.coupe === 2 ? 1.5 : 0);
  if (n) g *= (1 - 0.055 * pow('guet')) * (L.rip ? 0.8 : 1);
  S.heat = clamp(S.heat + g - S.heat * (n && n.upg.studio ? 0.19 : 0.135) - (S.eco.grv > 0 ? 6 : 0) - 0.5);
  // les descentes
  if (n) {
    let shown = false;
    for (const f of n.fours) {
      if (f.closed || f.pause) continue;
      const p = clamp((0.008 + Math.pow(S.heat / 100, 1.5) * 0.15 * Math.sqrt(KINDS[f.k].x)) * CITIES[f.city].pol * (1 - 0.065 * pow('guet')) * (n.upg.cams ? 0.75 : 1) * (S.eco.crs > 0 ? 1.5 : S.eco.grv > 0 ? 0.4 : 1) * (1 + (gerOf(f) && TR(gerOf(f)).raid || 0)), 0, 0.35);
      if (!chance(p)) continue; stat('raid');
      if (!shown && !Q.some(m => m.big)) { shown = true; pushModal(raidModal(f)); } else { f.closed = 1; f.R = clamp(f.R - 0.1, 1, 5); note('🚨 Descente ' + aQ(fourName(f)) + ' : fermé un mois.'); S.dos = clamp(S.dos + 1); }
    }
  }
  // le dossier
  const o = S.dst; let d = n && E ? 0.86 * Math.pow(E, 0.45) + (n.last && n.last.lav ? 0.5 + LAVN[n.lav][0] : 0) + Object.keys(n.intl).length * 0.35 + (n.gros ? 1 : 0) + S.grade * 0.2 : job ? 0.25 + job.rank * 0.28 : 0;
  d += w * 1.1 + Math.max(0, S.heat - 45) / 17;
  d *= (n && n.upg.tel ? 0.85 : 1) * (n && n.upg.ecran ? 0.75 : 1) * (1 - law().t / 500);
  S.dos = clamp(S.dos + d - (n || job ? 1.5 : 3.6) - (L.rip ? 2 : 0) - (S.eco.grv > 0 ? 1.5 : 0));
  let st = 0; DST.forEach((x, i) => { if (S.dos >= x.v) st = i; });
  if (!L.trial && L.cav <= 0) {
    if ((S.dos >= 87 && chance(0.5)) || (S.dos >= 68 && chance(0.07))) pushModal(arrestModal());
    else if (st > o && st >= 2 && st <= 4) pushModal(stageModal(st)); else if (st > o && st === 1) note('🗂️ Ton nom circule au commissariat.');
  }
  S.dst = st;
  if (L.trial) { L.trial.m--; if (L.trial.m <= 0) pushModal(trialModal()); else note('⚖️ Procès dans ' + L.trial.m + ' mois.'); }
  if (L.cav > 0) {
    L.cav--; S.stress = clamp(S.stress + 4);
    if (chance(0.1 - pow('guet') * 0.008)) { L.cav = 0; pushModal({e: '🚔', cat: 'loi', big: true, title: 'Fin de cavale', text: '<p>Tu es retourné voir ta mère. Juste cinq minutes. Vasseur l’avait parié avec toute la brigade.</p>', choices: [{l: 'Finir ton assiette, puis tendre les poignets', f: () => goPrison(12 + S.grade * 4, 'cavale')}]}); }
    else if (L.cav === 0) { S.dos = 22; S.dst = 1; ach('cavale'); note('🌅 Plus personne ne te cherche.'); logm('🌅 Fin de cavale : l’affaire est classée.'); }
  }
  if (L.hit > 0) { L.hit--; if (chance(0.4)) pushModal(hitModal()); if (L.hit === 0) note('🎯 Le contrat sur ta tête est oublié.'); }
}
function raidModal(f) {
  const n = S.net, warned = pow('guet') > 0 && chance(0.25 + pow('guet') * 0.13), nou = pow('nourr'), K = KINDS[f.k];
  const lose = (r, ks) => { const c = Math.min(Math.max(0, S.sale), Math.round(((f.last && f.last.ca) || inf(1500)) * 0.35 * r)); S.sale -= c; let v = 0; for (const k of PKEYS) { const q = n.st[k].kg * ks * (1 - Math.min(0.8, nou * 0.15)); n.st[k].kg -= q; v += q * n.st[k].c; } return fmt(c + v); };
  const who = gerOf(f), arr = p => { if (who && chance(p)) { who.off = ri(3, 8); who.jail = 1; f.ger = null; return ' ' + first(who) + ' est tombé' + (who.g === 'f' ? 'e' : '') + '.'; } return ''; };
  return {e: '🚨', cat: 'loi', title: 'Descente ' + aQ(qName(f)), text: `<div class="uscene">${fourScene(f, true, {raid: 1})}</div><p>${warned ? 'Tes guetteurs ont hurlé « ARAH ! » une minute avant. Une minute, c’est énorme.' : 'Personne n’a rien vu venir. Trois camions, un chien et la commandante Vasseur avec son thermos.'}</p>`, choices: [
    {l: '🏃 Tout le monde se disperse', s: warned ? 'Presque tout le monde s’en sort' : 'Tu perds une partie de la recette', f: () => { f.closed = 1; f.R = clamp(f.R - 0.1, 1, 5); if (warned) return ok('Ils ont saisi onze chaises et un parasol. Terrain fermé un mois.', {dos: 1, resp: 3}); return ok('Saisis : ' + lose(1, 0.12) + '. Terrain fermé un mois.' + arr(0.18), {dos: 3, stress: 5}); }},
    {l: '🧱 Bloquer l’entrée avec des caddies', s: 'Tu sauves la came, pas ton image', f: () => { f.closed = 2; if (chance(warned ? 0.75 : 0.5)) return ok('Trente-huit caddies, un canapé, une vieille machine à laver. Rien de saisi.', {heat: 7, dos: 2, resp: 9}); return ok('Le bélier a gagné contre la machine à laver. Saisis : ' + lose(1.2, 0.25) + '.' + arr(0.4), {heat: 6, dos: 5, stress: 6}); }},
    {l: '☕ Leur proposer un café', s: 'Sur un malentendu…', f: () => { f.closed = 1; return chance(0.3 + S.malin / 300) ? ok('Vasseur a pris le café. Noir, sans sucre. Elle n’a rien trouvé, et elle a dit « à bientôt ».', {dos: 3, heat: -6, resp: 4}) : ok('Ils ont pris le café, et la caisse avec. Saisis : ' + lose(1, 0.18) + '.' + arr(0.25), {dos: 4, stress: 4}); }}]};
}
function stageModal(i) {
  const D = DST[i], w = o => Object.assign({cat: 'loi', title: D.n, text: '<p>' + D.d + '</p>'}, o);
  if (i === 2) return w({e: '🚐', choices: [{l: 'Tout mettre en sommeil un moment', s: 'Tes terrains s’arrêtent, le dossier baisse', dis: S.net ? false : 'Tu n’as pas de terrain', f: () => { for (const f of fours()) f.pause = true; return ok('Tu deviens la personne la plus ennuyeuse de la ville. Pense à rouvrir ensuite.', {dos: -9, heat: -10}); }}, {l: 'Leur demander un devis pour ta salle de bain', f: () => chance(0.5) ? ok('Ils ont dû acheter une vraie clé à molette. Et refaire tes joints.', {dos: -8, resp: 6, happy: 5}) : ok('Ils sont venus. Ils ont tout photographié. Et les joints fuient.', {dos: 6})}, {l: 'Continuer comme si de rien n’était', f: () => ok('Tu les salues tous les matins. Ils commencent à te répondre.', {stress: 5, dos: 2})}]});
  if (i === 3) return w({e: '📞', choices: [{l: 'Ne parler que de recettes au téléphone', f: () => ok('La brigade connaît maintenant la blanquette de ta mère par cœur.', {dos: -9})}, {l: 'Leur monter un bobard', s: 'Quitte ou double', f: () => chance(0.45 + S.malin / 280) ? ok('Quarante hommes ont fouillé une ferme d’escargots. Lentement.', {dos: -15, resp: 9}) : ok('Ils ont compris, et ils sont vexés.', {dos: 9})}, {l: 'Appeler ton avocat, longuement', s: law().n, f: () => ok(S.law.av ? 'Quatre heures d’appel sur le secret professionnel. Ils ont raccroché les premiers.' : 'Il n’a pas répondu. Sa messagerie est pleine.', {dos: S.law.av ? -4 - S.law.av * 3 : 2})}]});
  const lose = r => { const a = Math.round(Math.max(0, S.sale) * r); S.sale -= a; return a; };
  return w({e: '🔦', big: true, title: 'Perquisition', text: `<p>6 h 02. La porte tient deux coups sur trois. Tu as <b>${fmt(Math.max(0, S.sale))}</b> en liquide chez toi.${S.law.rip ? ' Le cousin t’avait prévenu hier soir.' : ''}</p>`, choices: [
    {l: 'Tout cacher en trente secondes', s: S.law.rip ? 'Tu étais prévenu' : 'Presque un coin flip', f: () => { if (chance(S.law.rip ? 0.82 : 0.46)) return ok('Ils repartent avec un chargeur, une chaussette et de gros doutes.', {dos: -10, stress: 9}); const a = lose(0.65); return ok('Dans le lave-linge, vraiment ? ' + fmt(a) + ' saisis.', {dos: 8, stress: 13}); }},
    {l: 'Coopérer, calmement', f: () => { const a = lose(0.45); return ok(fmt(a) + ' saisis. Ils ont même essuyé leurs pieds.', {dos: -16, stress: 6}); }},
    {l: 'Laisser parler ' + law().n, dis: S.law.av ? false : 'Le commis d’office ne se lève pas à 6 h', f: () => { const a = lose(0.3 - S.law.av * 0.08); return ok('L’adresse sur le mandat est fausse d’un numéro. ' + (a ? fmt(a) + ' saisis seulement.' : 'Rien de saisi.'), {dos: -9 - S.law.av * 4}); }}]});
}

// ---------- Arrestation, procès ----------
function arrestModal() {
  const ch = S.net ? pick(['trafic de stupéfiants', 'trafic en bande organisée', S.net.lav ? 'blanchiment' : 'association de malfaiteurs']) : pick(['complicité de trafic', 'association de malfaiteurs']);
  const open = str => { S.law.trial = {m: 3, str: clamp(str, 15, 100), def: 0, ch, wit: 0, ex: 0}; S.dos = 44; S.dst = 2; S.heat = clamp(S.heat - 20); logm('🚔 Mis en examen pour ' + ch + '.'); if (S.law.brac > 0) S.law.trial.str = clamp(S.law.trial.str + 12); };
  const bail = inf(5000 + S.grade * 22000 + (S.job ? S.job.rank * 3000 : 0));
  return {e: '🚔', p: VASS, cat: 'loi', big: true, title: '6 h du matin', text: `<div class="narr">${face(VASS, 66)}<p>« Bonjour. Habillez-vous chaudement, la cellule est mal chauffée. » La commandante Vasseur pose un dossier de quatre kilos sur la table. Garde à vue pour <b>${ch}</b>.</p></div>`, choices: [
    {l: 'Garder le silence', s: law().n + (S.law.av ? ' arrive en courant' : ' est en route. Peut-être'), f: () => { open(S.dos - 6 - lawBonus() / 6); return ok('Quarante-huit heures à regarder un radiateur. Mis en examen, libre en attendant : procès dans 3 mois.', {stress: 13, resp: 5}); }},
    {l: 'Noyer le poisson', s: 'Selon ta malice', f: () => { const w = chance(0.3 + S.malin / 220); open(S.dos + (w ? -22 : 10)); return ok(w ? 'Ton histoire est si compliquée que la greffière a demandé une pause. Procès dans 3 mois.' : '« Donc vous étiez à la pêche. En ville. Avec 300 clients. » Procès dans 3 mois.', {stress: 10}); }},
    {l: 'Payer la caution', s: fmt(bail) + ' d’argent propre · dossier allégé', dis: S.cash < bail ? 'Il faut de l’argent propre' : false, f: () => { S.cash -= bail; open(S.dos - 18); return ok('Dehors avant midi. Procès dans 3 mois.', {stress: 7}); }},
    {l: 'Tout balancer', s: 'Pas de procès. Mais la rue n’oublie pas', f: () => snitch()}]};
}
function snitch() {
  S.law.trial = null; S.dos = 0; S.dst = 0; for (const k of liveGangs()) { S.gangs[k].rel = 4; S.gangs[k].ally = false; }
  const t = leaveMil(); S.law.hit = 14; logm('🐀 Tu as tout raconté à Vasseur.');
  return ok('Quarante-deux pages signées. ' + t + ' Vasseur te tend une carte : « Changez de trottoir. Souvent. » Un contrat est posé sur ta tête.', {stress: 18, heat: -40, resp: -Math.round(S.resp * 0.7), happy: -6});
}
const defP = () => Math.round(14 + lawBonus() * 0.55 + (S.law.elu ? 12 : 0) + S.law.trial.def - S.law.rec * 5 + (S.mum.alive && S.mum.rel > 70 ? 4 : 0));
const relaxP = () => clamp((defP() - S.law.trial.str * 0.62 + 30) / 100, 0.03, 0.88);
const hasTrial = () => S.law.trial ? true : 'Pas de procès en vue';
act('defense', {l: 'Éplucher le dossier', d: 'Quatre kilos de papier, une faille quelque part', max: 2, ok: hasTrial, f: () => { const t = S.law.trial; t.def += Math.max(2, 6 - (t.n || 0)); t.n = (t.n || 0) + 1; return ok(pick(['Page 214, une date ne colle pas.', 'Un témoin décrit ton scooter. Tu n’as pas de scooter. Enfin, plus.', 'Quelqu’un a renversé du café sur la pièce 9. Bien fait.']), {stress: 3, malin: 1}); }});
act('expert', {l: 'Payer un expert', d: 'Il parle très vite et très technique', max: 1, cost: () => inf(4000 + S.grade * 9000), ok: () => S.law.trial ? S.law.trial.ex ? 'Déjà engagé' : true : 'Pas de procès en vue', f: () => { S.law.trial.ex = 1; S.law.trial.def += 15; return 'Il conteste la balance, le chien et la météo.'; }});
act('temoin', {l: 'Convaincre un témoin d’oublier', d: 'Ça peut tout changer, ou tout empirer', menu: true, max: 99, ok: () => S.law.trial ? S.law.trial.wit ? 'Déjà tenté' : poor(inf(6000 + S.grade * 6000)) || true : 'Pas de procès en vue', f: () => { const t = S.law.trial; pay(inf(6000 + S.grade * 6000)); t.wit = 1; if (chance(0.58)) { t.def += 20; return 'Le témoin souffre d’une amnésie soudaine. Et d’une nouvelle voiture.'; } t.str = clamp(t.str + 17); return ok('Il portait un micro. Il a même demandé que tu parles plus près.', {stress: 10, heat: 8}); }});
function trialModal() {
  const t = S.law.trial, p = relaxP(), base = Math.max(4, Math.round(4 + S.grade * 3 + (S.job ? S.job.rank * 1.3 : 0) + t.str * 0.12 + Math.min(4, S.law.rec) * 1.5 - lawBonus() * 0.05));
  const seize = r => { const k = r * (S.law.elu ? 0.5 : 1) * (1 - law().t / 260), a = Math.max(0, S.sale) * Math.min(1, 0.85 * k), b = Math.max(0, S.cash) * 0.4 * k; S.sale -= a; S.cash -= b; S.law.gel = 6; let x = 'Saisies : ' + fmt(a + b) + '.'; if (S.net) { const l = S.net.fours.filter(f => !f.closed), c = Math.ceil(l.length * 0.3 * k); shuf(l).slice(0, c).forEach(f => { f.closed = 3; }); const fr = Object.keys(S.net.fronts).filter(q => FRONTS[q].cap); if (fr.length && chance(0.45 * k)) { const q = pick(fr); S.net.fronts[q]--; if (!S.net.fronts[q]) delete S.net.fronts[q]; x += ' ' + FRONTS[q].n + ' confisqué.'; } } return x + ' Comptes gelés 6 mois.'; };
  const guilty = (mo, r) => { const why = t.ch; S.law.trial = null; S.dos = 8; S.dst = 0; const s = seize(r); return goPrison(Math.max(3, Math.round(mo)), why) + ' ' + s; };
  return {e: '⚖️', cat: 'loi', big: true, title: 'Ton procès', text: `<div class="uscene">${courtScene()}</div><p>Tu es jugé${S.g === 'f' ? 'e' : ''} pour <b>${t.ch}</b>. Le procureur réclame <b>${base} mois</b>.${S.mum.alive ? ' Ta mère est au premier rang, en manteau du dimanche.' : ''}</p>${gaugeRow('📁 L’accusation', t.str, true)}${gaugeRow('⚖️ Ta défense', clamp(defP()))}`, choices: [
    {l: 'Plaider la relaxe', s: Math.round(p * 100) + ' % de chances de sortir libre', f: () => { if (chance(p)) { S.law.trial = null; S.dos = 5; S.dst = 0; ach('relaxe'); logm('⚖️ Relaxé' + (S.g === 'f' ? 'e' : '') + ' !'); return ok('RELAXÉ' + (S.g === 'f' ? 'E' : '') + '. Vasseur referme son carnet, très doucement. Ta mère pleure, puis te met une claque.', {happy: 18, stress: -14, resp: 34, mum: 5}); } return guilty(base, 1); }},
    {l: 'Plaider coupable', s: 'Peine réduite : ' + Math.max(3, Math.round(base * 0.58)) + ' mois, saisies limitées', f: () => guilty(base * 0.58, 0.6)},
    {l: 'Donner des noms', s: 'Libre, mais contrat sur ta tête', f: () => snitch()},
    {l: 'Ne pas te présenter', s: 'Cavale d’un an. Au moindre faux pas, c’est pire', f: () => { S.law.trial = null; S.law.cav = 12; S.dos = 60; S.dst = 3; logm('🏃 En cavale.'); return ok('La salle attend. Toi, tu es dans un car pour nulle part.', {stress: 18, resp: 10, mum: -12}); }}]};
}
function goPrison(mo, why) {
  const L = S.law; L.prison = Math.max(L.prison, Math.round(mo)); L.rec++; L.cav = 0; L.hit = 0; S.heat = clamp(S.heat - 40); S.dos = Math.min(S.dos, 30); ach('prison'); logm('🔒 Prison : ' + L.prison + ' mois (' + why + ').');
  fx({mum: -10, happy: -12}); S.mum.know = 100; if (S.partner) { const p = PP(S.partner); if (p) p.rel = clamp(p.rel - 15); }
  if (S.job) { S.job.rel = clamp(S.job.rel + 10); }
  startJail(); S.tab = 'home'; return '🔒 ' + L.prison + ' mois ferme.';
}

// ---------- La prison ----------
function startJail() {
  if (S.law.jail) return;
  S.law.jail = {resp: 12 + S.grade * 10 + (S.job ? S.job.rank * 4 : 0), tens: 30, prot: null, biz: 0, stash: 0, esc: 0, tel: 0, tot: S.law.prison, codet: {id: 'co' + uid(), g: S.g, n: S.g === 'f' ? pick(PRENOMS_F) : pick(PRENOMS_H), e: S.g === 'f' ? pick(FACES_F) : pick(FACES_H), age: ri(28, 60), k: pick(['un faux-monnayeur qui se trompait de couleur', 'un ancien prof de maths qui compte tout', 'un braqueur de boulangeries, allergique au gluten', 'un pirate informatique sans ordinateur', 'un pickpocket qui te rend tes affaires', 'un voleur de vélos qui rêve du Tour de France']).replace(/^un ([^ ]+)/, (m, w) => S.g === 'f' ? 'une complice d’' + m : m), rel: 45, mood: 60, nrj: 60}};
}
const J = (o, t) => { const j = S.law.jail; if (!j) return ME(t); for (const k of ['resp', 'tens', 'esc']) if (o[k]) j[k] = clamp(j[k] + o[k]); if (o.co) j.codet.rel = clamp(j.codet.rel + o.co); if (o.st) j.stash = Math.max(0, j.stash + o.st); const p = {}; for (const k of ['health', 'happy', 'stress', 'malin', 'mum', 'resp2', 'dos']) if (o[k]) p[k === 'resp2' ? 'resp' : k] = o[k]; return ME(t) + fx(p); };
const inJail = () => S.law.prison > 0 && S.law.jail ? true : 'Tu n’es pas en prison';
act('codet', {l: 'Discuter avec <ton codétenu/ta codétenue>', d: 'Un allié en cellule, ça change les nuits', max: 2, jail: true, ok: inJail, f: () => J({co: 9, stress: -3}, pick(['<Il/Elle> te raconte son procès. Pour la neuvième fois. <Il/Elle> gagne à chaque version.', 'Vous refaites le monde. Il manque toujours une chaise.', '<Il/Elle> ronfle en rythme. Tu commences à aimer.', 'Vous jouez aux cartes avec un jeu de 47.']))});
act('sportJ', {l: 'Pompes, tractions, pompes', d: 'Santé +, stress −', max: 1, jail: true, ok: inJail, f: () => J({health: 5, stress: -7, resp: 2}, pick(['Cent pompes. Tu en as compté cent douze, <ton codétenu/ta codétenue> quatre-vingts.', 'La barre de traction, c’est la porte. La porte tient. Dommage.']))});
act('biblio', {l: 'Aller à la bibliothèque', d: 'Malice +, et le silence', max: 1, jail: true, ok: inJail, f: () => J({malin: 2.5, stress: -3, tens: -2}, pick(['Tu lis un roman sur un homme qui s’évade. La dernière page est arrachée.', 'Le code pénal est très emprunté. Et très annoté.', 'Tu écris une lettre. Tu ne l’envoies pas. Pas encore.']))});
act('gamelle', {l: 'Monter une cantine de cellule', d: 'Un réchaud, des pâtes, des clients', max: 1, jail: true, ok: () => inJail() !== true ? inJail() : S.law.jail.biz >= 3 ? 'Business déjà au maximum' : true, f: () => { S.law.jail.biz++; return J({resp: 8, tens: 4}, S.law.jail.biz === 1 ? '« Chez {me} », deux étoiles, une table. Complet dès le premier soir.' : 'Tu ouvres une deuxième cellule. Enfin, un deuxième point de vente.'); }});
act('respJ', {l: 'Te faire respecter', d: 'Respect +, tension +', max: 1, jail: true, ok: inJail, f: () => chance(0.64) ? J({resp: 12, tens: 8}, 'Plus personne ne touche à ton dessert.') : J({resp: -5, tens: 10, health: -10, stress: 6}, 'Mauvais adversaire. Très mauvais choix d’heure, aussi.')});
act('telJ', {l: 'Gérer tes affaires depuis la cellule', d: 'Beaucoup moins de fuites ce mois-ci', max: 1, jail: true, ok: () => inJail() !== true ? inJail() : S.net ? true : 'Tu n’as pas de réseau', f: () => { S.law.jail.tel = 1; return chance(0.14) ? J({tens: 10, stress: 5, dos: 3}, 'Le gardien a trouvé le téléphone dans la purée. Tes ordres étaient déjà passés.') : 'Message reçu dehors. Avec un cœur. Étrange.'; }});
act('parloir', {l: 'Parloir', d: 'Quelqu’un t’attend derrière la vitre', max: 1, jail: true, ok: () => inJail() !== true ? inJail() : S.mum.alive || S.partner ? true : 'Personne ne vient te voir', f: () => { const p = PP(S.partner); if (p) p.rel = clamp(p.rel + 8); S.mum.last = 0; return J({happy: 7, stress: -6, mum: 5}, p && chance(0.5) ? first(p) + ' a mis son plus beau pull. Vous avez parlé du chauffe-eau. C’était bien.' : S.mum.alive ? 'Ta mère a apporté des chaussettes, des reproches et des dattes. Dans cet ordre.' : 'Dix minutes. Ça tient la semaine.'); }});
act('bonneJ', {l: 'Filer droit', d: 'Une chance de sortir plus tôt', max: 1, jail: true, ok: inJail, f: () => { if (S.law.prison > 1 && chance(0.32)) { S.law.prison--; return J({tens: -5}, 'La juge enlève un mois. Tu gardes la lettre sous ton oreiller.'); } return J({tens: -4, resp: -2}, 'Tu fais ton lit au carré. Personne n’a rien dit. Quelqu’un l’a noté.'); }});
act('protJ', {l: 'Demander la protection d’un gang', d: 'Finies les bagarres, mais tu leur devras un service', menu: true, max: 99, jail: true, ok: () => inJail() !== true ? inJail() : S.law.jail.prot ? 'Tu es déjà protégé' : true, f: () => ({e: '🛡️', cat: 'loi', title: 'Qui te couvre ?', text: '<p>Dans la cour, chaque banc a un propriétaire.</p>', choices: shuf(liveGangs()).slice(0, 5).map(k => ({l: GANGS[k].e + ' ' + GANGS[k].n, s: 'Relation ' + Math.round(S.gangs[k].rel), dis: S.gangs[k].rel < 32 ? 'Ils te détestent' : false, f: () => { S.law.jail.prot = k; S.gangs[k].rel = clamp(S.gangs[k].rel - 8); return 'Ton nouveau banc est au soleil.'; }})).concat([{l: 'Je me débrouille'}])})});
act('evasion', {l: 'Préparer la belle', d: 'Long, risqué, légendaire', max: 99, jail: true, menu: true, ok: () => inJail() !== true ? inJail() : S.used.evasion ? 'Déjà fait ce mois-ci' : true, f: () => {
  const j = S.law.jail; S.used.evasion = 1;
  if (j.esc < 100) { if (chance(0.13)) return J({esc: -30, tens: 14, stress: 8}, 'Fouille surprise. Ton plan était dessiné au dos du menu. Ils ont gardé le menu.'); return J({esc: 17 + (j.codet.rel > 65 ? 10 : 0) + (j.resp > 60 ? 6 : 0)}, pick(['Le plan avance.', 'Le gardien de nuit dort de 3 h 10 à 3 h 40. Tous les soirs.', '<Ton codétenu/Ta codétenue> connaît quelqu’un qui connaît le camion de linge.'])) + ' Préparation : ' + Math.round(j.esc) + ' %'; }
  const p = clamp(0.4 + j.codet.rel / 400 + j.resp / 500, 0.3, 0.74);
  return {e: '🌙', cat: 'loi', title: 'La belle', text: '<p>C’est cette nuit. ' + (S.g === 'f' ? 'Déguisée' : 'Déguisé') + ' en sac de linge.</p>', choices: [{l: 'On y va', s: Math.round(p * 100) + ' % de réussite. Échec : +8 mois', f: () => { if (chance(p)) { S.law.prison = 0; S.sale += j.stash; S.law.jail = null; S.law.cav = 12; S.dos = 62; S.dst = 3; ach('evade'); logm('🌙 Évadé' + (S.g === 'f' ? 'e' : '') + ' !'); return ok('L’air frais, une camionnette, une odeur d’adoucissant. Te voilà en cavale.', {resp: 55, stress: 10, happy: 10}); } j.esc = 0; S.law.prison += 8; return J({tens: 18, stress: 14, resp: 8}, 'Repris à douze mètres du mur. Tu sentais très bon. +8 mois.'); }}, {l: 'Pas ce soir'}]}; }});
const JEV = [
  () => ({e: '🥊', title: 'Embrouille au réfectoire', x: 'Un type t’accuse d’avoir pris le dernier yaourt. Tu tiens la cuillère.', ch: [
    ['Assumer le yaourt', '', () => chance(0.35 + S.law.jail.resp / 200) ? J({resp: 10, tens: 6, health: -4}, 'Le yaourt est à toi. Le respect aussi.') : J({resp: -4, tens: 6, health: -13}, 'Le yaourt était périmé, en plus.')], ['Le partager', '', () => J({resp: -2, tens: -7}, 'Deux cuillères, une paix. À la fraise.')], ['Laisser <ton codétenu/ta codétenue> parler', S.law.jail.codet.rel < 60 ? '!Vous n’êtes pas assez proches' : '', () => J({co: -4, resp: 3}, '<Il est très convaincant/Elle est très convaincante>. On n’a pas tout entendu.')]]}),
  () => ({e: '👮', title: 'Le gardien a faim', x: 'Un surveillant a senti l’odeur de tes pâtes. Il en veut. Tous les soirs. Avec du basilic.', ch: [
    ['Une assiette contre sa bienveillance', '', () => J({tens: -8, st: -100, resp: -2}, 'Il ferme les yeux. Et mâche fort.')], ['Refuser', '', () => { S.law.jail.biz = Math.max(0, S.law.jail.biz - 1); return J({resp: 7, tens: 8}, 'Réchaud confisqué. La coursive entière tape sur les barreaux pour toi.'); }]]}),
  () => ({e: '✉️', title: 'Une lettre de Kévin', x: 'Une enveloppe, une écriture d’enfant. « Je sais pas si tu te souviens de moi. J’étais client. J’ai arrêté. 41 jours. Tiens bon. »', ch: [['Lui répondre', '', () => J({happy: 9, stress: -6}, 'Trois brouillons, une phrase gardée : « Toi aussi. »')], ['La garder sans répondre', '', () => J({happy: 4}, 'Elle est encore dans ta poche.')]]}),
  () => ({e: '🔥', title: 'Mutinerie', x: 'Le menu du soir est du chou, pour la quatorzième fois. Le bâtiment B explose de colère.', ch: [
    ['Prendre la tête du mouvement', 'Quitte ou double', () => { if (chance(0.5)) return J({resp: 18, tens: 10}, 'Le chou est banni. Tu es une légende.'); S.law.prison += 2; return J({resp: 11, tens: 14, health: -8}, 'Le chou reste. Toi aussi : +2 mois.'); }], ['Calmer tout le monde', '', () => { if (S.law.prison > 2) S.law.prison--; return J({resp: -5, tens: -15}, 'Le directeur te remercie : un mois de moins.'); }], ['Te cacher sous ton lit', '', () => J({stress: 5}, 'Vue imprenable sur les moutons.')]]}),
  () => ({e: '🕊️', title: 'Libération conditionnelle ?', x: 'La juge d’application des peines tourne les pages. « Qu’est-ce que vous ferez, dehors ? »', ch: [
    ['Répondre la vérité', '', () => { if (chance(S.law.jail.tens < 42 ? 0.6 : 0.28)) { const r = Math.max(1, Math.round(S.law.prison * 0.3)); S.law.prison = Math.max(1, S.law.prison - r); return J({happy: 10}, '« Au moins, vous ne me mentez pas. » ' + r + ' mois de moins.'); } return J({happy: -6}, 'Elle a déjà entendu ça ce matin. Deux fois.'); }],
    ['Montrer un vrai projet', S.edu.done.bac || S.edu.done.educ || S.edu.done.bts ? '' : '!Il te faudrait un diplôme', () => { const r = Math.max(2, Math.round(S.law.prison * 0.45)); S.law.prison = Math.max(1, S.law.prison - r); return J({happy: 12}, 'Elle relit le diplôme deux fois. ' + r + ' mois de moins.'); }]]}),
  () => ({e: '🐀', title: 'Une rumeur circule', x: 'On raconte que tu parles aux gardiens. Dans la cour, les conversations s’arrêtent quand tu arrives.', ch: [
    ['Trouver qui a lancé ça', '', () => chance(0.5) ? J({resp: 10, tens: 4}, 'C’était le type du yaourt.') : J({resp: -6, tens: 10, health: -9}, 'Mauvaise personne. Mauvaise soirée.')], ['Tournée générale de pâtes', S.law.jail.stash < 150 ? '!Il te faut 150 € de côté' : '', () => J({st: -150, resp: 4, tens: -14}, 'Difficile d’en vouloir à quelqu’un la bouche pleine.')], ['Laisser dire', '', () => J({tens: 11}, 'Le silence, c’est pesant.')]]}),
  () => ({e: '👩‍⚖️', title: 'La visite de Vasseur', x: 'La commandante s’assoit, pose deux cafés. « Je ne viens pas pour le dossier. Je viens voir si vous tenez. »', ch: [
    ['Boire le café', '', () => J({happy: 3, stress: -4, dos: -4}, 'Vous parlez de son fils, qui veut être rappeur. Elle est inquiète.')], ['Lui dire que ça va', '', () => J({stress: 3}, 'Elle hoche la tête. Elle laisse le café.')], ['« Je n’ai rien à vous dire »', '', () => J({resp: 4}, '« Je sais. » Elle finit le sien.')]]}),
  () => ({e: '🐈', title: 'Le chat du bâtiment B', x: 'Un chat passe entre les barreaux tous les soirs, à 21 h pile. Personne ne sait d’où il vient. Il sort quand il veut, lui.', ch: [
    ['Partager ton thon', '', () => J({happy: 7, stress: -5}, 'Il a dormi sur tes pieds. Meilleure nuit depuis des mois.')], ['Lui confier un petit mot pour dehors', '', () => { S.law.jail.tel = 1; return chance(0.6) ? J({resp: 6, happy: 3}, 'Le mot est arrivé. Avec des traces de thon, mais il est arrivé.') : J({tens: 5}, 'Il l’a livré au directeur. C’est son chat.'); }], ['Le caresser sans rien demander', '', () => J({happy: 5, stress: -3}, 'Il ronronne en regardant la lune. Toi aussi, un peu.')]]}),
  () => ({e: '🃏', title: 'Tournoi de belote', x: 'Le bâtiment A défie le bâtiment B. À gagner : une radio. À perdre : la face.', ch: [
    ['Jouer proprement', '', () => chance(0.4 + S.malin / 300) ? J({resp: 9, happy: 7}, 'Capot, à la dernière. La radio ne capte qu’une station de jazz. Tant pis.') : J({resp: -2, happy: 2}, 'Battus de dix points par deux retraités.')], ['Tricher', '', () => chance(0.5) ? J({resp: 6, malin: 1}, 'Personne n’a vu le cinquième as.') : J({resp: -9, tens: 11, health: -5}, 'Tout le monde a vu le cinquième as.')], ['Compter les points', '', () => J({tens: -6, malin: 0.5}, 'Un arbitre respecté des deux bâtiments. C’est rare.')]]}),
  () => ({e: '🧺', title: 'La buanderie recrute', x: 'Un poste se libère au linge. C’est chaud, c’est humide, et le camion passe deux fois par semaine.', ch: [
    ['Prendre le poste', '', () => J({st: Math.round(inf(180)), esc: 9, tens: -3}, 'Tu plies quatre cents draps par jour. Et tu connais l’heure du camion.')], ['Le laisser à <ton codétenu/ta codétenue>', '', () => J({co: 14}, 'Tes chaussettes n’ont jamais été aussi douces.')], ['Refuser', '', () => J({resp: 2}, 'Tu gardes ta matinée. Pour quoi faire, bonne question.')]]}),
  () => ({e: '🌙', title: 'Le nouveau', x: S.g === 'f' ? 'Une fille de 18 ans arrive en face. Première nuit. On l’entend pleurer en essayant de ne pas faire de bruit.' : 'Un gars de 18 ans arrive en face. Première nuit. On l’entend pleurer en essayant de ne pas faire de bruit.', ch: [
    ['Lui parler à travers la porte', '', () => J({happy: 6, tens: -4, resp: 3}, 'Vous avez parlé de foot, de sa mère et du chou. Il est sorti dans quatre mois, et il ne revient pas.'.replace('Il est sorti', S.g === 'f' ? 'Elle est sortie' : 'Il est sorti').replace('et il ne', S.g === 'f' ? 'et elle ne' : 'et il ne'))], ['Lui offrir une assiette de pâtes', S.law.jail.biz ? '' : '!Il te faut un réchaud', () => J({happy: 7, resp: 6}, 'Une assiette, une chaise, et le règlement intérieur expliqué en vrai.')], ['Faire semblant de dormir', '', () => J({happy: -7, stress: 5}, 'Tu n’as pas dormi non plus.')]]}),
  () => ({e: '📺', title: 'La finale', x: 'Finale à la télé, 89ᵉ minute, un partout. L’antenne lâche. Tout l’étage hurle en même temps.', ch: [
    ['Réparer avec une fourchette', 'Quitte ou double', () => chance(0.55) ? J({resp: 13, happy: 8}, 'L’image revient pile sur le but. Tu as une place réservée au premier rang, à vie.') : J({health: -8, resp: 3}, 'Tu as pris le courant, eux ont pris les prolongations. À la radio.')], ['Commenter le match de mémoire', '', () => J({happy: 6, tens: -7}, 'Tu inventes un but à la 94ᵉ. Personne ne vérifie. Tout le monde pleure.')], ['Aller lire', '', () => J({malin: 1.2, stress: -2}, 'Le seul couloir calme de France.')]]}),
  () => S.mum.alive ? ({e: '🍲', title: 'Le colis de ta mère', x: 'Ta mère a envoyé de quoi nourrir l’étage. Le règlement autorise cinq kilos. Elle en a mis dix-neuf.', ch: [
    ['Tout partager', '', () => J({resp: 9, tens: -14, happy: 6, mum: 5}, 'Même le gardien a demandé la recette. Elle l’a envoyée, recommandée.')], ['Garder les gâteaux pour toi', '', () => J({happy: 8, tens: 4}, 'Tu as mangé un gâteau par jour pendant onze jours. En cachette.')], ['L’appeler pour la remercier', '', () => J({mum: 9, happy: 5}, '« T’as bien réchauffé les lasagnes ? » Oui, maman.')]]}) : null,
  () => ({e: '✏️', title: 'Tatouage', x: 'Le type du yaourt tatoue. Il dit qu’il a fait un stage. Il montre un dauphin. C’était peut-être un cheval.', ch: [
    ['Un petit truc discret', '', () => chance(0.5) ? J({resp: 5, happy: 4}, 'C’est réussi. Enfin, c’est droit.') : J({health: -5, happy: -3}, 'C’est écrit « MAMMAN ». Avec trois M.')], ['Le nom de {me} en gothique', '', () => J({resp: 8, health: -4}, 'Au moins, tu n’oublieras pas ton prénom.')], ['Passer ton tour', '', () => J({malin: 0.6}, 'Trois jours après, son client au dauphin s’est mis à boiter. Aucun rapport, il paraît.')]]}),
  () => ({e: '📖', title: 'L’atelier', x: 'On cherche quelqu’un pour animer l’atelier cuisine. Le dernier chef est sorti. Par la porte, lui.', ch: [['Accepter', 'Bien vu par la juge', () => { if (S.law.prison > 2 && chance(0.55)) S.law.prison--; return J({malin: 2, happy: 6, tens: -6}, 'Ton gratin fait l’unanimité. Le directeur en a repris.'); }], ['Pas ton truc', '', () => J({resp: 2}, 'Tu gardes tes recettes secrètes.')]]})
];
function jailMonth() {
  const L = S.law; startJail(); const j = L.jail; L.prison--;
  if (j.biz) j.stash += Math.round(inf(190) * j.biz * (0.6 + j.resp / 100));
  j.tens = clamp(j.tens + rnd(-6, 5) - (j.prot ? 5 : 0)); j.codet.rel = clamp(j.codet.rel - 1); j.tel = 0;
  S.dos = clamp(S.dos - 2); S.heat = clamp(S.heat - 6 + (S.net ? 2 : 0));
  if (L.prison <= 0) { L.prison = 0; freeModal(); return; }
  if (chance(0.56) && !Q.some(q => q.big)) {
    // chaque histoire passe une fois avant de revenir
    j.vu = j.vu || []; if (j.vu.length >= JEV.length - 1) j.vu = j.vu.slice(-3); const e0 = shuf(JEV.map((_, i) => i).filter(i => !j.vu.includes(i))).map(i => [i, JEV[i]()]).find(x => x[1]); if (!e0) return; j.vu.push(e0[0]); const e = e0[1]; pushModal({id: 'jail', e: e.e, cat: 'loi', title: e.title, text: '<p>' + ME(e.x) + '</p>', choices: e.ch.map(([l2, s, f]) => ({l: ME(l2), s: s[0] === '!' ? '' : s, dis: s[0] === '!' ? s.slice(1) : false, f}))}); }
  else if (j.tens > 76 && !j.prot && chance(0.35)) pushModal({e: '🌑', cat: 'loi', title: 'On t’attend dans le couloir', text: '<p>Trois ombres, une ampoule qui clignote, et personne pour te couvrir.</p>', choices: [{l: 'Avancer', s: riskTxt(0.045), f: () => riskDie(0.045, 'Une bagarre en prison a mal fini.', J({health: -17, resp: 13, tens: -25}, 'Tu tiens debout. À peine. Mais debout.'))}, {l: 'Appeler les gardiens', s: 'Sans danger, respect −', f: () => J({resp: -16, tens: -20}, 'Une semaine à l’isolement. Au moins, c’est calme.')}]});
}
function freeModal() {
  const j = S.law.jail; S.law.jail = null; S.sale += j.stash; logm('🔓 Sortie de prison.'); if (S.job) { S.job.rank = Math.max(1, S.job.rank); }
  pushModal({e: '🔓', cat: 'loi', big: true, title: 'La porte s’ouvre', text: `<div class="uscene">${gateScene()}</div><p>Un sac plastique, un ticket de bus${j.stash ? ' et ' + fmt(j.stash) + ' gagnés avec tes pâtes' : ''}. ${S.mum.alive ? 'Au bout du parking, ta mère fait de grands signes, comme si tu pouvais ne pas la voir.' : 'Il n’y a personne au bout du parking.'}</p>`, choices: [
    {l: S.net ? 'Reprendre les affaires' : S.job ? 'Retourner voir le boss' : 'Respirer un grand coup', f: () => ok('Le premier café dehors est tiède. C’est le meilleur de ta vie.', {happy: 14, stress: -10, mum: 6})},
    ...(S.net || S.job ? [{l: 'Et si c’était fini ?', s: 'Voir comment sortir du milieu', f: () => rangeModal()}] : [])]});
}

// ---------- Contrat sur ta tête, dettes ----------
function hitModal() {
  const f = force(), c1 = inf(3000 + S.grade * 5000), pc = inf(15000 + S.grade * 32000), d = clamp(0.085 - f / 1100, 0.01, 0.085);
  return {e: '🎯', cat: 'loi', big: true, title: 'On te cherche', text: '<p>Une moto passe et repasse devant chez toi. Moteur coupé à la troisième fois. Il va falloir décider vite.</p>', choices: [
    {l: 'Te planquer à la campagne', s: fmt(c1) + ' · sans danger', dis: poor(c1), f: () => { pay(c1); return ok('Dix jours avec des chèvres. Elles, au moins, ne posent pas de questions.', {stress: 7}); }},
    {l: 'Compter sur tes gars', s: riskTxt(d), f: () => riskDie(d, 'Règlement de comptes, un mardi soir, devant chez toi.', ok('Ils tombent sur tes gars et repartent à pied. En chaussettes.', {resp: 12, stress: 11, heat: 7}))},
    {l: 'Payer pour qu’on t’oublie', s: fmt(pc), dis: poor(pc), f: () => { pay(pc); S.law.hit = 0; return ok('Le contrat est déchiré devant toi. Tu gardes les morceaux.', {stress: -10}); }},
    {l: 'Appeler Vasseur', s: 'Sans danger, mais ça se saura', f: () => ok('Deux agents dorment dans ton canapé. L’un d’eux ronfle.', {dos: S.net || S.job ? 13 : 0, resp: -10, stress: 4})}]};
}
function debtMonth() {
  const d = S.debt; d.a = Math.round(d.a * 1.035); d.t++; if (S.law.prison > 0) return;
  if (d.t % 5 === 0) pushModal({e: SUPS[d.who].e, cat: 'came', title: 'La dette', text: `<p>${esc(SUPS[d.who].n)} : « On ne va pas se fâcher pour <b>${fmt(d.a)}</b>. Si ? »</p>`, choices: [
    {l: 'Tout rembourser', s: fmt(d.a), dis: poor(d.a), f: () => { pay(d.a); S.debt = null; S.sup[d.who].rel = clamp(S.sup[d.who].rel + 18); logm('💸 Dette soldée.'); return ok('Une poignée de main, un baise-main, et la paix.', {stress: -8, resp: 12}); }},
    {l: 'Verser un quart', s: fmt(d.a / 4), dis: poor(d.a / 4), f: () => { const a = d.a / 4; pay(a); d.a -= a; return '« C’est un début. »'; }},
    {l: 'Demander du temps', s: '+8 %', f: () => { d.a = Math.round(d.a * 1.08); S.sup[d.who].rel = clamp(S.sup[d.who].rel - 9); return ok('Le temps, c’est de l’argent. Le tien, surtout.', {stress: 6}); }},
    {l: 'Refuser de payer', s: 'Contrat sur ta tête', f: () => { S.debt = null; S.sup[d.who].rel = 22; S.sup[d.who].off = 14; S.law.hit = 10; return ok('Elle repose sa tasse. Très, très doucement.', {resp: 14, stress: 12}); }}]});
}

// ---------- Se ranger ----------
function leaveMil() {
  let t = 'La page est tournée.';
  if (S.net) { t = S.net.crew.length ? 'Ton équipe se disperse.' : 'Les chaises sont repliées.'; for (const x of myQ()) S.q[x] = chance(0.5) ? cityGang(x.split(':')[0]) : null; for (const k in S.net.fronts) S.cash += FRONTS[k].p * S.net.fronts[k] * 0.35 * S.eco.infl; }
  S.net = null; if (S.job) closeJob(); S.fv = null; for (const k of GKEYS) { S.gangs[k].war = S.gangs[k].ally = false; } S.law.rip = S.law.elu = false; S.flags.range = 1; S.flags.rangeT = S.t; S.clean = 0; S.flags.pacte = null; ach('range'); logm('🌅 Tu quittes le milieu.'); return t;
}
act('ranger', {l: 'Te ranger pour de bon', d: 'Quitter le milieu : plusieurs portes, aucune facile', menu: true, max: 99, jail: true, ok: () => S.net || S.job ? true : 'Tu es déjà rangé', f: () => rangeModal()});
function rangeModal() {
  const price = inf(S.net ? [1200, 6000, 25000, 90000, 260000, 800000, 2500000][S.grade] : 900 + S.job.rank * 2600), heir = S.net ? S.net.crew.slice().sort((a, b) => b.loy - a.loy)[0] : null;
  return {e: '🌅', cat: 'loi', title: 'Se ranger', text: `<p>${S.net ? 'Tu perds tes terrains, tes quartiers et ton équipe. Tes façades sont revendues au tiers de leur prix.' : 'Tu rends ta chaise, ta casquette et ta place.'} Tu gardes ton argent.${S.law.trial ? ' Ton procès aura quand même lieu, sauf si tu parles.' : ''}</p>`, choices: [
    {l: 'Payer ta sortie', s: fmt(price) + ' · propre, sans rancune', dis: poor(price), f: () => { pay(price); const t = leaveMil(); S.law.hit = 0; return ok('Une dernière poignée de main. ' + t, {stress: -16, happy: 12, mum: 14}); }},
    ...(S.net ? [{l: 'Passer la main à ' + (heir ? first(heir) : 'quelqu’un'), s: heir ? 'Avec une belle enveloppe d’adieu' : '', dis: !heir ? 'Tu n’as pas d’équipe' : heir.loy < 62 ? 'Pas assez loyal (' + Math.round(heir.loy) + '/62)' : false, f: () => { const v = Math.round(netValue() * 0.35), nm = first(heir); leaveMil(); S.law.hit = 0; return ok(nm + ' reprend la maison. Il manque une chaise, mais pas la tienne : on l’a encadrée.', {sale: v, stress: -13, happy: 10, mum: 14}); }}] : []),
    {l: 'Tout raconter à Vasseur', s: 'Dossier effacé, contrat sur ta tête', dis: S.law.prison > 0 ? 'Trop tard, tu es déjà condamné' : false, f: () => snitch()},
    {l: 'Disparaître sans un mot', s: 'Gratuit · ' + Math.round((0.22 + S.grade * 0.09) * 100) + ' % de risque qu’on te cherche', f: () => { const p = 0.22 + S.grade * 0.09, t = leaveMil(); if (chance(p)) { S.law.hit = 7; return ok('Nouveau numéro. ' + t + ' Mais une moto passe un peu trop souvent.', {stress: 11, mum: 8}); } return ok('Nouveau numéro, et personne ne rappelle. ' + t, {stress: -7, happy: 6, mum: 12}); }},
    {l: 'Pas encore'}]};
}
