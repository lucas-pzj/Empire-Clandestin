'use strict';
// ===================== LES GENS : persos, visages, équipe proche, histoires, téléphone =====================
function mkPerson(role, o) {
  const g = (o && o.g) || (chance(0.62) ? 'h' : 'f');
  const used = S ? Object.values(S.ppl).concat(S.net && S.net.crew || []).map(p => first(p)) : [];   // pas trois Gaël dans la même équipe
  let pn = ''; for (let i = 0; i < 9; i++) { pn = pick(g === 'h' ? PRENOMS_H : PRENOMS_F); if (!used.includes(pn)) break; }
  const p = {id: uid(), g, n: pn + ' ' + pick(NOMS), e: g === 'h' ? pick(FACES_H) : pick(FACES_F), role, rel: 50, age: ri(18, 34), mood: ri(52, 74), trait: pick(TRAITS).k, t: S ? S.t : 0};
  Object.assign(p, o || {}); if (p.sur2) { p.sn = p.sur2; delete p.sur2; }
  if (p.age < 18) p.age = 18;
  if (S) S.ppl[p.id] = p;
  return p;
}
const first = p => p ? p.n.split(' ')[0] : '';
const fullN = p => p ? (p.sn ? first(p) + ' « ' + cap1(p.sn) + ' »' : p.n) : '';
const PP = id => {
  if (!S || !id) return null;
  if (id === 'mum') return mumP(); if (id === 'vass') return VASS;
  return (S.net && S.net.crew.find(p => p.id === id)) || S.ppl[id] || null;
};
const TR = p => TRAITS.find(t => t.k === p.trait) || TRAITS[0];
const traitN = p => p.g === 'f' ? TR(p).nf : TR(p).n;
const roleN = p => { const R = ROLES[p.role]; return R ? (p.g === 'f' ? R.nf : R.n) : ''; };
const rankN = r => { const R = RANKS[clamp(r, 0, 6)]; return S && S.g === 'f' ? R.nf : R.n; };
// Accords : [lui/elle] selon la personne, {p} prénom, {me} toi ; <toi/toi> selon ton perso
function G(p, s) {
  return String(s).replace(/<([^<>\/]+)\/([^<>]*)>/g, (_, a, b) => S && S.g === 'f' ? b : a).replace(/\[([^\[\]\/]*)\/([^\[\]]*)\]/g, (_, a, b) => p && p.g === 'f' ? b : a)
    .replace(/\b([dDqQ]u?)e \{p\}/g, (m, d) => /^(d|D|qu|Qu)$/.test(d) && /^[AEIOUYHÉÈÊÂÎÏÔÛ]/.test(first(p) || '') ? d + '’{p}' : m).replace(/\{p\}/g, first(p) || 'quelqu’un').replace(/\bde \{me\}/g, m => S && /^[AEIOUYHÉÈÊÂÎÏÔÛ]/i.test(S.name) ? 'd’{me}' : m).replace(/\{me\}/g, S ? S.name : '');
}
const ME = s => G(null, s);
const VASS = {id: 'vass7', n: 'Commandante Vasseur', g: 'f', e: '👩🏻', age: 47, mood: 44, nrj: 70};
const mumP = () => { const t = (/[\u{1F3FB}-\u{1F3FF}]/u.exec((LOOKS[S.look || 0] || LOOKS[0])[1]) || ['\u{1F3FC}'])[0]; return {id: 'mum' + S.name.length, n: 'Ta mère', g: 'f', e: '👩' + t, age: S.age + 28, mood: S.mum.rel, nrj: 70}; };
const bub = (p, t, o) => `<div class="bub">${face(p, 50, o)}<p>${t}</p></div>`;
const relW = v => v < 15 ? 'Te déteste' : v < 30 ? 'Tendu' : v < 45 ? 'Distant' : v < 60 ? 'Correct' : v < 75 ? 'Solide' : v < 88 ? 'Proche' : 'Comme la famille';
const loyW = v => v < 25 ? 'prêt à te vendre' : v < 42 ? 'regard fuyant' : v < 58 ? 'dur à lire' : v < 74 ? 'fiable' : v < 88 ? 'loyal' : 'mourrait pour toi';
const loyG = p => p.g === 'f' ? loyW(p.loy).replace('prêt', 'prête').replace('dur à', 'dure à').replace('loyal', 'loyale') : loyW(p.loy);
const liveGangs = () => GKEYS.filter(k => !S.gangs[k].dead);

// ---------- Visages dessinés ----------
const SKIN = {'\u{1F3FB}': '#f7d9c0', '\u{1F3FC}': '#efc6a1', '\u{1F3FD}': '#d19c6e', '\u{1F3FE}': '#9c6643', '\u{1F3FF}': '#6e462e'};
const BGS = ['#ffd58a', '#a9d8ff', '#ffc2b5', '#c9e8b4', '#d9c8ff', '#ffe08a', '#b6ece0', '#ffcfe3'];
// tout ce qui rend une tête unique ; p.fs change le tirage quand deux collègues se ressemblent trop
function faceBits(p) {
  const id = (p.id || p.n) + (p.fs || ''), h = hsh(id), z = hsh('z' + id), m = /[\u{1F3FB}-\u{1F3FF}]/u.exec(p.e || ''), tone = m ? m[0] : '\u{1F3FC}', dark = /[\u{1F3FE}\u{1F3FF}]/u.test(tone), light = /[\u{1F3FB}\u{1F3FC}]/u.test(tone) && !!m;
  const f = p.g === 'f', age = p.age || 25, st = (h >>> 7) % 6, full = !f && (h >>> 11) % 4 === 0;
  return {h, z, f, st, sk: SKIN[tone], bg: BGS[h % BGS.length],
    hc: age > 52 ? '#a9a4a0' : /👱/u.test(p.e || '') ? '#e0b24f' : /🦰/u.test(p.e || '') ? '#b9552b' : dark ? '#211815' : light ? ['#2b1d18', '#5a3823', '#8a5a33', '#3b2a22', '#d3a54c'][h % 5] : ['#1f1715', '#3a251b', '#2b1d18'][h % 3],
    beard: f || age < 20 ? '' : full ? 'full' : ['mous', 'goat', 'stub', '', '', '', ''][(z >>> 3) % 7],
    long: !f && st !== 1 && st !== 5 && z % 6 === 0, bangs: f && (z >>> 15) % 3 === 0,
    gl: (h >>> 14) % 5 === 0, frk: light && (z >>> 7) % 5 === 0, ear: (z >>> 11) % (f ? 3 : 7) === 0, cap: ['back', 'visor', '', '', '', ''][(z >>> 19) % 6], old: age > 46};
}
const faceSig = p => { const x = faceBits(p); return [p.g, x.sk, x.f ? ([0, 1, 5].includes(x.st) ? 'l' : x.st) + (x.bangs ? 'b' : '') : x.long ? 'L' : x.st, x.beard, x.gl].join(); };
// pas de sosies dans la même équipe
function uniq(T, p) { const list = p ? [p] : T; for (const q of list) for (let i = 0; i < 14 && T.some(x => x !== q && x.id !== q.id && (p || T.indexOf(x) < T.indexOf(q)) && faceSig(x) === faceSig(q)); i++) q.fs = (q.fs || 0) + 1; return p || T; }
// dessin dans une boîte 48×48 ; o.cap couleur de casquette, o.top couleur du t-shirt
function faceIn(p, o) {
  o = o || {}; const x = faceBits(p), {h, f, st, sk, hc} = x;
  const mood = o.mood != null ? o.mood : p.mood == null ? 60 : p.mood, top = o.top || ['#3b82c4', '#2f9e6a', '#7a4bd1', '#d6457f', '#e0701a', '#4a4a4a'][(h >>> 4) % 6];
  let s = '';
  if (f) s += [`<path d="M11 24c-1-14 27-14 26 0l2 15H9z" fill="${hc}"/>`, `<path d="M12 24c-1-13 25-13 24 0v9H12z" fill="${hc}"/>`, `<circle cx="24" cy="7" r="5.5" fill="${hc}"/>`, `<path d="M34 14c9 2 7 16 3 22l-5-9z" fill="${hc}"/>`, `<circle cx="13" cy="20" r="7" fill="${hc}"/><circle cx="35" cy="20" r="7" fill="${hc}"/><circle cx="14" cy="29" r="5.5" fill="${hc}"/><circle cx="34" cy="29" r="5.5" fill="${hc}"/>`, `<path d="M11 24c-1-14 27-14 26 0l1 11H10z" fill="${hc}"/>`][st];
  else if (x.long) s += `<path d="M12.4 19c-1.8 8-1.4 13 .2 16.5h22.8c1.6-3.5 2-8.5.2-16.5z" fill="${hc}"/>`;
  s += `<path d="M7 48c0-9 7-12 17-12s17 3 17 12z" fill="${top}"/><rect x="20" y="31" width="8" height="8" rx="3" fill="${sk}"/><path d="M20 36q4 3 8 0v1.5q-4 3-8 0z" fill="rgba(0,0,0,.12)"/>`;
  s += `<ellipse cx="24" cy="23" rx="10.5" ry="12" fill="${sk}"/><circle cx="13.6" cy="24" r="2.2" fill="${sk}"/><circle cx="34.4" cy="24" r="2.2" fill="${sk}"/>`;
  if (x.ear) s += `<circle cx="13.2" cy="27" r="1.2" fill="#f4c531" stroke="#a87b0c" stroke-width=".4"/>` + (f ? `<circle cx="34.8" cy="27" r="1.2" fill="#f4c531" stroke="#a87b0c" stroke-width=".4"/>` : '');
  // ce qui dépasse sur les côtés, même sous une casquette
  if (!f) s += [`<path d="M13.3 16.5v7l1.9-1.6.7-5.4zM34.7 16.5v7l-1.9-1.6-.7-5.4z" fill="${hc}"/>`, `<path d="M13.4 16.5v5.5l1.5-1 .5-4.5zM34.6 16.5v5.5l-1.5-1-.5-4.5z" fill="${hc}" opacity=".45"/>`, `<g fill="${hc}"><circle cx="13.3" cy="18.3" r="2.9"/><circle cx="12.9" cy="22" r="2.3"/><circle cx="34.7" cy="18.3" r="2.9"/><circle cx="35.1" cy="22" r="2.3"/></g>`, `<path d="M14.3 16v2.4q2.3 3.5 5 .9 1.9 2.6 4.3.3 2.2 2.3 4.5-.1 3 2.4 5.6-1.1V16z" fill="${hc}"/>`, `<path d="M13.3 16.5v11.7l2.3 1.6.4-13.3zM34.7 16.5v11.7l-2.3 1.6-.4-13.3z" fill="${hc}"/>`, ''][st];
  else if (x.bangs) s += `<path d="M13.8 16v4.2q3.7 1.6 6.2 0 4 2 8 0 3.3 1.6 6.2 0V16z" fill="${hc}"/>`;
  if (x.beard === 'full') s += `<path d="M13.6 24c0 14 20.8 14 20.8 0-1 5-4 4.5-6 4.5h-8.8c-2 0-5 .5-6-4.5z" fill="${hc}" opacity=".92"/>`;
  else if (x.beard === 'stub') s += `<path d="M13.6 24c0 14 20.8 14 20.8 0-1 5-4 3-6 3h-8.8c-2 0-5 2-6-3z" fill="${hc}" opacity=".26"/>`;
  else if (x.beard === 'goat') s += `<path d="M20.2 31.8q3.8 2 7.6 0l-1 2.9q-2.8 2-5.6 0z" fill="${hc}"/>`;
  const hair = f ? `<path d="M13 21c0-13 22-13 22 0-3-5-6-6.5-11-6.5S16 16 13 21z" fill="${hc}"/>` : [`<path d="M13 20c-1-13 23-13 22 0-2-5-5-6-11-6s-9 1-11 6z" fill="${hc}"/>`, `<path d="M13.5 18c1-9 20-9 21 0-3-3-18-3-21 0z" fill="${hc}" opacity=".85"/>`, `<g fill="${hc}"><circle cx="16" cy="14" r="4.5"/><circle cx="21" cy="11" r="5"/><circle cx="27" cy="11" r="5"/><circle cx="32" cy="14" r="4.5"/></g>`, `<path d="M13 19c-1-14 24-13 22 1-1-4-3-6-6-6-6 3-13 1-16 5z" fill="${hc}"/>`, `<path d="M13.4 18.5c-.8-4-.6-8 .6-10.3q1-2.2 3.6-2.7 6.400-1.300 12.8 0 2.600.5 3.6 2.7c1.200 2.300 1.400 6.300.6 10.3-1.400-3.6-3-5-5-5.300q-5.6-.8-11.2 0c-2 .3-3.6 1.700-5 5.300z" fill="${hc}"/>`, ''][st];
  if (o.cap && x.cap === 'visor') s += hair + `<path d="M12.3 17.2q11.7-4.4 23.4 0v2.3q-11.7-3.6-23.4 0z" fill="${o.cap}"/><path d="M11.2 18.7q12.8-5 25.6 0-12.8-1.8-25.6 0z" fill="rgba(0,0,0,.3)"/>`;
  else if (o.cap) s += `<path d="M12.5 17c0-12 23-12 23 0z" fill="${o.cap}"/>` + (x.cap === 'back' ? `<path d="M18.8 17a5.2 4.3 0 0 1 10.4 0z" fill="${f || st !== 5 ? hc : sk}"/><path d="M18 17h12" stroke="${o.cap}" stroke-width="2"/><path d="M18 17h12" stroke="rgba(0,0,0,.25)" stroke-width="2"/>` : `<rect x="11" y="15.6" width="26" height="3.4" rx="1.7" fill="${o.cap}"/><rect x="11" y="15.6" width="26" height="3.4" rx="1.7" fill="rgba(0,0,0,.28)"/>`) + `<path d="M12.5 17c0-12 23-12 23 0z" fill="none" stroke="rgba(255,255,255,.25)"/>`;
  else s += hair;
  const y = 23.5, br = mood < 30 ? ['M17 19.5l5 1.8', 'M31 19.5l-5 1.8'] : mood > 74 ? ['M17 19.4q2.5-1.6 5 0', 'M26 19.4q2.5-1.6 5 0'] : ['M17 19.8h5', 'M26 19.8h5'];
  if (x.bangs || (!f && st === 3)) { br[0] = br[0].replace(/M(\S+) 19\.\d/, 'M$1 21'); br[1] = br[1].replace(/M(\S+) 19\.\d/, 'M$1 21'); }
  s += `<path d="${br[0]}${br[1]}" stroke="${hc === '#a9a4a0' ? '#7b7672' : hc}" stroke-width="1.3" stroke-linecap="round" fill="none"/>`;
  s += (p.nrj != null && p.nrj < 25) ? `<path d="M17.5 ${y}h4M26.5 ${y}h4" stroke="#2a1a14" stroke-width="1.6" stroke-linecap="round"/>` : `<g class="eye"><circle cx="19.6" cy="${y}" r="1.6" fill="#2a1a14"/><circle cx="28.4" cy="${y}" r="1.6" fill="#2a1a14"/></g>`;
  if (x.old) s += `<path d="M15.6 26.4l1.9 .7M32.4 26.4l-1.9 .7" stroke="rgba(60,30,20,.35)" stroke-width=".8" stroke-linecap="round"/>`;
  if (x.frk) s += `<g fill="#b5683c" opacity=".7"><circle cx="17" cy="26.6" r=".55"/><circle cx="18.8" cy="27.4" r=".55"/><circle cx="20.3" cy="26.5" r=".55"/><circle cx="27.7" cy="26.5" r=".55"/><circle cx="29.2" cy="27.4" r=".55"/><circle cx="31" cy="26.6" r=".55"/></g>`;
  if (x.gl) s += `<g fill="none" stroke="#3a2a24" stroke-width="1.1"><circle cx="19.6" cy="${y}" r="3.9"/><circle cx="28.4" cy="${y}" r="3.9"/><path d="M23.5 ${y}h1"/></g>`;
  if (x.beard === 'mous') s += `<path d="M18.3 28q2.7-2.5 5.7-1 3-1.5 5.7 1-3 .9-5.7 0-2.7.9-5.7 0z" fill="${hc}"/>`;
  const dy = x.beard === 'mous' ? 1.2 : 0, mo = mood >= 72 ? '<path d="M19 28.5q5 5.5 10 0z" fill="#fff" stroke="#7a2e22" stroke-width="1"/>' : mood >= 50 ? '<path d="M20 29.2q4 2.8 8 0" stroke="#7a2e22" stroke-width="1.5" fill="none" stroke-linecap="round"/>' : mood >= 32 ? '<path d="M20.5 30h7" stroke="#7a2e22" stroke-width="1.5" stroke-linecap="round"/>' : '<path d="M20 31.2q4-3.4 8 0" stroke="#7a2e22" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  s += dy ? `<g transform="translate(0 ${dy})">${mo}</g>` : mo;
  if (mood >= 80) s += '<circle cx="16.5" cy="27.5" r="1.8" fill="#ff7a6b" opacity=".35"/><circle cx="31.5" cy="27.5" r="1.8" fill="#ff7a6b" opacity=".35"/>';
  return s;
}
function face(p, sz, o) { sz = sz || 46; return `<svg class="face" width="${sz}" height="${sz}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="${faceBits(p).bg}"/>${faceIn(p, o)}</svg>`; }
// ta tête, au choix
const LOOKS = [['h', '👨🏽', 9], ['h', '👨🏻', 4], ['h', '🧔🏻', 8], ['h', '👨🏿', 2], ['h', '👨🏾', 297], ['h', '👱🏼‍♂️', 272], ['f', '👩🏽', 1], ['f', '👩🏼', 2], ['f', '👩🏿', 3], ['f', '👩🏻‍🦰', 4], ['f', '👩🏾', 5], ['f', '👱🏻‍♀️', 6]];
const lookP = i => { const l = LOOKS[i] || LOOKS[0]; return {id: 'look' + l[0] + l[2], n: 'Toi', g: l[0], e: l[1], age: 25, mood: 70, nrj: 80}; };
const me = () => Object.assign(lookP(S.look || 0), {n: S.name + ' ' + S.sur, age: S.age, mood: S.happy, nrj: 100 - S.stress * 0.8});
const looksHtml = (a, cur) => `<div class="looks">${LOOKS.map((_, i) => `<button data-a="${a}" data-k="look" data-v="${i}" class="${+cur === i ? 'on' : ''}" aria-label="Visage ${i + 1}" aria-pressed="${+cur === i}">${face(lookP(i), 50)}</button>`).join('')}</div>`;


// ---------- Effets : applique et renvoie un petit résumé ----------
const FXI = {health: '❤️', happy: '😊', stress: '😰', malin: '🧠', heat: '🔥', dos: '🗂️', addict: '🌀'};
function fx(o) {
  const c = []; if (!o) return '';
  if (o.sale) { const v = Math.max(-Math.max(0, S.sale), Math.round(o.sale)); S.sale += v; if (v) c.push('💵 ' + sfmt(v)); }
  if (o.cash) { S.cash += Math.round(o.cash); c.push('🏦 ' + sfmt(o.cash)); }
  for (const k in FXI) if (o[k]) { const b = S[k]; S[k] = clamp(S[k] + o[k]); const d = Math.round(S[k] - b); if (d) c.push(FXI[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.resp) { const v = Math.round(o.resp); S.resp = Math.max(0, S.resp + v); if (v) c.push('🫡 ' + (v > 0 ? '+' : '−') + Math.abs(v)); }
  if (o.mum && S.mum.alive) { S.mum.rel = clamp(S.mum.rel + o.mum); c.push('🌷 ' + (o.mum > 0 ? '+' : '−') + Math.abs(o.mum)); }
  if (o.know) S.mum.know = clamp(S.mum.know + o.know);
  if (o.perf && S.job) { S.job.perf = clamp(S.job.perf + o.perf); c.push('📊 ' + (o.perf > 0 ? '+' : '−') + Math.abs(o.perf)); }
  if (o.rel && S.job) { S.job.rel = clamp(S.job.rel + o.rel); c.push('🤝 ' + (o.rel > 0 ? '+' : '−') + Math.abs(o.rel)); }
  if (o.sx && spe()) { const s = spe(), b = s.x; s.x = clamp(s.x + o.sx, SPX[s.lv], 100); const d = Math.round(s.x - b); if (d) c.push('🎯 ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.cel && spe()) { const s = spe(), b = s.cel; if (o.cel < 0) celCut(-o.cel); else s.cel = clamp(s.cel + o.cel); const d = Math.round(s.cel - b); if (d) c.push('🔎 ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.pop) { const b = S.pop; S.pop = clamp(S.pop + o.pop); const d = Math.round(S.pop - b); if (d) c.push('💛 ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.tr && S.net && S.net.car) { const C = S.net.car, b = C.tr; C.tr = clamp(C.tr + o.tr); const d = Math.round(C.tr - b); if (d) c.push('🌐 ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.N && S.net) { S.net.N = clamp(S.net.N + o.N, 0, 99); c.push('📣 ' + (o.N > 0 ? '+' : '−') + NFK.format(Math.abs(o.N))); }
  if (o.R && S.net) { for (const f of S.net.fours) f.R = clamp(f.R + o.R, 1, 5); c.push('⭐ ' + (o.R > 0 ? '+' : '−') + NF1.format(Math.abs(o.R))); }
  if (o.dem && S.net) { for (const f of S.net.fours) f.boost += o.dem; c.push('🚶 ' + (o.dem > 0 ? '+' : '−') + Math.round(Math.abs(o.dem) * 100) + ' %'); }
  if (o.loy && S.net) { for (const p of S.net.crew) p.loy = clamp(p.loy + o.loy); c.push('🫱 équipe ' + (o.loy > 0 ? '+' : '−') + Math.abs(o.loy)); }
  if (o.couple && S.partner) { const p = PP(S.partner); if (p) { p.rel = clamp(p.rel + o.couple); c.push('💞 ' + (o.couple > 0 ? '+' : '−') + Math.abs(o.couple)); } }
  return c.length ? ' (' + c.map(x => x.replace(/ /g, '\u00a0')).join(', ') + ')' : '';
}
const ok = (t, o) => ME(t) + fx(o);
const okp = (p, t, o) => G(p, t) + fx(o);
function riskDie(p, why, alive) { p *= S.net && S.net.upg.clini ? 0.5 : 1; if (chance(p)) { pushModal(deathModal(why)); return '…'; } return alive; }
const riskTxt = p => { p *= S.net && S.net.upg.clini ? 0.5 : 1; return p < 0.012 ? 'Danger : très faible' : p < 0.04 ? 'Danger : faible' : p < 0.09 ? '☠️ Danger : réel' : '☠️ Danger : élevé'; };

// ---------- L'équipe proche ----------
// un gérant touche une part de la recette de son terrain, les autres un fixe qui grandit avec ton grade
const crewPay = p => { const b = isBras(p) ? bdPay() : 0; if (p.role === 'ger') { const f = S.net && S.net.fours.find(x => x.ger === p.id); return b + Math.round(Math.max(inf(600), f && f.last ? f.last.ca * (0.045 + 0.01 * p.sk) : 0)); } return b + Math.round(inf(p.sal) * [1, 1.15, 1.5, 2.2, 3.5, 6, 10][S.grade]); };
const paySt = p => p.role === 'ger' ? NFK.format(4.5 + p.sk) + ' % de sa recette' + (isBras(p) ? ' + ' + fmt(bdPay()) : '') : fmt(crewPay(p)) + '/mois';
const crewSal = (r, sk) => Math.round(ROLES[r].sal * (0.55 + sk * 0.3) / 50) * 50;
function mkCrew(role, sk, o) {
  const p = mkPerson('crew0', o); delete S.ppl[p.id];
  p.role = role; p.sk = clamp(sk || ri(1, 3), 1, 5); p.loy = p.loy != null ? p.loy : ri(40, 78); p.sal = crewSal(role, p.sk); p.off = 0; p.fl = p.fl || {}; p.know = {}; p.xp = 0;
  p.hob = pick(Object.keys(HOBS)); p.dream = pick(Object.keys(DREAMS)); p.story = {at: S.t + ri(4, 12), k: null, s: 0}; p.done = []; p.mem = [];
  if (S.net) S.net.crew.push(p); return p;
}
function dropCrew(p) { if (!S.net) return; if (p.spy && S.gangs[p.spy]) S.gangs[p.spy].spy = null; S.net.crew = S.net.crew.filter(x => x !== p); for (const f of S.net.fours) if (f.ger === p.id) f.ger = null; }
const gerOf = f => f.ger ? S.net.crew.find(p => p.id === f.ger) || null : null;
const remember = (p, x) => { const g = G(p, x); p.mem = (p.mem || []).filter(m => m.x !== g); p.mem.unshift({t: S.t, x: g}); if (p.mem.length > 4) p.mem.pop(); };
const TALK = {
  h: {n: 'Vanner', e: '😂', i: 0,
    good: ['{p} rigole tellement qu’on l’entend du 9ᵉ étage.', '{p} te renvoie la vanne. En mieux.', 'Vous êtes pliés tous les deux. Un guetteur demande pourquoi.', 'Ta blague fait le tour du quartier avant le soir.'],
    mid: ['{p} sourit poliment. Trop poliment.', 'Un petit souffle par le nez. C’est déjà ça.', '« Ha. » C’était un vrai « ha ».'],
    bad: ['Silence. On entend le frigo de la planque.', '{p} n’a pas compris que c’était une blague. Personne n’a compris.', '« C’est marrant, ça, pour toi ? » Non. Plus maintenant.']},
  e: {n: 'Écouter', e: '👂', i: 1,
    good: ['{p} parle pendant une heure. Ça avait besoin de sortir.', 'Tu ne dis presque rien, et c’est exactement ce qu’il fallait.', '{p} te raconte un truc que personne d’autre ne sait.', '« Merci. D’habitude, les chefs, ils regardent leur téléphone. »'],
    mid: ['{p} parle surtout du temps qu’il fait. Il fait beau.', 'Vous regardez les scooters passer. C’est pas mal non plus.', '« Ça va, ça va. » Bon.'],
    bad: ['« T’es psy maintenant ? » {p} change de sujet.', '{p} se ferme comme une huître. Et te surveille toute la soirée.', '« Pourquoi tu me demandes ça ? » L’ambiance refroidit.']},
  f: {n: 'Parler franco', e: '🎯', i: 2,
    good: ['Tu dis ce qui ne va pas. {p} hoche la tête : « Au moins, c’est clair. »', 'Dix minutes sans détour. {p} te respecte un peu plus.', '« Voilà. Ça, c’est un chef. »', '{p} note tout. Sur un vrai carnet.'],
    mid: ['{p} encaisse, sans un mot.', '« Ouais. J’y penserai. » Peut-être.', 'Message passé. À moitié.'],
    bad: ['{p} le prend très mal. La porte aussi.', '« Tu me parles comme ça devant tout le monde ? »', '{p} part au milieu de ta phrase.']},
  m: {n: 'Motiver', e: '🔥', i: 3,
    good: ['{p} repart gonflé[/e] à bloc. Un peu trop, même.', '« Demain, on fait le double. » Et {p} le pense.', 'Ton discours finit dans le groupe, avec une musique de film.', '{p} t’aurait suivi[/e] n’importe où après ça.'],
    mid: ['« Ouais chef. » Sans point d’exclamation.', '{p} a déjà entendu ce discours. Au foot.', 'Petit hochement de tête. On fera avec.'],
    bad: ['« Garde ça pour les nouveaux. »', '{p} bâille. Longuement. En te regardant.', 'Tu parles d’objectifs. {p} parle de fatigue.']}
};
function talkTo(p, k) {
  S.used['tk' + p.id] = 1; p.lt = S.t; stat('talk'); const T = TALK[k], v = TR(p).like[T.i] + rnd(-1.2, 1.2) + (p.mood - 55) / 60;
  if (v > 0.55) { p.loy = clamp(p.loy + ri(4, 7)); p.mood = clamp(p.mood + 8); if (!p.know.hob) p.know.hob = 1; else if (!p.know.dream && chance(0.6)) p.know.dream = 1; return G(p, pick(T.good)) + ' (loyauté +)'; }
  if (v > -0.75) { p.loy = clamp(p.loy + 1); return G(p, pick(T.mid)); }
  p.loy = clamp(p.loy - ri(3, 6)); p.mood = clamp(p.mood - 8); return G(p, pick(T.bad)) + ' (loyauté −)';
}
function crewModal(id) {
  const p = S.net && S.net.crew.find(x => x.id === id); if (!p) return null;
  const jail = S.law.prison > 0, usedT = S.used['tk' + id], usedP = S.used['pr' + id], pr = Math.max(inf(500), crewPay(p)), tr = Math.round(inf(1500 * p.sk * p.sk) * [1, 1.15, 1.5, 2.2, 3.5, 6, 10][S.grade]), f = S.net.fours.find(x => x.ger === id), due = storyDue(p);
  const kn = [p.know.hob ? HOBS[p.hob][1] + ' aime ' + HOBS[p.hob][0] : '', p.know.dream ? DREAMS[p.dream][1] + ' rêve de ' + DREAMS[p.dream][0] : ''].filter(Boolean).join(' · ');
  const b = (k, e, l, dis) => `<button data-a="pa" data-id="${id}" data-k="${k}" class="${dis ? 'off' : ''}" ${dis ? `data-why="${esc(dis)}"` : ''}><i>${e}</i>${l}</button>`;
  const why = jail ? 'Impossible depuis ta cellule' : p.spy ? G(p, '{p} est sous couverture') : p.off > 0 ? G(p, '{p} n’est pas là en ce moment') : false, risk = p.loy < 46 && !p.spy ? crewWhy(p) : [];
  return {e: ROLES[p.role].e, cat: 'team', title: fullN(p), re: () => crewModal(id),
    text: `<div class="pcard">${face(p, 72)}<div><b>${esc(roleN(p))}${f ? ' · ' + esc(qName(f)) : ''}</b><small>${'★'.repeat(p.sk)}${'☆'.repeat(5 - p.sk)} · ${p.age} ans · ${paySt(p)}</small><small>${esc(traitN(p))} : ${esc(TR(p).d)}</small>${kn ? `<small>${esc(kn)}</small>` : ''}</div></div>` +
      gaugeRow('🫱 Loyauté', p.loy) + gaugeRow('😊 Humeur', p.mood) + `<p class="mut sm">${esc(cap1(loyG(p)))}.${p.spy ? ' En mission chez ' + esc(GANGS[p.spy].c) + '.' : p.off > 0 ? ' Absent' + (p.g === 'f' ? 'e' : '') + ' encore ' + p.off + ' mois' + (p.jail ? ' (en prison)' : '') + '.' : ''} ${esc(ROLES[p.role].d)}.</p>` +
      (risk.length ? `<p class="risk">🐍 ${esc(G(p, '{p} pourrait te lâcher : '))}${esc(risk.join(', '))}.</p>` : '') +
      (due ? `<button class="alert hot" data-a="story" data-id="${id}">❗ ${esc(G(p, '{p} veut te parler d’un truc important'))}<span>›</span></button>` : '') +
      `<div class="pgrid">${Object.keys(TALK).map(k => b('t' + k, TALK[k].e, TALK[k].n, why || (usedT ? 'Vous avez déjà parlé ce mois-ci' : false))).join('')}${b('prime', '💶', 'Prime ' + fmt(pr), why || (usedP ? 'Déjà fait ce mois-ci' : poor(pr)))}${b('former', '📈', p.sk >= 5 ? 'Au sommet' : 'Former ' + fmt(tr), why || (p.sk >= 5 ? 'Déjà au top' : usedP ? 'Déjà fait ce mois-ci' : poor(tr)))}</div>` +
      (p.mem && p.mem.length ? `<h4>${esc(G(p, 'Ce que {p} retient de toi'))}</h4>` + p.mem.map(m => `<div class="logl">${esc(m.x)}</div>`).join('') : ''),
    choices: [
      {l: p.role === 'ger' ? '📍 Choisir son terrain' : '🗂️ Lui confier un terrain', s: p.role === 'ger' ? (f ? 'Actuellement : ' + qName(f) : 'Sans terrain pour l’instant') : G(p, '{p} devient [gérant/gérante]'), dis: why || (!S.net.fours.length ? 'Tu n’as pas de terrain' : false), f: () => assignModal(id)},
      {l: '🔁 Changer son rôle', s: 'Un mois pour prendre ses marques : talent −1', dis: why || (S.used['pr' + id] ? 'Déjà fait ce mois-ci' : false), f: () => ({e: '🔁', cat: 'team', title: 'Quel rôle ?', text: '', choices: RKEYS.filter(r => r !== p.role && r !== 'ger').map(r => ({l: ROLES[r].e + ' ' + (p.g === 'f' ? ROLES[r].nf : ROLES[r].n), s: ROLES[r].d, dis: p.role === 'ger' && crewN() >= crewMax() ? 'Équipe au complet' : false, f: () => { for (const x of S.net.fours) if (x.ger === id) x.ger = null; p.role = r; p.sk = Math.max(1, p.sk - 1); p.sal = crewSal(r, p.sk); S.used['pr' + id] = 1; return G(p, '{p} découvre son nouveau poste.'); }})).concat([{l: 'Annuler'}])})},
      {l: '👋 S’en séparer', s: p.loy < 42 ? 'Risque de tout balancer' : 'Ça devrait bien se passer', f: () => ({e: '👋', cat: 'team', title: 'Se séparer ' + de(first(p)) + ' ?', text: '', choices: [{l: 'Avec une belle enveloppe', s: fmt(pr * 4), dis: poor(pr * 4), f: () => { pay(pr * 4); dropCrew(p); return first(p) + ' part avec un sac de sport et un vrai sourire.'; }}, {l: 'Sans un mot', f: () => { dropCrew(p); if (chance((66 - p.loy) / 95)) { return ok(first(p) + ' est allé' + (p.g === 'f' ? 'e' : '') + ' voir Vasseur dans l’heure.', {dos: 14}); } return first(p) + ' s’en va. Et se tait.'; }}, {l: 'Non, je garde'}]})},
      {l: 'Fermer'}]};
}
function assignModal(id) {
  const p = S.net.crew.find(x => x.id === id); if (!p) return null;
  return {e: '📍', cat: 'team', title: 'Quel terrain pour ' + first(p) + ' ?', text: '<p class="mut">Un gérant par terrain. Sans gérant, tu peux en suivre deux toi-même.</p>', choices: S.net.fours.map(f => { const g = gerOf(f); return {l: KINDS[f.k].e + ' ' + fourName(f), s: g ? 'Tenu par ' + first(g) : 'Personne', dis: g === p ? 'Déjà là' : false, f: () => { for (const x of S.net.fours) if (x.ger === id) x.ger = null; if (p.role !== 'ger') { p.role = 'ger'; p.sal = crewSal('ger', p.sk); } f.ger = id; return G(p, '{p} prend les clés : ' + qName(f) + '.'); }}; }).concat([{l: 'Annuler'}])};
}
function crewAct(id, k) {
  const p = S.net && S.net.crew.find(x => x.id === id); if (!p) return null;
  if (k[0] === 't' && TALK[k[1]]) return talkTo(p, k[1]);
  S.used['pr' + id] = 1;
  p.lt = S.t; if (k === 'prime') { pay(Math.max(inf(500), crewPay(p))); p.loy = clamp(p.loy + 11); p.mood = clamp(p.mood + 12); remember(p, 'Tu lui as glissé une enveloppe sans rien demander'); return G(p, pick(['{p} compte deux fois, puis te regarde autrement.', '« Fallait pas. » {p} l’a déjà rangée.', '{p} t’offre un café. Première fois en deux ans.'])); }
  if (k === 'former') { pay(Math.round(inf(1500 * p.sk * p.sk) * [1, 1.15, 1.5, 2.2, 3.5, 6, 10][S.grade])); p.sk++; p.sal = crewSal(p.role, p.sk); p.loy = clamp(p.loy + 3); return G(p, '{p} passe un cap : ' + '★'.repeat(p.sk) + '. Son tarif aussi.'); }
  return null;
}
// recrutement : trois profils par mois
function recruitModal(only) {
  const n = S.net; if (!n) return null;
  if (!n.cand || n.cand.t !== S.t) {
    const l = []; for (let i = 0; i < 4; i++) { const role = i === 0 ? 'ger' : pick(RKEYS.filter(r => r !== 'ger')); const p = mkPerson('cand', {age: ri(18, 48)}); delete S.ppl[p.id]; p.role = role; p.sk = clamp(ri(1, 2) + Math.floor(S.grade / 2) + (chance(0.2) ? 1 : 0), 1, 5); p.loy = ri(34, 80); p.sal = crewSal(role, p.sk); l.push(p); }
    n.cand = {t: S.t, l};
  }
  const full = crewN() >= crewMax();
  return {e: '🤫', cat: 'team', title: 'Qui prendre avec toi ?', text: `<p class="mut">Payés en liquide chaque mois. Mal payés ou mal traités, ils parlent. Ton équipe : <b>${crewN()}/${crewMax()}</b>, sans compter les gérants.</p>` +
    n.cand.l.map((p, i) => { const dis = p.role !== 'ger' && full ? 'Équipe au complet pour ton grade' : false; return `<button class="cv" data-a="hire" data-i="${i}" ${dis ? 'disabled' : ''}>${face(p, 58)}<span><b>${esc(p.n)}</b><small>${ROLES[p.role].e} ${esc(roleN(p))} · ${'★'.repeat(p.sk)} · ${paySt(p)}</small><small>${esc(traitN(p))} · ${esc(loyG(p))}</small><small>${esc(ROLES[p.role].d)}</small>${dis ? `<small class="bad">${dis}</small>` : ''}</span></button>`; }).join('') + (n.cand.l.length ? '' : '<p>Plus personne ce mois-ci. Reviens le mois prochain.</p>'),
    choices: [{l: 'Fermer'}], re: () => recruitModal()};
}
function hire(i) {
  const n = S.net, c = n.cand && n.cand.l[i]; if (!c) return null; if (c.role !== 'ger' && crewN() >= crewMax()) return 'Équipe au complet.';
  n.cand.l.splice(i, 1); const p = mkCrew(c.role, c.sk, {id: c.id, g: c.g, n: c.n, e: c.e, age: c.age, trait: c.trait, loy: c.loy, mood: c.mood});
  if (p.role === 'ger') { const f = S.net.fours.find(x => !gerOf(x)); if (f) f.ger = p.id; }
  stat('hire'); logm('🤝 ' + p.n + ' rejoint l’équipe (' + roleN(p).toLowerCase() + ').'); return G(p, pick(['{p} te serre la main. Fort.', '« On commence quand ? » Maintenant.', '{p} est [arrivé/arrivée] avec sa propre chaise.', '« Une dernière question : y’a une mutuelle ? »']));
}

// ---------- Histoires perso de l'équipe ----------
const storyLeft = p => (p.story.k && STORIES[p.story.k]) || Object.keys(STORIES).some(k => !p.done.includes(k) && STORIES[k].c(p));
const storyDue = p => !!(p.story && p.story.at <= S.t && !(p.off > 0) && S.law.prison <= 0 && storyLeft(p));
const mate2 = p => { const a = S.net.crew.filter(x => x !== p && !(x.off > 0)); return a.length ? pick(a) : null; };
const loyF = (p, v, m) => { p.loy = clamp(p.loy + v); if (m) remember(p, m); };
const STORIES = {
  mere: {c: () => true, s: [
    p => ({t: 'Sa mère est à l’hôpital', x: '« C’est ma mère. Ils l’opèrent jeudi. J’ai pas dormi depuis lundi, et j’ai pas de quoi payer la chambre. »', ch: [
      ['Payer la chambre et lui donner deux mois', fmt(inf(3500)), () => { pay(inf(3500)); p.off = 2; loyF(p, 24, 'Tu as payé la chambre de sa mère'); return '{p} te serre dans ses bras. Personne n’a rien vu. Tout le monde a vu.'; }, 3500],
      ['Lui donner deux semaines', '', () => { loyF(p, 8, 'Tu lui as laissé du temps pour sa mère'); return '« Merci. Je reviens vite. »'; }],
      ['« Le boulot d’abord »', '', () => { loyF(p, -22, 'Tu l’as fait bosser pendant que sa mère était opérée'); return '{p} te regarde longtemps. Tu viens de perdre quelque chose.'; }]]}),
    p => ({t: 'Des nouvelles de sa mère', x: p.loy > 55 ? '« Elle est rentrée. Elle veut te rencontrer. Elle a fait un gâteau. Tu peux pas dire non, elle a fait un GÂTEAU. »' : '« Elle est rentrée. Voilà. C’est tout. »', ch: [
      ['Aller manger le gâteau', '', () => { loyF(p, 8, 'Tu as mangé le gâteau de sa mère. Deux parts'); fx({happy: 6, stress: -4}); return 'Deux parts, une photo d’enfance, et l’interdiction formelle de repartir sans un Tupperware.'; }],
      ['Envoyer des fleurs', fmt(inf(80)), () => { pay(inf(80)); loyF(p, 4); return 'Des pivoines. Elle a gardé la carte.'; }, 80]]})]},
  dette: {c: () => liveGangs().length > 0, s: [
    p => { const g = pick(liveGangs()), a = inf(5000 + 4000 * p.sk); p.fl.dg = g; p.fl.da = a; return {t: 'Une dette qui traîne', x: `« J’ai fait une connerie. Avant de bosser pour toi. Je dois <b>${fmt(a)}</b> ${aG(g)}. Ils savent où j’habite. »`, ch: [
      ['Payer pour [lui/elle]', fmt(a), () => { pay(a); S.gangs[g].rel = clamp(S.gangs[g].rel + 8); loyF(p, 26, 'Tu as effacé sa dette'); p.fl.dp = 1; return '{p} ne trouve pas les mots. C’est rare.'; }, a, 1],
      ['Aller négocier toi-même', 'Selon ta tchatche', () => { if (chance(0.35 + S.malin / 180 + pow('nego') * 0.06)) { loyF(p, 18, 'Tu es allé[/e] négocier sa dette toi-même'.replace('[/e]', S.g === 'f' ? 'e' : '')); p.fl.dp = 1; return 'Trois cafés, deux silences, et la dette devient un « service à rendre ».'; } S.gangs[g].rel = clamp(S.gangs[g].rel - 14); loyF(p, 6); return 'Ils ont ri. Pas toi. La dette a pris 20 %.'; }],
      ['« C’est ton problème »', '', () => { loyF(p, -16, 'Tu l’as laissé[/e] seul[/e] avec sa dette'); return '{p} hoche la tête et remonte sa capuche.'; }]]}; },
    p => p.fl.dp ? {t: 'Le service', x: '« Tu te souviens de ma dette ? J’ai appris un truc chez eux, en allant payer. Ils préparent quelque chose contre toi. »', ch: [
      ['Se préparer', '', () => { const g = p.fl.dg; if (S.gangs[g] && !S.gangs[g].dead) S.gangs[g].pow = clamp(S.gangs[g].pow - 9); fx({resp: 12}); return 'Ils sont tombés sur un quartier vide et trois camions de pompiers. Quelqu’un les avait appelés.'; }]]}
      : {t: 'Ils sont venus', x: '{p} arrive avec un œil fermé et un bras en écharpe. « Ils ont pris ma console. Et ma dent. »', ch: [
      ['Payer enfin, et s’excuser', fmt(p.fl.da || 9000), () => { pay(p.fl.da || 9000); loyF(p, 9); return '« Mieux vaut tard », dit {p}. Sans sourire. Sans dent.'; }, p.fl.da || 9000, 1],
      ['Répliquer', 'La tension monte', () => { const g = p.fl.dg; if (S.gangs[g] && !S.gangs[g].dead) { S.gangs[g].rel = clamp(S.gangs[g].rel - 25); } loyF(p, 15, 'Tu as répondu quand on [l’a touché/l’a touchée]'); return okp(p, 'Message envoyé. Avec accusé de réception.', {heat: 6, resp: 8}); }],
      ['Ne rien faire', '', () => { loyF(p, -20); return 'Le reste de l’équipe a tout vu.'; }]]}]},
  coeur: {c: () => true, s: [
    p => ({t: 'Une histoire d’amour compliquée', x: `« Je vois quelqu’un. C’est sérieux. Y’a juste un détail… [Elle/Il] est en école de police. »`, ch: [
      ['« Quitte-[la/le]. Maintenant. »', '', () => { loyF(p, -14, 'Tu lui as fait quitter quelqu’un'); p.mood = clamp(p.mood - 25); p.fl.q = 0; return '{p} obéit. Et n’écoute plus que des chansons tristes.'; }],
      ['« L’amour, c’est sacré. Mais fais gaffe. »', 'Risqué', () => { loyF(p, 16, 'Tu l’as laissé[/e] aimer quelqu’un'); p.fl.q = 1; return '{p} rougit. Vraiment.'; }],
      ['« Parfait. Demande-lui les horaires des patrouilles. »', '', () => { p.fl.q = 2; loyF(p, -4); fx({heat: -8}); return '{p} n’est pas à l’aise. Mais vous savez maintenant à quelle heure ils mangent.'; }]]}),
    p => p.fl.q === 0 ? {t: 'Un message non lu', x: '« Tu te souviens de… laisse tomber. [Elle/Il] se marie. »', ch: [['Offrir une tournée', fmt(inf(150)), () => { pay(inf(150)); loyF(p, 6); return 'Vous finissez à parler de foot. C’était l’idée.'; }, 150], ['« Je suis désolé »'.replace('désolé', S.g === 'f' ? 'désolée' : 'désolé'), '', () => { loyF(p, 8, 'Tu t’es excusé' + (S.g === 'f' ? 'e' : '')); return 'Trois mots. Il fallait les dire.'; }]]}
      : {t: 'Le dîner', x: '« [Elle/Il] veut rencontrer “mon patron”. J’ai dit que tu étais dans l’événementiel. »', ch: [
      ['Y aller, en costume', '', () => chance(0.62 + S.malin / 300) ? (loyF(p, 10), okp(p, 'Tu parles de chapiteaux pendant deux heures. Tout le monde t’adore.', {happy: 5, stress: 4})) : okp(p, '« Événementiel… et vous louez quoi, exactement ? » Le dessert a duré une éternité.', {dos: 9, stress: 8}), 0],
      ['Décliner', '', () => { loyF(p, -3); return '« C’est mieux, ouais. » {p} a l’air soulagé[/e].'; }]]}]},
  reve: {c: p => p.loy > 40, s: [
    p => { p.know.dream = 1; return {t: 'L’envie d’autre chose', x: `« J’ai réfléchi. Je veux ${DREAMS[p.dream][0]}. Pour de vrai. Et je peux pas le faire en restant ici. »`, ch: [
      ['Lui donner sa bénédiction, et de quoi démarrer', fmt(inf(6000 * p.sk)), () => { pay(inf(6000 * p.sk)); const n = first(p); dropCrew(p); S.arc.cartes = (S.arc.cartes || []).concat([{n, d: p.dream, t: S.t + ri(8, 16)}]); return okp(p, n + ' pleure un peu. Toi aussi, mais à l’intérieur.', {happy: 8, resp: 4, stress: -4}); }, 6000 * p.sk],
      ['Lui demander un an de plus', '', () => { p.story.at = S.t + 12; loyF(p, -4); p.fl.an = 1; return '« Un an. Pas un jour de plus. »'; }],
      ['« On ne part pas d’ici »', '', () => { loyF(p, -30, 'Tu lui as interdit de partir'); return '{p} ne répond rien. Il aurait mieux valu qu’[il/elle] réponde.'; }]]}; },
    p => p.loy < 35 ? {t: 'Un casier vide', x: 'Le casier de {p} est vide. Le tien aussi : il manque une enveloppe.', ch: [['Tourner la page', '', () => { const a = Math.min(S.sale, inf(4000 * p.sk)); dropCrew(p); return okp(p, '{p} est [parti/partie]. Avec un souvenir.', {sale: -a}); }], ['[Le/La] faire chercher', '', () => { dropCrew(p); return chance(0.5) ? okp(p, 'Retrouvé[/e] sur un quai de gare. Tu récupères l’argent. Pas l’ambiance.', {resp: 6, heat: 5, loy: -5}) : okp(p, 'Introuvable. Bien joué, honnêtement.', {resp: -5}); }]]}
      : {t: 'Un an, pile', x: '« C’est l’heure. J’ai tenu parole. »', ch: [['Tenir la tienne', fmt(inf(6000 * p.sk)), () => { pay(inf(6000 * p.sk)); const n = first(p); dropCrew(p); S.arc.cartes = (S.arc.cartes || []).concat([{n, d: p.dream, t: S.t + ri(8, 16)}]); return okp(p, n + ' part comme il faut : par la grande porte.', {happy: 7, resp: 6}); }, 6000 * p.sk], ['Encore un peu…', '', () => { loyF(p, -25, 'Tu n’as pas tenu parole'); return 'Le regard de {p} dit tout.'; }]]}]},
  clash: {c: p => !!mate2(p), s: [
    p => { const q = mate2(p); if (!q) return null; return {t: first(p) + ' contre ' + first(q), x: `Ça hurle dans la cave. ${esc(first(p))} et ${esc(first(q))} ne se parlent plus depuis une histoire de ${pick(['parking', 'chargeur emprunté', 'sandwich disparu', 'classement FIFA', 'chaussettes'])}.`, ch: [
      ['Les enfermer ensemble avec deux cafés', '', () => { if (chance(0.62)) { loyF(p, 9); q.loy = clamp(q.loy + 9); return 'Une heure plus tard, ils ressortent en rigolant. Le café était dégueulasse, ça crée des liens.'; } loyF(p, -5); q.loy = clamp(q.loy - 5); return 'Une chaise y est passée. Et la machine à café.'; }],
      ['Donner raison à ' + first(p), '', () => { loyF(p, 13); q.loy = clamp(q.loy - 14); return first(q) + ' sort sans claquer la porte. C’est pire.'; }],
      ['Donner raison à ' + first(q), '', () => { loyF(p, -14); q.loy = clamp(q.loy + 13); return first(p) + ' ravale sa phrase.'; }]]}; }]},
  jeu: {c: () => true, s: [
    p => ({t: 'La main dans le sac', x: `Tu vois {p} sortir d’un bar-tabac avec onze tickets à gratter et les yeux rouges. Il manque <b>${fmt(inf(1800))}</b> dans la caisse.`, ch: [
      ['L’envoyer se faire aider', fmt(inf(2500)) + ' · absent 2 mois', () => { pay(inf(2500)); p.off = 2; p.fl.jok = 1; loyF(p, 18, 'Tu l’as aidé[/e] à arrêter de jouer'); return '{p} rend les tickets. Il y en avait un gagnant : deux euros.'; }, 2500],
      ['Retenir sur sa paye', '', () => { loyF(p, -9); p.fl.jok = 0; return okp(p, '{p} dit que c’était la dernière fois. Pour la troisième fois.', {sale: inf(1800)}); }],
      ['Fermer les yeux', '', () => { p.fl.jok = 0; loyF(p, 3); return 'Tu n’as rien vu. Le bar-tabac, si.'; }]]}),
    p => p.fl.jok ? {t: 'Six mois sans jouer', x: '« Regarde. » {p} te montre un jeton. Six mois. « C’est grâce à toi, un peu. »', ch: [['Fêter ça (sans tombola)', '', () => { loyF(p, 14); p.sk = Math.min(5, p.sk + 1); return okp(p, 'Limonade pour tout le monde. {p} n’a jamais été aussi carré[/e].', {happy: 5}); }]]}
      : {t: 'Le trou dans la caisse', x: `Cette fois, c’est <b>${fmt(inf(9000))}</b>. {p} ne nie même pas.`, ch: [['Virer sur-le-champ', '', () => { dropCrew(p); return okp(p, first(p) + ' vide son casier. Il restait trois tickets.', chance(0.4) ? {dos: 12, sale: -inf(9000)} : {sale: -inf(9000)}); }], ['Une dernière chance, et une cure', fmt(inf(4000)), () => { pay(inf(4000)); p.off = 3; loyF(p, 14, 'Tu ne l’as pas [lâché/lâchée]'); return okp(p, '« Pourquoi tu fais ça ? » Bonne question.', {sale: -inf(9000)}); }, 4000]]}]},
  peur: {c: () => S.heat > 30 || S.stat.raid, s: [
    p => ({t: 'La peur au ventre', x: '« Je dors plus. Chaque fois qu’une voiture ralentit, je me couche par terre. Hier, c’était le camion de glaces. »', ch: [
      ['Un mois loin d’ici, payé', fmt(inf(1200)), () => { pay(inf(1200)); p.off = 1; loyF(p, 15, 'Tu l’as envoyé[/e] respirer un mois'); return '{p} envoie une photo de chèvre. Sans commentaire.'; }, 1200],
      ['« On a tous peur »', '', () => { loyF(p, TR(p).like[1] > 0 ? 7 : -3); return '« Même toi ? » Même toi.'; }],
      ['« Prends sur toi »', '', () => { loyF(p, -12); p.mood = clamp(p.mood - 18); return '{p} prend sur [lui/elle]. Ça ne va pas tenir longtemps.'; }]]})]},
  bebe: {c: p => p.age >= 22 && p.loy > 45, s: [
    p => ({t: 'Une nouvelle à deux', x: '« Je vais être [papa/maman]. » {p} n’a jamais eu l’air aussi [heureux/heureuse]… ni aussi terrifié[/e].', ch: [
      ['Une poussette, la plus belle du magasin', fmt(inf(900)), () => { pay(inf(900)); loyF(p, 15, 'Tu as offert la poussette'); p.fl.par = 1; return 'Quatre roues, suspensions, porte-gobelet. Elle tient mieux la route que ton scooter.'; }, 900],
      ['« Et le boulot, tu vas gérer ? »', '', () => { loyF(p, -10); return 'Ce n’était pas la bonne phrase.'; }]]}),
    p => ({t: 'Le baptême', x: p.fl.par ? '« On a réfléchi. On voudrait que ce soit toi, <le parrain/la marraine>. »' : '« C’est samedi. Tu viens si tu veux. »', ch: [
      ['Accepter, la gorge serrée', '', () => { loyF(p, 14); return okp(p, 'Tu tiens un truc de quatre kilos qui te bave dessus. Tu ne bougerais pour rien au monde.', {happy: 12, stress: -8}); }],
      ['Refuser : « T’as pas envie de ça pour ton gosse »', 'Honnête', () => { loyF(p, 6); return okp(p, '{p} comprend. C’est peut-être ça le plus triste.', {happy: -4, malin: 2}); }]]})]},
  indic: {c: p => S.dos > 22 && p.loy > 38, s: [
    p => ({t: 'Vasseur l’a approché[/e]', x: '« La commandante Vasseur m’a payé un café. Elle veut que je parle. Elle connaît le prénom de ma sœur. »', ch: [
      ['[Le/La] mettre à l’abri', fmt(inf(3000)) + ' · absent 2 mois', () => { pay(inf(3000)); p.off = 2; loyF(p, 20, 'Tu l’as [protégé/protégée] de Vasseur'); return okp(p, 'Une chambre d’hôtes, des poules, aucun réseau.', {dos: -6}); }, 3000],
      ['Lui faire raconter n’importe quoi', 'Quitte ou double', () => chance(0.5 + S.malin / 300) ? okp(p, 'Vasseur surveille maintenant un club de bridge. Depuis trois semaines.', {dos: -16, resp: 8}) : okp(p, 'Vasseur n’a pas mordu. Elle a même souri. C’est mauvais signe.', {dos: 13}), 0],
      ['Te méfier [de lui/d’elle]', '', () => { loyF(p, -24, 'Tu as douté de sa parole'); return '« Je suis venu[/e] te le DIRE. » Oui. Justement.'; }]]})]},
  talent: {c: () => true, s: [
    p => { p.know.hob = 1; const H = {foot: 'un club amateur veut l’engager', manga: 'son dessin circule partout', rap: 'son texte a fait pleurer un videur', muscu: 'il y a un concours régional', cuisine: 'son couscous a arrêté une bagarre', jeux: 'une équipe e-sport l’a repéré[/e]', moto: 'un garage lui propose un vrai poste', peche: 'le record départemental est à portée', tricot: 'ses bonnets se vendent mieux que ta came', echecs: 'un tournoi l’attend à la capitale', chiens: 'le chien des stups lui obéit', plantes: 'la nourrice n’a jamais eu un aussi beau balcon'}; return {t: 'Un talent caché', x: `{p} et ${HOBS[p.hob][0]}, c’est du sérieux : ${H[p.hob]}.`, ch: [
      ['L’encourager, matériel compris', fmt(inf(1500)), () => { pay(inf(1500)); loyF(p, 14, 'Tu as cru en son talent'); p.mood = clamp(p.mood + 20); return okp(p, '{p} rayonne. Le quartier entier est derrière.', {N: 1.5, happy: 4}); }, 1500],
      ['« Garde ça pour le dimanche »', '', () => { loyF(p, -5); return '{p} range ça avec le reste.'; }]]}; }]}
};
function storyModal(p) {
  const st = p.story; if (!st) return null;
  if (!st.k || !STORIES[st.k]) { const c = Object.keys(STORIES).filter(k => !p.done.includes(k) && STORIES[k].c(p)); if (!c.length) { st.at = S.t + 10; return null; } st.k = pick(c); st.s = 0; }
  const X = STORIES[st.k], o = X.s[st.s](p); if (!o) { st.k = null; st.at = S.t + 6; return null; }
  return {e: '💬', p, cat: 'team', title: G(p, o.t), text: `<div class="narr">${face(p, 58)}<p>${G(p, o.x)}</p></div>`, choices: o.ch.map(([l, s, f, cost, raw]) => ({l: G(p, l), s: s || '', dis: cost ? poor(raw ? cost : inf(cost)) : false, f: () => {
    st.s++; st.at = S.t + ri(4, 8); const last = st.s >= X.s.length; if (last) { p.done.push(st.k); st.k = null; st.s = 0; st.at = S.t + ri(9, 18); }
    const r = f(); stat('story'); return typeof r === 'string' ? G(p, r) : r; }}))};
}

// ---------- Le mois de l'équipe ----------
function crewMonth(paid) {
  const n = S.net; if (!n) return; const jail = S.law.prison > 0; let left = 0;
  for (const p of n.crew.slice()) {
    if (p.spy) { p.loy = clamp(p.loy - 0.4); continue; }
    if (p.off > 0) { p.off -= n.upg.clini && !p.jail ? 2 : 1; if (p.off <= 0) { p.off = 0; note('👋 ' + first(p) + ' est de retour.' + (p.jail ? ' Avec des muscles et des histoires.' : '')); if (p.jail) { p.jail = 0; p.loy = clamp(p.loy + 4); } } continue; }
    const T = TR(p); p.xp = (p.xp || 0) + 1;
    p.mood = clamp(p.mood + (60 - p.mood) * 0.12 + rnd(-5, 5) - (S.heat > 65 ? 2 : 0) - (paid ? 0 : 18));
    p.loy = clamp(p.loy + (56 - p.loy) * 0.025 + (T.loy || 0) + rnd(-1.6, 1.6) + (p.mood > 70 ? 0.6 : p.mood < 35 ? -1.4 : 0) + (S.resp > RG[S.grade].r * 1.2 ? 0.2 : 0) - (jail ? 1.1 : 0) - (paid ? 0 : 13));
    if (T.dos) S.dos = clamp(S.dos + T.dos); if (T.heat) S.heat = clamp(S.heat + T.heat);
    if (p.sk < 4 && p.xp >= 16 && chance(0.05)) { p.sk++; p.xp = 0; p.sal = crewSal(p.role, p.sk); if (p.role !== 'ger' || n.crew.length < 8) note('📈 ' + first(p) + ' progresse : ' + '★'.repeat(p.sk)); }
    if (S.m === 0) p.age++;
    if (!paid && n.unpaid >= 2 && !left && chance(0.4)) { left = 1; dropCrew(p); note('👋 ' + first(p) + ' en a marre d’attendre sa paye, et s’en va.'); logm('👋 ' + p.n + ' s’en va, faute de paye.'); continue; }
    if (p.loy < 13 && !jail && chance(0.16)) { dropCrew(p); S.dos = clamp(S.dos + 9); pushModal({e: '🐀', cat: 'team', title: first(p) + ' est parti' + (p.g === 'f' ? 'e' : ''), text: `<div class="narr">${face(p, 60)}<p>Casier vide, téléphone coupé. Le soir même, quelqu’un ${p.g === 'f' ? 'l’a vue' : 'l’a vu'} sortir du commissariat.</p></div>`, choices: [{l: 'Tu l’avais senti venir'}]}); logm('🐀 ' + p.n + ' est parti' + (p.g === 'f' ? 'e' : '') + ' parler à Vasseur.'); continue; }
    // un gérant négligé peut passer à l'ennemi avec les clés ; jamais quelqu'un de bien payé et de bien traité
    if (p.role === 'ger' && p.loy < 24 && !jail && S.grade >= 1 && liveGangs().length && !Q.some(m => m.big) && crewWhy(p).length && chance(0.1)) { const f = n.fours.find(x => x.ger === p.id); if (f && n.fours.length > 1) { pushModal(turnModal(p, f, pick(liveGangs().filter(k => !S.gangs[k].ally).concat(liveGangs())))); continue; } }
    if (storyDue(p) && !isBras(p) && S.t - p.story.at >= 5) { p.loy = clamp(p.loy - 5); remember(p, 'Tu n’as jamais pris le temps de l’écouter'); p.story.at = S.t + ri(4, 9); p.story.k = null; }
  }
  // une seule personne à la fois : les autres attendent leur tour
  const du = n.crew.filter(p => storyDue(p) && !isBras(p)).sort((a, b) => (b.story.k ? 1 : 0) - (a.story.k ? 1 : 0) || a.story.at - b.story.at); for (const p of du.slice(1)) p.story.at = S.t + ri(2, 6);
}

// ---------- Le téléphone : des petits messages, des petites réponses ----------
const cr = () => { const a = S.net ? S.net.crew.filter(p => !(p.off > 0)) : []; return a.length ? pick(a) : null; };
const mt = () => S.job ? PP(pick(S.job.mates)) : null;
const isB = () => !!(S.net && S.net.fours.length), isJ = () => !!S.job;
const SMSP = [
  {id: 's1', c: () => S.mum.alive, f: () => ({w: 'mum', x: 'Tu as mangé ? Réponds pas “oui” si c’est un grec.', r: [['Oui maman, des légumes', 'Elle n’y croit pas. Elle arrive avec un plat.', {mum: 3, health: 1}], ['C’était un grec', 'Elle apprécie l’honnêteté. Pas le grec.', {mum: 2}]]})},
  {id: 's2', c: () => S.mum.alive && S.mum.know < 60, f: () => ({w: 'mum', x: 'La voisine dit qu’elle t’a vu traîner en bas à 2 h du matin. Elle se trompe, hein ?', r: [['Elle a besoin de lunettes', 'Un silence. Puis : “Oui, sûrement.”', {know: 6, mum: -2}], ['Je prenais l’air', 'Pendant neuf heures ?', {know: 9}], ['On en parle dimanche', 'Elle met une assiette de plus.', {mum: 4, know: 4}]]})},
  {id: 's3', c: () => S.mum.alive, f: () => ({w: 'mum', x: 'Comment on met le wifi ? L’écran est tout bleu. J’ai rien touché.', r: [['J’arrive', 'Elle avait tout touché.', {mum: 6, stress: 1}], ['Éteins et rallume', 'Elle a éteint le frigo.', {mum: 1}]]})},
  {id: 's4', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'Chef, le voisin du 4ᵉ demande si on peut parler moins fort. Et s’il reste du shit.', r: [['Un prix d’ami, et silence après 22 h', 'Le 4ᵉ étage est officiellement neutre.', {heat: -2}], ['Il a qu’à mettre des boules Quies', 'Il a appelé la mairie.', {heat: 3}]]}; }},
  {id: 's5', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'Un gars demande si on prend les tickets resto.', r: [['Non', 'Il est reparti déçu. Il est revenu avec un billet.', {sale: inf(30)}], ['Pourquoi pas ?', 'Tu as maintenant 214 € de tickets resto. Et un comptable en larmes.', {happy: 3}]]}; }},
  {id: 's6', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'Y’a un pigeon qui fait le guet mieux que Dylan.', r: [['Embauche le pigeon', 'Le pigeon s’appelle maintenant Commandant.', {happy: 4}], ['Réveille Dylan', 'Dylan accuse le pigeon.', {}]]}; }},
  {id: 's7', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'On fait quoi pour la fête des voisins ? Ils nous ont invités. VRAIMENT.', r: [['On amène les merguez', 'La présidente du syndic a dansé. Il y a des photos.', {heat: -5, sale: -inf(200), happy: 4}], ['On reste discrets', 'Vous avez regardé par la fenêtre. Ça sentait bon.', {happy: -1}]]}; }},
  {id: 's8', c: () => isB() && S.heat > 35, f: () => { const p = cr(); return p && {w: p.id, x: 'La camionnette « Fleuriste Martin » est là depuis mardi. Personne a jamais vu une fleur.', r: [['On ferme deux jours', 'La camionnette s’ennuie, puis s’en va.', {heat: -6, sale: -Math.round(S.sale * 0.02)}], ['Va leur commander un bouquet', 'Ils ont rougi. Ils n’avaient que des talkies.', {heat: -2, happy: 4, dos: 1}]]}; }},
  {id: 's9', c: isJ, f: () => { const p = mt(); return p && {w: p.id, x: 'Tu peux me remplacer demain ? J’ai… un truc. Un truc de famille.', r: [['Ok, tu m’en dois une', 'Son truc de famille était une finale de FIFA.', {perf: 3, stress: 3}], ['Impossible', '“T’inquiète.” Il s’inquiète.', {}]]}; }},
  {id: 's10', c: isJ, f: () => { const b = PP(S.job.boss); return b && {w: b.id, x: 'Demain. 6 h. En bas. Dis rien à personne.', r: [['J’y serai', 'C’était pour porter un canapé. Septième étage. Sans ascenseur.', {rel: 6, health: -2, stress: 2}], ['J’ai un rendez-vous', '“Moi aussi. Avec toi.” Tu as porté le canapé quand même.', {rel: 1, health: -2}]]}; }},
  {id: 's11', c: isJ, f: () => { const p = mt(); return p && {w: p.id, x: 'T’as entendu ? Le boss a souri hier. SOURI.', r: [['À qui ?', 'À un chien.', {happy: 2}], ['Ça sent les emmerdes', 'Tu n’as pas tort.', {malin: 1}]]}; }},
  {id: 's12', c: () => !!S.partner, f: () => ({w: S.partner, x: 'Tu rentres quand ? J’ai fait des lasagnes. Enfin, une lasagne. Enfin, viens.', r: [['J’arrive tout de suite', 'La lasagne était carrée d’un seul côté. C’était parfait.', {couple: 8, happy: 4}], ['Pas ce soir', 'Le message a deux coches bleues et aucune réponse.', {couple: -7}]]})},
  {id: 's13', c: () => !!S.partner, f: () => ({w: S.partner, x: 'Pourquoi t’as trois téléphones ?', r: [['Un pour toi, deux pour le boulot', '“Je suis le lequel ?” Bonne question.', {couple: -2}], ['Je les collectionne', 'Tu en offres un quatrième pour prouver.', {couple: 3, sale: -inf(120)}]]})},
  {id: 's14', c: () => S.arc.pote && S.arc.pote.s < 9, f: () => ({w: S.arc.pote.id, x: 'Foot dimanche ? Y’aura que des vieux et ton cousin.', r: [['J’amène les chasubles', 'Tu as marqué contre ton camp. Meilleur dimanche du mois.', {happy: 7, stress: -6}], ['Trop de boulot', '“T’as toujours trop de boulot. C’est quoi déjà, ton boulot ?”', {happy: -2}]]})},
  {id: 's15', c: () => S.grade >= 2, f: () => ({n: 'Numéro masqué', x: 'On sait qui tu es.', r: [['Moi aussi, je sais qui je suis', 'Plus de réponse. C’était peut-être de la philo.', {stress: 3}], ['Qui est-ce ?', 'C’était ton opérateur. Une offre fibre.', {stress: -1}]]})},
  {id: 's16', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'Petit souci : j’ai confondu la planque et le local poubelles. C’est réglé. Presque.', r: [['Combien ?', 'Vous avez perdu un sac. Le camion-benne est très détendu depuis.', {sale: -inf(400 * (1 + S.grade)), happy: 2}], ['Je veux même pas savoir', 'Sagesse.', {stress: 2}]]}; }},
  {id: 's17', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'Un client a laissé un pourboire de 100 €. On fait comment ?', r: [['Pour l’équipe', 'Pizza géante. Moral au plafond.', {loy: 3}], ['Dans la caisse', 'Dans la caisse, donc.', {sale: 100}]]}; }},
  {id: 's18', c: () => S.law.rip, f: () => ({n: 'Le cousin du commissariat', x: 'Mardi ils “visitent”. Je t’ai rien dit. Bisous à ta mère.', r: [['Merci', 'Mardi, ils ont trouvé des chaises vides et un mot : “Revenez jeudi.”', {heat: -7}], ['C’est qui ?', 'Il est vexé.', {}]]})},
  {id: 's19', c: () => S.addict > 25, f: () => ({n: 'Toi, à 4 h du matin', x: 'Note à moi-même : on arrête demain.', r: [['On arrête maintenant', 'Tu jettes tout. Tu tiens trois jours. C’est trois de plus.', {addict: -9, stress: 6}], ['Demain', 'Demain, donc.', {addict: 4}]]})},
  {id: 's20', c: isB, f: () => { const p = cr(); return p && {w: p.id, x: 'Les petits du quartier veulent un ballon. Ils ont fait une pétition. Il y a 43 signatures dont la mienne.', r: [['Achète-leur trois ballons et un filet', 'Le parking est devenu un stade. La file s’est déplacée sans râler.', {sale: -inf(150), heat: -3, happy: 5}], ['C’est pas la mairie ici', 'Ils jouent avec une bouteille. Tu te sens un peu nul.', {happy: -3}]]}; }},
  {id: 's21', c: () => S.net && Object.keys(S.net.fronts).length, f: () => { const k = pick(Object.keys(S.net.fronts)); return {n: FRONTS[k].n, x: 'Patron, un vrai client est entré. On fait quoi ??', r: [['Servez-le !', 'Il a mis cinq étoiles. Il va revenir. Panique à bord.', {cash: inf(40), happy: 3}], ['Dites que c’est fermé', 'Il a pris une photo de la vitrine.', {heat: 1}]]}; }},
  {id: 's22', c: () => S.grade >= 3, f: () => ({n: 'Banque en ligne', x: 'Vos revenus déclarés : 0 €. Vos achats du mois : une statue. Tout va bien ?', r: [['C’était un cadeau', 'Ils ont coché une case. Tu ne sais pas laquelle.', {dos: 2}], ['Je suis artiste', 'Ils demandent à voir une œuvre. Tu leur envoies la statue.', {happy: 3, dos: 1}]]})},
  {id: 's23', c: isJ, f: () => { const p = mt(); return p && {w: p.id, x: 'J’ai crié “ARAH” pour rien. C’était le facteur. Il s’est mis à courir AUSSI.', r: [['Légende', 'Le facteur est maintenant officiellement le plus rapide du secteur.', {happy: 4}], ['Concentre-toi', 'Il a crié sur un camion de pompiers le lendemain.', {perf: 1}]]}; }},
  {id: 's24', c: () => !!S.legit, f: () => ({n: 'Ton collègue', x: 'On fait un pot vendredi. Y’aura du jus d’orange et Michel.', r: [['Je viens', 'Michel a parlé de sa tondeuse. Tu as adoré.', {happy: 5, stress: -4}], ['Une autre fois', 'Michel est déçu.', {}]]})},
  {id: 's25', c: () => S.kids.length > 0, f: () => ({n: S.kids[0].n.split(' ')[0], x: 'papa tu ve une foto du chat'.replace('papa', S.g === 'f' ? 'maman' : 'papa'), r: [['Oui !', 'Tu as reçu 41 photos du chat. Et une du plafond.', {happy: 7, stress: -4}], ['Plus tard', 'Tu les as regardées à minuit. Tu as souri tout seul.', {happy: 3}]]})}
];
const smsWho = m => m.w ? PP(m.w) : null;
function smsMonth() {
  S.sms = S.sms.filter(m => S.t - m.t < 3 && (!m.w || PP(m.w)));
  if (S.law.prison > 0) return;
  const pool = shuf(SMSP.filter(x => { try { return x.c() && !(S.seen[x.id] != null && S.t - S.seen[x.id] < 14); } catch (e) { return false; } }));
  let n = chance(0.65) ? 1 : 0; if (chance(0.25)) n++;
  for (const x of pool) { if (n <= 0) break; let m = null; try { m = x.f(); } catch (e) {} if (!m || (m.w && brasOn('dem') && S.net.crew.some(p => p.id === m.w))) continue;   // les messages de l'équipe passent par le bras droit
    S.seen[x.id] = S.t; S.sms.unshift({id: x.id + S.t, w: m.w || null, n: m.n || '', x: m.x, r: m.r, t: S.t, a: null}); n--; }
}
function firstSms() {
  const b = S.job && PP(S.job.boss);
  if (S.start === 'guetteur') S.sms.unshift({id: 'f0', w: b.id, x: 'Règle 1 : tu regardes. Règle 2 : tu cries. Règle 3 : tu poses pas de question.', r: [['Compris', 'Il a mis un pouce. C’est rare, un pouce.', {rel: 3}], ['Et la règle 4 ?', '“Voilà. Justement.”', {rel: -1, happy: 2}]], t: 0, a: null});
  else if (S.start === 'solo') S.sms.unshift({id: 'f0', n: 'Loulou la Valise', x: 'La came est chez toi. Si tu payes en retard, je pleure. Et après, c’est toi qui pleures.', r: [['Tu seras payé', '“C’est tout ce que je demande. Ça, et un café.”', {}], ['Détends-toi, Loulou', 'Il ne sait pas faire.', {happy: 2}]], t: 0, a: null});
  else if (S.start === 'heritier') S.sms.unshift({id: 'f0', n: 'Le paternel (parloir)', x: 'Fais confiance à personne. Surtout pas à ton oncle. Et arrose le ficus.', r: [['Je gère', '“C’est ce que je disais aussi.”', {stress: 2}], ['Quel ficus ?', 'Long silence. Très long silence.', {happy: 2}]], t: 0, a: null});
  else S.sms.unshift({id: 'f0', w: 'mum', x: 'Ta chambre est prête. J’ai rien touché. J’ai juste tout nettoyé.', r: [['Merci maman', 'Il y a encore ton poster de 2011.', {mum: 6, happy: 4}], ['J’arrive', 'Elle attend déjà à l’arrêt de bus.', {mum: 5, happy: 3}]], t: 0, a: null});
}
function smsReply(id, i) { const m = S.sms.find(x => x.id === id); if (!m || m.a != null) return; const r = m.r[i]; if (!r) return; m.a = i; m.o = r[1] + fx(r[2]); stat('sms'); }
