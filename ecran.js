// =====================================================================
//  ÉCRAN : iOS donne parfois une hauteur d'écran trop petite (au lancement, au retour dans l'appli,
//  après une rotation) : le jeu rétrécit et une bande vide apparaît en bas.
//  1) on mesure la vraie zone affichable avec un repère invisible collé aux 4 bords ;
//  2) en mode appli (écran d'accueil), on prend aussi la taille réelle de l'écran.
// =====================================================================
(function () {
  if (!TOUCH || !window.ppVP) return;
  const SA = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  let probe = null;
  const box = () => {
    if (!probe) { probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;pointer-events:none;visibility:hidden;z-index:-1'; document.body.appendChild(probe); }
    const r = probe.getBoundingClientRect(); return { w: r.width, h: r.height };
  };
  window.ppVP = (prev => function () {
    const v = prev(); if (window.PPROT || !(v.vw > v.vh)) return v;
    let vw = v.vw, vh = v.vh;
    try { const b = box(); if (b.h > vh + 6 && b.h < vh * 1.6 && b.w >= vw - 4) { vh = b.h; vw = Math.max(vw, b.w); } } catch (e) {}
    if (SA()) { const a = screen.width || 0, s = screen.height || 0, SW = Math.max(a, s), SH = Math.min(a, s);
      if (SH && SW >= vw - 4 && SH > vh + 6 && SH < vh * 1.7) { vw = Math.max(vw, SW); vh = SH; } }
    return vw === v.vw && vh === v.vh ? v : Object.assign({}, v, { vw, vh });
  })(window.ppVP);
  const again = () => { if (window.ppFit) { ppFit(); setTimeout(ppFit, 300); setTimeout(ppFit, 1000); } };
  addEventListener('focus', again); addEventListener('pageshow', again); addEventListener('orientationchange', () => setTimeout(again, 350));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
})();
// =====================================================================
//  BANDES AUTOUR DU JEU (tablettes, écrans 4:3 ou 16:10, écrans très larges) :
//  au lieu de bandes noires, on prolonge le ciel en haut et le sol en bas (et les bords sur les côtés),
//  avec un léger fondu vers les bords de l'écran.
// =====================================================================
window.ppBands = function (px, W2, H2) {
  try {
    window.PPB_N = (window.PPB_N || 0) + 1; if (window.PPROT) return; const play = G.screen === 'play';
    const pad = px.canvas, pr = pad.getBoundingClientRect(), r = cv.getBoundingClientRect(), s = W2 / pr.width;
    const x = (r.left - pr.left) * s, y = (r.top - pr.top) * s, w = r.width * s, h = r.height * s, cw = cv.width, ch = cv.height;
    const fade = (x0, y0, x1, y1, a) => { const g = px.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(11,16,32,0)'); g.addColorStop(1, `rgba(11,16,32,${a})`); px.fillStyle = g; };
    if (y > 3) { px.drawImage(cv, 0, 0, cw, 2, x, 0, w, y + 1); fade(0, y, 0, 0, .35); px.fillRect(x, 0, w, y); }
    const b = H2 - (y + h); if (b > 3) { px.drawImage(cv, 0, ch - 2, cw, 2, x, y + h - 1, w, b + 1); fade(0, y + h, 0, H2, .55); px.fillRect(x, y + h, w, b); }
    if (x > 3) { px.drawImage(cv, 0, 0, 2, ch, 0, y, x + 1, h); fade(x, 0, 0, 0, play ? .75 : .55); px.fillRect(0, y, x, h); }
    const rr = W2 - (x + w); if (rr > 3) { px.drawImage(cv, cw - 2, 0, 2, ch, x + w - 1, y, rr + 1, h); fade(x + w, 0, W2, 0, play ? .75 : .55); px.fillRect(x + w, y, rr, h); }
  } catch (e) { window.PPB_ERR = String(e && e.message || e); }
};
// =====================================================================
//  PIÈCES INSUFFISANTES → « BOUTIQUE » ouvre directement l'onglet PIÈCES (même depuis la boutique)
// =====================================================================
act = (prev => function (id) {
  if (id === 'shopCoins') { prev('shop'); if (G.screen === 'shop' && typeof G2 !== 'undefined') G2.st = 'pieces'; return; }
  return prev.apply(this, arguments);
})(act);
// La pastille « Partager ce PILE POIL » ne doit jamais rester d'un chantier à l'autre (ex. : raté juste après une pose parfaite)
startLevel = (prev => function () { G.pose = null; return prev.apply(this, arguments); })(startLevel);
// La mise à jour automatique se fait aussi depuis l'écran d'accueil des nouveaux joueurs
try { UPD_SAFE.add('ppaccueil'); } catch (e) {}
// Diagnostic d'écran, visible seulement avec ?diag dans l'adresse (pour les tests sur téléphone)
if (/[?&]diag/.test(location.search)) setInterval(() => { let d = document.getElementById('ppDiag'); if (!d) { d = document.createElement('div'); d.id = 'ppDiag'; d.style.cssText = 'position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:999999;background:#000c;color:#0f0;font:11px monospace;padding:3px 6px;border-radius:6px;pointer-events:none;white-space:nowrap'; document.body.appendChild(d); }
  const r = cv.getBoundingClientRect(), p = document.getElementById('pad'), v = window.ppVP ? ppVP() : {};
  d.textContent = `v${APP_VER} ${G.screen} vp ${v.vw}x${v.vh} in ${v.il}/${v.ir}/${v.ib} c ${r.left|0},${r.top|0} ${r.width|0}x${r.height|0} pad ${p ? p.width + 'x' + p.height : '-'} b${window.PPB_N || 0} ${window.PPB_ERR || ''}`; }, 500);
