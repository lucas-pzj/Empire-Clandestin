'use strict';
// ===================== MONTER EN GRADE : coups d'éclat, épreuve, piston. Le même fichier dans tous les Empire =====================
// Plus aucun mois d'attente. Dès que tu as le niveau, tu passes l'épreuve. Les coups d'éclat et le piston sont facultatifs : ils aident.
// Raté : le patron te charrie, ta note chute, ou le rival prend la place (et te gêne tant que tu ne l'as pas reprise). Un seul grade par tour.
const mkMonter = H0 => {
  const TX = window.MTX, H = Object.assign({why: () => '', rel: null, bon: () => 0, ex: null}, H0), cl = (v, a, b) => Math.max(a, Math.min(b, v)), rd = () => Math.random(), ri = (a, b) => a + Math.floor(rd() * (b - a + 1));
  const val = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } }, es = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const hsh = s => { let h = 7; for (const c of String(s)) h = h * 31 + c.charCodeAt(0) | 0; return h >>> 0; };
  const D = () => TX[H.k()], ge = () => TX.gens[H.k()], riv = () => val(H.riv, 0) || {n: ge().r[0], g: ge().r[1], d: ge().r[2]}, men = () => val(H.men, 0) || {n: ge().m[0], g: ge().m[1], d: ge().m[2]};
  // qui débarque dans les scènes : quelqu'un de la partie, sinon un prénom qui ne change pas
  const pk0 = (L, x) => L[hsh(H.id() + x) % L.length], prop = o => { const n = String(o.b || o.n || '').trim(); return n ? {n: n.split(' ')[0], g: o.g === 'f' ? 'f' : 'h', o} : null; };
  const pris = () => [val(() => riv().n, ''), val(() => men().n, '')];
  const pot = () => { const L = (val(H.pots, []) || []).filter(o => o && !o.dead && (o.n || o.b)).map(prop).filter(o => o && !pris().includes(o.n)).sort((a, b) => (b.o.rel || b.o.loy || 0) - (a.o.rel || a.o.loy || 0)); if (L[0]) return L[0]; const d = pk0(['Sofiane|h', 'Inès|f', 'Bastien|h', 'Awa|f'], 'p').split('|'); return {n: d[0], g: d[1]}; };
  const fam = () => { const o = val(H.fam, 0); const q = o && prop(o); if (q) return q; const d = pk0(['Yanis|h', 'Lina|f', 'Noé|h', 'Salomé|f'], 'f').split('|'); return {n: d[0], g: d[1]}; };
  const T = s => String(s).replace(/\[([^\[\]\/]*)\/([^\[\]]*)\]/g, (_, a, b) => riv().g === 'f' ? b : a).replace(/‹([^‹›\/]*)\/([^‹›]*)›/g, (_, a, b) => pot().g === 'f' ? b : a).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, a, b) => H.g() === 'f' ? b : a).replace(/\b([dD])e \{([RMPF])\}/g, (z, d, k) => /^[AEIOUÉÈÊÎÔ]/.test({R: riv, M: men, P: pot, F: fam}[k]().n) ? d + '’{' + k + '}' : z).replace(/\{R\}/g, () => riv().n).replace(/\{M\}/g, () => men().n).replace(/\{P\}/g, () => pot().n).replace(/\{F\}/g, () => fam().n);
  // ce qui te suit toute la partie : exploits, surnom, atouts, et ce qui doit revenir
  const rac = () => { const r = H.root(); let o = r.mtx; if (!o || typeof o !== 'object' || !Array.isArray(o.ex)) o = r.mtx = {ex: [], b: {}, ec: [], lo: [], n: '', np: -1}; return o; }, vu = () => { const r = val(H.root, 0); return r && r.mtx && r.mtx.ex && r.mtx.ex.length ? r.mtx : null; };
  const sc = (id, k) => { const [a, b] = id.split(':'); return id[0] === 'c' && !id.includes('-') ? TX.gc[+id.slice(1)] : ((TX[k || H.k()] || {c: []}).c[+id.split('-')[0]] || [])[+id.split('-')[1]]; };
  const maj = s => s.charAt(0).toUpperCase() + s.slice(1), on = () => !!val(H.on, 0) && !!H.box();
  // l'état vit dans le poste lui-même : nouveau grade ou nouveau poste, on repart de zéro
  const st = () => { const b = H.box(), g = H.cle ? H.cle() : H.g0(); let m = b.mt; if (!m || typeof m !== 'object' || m.g !== g) { const up = m && m.g != null; m = b.mt = {g, ok: [], tr: {}, pi: 0, rv: 0, te: null, adm: 0, nt: 0, tp: up ? H.t() : null, du: m && m.du || null, gr: m && m.gr || 0}; } return m; };
  const haut = () => { const n = Math.max(1, H.n()), g = H.g0(); return cl(Math.floor(g / n * 3), 0, 2); };
  // trois coups par grade, d'abord ceux que tu n'as jamais faits. Un seul en plusieurs temps, un seul louche
  const liste = () => { const m = st(); if (!Array.isArray(m.L) || m.L.some(k => !sc(k))) { const h = haut(), kk = H.k(), g = H.g0(), z = k => hsh(H.id() + kk + g + 'x' + k), fait = new Set((vu() || {ex: []}).ex.filter(e => e.k === kk).map(e => e.i)), C = D().c[h].map((_, i) => h + '-' + i), L = m.ok.filter(k => sc(k)).slice(0, 3);
      if (kk !== 'cla' && kk !== 'mil' && g % 2) C.push('c' + z('c') % TX.gc.length); C.sort((a, b) => fait.has(a) - fait.has(b) || z(a) - z(b)); const ty = k => { const o = sc(k)[5] || {}; return o.e ? 'e' : o.lo ? 'l' : ''; };
      for (const tour of [1, 0]) for (const k of C) if (L.length < 3 && !L.includes(k) && (!tour || !ty(k) || !L.some(q => ty(q) === ty(k)))) L.push(k); m.L = L; } return m.L.map(k => [k, sc(k)]); };
  const rep = () => { const i = hsh(H.id() + H.g0()) % TX.rep.length; return ['rep', TX.rep[i]]; };
  // l'aide pour l'épreuve : jamais obligatoire. +8 % par coup et pour le piston, −10 % tant que le rival tient ta place
  const PLUS = 0.08, MOINS = 0.1, faits = () => Math.min(3, st().ok.length), aide = () => { const m = st(); return PLUS * (faits() + (m.pi ? 1 : 0)) - (m.rv ? MOINS : 0); }, pc = v => (v < 0 ? '−' : '+') + Math.abs(Math.round(v * 100)) + ' %';
  const venu = () => st().tp != null && st().tp === H.t(), top = () => !H.next();
  // ce qui manque encore pour l'épreuve : '' si la porte est ouverte
  const faut = () => { const m = st(); return top() ? 'Tu es tout en haut' : H.why() || (venu() ? 'Un seul grade à la fois : laisse passer un tour' : m.te === H.t() && !m.adm ? 'On vient de te dire non. Reviens au prochain tour' : ''); };
  const pret = () => on() && !top() && !faut();

  // ---------- Les chances ----------
  const STN = {s: 'Ton savoir-faire', p: 'Ta note', r: 'Tes relations', x: 'Pile ou face'};
  const stat = k => cl(k === 's' ? val(H.sk, 50) : k === 'r' ? val(H.rel || H.perf, 50) : val(H.perf, 50), 0, 100);
  const need = () => 12 + 52 * cl(H.g0() / Math.max(1, H.n()), 0, 1);
  const at = k => { const r = vu(); return r ? Math.min(10, r.b[k] || 0) / 100 : 0; };
  const chance = (k, b0) => { const b = (b0 || 0) + at(k); return ch0(k, b); }, ch0 = (k, b) => k === 'x' ? cl(0.5 + (b || 0), 0.1, 0.9) : cl((k === 's' ? 0.6 + (stat(k) - need()) / 110 : 0.6 + (stat(k) - 52) / 120) + (b || 0), 0.18, 0.93);
  const mot = p => p > 0.76 ? 'bien parti' : p > 0.58 ? 'ça se tente' : p > 0.42 ? 'une chance sur deux' : 'mal engagé';
  const eff = o => { const L = []; for (const [k, n, f] of [['perf', 'ta note', H.addP], ['rel', 'relations', H.addR], ['sk', 'savoir-faire', H.addS]]) if (o[k] && f) { const d = Math.round(f(o[k])); if (d) L.push(n + ' ' + (d > 0 ? '+' : '−') + Math.abs(d)); } const r = {}; for (const k of ['stress', 'moral', 'cash']) if (o[k]) r[k] = o[k]; const z = Object.keys(r).length ? String(H.fx(r) || '').replace(/<[^>]+>/g, '').trim().replace(/^\(|\)$/g, '') : ''; if (z) L.push(z); return L.length ? `<p class="mtfx">${L.join(' · ')}</p>` : ''; };
  const box = (t, x, c, o) => H.modal(Object.assign({t: T(t), x, c}, o || {}));
  const chx = (L, b, f) => L.map(q => ({l: T(q[0]), s: q[1] === 'x' ? 'Pile ou face. Ça rapporte double, ça coûte double' : STN[q[1]] + ' : ' + mot(chance(q[1], b)), f: () => f(q)}));

  // ---------- Un coup d'éclat ----------
  const cartable = k => { const m = st(); return m.ok.includes(k) ? 'Réussi' : m.tr[k] === H.t() ? 'Raté. Tu pourras retenter au prochain tour' : ''; };
  const TYP = d => { const o = d[5] || {}; return o.e ? 'En ' + (o.e.length + 1) + ' temps, et la pression monte' : o.lo ? 'Louche : plus facile, mais ça peut revenir' : o.pe === 'P' ? T('Avec {P}') : o.pe === 'F' ? T('Avec {F}') : o.pe === 'R' ? T('Contre {R}') : 'Coup d’éclat'; };
  const ATN = {s: 'La main sûre', p: 'Le sérieux', r: 'Le carnet d’adresses', x: 'Le culot'};
  // l'exploit entre dans l'album : surnom, atout gardé à vie, et peut-être un retour plus tard
  function grave(k, d, q) {
    const r = rac(), o = d[5] || {}, kk = H.k(), p = haut() * 2 + (o.e ? 2 : 0) + (o.lo ? 1 : 0) + (q === 'x' ? 1 : 0), e = r.ex.find(e => e.i === k && e.k === kk), L = [];
    if (e) e.c = (e.c || 1) + 1; else r.ex.push({i: k, k: kk, t: T(d[0]), n: o.n || '', w: val(H.now, '') || '', a: q});
    if (o.n && p >= r.np && r.n !== o.n) { r.n = o.n; r.np = p; L.push(`Ton surnom, maintenant : <b>« ${es(o.n)} »</b>`); }
    if ((r.b[q] || 0) < 10) { r.b[q] = (r.b[q] || 0) + 1; L.push(`${ATN[q]} : +1 % de chances, pour toute la partie`); }
    const w = o.pe === 'P' ? pot().o : o.pe === 'F' ? fam().o : null; if (w) for (const c of ['rel', 'loy']) if (typeof w[c] === 'number') { w[c] = cl(w[c] + 5); break; }
    const s = H.pas || 1; if (o.lo && rd() < 0.5) r.lo.push({i: k, k: kk, t: H.t() + ri(2, 5) * s}); if (o.n && r.ec.length < 3 && rd() < 0.45) r.ec.push({i: k, k: kk, t: H.t() + ri(3, 9) * s, e: ri(0, TX.echo.length - 1)});
    return L.length ? `<p class="mtgr">${L.join('<br>')}</p>` : '';
  }
  function coup(k, d) {
    const m = st(), o = d[5] || {}, E = [[d[1], d[2]]].concat(o.e || []), b = o.lo ? 0.15 : 0; let err = 0;
    const fin = q => {
      const x = q[1] === 'x' ? 2 : 1, f = E.length > 1 ? 1.5 : 1, win = E.length === 1 ? !err : !err || err === 1 && (E.length > 2 || rd() < 0.5);
      if (!win) return box('Raté', `<p>${T(d[4])}</p>${eff({perf: -4 * x, stress: 4 * x})}`, [{l: 'Retour', f: () => fiche()}, {l: 'Fermer'}], {bad: 1});
      let gr = ''; if (k === 'rep') m.rv = 0; else { m.ok.push(k); gr = grave(k, d, q[1]); }
      return box(k === 'rep' ? 'Ta place est à toi' : 'Coup d’éclat', `<p>${T(d[3])}</p>${eff({perf: 5 * x * f, sk: 1.5 * x * f, rel: 2 * x * f, moral: 4, stress: 2})}${gr}`, [...(pret() ? [{l: 'Passer l’épreuve tout de suite', f: () => epreuve()}] : []), {l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}], {top: 1});
    };
    const pas = (i, ok) => { const e = E[i], pt = E.length > 1 ? `<p class="mtp">${E.map((_, n) => n < i ? '●' : n === i ? '◉' : '○').join(' ')}</p>` : '', dit = i ? `<p><b>${ok ? ['Ça tient.', 'Jusqu’ici, tout va bien.', 'Bien joué. Mais ce n’est pas fini.'][(i + H.t()) % 3] : ['Ça tangue.', 'Aïe. Il reste une chance.', 'Ça se voit un peu.'][(i + H.t()) % 3]}</b></p>` : '';
      const C = chx(e[1], b - i * 0.03, q => { m.tr[k] = H.t(); const w = rd() < chance(q[1], b - i * 0.03); if (!w) err++; return i + 1 < E.length ? pas(i + 1, w) : fin(q); });
      return box(d[0], `${pt}${dit}<p>${T(e[0])}</p>${o.lo && !i ? '<p class="mtfx">Louche : tes chances montent, mais ça peut te retomber dessus.</p>' : ''}`, i ? C : C.concat([{l: 'Pas maintenant'}])); };
    return pas(0);
  }

  // ---------- Ce qui revient plus tard ----------
  function retombe(x) {
    const d = sc(x.i, x.k), a = Math.round(val(H.pay, 1500) * 1.2 / 10) * 10; if (!d || !d[5] || !d[5].lo) return null;
    return box('Ça te retombe dessus', `<p>${T(d[5].lo)}</p>`, [{l: 'Assumer, sans chercher d’excuse', s: 'Ta note baisse, mais on te respecte', f: () => box('C’est dit', `<p>Tu as tout raconté, dans l’ordre. Il y a eu un silence, puis quelqu’un a fermé le dossier. Pas brutalement.</p>${eff({perf: -8, rel: 4, stress: 3})}`, [{l: 'Continuer'}])},
      {l: 'Réparer de ta poche', s: H.fmt(a), dis: H.cash() < a ? 'Tu n’as pas de quoi' : '', f: () => box('Réparé', `<p>Tout le monde a été remboursé. On t’a même rendu la monnaie, en pièces, une par une, en te regardant.</p>${eff({cash: -a})}`, [{l: 'Continuer'}])},
      {l: 'Nier en bloc', s: 'Pile ou face. Si ça rate, ça fait mal', f: () => { const w = rd() < chance('x', 0); return w ? box('Ils ont laissé tomber', `<p>Tu as dit « non » onze fois. À la onzième, ils ont eu l’air fatigués. Toi aussi, mais tu l’as caché.</p>${eff({stress: 5})}`, [{l: 'Respirer'}]) : box('Ils avaient une preuve', `<p>Ils t’ont laissé finir ta phrase. Puis ils ont posé la preuve sur la table. Elle était dans la même pièce depuis le début.</p>${eff({perf: -18, moral: -6, stress: 9})}`, [{l: 'Encaisser'}], {bad: 1}); }}], {bad: 1});
  }
  function echo(x) {
    const d = sc(x.i, x.k), q = TX.echo[x.e % TX.echo.length]; if (!d || !d[5]) return null; const Z = s => T(s.replace(/\{T\}/g, d[0]).replace(/\{N\}/g, d[5].n));
    return box('On en parle encore', `<p>${Z(q[0])}</p>`, [{l: 'En rajouter un peu', s: 'Bon pour le moral', f: () => box('La légende grandit', `<p>${Z(q[1])}</p>${eff({moral: 7})}`, [{l: 'Continuer'}])}, {l: 'Dire comment c’était vraiment', s: 'Bon pour tes relations', f: () => box('Comme c’était', `<p>${Z(q[2])}</p>${eff({rel: 4, moral: 3})}`, [{l: 'Continuer'}])}], {top: 1});
  }
  // ---------- L'album ----------
  function album() {
    const r = vu(), NM = {ff: 'Fast-food', cla: 'La rue', pla: 'Le label', noc: 'La nuit', ban: 'La banque', mec: 'Le garage', sap: 'Les vêtements', agr: 'La ferme', piz: 'La pizza', imm: 'L’immobilier', mma: 'La salle', mil: 'L’armée'}; if (!r) return box('Tes exploits', '<p>L’album est vide. Il attend.</p>', [{l: 'Fermer'}]);
    const B = ['s', 'p', 'r', 'x'].filter(k => r.b[k]), K = [...new Set(r.ex.map(e => e.k))], tot = k => TX[k].c.reduce((s, L) => s + L.length, 0);
    return box('Tes exploits', `${r.n ? `<p>On t’appelle <b>« ${es(r.n)} »</b>.</p>` : ''}${B.length ? `<p class="mtgr">${B.map(k => `${ATN[k]} : +${Math.min(10, r.b[k])} %`).join('<br>')}</p>` : ''}${K.map(k => { const L = r.ex.filter(e => e.k === k); return `<p class="mtt"><b>${NM[k] || k}</b> : ${L.filter(e => e.i[0] !== 'c').length} sur ${tot(k)}</p><div class="mtal">${L.slice().reverse().map(e => `<span><b>${es(e.t)}</b><small>${es([e.n && '« ' + e.n + ' »', e.w, e.c > 1 && 'refait ' + (e.c - 1) + ' fois'].filter(Boolean).join(' · '))}</small></span>`).join('')}</div>`; }).join('')}`, [{l: 'Fermer'}], {top: 1});
  }
  const albBtn = () => { const r = vu(); return r ? `<button type="button" class="mtb mta" data-mt="${H.nom || 'm'}" data-mta="1">Tes exploits<small>${r.ex.length} dans l’album${r.n ? ', on t’appelle « ' + es(r.n) + ' »' : ''}</small></button>` : ''; };

  // ---------- Le piston ----------
  const pisNo = () => { const m = st(); return m.pi ? 'Déjà fait' : m.gr ? T('{M} ne te parle plus') : m.du ? T('Tu dois encore un service à {M}') : stat('r') < 45 ? 'Il te faut de meilleures relations (45)' : ''; };
  function piston() {
    const M = men(); return box('Un petit coup de pouce', `<p><b>${es(M.n)}</b>, ${es(M.d)}. ${T('« Je peux glisser un mot. Je ne demande rien. » Un temps. « Pour l’instant. »')}</p>`, [{l: 'Accepter', s: '+8 % de chances à l’épreuve. Mais tu devras un service', f: () => { const m = st(); if (pisNo()) return fiche(); m.pi = 1; m.du = {t: H.t() + ri(2, 4) * (H.pas || 1), i: ri(0, TX.dette.length - 1)}; return box('Le mot est passé', `<p>${T('{M} a passé un coup de fil de onze secondes. Dans le couloir, on te dit bonjour autrement.')}</p>${eff({rel: 2})}`, [{l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}], {top: 1}); }}, {l: 'Monter sans l’aide de personne', s: 'Et le dire très fort', f: () => box('Tout droit', `<p>${T('{M} a levé un sourcil. Le sourcil disait « on verra ».')}</p>${eff({moral: 3})}`, [{l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}])}]);
  }
  function dette() {
    const m = st(), d = TX.dette[m.du.i % TX.dette.length], a = Math.round(val(H.pay, 1500) * 0.6 / 10) * 10, fin = () => { m.du = null; };
    return box('Le service', `<p>${T(d[0])}</p><p>${T(d[1])}</p>`, [{l: T(d[2][0]), s: 'Fatigant, mais c’est réglé', f: () => { fin(); return box('Quittes', `<p>${T(d[2][1])}</p>${eff({rel: 6, stress: 10})}`, [{l: 'Continuer'}]); }}, {l: 'Payer quelqu’un pour le faire', s: H.fmt(a), dis: H.cash() < a ? 'Tu n’as pas de quoi' : '', f: () => { fin(); return box('Réglé', `<p>${T('Ce n’était pas ce que {M} demandait. Mais c’est fait.')}</p>${eff({cash: -a})}`, [{l: 'Continuer'}]); }}, {l: 'Faire comme si tu n’avais pas entendu', s: 'Plus jamais de piston, à ce poste et aux suivants', f: () => { fin(); m.gr = 1; return box('On s’en souviendra', `<p>${T('{M} a repris sa phrase à voix basse, pour quelqu’un d’autre. Le lendemain, on te dit bonjour comme avant.')}</p>${eff({rel: -14, perf: -10})}`, [{l: 'Continuer'}], {bad: 1}); }}]);
  }

  // ---------- L'épreuve ----------
  function epreuve() {
    const m = st(); if (faut()) return fiche(); if (m.adm) return H.up(); const x0 = H.ex && H.ex(); if (x0) return x0;
    m.te = H.t(); const seul = ['cla', 'mil'].includes(H.k()), Q1 = D().q.slice(), tir = L => L.splice(Math.floor(rd() * L.length), 1)[0], qs = seul ? [tir(Q1), tir(Q1), tir(Q1)] : [tir(Q1), TX.gq[ri(0, TX.gq.length - 1)], tir(Q1)], b = aide() + val(H.bon, 0); let w = 0; H.save();
    const pas = i => { const q = qs[i]; return box(['Première question', 'Deuxième question', 'Dernière question'][i], `<p class="mtp">${[0, 1, 2].map(n => n < i ? '●' : n === i ? '◉' : '○').join(' ')}</p><p>${T(q[0])}</p>`, chx(q[1], b, c => { const ok = rd() < chance(c[1], b); if (ok) w++; return box(ok ? 'Ça passe' : 'Ça coince', `<p>${T(ok ? q[2] : q[3])}</p>`, [{l: i < 2 ? 'Question suivante' : 'Attendre le verdict', f: () => i < 2 ? pas(i + 1) : verdict(w)}], {bad: !ok}); })); };
    return pas(0);
  }
  function verdict(w) {
    const m = st(); if (w >= 2) { m.adm = 1; H.save(); return H.up(); }
    if (w === 0) { m.rv = 1; H.save(); return box('{R} a la place', `<p>${T('On t’a dit « on a beaucoup hésité ». On n’a pas beaucoup hésité. C’est <b>{R}</b> qui s’assoit dans le fauteuil. Et {R} est ton chef, pour l’instant.'.replace('ton chef', '[ton chef/ta cheffe]'))}</p><p>${T('Tu peux retenter au prochain tour. Mais tant que {R} tient la place, tu pars avec 10 % de chances en moins.')}</p>${eff({perf: -6, moral: -9, stress: 6})}`, [{l: 'Encaisser'}], {bad: 1}); }
    if (rd() < 0.5) return box('Le patron te charrie', `<p>${T('« Alors, {monsieur|madame} la grande promotion ? » Toute l’équipe s’y met. Quelqu’un a imprimé un faux badge : « Presque chef ». Tu l’as gardé. Retente au prochain tour.')}</p>${eff({moral: -2, rel: 2})}`, [{l: 'Rire, et noter les noms'}]);
    return box('Pas cette fois', `<p>${T('Une bonne réponse, et deux mauvaises. Ils ont noté les mauvaises. En haut, on te regarde d’un autre œil.')}</p>${eff({perf: -14, moral: -5})}`, [{l: 'Refermer la porte, doucement'}], {bad: 1});
  }

  // ---------- La fiche : où tu en es, et quoi faire ----------
  const lig = (k, t, s) => `<span class="mtl ${k ? 'k' : ''}"><i>${k ? '✓' : ''}</i><span><b>${es(t)}</b>${s ? `<small>${es(s)}</small>` : ''}</span></span>`;
  function html(sans) { // le résumé, à poser dans n'importe quel onglet
    if (!on() || top()) return ''; const m = st(), w = faut(), g = H.why();
    return `<div class="mtx"><p class="mtt">Prochain poste : <b>${es(H.next())}</b></p>${m.rv ? lig(0, T('Reprendre ta place à {R}'), T('Pas obligatoire, mais {R} te coûte 10 % de chances')) : ''}${lig(!g, 'Le niveau', g || 'Tu l’as')}${lig(m.adm, 'L’épreuve', m.adm ? 'Réussie. Le poste t’attend' : val(H.exT, 0) || 'Trois questions, il en faut deux')}${m.adm ? '' : lig(faits() || m.pi, `Coups de pouce : ${faits() + (m.pi ? 1 : 0)}`, aide() ? pc(aide()) + ' de chances à l’épreuve' + (m.pi ? T(', piston de {M} compris') : '') : 'Facultatif : +8 % de chances par coup d’éclat')}${sans ? '' : `<button type="button" class="mtb ${w ? '' : 'go'}" data-mt="${H.nom || 'm'}">${w ? 'Monter en grade' : m.adm ? 'Prendre le poste' : 'Passer l’épreuve'}<small>${es(w || 'La porte est ouverte')}</small></button>`}${sans ? '' : albBtn()}</div>`;
  }
  const btn = () => { if (!on() || top()) return ''; const w = faut(); return `<button type="button" class="mtb ${w ? '' : 'go'}" data-mt="${H.nom || 'm'}">Monter en grade<small>${es(w || 'La porte est ouverte')}</small></button>`; };
  function fiche() {
    if (!on()) return null; const m = st(); if (top()) return box('Tout en haut', '<p>Il n’y a plus de marche au-dessus. La vue est jolie.</p>', [{l: 'Regarder un moment'}]);
    const C = []; if (m.rv) { const r = rep(), n = cartable('rep'); C.push({l: T(r[1][0]), s: n || 'Facultatif : efface les 10 % en moins', dis: n, f: () => coup(r[0], r[1])}); }
    const w = faut(); if (!w) C.push({l: m.adm ? 'Prendre le poste' : 'Passer l’épreuve', s: m.adm ? 'Il est à toi' : val(H.exT, 0) || 'Trois questions. Il en faut deux', hot: 1, f: () => epreuve()});
    if (!m.adm) { for (const [k, d] of liste()) { const n = cartable(k); C.push({l: T(d[0]), s: TYP(d), dis: n, f: () => coup(k, d)}); } const p = pisNo(); C.push({l: T('Demander un piston à {M}'), s: '+8 % de chances, mais ça se paie', dis: p, f: () => piston()}); }
    if (vu()) C.push({l: 'Tes exploits', s: vu().ex.length + ' dans l’album', f: () => album()}); C.push({l: 'Fermer'}); return box('Monter en grade', html(1) + (w && !H.why() ? `<p>${es(w)}.</p>` : ''), C);
  }
  // à chaque tour : le mentor vient réclamer, ou on te dit que la porte est ouverte
  function tour() { if (!on()) return null; const m = st(); if (m.du && H.t() >= m.du.t) return dette(); const r = vu(); if (r) { for (const [L, f] of [[r.lo, retombe], [r.ec, echo]]) { const i = L.findIndex(x => H.t() >= x.t && x.k === H.k()); if (i >= 0) { const q = f(L.splice(i, 1)[0]); if (q) return q; } } } if (!m.nt && pret()) { m.nt = 1; return box('On t’attend là-haut', `<p>${T((faits() ? 'Tes coups d’éclat ont fait le tour de la maison.' : 'Tu as le niveau, et ça commence à se savoir.') + ' Une place se libère : <b>' + es(H.next()) + '</b>. {R} est aussi sur la liste.')}</p>`, [{l: 'Passer l’épreuve', s: val(H.exT, 0) || 'Trois questions. Il en faut deux', hot: 1, f: () => epreuve()}, ...(faits() < 3 ? [{l: 'Préparer le terrain d’abord', s: 'Facultatif : +8 % de chances par coup d’éclat', f: () => fiche()}] : []), {l: 'Pas ce tour-ci', s: 'La porte reste ouverte'}], {top: 1}); } return null; }
  return {html, btn, fiche, album, albBtn, coup, vu, sc, pot, fam, retombe, echo, tour, faut, pret, aide, faits, st, on, epreuve, verdict, liste, dette, chance, H};
};
// le bouton marche dans tous les jeux, sans rien changer à leur façon d'écouter les doigts
const MONTS = {};
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-mt]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const M = MONTS[b.dataset.mt]; if (!M || M.H.busy()) return; const f = b.dataset.mta ? M.album() : M.fiche(); if (f) M.H.open(f); }, true);
  const s = document.createElement('style'); s.textContent = '.mtx{display:grid;gap:9px;margin:10px 0}.mtx .mtt{margin:0}.mtl{display:flex;gap:10px;align-items:flex-start;text-align:left}.mtl>i{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid currentColor;opacity:.5;display:grid;place-items:center;font:700 12px/1 system-ui,sans-serif;font-style:normal;margin-top:1px}.mtl.k>i{opacity:1;background:#1f8a5b;border-color:#1f8a5b;color:#fff}.mtl b,.mtl small{display:block}.mtl small{opacity:.75;font-size:.86em;line-height:1.35}.mtb{font:inherit;margin-top:2px;font-weight:700;color:inherit;background:transparent;border:2px solid currentColor;border-radius:12px;padding:11px 14px;min-height:48px;width:100%;text-align:left;cursor:pointer}.mtb small{display:block;font-weight:400;opacity:.8;font-size:.86em}.mtb.go{background:#1f8a5b;border-color:#1f8a5b;color:#fff}.mtb:focus-visible{outline:3px solid #ffb454;outline-offset:2px}.mtfx{font-size:.9em;font-weight:700;opacity:.85;margin:8px 0 0}.mtgr{font-size:.92em;font-weight:600;border-top:1.5px dashed currentColor;padding-top:8px;margin:10px 0 0}.mtal{display:grid;gap:8px;margin:4px 0 12px}.mtal small,.mtal b{display:block}.mtal small{opacity:.75;font-size:.86em}.mta{border-style:dashed}.mtp{letter-spacing:4px;margin:0 0 6px}'; s.textContent += '.goal .mtb{margin-top:14px}'; document.head.appendChild(s);
}
