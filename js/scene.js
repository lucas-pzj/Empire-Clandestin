'use strict';
// ===================== LES DÉCORS DESSINÉS : la rue, les tours, les gens, la cellule =====================
let SCN = 0;
const SKY = {matin: ['#8fc6e8', '#ffe0bd', '#fff3c9', 0], jour: ['#5fa9de', '#c9e6f4', '#fff6cf', 0], soir: ['#6a3a83', '#ff9c5b', '#ffd9a0', 1], nuit: ['#191231', '#5b2d5c', '#f1ead6', 2]};
const skyK = () => ['soir', 'matin', 'nuit', 'jour', 'soir', 'nuit'][(S ? S.t : 0) % 6];
const BETON = ['#d8cabb', '#c4b3a6', '#cfd2cf', '#c9a892', '#b7b0b4', '#dcc9a6'];
const TOPS = ['#2c72cf', '#c43b3b', '#26313f', '#1f9a62', '#f07a24', '#7d4aa8', '#e8e4dc', '#d44b8a', '#4b5a34', '#111827'];
const PANTS = ['#1f2430', '#39424f', '#5a5048', '#20345c', '#2b2b2b', '#6a6f78'];
const DISP = "font-family=\"'Barlow Condensed',Barlow,sans-serif\" font-weight=\"800\" font-style=\"italic\"";
const T = (x, y, s, f, t, o) => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${(o && o.a) || 'middle'}" ${DISP} ${o && o.x || ''}>${esc(t)}</text>`;
const tap = (k, inner, l) => `<g data-a="say" data-k="${k}"${l ? ` role="button" aria-label="${esc(l)}"` : ''}>${inner}</g>`;

// ---------- Une tour, ses fenêtres et la vie dedans ----------
function towerS(x, w, top, c, seed, nt, base) {
  base = base || 168; const cols = Math.max(2, Math.round(w / 18)), rows = Math.max(1, Math.floor((base - top - 14) / 17)), cw = w / cols;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" fill="${c}"/><rect x="${x}" y="${top}" width="${(w * 0.1).toFixed(1)}" height="${base - top}" fill="rgba(0,0,0,.1)"/><rect x="${x - 2}" y="${top - 5}" width="${w + 4}" height="7" fill="${c}"/><rect x="${x - 2}" y="${top - 5}" width="${w + 4}" height="7" fill="rgba(0,0,0,.18)"/>`;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const z = hsh(seed + ':' + r + ':' + i), lit = z % 100 < [12, 34, 52][nt], X = x + i * cw + cw * 0.18, Y = top + 8 + r * 17, W = cw * 0.64, k = (z >>> 8) % 15;
    s += `<rect x="${X.toFixed(1)}" y="${Y}" width="${W.toFixed(1)}" height="10" rx=".8" fill="${lit ? '#ffd57a' : nt ? '#39304d' : '#7fa3b8'}"/>`;
    if (k === 0) s += `<path d="M${X.toFixed(1)} ${Y + 11.5}h${W.toFixed(1)}" stroke="#6b5d55" stroke-width=".7"/><rect x="${(X + 1).toFixed(1)}" y="${Y + 11.5}" width="3" height="4" fill="#e85d5d"/><rect x="${(X + 5).toFixed(1)}" y="${Y + 11.5}" width="2.6" height="5" fill="#f4f1ea"/><rect x="${(X + 8.4).toFixed(1)}" y="${Y + 11.5}" width="2.4" height="3.6" fill="#4c8fd0"/>`;
    else if (k === 1) s += `<circle cx="${(X + W).toFixed(1)}" cy="${Y + 8}" r="3.1" fill="#e9e6e0" stroke="#a59c94" stroke-width=".6"/><path d="M${(X + W).toFixed(1)} ${Y + 8}l2.4 -2" stroke="#6d655f" stroke-width=".7"/>`;
    else if (k === 2) s += `<rect x="${X.toFixed(1)}" y="${Y + 9}" width="${W.toFixed(1)}" height="2.4" fill="#8a5a3c"/><circle cx="${(X + 2.4).toFixed(1)}" cy="${Y + 8}" r="1.9" fill="#4f9a4a"/><circle cx="${(X + 6).toFixed(1)}" cy="${Y + 7.6}" r="2.2" fill="#63b35c"/><circle cx="${(X + 9).toFixed(1)}" cy="${Y + 8.2}" r="1.6" fill="#e0559a"/>`;
    else if (k === 3 && lit) s += `<circle cx="${(X + W / 2).toFixed(1)}" cy="${Y + 4.6}" r="2" fill="#5a3b2c"/><path d="M${(X + W / 2 - 3.4).toFixed(1)} ${Y + 10}q3.400-5.400 6.800 0z" fill="#5a3b2c"/>`;
    else if (k === 4) s += `<rect x="${X.toFixed(1)}" y="${Y}" width="${(W * 0.42).toFixed(1)}" height="10" fill="#d98c6a" opacity=".75"/>`;
  }
  return s;
}
const antenna = (x, y) => `<path d="M${x} ${y}v-15M${x - 5} ${y - 12}h10M${x - 3.500} ${y - 9}h7" stroke="#5a5058" stroke-width="1.1"/>`;
const treeS = (x, y) => `<path d="M${x} ${y}v-17" stroke="#6b4a32" stroke-width="3.4"/><circle cx="${x}" cy="${y - 23}" r="11" fill="#4c8f52"/><circle cx="${x + 6}" cy="${y - 28}" r="7" fill="#63ab64"/><circle cx="${x - 6}" cy="${y - 27}" r="6" fill="#57a05b"/>`;
const lampS = (x, y, nt) => (nt ? `<path d="M${x + 9} ${y - 68}l-24 68h52z" fill="#ffe7a0" opacity=".2"/>` : '') + `<path d="M${x} ${y}v-66q0-7 9-7" stroke="#4a4550" stroke-width="2.600" fill="none"/><rect x="${x + 6}" y="${y - 76}" width="11" height="4.600" rx="2" fill="${nt ? '#ffe28a' : '#8d8791'}"/>`;
const binS = (x, y) => tap('poubelle', `<rect x="${x}" y="${y - 17}" width="13" height="17" rx="2" fill="#2f7a4e"/><rect x="${x - 1}" y="${y - 20}" width="15" height="4" rx="1.500" fill="#256340"/><circle cx="${x + 3}" cy="${y}" r="2" fill="#1b1b1b"/><circle cx="${x + 10}" cy="${y}" r="2" fill="#1b1b1b"/>`, 'Poubelle');
const chairS = (x, y, c) => `<g stroke="#3a3f4a" stroke-width="1.700"><path d="M${x - 9} ${y}l16-15M${x + 9} ${y}l-16-15"/></g><rect x="${x - 10}" y="${y - 17}" width="20" height="4" rx="1.500" fill="${c}"/><path d="M${x + 8.500} ${y - 16}l4-17" stroke="${c}" stroke-width="3.600"/>`;
const caddieS = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0})"><path d="M-10-17h3l3 11h12l3-9h-16" fill="none" stroke="#8c94a0" stroke-width="1.700"/><path d="M-4-13h13M-3-10h11M0-15v8M4-15v8" stroke="#aab2bd" stroke-width=".8"/><circle cx="-1" cy="-1.500" r="2" fill="#30343c"/><circle cx="7" cy="-1.500" r="2" fill="#30343c"/></g>`;
const scootS = (x, y, c, box) => `<g transform="translate(${x} ${y})"><circle cx="-12" cy="-5" r="5" fill="#1b1d22"/><circle cx="13" cy="-5" r="5" fill="#1b1d22"/><circle cx="-12" cy="-5" r="1.800" fill="#9aa0a8"/><circle cx="13" cy="-5" r="1.800" fill="#9aa0a8"/><path d="M-18-9q0-8 8-8h6l3 6h6l4-15h5l-1 3h-2l2 13-3 3h-22z" fill="${c}"/><rect x="-14" y="-20" width="14" height="4" rx="2" fill="#22252b"/>${box ? `<rect x="-22" y="-32" width="14" height="13" rx="2" fill="${box}"/><path d="M-20-26h10" stroke="#fff" stroke-width="1.200"/>` : ''}</g>`;
const carS = (c, pol) => `<rect x="0" y="-15" width="56" height="13" rx="5" fill="${c}"/><path d="M9-15q4-11 13-11h13q8 0 12 11z" fill="${c}"/><path d="M13-16q3-7 9-7h4v7zM29-16v-7h5q6 0 9 7z" fill="#bfe3f3"/><circle cx="12" cy="-2" r="5" fill="#1b1d22"/><circle cx="44" cy="-2" r="5" fill="#1b1d22"/><circle cx="12" cy="-2" r="2" fill="#a3a9b1"/><circle cx="44" cy="-2" r="2" fill="#a3a9b1"/>${pol ? `<rect x="2" y="-11" width="52" height="3.400" fill="#2456b8"/><g class="gyro"><rect x="22" y="-29.500" width="6" height="4" rx="1" fill="#3f8cff"/><rect x="29" y="-29.500" width="6" height="4" rx="1" fill="#ff4d4d"/></g>` : ''}`;
const vanS = (x, y) => tap('van', `<g transform="translate(${x} ${y})"><rect x="0" y="-36" width="78" height="32" rx="5" fill="#eef1f5"/><path d="M58-36h12q8 0 10 14v18h-22z" fill="#dfe5ec"/><path d="M61-32h8q4 0 6 10h-14z" fill="#9cc9de"/><rect x="0" y="-19" width="80" height="4.500" fill="#2456b8"/><circle cx="16" cy="-3" r="6" fill="#1b1d22"/><circle cx="62" cy="-3" r="6" fill="#1b1d22"/><g class="gyro"><rect x="26" y="-41" width="9" height="5" rx="1.500" fill="#3f8cff"/><rect x="37" y="-41" width="9" height="5" rx="1.500" fill="#ff4d4d"/></g></g>`, 'Camion de police');

// ---------- Une personne en pied (boîte 48 × 100, ancrée aux pieds) ----------
function guy(p, x, y, o) {
  o = o || {}; const z = hsh('b' + (p.id || p.n)), top = o.top || TOPS[z % TOPS.length], pant = o.pant || PANTS[(z >>> 5) % PANTS.length], k = o.s || 0.46, f = o.flip ? -1 : 1;
  let s = '';
  if (o.sit) s += `<path d="M12 66h26q4 0 4 5v6h-30z" fill="${pant}"/><rect x="34" y="72" width="8" height="21" rx="3" fill="${pant}"/><rect x="25" y="72" width="8" height="21" rx="3" fill="${pant}"/><path d="M24 92h11q4 0 4 5h-15zM33 92h11q4 0 4 5h-15z" fill="#f3f1ec"/>`;
  else s += `<rect x="14" y="66" width="9" height="28" rx="3" fill="${pant}"/><rect x="25" y="66" width="9" height="28" rx="3" fill="${pant}"/><path d="M11 93h12v5h-14q0-4 2-5zM25 93h12q2 1 2 5h-14z" fill="#f3f1ec"/>`;
  s += `<path d="M8 49c0-7 5-9 16-9s16 2 16 9v19q0 3-3 3H11q-3 0-3-3z" fill="${top}"/>`;
  if (o.kind !== 'cop' && (z >>> 9) % 3 !== 0) s += `<path d="M10.500 47v22M37.500 47v22" stroke="#fff" stroke-width="1.800" opacity=".7"/>`;
  if (o.kind === 'cop') s += `<rect x="13" y="52" width="22" height="7" rx="1" fill="#e9eef5"/>${T(24, 58, 6.5, '#17336e', 'POLICE')}`;
  s += o.wave ? `<path class="wv" d="M37 50q9-6 9-20" stroke="${top}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M11 50q-6 9-3 17" stroke="${top}" stroke-width="7" fill="none" stroke-linecap="round"/>` : o.phone ? `<path d="M37 50q8 4 1-12" stroke="${top}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="34" y="21" width="5" height="10" rx="1.500" fill="#15171c"/><path d="M11 50q-6 9-3 17" stroke="${top}" stroke-width="7" fill="none" stroke-linecap="round"/>` : `<path d="M37 50q6 9 2 18M11 50q-6 9-2 18" stroke="${top}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (o.bag) s += `<path d="M13 43L34 63" stroke="#1c1d22" stroke-width="2.400"/><rect x="28" y="60" width="13" height="9" rx="2" fill="#1c1d22"/><rect x="31" y="63" width="7" height="1.800" fill="#f0b429"/>`;
  s += faceIn(p, {top, cap: o.cap, mood: o.mood});
  if (o.kind === 'cop') s += `<path d="M12.500 17c0-12 23-12 23 0z" fill="#17336e"/><rect x="11" y="15.600" width="26" height="3.400" rx="1.700" fill="#0f2450"/><rect x="21" y="8" width="6" height="4" rx="1" fill="#f0b429"/>`;
  const g = `<g transform="translate(${x} ${y}) scale(${(k * f).toFixed(3)} ${k}) translate(-24 -98)"><g class="${o.still ? '' : 'bobp'}" style="animation-delay:${((z % 17) / 10).toFixed(1)}s">${s}</g></g>`;
  return o.tap ? `<g data-a="in" data-k="${esc(o.tap)}" role="button" aria-label="${esc(first(p) || 'Quelqu’un')}"><rect x="${x - 15}" y="${y - 48}" width="30" height="50" fill="transparent"/>${g}${o.mark ? `<g class="hopm"><circle cx="${x + 11}" cy="${y - 48}" r="7" fill="#e23b2e" stroke="#fff" stroke-width="1.500"/>${T(x + 11, y - 44.500, 10, '#fff', '!')}</g>` : ''}</g>` : o.say ? tap(o.say, `<rect x="${x - 13}" y="${y - 46}" width="26" height="48" fill="transparent"/>` + g) : g;
}
const extra = (seed, i) => { const z = hsh(seed + 'x' + i), g = z % 5 < 3 ? 'h' : 'f'; return {id: 'ex' + seed + i, n: 'Client', g, e: (g === 'h' ? FACES_H : FACES_F)[(z >>> 4) % 8], age: 18 + (z >>> 9) % 40, mood: 40 + (z >>> 13) % 45, nrj: 70}; };
const crowd = (seed, n, xs, y) => xs.slice(0, n).map((x, i) => guy(extra(seed, i), x, y + (i % 2) * 2, {say: 'cl' + i, flip: i % 3 === 0, s: 0.44})).join('');
const copP = i => ({id: 'cop' + i, n: 'Policier', g: i % 2 ? 'f' : 'h', e: i % 2 ? '👩🏼' : '👨🏻', age: 36, mood: 44, nrj: 70});

// ---------- Le cadre commun : ciel, tours au loin, sol, météo ----------
function frame(o, inner) {
  const id = 'sk' + (++SCN), sk = SKY[o.sky || skyK()], nt = sk[3], m = S ? S.m : 5, H = o.h || 230;
  const far = nt === 2 ? '#3a2a52' : nt === 1 ? '#8a4f86' : '#b9cbd8', wet = !o.dry && [9, 10, 2].includes(m), snow = !o.dry && [11, 0, 1].includes(m);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect width="400" height="${H}" fill="url(#${id})"/>`;
  if (nt === 2) { for (let i = 0; i < 22; i++) { const z = hsh('st' + i); s += `<circle cx="${z % 400}" cy="${(z >>> 9) % 84}" r="${0.5 + (z >>> 17) % 3 * 0.3}" fill="#fff" opacity=".75"/>`; } s += `<circle cx="338" cy="34" r="15" fill="${sk[2]}"/><circle cx="332" cy="30" r="13" fill="${sk[0]}"/>`; }
  else s += `<circle cx="${nt ? 316 : 340}" cy="${nt ? 108 : 34}" r="${nt ? 26 : 15}" fill="${sk[2]}" opacity="${nt ? 0.85 : 1}"/><g class="cloud" fill="#fff" opacity="${nt ? 0.28 : 0.7}"><ellipse cx="80" cy="36" rx="26" ry="7"/><ellipse cx="96" cy="31" rx="17" ry="8"/><ellipse cx="230" cy="22" rx="22" ry="6"/></g>`;
  s += `<g fill="${far}">${[[0, 96, 34], [30, 78, 26], [58, 104, 40], [102, 88, 24], [288, 84, 30], [316, 100, 34], [350, 72, 28], [376, 92, 30]].map(r => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${170 - r[1]}"/>`).join('')}</g>`;
  s += o.back ? o.back(nt) : '';
  s += `<rect y="168" width="400" height="16" fill="${nt === 2 ? '#5b5063' : nt === 1 ? '#b59a94' : '#cfc3b6'}"/><rect y="184" width="400" height="${H - 184}" fill="${nt === 2 ? '#2b2636' : '#5b565e'}"/><g fill="#f0e3bd" opacity=".55">${[6, 66, 126, 186, 246, 306, 366].map(x => `<rect x="${x}" y="206" width="30" height="3.600" rx="1.500"/>`).join('')}</g>`;
  s += inner(nt);
  if (wet) s += `<g stroke="#dfeaf5" stroke-width="1" opacity=".5">${[...Array(26)].map((_, i) => { const z = hsh('r' + i); return `<path class="rain" style="animation-delay:${(z % 90) / 100}s" d="M${z % 410} ${(z >>> 9) % 200}l-3 12"/>`; }).join('')}</g>`;
  if (snow) s += `<g fill="#fff">${[...Array(24)].map((_, i) => { const z = hsh('n' + i); return `<circle class="snow" style="animation-delay:-${(z % 60) / 10}s" cx="${z % 400}" cy="${(z >>> 9) % 170}" r="${1 + (z >>> 5) % 3 * 0.5}"/>`; }).join('')}</g>`;
  if (nt === 2) s += `<rect width="400" height="${H}" fill="#140d28" opacity=".13" pointer-events="none"/>`;
  return `<svg viewBox="0 0 400 ${H}" class="scn" role="img" aria-label="${esc(o.label || 'Le quartier')}">${s}</svg>`;
}
const tagS = (x, y, t, c, r, s, w) => { const n = String(t || '').slice(0, 18).toUpperCase(), z = Math.min(s || 17, (w || 106) / 0.47 / Math.max(5, n.length)); return tap('tag', `<g transform="rotate(${r == null ? -5 : r} ${x} ${y})">${T(x + 1.300, y + 1.500, z, 'rgba(0,0,0,.35)', n)}${T(x, y, z, c, n)}</g>`, 'Tag'); };
function menuS(x, y, menu, P) {
  if (spe() && menu === S.net.menu) return tap('menu', speSign(x, y, P), 'Le menu');
  const l = PKEYS.filter(k => menu[k]).slice(0, 5), h = 13 + l.length * 9.500;
  return tap('menu', `<rect x="${x}" y="${y}" width="46" height="${h}" rx="2" fill="#fdfbf4" stroke="#2b2230" stroke-width="1.200"/>${T(x + 23, y + 9, 8.500, '#c43b3b', 'MENU')}${l.map((k, i) => (S.net && S.net.mq[k] && menu === S.net.menu ? `<circle cx="${x + 8}" cy="${y + 15.500 + i * 9.500}" r="4" fill="${NET_COLS[S.net.mq[k].c]}"/>${logoG(S.net.mq[k], x + 5.200, y + 12.700 + i * 9.500, 5.600)}` : `<text x="${x + 4}" y="${y + 18 + i * 9.500}" font-size="7">${PRODS[k].e}</text>`) + `${T(x + 43, y + 18 + i * 9.500, 7.800, '#2b2230', Math.round(sellPrice(k) * (P || 1)) + ' €', {a: 'end'})}`).join('')}`, 'Le menu');
}
const passCar = (o) => (o.hot ? `<g class="car" style="animation-duration:11s"><g transform="translate(0 214)">${carS('#eef1f5', 1)}</g></g>` : `<g class="car"><g transform="translate(0 214)">${carS(['#c43b3b', '#2c72cf', '#e8e4dc'][(S ? S.t : 0) % 3])}</g></g>`);

// ---------- Les six formules ----------
const DRAW = {
  coin(o, nt) {
    return towerS(20, 74, 58, BETON[0], o.seed + 'a', nt) + treeS(118, 168) +
      `<rect x="236" y="104" width="148" height="64" fill="#e2cdb2"/><rect x="236" y="104" width="148" height="17" fill="${o.col}"/>${T(310, 117, 12.500, '#fff', 'ALIMENTATION DE NUIT')}<rect x="246" y="126" width="56" height="34" fill="${nt ? '#ffe08a' : '#a9d3e2'}"/><rect x="310" y="126" width="28" height="42" fill="#5b4038"/><rect x="313" y="129" width="22" height="24" fill="${nt ? '#ffe9ad' : '#c4e2ec'}"/>` +
      tap('cagette', `<rect x="346" y="152" width="32" height="13" fill="#b98352"/>${[350, 357, 364, 371].map((x, i) => `<circle cx="${x}" cy="151" r="3.800" fill="${['#e2572b', '#f3b61f', '#6aa84f', '#e2572b'][i]}"/>`).join('')}`, 'Cagettes') +
      tap('bus', `<rect x="136" y="118" width="70" height="4" fill="#4a4550"/><path d="M140 122v46M202 122v46" stroke="#4a4550" stroke-width="2.200"/><rect x="142" y="124" width="58" height="34" fill="#bfe0ea" opacity=".45"/><rect x="150" y="106" width="42" height="11" rx="2" fill="#2c72cf"/>${T(171, 114.500, 8, '#fff', 'BUS 32')}`, 'Arrêt de bus') +
      `<rect x="146" y="154" width="46" height="4" rx="1.500" fill="#8a5a3c"/><path d="M151 158v10M187 158v10" stroke="#5a3d2a" stroke-width="2.600"/>` + lampS(222, 168, nt);
  },
  hall(o, nt) {
    return towerS(86, 222, 20, BETON[hsh(o.seed) % 6], o.seed, nt) + antenna(130, 15) + antenna(262, 15) + towerS(330, 62, 66, BETON[1], o.seed + 'b', nt) + treeS(48, 168) +
      `<rect x="160" y="112" width="76" height="56" fill="#6d5a55"/><rect x="152" y="105" width="92" height="9" fill="${o.col}"/>${T(198, 112.500, 8, '#fff', o.hall)}` +
      tap('hall', `<rect x="168" y="120" width="29" height="48" fill="${nt ? '#ffe3a0' : '#a8cddd'}"/><rect x="199" y="120" width="29" height="48" fill="${nt ? '#ffd98a' : '#9cc3d4'}"/><path d="M197.500 120v48" stroke="#4a3d3a" stroke-width="2.400"/><g fill="#8d7a5e">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${203 + (i % 3) * 7}" y="${126 + (i > 2 ? 6 : 0)}" width="6" height="4.600"/>`).join('')}</g><circle cx="194" cy="146" r="1.400" fill="#3a2f2c"/>`, 'Le hall') +
      tap('digicode', `<rect x="238" y="136" width="9" height="13" rx="1.500" fill="#c9c4bd"/><g fill="#4a4550">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${240.500 + (i % 3) * 2}" cy="${140 + (i > 2 ? 3 : 0)}" r=".8"/>`).join('')}</g><circle cx="242.500" cy="146" r="1.200" fill="#e23b2e"/>`, 'Digicode') + menuS(256, 112, o.menu, o.P);
  },
  livr(o, nt) {
    return towerS(8, 66, 48, BETON[2], o.seed + 'a', nt) + towerS(332, 60, 60, BETON[3], o.seed + 'b', nt) +
      `<rect x="78" y="82" width="250" height="86" fill="#b9a795"/><rect x="72" y="74" width="262" height="10" fill="${o.col}"/><rect x="100" y="98" width="148" height="70" fill="#2f2833"/><g fill="#d8cfc4">${[0, 1, 2].map(i => `<rect x="100" y="${98 + i * 4}" width="148" height="3"/>`).join('')}</g>` +
      `<g>${[0, 1, 2].map(r => `<rect x="108" y="${118 + r * 14}" width="50" height="2" fill="#8d7a66"/>${[0, 1, 2, 3].map(i => `<rect x="${110 + i * 12}" y="${109 + r * 14}" width="9" height="9" fill="${['#c98a4c', '#a9713d', '#d9a566', '#8f5f35'][(i + r) % 4]}"/>`).join('')}`).join('')}</g><rect x="172" y="142" width="66" height="5" fill="#8d7a66"/>` +
      tap('tel', `<g class="ring">${[180, 194, 208, 222].map((x, i) => `<rect x="${x}" y="132" width="7" height="10" rx="1.500" fill="${['#3f8cff', '#35c46a', '#ff5d5d', '#ffc33d'][i]}"/>`).join('')}</g>`, 'Téléphones') +
      `<rect x="258" y="96" width="60" height="30" rx="3" fill="#201a28"/><g class="neon">${T(288, 116, 17, '#7CFFB2', '24H/24')}</g>`;
  },
  soir(o, nt) {
    return `<g class="beam"><polygon points="118,84 60,0 100,0" fill="#ffd0f0" opacity=".28"/></g><g class="beam b2"><polygon points="282,84 300,0 344,0" fill="#c9e2ff" opacity=".28"/></g>` + towerS(4, 58, 70, BETON[4], o.seed + 'a', nt) + towerS(342, 56, 58, BETON[0], o.seed + 'b', nt) +
      `<rect x="78" y="78" width="244" height="90" fill="#33213f"/><rect x="78" y="78" width="244" height="6" fill="${o.col}"/><rect x="112" y="90" width="176" height="28" rx="6" fill="#1d1226" stroke="${o.col}" stroke-width="2"/><g class="neon">${T(200, 110.500, Math.min(20, 230 / Math.max(6, o.name.length)), '#ff8ad1', o.name.toUpperCase())}</g><rect x="176" y="126" width="48" height="42" fill="#120b19"/><path d="M200 126v42" stroke="#5e3f73" stroke-width="1.600"/><g fill="#ffd57a">${[88, 100, 112, 288, 300, 312].map(x => `<rect x="${x}" y="128" width="7" height="26" opacity=".6"/>`).join('')}</g>` +
      tap('corde', `<g stroke="#d9b25a" stroke-width="2.400"><path d="M150 168v-18M168 168v-18M232 168v-18M250 168v-18"/></g><path d="M150 151q9 9 18 0M232 151q9 9 18 0" stroke="#c43b3b" stroke-width="3" fill="none"/>`, 'Cordon');
  },
  four(o, nt) {
    return towerS(196, 150, 10, BETON[hsh(o.seed) % 6], o.seed, nt) + antenna(226, 5) + antenna(312, 5) + towerS(20, 112, 44, BETON[3], o.seed + 'b', nt) + towerS(352, 46, 74, BETON[1], o.seed + 'c', nt) +
      `<rect x="240" y="116" width="62" height="52" fill="#6d5a55"/><rect x="234" y="109" width="74" height="8" fill="${o.col}"/>${T(271, 115.800, 7.500, '#fff', o.hall)}<rect x="247" y="124" width="22" height="44" fill="${nt ? '#ffe3a0' : '#a8cddd'}"/><rect x="273" y="124" width="22" height="44" fill="${nt ? '#ffd98a' : '#9cc3d4'}"/>` + menuS(310, 108, o.menu, o.P) +
      tap('fleche', `<g transform="rotate(-3 162 132)"><rect x="136" y="122" width="54" height="17" rx="2" fill="#f0b429"/>${T(163, 134.500, 11, '#2b2230', 'ENTRÉE →')}</g>`, 'Flèche') +
      tap('caddie', caddieS(32, 176, 4) + caddieS(50, 176, -8) + caddieS(41, 161, 14) + caddieS(66, 177, 0) + caddieS(57, 160, -16) + caddieS(76, 163, 24), 'Barrage de caddies') +
      tap('parasol', `<path d="M110 176v-44" stroke="#6b5d55" stroke-width="2.200"/><path d="M84 134q26-24 52 0z" fill="#e85d5d"/><path d="M97 134q13-24 26 0z" fill="#fdf3e4"/>`, 'Parasol');
  },
  super(o, nt) {
    return towerS(6, 84, 30, BETON[0], o.seed, nt) + towerS(100, 116, 8, BETON[3], o.seed + 'b', nt) + towerS(226, 74, 40, BETON[2], o.seed + 'c', nt) + towerS(310, 86, 20, BETON[1], o.seed + 'd', nt) + antenna(130, 3) + antenna(350, 15) +
      `<rect x="96" y="104" width="136" height="24" rx="4" fill="${o.col}"/><g class="neon">${T(164, 121.500, Math.min(19, 180 / Math.max(6, o.name.length)), '#fff', o.name.toUpperCase())}</g>` +
      [0, 1, 2].map(i => `<g><rect x="${98 + i * 46}" y="140" width="40" height="28" fill="#7a5a46"/><path d="M${94 + i * 46} 140h48l-4-10h-40z" fill="${i % 2 ? '#fdf3e4' : '#e85d5d'}"/>${T(118 + i * 46, 138, 7, i % 2 ? '#c43b3b' : '#fff', 'CAISSE ' + (i + 1))}</g>`).join('') +
      tap('tube', `<g class="tube"><path d="M270 168q-6-22 3-38 7-12 0-24" stroke="#ff5d5d" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M272 130l-16-14M273 128l17-11" stroke="#ff5d5d" stroke-width="5" stroke-linecap="round"/><circle cx="273" cy="103" r="8" fill="#ff5d5d"/><circle cx="270" cy="102" r="1.300"/><circle cx="276" cy="102" r="1.300"/><path d="M269 106q4 3 8 0" stroke="#5a1212" fill="none"/></g>`, 'Bonhomme gonflable') +
      tap('drive', `<rect x="318" y="118" width="54" height="18" rx="3" fill="#201a28"/><g class="neon">${T(345, 131.500, 14, '#7CFFB2', 'DRIVE ↓')}</g>`, 'Drive') + menuS(302, 140, o.menu, o.P);
  }
};
function fourScene(f, small, o) {
  o = o || {}; const n = S.net, col = NET_COLS[n ? n.color : 'orange'], g = gerOf(f), seed = f.city + f.qi, L = f.last;
  const cr1 = n ? n.crew.filter(p => !(p.off > 0) && (p.role === 'guet' || p.role === 'secu')) : [], off = f.closed > 0 || f.pause || o.raid;
  const cn = off ? 0 : L ? clamp(Math.round(L.cl / KINDS[f.k].cap * 7) + 1, 0, 8) : 3, idx = n ? n.fours.indexOf(f) : 0;
  const D = {seed, col, name: n ? n.name : '', hall: qName(f).toUpperCase().slice(0, 24), menu: n ? n.menu : {shit: 1}, P: n ? n.P : 1};
  const due = p => !small && storyDue(p);
  return frame({label: qName(f)}, nt => {
    let s = DRAW[f.k](D, nt) + decoBack(f, nt, col);
    if (o.raid || (off && f.closed > 0)) { s += o.raid ? vanS(12, 190) + guy(copP(1), 112, 186, {kind: 'cop', top: '#17336e', pant: '#141a2b'}) + guy(copP(2), 250, 188, {kind: 'cop', top: '#17336e', pant: '#141a2b', flip: 1}) + `<g data-a="say" data-k="rex">${dogS(284, 189, '#5a4030')}</g>` : ''; s += `<g transform="rotate(-4 200 150)"><rect x="-20" y="142" width="440" height="13" fill="#f0b429"/>${[0, 1, 2, 3, 4].map(i => T(10 + i * 96, 152, 9.500, '#2b2230', 'ZONE INTERDITE')).join('')}</g>`; return s; }
    if (f.pause) return s + chairS(150, 178, '#8b8794') + chairS(172, 178, '#8b8794') + `<g transform="rotate(-6 200 120)"><rect x="118" y="106" width="164" height="26" rx="4" fill="#fdfbf4" stroke="#2b2230" stroke-width="2"/>${T(200, 125, 17, '#2b2230', 'EN SOMMEIL')}</g>`;
    if (f.k !== 'soir' && f.k !== 'super') s += tagS(f.k === 'coin' ? 57 : f.k === 'livr' ? 40 : f.k === 'four' ? 76 : 124, f.k === 'coin' ? 150 : f.k === 'livr' ? 152 : f.k === 'four' ? 98 : 104, n ? n.name : '', col, null, f.k === 'hall' ? 13 : 15, f.k === 'coin' ? 82 : f.k === 'livr' ? 70 : 104);
    const P1 = {coin: [168, 178, [84, 62, 40, 104, 232, 258, 280, 300]], hall: [212, 180, [140, 120, 100, 80, 60, 40, 22, 300]], livr: [204, 166, [296, 316, 336, 354, 372, 60, 40, 22]], soir: [200, 172, [262, 280, 298, 316, 334, 352, 370, 388]], four: [286, 180, [226, 206, 186, 168, 150, 132, 214, 194]], super: [250, 184, [112, 128, 158, 174, 204, 220, 92, 74]]}[f.k];
    s += crowd(seed + (S.t % 5), cn, P1[2], f.k === 'super' ? 184 : 182);
    if (f.k === 'livr') s += scootS(110, 184, '#c43b3b', col) + scootS(152, 186, '#2c72cf', col) + `<g class="car" style="animation-duration:6s"><g transform="translate(20 214)">${scootS(0, 0, '#26313f', col)}</g></g>`;
    if (f.k === 'super') s += `<g class="car" style="animation-duration:9s"><g transform="translate(0 214)">${carS('#e2a312')}</g></g><g class="car" style="animation-duration:9s;animation-delay:-3s"><g transform="translate(0 214)">${carS('#2c72cf')}</g></g>`;
    if (f.k === 'hall' || f.k === 'coin') s += passCar({hot: S.heat > 52});
    if (f.k === 'four') s += passCar({hot: S.heat > 45}) + `<g data-a="say" data-k="toit">${guy(extra(seed, 31), 330, 12, {s: 0.3, wave: 1})}</g>`;
    if (f.k === 'soir') s += passCar({hot: 0}) + guy(extra(seed, 77), 150, 180, {top: '#15131c', pant: '#15131c', say: 'videur', s: 0.52, still: 1});
    // les guetteurs sur leurs chaises
    if (f.k === 'hall' || f.k === 'four') { const a = cr1[idx % Math.max(1, cr1.length)], x = f.k === 'hall' ? 300 : 124; s += chairS(x, 184, col); s += a && idx < cr1.length ? guy(a, x - 1, 184, {sit: 1, tap: 'p:' + a.id, mark: due(a)}) : guy(extra(seed, 50), x - 1, 184, {sit: 1, say: 'guetteur'}); if (f.k === 'hall') s += scootS(344, 186, '#26313f'); }
    // celui qui tient la maison
    if (g) s += guy(g, P1[0], P1[1] + 4, {bag: 1, phone: f.k === 'livr', tap: 'p:' + g.id, mark: due(g), s: 0.5}); else if (n && bossOn(f)) s += guy(me(), P1[0], P1[1] + 4, {bag: 1, tap: 'me', s: 0.5}); else s += guy(extra(seed, 90), P1[0], P1[1] + 4, {bag: 1, say: 'vendeur', s: 0.48});
    if (S.flags.chat && idx === 0) s += tap('chat', catS(f.k === 'coin' ? 186 : 256, f.k === 'coin' ? 154 : 187), 'Le chat');
    s += decoFront(f, nt, col);
    if (S.heat > 78 && !small) s += heliS();
    return s;
  });
}
const catS = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-8 0q-2-9 6-9h5q6 0 6 9z" fill="#7d7a86"/><circle cx="8" cy="-10" r="4.600" fill="#7d7a86"/><path d="M4.500-13l1-4 3 3zM9-14l3-3 .5 4z" fill="#7d7a86"/><circle cx="7" cy="-10.500" r=".7" fill="#ffe08a"/><circle cx="10" cy="-10.500" r=".7" fill="#ffe08a"/><path class="tail" d="M-8-2q-7-1-5-9" stroke="#7d7a86" stroke-width="2.600" fill="none" stroke-linecap="round"/></g>`;
const dogS = (x, y, c) => `<g transform="translate(${x} ${y})"><rect x="-14" y="-16" width="24" height="9" rx="4" fill="${c}"/><path d="M-12-9v9M-7-9v9M5-9v9M9-9v9" stroke="${c}" stroke-width="3"/><circle cx="13" cy="-18" r="6" fill="${c}"/><path d="M9-23l1-5 4 4z" fill="#33231a"/><rect x="16" y="-18" width="7" height="4.500" rx="2" fill="${c}"/><circle cx="22.500" cy="-16.500" r="1.300" fill="#1b1210"/><circle cx="14" cy="-19" r=".9" fill="#1b1210"/><path class="tail" d="M-14-14q-7-3-6-9" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const heliS = () => `<g class="heli"><polygon points="196,34 120,190 268,190" fill="#fff6c9" opacity=".2"/><ellipse cx="200" cy="26" rx="17" ry="8" fill="#26313f"/><path d="M183 25l-24-5v-4M176 14h48" stroke="#26313f" stroke-width="2.200" fill="none"/><path d="M200 18v-4" stroke="#26313f" stroke-width="2.200"/><circle cx="209" cy="24" r="4.500" fill="#9cc9de"/></g>`;

// ---------- Ta chaise, quand tu bosses pour quelqu'un ----------
function jobScene() {
  const j = S.job, G1 = GANGS[j.gang], k = j.rank >= 4 ? 'four' : 'hall', seed = j.city + j.qi, q = CITIES[j.city].q[j.qi], b = PP(j.boss), ms = j.mates.map(PP).filter(Boolean);
  const D = {seed, col: G1.col, name: G1.n, hall: q.toUpperCase().slice(0, 24), menu: {shit: 1, beuh: 1, coke: j.rank > 1}, P: 1};
  return frame({label: q}, nt => {
    let s = DRAW[k](D, nt) + tagS(k === 'four' ? 76 : 124, k === 'four' ? 98 : 104, G1.n.replace(/^(Les|Le|La) /, ''), G1.col, null, 12);
    s += crowd(seed + (S.t % 5), 4 + (S.t % 3), k === 'four' ? [226, 206, 186, 168, 150, 214, 194] : [140, 120, 100, 80, 60, 40, 22], 182) + passCar({hot: S.heat > 40});
    if (b && j.rank > 0) s += `<g data-a="say" data-k="berline"><g transform="translate(336 192)">${carS('#1c1d22')}</g></g>` + guy(b, 328, 188, {tap: 'boss', s: 0.52, top: '#1c1d22', pant: '#1c1d22'});
    ms.slice(0, 2).forEach((m, i) => { s += guy(m, [286, 262][i], 186, {tap: 'm:' + m.id, bag: i === 0}); });
    const x = k === 'four' ? 124 : 212; if (j.rank < 2) s += chairS(x, 188, G1.col) + guy(me(), x - 1, 188, {sit: 1, tap: 'me', s: 0.52}); else s += guy(me(), x, 190, {bag: 1, tap: 'me', s: 0.54, phone: j.rank > 3});
    return s;
  });
}
// ---------- Personne, rien, un banc ----------
function benchScene() {
  return frame({label: 'Un banc'}, nt => towerS(30, 90, 36, BETON[0], 'bn1', nt) + towerS(280, 96, 52, BETON[3], 'bn2', nt) + treeS(168, 168) + treeS(232, 168) + lampS(150, 172, nt) +
    `<rect x="176" y="160" width="60" height="5" rx="2" fill="#8a5a3c"/><rect x="176" y="146" width="60" height="5" rx="2" fill="#8a5a3c"/><path d="M182 165v14M230 165v14M182 146v18M230 146v18" stroke="#5a3d2a" stroke-width="3"/>` + guy(me(), 206, 182, {sit: 1, tap: 'me', s: 0.54}) + (S.flags.chat ? tap('chat', catS(228, 160), 'Le chat') : '') + (S.legit ? `<g transform="translate(262 178)"><rect x="0" y="-10" width="16" height="10" rx="2" fill="#8a4b2a"/><path d="M4-10v-3h8v3" stroke="#5a2f18" fill="none" stroke-width="1.500"/></g>` : '') + passCar({hot: 0}));
}
// ---------- La cellule ----------
function jailScene() {
  const j = S.law.jail || {codet: extra('j', 1), biz: 0, tot: 1}, done = Math.max(0, (j.tot || 1) - S.law.prison), sk = SKY[skyK()];
  let s = `<rect width="400" height="230" fill="#8f8a86"/><rect y="176" width="400" height="54" fill="#6d6763"/><g stroke="#7d7773" stroke-width="1">${[40, 80, 120, 160].map(y => `<path d="M0 ${y}h400"/>`).join('')}</g>`;
  s += `<rect x="166" y="24" width="68" height="46" rx="3" fill="${sk[0]}"/><rect x="166" y="50" width="68" height="20" fill="${sk[1]}"/><g stroke="#4a4645" stroke-width="4">${[176, 190, 204, 218, 232].map(x => `<path d="M${x - 4} 22v50"/>`).join('')}</g><rect x="162" y="20" width="76" height="54" rx="4" fill="none" stroke="#5e5957" stroke-width="5"/>`;
  s += `<g><path d="M20 74v120M128 74v120" stroke="#4d5a68" stroke-width="5"/><rect x="18" y="102" width="112" height="9" fill="#5d6b7b"/><rect x="18" y="94" width="112" height="9" rx="3" fill="#c9bfa8"/><rect x="22" y="87" width="24" height="9" rx="3" fill="#efe9da"/><rect x="18" y="166" width="112" height="9" fill="#5d6b7b"/><rect x="18" y="158" width="112" height="9" rx="3" fill="#b7a98c"/><rect x="22" y="151" width="24" height="9" rx="3" fill="#efe9da"/></g>`;
  s += tap('mur', `<g stroke="#5d5855" stroke-width="1.500">${[...Array(Math.min(48, done))].map((_, i) => { const x = 262 + (i % 12) * 9, y = 40 + Math.floor(i / 12) * 16; return i % 5 === 4 ? `<path d="M${x - 38} ${y + 9}l36-8"/>` : `<path d="M${x} ${y}v10"/>`; }).join('')}</g>`, 'Les jours');
  s += `<rect x="262" y="146" width="66" height="5" fill="#7a5a3e"/><path d="M268 151v36M322 151v36" stroke="#5a412c" stroke-width="3.500"/>` + (j.biz ? tap('rechaud', `<rect x="284" y="138" width="22" height="8" rx="2" fill="#30343c"/><rect x="286" y="129" width="18" height="9" rx="2" fill="#a9b0ba"/><path class="steam" d="M291 126q-3-5 0-9M299 126q3-5 0-9" stroke="#fff" stroke-width="1.600" fill="none"/>`, 'Réchaud') : '');
  s += `<rect x="348" y="48" width="46" height="142" fill="#5a6670"/><rect x="358" y="70" width="26" height="14" rx="2" fill="#30383f"/><g stroke="#8b98a3" stroke-width="2">${[363, 370, 377].map(x => `<path d="M${x} 70v14"/>`).join('')}</g><circle cx="354" cy="124" r="2.500" fill="#cbd3da"/>`;
  s += guy(j.codet, 76, 96, {s: 0.5, sit: 1, tap: 'codet', still: 1}) + guy(me(), 214, 200, {s: 0.66, tap: 'me', top: '#7f8894', pant: '#5b626d'});
  return `<svg viewBox="0 0 400 230" class="scn" role="img" aria-label="Ta cellule">${s}</svg>`;
}
function courtScene() {
  const jg = {id: 'juge', g: 'f', e: '👩🏽', age: 55, mood: 45, nrj: 70, n: 'La juge'}, av = {id: 'av' + S.law.av, g: S.law.av === 1 ? 'f' : 'h', e: S.law.av === 1 ? '👩🏻' : '👨🏼', age: 44, mood: 60, nrj: 70, n: 'Avocat'};
  let s = `<rect width="400" height="190" fill="#e8d9bf"/><rect width="400" height="78" fill="#c9a77a"/><g stroke="#b08e62" stroke-width="2">${[40, 100, 160, 220, 280, 340].map(x => `<path d="M${x} 0v78"/>`).join('')}</g><circle cx="200" cy="30" r="17" fill="#f0e2c2" stroke="#a5814f" stroke-width="2"/><path d="M200 18v22M190 24h20M190 24l-4 9h8zM210 24l-4 9h8z" stroke="#7a5a34" stroke-width="1.600" fill="none"/>`;
  s += guy(jg, 200, 128, {s: 0.7, top: '#8f1f2d', still: 1}) + `<rect x="118" y="92" width="164" height="48" fill="#8a5a34"/><rect x="112" y="86" width="176" height="9" fill="#a06b40"/>` + `<rect x="0" y="150" width="400" height="40" fill="#b58d5e"/>`;
  s += guy(me(), 96, 184, {s: 0.66, still: 1, mood: 34}) + guy(av, 58, 184, {s: 0.66, top: '#16141c', pant: '#16141c'}) + guy(VASS, 312, 184, {s: 0.66, top: '#26313f', still: 1}) + (S.mum.alive ? guy(mumP(), 356, 186, {s: 0.6, top: '#b8577c', mood: 30}) : '');
  return `<svg viewBox="0 0 400 190" class="scn" role="img" aria-label="Le tribunal">${s}</svg>`;
}
function gateScene() {
  return frame({label: 'La sortie', dry: 1, h: 220}, nt => `<rect x="0" y="62" width="250" height="106" fill="#a39c95"/><rect x="0" y="54" width="250" height="10" fill="#8b847d"/><path d="M0 52q8-9 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" stroke="#6f6963" fill="none" stroke-width="1.600"/><rect x="120" y="86" width="60" height="82" fill="#4f5963"/><rect x="152" y="92" width="24" height="76" fill="#22272c"/>` + guy(me(), 196, 186, {s: 0.58}) + `<rect x="206" y="172" width="12" height="13" rx="2" fill="#f3f0e8"/>` + (S.mum.alive ? guy(mumP(), 338, 188, {s: 0.52, top: '#b8577c', wave: 1, mood: 90}) : '') + tap('bus', `<rect x="282" y="120" width="26" height="12" rx="2" fill="#2c72cf"/>${T(295, 129, 8, '#fff', 'BUS')}<path d="M295 132v36" stroke="#4a4550" stroke-width="2.400"/>`));
}
function heroScene() {
  const P = [['h', '👨🏽', 21], ['f', '👩🏾', 24], ['h', '👨🏻', 19], ['h', '🧔🏽', 30], ['f', '👩🏻', 27]].map((x, i) => ({id: 'hero' + i, n: 'x', g: x[0], e: x[1], age: x[2], mood: 70, nrj: 80}));
  return frame({sky: 'soir', dry: 1, h: 236, label: 'La cité au coucher du soleil'}, nt => towerS(4, 82, 40, BETON[0], 'h1', nt) + towerS(94, 104, 12, BETON[3], 'h2', nt) + towerS(210, 80, 34, BETON[1], 'h3', nt) + towerS(302, 94, 20, BETON[4], 'h4', nt) + antenna(130, 7) + antenna(340, 15) + treeS(200, 168) +
    `<rect x="118" y="116" width="58" height="52" fill="#6d5a55"/><rect x="112" y="110" width="70" height="8" fill="#f07a24"/><rect x="124" y="124" width="22" height="44" fill="#ffe3a0"/><rect x="149" y="124" width="22" height="44" fill="#ffd98a"/>` +
    `<g transform="translate(238 186)"><path d="M-40-20h80v-8q0-5-5-5h-70q-5 0-5 5z" fill="#8f2f45"/><rect x="-46" y="-22" width="92" height="16" rx="5" fill="#a83a52"/><rect x="-50" y="-28" width="12" height="24" rx="5" fill="#8f2f45"/><rect x="38" y="-28" width="12" height="24" rx="5" fill="#8f2f45"/><path d="M-40-5v5M40-5v5" stroke="#3a1a22" stroke-width="3"/></g>` + guy(P[0], 222, 188, {sit: 1, s: 0.56}) + guy(P[1], 252, 188, {sit: 1, s: 0.56, phone: 1}) + guy(P[3], 292, 192, {s: 0.6, bag: 1}) + chairS(92, 190, '#f07a24') + guy(P[2], 91, 190, {sit: 1, s: 0.56}) + guy(P[4], 50, 190, {s: 0.56, flip: 1}) + scootS(350, 192, '#c43b3b', '#f0b429') + catS(150, 189) + `<g class="car" style="animation-duration:13s"><g transform="translate(0 220)">${carS('#eef1f5', 1)}</g></g>`);
}

// ---------- Ce que répondent les choses quand on les touche ----------
const SAYS = {
  poubelle: ['Il y a un téléphone dedans. Il sonne.', 'Un raton laveur ? Non. Un cousin.'], cagette: ['Les tomates sont vraies. C’est la seule chose vraie ici.'], bus: ['Le 32 passe dans 4 minutes. Il passe dans 4 minutes depuis 1998.'],
  hall: ['Ça sent le grec, la pluie et la Javel.', 'Quelqu’un a écrit « Bienvenue » avec un point d’interrogation.'], digicode: ['Le code, c’est 1234. Tout le monde le sait. Même Vasseur.'], menu: ['« Le client est roi », dit une petite ligne en bas.', 'Quelqu’un a ajouté « + frites ? » au feutre.'], tel: ['« Allô ? Oui. Non. Non madame, on ne fait pas les pizzas. »'], corde: ['Velours véritable. Volé, mais véritable.'],
  fleche: ['La flèche a augmenté les ventes de 6 %. Merci l’école de commerce.'], caddie: ['Six caddies, 6 € de jetons. Un barrage ET un investissement.'], parasol: ['Il a vu des choses, ce parasol.'], tube: ['Il danse pour nous tous.'], drive: ['« Et avec ça ? »'], tag: ['La peinture est encore fraîche. Ne t’appuie pas.', 'Le L est un peu raté. Personne n’ose le dire.'],
  guetteur: ['« ARAH ! … Ah non, c’est un pigeon. »', '« J’ai rien vu. C’est bien ou c’est pas bien ? »', '« Chef, y’a une mamie suspecte. »'], vendeur: ['« Suivant ! »', '« Fidélité ? Vous avez la carte ? »'], videur: ['Il croise les bras. Il a toujours eu les bras croisés.'], toit: ['Il fait coucou. Il fait coucou à tout le monde. On en a parlé.'], chat: ['Il te juge.', 'Ronron. Puis griffe. Puis ronron.'], van: ['Il y a neuf cafés sur le tableau de bord.'], rex: ['Rex remue la queue. Il t’aime bien.'], berline: ['Vitres teintées. On devine quand même un sapin désodorisant.'],
  mur: ['Un trait par mois. Tu en as raté un. Tu ne sais plus lequel.'], rechaud: ['Pâtes, ail, piment. Deux étoiles.'],
  cl: ['« C’est bien ici, la file pour… euh… ici ? »', '« Je suis juste venu voir l’immeuble. »', '« Vous prenez la carte ? »', '« Mon médecin m’a dit de marcher. »', '« Moi c’est Kévin ! »', '« Vous êtes nouveaux ? J’étais là avant vous. »', '« Pas de musique aujourd’hui ? »', '« C’est pour un ami. »', '« L’ascenseur marche ? Non parce que je viens aussi pour ça. »']
};
const sayK = k => pick(SAYS[k] || SAYS[k.replace(/\d+$/, '')] || ['…']);
