'use strict';
// ===================== MONTER EN GRADE, AU MÉRITE. Le même fichier dans tous les Empire =====================
// Une barre de mérite se remplit à chaque tour selon ta perf. Pleine, avec les compétences demandées : le patron te convoque et la place est à toi, sans hasard.
// Le rival remplit la sienne : si elle est pleine avant la tienne, il passe devant. Perf trop basse trop longtemps : avertissement, puis un grade en moins.
const mkMonter = H0 => {
  const TX = window.MTX, H = Object.assign({comp: () => '', req: () => 50, rel: null, pas: 1, bas: () => 1}, H0), cl = (v, a, b) => Math.max(a, Math.min(b, v)), rd = () => Math.random(), ri = (a, b) => a + Math.floor(rd() * (b - a + 1));
  const val = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } }, es = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const hsh = s => { let h = 7; for (const c of String(s)) h = h * 31 + c.charCodeAt(0) | 0; return h >>> 0; };
  const ge = () => TX.gens[H.k()], riv = () => val(H.riv, 0) || {n: ge().r[0], g: ge().r[1]}, men = () => val(H.men, 0) || {n: ge().m[0], g: ge().m[1], d: ge().m[2]};
  const T = s => String(s).replace(/\[([^\[\]\/]*)\/([^\[\]]*)\]/g, (_, a, b) => riv().g === 'f' ? b : a).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, a, b) => H.g() === 'f' ? b : a).replace(/\b([dD])e \{([RM])\}/g, (z, d, k) => /^[AEIOUÉÈÊÎÔ]/.test({R: riv, M: men}[k]().n) ? d + '’{' + k + '}' : z).replace(/\{R\}/g, () => riv().n).replace(/\{M\}/g, () => men().n);
  const on = () => !!val(H.on, 0) && !!H.box(), top = () => !H.next(), pk = L => L[Math.floor(rd() * L.length)];

  // ---------- Le surnom : il suit toute la partie, il change en montant ----------
  const nom = () => { const r = val(H.root, 0); return r && r.mtx && r.mtx.n || ''; };
  function surnom() { const r = H.root(), L = TX.no[H.k()], a = L[Math.min(L.length - 1, Math.floor(H.g0() / Math.max(1, H.n()) * (L.length - 0.01)))].split('|'), n = H.g() === 'f' && a[1] || a[0], o = nom(); if (n === o) return; r.mtx = {n, k: 1}; }

  // ---------- L'état : il vit dans le poste. Nouveau grade ou nouveau poste, on repart de zéro ----------
  const st = () => {
    const b = H.box(), g = H.cle ? H.cle() : H.g0(), z = H.g0(); let m = b.mt;
    if (!m || typeof m !== 'object' || m.g !== g) { const v = m && typeof m === 'object' ? m : null, dn = v && v.dn; m = b.mt = {g, n0: z, b: dn ? 25 : 0, lt: H.t(), t0: H.t(), rb: 0, rp: null, rv: 0, pi: 0, nt: 0, lo: 0, av: 0, ev: [], du: v && v.du || null, gr: v && v.gr || 0}; if (v && !dn && v.n0 != null && (z > v.n0 || H.k() === 'mil')) surnom(); }
    // une partie d'avant : les coups d'éclat déjà faits deviennent du mérite
    if (m.b == null) { const n = Array.isArray(m.ok) ? m.ok.length : 0; b.mt = m = {g, n0: z, b: m.adm ? 100 : Math.min(60, n * 20 + (m.pi ? 20 : 0)), lt: H.t(), t0: H.t(), rb: 0, rp: null, rv: m.rv || 0, pi: m.pi || 0, nt: 0, lo: 0, av: 0, ev: [], du: m.du || null, gr: m.gr || 0}; const r = val(H.root, 0); if (r && r.mtx) r.mtx = {n: r.mtx.n || ''}; }
    return m;
  };
  const perf = () => cl(val(H.perf, 50), 0, 100), req = () => cl(val(H.req, 50), 10, 95);
  // la perf demandée fait +15 par tour. En dessous de 40 % de cette perf, la barre se vide
  const bas = () => H.plancher || req() * 0.4, gain = p => { const r = (p - bas()) / (req() - bas()); return r < 0 ? -6 : Math.min(35, 15 * r); };
  const rper = m => { const x = val(H.rperf, null); return x != null ? x : m.rp == null ? m.rp = vise() : m.rp; }, vise = () => cl(req() * 0.95 + hsh(H.id() + 'r' + H.g0()) % 25 - 10, 20, 88);
  const plein = () => st().b >= 100, comp = () => val(H.comp, '') || '', pret = () => on() && !top() && plein() && !comp();
  const chute = () => H.down && H.g0() > H.bas() - 1 && H.g0() > 0;

  // ---------- Le temps passe ----------
  function tick() {
    if (!on()) return; const m = st(); if (top()) return; const d = cl((H.t() - m.lt) / H.pas, 0, 4); if (d <= 0) { if (H.t() < m.lt) m.lt = H.t(); return; } m.lt = H.t();
    const p = perf(); m.b = cl(m.b + gain(p) * d, 0, 100);
    if (p < bas()) { if (H.t() - m.t0 >= 3 * H.pas) m.lo += d; } else { m.lo = Math.max(0, m.lo - d); if (p >= req() * 0.7) m.av = 0; }
    if (m.lo >= 3 && !m.av) { m.av = 1; m.ev.push('av'); } else if (m.lo >= 6 && m.av && chute()) { m.lo = 3; m.ev.push('ba'); }
    if (!m.rv) { const x = rper(m); if (m.rp != null) m.rp = cl(m.rp + (vise() - m.rp) * 0.2 + (rd() - 0.5) * 10 * Math.min(1, d), 15, 95); m.rb = cl(m.rb + Math.max(0, gain(x)) * d, 0, 100);
      if (m.rb >= 100 && !(pret() && !m.nt)) { m.rv = 1; m.b = Math.max(0, m.b - 40); m.nt = 0; m.ev.push('vol'); val(H.vol, 0); } }
  }
  const PRI = {ba: 0, vol: 1, av: 2};
  function tour() {
    if (!on()) return null; tick(); const m = st(); if (m.du && H.t() >= m.du.t) return dette();
    if (m.ev.length && !top()) { m.ev.sort((a, b) => PRI[a] - PRI[b]); const e = m.ev.shift(); if (e === 'ba') m.ev = []; return {ba: moins, vol: double, av: averti}[e](); }
    if (pret() && !m.nt) { m.nt = 1; return convoc(); }
    const r = H.root(); if (r.mtx && r.mtx.k) { r.mtx.k = 0; return box('Un surnom', `<p>Quelqu’un l’a dit une fois, dans un couloir. Le lendemain, tout le monde le disait. Maintenant, on t’appelle <b>« ${es(r.mtx.n)} »</b>.</p>${eff({moral: 3})}`, [{l: 'Faire semblant de ne pas aimer'}], {top: 1}); }
    return null;
  }

  // ---------- Les scènes ----------
  const eff = o => { const L = []; for (const [k, n, f] of [['perf', 'ta perf', H.addP], ['rel', 'relations', H.addR]]) if (o[k] && f) { const d = Math.round(f(o[k])); if (d) L.push(n + ' ' + (d > 0 ? '+' : '−') + Math.abs(d)); } const r = {}; for (const k of ['stress', 'moral', 'cash']) if (o[k]) r[k] = o[k]; const z = Object.keys(r).length ? String(H.fx(r) || '').replace(/<[^>]+>/g, '').trim().replace(/^\(|\)$/g, '') : ''; if (z) L.push(z); return L.length ? `<p class="mtfx">${L.join(' · ')}</p>` : ''; };
  const box = (t, x, c, o) => H.modal(Object.assign({t: T(t), x, c}, o || {}));
  const suite = (t, x, o, k) => box(t, `<p>${T(x)}</p>${eff(o)}`, [{l: 'Continuer'}], k);
  function convoc() {
    if (!pret()) return fiche(); if (typeof H.dir === 'function' ? H.dir() : H.dir) return H.up(); const L = TX.bu[H.k()], x = L[H.g0() / Math.max(1, H.n()) >= 0.5 ? 1 : 0];
    return box('Le patron te convoque', `<p>${T(x)}</p><p>On te propose : <b>${es(H.next())}</b>. ${st().pi ? T('Tu le dois à ta perf. Et un petit peu à {M}.') : 'Tu ne le dois à personne. Juste à ta perf.'}</p>`, [{l: 'Prendre le poste', s: 'Il est à toi', hot: 1, f: () => pret() ? H.up() : fiche()}, {l: 'Pas maintenant', s: st().rv ? 'La place t’attend' : T('Attention, {R} est toujours en course')}], {top: 1});
  }
  function double() { const v = pk(TX.vol); return box(v[0], `<p>${T(v[1])}</p><p>${T('Ta barre de mérite recule de 40. La prochaine place, [il/elle] ne pourra plus te la prendre.')}</p>`, [{l: T('Féliciter {R}'), s: 'En articulant', f: () => suite('Beau joueur|Belle joueuse'.split('|')[H.g() === 'f' ? 1 : 0], '{R} t’a serré la main trop longtemps. Tout le monde a regardé. Tout le monde a trouvé ça élégant.', {rel: 5, moral: -4})}, {l: 'Rentrer bosser', s: 'Sans un mot', f: () => suite('Sans un mot', 'Tu as travaillé jusqu’à ce que la femme de ménage te demande de lever les pieds.', {perf: 5, stress: 6, moral: -4})}], {bad: 1}); }
  function averti() { const v = pk(TX.av); return box(v[0], `<p>${T(v[1])}</p><p>Ta perf est à <b>${Math.round(perf())}</b>. Remonte au-dessus de <b>${Math.ceil(bas())}</b>${chute() ? ', ou tu perds un grade' : ', ou ta barre reste à zéro'}.</p>`, [{l: 'Promettre de te reprendre', s: 'Et le faire', f: () => suite('Dès demain', 'Tu es arrivé{|e} avant tout le monde. La lumière était encore éteinte. Tu ne savais pas où était l’interrupteur.', {perf: 7, stress: 6})}, {l: 'Hausser les épaules', f: () => suite('Les épaules', 'Elles sont montées, puis redescendues. Ta note n’a fait que la deuxième partie.', {rel: -4, stress: -3})}], {bad: 1}); }
  function moins() { if (!chute()) return averti(); const v = pk(TX.ba); return box(v[0], `<p>${T(v[1])}</p><p>Tu perds un grade. Ta perf était trop basse, depuis trop longtemps.</p>`, [{l: 'Rendre le badge', f: () => { if (!chute()) return null; st().dn = 1; H.down(); const d = Math.round(req() * 0.8 - perf()); if (d > 0) H.addP(d); st(); H.save(); return suite('Retour en arrière', 'Les anciens collègues ont poussé leurs chaises pour te faire de la place. Personne n’a rien dit. C’était presque pire.', {moral: -9, stress: -4}, {bad: 1}); }}], {bad: 1}); }

  // ---------- Le piston ----------
  const pisNo = () => { const m = st(); return m.pi ? 'Déjà fait à ce poste' : m.gr ? T('{M} ne te parle plus') : m.du ? T('Tu dois encore un service à {M}') : m.b >= 100 ? 'Ta barre est déjà pleine' : cl(val(H.rel || H.perf, 50), 0, 100) < 45 ? 'Il te faut de meilleures relations (45)' : ''; };
  function piston() { const M = men(); return box('Un petit coup de pouce', `<p><b>${es(M.n)}</b>, ${es(M.d)}. ${T('« Je peux glisser un mot. Je ne demande rien. » Un temps. « Pour l’instant. »')}</p>`, [{l: 'Accepter', s: '+25 de mérite. Mais tu devras un service', f: () => { const m = st(); if (pisNo()) return fiche(); m.pi = 1; m.b = cl(m.b + 25, 0, 100); m.du = {t: H.t() + ri(2, 4) * H.pas, i: ri(0, TX.dette.length - 1)}; return box('Le mot est passé', `<p>${T('{M} a passé un coup de fil de onze secondes. Dans le couloir, on te dit bonjour autrement.')}</p>${eff({rel: 2})}`, [{l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}], {top: 1}); }}, {l: 'Monter sans l’aide de personne', s: 'Et le dire très fort', f: () => box('Tout droit', `<p>${T('{M} a levé un sourcil. Le sourcil disait « on verra ».')}</p>${eff({moral: 3})}`, [{l: 'Voir où tu en es', f: () => fiche()}, {l: 'Fermer'}])}]); }
  function dette() {
    const m = st(), d = TX.dette[m.du.i % TX.dette.length], a = Math.round(val(H.pay, 1500) * 0.6 / 10) * 10, fin = () => { m.du = null; };
    return box('Le service', `<p>${T(d[0])}</p><p>${T(d[1])}</p>`, [{l: T(d[2][0]), s: 'Fatigant, mais c’est réglé', f: () => { fin(); return suite('Quittes', d[2][1], {rel: 6, stress: 10}); }}, {l: 'Payer quelqu’un pour le faire', s: H.fmt(a), dis: H.cash() < a ? 'Tu n’as pas de quoi' : '', f: () => { fin(); return suite('Réglé', 'Ce n’était pas ce que {M} demandait. Mais c’est fait.', {cash: -a}); }}, {l: 'Faire comme si tu n’avais pas entendu', s: 'Plus jamais de piston, à ce poste et aux suivants', f: () => { fin(); m.gr = 1; return suite('On s’en souviendra', '{M} a repris sa phrase à voix basse, pour quelqu’un d’autre. Le lendemain, on te dit bonjour comme avant.', {rel: -14, perf: -10}, {bad: 1}); }}]);
  }

  // ---------- La fiche ----------
  const lig = (k, t, s) => `<span class="mtl ${k ? 'k' : ''}"><i>${k ? '✓' : ''}</i><span><b>${es(t)}</b>${s ? `<small>${es(s)}</small>` : ''}</span></span>`;
  const jauge = (t, v, s, c) => `<div class="mtj ${c || ''}"><span><b>${es(t)}</b><em>${Math.floor(v)} sur 100</em></span><i><u style="width:${cl(v, 0, 100)}%"></u></i>${s ? `<small>${es(s)}</small>` : ''}</div>`;
  const sg = v => (v < 0 ? '−' : '+') + Math.abs(Math.round(v)), merite = () => on() && !top() ? (tick(), Math.floor(st().b)) : 100;
  const dit = () => { const m = st(), c = comp(), g = gain(perf()); return pret() ? 'Le patron t’attend' : plein() ? c : `Mérite : ${Math.floor(m.b)} sur 100, ${sg(g)} par ${H.pas > 1 ? H.tn || 'tour' : 'mois'}`; };
  const bouton = () => `<button type="button" class="mtb ${pret() ? 'go' : ''}" data-mt="${H.nom || 'm'}">${pret() ? 'Aller voir le patron' : 'Monter en grade'}<small>${es(dit())}</small></button>`;
  function html(sans) { // le résumé, à poser dans n'importe quel onglet
    if (!on() || top()) return ''; tick(); const m = st(), c = comp(), p = perf(), g = gain(p), u = H.pas > 1 ? H.tn || 'tour' : 'mois';
    return `<div class="mtx"><p class="mtt">Prochain poste : <b>${es(H.next())}</b></p>${jauge('Ton mérite', m.b, plein() ? 'La barre est pleine' : `${sg(g)} par ${u} avec ta perf (${Math.round(p)}). À ${Math.round(req())}, c’est +15`, g < 0 ? 'mr' : '')}${m.rv ? `<p class="mtn">${es(T('{R} est [passé/passée] devant. La prochaine place est pour toi.'))}</p>` : jauge(T('{R}, sur la même place'), m.rb, m.rb > m.b ? T('[Il/Elle] est devant') : 'Tu es devant', 'mv')}${lig(!c, 'Les compétences', c || 'Tu as ce qu’il faut')}${m.lo >= 1 ? `<p class="mtn mta2">Ta perf est trop basse : remonte au-dessus de ${Math.ceil(bas())}${chute() ? ', ou tu perds un grade' : ''}.</p>` : ''}${nom() ? `<p class="mtn">On t’appelle « ${es(nom())} »</p>` : ''}${sans ? '' : bouton()}</div>`;
  }
  const btn = () => { if (!on() || top()) return ''; tick(); return bouton(); };
  function fiche() {
    if (!on()) return null; if (top()) return box('Tout en haut', '<p>Il n’y a plus de marche au-dessus. La vue est jolie.</p>', [{l: 'Regarder un moment'}]);
    tick(); const C = []; if (pret()) C.push({l: 'Aller voir le patron', s: 'La place est à toi', hot: 1, f: () => convoc()}); C.push({l: T('Demander un piston à {M}'), s: '+25 de mérite, mais ça se paie', dis: pisNo(), f: () => piston()}, {l: 'Fermer'});
    return box('Monter en grade', html(1), C);
  }
  return {html, btn, fiche, tick, tour, pret, st, on, convoc, double, averti, moins, dette, piston, gain, perf, req, merite, nom, H};
};
// le bouton marche dans tous les jeux, sans rien changer à leur façon d'écouter les doigts
const MONTS = {};
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-mt]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const M = MONTS[b.dataset.mt]; if (!M || M.H.busy()) return; const f = M.pret() ? M.convoc() : M.fiche(); if (f) M.H.open(f); }, true);
  const s = document.createElement('style'); s.textContent = '.mtx{display:grid;gap:11px;margin:10px 0}.mtx .mtt,.mtx .mtn{margin:0}.mtn{font-size:.92em;font-weight:600}.mta2{color:#c22f3d}.mtl{display:flex;gap:10px;align-items:flex-start;text-align:left}.mtl>i{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid currentColor;opacity:.5;display:grid;place-items:center;font:700 12px/1 system-ui,sans-serif;font-style:normal;margin-top:1px}.mtl.k>i{opacity:1;background:#1f8a5b;border-color:#1f8a5b;color:#fff}.mtl b,.mtl small{display:block}.mtl small,.mtj small{opacity:.75;font-size:.86em;line-height:1.35}.mtj{display:block;text-align:left}.mtj>span{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.mtj em{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}.mtj>i{display:block;height:12px;border-radius:6px;margin:5px 0 4px;overflow:hidden;background:rgba(128,128,128,.28)}.mtj u{display:block;height:100%;border-radius:6px;background:#1f8a5b}.mtj.mr u{background:#c22f3d}.mtj.mv>i{height:7px}.mtj.mv u{background:#c77a12}.mtj small{display:block}.mtb{font:inherit;margin-top:2px;font-weight:700;color:inherit;background:transparent;border:2px solid currentColor;border-radius:12px;padding:11px 14px;min-height:48px;width:100%;text-align:left;cursor:pointer}.mtb small{display:block;font-weight:400;opacity:.8;font-size:.86em}.mtb.go{background:#1f8a5b;border-color:#1f8a5b;color:#fff}.mtb:focus-visible{outline:3px solid #ffb454;outline-offset:2px}.mtfx{font-size:.9em;font-weight:700;opacity:.85;margin:8px 0 0}.goal .mtb{margin-top:14px}'; document.head.appendChild(s);
}
