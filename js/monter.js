'use strict';
// ===================== MONTER EN GRADE : coups d'éclat, épreuve, piston. Le même fichier dans tous les Empire =====================
// Plus aucun mois d'attente. On ouvre la porte avec deux coups d'éclat (ou un coup et un piston), puis on passe l'épreuve.
// Raté : le patron te charrie, ta note chute, ou le rival prend la place. Un seul grade par tour.
const mkMonter = H0 => {
  const TX = window.MTX, H = Object.assign({why: () => '', rel: null, bon: () => 0, need: () => 2, ex: null}, H0), cl = (v, a, b) => Math.max(a, Math.min(b, v)), rd = () => Math.random(), ri = (a, b) => a + Math.floor(rd() * (b - a + 1));
  const val = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } }, es = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const hsh = s => { let h = 7; for (const c of String(s)) h = h * 31 + c.charCodeAt(0) | 0; return h >>> 0; };
  const D = () => TX[H.k()], ge = () => TX.gens[H.k()], riv = () => val(H.riv, 0) || {n: ge().r[0], g: ge().r[1], d: ge().r[2]}, men = () => val(H.men, 0) || {n: ge().m[0], g: ge().m[1], d: ge().m[2]};
  const T = s => { const R = riv(), M = men(); return String(s).replace(/\[([^\[\]\/]*)\/([^\[\]]*)\]/g, (_, a, b) => R.g === 'f' ? b : a).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, a, b) => H.g() === 'f' ? b : a).replace(/\{R\}/g, R.n).replace(/\{M\}/g, M.n); };
  const maj = s => s.charAt(0).toUpperCase() + s.slice(1), on = () => !!val(H.on, 0) && !!H.box();
  // l'état vit dans le poste lui-même : nouveau grade ou nouveau poste, on repart de zéro
  const st = () => { const b = H.box(), g = H.cle ? H.cle() : H.g0(); let m = b.mt; if (!m || typeof m !== 'object' || m.g !== g) { const up = m && m.g != null; m = b.mt = {g, ok: [], tr: {}, pi: 0, rv: 0, te: null, adm: 0, nt: 0, tp: up ? H.t() : null, du: m && m.du || null, gr: m && m.gr || 0}; } return m; };
  const haut = () => { const n = Math.max(1, H.n()), g = H.g0(); return cl(Math.floor(g / n * 3), 0, 2); };
  // trois coups par grade : deux du métier, un partagé (l'armée et la rue ont les leurs)
  const liste = () => { const P = D().c[haut()], g = H.g0(), s = hsh(H.id() + H.k()), n = P.length, seul = n > 3 || H.k() === 'cla' || H.k() === 'mil', L = [0, 1, 2].map(i => [haut() + '-' + (s + g + i) % n, P[(s + g + i) % n]]); if (!seul) { const i = (s + g) % TX.gc.length; L[2] = ['c' + i, TX.gc[i]]; } return L; };
  const rep = () => { const i = hsh(H.id() + H.g0()) % TX.rep.length; return ['rep', TX.rep[i]]; };
  const faits = () => { const m = st(); return Math.min(H.need(), m.ok.length + (m.pi ? 1 : 0)); }, coups = () => faits() >= H.need() && !st().rv;
  const venu = () => st().tp != null && st().tp === H.t(), top = () => !H.next();
  // ce qui manque encore pour l'épreuve : '' si la porte est ouverte
  const faut = () => { const m = st(); return top() ? 'Tu es tout en haut' : m.rv ? T('Reprends d’abord ta place à {R}') : faits() < H.need() ? `Encore ${H.need() - faits()} coup${H.need() - faits() > 1 ? 's' : ''} d’éclat` : H.why() || (venu() ? 'Un seul grade à la fois : laisse passer un tour' : m.te === H.t() && !m.adm ? 'On vient de te dire non. Reviens au prochain tour' : ''); };
  const pret = () => on() && !top() && !faut();

  // ---------- Les chances ----------
  const STN = {s: 'Ton savoir-faire', p: 'Ta note', r: 'Tes relations', x: 'Pile ou face'};
  const stat = k => cl(k === 's' ? val(H.sk, 50) : k === 'r' ? val(H.rel || H.perf, 50) : val(H.perf, 50), 0, 100);
  const need = () => 12 + 52 * cl(H.g0() / Math.max(1, H.n()), 0, 1);
  const chance = (k, b) => k === 'x' ? cl(0.5 + (b || 0), 0.1, 0.9) : cl((k === 's' ? 0.6 + (stat(k) - need()) / 110 : 0.6 + (stat(k) - 52) / 120) + (b || 0), 0.18, 0.93);
  const mot = p => p > 0.76 ? 'bien parti' : p > 0.58 ? 'ça se tente' : p > 0.42 ? 'une chance sur deux' : 'mal engagé';
  const eff = o => { const L = []; for (const [k, n, f] of [['perf', 'ta note', H.addP], ['rel', 'relations', H.addR], ['sk', 'savoir-faire', H.addS]]) if (o[k] && f) { const d = Math.round(f(o[k])); if (d) L.push(n + ' ' + (d > 0 ? '+' : '−') + Math.abs(d)); } const r = {}; for (const k of ['stress', 'moral', 'cash']) if (o[k]) r[k] = o[k]; const z = Object.keys(r).length ? String(H.fx(r) || '').replace(/<[^>]+>/g, '').trim().replace(/^\(|\)$/g, '') : ''; if (z) L.push(z); return L.length ? `<p class="mtfx">${L.join(' · ')}</p>` : ''; };
  const box = (t, x, c, o) => H.modal(Object.assign({t: T(t), x, c}, o || {}));
  const chx = (L, b, f) => L.map(q => ({l: T(q[0]), s: q[1] === 'x' ? 'Pile ou face. Ça rapporte double, ça coûte double' : STN[q[1]] + ' : ' + mot(chance(q[1], b)), f: () => f(q)}));

  // ---------- Un coup d'éclat ----------
  const cartable = k => { const m = st(); return m.ok.includes(k) ? 'Réussi' : m.tr[k] === H.t() ? 'Raté. Tu pourras retenter au prochain tour' : ''; };
  function coup(k, d) {
    const m = st(); return box(d[0], `<p>${T(d[1])}</p>`, chx(d[2], 0, q => {
      const x = q[1] === 'x' ? 2 : 1, win = rd() < chance(q[1], 0); m.tr[k] = H.t();
      if (!win) return box('Raté', `<p>${T(d[4])}</p>${eff({perf: -4 * x, stress: 4 * x})}`, [{l: 'Retour', f: () => fiche()}, {l: 'Fermer'}], {bad: 1});
      if (k === 'rep') m.rv = 0; else m.ok.push(k);
      return box(k === 'rep' ? 'Ta place est à toi' : 'Coup d’éclat', `<p>${T(d[3])}</p>${eff({perf: 5 * x, sk: 1.5 * x, rel: 2 * x, moral: 4, stress: 2})}`, [pret() ? {l: 'Passer l’épreuve tout de suite', f: () => epreuve()} : {l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}], {top: 1});
    }).concat([{l: 'Pas maintenant'}]));
  }

  // ---------- Le piston ----------
  const pisNo = () => { const m = st(); return m.pi ? 'Déjà fait' : m.gr ? T('{M} ne te parle plus') : m.du ? T('Tu dois encore un service à {M}') : m.ok.length >= H.need() ? 'Tu n’en as pas besoin' : stat('r') < 45 ? 'Il te faut de meilleures relations (45)' : ''; };
  function piston() {
    const M = men(); return box('Un petit coup de pouce', `<p><b>${es(M.n)}</b>, ${es(M.d)}. ${T('« Je peux glisser un mot. Je ne demande rien. » Un temps. « Pour l’instant. »')}</p>`, [{l: 'Accepter', s: 'Compte pour un coup d’éclat. Mais tu devras un service', f: () => { const m = st(); if (pisNo()) return fiche(); m.pi = 1; m.du = {t: H.t() + ri(2, 4) * (H.pas || 1), i: ri(0, TX.dette.length - 1)}; return box('Le mot est passé', `<p>${T('{M} a passé un coup de fil de onze secondes. Dans le couloir, on te dit bonjour autrement.')}</p>${eff({rel: 2})}`, [{l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}], {top: 1}); }}, {l: 'Monter sans l’aide de personne', s: 'Et le dire très fort', f: () => box('Tout droit', `<p>${T('{M} a levé un sourcil. Le sourcil disait « on verra ».')}</p>${eff({moral: 3})}`, [{l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}])}]);
  }
  function dette() {
    const m = st(), d = TX.dette[m.du.i % TX.dette.length], a = Math.round(val(H.pay, 1500) * 0.6 / 10) * 10, fin = () => { m.du = null; };
    return box('Le service', `<p>${T(d[0])}</p><p>${T(d[1])}</p>`, [{l: T(d[2][0]), s: 'Fatigant, mais c’est réglé', f: () => { fin(); return box('Quittes', `<p>${T(d[2][1])}</p>${eff({rel: 6, stress: 10})}`, [{l: 'Continuer'}]); }}, {l: 'Payer quelqu’un pour le faire', s: H.fmt(a), dis: H.cash() < a ? 'Tu n’as pas de quoi' : '', f: () => { fin(); return box('Réglé', `<p>${T('Ce n’était pas ce que {M} demandait. Mais c’est fait.')}</p>${eff({cash: -a})}`, [{l: 'Continuer'}]); }}, {l: 'Faire comme si tu n’avais pas entendu', s: 'Plus jamais de piston, à ce poste et aux suivants', f: () => { fin(); m.gr = 1; return box('On s’en souviendra', `<p>${T('{M} a repris sa phrase à voix basse, pour quelqu’un d’autre. Le lendemain, on te dit bonjour comme avant.')}</p>${eff({rel: -14, perf: -10})}`, [{l: 'Continuer'}], {bad: 1}); }}]);
  }

  // ---------- L'épreuve ----------
  function epreuve() {
    const m = st(); if (faut()) return fiche(); if (m.adm) return H.up(); const x0 = H.ex && H.ex(); if (x0) return x0;
    m.te = H.t(); const seul = ['cla', 'mil'].includes(H.k()), Q1 = D().q.slice(), tir = L => L.splice(Math.floor(rd() * L.length), 1)[0], qs = seul ? [tir(Q1), tir(Q1), tir(Q1)] : [tir(Q1), TX.gq[ri(0, TX.gq.length - 1)], tir(Q1)], b = (m.pi ? 0.06 : 0) + val(H.bon, 0); let w = 0; H.save();
    const pas = i => { const q = qs[i]; return box(['Première question', 'Deuxième question', 'Dernière question'][i], `<p class="mtp">${[0, 1, 2].map(n => n < i ? '●' : n === i ? '◉' : '○').join(' ')}</p><p>${T(q[0])}</p>`, chx(q[1], b, c => { const ok = rd() < chance(c[1], b); if (ok) w++; return box(ok ? 'Ça passe' : 'Ça coince', `<p>${T(ok ? q[2] : q[3])}</p>`, [{l: i < 2 ? 'Question suivante' : 'Attendre le verdict', f: () => i < 2 ? pas(i + 1) : verdict(w)}], {bad: !ok}); })); };
    return pas(0);
  }
  function verdict(w) {
    const m = st(); if (w >= 2) { m.adm = 1; H.save(); return H.up(); }
    if (w === 0) { m.rv = 1; H.save(); return box('{R} a la place', `<p>${T('On t’a dit « on a beaucoup hésité ». On n’a pas beaucoup hésité. C’est <b>{R}</b> qui s’assoit dans le fauteuil. Et {R} est ton chef, pour l’instant.'.replace('ton chef', '[ton chef/ta cheffe]'))}</p><p>Pour retenter, il faudra d’abord lui reprendre la place.</p>${eff({perf: -6, moral: -9, stress: 6})}`, [{l: 'Encaisser'}], {bad: 1}); }
    if (rd() < 0.5) return box('Le patron te charrie', `<p>${T('« Alors, {monsieur|madame} la grande promotion ? » Toute l’équipe s’y met. Quelqu’un a imprimé un faux badge : « Presque chef ». Tu l’as gardé. Retente au prochain tour.')}</p>${eff({moral: -2, rel: 2})}`, [{l: 'Rire, et noter les noms'}]);
    return box('Pas cette fois', `<p>${T('Une bonne réponse, et deux mauvaises. Ils ont noté les mauvaises. En haut, on te regarde d’un autre œil.')}</p>${eff({perf: -14, moral: -5})}`, [{l: 'Refermer la porte, doucement'}], {bad: 1});
  }

  // ---------- La fiche : où tu en es, et quoi faire ----------
  const lig = (k, t, s) => `<span class="mtl ${k ? 'k' : ''}"><i>${k ? '✓' : ''}</i><span><b>${es(t)}</b>${s ? `<small>${es(s)}</small>` : ''}</span></span>`;
  function html(sans) { // le résumé, à poser dans n'importe quel onglet
    if (!on() || top()) return ''; const m = st(), w = faut(), g = H.why();
    return `<div class="mtx"><p class="mtt">Prochain poste : <b>${es(H.next())}</b></p>${m.rv ? lig(0, T('Reprendre ta place à {R}'), T('{R} est [ton chef/ta cheffe], pour l’instant')) : ''}${lig(faits() >= H.need(), `Coups d’éclat : ${faits()} sur ${H.need()}`, m.pi ? T('Dont un piston de {M}') : '')}${lig(!g, 'Le niveau', g || 'Tu l’as')}${lig(m.adm, 'L’épreuve', m.adm ? 'Réussie. Le poste t’attend' : val(H.exT, 0) || 'Trois questions, il en faut deux')}${sans ? '' : `<button type="button" class="mtb ${w ? '' : 'go'}" data-mt="${H.nom || 'm'}">${w ? 'Monter en grade' : m.adm ? 'Prendre le poste' : 'Passer l’épreuve'}<small>${es(w || 'La porte est ouverte')}</small></button>`}</div>`;
  }
  const btn = () => { if (!on() || top()) return ''; const w = faut(); return `<button type="button" class="mtb ${w ? '' : 'go'}" data-mt="${H.nom || 'm'}">Monter en grade<small>${es(w || 'La porte est ouverte')}</small></button>`; };
  function fiche() {
    if (!on()) return null; const m = st(); if (top()) return box('Tout en haut', '<p>Il n’y a plus de marche au-dessus. La vue est jolie.</p>', [{l: 'Regarder un moment'}]);
    const C = []; if (m.rv) { const r = rep(), n = cartable('rep'); C.push({l: T(r[1][0]), s: 'À faire avant tout le reste', dis: n, f: () => coup(r[0], r[1])}); }
    const w = faut(); if (!w) C.push({l: m.adm ? 'Prendre le poste' : 'Passer l’épreuve', s: m.adm ? 'Il est à toi' : val(H.exT, 0) || 'Trois questions. Il en faut deux', hot: 1, f: () => epreuve()});
    if (faits() < H.need()) { for (const [k, d] of liste()) { const n = cartable(k); C.push({l: T(d[0]), s: 'Coup d’éclat', dis: n, f: () => coup(k, d)}); } const p = pisNo(); C.push({l: T('Demander un piston à {M}'), s: 'Compte pour un coup, mais ça se paie', dis: p, f: () => piston()}); }
    C.push({l: 'Fermer'}); return box('Monter en grade', html(1) + (w && faits() >= H.need() && !m.rv ? `<p>${es(w)}.</p>` : ''), C);
  }
  // à chaque tour : le mentor vient réclamer, ou on te dit que la porte est ouverte
  function tour() { if (!on()) return null; const m = st(); if (m.du && H.t() >= m.du.t) return dette(); if (!m.nt && pret()) { m.nt = 1; return box('On t’attend là-haut', `<p>${T('Tes coups d’éclat ont fait le tour de la maison. Une place se libère : <b>' + es(H.next()) + '</b>. {R} est aussi sur la liste.')}</p>`, [{l: 'Passer l’épreuve', s: val(H.exT, 0) || 'Trois questions. Il en faut deux', hot: 1, f: () => epreuve()}, {l: 'Pas ce tour-ci', s: 'La porte reste ouverte'}], {top: 1}); } return null; }
  return {html, btn, fiche, tour, faut, pret, coups, faits, st, on, epreuve, verdict, liste, dette, chance, need: () => H.need(), H};
};
// le bouton marche dans tous les jeux, sans rien changer à leur façon d'écouter les doigts
const MONTS = {};
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-mt]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const M = MONTS[b.dataset.mt]; if (!M || M.H.busy()) return; const f = M.fiche(); if (f) M.H.open(f); }, true);
  const s = document.createElement('style'); s.textContent = '.mtx{display:grid;gap:9px;margin:10px 0}.mtx .mtt{margin:0}.mtl{display:flex;gap:10px;align-items:flex-start;text-align:left}.mtl>i{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid currentColor;opacity:.5;display:grid;place-items:center;font:700 12px/1 system-ui,sans-serif;font-style:normal;margin-top:1px}.mtl.k>i{opacity:1;background:#1f8a5b;border-color:#1f8a5b;color:#fff}.mtl b,.mtl small{display:block}.mtl small{opacity:.75;font-size:.86em;line-height:1.35}.mtb{font:inherit;margin-top:2px;font-weight:700;color:inherit;background:transparent;border:2px solid currentColor;border-radius:12px;padding:11px 14px;min-height:48px;width:100%;text-align:left;cursor:pointer}.mtb small{display:block;font-weight:400;opacity:.8;font-size:.86em}.mtb.go{background:#1f8a5b;border-color:#1f8a5b;color:#fff}.mtb:focus-visible{outline:3px solid #ffb454;outline-offset:2px}.mtfx{font-size:.9em;font-weight:700;opacity:.85;margin:8px 0 0}.mtp{letter-spacing:4px;margin:0 0 6px}'; s.textContent += '.goal .mtb{margin-top:14px}'; document.head.appendChild(s);
}
