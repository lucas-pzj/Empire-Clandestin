'use strict';
// ===================== DÉMARRAGE, CLOUD, RECHARGEMENT =====================
window.addEventListener('error', e => { try { toast('⚠️ Erreur : ' + (e.message || '')); } catch (x) {} });
function boot(data) {
  try {
    if (data && data.s) { const o = ensure(data.s); if (o) { S = o; SLOT = data.slot || SLOT; } }
    if (!S) { const o = readSlot(SLOT); if (o) S = o; }
  } catch (e) { S = null; }
  VIEW = S ? 'game' : 'start';
  if (S && !S.tab) S.tab = 'home';
  if (S && !S.over && !S.flags.nv2) pushModal(newsModal());
  render();
  initCloud();
}
async function initCloud() {
  if (!window.claude || !window.claude.use) return;
  CLOUD.state = 'loading';
  const to = setTimeout(() => { if (CLOUD.state === 'loading') CLOUD.state = 'off'; }, 10000);
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = db && user ? await user.id() : null;
    if (!db || !id) { CLOUD.state = 'off'; clearTimeout(to); return; }
    CLOUD.db = db; CLOUD.id = id;
    const snaps = await Promise.all([1, 2, 3].map(n => db.doc('data/users/' + id + '/slot' + n).get().catch(() => null)));
    snaps.forEach((s, i) => { if (s && s.exists) { try { const o = ensure(JSON.parse(s.data().json)); if (o) CLOUD.saves[i + 1] = o; } catch (e) {} } });
    CLOUD.state = 'on';
    const c = CLOUD.saves[SLOT];
    if (c && (!S || (c.savedAt || 0) > (S.savedAt || 0) + 2000) && !Q.length) { S = c; VIEW = 'game'; if (!S.over && !S.flags.nv2) pushModal(newsModal()); render(); toast('☁️ Partie récupérée depuis ton compte'); }
    else { if (S && (!c || (S.savedAt || 0) > (c.savedAt || 0))) cloudWrite(SLOT, JSON.stringify(S)); render(true); }
  } catch (e) { CLOUD.state = 'off'; }
  clearTimeout(to);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && S && CLOUD.db) { clearTimeout(CLOUD.timer); cloudWrite(SLOT, JSON.stringify(S)); }
});
try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({slot: SLOT, s: S})); } catch (e) {}
{
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
}
