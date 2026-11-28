// Loaded first by every page (through ui.js): self-hosted fonts, tab icon, and a quiet error guard.
// Players should never see technical errors. Problems are logged to the console only, and if a scene
// fails while loading, the loading screen offers a friendly "tap to try again" instead.

// tab icon (a missing icon shows up as an error in some previews)
(() => { if (document.querySelector('link[rel="icon"]')) return; const l = document.createElement('link'); l.rel = 'icon'; l.href = 'assets/icon.png'; document.head.appendChild(l); })();

// fonts: Mali + Sarabun packed as base64 in a same-origin JSON file (no outside font server needed)
export const fontsReady = (async () => {
  try {
    const r = await fetch('assets/fonts.json'); if (!r.ok) return;
    const list = await r.json();
    await Promise.all(list.map(async f => {
      const bin = atob(f.b), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      const face = new FontFace(f.f, buf.buffer, { weight: f.w, unicodeRange: f.r, display: 'swap' });
      await face.load(); document.fonts.add(face);
    }));
  } catch (e) { console.warn('fonts', e); }
})();

// quiet error guard
let failed = false;
function friendly() {
  const ld = document.getElementById('loading');
  if (!ld || failed) return;
  failed = true;
  const t = document.getElementById('ldtxt');
  if (t) t.textContent = (localStorage.getItem('kapi_lang') === 'en') ? 'The connection hiccuped. Tap to try again' : 'เน็ตสะดุดนิดหน่อย แตะเพื่อลองใหม่';
  ld.classList.add('ready');
  ld.addEventListener('click', e => { e.stopImmediatePropagation(); location.reload(); }, { capture: true, once: true });
}
addEventListener('error', e => { if (!(e instanceof ErrorEvent)) return; console.warn('[kapi] hidden error:', e.message); e.preventDefault(); friendly(); });
addEventListener('unhandledrejection', e => { console.warn('[kapi] hidden error:', e.reason); e.preventDefault(); friendly(); });
