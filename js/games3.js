'use strict';
// ===================== L'ASSAUT : tous leurs quartiers en une nuit (un doigt, des équipes qui courent) =====================
const AS = {e0: 8.5, eg: 0.25, en: 1.3, m0: 6.5, m1: 3.75, mg: 1.1, cg: 0.66, th: 8, v: 112, a0: 1.1, a1: 2, r0: 0.45};   // réglages de l'équilibre
const ASR = {1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [2, 3, 2], 8: [3, 2, 3], 9: [3, 3, 3], 10: [3, 4, 3], 11: [4, 3, 4], 12: [4, 4, 4]};
// o.q : les quartiers visés [{n, e, col}], o.r : rapport de force, o.h : difficulté, o.col : ta couleur
function assautGame(o) {
  const DUR = 75, nq = Math.min(12, o.q.length), r = o.r, h = o.h || 1, G1 = {over: 0, res: {ok: 0, got: 0, n: nq, idx: [], quit: 0, score: 0}, t: 0, W: 380, H: 560, P: [], A: [], sh: 0, sel: [], wait: 0, drag: 0, mx: 0, my: 0, ai: 3.6, sent: 0};
  const N = [], put = (x, y, z) => N.push(Object.assign({i: N.length, x, y, o: 0, u: 6, g: 0, cap: 40, pu: 0, bl: 0, q: null}, z)), j = (s, a) => ((hsh(s) % 100) / 50 - 1) * a;
  { const rows = ASR[nq], ys = {1: [0.28], 2: [0.17, 0.42], 3: [0.12, 0.32, 0.52]}[rows.length], xs = {1: [0.5], 2: [0.27, 0.73], 3: [0.17, 0.5, 0.83], 4: [0.13, 0.375, 0.625, 0.87]}; let i = 0; rows.forEach((c, a) => xs[c].forEach(x => { const q = o.q[i], s = q.n + a; put(x + j(s + 'x', 0.02), ys[a] + j(s + 'y', 0.022), {o: 2, q: i, u: (AS.e0 + rnd(0, 5)) * Math.pow(h, 0.7), g: (AS.eg + AS.en / nq) * h, cap: 26 * h, col: q.col, e: q.e, n: q.n}); i++; })); }
  for (const x of nq < 4 ? [0.5] : [0.36, 0.64]) put(x, 0.7, {u: rnd(4, 8), n: '', cap: 30});
  for (const x of [0.17, 0.83]) put(x, 0.86, {o: 1, u: (AS.m0 + nq * AS.m1) * Math.pow(r, AS.r0), g: AS.mg * Math.pow(r, 0.25), cap: 90, n: ''});
  const k = () => Math.min(G1.W / 380, G1.H / 560), px = n => n.x * G1.W, py = n => n.y * G1.H, dst = (a, b) => Math.hypot(px(a) - px(b), py(a) - py(b)), mine = () => N.filter(n => n.o === 1), goal = N.filter(n => n.q != null);
  const at = (x, y) => { let b = null, d = 44 * Math.max(0.8, k()); for (const n of N) { const z = Math.hypot(px(n) - x, py(n) - y); if (z < d) { d = z; b = n; } } return b; };
  const send = (a, b) => { const n = Math.floor(a.u / 2); if (a === b || n < 1) return 0; a.u -= n; a.pu = 0.25; G1.A.push({a, b, o: a.o, n, in: 0, d: 0, L: 0, s: rnd(0, 6)}); return n; };
  const go = b => { let n = 0; for (const s of G1.sel) if (s !== b && s.o === 1) n += send(s, b); G1.sel = []; G1.wait = G1.drag = 0; if (n) { G1.sent++; sfx('pas'); } };
  const all = () => ({x: G1.W / 2 - 62, y: G1.H - 42 * Math.max(0.85, k()), w: 124, h: 34 * Math.max(0.85, k())});
  G1.size = (w, h1) => { G1.W = w; G1.H = h1; };
  // du doigt : glisser d'un de tes points vers un quartier, ou toucher l'un puis l'autre
  G1.tap = (x, y) => {
    G1.mx = x; G1.my = y; const b = all(), n = at(x, y); if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h + 10) { G1.sel = G1.wait && G1.sel.length === mine().length ? [] : mine(); G1.wait = G1.sel.length ? 1 : 0; sfx('tap'); return; }
    if (n && G1.wait && G1.sel.length && !(G1.sel.length === 1 && G1.sel[0] === n)) return go(n);
    if (n && n.o === 1) { G1.sel = [n]; G1.wait = 0; G1.drag = 1; sfx('tap'); } else { G1.sel = []; G1.wait = 0; }
  };
  G1.move = (x, y) => { G1.mx = x; G1.my = y; if (!G1.drag) return; const n = at(x, y); if (n && n.o === 1 && !G1.sel.includes(n) && Math.hypot(px(n) - x, py(n) - y) < 30 * k()) { G1.sel.push(n); sfx('tap'); } };
  G1.up = () => { if (!G1.drag) return; G1.drag = 0; const n = at(G1.mx, G1.my); if (n && n !== G1.sel[0]) go(n); else if (n) { G1.sel = [n]; G1.wait = 1; } else { G1.sel = []; G1.wait = 0; } };
  const land = (b, w) => {
    if (b.o === w) { b.u = Math.min(b.u + 1, 99); return; } b.u -= 1; b.bl = 0.12; if (b.u >= 0) return;
    const was = b.o; b.o = w; b.u = 1; b.pu = 0.5; b.g = w === 1 ? AS.cg * Math.pow(r, 0.2) : 0.5 * h; b.cap = w === 1 ? 60 : 26 * h;
    if (w === 1) { gPop(G1, b.q != null ? 'PRIS !' : 'À NOUS !', px(b), py(b) - 40 * k(), '#9dffc4'); sfx('ok'); } else { G1.sel = G1.sel.filter(s => s !== b); if (was === 1) { gPop(G1, 'PERDU !', px(b), py(b) - 40 * k(), '#ff9a9a'); G1.sh = 0.3; sfx('bad'); } }
  };
  // en face, on frappe là où tu viens de te vider, et on se serre les coudes
  const think = () => {
    const E = N.filter(n => n.o === 2 && n.u > AS.th), T1 = N.filter(n => n.o !== 2); if (!E.length || !T1.length) return; let b = null;
    for (const t of T1) for (const s of E) { const hf = Math.floor(s.u / 2), nd = t.u + (t.o ? dst(s, t) / (AS.v * k()) * t.g : 0) + 1, v = hf - nd - dst(s, t) / k() * 0.022 + (t.o === 1 ? 2.5 : 0); if (!b || v > b.v) b = {s, t, v, ok: hf > nd}; }
    if (b.ok || chance(0.3)) { send(b.s, b.t); const m = E.filter(n => n !== b.s && n.u > AS.th + 4).sort((x, y) => dst(x, b.t) - dst(y, b.t))[0]; if (m && chance(0.45 * h)) send(m, b.t); return; }
    const M = mine(); if (M.length && E.length > 1) { const d = n => Math.min(...M.map(q => dst(n, q))), l = E.slice().sort((x, y) => d(y) - d(x)), a = l[0], f = l[l.length - 1]; if (a !== f && a.u > 16) send(a, f); }
  };
  const stop = okk => { if (G1.over) return; const g = goal.filter(n => n.o === 1); G1.res.got = g.length; G1.res.idx = g.map(n => n.q); G1.res.ok = okk ? 1 : 0; G1.res.score = Math.round(g.length / nq * 100); G1.over = 1; sfx(g.length * 2 >= nq ? 'win' : 'lose'); };
  G1.step = dt => {
    G1.t += dt; gPops(G1, null, dt); G1.sh = Math.max(0, G1.sh - dt);
    for (const n of N) { n.pu = Math.max(0, n.pu - dt); n.bl = Math.max(0, n.bl - dt); if (n.o && n.u < n.cap) n.u = Math.min(n.cap, n.u + n.g * dt); }
    const v = AS.v * k(), gp = 6.4 * k(); for (const a of G1.A) { a.L = Math.max(1, dst(a.a, a.b) - 14 * k()); a.d += v * dt; while (a.in < a.n && a.d - a.in * gp >= a.L) { a.in++; land(a.b, a.o); } } G1.A = G1.A.filter(a => a.in < a.n);
    G1.ai -= dt; if (G1.ai <= 0) { think(); G1.ai = rnd(AS.a0, AS.a1) / h; }
    if (goal.every(n => n.o === 1)) stop(true); else if (G1.t >= DUR || (!mine().length && !G1.A.some(a => a.o === 1))) stop(false);
  };
  G1.dbg = () => ({N, A: G1.A, send, dst, mine, goal});
  G1.hud = () => goal.filter(n => n.o === 1).length + ' / ' + nq; G1.bar = () => 1 - G1.t / DUR; G1.lives = () => Math.max(0, Math.ceil(DUR - G1.t)) + ' s';
  const E1 = []; N.forEach((a, i) => N.map((b, m) => [m, Math.hypot((a.x - b.x) * 380, (a.y - b.y) * 560)]).filter(x => x[0] !== i).sort((x, y) => x[1] - y[1]).slice(0, 3).forEach(([m]) => { if (!E1.some(e => e[0] === m && e[1] === i)) E1.push([i, m]); }));
  G1.draw = (c, W, H) => {
    const z = k(), t = G1.t; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1130'); g.addColorStop(1, '#34204a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // le plan du quartier : pâtés de maisons, rues, arbres
    for (let i = 0; i < 34; i++) { const s = hsh('bl' + i + nq), x = s % 100 / 100 * W, y = (s >>> 7) % 100 / 100 * H, w = (22 + (s >>> 13) % 40) * z, h1 = (16 + (s >>> 17) % 30) * z; c.fillStyle = i % 5 ? 'rgba(255,255,255,.035)' : 'rgba(120,190,130,.09)'; gRR(c, x - w / 2, y - h1 / 2, w, h1, 5); c.fill(); }
    c.lineCap = 'round'; for (const [w, s] of [[15 * z, '#4a3563'], [11 * z, '#3b2950']]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); for (const [a, b] of E1) { c.moveTo(px(N[a]), py(N[a])); c.lineTo(px(N[b]), py(N[b])); } c.stroke(); } c.setLineDash([6 * z, 9 * z]); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,220,160,.35)'; c.beginPath(); for (const [a, b] of E1) { c.moveTo(px(N[a]), py(N[a])); c.lineTo(px(N[b]), py(N[b])); } c.stroke(); c.setLineDash([]);
    // la visée
    if (G1.sel.length && (G1.drag || G1.wait)) { const n = at(G1.mx, G1.my), tx = n && !G1.sel.includes(n) ? px(n) : G1.mx, ty = n && !G1.sel.includes(n) ? py(n) : G1.my; if (G1.drag) for (const s of G1.sel) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4 * z; c.setLineDash([10, 8]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(px(s), py(s)); c.lineTo(tx, ty); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; } if (G1.drag && n && !G1.sel.includes(n)) { c.strokeStyle = '#ffd57a'; c.lineWidth = 4 * z; c.beginPath(); c.arc(px(n), py(n), 38 * z, 0, 7); c.stroke(); } }
    const colO = n => n.o === 1 ? o.col : n.o === 2 ? n.col || o.q[0].col : '#8a8496';
    // les équipes en route
    for (const a of G1.A) { const x0 = px(a.a), y0 = py(a.a), l = dst(a.a, a.b), ux = (px(a.b) - x0) / l, uy = (py(a.b) - y0) / l, col = a.o === 1 ? o.col : a.a.o === 2 && a.a.col || o.q[0].col; for (let i = a.in; i < a.n; i++) { const d = a.d - i * 6.4 * z; if (d < 10 * z) break; const w = (i % 3 - 1) * 5.4 * z, b = Math.sin(t * 13 + i * 1.7 + a.s) * 1.5 * z, x = x0 + ux * d - uy * w, y = y0 + uy * d + ux * w + b; c.fillStyle = a.o === 1 ? '#fff' : '#120a1e'; c.beginPath(); c.arc(x, y, 4.3 * z, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 3.2 * z, 0, 7); c.fill(); c.fillStyle = '#ffdcbc'; c.beginPath(); c.arc(x, y - 4 * z, 2.1 * z, 0, 7); c.fill(); } }
    // les quartiers : une tour, un drapeau, un nombre
    c.textAlign = 'center'; for (const n of N) {
      const x = px(n), y = py(n), s = z * (1 + n.pu * 0.22), col = colO(n), sel = G1.sel.includes(n); if (sel) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, (37 + Math.sin(t * 7) * 2) * z, 0, 7); c.stroke(); }
      if (n.o === 1) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(x, y, 35 * z, 0, 7); c.fill(); } c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y + 16 * s, 25 * s, 7 * s, 0, 0, 7); c.fill();
      const base = n.q == null && n.o !== 1 && !n.n; c.fillStyle = n.bl > 0 ? '#fff' : col; const tw = (base ? 30 : 34) * s, th = (base ? 24 : 42) * s, ty = y + 15 * s - th; gRR(c, x - tw / 2, ty, tw, th, 3 * s); c.fill(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x - tw / 2, ty, tw * 0.16, th); c.fillRect(x - tw / 2 - 2 * s, ty - 3 * s, tw + 4 * s, 4 * s);
      for (let a = 0; a < (base ? 1 : 2); a++) for (let b = 0; b < 3; b++) { c.fillStyle = (hsh(n.i + ':' + a + b) + (n.o === 1 ? 1 : 0)) % 3 ? '#ffd57a' : 'rgba(20,10,30,.45)'; c.fillRect(x - 11 * s + b * 8.600 * s, ty + 6 * s + a * 9 * s, 5 * s, 5.500 * s); }
      if (n.o) { const fx1 = x + tw / 2 - 5 * s, fy = ty - 3 * s, w = Math.sin(t * 5 + n.i) * 2 * s; c.strokeStyle = '#e8e2ee'; c.lineWidth = 1.8 * s; c.beginPath(); c.moveTo(fx1, fy); c.lineTo(fx1, fy - 17 * s); c.stroke(); c.fillStyle = n.o === 1 ? '#fff' : col; c.beginPath(); c.moveTo(fx1, fy - 17 * s); c.quadraticCurveTo(fx1 + 8 * s, fy - 20 * s + w, fx1 + 16 * s, fy - 16 * s); c.lineTo(fx1 + 16 * s, fy - 7 * s); c.quadraticCurveTo(fx1 + 8 * s, fy - 11 * s + w, fx1, fy - 7 * s); c.fill(); if (n.o === 1) { c.fillStyle = col; c.beginPath(); c.arc(fx1 + 8 * s, fy - 13 * s + w * 0.5, 2.8 * s, 0, 7); c.fill(); } else if (n.e) { c.fillStyle = '#fff'; c.font = `${Math.round(15 * s)}px sans-serif`; c.fillText(n.e, x - 9 * s, ty - 6 * s); } }
      const v = String(Math.max(0, Math.floor(n.u))), bw = (v.length > 1 ? 34 : 26) * s; c.fillStyle = n.o === 1 ? '#fff' : n.o === 2 ? '#160b24' : '#5b5468'; gRR(c, x - bw / 2, y - 1 * s, bw, 22 * s, 11 * s); c.fill(); c.strokeStyle = n.o === 1 ? col : 'rgba(255,255,255,.55)'; c.lineWidth = 2 * s; c.stroke(); c.fillStyle = n.o === 1 ? '#1d1029' : '#fff'; c.font = gFont(Math.round(19 * s)); c.fillText(v, x, y + 16.500 * s);
      if (n.n) { const f = Math.max(10, 11.5 * z); c.font = `600 ${f}px Barlow,sans-serif`; let q = n.n; const mx = (nq > 9 ? 86 : 112) * z; while (q.length > 5 && c.measureText(q).width > mx) q = q.slice(0, -2).trim() + '…'; c.lineWidth = 3; c.strokeStyle = 'rgba(20,10,32,.85)'; c.strokeText(q, x, y + 37 * z); c.fillStyle = n.o === 1 ? '#c8ffdc' : '#efe6f6'; c.fillText(q, x, y + 37 * z); }
    }
    const b = all(), on = G1.wait && G1.sel.length === mine().length && G1.sel.length > 1; c.fillStyle = on ? '#fff' : 'rgba(255,255,255,.14)'; gRR(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.fillStyle = on ? '#1d1029' : '#fff'; c.font = gFont(17); c.fillText('TOUT LE MONDE', G1.W / 2, b.y + b.h / 2 + 6);
    // les premières secondes : on montre le geste
    if (!G1.sent && !G1.drag && !G1.over) { const s = mine()[0], e = goal[goal.length - 1]; if (s && e) { const p = (t % 1.7) / 1.7, x = px(s) + (px(e) - px(s)) * p, y = py(s) + (py(e) - py(s)) * p; c.globalAlpha = p < 0.85 ? 0.95 : (1 - p) / 0.15; c.fillStyle = '#fff'; c.font = `${Math.round(32 * z)}px sans-serif`; c.fillText('👆', x + 4, y + 26 * z); c.globalAlpha = 1; } }
    gPops(G1, c); gFlash(G1, c);
  };
  return G1;
}
function playAssaut(o, done) { gameOpen({e: o.e || '🏰', t: o.t, h: 'Glisse d’un de tes points vers un quartier.', x: `<p>${o.x}</p><ul><li>Glisse ton doigt d’un de tes points vers un quartier : la moitié de l’équipe y court</li><li>Passe sur plusieurs de tes points pour partir ensemble</li><li>Quand il n’y a plus personne dedans, il est à toi</li><li>À la fin, tu gardes ce que tu tiens</li></ul>`, make: () => assautGame(o), done}); }
