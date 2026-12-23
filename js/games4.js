'use strict';
// ===================== LA CHASSE AUX RATS : ils sortent des palettes, un billet dans la bouche =====================
const RATF = b => `<ellipse cx="35" cy="66" rx="22" ry="5" fill="rgba(0,0,0,.25)"/><circle cx="15" cy="21" r="12" fill="#8f8693"/><circle cx="55" cy="21" r="12" fill="#8f8693"/><circle cx="15" cy="21" r="7" fill="#e7b3b1"/><circle cx="55" cy="21" r="7" fill="#e7b3b1"/><path d="M11 66q-3-46 24-47 27 1 24 47z" fill="#7d7480"/><path d="M22 66q0-22 13-22t13 22z" fill="#a79dad"/><circle cx="25" cy="34" r="4.200" fill="#17121a"/><circle cx="45" cy="34" r="4.200" fill="#17121a"/><circle cx="26.500" cy="32.500" r="1.400" fill="#fff"/><circle cx="46.500" cy="32.500" r="1.400" fill="#fff"/><path d="M31 42h8l-4 5z" fill="#e58f8c"/><path d="M22 44l-14-3M22 47l-14 2M48 44l14-3M48 47l14 2" stroke="#4d4452" stroke-width="1.300"/>${b ? '<g transform="rotate(-6 35 54)"><rect x="17" y="48" width="36" height="16" rx="2" fill="#9fdbb0" stroke="#2f7a4e" stroke-width="1.500"/><circle cx="35" cy="56" r="4.500" fill="#2f7a4e"/><path d="M20 51v10M50 51v10" stroke="#2f7a4e" stroke-width="1.500"/></g>' : '<path d="M29 50q6 5 12 0" stroke="#4d4452" stroke-width="1.800" fill="none"/><path d="M32 50h6v5h-6z" fill="#fff"/>'}`;
const CATF = `<ellipse cx="35" cy="66" rx="22" ry="5" fill="rgba(0,0,0,.25)"/><path d="M10 26L13 4l16 11zM60 26L57 4 41 15z" fill="#e0893c"/><path d="M14 20l1.500-9 8 6zM56 20l-1.500-9-8 6z" fill="#f4c5a8"/><path d="M9 66q-4-52 26-53 30 1 26 53z" fill="#e0893c"/><path d="M28 14l2 9M35 13v10M42 14l-2 9" stroke="#b5651f" stroke-width="3"/><path d="M20 66q0-22 15-22t15 22z" fill="#f7e3cf"/><ellipse cx="24" cy="35" rx="5" ry="6" fill="#c8f08a"/><ellipse cx="46" cy="35" rx="5" ry="6" fill="#c8f08a"/><ellipse cx="24" cy="35" rx="1.700" ry="5" fill="#17121a"/><ellipse cx="46" cy="35" rx="1.700" ry="5" fill="#17121a"/><path d="M31 43h8l-4 4z" fill="#d9706c"/><path d="M35 47q-5 6-9 2M35 47q5 6 9 2" stroke="#8a4a1c" stroke-width="1.700" fill="none"/>`;
function ratGame() {
  const DUR = 25, G1 = {over: 0, res: {hit: 0, miss: 0, cat: 0, score: 0, quit: 0}, t: 0, nx: 0.2, W: 380, H: 520, L: [], P: [], last: -1, run: 0};
  const im = {a: svgImg('ratA', 70, 72, RATF(1)), b: svgImg('ratB', 70, 72, RATF(0)), c: svgImg('ratC', 70, 72, CATF)};
  const cols = () => 3, rows = () => G1.H > 430 ? 4 : 3, holes = () => { const o = [], c = cols(), r = rows(); for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) o.push({x: G1.W * (i + 0.5) / c + (j % 2 ? 8 : -8), y: G1.H * (0.17 + 0.8 * (j + 0.5) / r)}); return o; };
  const K = () => clamp(Math.min(G1.W / 380, G1.H / 520), 0.7, 1.35);
  const pop = (t, x, y, c) => G1.P.push({t: 0, x, y, s: t, c});
  G1.size = (w, h) => { G1.W = w; G1.H = h; };
  const end = () => { const r = G1.res, n = r.hit + r.miss; r.score = n ? Math.round(clamp((r.hit - r.cat * 1.5) / n * 100)) : 0; G1.over = 1; sfx(r.score >= 60 ? 'win' : 'lose'); };
  G1.step = dt => {
    G1.t += dt; G1.nx -= dt; const k = G1.t / DUR, H = holes();
    if (G1.nx <= 0 && G1.t < DUR - 0.9) { const f = H.map((_, i) => i).filter(i => i !== G1.last && !G1.L.some(r => r.i === i)); if (f.length) { const i = pick(f), cat = chance(0.15) && !G1.L.some(r => r.cat); G1.last = i; G1.L.push({i, t: 0, d: (cat ? 1.2 : 1.12 - 0.5 * k) * rnd(0.92, 1.1), cat, im: cat ? im.c : chance(0.75) ? im.a : im.b, h: 0}); } G1.nx = rnd(0.48, 0.76) * (1 - 0.46 * k) * (chance(0.12 + 0.2 * k) ? 0.25 : 1); }
    for (const r of G1.L) { r.t += dt; if (r.h) r.h += dt; else if (r.t > r.d) { r.gone = 1; if (!r.cat) { G1.res.miss++; G1.run = 0; const p = H[r.i]; if (p) pop('MIAM', p.x, p.y - 30, '#ff9c8a'); } } if (r.h > 0.22) r.gone = 1; }
    G1.L = G1.L.filter(r => !r.gone); for (const p of G1.P) p.t += dt; G1.P = G1.P.filter(p => p.t < 0.8); if (G1.t >= DUR && !G1.L.some(r => !r.h)) end();
  };
  G1.tap = (x, y) => {
    const H = holes(), z = K(); let b = null, d = 62 * z; for (const r of G1.L) { if (r.h) continue; const p = H[r.i]; if (!p) continue; const q = Math.hypot(p.x - x, p.y - 22 * z - y); if (q < d) { d = q; b = r; } }
    if (!b) { sfx('pas'); return; } b.h = 0.001; const p = H[b.i]; if (b.cat) { G1.res.cat++; G1.run = 0; pop('MIAOU !', p.x, p.y - 40 * z, '#ffd257'); sfx('bad'); } else { G1.res.hit++; G1.run++; pop(G1.run > 0 && G1.run % 5 === 0 ? G1.run + ' D’AFFILÉE !' : ['PAF', 'RENDS ÇA', 'OUST', 'HEP'][ri(0, 3)], p.x, p.y - 40 * z, '#b6f03c'); sfx(G1.run % 5 === 0 ? 'top' : 'ok'); }
  };
  G1.draw = (c, W, H1) => {
    const z = K(), H = holes(); c.fillStyle = '#4a3d4f'; c.fillRect(0, 0, W, H1); c.fillStyle = '#5a4b60'; for (let i = 0; i < 9; i++) c.fillRect(i * W / 8 - 2, 0, 4, H1); c.fillStyle = '#ffe9a8'; for (const x of [0.2, 0.5, 0.8]) c.fillRect(W * x - 24, 8, 48, 6);
    H.forEach((p, i) => {
      const r = G1.L.find(q => q.i === i), w = 104 * z;
      // la palette, derrière
      c.fillStyle = '#2b2130'; c.beginPath(); c.ellipse(p.x, p.y + 4 * z, 42 * z, 13 * z, 0, 0, 7); c.fill();
      if (r) { const up = r.h ? 1 : Math.min(1, r.t / 0.14, (r.d - r.t) / 0.14), s = 74 * z * (r.h ? 1 - r.h * 1.6 : 1), sh = r.h ? Math.sin(r.h * 70) * 4 : 0; c.save(); c.beginPath(); c.rect(p.x - 60 * z, p.y - 90 * z, 120 * z, 96 * z); c.clip(); if (r.im.complete && r.im.naturalWidth) c.drawImage(r.im, p.x - s / 2 + sh, p.y + 8 * z - s * up, s, s * 72 / 70); c.restore(); }
      // les liasses, devant
      for (let q = 0; q < 4; q++) { const x = p.x - w / 2 + q * w / 4, y = p.y + 8 * z; c.fillStyle = ['#9fdbb0', '#ffb365', '#a9c8f0', '#e6b3d9'][(i + q) % 4]; c.fillRect(x + 1, y, w / 4 - 2, 13 * z); c.fillStyle = '#fdf6e4'; c.fillRect(x + w / 8 - 3 * z, y, 6 * z, 13 * z); c.fillStyle = ['#a9c8f0', '#e6b3d9', '#9fdbb0', '#ffb365'][(i + q) % 4]; c.fillRect(x + 1, y + 14 * z, w / 4 - 2, 10 * z); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x + 1, y + 10 * z, w / 4 - 2, 3 * z); }
    });
    c.textAlign = 'center'; for (const p of G1.P) { c.globalAlpha = 1 - p.t / 0.8; c.font = `italic 800 ${Math.round(21 * z)}px "Barlow Condensed",sans-serif`; const tw = c.measureText(p.s).width / 2, x = clamp(p.x, tw + 6, W - tw - 6), y = p.y - p.t * 36; c.strokeStyle = 'rgba(30,14,36,.85)'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeText(p.s, x, y); c.fillStyle = p.c; c.fillText(p.s, x, y); } c.globalAlpha = 1;
  };
  G1.hud = () => String(G1.res.hit); G1.bar = () => 1 - G1.t / DUR; G1.lives = () => G1.res.miss ? '💸 ' + G1.res.miss : ''; return G1;
}
function playRats(done) { gameOpen({e: '🐀', t: 'La chasse aux rats', h: 'Touche les rats. Pas les chats.', x: `<p>Ils sortent des palettes avec tes billets. Tu as vingt-cinq secondes.</p><div class="cast"><span><svg viewBox="0 0 70 72" width="78" height="80">${RATF(1)}</svg><small>Lui, tu le touches</small></span><span><svg viewBox="0 0 70 72" width="78" height="80">${CATF}</svg><small>Lui, il travaille pour toi</small></span></div>`, make: ratGame, done}); }
