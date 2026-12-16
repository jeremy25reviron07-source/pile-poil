// =====================================================================
//  RYTHME DE DIFFICULTÉ (déc. 2026) : plus de « falaise » en début de tranche
//  + coup de pouce automatique après 3 échecs sur le même chantier
// =====================================================================
function rythmeP(C) { return clamp((C.n - (10 * C.t + 1)) / 6, 0, 1); }   // 0 au 1er niveau de la tranche → 1 au 7e
function helpKey(n) { return (window.REGION || 'fr') + ':' + n; }
function helpLvl(n) { if (!isCareer()) return 0; const c = ((save.helpF || {})[helpKey(n)]) || 0; return c >= 5 ? 2 : c >= 3 ? 1 : 0; }
cfg = (prev => function (n) {
  const C = prev(n);
  try {
    const T = tuneOf(C);
    if (T && C.t >= 1 && C.t <= 4 && !isRegionMaster(C)) {
      const p = rythmeP(C), h0 = T.hole + (1 - T.hole) * .75, s0 = 1 + (T.swing - 1) * .25;
      C.holeW = Math.round(C.holeW * lerp(h0 / T.hole, 1, p)); C.swing *= lerp(s0 / T.swing, 1, p);
    }
    const h = helpLvl(n);
    if (h && C.holeW) { C.holeW = Math.round(C.holeW * (h === 2 ? 1.35 : 1.2)); C.swing *= h === 2 ? .65 : .8; }
  } catch (e) {}
  return C;
})(cfg);
buildLevel = (prev => function (n) {
  const lvl = prev(n);
  try {
    const T = tuneOf(lvl.C);
    if (T && lvl.gust && lvl.C.t >= 1 && lvl.C.t <= 4 && !isRegionMaster(lvl.C)) lvl.gust.amp *= lerp(.3, 1, rythmeP(lvl.C));
    const h = helpLvl(n);
    if (h && lvl.gust) lvl.gust.amp *= h === 2 ? .4 : .7;
    lvl.help = h;
  } catch (e) {}
  return lvl;
})(buildLevel);
startLevel = (prev => function (n) {
  const r = prev.apply(this, arguments);
  try { if (L && L.help && G.screen === 'play') { const en = save.lang === 'en';
    flash(en ? 'HELPING HAND' : 'COUP DE POUCE', en ? 'Wider pit and steadier load for this site' : 'Fouille élargie et charge plus stable sur ce chantier', '#3cf29b'); } } catch (e) {}
  return r;
})(startLevel);
finish = (prev => function (lvl, res) {
  try { if (lvl && lvl.phase !== 'done' && isCareer() && !lvl.noel) { save.helpF = save.helpF || {}; const k = helpKey(G.level);
    if (res === 'in' || res === 'perfect') delete save.helpF[k]; else save.helpF[k] = (save.helpF[k] || 0) + 1; writeSave(save); } } catch (e) {}
  return prev.apply(this, arguments);
})(finish);
