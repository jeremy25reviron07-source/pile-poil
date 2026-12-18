// =====================================================================
//  PILE POIL — PREMIÈRE PARTIE « DÉCOUVERTE » (18/12)
//  Constat : avec l'écran d'accueil, ~30 % des nouveaux visiteurs jouaient (contre ~85 % avant).
//  -> le nouveau visiteur est lancé directement sur son premier chantier, avec un écran épuré :
//     pas de compteurs, pas de flèches, un seul geste (toucher l'écran n'importe où),
//     un guide qui montre où la charge va tomber, et à la réussite on enchaîne sans fenêtre.
// =====================================================================
const DECOUV = { tap0: 0 };
const decouvOn = () => !!(G.tuto && G.screen === 'play' && L && typeof tutoValide === 'function' && (G.tuto.step === 'bravo' || tutoValide()));
setInterval(() => { window.PP_DECOUV = decouvOn(); if (window.PP_DECOUV && L && L.C && L.C.n === 1 && !L.decouvK) decouvPrep(L); }, 100);
// premier chantier : fouille un peu plus tolérante, et la grue part tout près de la fouille (la charge y arrive en ~3 s)
function decouvPrep(l) {
  l.decouvK = 1; l.tolK = (l.tolK || 1) * 1.8; l.th = 0; l.om = 0;
  const cr = l.cr, tc = l.target.x + l.target.w / 2; if (!cr || l.phase !== 'hang' || l.time > 1) return;
  // départ du bout le plus éloigné, en route vers la fouille : la charge y arrive après ~3 s (le temps de lire la consigne)
  const d = (tc - cr.min) >= (cr.max - tc) ? 1 : -1; cr.x = d > 0 ? cr.min : cr.max; cr.dir = d; cr.v = 0;
}
// consigne permanente en haut, tant que la charge n'est pas lâchée
function decouvConsigne() {
  const T = G.tuto; if (!T || !L || !(T.step === 'wait' || T.step === 'now') || L.time < .3) return;
  const en = save.lang === 'en', k = window.CROP || 0, a = Math.min(1, (L.time - .3) * 3), now = T.step === 'now';
  let l1 = en ? 'Drop the load into the pit' : 'Lâche la charge dans la fouille', l2 = TOUCH ? (en ? 'Tap the screen when it is right above' : 'Touche l\'écran quand elle est juste au-dessus') : (en ? 'Click or press SPACE when it is right above' : 'Clique ou appuie sur ESPACE quand elle est juste au-dessus');
  if (now) { l1 = en ? 'NOW!' : 'MAINTENANT !'; l2 = TOUCH ? (en ? 'Tap the screen, anywhere' : 'Touche l\'écran, n\'importe où') : (en ? 'Click or press SPACE' : 'Clique ou appuie sur ESPACE'); }
  const w = 760, x = 960 - w / 2, y = 158 + k, h = 104;
  c.save(); c.globalAlpha = a; withShadow('rgba(0,0,0,.45)', 22, 0, 8, () => { rr(x, y, w, h, 26); c.fillStyle = now ? lg(0, y, 0, y + h, [[0, '#3cf29b'], [1, '#17a764']]) : 'rgba(10,15,28,.86)'; c.fill(); });
  c.strokeStyle = now ? '#fff' : 'rgba(255,255,255,.25)'; c.lineWidth = 3; rr(x, y, w, h, 26); c.stroke();
  c.font = '44px sans-serif'; c.fillText('🎯', x + 30, y + 68);
  txt(l1, x + 100, y + 46, now ? '#06210f' : '#fff', 32, 900); txt(l2, x + 100, y + 84, now ? '#06210f' : '#ffc21a', 22, 800);
  c.restore();
}
// petite fête quand le premier chantier est réussi
finish = (prev => function (lvl, res) {
  const was = decouvOn(); prev.apply(this, arguments);
  if (was && (res === 'in' || res === 'perfect') && lvl && lvl.target) {
    const tc = lvl.target.x + lvl.target.w / 2, cols = ['rgba(255,194,26,', 'rgba(60,242,155,', 'rgba(255,90,72,', 'rgba(90,160,255,', 'rgba(255,255,255,'];
    cols.forEach((col, i) => burst(tc, GY - 40, 26, { a0: -Math.PI * .92, spread: Math.PI * .84, sp: 1150, life: 1.8, r: 9, col, g: 1100, drag: .6, w: 60 }));
    try { sfx.perfect ? sfx.perfect() : sfx.click(); } catch (e) {}
  }
})(finish);
(function () { const st = document.createElement('style'); st.textContent = '#ppDeja{font-size:14px!important;padding:8px 15px!important;border:2px solid #ffc21a!important;background:rgba(12,18,34,.94)!important;box-shadow:0 4px 14px rgba(0,0,0,.45)}#ppDeja:before{content:"👤 "}'; document.head.appendChild(st); })();

// ---------- HUD épuré pendant le premier chantier ----------
hud = (prev => function (lvl) {
  if (!decouvOn()) return prev(lvl);
  window.PP_DECOUV = true;
  const en = save.lang === 'en', k = window.CROP || 0;
  c.save(); c.translate(0, k);
  const lab = en ? 'PRACTICE · 1 MIN' : 'ENTRAÎNEMENT · 1 MIN';
  c.font = '900 26px Inter'; const w = c.measureText(lab).width + 120;
  rr(30, 28, w, 74, 37); c.fillStyle = 'rgba(10,15,28,.78)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke();
  c.font = '34px sans-serif'; c.fillText('🏗️', 52, 78);
  txt(lab, 104, 74, '#ffc21a', 26, 900);
  c.restore();
})(hud);

// ---------- le guide : où la charge va tomber ----------
function decouvGuide() {
  const T = G.tuto; if (!T || !L || L.phase !== 'hang' || !(T.step === 'wait' || T.step === 'now' || T.step === 'release')) return;
  const s = loadState(L), lx = tutoLand(L), t = L.target, ok = Math.abs(lx - (t.x + t.w / 2)) < Math.max(14, t.w * .26);
  const col = ok ? '#3cf29b' : 'rgba(255,255,255,.75)', y0 = s.y + L.loadH / 2 + 8;
  c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -G.t * 60; c.lineWidth = 5; c.strokeStyle = col; c.globalAlpha = ok ? .95 : .55;
  c.beginPath(); c.moveTo(s.x, y0); c.quadraticCurveTo((s.x + lx) / 2, y0 + (GY - y0) * .15, lx, GY - 6); c.stroke(); c.setLineDash([]);
  // point d'impact
  const r = ok ? 26 + 4 * Math.sin(G.t * 10) : 20; c.globalAlpha = 1;
  c.beginPath(); c.ellipse(lx, GY + 4, r, r * .38, 0, 0, 7); c.fillStyle = ok ? 'rgba(60,242,155,.35)' : 'rgba(255,255,255,.18)'; c.fill(); c.lineWidth = 4; c.strokeStyle = col; c.stroke();
  c.restore();
}

// ---------- bulles : un seul geste, « touche l'écran » ----------
drawTouch = (prev => function (lvl) {
  if (decouvOn()) { decouvGuide(); decouvConsigne(); }
  return prev(lvl);
})(drawTouch);
// sur ordinateur, drawTouch n'est pas appelé : on dessine le guide depuis le HUD (juste avant)
hud = (prev => function (lvl) { if (!TOUCH && decouvOn()) { decouvGuide(); decouvConsigne(); } return prev(lvl); })(hud);

// ---------- sur ordinateur : un clic n'importe où suffit aussi ----------
cv.addEventListener('pointerdown', e => {
  if (TOUCH || !decouvOn() || G.paused || MO) return; const [x, y] = toGame(e);
  for (const b of G.buttons) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return;
  if (L.time < 1.2) return; pressPower(); DECOUV.mouse = true;
});
addEventListener('pointerup', () => { if (DECOUV.mouse) { DECOUV.mouse = false; releasePower(); } });

// ---------- réussite : on enchaîne sur le chantier 2, sans fenêtre à choix ----------
modal = (prev => function (o) {
  if (o && /ENTRAÎNEMENT RÉUSSI|PRACTICE DONE/.test(o.title || '') && !ACC.token) {
    G.paused = false; G.accueilTuto = false; G.tip = { t: G.t + 2.4 }; if (typeof ppTrack === 'function') ppTrack('decouv_suite'); return;
  }
  return prev(o);
})(modal);
Object.assign(EN, { 'ENTRAÎNEMENT · 1 MIN': 'PRACTICE · 1 MIN' });
// pendant l'attente, la consigne du haut remplace la bulle « La grue avance toute seule » (une seule info à la fois)
drawTuto = (prev => function () {
  const T = G.tuto;
  if (decouvOn() && T && (T.step === 'wait' || T.step === 'now') && !(T.retryT && G.t - T.retryT < 2.5)) {
    const t = L.target, pulse = .5 + .5 * Math.sin(G.t * 6); c.save(); c.globalAlpha = .35 + .4 * pulse; c.strokeStyle = '#3cf29b'; c.lineWidth = 6; rr(t.x - 18, GY - 18, t.w + 36, 182, 16); c.stroke(); c.restore();
    if (T.step === 'now' && TOUCH && !window.SIDEPAD && TBTN.power) { const pw = TBTN.power; hand(pw[0] + pw[2] / 2 + 30, pw[1] + pw[3] / 2 + 70, Math.sin(G.t * 12) > 0); }
    return;
  }
  return prev();
})(drawTuto);
// premier chantier : pas de carton « NIVEAU 1 · … » (il se superposait à la consigne, et n'apprend rien au nouveau joueur)
drawIntro = (prev => function (lvl) { if (decouvOn()) return; return prev(lvl); })(drawIntro);
// « Déjà un compte ? » : bien lisible aussi sur grand écran (taille suivant celle du jeu)
setInterval(() => { const b = document.getElementById('ppDeja'); if (!b || b.hidden) return; const k = cv.getBoundingClientRect().width / W, fs = Math.round(Math.max(14, Math.min(22, 24 * k)));
  if (b.dataset.fs !== String(fs)) { b.dataset.fs = fs; b.style.setProperty('font-size', fs + 'px', 'important'); b.style.setProperty('padding', Math.round(fs * .55) + 'px ' + Math.round(fs * 1.05) + 'px', 'important'); } }, 300);
