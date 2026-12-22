// =====================================================================
//  ÉCRAN : appli installée (écran d'accueil) en paysage — iOS donne parfois une hauteur trop petite
//  à l'ouverture (bande vide en bas, jeu rétréci). En mode appli, l'écran entier est à nous :
//  on corrige la mesure avec la taille réelle de l'écran.
// =====================================================================
(function () {
  if (!TOUCH || !window.ppVP) return;
  const SA = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  window.ppVP = (prev => function () {
    const v = prev(); if (window.PPROT || !SA() || !(v.vw > v.vh)) return v;
    const a = screen.width || 0, b = screen.height || 0, SW = Math.max(a, b), SH = Math.min(a, b);
    if (!SH || SW < v.vw - 4 || SH <= v.vh + 6 || SH > v.vh * 1.7) return v;
    return Object.assign({}, v, { vw: Math.max(v.vw, SW), vh: SH });
  })(window.ppVP);
  const again = () => { if (window.ppFit) { ppFit(); setTimeout(ppFit, 300); } };
  addEventListener('focus', again); document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
})();
