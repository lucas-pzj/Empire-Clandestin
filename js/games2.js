'use strict';
// ===================== QUATRE MINI-JEUX DE PLUS : la soirée, la belle, la mer, la montagne =====================
// petits outils de dessin partagés
const gRR = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const gFont = (z, it) => `${it === false ? '600' : 'italic 800'} ${z}px "Barlow Condensed",Barlow,sans-serif`;
function gPops(G1, c, dt) { if (dt) { for (const p of G1.P) p.t += dt; G1.P = G1.P.filter(p => p.t < 0.95); return; } c.textAlign = 'center'; for (const p of G1.P) { c.globalAlpha = 1 - p.t / 0.95; c.font = gFont(p.z || 26); c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,30,.8)'; c.strokeText(p.s, p.x, p.y - p.t * 38); c.fillStyle = p.c; c.fillText(p.s, p.x, p.y - p.t * 38); } c.globalAlpha = 1; }
const gPop = (G1, s, x, y, c, z) => G1.P.push({t: 0, s, x: clamp(x, 50, G1.W - 50), y, c: c || '#fff', z});
const gFlash = (G1, c) => { if (G1.sh > 0) { c.fillStyle = `rgba(226,59,46,${G1.sh * 0.8})`; c.fillRect(0, 0, G1.W, G1.H); } };
function gWrap(c, t, w) { const o = []; let l = ''; for (const m of t.split(' ')) { const n = l ? l + ' ' + m : m; if (c.measureText(n).width > w && l) { o.push(l); l = m; } else l = n; } if (l) o.push(l); return o; }

// ---------- La soirée : trier la file ----------
const NUITL = {
  ok: ['Comme d’hab, chef.', 'La même que mardi.', 'Il fait froid, hein ?', 'Vous prenez les pièces ?', 'Dépêche, j’ai un train.', 'Et une canette avec, s’il te plaît.', 'Vous êtes mieux notés que mon coiffeur.', 'Moi c’est Kévin.', 'Je suis venu à pied. De loin.', 'Pas de musique, ce soir ?', 'C’est pour ma grand-mère. Non, c’est pour moi.', 'Mon ex est dans la file, fais vite.'],
  cop: ['Bonsoir. Je voudrais acheter de la drogue, s’il vous plaît.', 'C’est pour ma consommation personnelle, citoyen.', 'Et votre responsable, il est là ?', 'Je suis un client. Un client tout à fait normal.', 'Vous avez un reçu ? Pour mes archives.', 'Parlez plus fort, vers ma veste.', 'Vous êtes implantés ici depuis longtemps ?', 'Quelle belle organisation. Vous êtes combien ?'],
  kid: ['J’ai 18 ans. Et demi. Depuis demain.', 'C’est pour mon grand frère.', 'Je dois rentrer avant 18 h.', 'J’ai cassé ma tirelire.', 'Vous êtes fort en divisions ?'],
  press: ['Et ça rapporte combien, à peu près ?', 'On peut vous filmer de dos ?', 'C’est pour une émission. Très respectueuse.', 'Un mot pour nos lecteurs ?'],
  mal: ['Je vois… deux fois toi.', 'J’ai froid. J’ai chaud. J’ai froid.', 'Attends… faut que je m’assoie.', 'C’est normal, mes mains ?']
};
const SAC = '<path d="M7 44q-7 4-6 22 0 5 6 5h6V44z" fill="#e23b2e"/><path d="M41 44q7 4 6 22 0 5-6 5h-6V44z" fill="#e23b2e"/><path d="M14 42v22M34 42v22" stroke="#b32419" stroke-width="3.500"/>', CAMP = '<path d="M14 42l8 20M34 42l-8 20" stroke="#15171c" stroke-width="2"/><rect x="14" y="60" width="20" height="13" rx="2.500" fill="#22252b"/><circle cx="24" cy="66.500" r="4.600" fill="#7fb6d4"/><circle cx="24" cy="66.500" r="2" fill="#17344a"/><rect x="29" y="57.500" width="4" height="3" fill="#e23b2e"/>', SUEUR = '<g fill="#7cc4ee"><path d="M12 15q-2.500 4 0 5.500 2.500-1.500 0-5.500zM36.500 13q-2.500 4 0 5.500 2.500-1.500 0-5.500zM10 28q-2 3.500 0 4.600 2-1.100 0-4.600z"/></g>';
const CASTN = {
  ok: () => { const d = chance(0.22); return wrapG({id: 'no' + ri(0, 40), g: pick(['h', 'f']), e: pick(FACES_H.concat(FACES_F)), age: ri(20, 58), mood: ri(45, 85), nrj: 75}, {}, d ? SUNG : ''); },
  cop: k => wrapG({id: 'nc' + ri(0, 14), g: pick(['h', 'f']), e: pick(FACES_H.concat(FACES_F)), age: ri(30, 48), mood: 58, nrj: 75}, {top: pick(['#3a3f4a', '#5a4a3c', '#26313f', '#4b5a34']), pant: '#20345c'}, EARP + (k < 0.4 || chance(0.4) ? SUNG : '')),
  kid: () => wrapG({id: 'nk' + ri(0, 9), g: pick(['h', 'f']), e: pick(FACES_H.concat(FACES_F)), age: 18, mood: 74, nrj: 90}, {top: pick(['#7CE0C3', '#f0b429', '#8fb7ff'])}, SAC),
  press: () => wrapG({id: 'np' + ri(0, 6), g: pick(['h', 'f']), e: pick(FACES_H.concat(FACES_F)), age: ri(28, 45), mood: 78, nrj: 85}, {top: '#c9a45c'}, CAMP),
  mal: () => wrapG({id: 'nm' + ri(0, 9), g: pick(['h', 'f']), e: pick(FACES_H.concat(FACES_F)), age: ri(20, 34), mood: 22, nrj: 8}, {top: '#8b919b'}, SUEUR)
};
function soirGame(name, col) {
  const DUR = 48, G1 = {over: 0, res: {ok: 0, cop: 0, kid: 0, press: 0, mal: 0, help: 0, good: 0, bad: 0, n: 0, score: 0, quit: 0}, t: 0, W: 380, H: 560, P: [], sh: 0, L: [], bag: [], lv: 3, out: null, inn: 0, pat: 6, cb: 0, hit: null}, sky = SKY.nuit;
  G1.size = (w, h) => { G1.W = w; G1.H = h; };
  const mk = () => { if (!G1.bag.length) G1.bag = shuf(['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'cop', 'cop', 'kid', 'press', 'mal']); const ty = G1.t < 1 && !G1.L.length ? 'ok' : G1.bag.pop(), k = G1.t / DUR, inner = CASTN[ty](k); return {ty, im: svgImg('n' + ty + hsh(inner), 68, 110, inner, 8), s: ty === 'kid' ? 0.74 : 1, x: '« ' + pick(NUITL[ty]) + ' »', b: rnd(0, 6)}; };
  for (let i = 0; i < 4; i++) G1.L.push(mk());
  const max = () => 5.4 - 2.3 * G1.t / DUR; G1.pat = 7;
  const BT = [['no', '✋', 'Refuser', '#c42a38'], ['aid', '🚑', 'Aider', '#2456b8'], ['yes', '🤝', 'Servir', '#17794a']], zone = i => { const g = 10, w = (G1.W - g * 4) / 3; return [g + i * (w + g), G1.H * 0.775, w, G1.H * 0.19]; };
  const good = (t, c) => { G1.res.good++; G1.cb++; gPop(G1, t, G1.W / 2, G1.H * 0.155, c || '#9dffc4'); sfx(G1.cb % 5 === 0 ? 'top' : 'ok'); if (G1.cb % 5 === 0) gPop(G1, 'SÉRIE DE ' + G1.cb, G1.W / 2, G1.H * 0.085, '#ffe08a', 32); }, bad = (t, w) => { G1.res.bad += w || 1; G1.cb = 0; gPop(G1, t, G1.W / 2, G1.H * 0.155, '#ff9a9a'); G1.sh = 0.35; sfx('bad'); };
  G1.act = a => {
    if (G1.out || !G1.L.length || G1.inn > 0.12) return; const w = G1.L[0]; G1.hit = {a, t: 0.16}; G1.res.n++;
    if (a === 'yes') { if (w.ty === 'ok') { G1.res.ok++; good('Servi !'); } else if (w.ty === 'cop') { G1.res.cop++; bad('C’ÉTAIT UN FLIC !', 1.6); } else if (w.ty === 'kid') { G1.res.kid++; bad('HORS DE QUESTION !', 1.8); } else if (w.ty === 'press') { G1.res.press++; bad('Tu passes au 20 h', 1.2); } else { G1.res.mal++; bad('Il avait besoin d’aide', 1.8); } }
    else if (a === 'no') { if (w.ty === 'ok') bad('Mais… j’attends depuis 1 h !', 0.7); else if (w.ty === 'mal') { G1.res.mal++; bad('Pas comme ça…', 1.4); } else good({cop: 'Bien vu, un flic !', kid: 'Allez, à la maison.', press: 'Pas de caméra ici !'}[w.ty], '#ffe08a'); }
    else if (w.ty === 'mal') { G1.res.help++; good('Assieds-toi, ça va aller', '#a9d8ff'); } else bad(w.ty === 'kid' ? 'Il va très bien, il a 12 ans' : 'Je vais très bien, merci', 0.6);
    G1.out = {w, t: 0, d: a === 'no' ? -1 : a === 'yes' && w.ty !== 'kid' ? 1 : -1}; G1.L.shift(); G1.L.push(mk()); G1.inn = 0.3; G1.pat = max();
  };
  G1.tap = (x, y) => { for (let i = 0; i < 3; i++) { const z = zone(i); if (x > z[0] - 5 && x < z[0] + z[2] + 5 && y > z[1] - 8) { G1.act(BT[i][0]); return; } } };
  G1.arrow = d => G1.act(d < 0 ? 'no' : 'yes'); G1.space = () => G1.act('aid');
  G1.step = dt => {
    G1.t += dt; gPops(G1, null, dt); G1.sh = Math.max(0, G1.sh - dt); G1.inn = Math.max(0, G1.inn - dt); if (G1.hit && (G1.hit.t -= dt) <= 0) G1.hit = null; for (const w of G1.L) w.b += dt * 3; if (G1.out && (G1.out.t += dt) > 0.32) G1.out = null;
    G1.pat -= dt; if (G1.pat <= 0) { G1.res.n++; G1.res.bad += 0.6; G1.cb = 0; gPop(G1, 'Trop long, je me casse', G1.W / 2, G1.H * 0.155, '#ffb3b3'); sfx('bad'); G1.out = {w: G1.L.shift(), t: 0, d: 1}; G1.L.push(mk()); G1.inn = 0.3; G1.pat = max(); }
    if (G1.t >= DUR) { const r = G1.res; r.score = Math.round(clamp(100 * (r.good - r.bad * 1.2) / Math.max(26, r.good + r.bad))); G1.over = 1; sfx(r.score >= 75 ? 'win' : r.score >= 45 ? 'ok' : 'lose'); }
  };
  G1.hud = () => String(G1.res.good); G1.bar = () => 1 - G1.t / DUR; G1.lives = () => G1.cb > 1 ? 'série ×' + G1.cb : '';
  G1.draw = (c, W, H) => {
    let g = c.createLinearGradient(0, 0, 0, H * 0.5); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 20; i++) { const z = hsh('sn' + i); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(z % W, (z >>> 9) % (H * 0.2), 1.6, 1.6); }
    // la tour, le hall et les guirlandes
    c.fillStyle = '#8f7f7c'; c.fillRect(0, H * 0.05, W, H * 0.6); for (let r = 0; r < 6; r++) for (let k = 0; k < Math.floor(W / 34); k++) { c.fillStyle = hsh('w' + r + k) % 5 < 2 ? '#ffd57a' : '#433a55'; c.fillRect(12 + k * 34, H * 0.075 + r * 26, 18, 15); }
    c.fillStyle = '#4a3b42'; c.fillRect(W * 0.2, H * 0.24, W * 0.6, H * 0.42); c.fillStyle = '#ffdc93'; c.fillRect(W * 0.24, H * 0.265, W * 0.25, H * 0.395); c.fillRect(W * 0.51, H * 0.265, W * 0.25, H * 0.395); c.fillStyle = col; c.fillRect(W * 0.17, H * 0.21, W * 0.66, 28); c.fillStyle = '#fff'; c.font = gFont(20); c.textAlign = 'center'; c.fillText(name.toUpperCase(), W / 2, H * 0.21 + 21);
    for (let i = 0; i <= 12; i++) { const x = i / 12 * W, y = H * 0.185 + Math.sin(i / 12 * Math.PI * 3) * 6; c.fillStyle = ['#ffd57a', '#ff8ad1', '#7CFFB2'][i % 3]; c.globalAlpha = 0.6 + 0.4 * Math.sin(G1.t * 3 + i); c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#6d616b'; c.fillRect(0, H * 0.655, W, H * 0.35); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, H * 0.655, W, 3);
    const Y = H * 0.70, z = clamp(H / 560, 0.72, 1.2) * 1.78, im = (w, x, y, k, al) => { if (!w.im.complete || !w.im.naturalWidth) return; c.globalAlpha = al == null ? 1 : al; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, y + 1, 21 * k, 5 * k, 0, 0, 7); c.fill(); c.drawImage(w.im, x - 34 * k, y - 106 * k + Math.sin(w.b) * 1.5, 68 * k, 110 * k); c.globalAlpha = 1; };
    for (let i = 3; i >= 1; i--) if (G1.L[i]) im(G1.L[i], W * 0.5 + W * (0.19 + 0.14 * i) - (1 - G1.inn / 0.3) * 0 + G1.inn / 0.3 * W * 0.12, Y - 26 - i * 5, z * (0.62 - i * 0.05) * G1.L[i].s, 0.92);
    if (G1.L[0]) { const w = G1.L[0], k = G1.inn / 0.3; im(w, W / 2 + k * W * 0.32, Y - k * 24, z * (1 - k * 0.42) * w.s); }
    if (G1.out) { const k = G1.out.t / 0.32; im(G1.out.w, W / 2 + G1.out.d * k * W * 0.75, Y, z * G1.out.w.s, 1 - k * 0.6); }
    // la bulle
    if (G1.L[0] && G1.inn < 0.12) { c.font = '600 17px Barlow,sans-serif'; const l = gWrap(c, G1.L[0].x, Math.min(W - 70, 300)), bw = Math.max(...l.map(t => c.measureText(t).width)) + 30, bh = 17 + l.length * 22, by = Math.max(8, H * 0.655 - 106 * z * G1.L[0].s - bh - 2); c.fillStyle = '#fff'; gRR(c, W / 2 - bw / 2, by, bw, bh, 14); c.fill(); c.beginPath(); c.moveTo(W / 2 - 9, by + bh - 1); c.lineTo(W / 2 + 3, by + bh + 12); c.lineTo(W / 2 + 11, by + bh - 1); c.fill(); c.fillStyle = '#2a1728'; c.textAlign = 'center'; l.forEach((t, i) => c.fillText(t, W / 2, by + 24 + i * 22)); }
    // la patience, puis les trois boutons
    c.fillStyle = 'rgba(0,0,0,.35)'; gRR(c, W * 0.25, H * 0.735, W * 0.5, 9, 4.5); c.fill(); const p = clamp(G1.pat / max(), 0, 1); if (p > 0.03) { c.fillStyle = p < 0.35 ? '#ff6b6b' : '#ffd57a'; gRR(c, W * 0.25, H * 0.735, W * 0.5 * p, 9, Math.min(4.5, W * 0.25 * p)); c.fill(); }
    BT.forEach((b, i) => { const r = zone(i), on = G1.hit && G1.hit.a === b[0]; c.fillStyle = 'rgba(0,0,0,.32)'; gRR(c, r[0], r[1] + 5, r[2], r[3], 18); c.fill(); c.fillStyle = b[3]; gRR(c, r[0], r[1] + (on ? 4 : 0), r[2], r[3], 18); c.fill(); if (on) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); } c.textAlign = 'center'; c.font = Math.round(Math.min(38, r[3] * 0.4)) + 'px sans-serif'; c.fillStyle = '#fff'; c.fillText(b[1], r[0] + r[2] / 2, r[1] + r[3] * 0.5 + (on ? 4 : 0)); c.font = gFont(22); c.fillText(b[2], r[0] + r[2] / 2, r[1] + r[3] * 0.83 + (on ? 4 : 0)); });
    gPops(G1, c); gFlash(G1, c);
  };
  return G1;
}
function playSoiree(f, done) {
  const im = t => `<svg width="${t === 'kid' ? 48 : 62}" height="100" viewBox="0 0 68 110" preserveAspectRatio="xMidYMax meet">${CASTN[t](0)}</svg>`, n = S.net;
  gameOpen({e: '🌙', t: 'La soirée', h: 'Écoute, regarde, puis choisis.', x: `<p>Quarante-huit secondes devant la file. Sers les clients, refuse les flics, les petits et les journalistes, aide ceux qui vont mal.</p><div class="cast"><span>${im('cop')}<small>Oreillette : flic</small></span><span>${im('kid')}<small>Cartable : dehors</small></span><span>${im('mal')}<small>Il transpire : aide</small></span></div>`, make: () => soirGame(n ? n.name : 'Le hall', n ? NET_COLS[n.color] : '#f07a24'), done});
}

// ---------- La belle : passer sous les projecteurs ----------
function belleGame(dif) {
  const L = 1560, DUR = dif > 1.1 ? 62 : 52, G1 = {over: 0, res: {ok: 0, quit: 0, score: 0}, t: 0, x: 40, W: 380, H: 560, P: [], sh: 0, al: 0, go: 0, run: 0, seen: 0};
  G1.size = (w, h) => { G1.W = w; G1.H = h; }; G1.tap = () => { G1.go = 1; }; G1.up = () => { G1.go = 0; }; G1.arrow = d => { G1.go = d > 0 ? 1 : 0; }; G1.space = () => { G1.go = 1; };
  const LT = [{c: 370, a: 175, w: 0.74, f: rnd(2.6, 5.2)}, {c: 780, a: 215, w: 0.84, f: rnd(0, 6)}, {c: 1190, a: 205, w: 0.95, f: rnd(0, 6)}].concat(dif > 1.1 ? [{c: 985, a: 235, w: 0.62, f: rnd(0, 6)}] : []), HW = 50 * (0.86 + dif * 0.12), lx = l => l.c + Math.sin(G1.t * l.w * dif + l.f) * l.a;
  const HD = [170, 330, 500, 655, 830, 990, 1150, 1310, 1440].map((x, i) => ({x, k: ['bac', 'mur', 'buis', 'poub', 'mur', 'bac', 'buis', 'poub', 'mur'][i]})), hid = () => !G1.go && HD.some(h => Math.abs(h.x - G1.x) < 27), GD = {a: 1030, b: 1290, x: 1030, d: 1};
  const inL = () => LT.some(l => Math.abs(lx(l) - G1.x) < HW), inG = () => dif >= 1 && (GD.x - G1.x) * GD.d < 0 && Math.abs(GD.x - G1.x) < 105;
  const me1 = svgImg('belle' + (S ? hsh(JSON.stringify([S.look, S.g])) : 0), 68, 110, wrapG(S ? Object.assign(me(), {mood: 55}) : copP(1), {top: '#7f8894', pant: '#5b626d'}), 5), gard = svgImg('gard', 68, 110, wrapG(copP(1), {kind: 'cop', top: '#17336e', pant: '#141a2b'}), 4);
  G1.step = dt => {
    G1.t += dt; gPops(G1, null, dt); G1.sh = Math.max(0, G1.sh - dt); GD.x += GD.d * 46 * dt; if (GD.x > GD.b) GD.d = -1; if (GD.x < GD.a) GD.d = 1;
    if (G1.go) { G1.x += 86 * dt; G1.run += dt; if (Math.floor(G1.run * 5) !== Math.floor((G1.run - dt) * 5)) sfx('pas'); }
    const h = hid(), l = inL() && !h, g = inG() && !h; if (l || g) { G1.al += dt * (g ? 2.1 : G1.go ? 1.55 : 0.46); if (!G1.seen) { G1.seen = 1; sfx('alarm'); } } else { G1.al = Math.max(0, G1.al - dt * 0.24); G1.seen = 0; }
    if (G1.al >= 1) { G1.over = 1; G1.sh = 0.5; gPop(G1, 'REPÉRÉ !', G1.W / 2, G1.H * 0.4, '#ff9a9a', 40); sfx('lose'); } else if (G1.x >= L - 50) { G1.over = 1; G1.res.ok = 1; gPop(G1, 'DEHORS !', G1.W / 2, G1.H * 0.4, '#9dffc4', 40); sfx('win'); } else if (G1.t >= DUR) { G1.over = 1; gPop(G1, 'Il fait jour…', G1.W / 2, G1.H * 0.4, '#ffe08a', 34); sfx('lose'); }
  };
  G1.dbg = () => ({LT, lx, HW, HD, GD, L}); G1.hud = () => Math.round(clamp((G1.x - 40) / (L - 90) * 100)) + ' %'; G1.bar = () => 1 - G1.t / DUR; G1.lives = () => G1.al > 0.66 ? '👁️👁️👁️' : G1.al > 0.33 ? '👁️👁️' : G1.al > 0.02 ? '👁️' : '🌑';
  G1.draw = (c, W, H) => {
    const cam = clamp(G1.x - W * 0.36, 0, L - W + 20), GY = H * 0.8, LH = clamp(H * 0.52, 200, 400), BH = LH * 0.86, ME1 = 0.98, day = clamp((G1.t / DUR - 0.7) / 0.3, 0, 1), X = x => x - cam;
    let g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, `rgb(${14 + day * 90},${12 + day * 60},${34 + day * 70})`); g.addColorStop(1, `rgb(${50 + day * 190},${34 + day * 110},${74 + day * 20})`); c.fillStyle = g; c.fillRect(0, 0, W, GY);
    for (let i = 0; i < 26; i++) { const z = hsh('be' + i); c.fillStyle = `rgba(255,255,255,${0.7 * (1 - day)})`; c.fillRect((z % (W + 200) - cam * 0.05 + 400) % (W + 40), (z >>> 9) % (H * 0.34), 1.7, 1.7); } c.fillStyle = '#f1ead6'; c.beginPath(); c.arc(W * 0.8 - cam * 0.03, H * 0.11, 19, 0, 7); c.fill();
    // le bâtiment, le mur et les barbelés
    c.fillStyle = '#2c2436'; for (let i = 0; i < 6; i++) { const x = i * 320 - cam * 0.45 - 40; c.fillRect(x, GY - BH, 250, BH); for (let r = 0; r < Math.floor((BH - 80) / 44); r++) for (let k = 0; k < 7; k++) { c.fillStyle = hsh('bw' + i + r + k) % 6 === 0 ? '#e9b95c' : '#1d1826'; c.fillRect(x + 16 + k * 33, GY - BH + 16 + r * 44, 17, 22); c.fillStyle = 'rgba(0,0,0,.5)'; for (let b = 0; b < 3; b++) c.fillRect(x + 20 + k * 33 + b * 5, GY - BH + 16 + r * 44, 1.5, 22); } c.fillStyle = '#2c2436'; }
    c.fillStyle = '#4b4452'; c.fillRect(0, GY - 74, W, 74); c.fillStyle = '#5a5262'; c.fillRect(0, GY - 80, W, 7); c.strokeStyle = '#8f8799'; c.lineWidth = 1.6; c.beginPath(); for (let x = -((cam) % 18) - 18; x < W + 18; x += 18) c.arc(x + 9, GY - 86, 8, 0, 6.2); c.stroke();
    // la sortie
    const ex = X(L - 30); c.fillStyle = '#7CFFB2'; c.globalAlpha = 0.18; c.fillRect(ex - 34, GY - 76, 84, 76); c.globalAlpha = 1; c.fillStyle = '#14101c'; gRR(c, ex - 20, GY - 62, 54, 62, 5); c.fill(); c.fillStyle = '#7CFFB2'; c.font = gFont(17); c.textAlign = 'center'; c.fillText('DEHORS', ex + 7, GY - 84);
    c.fillStyle = '#3a333f'; c.fillRect(0, GY, W, H - GY); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) c.fillRect(((i * 97 - cam) % (W + 97) + W + 97) % (W + 97) - 60, GY + 22 + (i % 3) * 26, 52, 4);
    // les miradors et leurs faisceaux
    for (const l of LT) { const tx = X(l.c), x = X(lx(l)); if (tx > -260 && tx < W + 260) { const gr = c.createLinearGradient(tx, GY - LH, x, GY + 14); gr.addColorStop(0, 'rgba(255,244,190,.75)'); gr.addColorStop(1, 'rgba(255,244,190,.28)'); c.fillStyle = gr; c.beginPath(); c.moveTo(tx - 6, GY - LH + 2); c.lineTo(tx + 6, GY - LH + 2); c.lineTo(x + HW, GY + 12); c.lineTo(x - HW, GY + 12); c.fill(); c.fillStyle = 'rgba(255,246,200,.5)'; c.beginPath(); c.ellipse(x, GY + 12, HW, 12, 0, 0, 7); c.fill(); c.fillStyle = '#1f1a27'; c.fillRect(tx - 5, GY - LH + 14, 10, LH - 86); gRR(c, tx - 23, GY - LH - 18, 46, 34, 5); c.fill(); c.fillStyle = '#fff3b8'; c.beginPath(); c.arc(tx, GY - LH + 2, 8, 0, 7); c.fill(); } }
    if (dif >= 1) { const x = X(GD.x); if (x > -120 && x < W + 120) { c.fillStyle = 'rgba(255,240,170,.34)'; c.beginPath(); c.moveTo(x + GD.d * 10, GY - 30); c.lineTo(x + GD.d * 108, GY - 46); c.lineTo(x + GD.d * 108, GY + 14); c.fill(); if (gard.complete && gard.naturalWidth) { c.save(); c.translate(x, GY + 10); c.scale(GD.d * 0.92, 0.92); c.drawImage(gard, -34, -106 + Math.abs(Math.sin(G1.t * 6)) * -3, 68, 110); c.restore(); } } }
    const h = hid(), drawMe = () => { if (me1.complete && me1.naturalWidth) { const b = G1.go ? Math.abs(Math.sin(G1.run * 12)) * -6 : 0; c.save(); c.translate(X(G1.x), GY + 13 + (h ? 13 : 0)); c.scale(ME1, h ? ME1 * 0.72 : ME1); if (G1.go) c.rotate(0.09); c.drawImage(me1, -34, -106 + b, 68, 110); c.restore(); } }; drawMe();
    for (const o of HD) { const x = X(o.x); if (x < -60 || x > W + 60) continue; if (o.k === 'bac') { c.fillStyle = '#b9b3bf'; gRR(c, x - 27, GY - 22, 54, 36, 4); c.fill(); c.fillStyle = '#f0ece6'; c.beginPath(); c.ellipse(x, GY - 23, 25, 9, 0, 0, 7); c.fill(); } else if (o.k === 'mur') { c.fillStyle = '#7a6f79'; c.fillRect(x - 28, GY - 20, 56, 34); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(x - 28, GY - 9 + i * 11); c.lineTo(x + 28, GY - 9 + i * 11); } c.stroke(); } else if (o.k === 'poub') { c.fillStyle = '#2f7a4e'; gRR(c, x - 25, GY - 24, 50, 38, 4); c.fill(); c.fillStyle = '#256340'; c.fillRect(x - 28, GY - 29, 56, 8); } else { c.fillStyle = '#2f5a3e'; for (const [a, b, r] of [[-15, -4, 16], [0, -12, 19], [15, -4, 16]]) { c.beginPath(); c.arc(x + a, GY + b, r, 0, 7); c.fill(); } } }
    // la jauge au-dessus de ta tête
    const px = X(G1.x); if (G1.al > 0.02) { c.fillStyle = 'rgba(0,0,0,.55)'; gRR(c, px - 27, GY - 116, 54, 10, 5); c.fill(); c.fillStyle = G1.al > 0.6 ? '#ff5d5d' : '#ffd57a'; gRR(c, px - 25, GY - 114, Math.max(6, 50 * clamp(G1.al, 0, 1)), 6, 3); c.fill(); } if (h) { c.fillStyle = '#9dffc4'; c.font = gFont(16); c.textAlign = 'center'; c.fillText('PLANQUÉ' + (S && S.g === 'f' ? 'E' : ''), px, GY - 80); }
    if (G1.al > 0.3) { c.fillStyle = `rgba(255,60,50,${(G1.al - 0.3) * 0.28})`; c.fillRect(0, 0, W, H); }
    gPops(G1, c); gFlash(G1, c);
  };
  return G1;
}
function playBelle(o, done) { gameOpen({e: '🔦', t: 'La belle', h: 'Reste appuyé pour avancer. Lâche pour te figer.', x: '<p>Une cour à traverser avant le lever du jour.</p><ul><li>Reste appuyé pour avancer, lâche pour te figer</li><li>Derrière un bac ou un muret, sans bouger, on ne te voit pas</li><li>En pleine lumière, l’œil se remplit très vite</li></ul>', make: () => belleGame(o.dif || 1), done}); }

// ---------- La mer ----------
function seaGame() {
  const DUR = 38, G1 = {over: 0, res: {ok: 0, hits: 0, quit: 0, score: 0}, t: 0, W: 380, H: 560, P: [], O: [], x: 190, tx: 190, v: 0, nx: 1, inv: 0, sh: 0, vu: 0, off: 0};
  let first1 = 1; G1.size = (w, h) => { if (first1) { G1.x = G1.tx = w / 2; first1 = 0; } G1.W = w; G1.H = h; }; const cy = () => G1.H * 0.79, spd = () => (152 + 122 * G1.t / DUR) * G1.H / 560;
  G1.tap = x => { G1.tx = x; }; G1.move = x => { G1.tx = x; }; G1.arrow = d => { G1.tx = clamp(G1.tx + d * 70, 30, G1.W - 30); };
  const hit = t => { if (G1.inv > 0) return; G1.res.hits++; G1.inv = 1.4; G1.sh = 0.4; gPop(G1, t, G1.x, cy() - 56, '#ff9a9a'); sfx('splash'); if (G1.res.hits >= 3) { G1.over = 1; sfx('lose'); } };
  const spawn = () => { const W = G1.W, p = G1.t / DUR, r = Math.random(); if (r < 0.42) { const n = chance(0.35 + p * 0.3) ? 2 : 1; for (let i = 0; i < n; i++) G1.O.push({k: 'roc', x: rnd(36, W - 36), y: -60 - i * rnd(40, 90), r: rnd(19, 31), z: ri(0, 99)}); } else if (r < 0.62) { const w = W * rnd(0.32, 0.44), l = chance(0.5); G1.O.push({k: 'filet', x: l ? w / 2 : W - w / 2, y: -40, w}); } else if (r < 0.86 && p > 0.08) G1.O.push({k: 'ved', x: rnd(70, W - 70), y: -90, a: rnd(0, 6), s: pick([-1, 1]) * rnd(0.8, 1.25), dx: rnd(-26, 26)}); else if (r < 0.93) G1.O.push({k: 'bouee', x: rnd(40, W - 40), y: -40}); else G1.O.push({k: 'dau', x: rnd(60, W - 60), y: -40}); };
  G1.step = dt => {
    G1.t += dt; gPops(G1, null, dt); G1.sh = Math.max(0, G1.sh - dt); G1.inv = Math.max(0, G1.inv - dt); const v = spd(); G1.off += v * dt; G1.v += ((G1.tx - G1.x) * 9 - G1.v * 4.6) * dt; G1.x = clamp(G1.x + G1.v * dt + Math.sin(G1.t * 1.7) * 16 * dt, 22, G1.W - 22);
    G1.nx -= dt; if (G1.nx <= 0 && G1.t < DUR - 2.2) { spawn(); G1.nx = rnd(0.86, 1.2) * (1 - 0.3 * G1.t / DUR); } let lit = 0;
    for (const o of G1.O) {
      o.y += v * dt * (o.k === 'ved' ? 0.8 : 1); const dx = G1.x - o.x, dy = cy() - o.y;
      if (o.k === 'ved') { o.a += o.s * dt; o.x = clamp(o.x + o.dx * dt, 40, G1.W - 40); const d = Math.hypot(dx, dy); if (d < 34) hit('LA VEDETTE !'); else if (d < 175 && G1.inv <= 0) { let da = Math.atan2(dy, dx) - o.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 0.3) lit = 1; } }
      else if (o.k === 'roc') { if (Math.hypot(dx, dy) < o.r + 11) hit(pick(['La coque !', 'Un rocher !', 'Ça racle !'])); } else if (o.k === 'filet') { if (Math.abs(dy) < 13 && Math.abs(dx) < o.w / 2 + 6) hit('Un filet !'); }
      else if (Math.hypot(dx, dy) < 30 && !o.done) { o.done = o.gone = 1; if (o.k === 'bouee') { if (G1.res.hits) { G1.res.hits--; gPop(G1, 'Réparé !', G1.x, cy() - 56, '#9dffc4'); } else { G1.t += 1; gPop(G1, 'Bon courant !', G1.x, cy() - 56, '#9dffc4'); } sfx('ok'); } else { G1.t += 1.6; G1.vu = 0; gPop(G1, 'Un dauphin !', G1.x, cy() - 56, '#a9d8ff'); sfx('top'); } }
    }
    if (lit) { G1.vu += dt * 1.5; if (!G1.lt) sfx('alarm'); G1.lt = 1; if (G1.vu >= 1) { G1.vu = 0; hit('REPÉRÉ !'); } } else { G1.vu = Math.max(0, G1.vu - dt * 0.5); G1.lt = 0; }
    G1.O = G1.O.filter(o => !o.gone && o.y < G1.H + 120); if (G1.t >= DUR && !G1.over) { G1.over = 1; G1.res.ok = 1; sfx('win'); }
  };
  G1.hud = () => Math.round(clamp(G1.t / DUR * 100)) + ' %'; G1.bar = () => G1.t / DUR; G1.lives = () => '❤️'.repeat(Math.max(0, 3 - G1.res.hits)) + '🖤'.repeat(Math.min(3, G1.res.hits));
  G1.draw = (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d2a45'); g.addColorStop(1, '#12486a'); c.fillStyle = g; c.fillRect(0, 0, W, H); const o1 = G1.off;
    c.fillStyle = 'rgba(255,240,200,.07)'; c.beginPath(); c.moveTo(W * 0.62, 0); c.lineTo(W * 0.78, 0); c.lineTo(W * 0.95, H); c.lineTo(W * 0.5, H); c.fill();
    c.lineWidth = 2; for (let i = 0; i < 26; i++) { const z = hsh('wv' + i), y = ((z % 900) + o1 * (0.75 + (i % 4) * 0.1)) % (H + 60) - 30, x = (z >>> 10) % W, w = 14 + (z >>> 5) % 22; c.strokeStyle = `rgba(190,226,245,${0.12 + (i % 5) * 0.05})`; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 7, x, y); c.quadraticCurveTo(x + w / 2, y + 7, x + w, y); c.stroke(); }
    for (const o of G1.O) {
      if (o.k === 'ved') { c.save(); c.translate(o.x, o.y); const gr = c.createRadialGradient(0, 0, 10, 0, 0, 175); gr.addColorStop(0, 'rgba(255,246,190,.62)'); gr.addColorStop(1, 'rgba(255,246,190,.06)'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 175, o.a - 0.3, o.a + 0.3); c.fill(); c.fillStyle = '#eef1f5'; c.beginPath(); c.moveTo(0, 32); c.quadraticCurveTo(17, 12, 14, -26); c.lineTo(-14, -26); c.quadraticCurveTo(-17, 12, 0, 32); c.fill(); c.fillStyle = '#2456b8'; c.fillRect(-14, -12, 28, 6); c.fillStyle = '#26313f'; gRR(c, -8, -6, 16, 17, 3); c.fill(); c.fillStyle = Math.sin(G1.t * 15) > 0 ? '#3f8cff' : '#ff4d4d'; c.beginPath(); c.arc(0, 2, 4.4, 0, 7); c.fill(); c.restore(); }
      else if (o.k === 'roc') { c.fillStyle = 'rgba(220,240,250,.3)'; c.beginPath(); c.arc(o.x, o.y + 3, o.r + 7 + Math.sin(G1.t * 4 + o.z) * 2, 0, 7); c.fill(); c.fillStyle = '#4b5561'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = o.r * (0.82 + (hsh(o.z + ':' + i) % 30) / 100); c.lineTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); } c.fill(); c.fillStyle = '#6f7b88'; c.beginPath(); c.arc(o.x - o.r * 0.25, o.y - o.r * 0.28, o.r * 0.4, 0, 7); c.fill(); }
      else if (o.k === 'filet') { c.strokeStyle = 'rgba(235,225,200,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x - o.w / 2, o.y); c.lineTo(o.x + o.w / 2, o.y); c.stroke(); c.strokeStyle = 'rgba(235,225,200,.28)'; c.lineWidth = 1; c.beginPath(); for (let x = -o.w / 2; x < o.w / 2; x += 11) { c.moveTo(o.x + x, o.y); c.lineTo(o.x + x + 8, o.y - 20); c.moveTo(o.x + x + 8, o.y); c.lineTo(o.x + x, o.y - 20); } c.stroke(); for (let x = -o.w / 2; x <= o.w / 2; x += 22) { c.fillStyle = '#f07a24'; c.beginPath(); c.arc(o.x + x, o.y, 5, 0, 7); c.fill(); } }
      else { c.font = '30px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(o.k === 'bouee' ? '🛟' : '🐬', o.x, o.y + 10 + Math.sin(G1.t * 5) * 3); }
    }
    // ton bateau, tous feux éteints
    const y = cy(), a = clamp(G1.v / 620, -0.4, 0.4); c.fillStyle = 'rgba(225,242,250,.28)'; c.beginPath(); c.moveTo(G1.x - 8, y + 20); c.quadraticCurveTo(G1.x - 34 - G1.v * 0.05, y + 84, G1.x - 42 - G1.v * 0.12, y + 140); c.lineTo(G1.x + 42 - G1.v * 0.12, y + 140); c.quadraticCurveTo(G1.x + 34 - G1.v * 0.05, y + 84, G1.x + 8, y + 20); c.fill();
    if (!(G1.inv > 0 && Math.floor(G1.inv * 11) % 2)) { c.save(); c.translate(G1.x, y); c.rotate(a); c.fillStyle = '#8a4b2a'; c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(19, -12, 15, 26); c.lineTo(-15, 26); c.quadraticCurveTo(-19, -12, 0, -36); c.fill(); c.fillStyle = '#c98a4c'; c.beginPath(); c.moveTo(0, -27); c.quadraticCurveTo(13, -9, 10, 20); c.lineTo(-10, 20); c.quadraticCurveTo(-13, -9, 0, -27); c.fill(); c.fillStyle = '#f07a24'; gRR(c, -9, -4, 18, 15, 3); c.fill(); c.fillStyle = '#2a1728'; gRR(c, -6, -2, 12, 5, 2); c.fill(); c.restore(); }
    if (G1.vu > 0.03) { c.fillStyle = 'rgba(0,0,0,.5)'; gRR(c, G1.x - 27, y - 58, 54, 10, 5); c.fill(); c.fillStyle = '#ffd57a'; gRR(c, G1.x - 25, y - 56, Math.max(6, 50 * clamp(G1.vu, 0, 1)), 6, 3); c.fill(); }
    gPops(G1, c); gFlash(G1, c);
  };
  return G1;
}
function playSea(done) { gameOpen({e: '🌊', t: 'La mer', h: 'Glisse ton doigt : le bateau suit, avec les vagues.', x: '<p>Trente-huit secondes, tous feux éteints. Glisse ton doigt, le bateau suit.</p><ul><li>Évite les rochers et les filets</li><li>Reste hors de la lumière des vedettes</li><li>🛟 répare, 🐬 porte chance</li></ul>', make: seaGame, done}); }

// ---------- La montagne ----------
function mountGame() {
  const N = 21, G1 = {over: 0, res: {ok: 0, hits: 0, quit: 0, perf: 0, score: 0}, t: 0, W: 380, H: 560, P: [], i: 0, d: 0, stop: 0, sh: 0, cb: 0, tk: 0, mk: [], late: 0, side: 1, er: 0}, ST = 124;
  G1.size = (w, h) => { G1.W = w; G1.H = h; }; const pt = i => [i % 2 ? G1.W * 0.84 : G1.W * 0.16, 60 + i * ST], seg = i => { const a = pt(i), b = pt(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return {a, b, l, ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l}; };
  const OB = {}; { let last = 0; for (let i = 3; i < N - 1; i++) if (i - last > 1 && chance(0.42)) { OB[i] = {k: pick(['cham', 'cham', 'mout']), d: 0.46, ok: 0}; last = i; } } const spd = () => (130 + 106 * G1.i / N) * (G1.W / 380);
  const pos = () => { const s = seg(G1.i); return [s.a[0] + s.ux * G1.d, s.a[1] + s.uy * G1.d]; };
  // tapoter sans regarder ne marche pas : au troisième coup trop tôt sur la même ligne droite, on cale
  const early = (p, st) => { G1.cb = 0; sfx('tap'); if (++G1.er >= 3) { G1.er = 0; crash('TU CALES !', p); return; } if (st) G1.stop = st; gPop(G1, 'Trop tôt', p[0], p[1] - 34, '#d8cfe0', 20); };
  G1.tap = () => {
    if (G1.stop > 0 || G1.over) return; const s = seg(G1.i), o = OB[G1.i], left = s.l - G1.d, p = pos(), k = G1.W / 380;
    if (o && !o.ok && G1.d < s.l * o.d + 6) { const g = s.l * o.d - G1.d; if (g < 92 * k) { o.ok = 1; o.t = 0; gPop(G1, 'POUÊT !', p[0], p[1] - 34, '#ffe08a'); sfx('horn'); } else early(p, 0); return; }
    if (G1.tk) return; if (left < 26 * k) { G1.tk = 2; G1.res.perf++; G1.cb++; gPop(G1, 'PARFAIT', p[0], p[1] - 36, '#9dffc4'); sfx('top'); if (G1.cb % 5 === 0 && G1.res.hits) { G1.res.hits--; gPop(G1, 'Carrosserie comme neuve', G1.W / 2, p[1] - 70, '#9dffc4', 22); } } else if (left < 84 * k) { G1.tk = 1; G1.cb = 0; gPop(G1, 'Ça passe', p[0], p[1] - 36, '#ffe08a'); sfx('ok'); } else early(p, 0.22);
  };
  G1.dbg = () => { const s1 = seg(G1.i), o = OB[G1.i]; return {left: s1.l - G1.d, ob: o && !o.ok ? s1.l * o.d - G1.d : null, v: spd(), stop: G1.stop, tk: G1.tk}; };
  G1.arrow = () => G1.tap(); G1.space = () => G1.tap(); const crash = (t, p) => { G1.res.hits++; G1.cb = 0; G1.sh = 0.42; G1.stop = 0.6; gPop(G1, t, p[0], p[1] - 40, '#ff9a9a'); sfx('bad'); if (G1.res.hits >= 3) { G1.over = 1; sfx('lose'); } };
  G1.step = dt => {
    G1.t += dt; gPops(G1, null, dt); G1.sh = Math.max(0, G1.sh - dt); for (const i in OB) if (OB[i].ok) OB[i].t += dt; for (const m of G1.mk) m.t += dt; G1.mk = G1.mk.filter(m => m.t < 1.1); if (G1.stop > 0) { G1.stop -= dt; return; }
    G1.d += spd() * dt; const s = seg(G1.i), o = OB[G1.i]; if (o && !o.ok && G1.d >= s.l * o.d) { o.ok = 1; o.t = 0; crash(o.k === 'cham' ? 'LE CHAMOIS !' : 'LES MOUTONS !', pos()); }
    const lim = s.l + (G1.tk ? 0 : 25 * G1.W / 380); if (G1.d >= lim) { const p = [s.b[0], s.b[1]]; if (!G1.tk) crash('LA BARRIÈRE !', p); else for (let j = 0; j < 5; j++) G1.mk.push({x: p[0] + rnd(-10, 10), y: p[1] + rnd(-6, 8), t: j * 0.05}); G1.tk = 0; G1.d = 0; G1.er = 0; G1.i++; if (G1.i >= N && !G1.over) { G1.i = N - 1; G1.d = seg(N - 1).l; G1.over = 1; G1.res.ok = 1; sfx('win'); } }
  };
  G1.hud = () => Math.round(clamp((G1.i + (G1.d / seg(G1.i).l || 0)) / N * 100)) + ' %'; G1.bar = () => (G1.i + 0.5) / N; G1.lives = () => '❤️'.repeat(Math.max(0, 3 - G1.res.hits)) + '🖤'.repeat(Math.min(3, G1.res.hits));
  G1.draw = (c, W, H) => {
    const p = pos(), cam = p[1] - H * 0.42, k = W / 380; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2440'); g.addColorStop(1, '#2d3b52'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // la pente : neige, rochers, sapins, chalets
    for (let i = Math.floor(cam / 90) - 1; i < (cam + H) / 90 + 1; i++) { const y = i * 90 - cam; for (let j = 0; j < 3; j++) { const z = hsh('mt' + i + ':' + j), x = z % W; c.fillStyle = z % 4 ? 'rgba(226,236,248,.12)' : 'rgba(226,236,248,.24)'; c.beginPath(); c.ellipse(x, y + (z >>> 9) % 80, 26 + (z >>> 5) % 34, 7 + (z >>> 7) % 8, -0.25, 0, 7); c.fill(); } }
    const path = w => { c.lineWidth = w; c.beginPath(); for (let i = Math.max(0, G1.i - 4); i <= Math.min(N, G1.i + 6); i++) { const q = pt(i); if (i === Math.max(0, G1.i - 4)) c.moveTo(q[0], q[1] - cam); else c.lineTo(q[0], q[1] - cam); } c.stroke(); }; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#e8eef7'; path(46 * k); c.strokeStyle = '#4a4653'; path(37 * k); c.strokeStyle = 'rgba(255,240,200,.55)'; c.setLineDash([12, 14]); path(2.4); c.setLineDash([]);
    for (let i = Math.max(0, G1.i - 3); i <= Math.min(N, G1.i + 6); i++) { const q = pt(i), y = q[1] - cam, sd = i % 2 ? 1 : -1, z = hsh('ch' + i); c.strokeStyle = '#d9dde3'; c.lineWidth = 4; c.beginPath(); c.arc(q[0], y, 29 * k, sd > 0 ? -1.2 : Math.PI - 1.2, sd > 0 ? 1.2 : Math.PI + 1.2); c.stroke(); c.strokeStyle = '#e23b2e'; c.lineWidth = 4; c.setLineDash([7, 7]); c.beginPath(); c.arc(q[0], y, 29 * k, sd > 0 ? -1.2 : Math.PI - 1.2, sd > 0 ? 1.2 : Math.PI + 1.2); c.stroke(); c.setLineDash([]);
      const ox = W / 2 + (i % 2 ? -1 : 1) * W * 0.33, oy = y + 4; if (z % 3 === 0) { c.fillStyle = '#6b4632'; c.fillRect(ox - 16, oy - 14, 32, 20); c.fillStyle = '#ffd98a'; c.fillRect(ox - 9, oy - 9, 7, 7); c.fillRect(ox + 3, oy - 9, 7, 7); c.fillStyle = '#eef3fa'; c.beginPath(); c.moveTo(ox - 23, oy - 12); c.lineTo(ox, oy - 30); c.lineTo(ox + 23, oy - 12); c.fill(); } else for (const dx of [-13, 9]) { c.fillStyle = '#1f4a3a'; for (let t = 0; t < 3; t++) { c.beginPath(); c.moveTo(ox + dx, oy - 34 + t * 9); c.lineTo(ox + dx + 9 + t * 3, oy - 16 + t * 9); c.lineTo(ox + dx - 9 - t * 3, oy - 16 + t * 9); c.fill(); } c.fillStyle = 'rgba(238,243,250,.75)'; c.beginPath(); c.moveTo(ox + dx, oy - 34); c.lineTo(ox + dx + 5, oy - 24); c.lineTo(ox + dx - 5, oy - 24); c.fill(); } }
    // la cible du prochain virage
    const s = seg(G1.i), left = s.l - G1.d, nx = s.b[0], ny = s.b[1] - cam; if (left < 190 * k && !G1.over && !G1.tk) { const r = 15 * k + Math.max(0, left) * 0.36; c.lineWidth = 4; c.strokeStyle = left < 26 * k ? '#7CFFB2' : left < 84 * k ? '#ffd57a' : 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(nx, ny, r, 0, 7); c.stroke(); c.fillStyle = 'rgba(124,255,178,.4)'; c.beginPath(); c.arc(nx, ny, 15 * k, 0, 7); c.fill(); }
    for (const i in OB) { const o = OB[i]; if (Math.abs(i - G1.i) > 4) continue; const q = seg(+i), x = q.a[0] + q.ux * q.l * o.d, y = q.a[1] + q.uy * q.l * o.d - cam, e = o.ok ? o.t : 0; if (e > 0.9) continue; c.globalAlpha = 1 - e; c.fillStyle = '#fff'; c.font = '27px sans-serif'; c.textAlign = 'center'; c.fillText(o.k === 'cham' ? '🐐' : '🐑', x + (o.ok ? e * 70 * (i % 2 ? 1 : -1) : 0), y + 8 - (o.ok ? Math.sin(e * 3.4) * 38 : 0)); if (o.k === 'mout' && !o.ok) c.fillText('🐑', x + 16, y + 17); if (!o.ok) { c.fillStyle = '#e23b2e'; c.beginPath(); c.arc(x, y - 27, 10, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = gFont(16); c.fillText('!', x, y - 21); } c.globalAlpha = 1; }
    for (const m of G1.mk) if (m.t > 0) { c.fillStyle = `rgba(230,236,245,${0.5 * (1 - m.t / 1.1)})`; c.beginPath(); c.arc(m.x, m.y - cam, 6 + m.t * 17, 0, 7); c.fill(); }
    // ta voiture et ses phares
    const an = Math.atan2(s.uy, s.ux), turn = G1.tk && left < 34 * k ? (1 - Math.max(0, left) / (34 * k)) * (s.ux > 0 ? 1 : -1) * 1.1 : 0; c.save(); c.translate(p[0], p[1] - cam); c.rotate(an + turn); const f = c.createLinearGradient(20, 0, 130, 0); f.addColorStop(0, 'rgba(255,244,190,.55)'); f.addColorStop(1, 'rgba(255,244,190,0)'); c.fillStyle = f; c.beginPath(); c.moveTo(18, -7); c.lineTo(130, -34); c.lineTo(130, 34); c.lineTo(18, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; gRR(c, -22, -9, 46, 24, 7); c.fill(); c.fillStyle = '#121318'; for (const [a, b] of [[-14, -13], [10, -13], [-14, 9], [10, 9]]) c.fillRect(a, b, 9, 5); c.fillStyle = '#f07a24'; gRR(c, -23, -11, 46, 22, 7); c.fill(); c.fillStyle = '#1d2733'; gRR(c, 3, -8.500, 9, 17, 3); c.fill(); gRR(c, -17, -8, 7, 16, 3); c.fill(); c.fillStyle = '#fff6c9'; c.fillRect(20, -9, 4, 6); c.fillRect(20, 3, 4, 6); c.fillStyle = '#ff5d5d'; c.fillRect(-24, -9, 3, 6); c.fillRect(-24, 3, 3, 6); c.restore();
    for (let i = 0; i < 24; i++) { const z = hsh('fl' + i); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc((z % W + G1.t * 20 * (1 + i % 3)) % W, ((z >>> 9) % H + G1.t * (40 + i % 5 * 14)) % H, 1 + i % 3 * 0.6, 0, 7); c.fill(); }
    gPops({P: G1.P.map(q => Object.assign({}, q, {y: q.y - cam}))}, c); gFlash(G1, c);
  };
  return G1;
}
function playMount(done) { gameOpen({e: '🏔️', t: 'La montagne', h: 'Touche l’écran quand le cercle se ferme sur le virage.', x: '<p>Vingt et un lacets, de nuit. Un seul doigt suffit.</p><ul><li>Touche quand le cercle se referme sur le virage</li><li>Un chamois sur la route ? Touche pour klaxonner</li><li>Ne tapote pas au hasard : trois touches trop tôt et tu cales</li><li>Trois chocs et c’est fini. Cinq parfaits d’affilée réparent la voiture</li></ul>', make: mountGame, done}); }
