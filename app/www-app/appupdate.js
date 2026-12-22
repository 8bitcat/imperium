// SJÄLVUPPDATERINGEN i iPhone-appen (Carl 12-22: «se till så att alla appar också kan få självuppdatering»).
// @capgo/capacitor-updater i manuellt läge, som i Roller Coaster Builder, men fil för fil (manifest) i stället för en zip:
// appen är över 100 MB (3D-modellerna och 14 språk), och telefonen hämtar då bara filerna som har ändrats. Resten tar
// tillägget ur appen själv eller ur sitt eget förråd.
//   1. https://8bitcat.github.io/imperium/version.json säger vilken spelversion som gäller, filen med fillistan och dess sha256.
//   2. Är den nyare än den som körs (IM_APP.version = VERSION i v4/js/main.js) hämtas filerna i bakgrunden. Varje fil har sin
//      egen sha256, som tillägget kontrollerar.
//   3. Bytet sker vid nästa kallstart (delay kind «kill»), aldrig när appen bara läggs undan: då skulle ett rum tappas.
//      Partierna (IndexedDB) och köpen (localStorage) ligger kvar. Appen går aldrig bakåt.
// notifyAppReady måste komma inom 15 s (appReadyTimeout), annars går Capgo tillbaka till förra paketet. Därför läses den här
// filen före alla andra. minApp: paket som behöver nya tillägg hämtas inte av en äldre app.
// Släpp en version: node tools/slapp.mjs "Vad som är nytt". På webben finns filen inte.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;   // rummets dolda värdram
  const WEBB = 'https://8bitcat.github.io/imperium/';
  let U = null;
  try { U = (window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.CapacitorUpdater) || null; } catch { U = null; }
  const NU = window.IM_APP?.version || '';
  const st = { spel: NU, vantar: null, fel: null };
  window.__appupdate = { las: () => ({ ...st }), leta };
  if (!U || !NU) return;
  const nyare = (a, b) => {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
  };
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  let letar = false, senast = 0;
  async function leta() {
    if (!U || letar || st.vantar) return;
    letar = true; senast = Date.now();
    try {
      const r = await fetch(WEBB + 'version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const { version: v, manifest, sha256, minApp } = await r.json();
      if (!v || !/^app-paket\/[\w.-]+\.json$/.test(manifest || '') || !/^[0-9a-f]{64}$/.test(sha256 || '') || !nyare(v, NU)) return;
      if (minApp) {
        const app = (await U.current())?.native || '0';
        if (nyare(minApp, app)) return;
      }
      let paket = ((await U.list())?.bundles || []).find((b) => b.version === v && (b.status === 'success' || b.status === 'pending'));
      if (!paket) {
        const m = await fetch(WEBB + manifest, { cache: 'no-store' });
        if (!m.ok) return;
        const buf = await m.arrayBuffer();
        if (window.crypto?.subtle && hex(await window.crypto.subtle.digest('SHA-256', buf)) !== sha256) throw new Error('fillistan har fel sha256');
        const filer = JSON.parse(new TextDecoder().decode(buf)).map(([namn, hash, url]) => ({ file_name: namn, file_hash: hash, download_url: WEBB + url }));
        paket = await U.download({ url: WEBB + manifest, version: v, manifest: filer });
      }
      if (paket?.id) {
        await U.setMultiDelay({ delayConditions: [{ kind: 'kill' }] });
        await U.next({ id: paket.id });
        st.vantar = v;
      }
    } catch (e) { st.fel = String(e?.message || e); console.warn('självuppdateringen:', st.fel); } finally { letar = false; }
  }
  try { U.notifyAppReady()?.catch?.(() => {}); } catch { /* äldre */ }
  setTimeout(leta, 8000);   // efter att klotet och kartan laddats
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - senast > 30 * 60000) leta(); });
})();
