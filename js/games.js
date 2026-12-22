'use strict';
// ===================== LES MINI-JEUX : le guet et le convoi (dessinés sur un canvas) =====================
let GM = null;   // la partie en cours : {step(dt), draw(ctx), tap(x, y), over, res}
const GMI = {};  // images des personnages
function svgImg(key, w, h, inner, z) { if (GMI[key]) return GMI[key]; z = z || 3; const i = new Image(); i.width = w * z; i.height = h * z; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * z}" height="${h * z}" viewBox="0 0 ${w} ${h}">${inner}</svg>`); GMI[key] = i; return i; }
function gameOpen(o) {
  const el = $('#game'); if (!el) { o.done({quit: 1, score: 0}); return; }
  el.hidden = false; document.body.classList.add('lock');
  el.innerHTML = `<div class="mid"><div class="em">${o.e}</div><h2>${o.t}</h2>${o.x}<button class="bigb" id="gm-go">C’est parti</button><button class="bigb s" id="gm-no">Laisser tomber</button></div>`;
  const close = r => { cancelAnimationFrame(raf); GM = null; el.hidden = true; el.innerHTML = ''; document.body.classList.remove('lock'); window.removeEventListener('resize', size); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('blur', up); o.done(r); };
  const up = () => { if (GM && GM.up) GM.up(); };
  let raf = 0, cv, cx, W = 0, H = 0, last = 0, cd = 0;
  const size = () => { if (!cv) return; const b = cv.parentNode.getBoundingClientRect(), d = Math.min(2.5, window.devicePixelRatio || 1); W = Math.max(200, b.width); H = Math.max(200, b.height); cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(d, 0, 0, d, 0, 0); if (GM) GM.size(W, H); };
  $('#gm-no').onclick = () => close({quit: 1, score: 0, none: 1});
  $('#gm-go').onclick = () => {
    sonGo(); el.innerHTML = `<div class="gt"><b id="gm-s">0</b><span class="tb"><i id="gm-b" style="width:100%"></i></span><span id="gm-l"></span><button id="gm-q" aria-label="Quitter">✕</button></div><div class="gs"><canvas id="gm-c"></canvas><div class="cdw" id="gm-cd"></div></div><p class="gh" id="gm-h">${o.h}</p>`;
    cv = $('#gm-c'); cx = cv.getContext('2d'); GM = o.make(); size(); window.addEventListener('resize', size); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('blur', up); $('#gm-q').onclick = () => { GM.over = 1; GM.res.quit = 1; };
    const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (cd <= 0 && GM) GM.tap(...pt(e)); }); cv.addEventListener('pointermove', e => { if (GM && GM.move && cd <= 0 && (e.buttons || e.pointerType === 'touch')) GM.move(...pt(e)); });
    GM.key = k => {}; cd = 2.7; let shown = 9;
    const loop = t => {
      if (!GM) return; const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
      if (cd > 0) { cd -= dt; const n = Math.ceil(cd / 0.9), c = $('#gm-cd'); if (n !== shown) { shown = n; if (c) c.innerHTML = n > 0 ? `<span class="cd">${n}</span>` : ''; sfx(n > 0 ? 'cnt' : 'go'); } if (cd <= 0 && c) c.innerHTML = ''; }
      else if (!GM.over) GM.step(dt); else { GM.end = (GM.end || 0) + dt; if (GM.end > 0.7 || GM.res.quit) { const r = GM.res; close(r); return; } }
      cx.clearRect(0, 0, W, H); GM.draw(cx, W, H); const s = $('#gm-s'), b = $('#gm-b'), l = $('#gm-l'); if (s) s.textContent = GM.hud(); if (b) b.style.width = clamp(GM.bar() * 100) + '%'; if (l) l.textContent = GM.lives();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };
}
document.addEventListener('keydown', e => { if (GM && GM.arrow && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); GM.arrow(e.key === 'ArrowLeft' ? -1 : 1); } if (GM && (e.key === ' ' || e.key === 'ArrowUp')) { e.preventDefault(); if (GM.space) GM.space(); } });
document.addEventListener('keyup', e => { if (GM && GM.up && [' ', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) GM.up(); });

// ---------- Le guet ----------
const EARP = '<path d="M34.500 25q4 3 2 9" stroke="#fff" stroke-width="1.800" fill="none"/><circle cx="34" cy="24.500" r="1.900" fill="#fff"/>', SUNG = '<path d="M14.500 21h8.500q1 5-4 5t-4.500-5zM25 21h8.500q1 5-4 5t-4.500-5z" fill="#101116"/><path d="M22 22h4" stroke="#101116" stroke-width="1.400"/>';
const wrapG = (p, o, over, before) => `${before || ''}${guy(p, 34, 104, Object.assign({s: 1, still: 1}, o))}<g transform="translate(10 6)">${over || ''}</g>`;
const CASTG = {
  uni: () => [1, wrapG(copP(ri(0, 3)), {kind: 'cop', top: '#17336e', pant: '#141a2b'})],
  civ: () => [1, wrapG({id: 'civ' + ri(0, 5), g: 'h', e: pick(FACES_H), age: 38, mood: 40, nrj: 70}, {top: pick(['#3a3f4a', '#5a4a3c', '#26313f']), pant: '#20345c'}, EARP + SUNG + '<rect x="12" y="64" width="24" height="8" rx="3" fill="#f07a24"/><path d="M36 48l5-9" stroke="#15171c" stroke-width="3"/>')],
  mamc: () => [1, wrapG({id: 'mm' + ri(0, 3), g: 'f', e: pick(FACES_F), age: 74, mood: 40, nrj: 70}, {top: '#a06aa8', pant: '#141a2b'}, EARP + SUNG + '<path d="M38 66l8 30" stroke="#7a5a3e" stroke-width="3"/>')],
  mam: () => [0, wrapG({id: 'mk' + ri(0, 5), g: 'f', e: pick(FACES_F), age: 76, mood: 78, nrj: 80}, {top: pick(['#d4849c', '#8fb08a', '#c9a45c']), pant: '#6a6f78'}, '<rect x="38" y="66" width="13" height="22" rx="2" fill="#c43b3b"/><path d="M40 66l-3-12" stroke="#4a4550" stroke-width="2"/><circle cx="44" cy="91" r="3.500" fill="#1b1d22"/>')],
  fac: () => [0, wrapG({id: 'fc' + ri(0, 3), g: pick(['h', 'f']), e: pick(FACES_H), age: 40, mood: 66, nrj: 80}, {top: '#f0b429', pant: '#1d3a78', cap: '#1d3a78'}, '<rect x="30" y="56" width="16" height="14" rx="2" fill="#1d3a78"/><path d="M33 60h10M33 64h7" stroke="#fff" stroke-width="1.500"/>')],
  jog: () => [0, wrapG({id: 'jg' + ri(0, 5), g: pick(['h', 'f']), e: pick(FACES_F), age: 28, mood: 70, nrj: 90}, {top: '#7CE0C3', pant: '#e0559a'}, '<path d="M12.500 22C12 4 36 4 35.500 22" stroke="#e23b2e" stroke-width="2.600" fill="none"/><rect x="10" y="20" width="5" height="8" rx="2" fill="#e23b2e"/><rect x="33" y="20" width="5" height="8" rx="2" fill="#e23b2e"/>')],
  cli: () => [0, wrapG({id: 'cl' + ri(0, 14), g: pick(['h', 'f']), e: pick(FACES_H.concat(FACES_F)), age: ri(19, 45), mood: ri(40, 80), nrj: 70}, {})],
  liv: () => [0, wrapG({id: 'lv' + ri(0, 4), g: 'h', e: pick(FACES_H), age: 25, mood: 60, nrj: 80}, {top: '#1f9a62', pant: '#1f2430'}, '', '<rect x="0" y="44" width="24" height="26" rx="3" fill="#35c46a"/><path d="M4 57h16" stroke="#fff" stroke-width="2"/>')]
};
function guetGame() {
  const DUR = 40, G1 = {over: 0, res: {hit: 0, miss: 0, false: 0, score: 0, quit: 0}, t: 0, nx: 0.3, W: 380, H: 500, L: [], P: [], sh: 0, bag: []};
  const sky = SKY[S ? skyK() : 'soir']; const lanes = () => [0.40, 0.62, 0.86].map(y => y * G1.H), sc = i => [0.62, 0.8, 1][i] * clamp(G1.H / 520, 0.72, 1.15);
  G1.size = (w, h) => { G1.W = w; G1.H = h; };
  const spawn = () => {
    const k = G1.t / DUR; if (!G1.bag.length) G1.bag = shuf(['c', 'c', 'c', 'n', 'n', 'n', 'n', 'n']); const c = G1.bag.pop() === 'c', ty = c ? (k > 0.55 && chance(0.34) ? 'mamc' : k > 0.16 && chance(0.62) ? 'civ' : 'uni') : pick(['mam', 'fac', 'jog', 'cli', 'cli', 'liv', 'mam']), d = CASTG[ty](), ln = ri(0, 2);
    G1.L.push({cop: d[0], ty, im: svgImg('g' + ty + hsh(d[1]), 68, 110, d[1]), x: -34, ln, v: rnd(62, 84) * (1 + k * 0.75) * [0.78, 0.9, 1.05][ln] * (ty === 'jog' ? 1.35 : ty === 'mam' ? 0.75 : 1) * G1.W / 380, b: rnd(0, 6), st: 0});
  };
  G1.step = dt => {
    G1.t += dt; G1.nx -= dt; const k = G1.t / DUR; if (G1.nx <= 0 && G1.t < DUR - 2) { spawn(); G1.nx = rnd(0.85, 1.25) * (1 - k * 0.48); }
    for (const w of G1.L) { w.b += dt * 9; w.x += (w.st ? -2.8 : 1) * w.v * dt; if (!w.st && w.x > G1.W - 42) { w.gone = 1; if (w.cop) { G1.res.miss++; G1.sh = 0.35; pop('PASSÉ !', G1.W - 60, lanes()[w.ln] - 90, '#ff6b6b'); sfx('alarm'); } } if (w.x < -70) w.gone = 1; }
    G1.L = G1.L.filter(w => !w.gone); for (const p of G1.P) p.t += dt; G1.P = G1.P.filter(p => p.t < 0.9); G1.sh = Math.max(0, G1.sh - dt);
    if (G1.t >= DUR && !G1.L.some(w => w.cop && !w.st) || G1.res.miss >= 5) end();
  };
  const end = () => { const r = G1.res; r.score = Math.round(clamp(100 * r.hit / Math.max(1, r.hit + r.miss * 1.35 + r.false * 0.8))); G1.over = 1; sfx(r.score >= 75 ? 'win' : r.score >= 45 ? 'ok' : 'lose'); };
  const pop = (t, x, y, c) => G1.P.push({t: 0, x: clamp(x, 40, G1.W - 40), y, s: t, c});
  G1.tap = (x, y) => {
    const Y = lanes(); let b = null, bd = 1e9; for (const w of G1.L) { if (w.st) continue; const s = sc(w.ln), dx = Math.abs(x - w.x), dy = Math.abs(y - (Y[w.ln] - 48 * s)); if (dx < 34 * s + 8 && dy < 58 * s + 6) { const d = dx + dy * 0.4 - w.ln * 8; if (d < bd) { bd = d; b = w; } } }
    if (!b) return; b.st = 1; if (b.cop) { G1.res.hit++; pop('ARAH !', b.x, Y[b.ln] - 104 * sc(b.ln), '#ffe08a'); sfx('top'); } else { G1.res.false++; pop({mam: 'Mais enfin !', fac: 'Recommandé ?!', jog: 'Mon chrono !', cli: 'Hé !', liv: 'Ma pizza !'}[b.ty] || 'Hé !', b.x, Y[b.ln] - 104 * sc(b.ln), '#ffb3b3'); sfx('bad'); }
  };
  G1.hud = () => String(G1.res.hit); G1.bar = () => 1 - G1.t / DUR; G1.lives = () => '🚨'.repeat(Math.min(5, G1.res.miss)) + '○'.repeat(Math.max(0, 5 - G1.res.miss));
  G1.draw = (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H * 0.34); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.34);
    const cols = ['#a9988f', '#8f8088', '#b9a896', '#9b8b84']; [[0, 0.27, 0.05], [0.25, 0.21, 0.12], [0.46, 0.3, 0.02], [0.76, 0.26, 0.09]].forEach((b, i) => { const x = b[0] * W, w = b[1] * W, y = b[2] * H; c.fillStyle = cols[i]; c.fillRect(x, y, w, H * 0.29 - y); for (let r = 0; r < Math.floor((H * 0.27 - y) / 19); r++) for (let k = 0; k < Math.floor(w / 21); k++) { c.fillStyle = hsh(i + ':' + r + ':' + k) % 5 < 2 ? '#ffd57a' : '#4a4058'; c.fillRect(x + 7 + k * 21, y + 8 + r * 19, 11, 10); } });
    c.fillStyle = '#7d727a'; c.fillRect(0, H * 0.29, W, H * 0.14); c.fillStyle = '#8f8389'; c.fillRect(0, H * 0.43, W, H * 0.22); c.fillStyle = '#a0939a'; c.fillRect(0, H * 0.65, W, H * 0.35); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (const y of [0.43, 0.65]) { c.beginPath(); c.moveTo(0, y * H); c.lineTo(W, y * H); c.stroke(); }
    // le hall à droite
    c.fillStyle = '#5d4b50'; c.fillRect(W - 40, H * 0.2, 40, H * 0.72); c.fillStyle = '#ffd98a'; c.fillRect(W - 32, H * 0.27, 26, H * 0.6); c.fillStyle = '#f07a24'; c.fillRect(W - 44, H * 0.18, 44, 12); c.save(); c.translate(W - 14, H * 0.58); c.rotate(-Math.PI / 2); c.fillStyle = '#5d4b50'; c.font = '800 20px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('LE HALL', 0, 0); c.restore();
    const Y = lanes(); for (const w of G1.L.slice().sort((a, b) => a.ln - b.ln)) { const s = sc(w.ln), y = Y[w.ln] + Math.abs(Math.sin(w.b)) * -4 * s; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(w.x, Y[w.ln] + 2, 20 * s, 5 * s, 0, 0, 7); c.fill(); if (w.im.complete && w.im.naturalWidth) { c.save(); c.translate(w.x, y); c.scale(w.st ? -s : s, s); c.rotate(Math.sin(w.b) * 0.035); c.drawImage(w.im, -34, -106, 68, 110); c.restore(); } }
    c.textAlign = 'center'; for (const p of G1.P) { c.globalAlpha = 1 - p.t / 0.9; c.font = 'italic 800 25px "Barlow Condensed",sans-serif'; c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,30,.75)'; c.strokeText(p.s, p.x, p.y - p.t * 34); c.fillStyle = p.c; c.fillText(p.s, p.x, p.y - p.t * 34); } c.globalAlpha = 1;
    if (G1.sh > 0) { c.fillStyle = `rgba(226,59,46,${G1.sh * 0.9})`; c.fillRect(0, 0, W, H); }
  };
  return G1;
}
function playGuet(done) {
  const im = t => { const d = CASTG[t](); return `<svg width="62" height="100" viewBox="0 0 68 110">${d[1]}</svg>`; };
  gameOpen({e: '👀', t: 'Le guet', h: 'Touche les flics avant qu’ils arrivent au hall.', x: `<p>Quarante secondes. Touche les flics avant qu’ils entrent. Pas les mamies, pas le facteur.</p><div class="cast"><span>${im('uni')}<small>Uniforme</small></span><span>${im('civ')}<small>En civil : oreillette, lunettes</small></span><span>${im('mam')}<small>Elle, non</small></span></div>`, make: guetGame, done});
}

// ---------- Le convoi ----------
function roadGame() {
  const DUR = 38, N = 4, G1 = {over: 0, res: {ok: 0, hits: 0, quit: 0, score: 0}, t: 0, d: 0, W: 380, H: 520, ln: 1, x: 1, O: [], P: [], nx: 0.7, inv: 0, sh: 0, off: 0, blk: [0.42, 0.8], warn: 0, warnL: 0};
  G1.size = (w, h) => { G1.W = w; G1.H = h; }; const rw = () => Math.min(G1.W * 0.86, 380), rx = () => (G1.W - rw()) / 2, lx = i => rx() + rw() / N * (i + 0.5), cy = () => G1.H * 0.8;
  const spd = () => (270 + 215 * G1.t / DUR) * G1.H / 520, pop = (s, c) => G1.P.push({t: 0, s, c, x: lx(G1.x), y: cy() - 60});
  const go = d => { const n = clamp(G1.ln + d, 0, N - 1); if (n !== G1.ln) { G1.ln = n; sfx('tap'); } };
  G1.arrow = go; G1.tap = (x) => { G1.dx = x; go(x < G1.W / 2 ? -1 : 1); }; G1.move = x => { if (G1.dx == null) { G1.dx = x; return; } if (Math.abs(x - G1.dx) > rw() / N * 0.8) { go(x > G1.dx ? 1 : -1); G1.dx = x; } };
  const CL = ['#d9dde3', '#2c72cf', '#c43b3b', '#8b919b', '#e2a312', '#3c7a57'];
  const spawn = () => { const free = ri(0, N - 1), n = chance(0.3 + G1.t / DUR * 0.34) ? 2 : 1, ls = shuf([0, 1, 2, 3].filter(i => i !== free)).slice(0, n), vv = rnd(0.42, 0.46); for (const l of ls) { const tr = chance(0.2); G1.O.push({l, y: -80, h: tr ? 118 : 66, w: tr ? 40 : 33, v: vv, c: pick(CL), k: tr ? 'truck' : chance(0.13) ? 'cone' : 'car'}); } if (chance(0.13)) G1.O.push({l: free, y: -80, h: 26, w: 26, v: 0, k: 'cafe'}); };
  G1.step = dt => {
    G1.t += dt; const v = spd(), p = G1.t / DUR; G1.off += v * dt; G1.x += (G1.ln - G1.x) * Math.min(1, dt * 13); G1.inv = Math.max(0, G1.inv - dt); G1.sh = Math.max(0, G1.sh - dt); G1.nx -= dt; if (G1.warn > 0) { G1.warn -= dt; if (G1.warn <= 0) { for (let i = 0; i < N; i++) if (i !== G1.warnL) G1.O.push({l: i, y: -80, h: 46, w: rw() / N * 0.92, v: 0, k: 'pol'}); G1.nx = 1.7; } }
    if (G1.blk.length && p > G1.blk[0] && G1.warn <= 0) { G1.nx = 9; const fr = [0, 1, 2, 3].filter(l => !G1.O.some(q => q.l === l && q.k !== 'cafe' && q.y < cy() - 10)); if (fr.length) { G1.blk.shift(); G1.warn = 1.7; G1.warnL = pick(fr); sfx('alarm'); } }
    if (G1.nx <= 0 && p < 0.95) { spawn(); G1.nx = rnd(0.8, 1.12) * (1 - p * 0.24); }
    for (const o of G1.O) { o.y += v * (1 - o.v) * dt; if (!o.done && Math.abs(o.y - cy()) < (o.h + 60) / 2 - 7 && Math.abs(lx(o.l) - lx(0) - (G1.x * rw() / N)) < (o.w + 32) / 2 - 7) { o.done = 1; if (o.k === 'cafe') { o.gone = 1; if (G1.res.hits) { G1.res.hits--; pop('Réparé !', '#9dffc4'); } else { G1.t += 1.2; pop('Café !', '#ffe08a'); } sfx('ok'); } else if (G1.inv <= 0) { G1.res.hits++; G1.inv = 1.3; G1.sh = 0.4; if (o.k === 'cone') o.gone = 1; pop(pick(['Aïe', 'La peinture !', 'Le rétro !', 'Oups']), '#ff9a9a'); sfx('bad'); if (G1.res.hits >= 3) { G1.over = 1; sfx('lose'); } } } }
    G1.O = G1.O.filter(o => !o.gone && o.y < G1.H + 130); for (const q of G1.P) q.t += dt; G1.P = G1.P.filter(q => q.t < 0.9);
    if (G1.t >= DUR && !G1.over) { G1.over = 1; G1.res.ok = 1; sfx('win'); }
  };
  G1.hud = () => Math.round(clamp(G1.t / DUR * 100)) + ' %'; G1.bar = () => G1.t / DUR; G1.lives = () => '❤️'.repeat(Math.max(0, 3 - G1.res.hits)) + '🖤'.repeat(Math.min(3, G1.res.hits));
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const car = (c, x, y, w, h, col, me1) => { c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x - w / 2 + 3, y - h / 2 + 5, w, h, 9); c.fill(); c.fillStyle = '#121318'; for (const [a, b] of [[-1, -0.3], [1, -0.3], [-1, 0.28], [1, 0.28]]) c.fillRect(x + a * w / 2 - 3, y + b * h - 7, 6, 14); c.fillStyle = col; rr(c, x - w / 2, y - h / 2, w, h, 9); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - w / 2 + 5, y - h * 0.42, w - 10, 3); c.fillStyle = '#1d2733'; rr(c, x - w * 0.37, y - h * 0.24, w * 0.74, h * 0.19, 4); c.fill(); rr(c, x - w * 0.35, y + h * 0.2, w * 0.7, h * 0.13, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; rr(c, x - w * 0.34, y - h * 0.03, w * 0.68, h * 0.21, 4); c.fill(); c.fillStyle = me1 ? '#fff6c9' : '#ff5d5d'; c.fillRect(x - w / 2 + 3, me1 ? y - h / 2 : y + h / 2 - 4, 8, 4); c.fillRect(x + w / 2 - 11, me1 ? y - h / 2 : y + h / 2 - 4, 8, 4); if (me1) { c.fillStyle = '#ff5d5d'; c.fillRect(x - w / 2 + 3, y + h / 2 - 4, 8, 4); c.fillRect(x + w / 2 - 11, y + h / 2 - 4, 8, 4); } };
  G1.draw = (c, W, H) => {
    c.fillStyle = '#1f2b26'; c.fillRect(0, 0, W, H); const X = rx(), R = rw(), o = G1.off;
    for (let i = 0; i < 9; i++) { const y = ((i * 97 + o) % (H + 120)) - 60, z = hsh('t' + (i + Math.floor((i * 97 + o) / (H + 120)) * 9)); for (const sd of [0, 1]) { const tx = sd ? X + R + (W - X - R) * 0.5 : X * 0.5; c.fillStyle = z % 3 ? '#2f4a3a' : '#3a5a45'; c.beginPath(); c.arc(tx + (z % 7) - 3, y + sd * 40, 9 + z % 7, 0, 7); c.fill(); } }
    c.fillStyle = '#34323c'; c.fillRect(X, 0, R, H); c.fillStyle = '#e9e4d6'; c.fillRect(X + 4, 0, 3, H); c.fillRect(X + R - 7, 0, 3, H); for (let i = 1; i < N; i++) for (let y = -60 + (o % 64); y < H; y += 64) c.fillRect(X + R / N * i - 1.5, y, 3, 30);
    if (G1.warn > 0) { const k = Math.sin(G1.warn * 16) > 0; c.fillStyle = k ? 'rgba(70,140,255,.32)' : 'rgba(255,70,70,.28)'; c.fillRect(X, 0, R, H * 0.3); c.fillStyle = 'rgba(120,255,170,.24)'; c.fillRect(X + R / N * G1.warnL, 0, R / N, H); c.fillStyle = '#b8ffd2'; c.font = 'italic 800 34px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('↓', lx(G1.warnL), H * 0.2 + 22); c.fillStyle = '#fff'; c.font = 'italic 800 26px "Barlow Condensed",sans-serif'; c.fillText('BARRAGE !', W / 2, 42); }
    for (const q of G1.O) { const x = lx(q.l); if (q.k === 'cafe') { c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('☕', x, q.y + 9); } else if (q.k === 'cone') { c.fillStyle = '#f07a24'; c.beginPath(); c.moveTo(x, q.y - 16); c.lineTo(x + 13, q.y + 14); c.lineTo(x - 13, q.y + 14); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 7, q.y - 1, 14, 5); } else if (q.k === 'pol') { c.fillStyle = '#eef1f5'; rr(c, x - q.w / 2, q.y - 18, q.w, 36, 7); c.fill(); c.fillStyle = '#2456b8'; c.fillRect(x - q.w / 2, q.y - 4, q.w, 8); const k = Math.sin(G1.t * 18 + q.l) > 0; c.fillStyle = k ? '#3f8cff' : '#ff4d4d'; c.fillRect(x - 11, q.y - 24, 10, 6); c.fillStyle = k ? '#ff4d4d' : '#3f8cff'; c.fillRect(x + 1, q.y - 24, 10, 6); } else if (q.k === 'truck') { c.fillStyle = '#121318'; c.fillRect(x - 22, q.y - 48, 44, 12); c.fillRect(x - 22, q.y + 34, 44, 12); c.fillStyle = q.c; rr(c, x - 20, q.y - 59, 40, 30, 5); c.fill(); c.fillStyle = '#e8e4dc'; c.fillRect(x - 20, q.y - 26, 40, 84); c.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < 4; k++) c.fillRect(x - 20, q.y - 14 + k * 20, 40, 2); c.fillStyle = '#ff5d5d'; c.fillRect(x - 17, q.y + 54, 9, 4); c.fillRect(x + 8, q.y + 54, 9, 4); } else car(c, x, q.y, q.w, q.h, q.c); }
    const mx = lx(0) + G1.x * R / N, y = cy(), g = c.createLinearGradient(0, y - 210, 0, y - 30); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(1, 'rgba(255,240,190,.3)'); c.fillStyle = g; c.beginPath(); c.moveTo(mx - 12, y - 30); c.lineTo(mx - 52, y - 210); c.lineTo(mx + 52, y - 210); c.lineTo(mx + 12, y - 30); c.fill();
    if (!(G1.inv > 0 && Math.floor(G1.inv * 12) % 2)) { c.save(); c.translate(mx, y); c.rotate((G1.ln - G1.x) * 0.22); car(c, 0, 0, 34, 66, '#f07a24', 1); c.restore(); }
    c.textAlign = 'center'; for (const p of G1.P) { c.globalAlpha = 1 - p.t / 0.9; c.font = 'italic 800 25px "Barlow Condensed",sans-serif'; c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,30,.8)'; c.strokeText(p.s, p.x, p.y - p.t * 40); c.fillStyle = p.c; c.fillText(p.s, p.x, p.y - p.t * 40); } c.globalAlpha = 1; if (G1.sh > 0) { c.fillStyle = `rgba(226,59,46,${G1.sh * 0.8})`; c.fillRect(0, 0, W, H); }
  };
  return G1;
}
function playGoFast(done) { gameOpen({e: '🏎️', t: 'Le convoi', h: 'Touche à gauche ou à droite pour changer de file.', x: '<p>Trente-huit secondes de route de nuit. Touche à gauche ou à droite pour changer de file.</p><ul><li>Trois chocs et c’est fini</li><li>☕ répare un choc</li><li>Barrage : prends la file verte</li></ul>', make: roadGame, done}); }
