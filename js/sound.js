'use strict';
// ===================== LES SONS : fabriqués à la volée, sans aucun fichier =====================
const SON = {c: null, g: null, nb: null, on: true};
try { SON.on = localStorage.getItem('empire-bitume-son') !== '0'; } catch (e) {}
// à appeler pendant un geste : les téléphones refusent le son avant
function sonGo() {
  if (!SON.on || typeof window === 'undefined') return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';   // se mélange à la musique, respecte le mode silencieux
    if (!SON.c) {
      const c = SON.c = new A(), k = c.createDynamicsCompressor(); SON.g = c.createGain(); SON.g.gain.value = 0.95; SON.g.connect(k); k.connect(c.destination);
      const b = SON.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (SON.c.state !== 'running') SON.c.resume();
  } catch (e) { SON.c = null; }
}
function sonNote(f, at, d, v, type, to) {
  const c = SON.c, t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(SON.g); o.start(t); o.stop(t + d + 0.03);
}
function sonHiss(at, d, v, type, f, q) {
  const c = SON.c, t = c.currentTime + (at || 0), s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = SON.nb; s.loop = true; l.type = type || 'highpass'; l.frequency.value = f || 3000; l.Q.value = q || 0.7;
  g.gain.setValueAtTime(v || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l); l.connect(g); g.connect(SON.g); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.03);
}
const SONS = {
  ok: () => { sonNote(660, 0, 0.1, 0.16, 'triangle'); sonNote(880, 0.06, 0.13, 0.15, 'triangle'); },
  top: () => { sonNote(784, 0, 0.1, 0.17, 'triangle'); sonNote(988, 0.06, 0.1, 0.17, 'triangle'); sonNote(1319, 0.12, 0.2, 0.16, 'triangle'); },
  bad: () => { sonNote(196, 0, 0.2, 0.2, 'sawtooth', 110); },
  cnt: () => sonNote(440, 0, 0.13, 0.2, 'square'),
  go: () => { sonNote(880, 0, 0.3, 0.2, 'square'); },
  cash: () => { sonHiss(0, 0.07, 0.16, 'highpass', 2500); sonNote(1568, 0.05, 0.32, 0.13, 'triangle'); sonNote(2093, 0.12, 0.4, 0.13, 'triangle'); },
  alarm: () => { for (const t of [0, 0.22]) sonNote(988, t, 0.18, 0.12, 'square', 740); },
  pas: () => { sonHiss(0, 0.05, 0.07, 'lowpass', 500); }, splash: () => { sonHiss(0, 0.35, 0.2, 'bandpass', 900, 0.8); }, horn: () => { sonNote(392, 0, 0.16, 0.14, 'square'); sonNote(311, 0, 0.16, 0.12, 'square'); },
  tap: () => { sonNote(220, 0, 0.05, 0.16, 'square'); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => sonNote(f, i * 0.1, i === 3 ? 0.5 : 0.16, 0.18, 'triangle')); },
  lose: () => { [392, 370, 349, 311].forEach((f, i) => sonNote(f, i * 0.2, i === 3 ? 0.7 : 0.2, 0.16, 'sawtooth')); }
};
function sfx(k, x) { if (!SON.on || !SON.c || SON.c.state !== 'running') return; try { SONS[k](x || 0); } catch (e) {} }
function sonSet(v) { SON.on = v; try { localStorage.setItem('empire-bitume-son', v ? '1' : '0'); } catch (e) {} if (v) { sonGo(); setTimeout(() => sfx('ok'), 120); } }
