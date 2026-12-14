// =====================================================================
//  PILE POIL — NOËL : 16 MONDES MAGIQUES (un décor, une ambiance et une mécanique par chantier)
// =====================================================================
const NM = {};   // dessins des mondes : NM[clé] = { sky, ground, draw(B), anim(t, B) }
const nmStars = (n, maxY, a = .7) => { for (let i = 0; i < n; i++) ell(rnd() * W, rnd() * maxY, rnd() * 1.7, rnd() * 1.7, `rgba(235,240,255,${.2 + rnd() * a})`); };
const nmMoon = (x, y, r, col = '#eef3ff', glow = 'rgba(220,235,255,.9)') => { withShadow(glow, r * 1.3, 0, 0, () => ell(x, y, r, r, col)); ell(x - r * .3, y - r * .2, r * .2, r * .2, 'rgba(160,175,215,.35)'); ell(x + r * .25, y + r * .3, r * .14, r * .14, 'rgba(160,175,215,.3)'); };
function nmPine(x, base, h, col = '#0f4a30', snow = true, lights = 0, t = 0) {
  const w = h * .5; for (let k = 0; k < 3; k++) { const y0 = base - h * .12 - k * h * .26, ww = w * (1 - k * .24);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - ww / 2, y0); c.lineTo(x, y0 - h * .42); c.lineTo(x + ww / 2, y0); c.fill();
    if (snow) { c.fillStyle = 'rgba(240,246,255,.92)'; c.beginPath(); c.moveTo(x - ww / 2, y0); c.quadraticCurveTo(x, y0 - 12, x + ww / 2, y0); c.lineTo(x + ww / 2 - 6, y0 + 4); c.lineTo(x - ww / 2 + 6, y0 + 4); c.fill(); c.beginPath(); c.moveTo(x - 8, y0 - h * .36); c.lineTo(x, y0 - h * .42); c.lineTo(x + 8, y0 - h * .36); c.fill(); } }
  fillR(x - h * .04, base - h * .12, h * .08, h * .12, '#3a2414');
  for (let i = 0; i < lights; i++) { const u = (i * .37) % 1, y = base - h * .15 - u * h * .7, half = (1 - u) * w * .42; noelBulb(x + Math.sin(i * 2.3) * half, y, NOEL_LC[i % 5], 3, t, i); }
}
function nmIgloo(x, base, r) {
  c.fillStyle = lg(x - r, 0, x + r, 0, [[0, '#f4f8ff'], [1, '#b9c9e6']]); c.beginPath(); c.arc(x, base, r, Math.PI, 0); c.fill();
  c.strokeStyle = 'rgba(120,145,190,.5)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.arc(x, base, r, Math.PI, 0); c.stroke(); const yy = base - r * k / 4; ln(x - Math.sqrt(r * r - (r * k / 4) ** 2), yy, x + Math.sqrt(r * r - (r * k / 4) ** 2), yy, 'rgba(120,145,190,.5)', 2); }
  c.fillStyle = '#1a2340'; c.beginPath(); c.arc(x + r * .45, base, r * .3, Math.PI, 0); c.fill(); c.save(); c.globalCompositeOperation = 'lighter'; fillR(x + r * .15, base - r * .4, r * .6, r * .4, rg(x + r * .45, base, 0, r * .4, [[0, 'rgba(255,190,90,.5)'], [1, 'rgba(255,190,90,0)']])); c.restore();
}
function nmIceCastle(x, base, s) {
  const cr = (cx, w, h) => { c.fillStyle = lg(cx - w / 2, base - h, cx + w / 2, base, [[0, 'rgba(200,240,255,.95)'], [.5, 'rgba(120,190,240,.85)'], [1, 'rgba(70,120,200,.9)']]); c.fillRect(cx - w / 2, base - h, w, h); c.beginPath(); c.moveTo(cx - w / 2 - 6, base - h); c.lineTo(cx, base - h - w * 1.2); c.lineTo(cx + w / 2 + 6, base - h); c.fill(); fillR(cx - w * .12, base - h * .7, w * .24, h * .2, 'rgba(255,255,255,.7)'); };
  withShadow('rgba(140,220,255,.9)', 40, 0, 0, () => { cr(x, 120 * s, 260 * s); cr(x - 130 * s, 80 * s, 190 * s); cr(x + 130 * s, 80 * s, 190 * s); cr(x - 230 * s, 56 * s, 130 * s); cr(x + 230 * s, 56 * s, 130 * s); });
  fillR(x - 230 * s, base - 90 * s, 460 * s, 90 * s, 'rgba(110,170,230,.85)'); c.fillStyle = '#16244a'; c.beginPath(); c.moveTo(x - 30 * s, base); c.lineTo(x - 30 * s, base - 50 * s); c.arc(x, base - 50 * s, 30 * s, Math.PI, 0); c.lineTo(x + 30 * s, base); c.fill();
}
function nmGinger(x, base, w, h, t) {
  fillR(x, base - h, w, h, '#b06a32'); c.fillStyle = '#8a4a20'; c.beginPath(); c.moveTo(x - 14, base - h); c.lineTo(x + w / 2, base - h - w * .55); c.lineTo(x + w + 14, base - h); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, xx = x - 14 + u * (w + 28), yy = base - h + 4 + Math.sin(i * 1.7) * 5; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
  c.beginPath(); c.moveTo(x - 14, base - h); c.lineTo(x + w / 2, base - h - w * .55); c.lineTo(x + w + 14, base - h); c.stroke();
  [[.22, .45], [.62, .45]].forEach(([u, v]) => { fillR(x + w * u, base - h * v - 18, w * .18, 22, '#ffd27a'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x + w * u, base - h * v - 18, w * .18, 22); });
  rr(x + w * .4, base - h * .42, w * .2, h * .42, 8); c.fillStyle = '#d8343a'; c.fill();
  for (let i = 0; i < 6; i++) ell(x + 10 + i * (w - 20) / 5, base - h + 16, 5, 5, ['#ff4d5e', '#3cf29b', '#ffd447', '#4db8ff', '#ff9ad5', '#fff'][i]);
}
function nmCane(x, base, h, t) {
  c.save(); c.lineCap = 'round'; c.lineWidth = h * .08; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - h * .75); c.arc(x + h * .14, base - h * .75, h * .14, Math.PI, 0); c.stroke();
  c.strokeStyle = '#e8283a'; c.setLineDash([h * .06, h * .06]); c.lineDashOffset = 0; c.stroke(); c.restore();
}
function nmLantern(x, y, s, col, t) { c.save(); c.globalCompositeOperation = 'lighter'; fillR(x - 50 * s, y - 50 * s, 100 * s, 100 * s, rg(x, y, 0, 50 * s, [[0, noelA(col, .55)], [1, noelA(col, 0)]])); c.restore(); rr(x - 12 * s, y - 16 * s, 24 * s, 30 * s, 8 * s); c.fillStyle = col; c.fill(); fillR(x - 9 * s, y - 20 * s, 18 * s, 4 * s, '#5a2a10'); ell(x, y, 5 * s, 7 * s, 'rgba(255,255,220,.9)'); }
function nmSkater(x, base, s, t, dir, col) {
  c.save(); c.translate(x, base); c.scale(s * dir, s); const k = Math.sin(t * 4) * .4;
  ln(0, -30, -10 + k * 12, 0, '#1a2340', 5); ln(0, -30, 12 - k * 12, -2, '#1a2340', 5); ln(-16 + k * 12, 0, -2 + k * 12, 0, '#ccd', 2); ln(4 - k * 12, -2, 18 - k * 12, -2, '#ccd', 2);
  rr(-9, -62, 18, 34, 6); c.fillStyle = col; c.fill(); ln(-4, -56, -22, -44 + k * 10, col, 5); ln(4, -56, 22, -44 - k * 10, col, 5);
  ell(0, -72, 9, 9, '#f0c8a0'); fillR(-10, -84, 20, 7, '#d8343a'); ell(10, -82, 4, 4, '#fff'); fillR(-9, -60, 18, 5, '#fff');
  c.restore();
}
function nmBear(x, base, s) { c.save(); c.translate(x, base); c.scale(s, s); ell(0, -34, 52, 30, '#f2f5fa'); ell(44, -50, 22, 18, '#f2f5fa'); ell(36, -66, 6, 6, '#f2f5fa'); ell(60, -48, 4, 3, '#222'); ell(48, -54, 2.5, 2.5, '#222'); [-34, -12, 14, 32].forEach(lx => fillR(lx - 8, -14, 16, 14, '#e6ebf3')); c.restore(); }
function nmRoofs(B, col) {   // les toits de Rouen à perte de vue, cheminées fumantes
  const ch = []; seed = 3131;
  for (let row = 0; row < 3; row++) { const y0 = B - 260 + row * 110, cc = mixc(col, '#05081a', .45 - row * .2);
    for (let x = -60; x < W + 60;) { const w = 120 + rnd() * 120, h = 50 + rnd() * 60; c.fillStyle = cc; c.beginPath(); c.moveTo(x, y0 + 120); c.lineTo(x, y0 + 40); c.lineTo(x + w / 2, y0 + 40 - h); c.lineTo(x + w, y0 + 40); c.lineTo(x + w, y0 + 120); c.fill();
      c.fillStyle = 'rgba(240,246,255,.85)'; c.beginPath(); c.moveTo(x, y0 + 40); c.lineTo(x + w / 2, y0 + 40 - h); c.lineTo(x + w, y0 + 40); c.lineTo(x + w - 6, y0 + 46); c.lineTo(x + w / 2, y0 + 50 - h); c.lineTo(x + 6, y0 + 46); c.fill();
      if (rnd() < .7) { const cx = x + w * (.25 + rnd() * .5), cy = y0 + 40 - h * .55; fillR(cx - 10, cy - 34, 20, 40, mixc('#8a3a2a', '#05081a', .4 - row * .15)); fillR(cx - 13, cy - 38, 26, 7, '#eef4ff'); if (row === 2) ch.push([cx, cy - 40]); }
      for (let q = 0; q < 2; q++) if (rnd() < .5) { fillR(x + 20 + q * w * .45, y0 + 64, 16, 20, rnd() < .6 ? 'rgba(255,205,120,.95)' : '#141a30'); }
      x += w - 10; } }
  return ch;
}
function nmFirework(x, y, t, col) { const u = t % 1; if (u > .85) return; const r = 30 + u * 120; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; ell(x + Math.cos(a) * r, y + Math.sin(a) * r + u * u * 40, 3, 3, noelA(col, 1 - u)); } }
function nmCloud(x, y, s, col = 'rgba(255,255,255,.95)', shade = 'rgba(190,210,235,.6)') { [[0, 0, 1], [60, -25, .8], [120, -5, .9], [170, 10, .6], [-50, 12, .6]].forEach(([dx, dy, k]) => ell(x + dx * s, y + dy * s + 10 * s, 60 * k * s, 30 * k * s, shade)); [[0, 0, 1], [60, -25, .8], [120, -5, .9], [170, 10, .6], [-50, 12, .6]].forEach(([dx, dy, k]) => ell(x + dx * s, y + dy * s, 60 * k * s, 34 * k * s, col)); }
function nmCloudBank(y, col, n, s) { for (let i = 0; i < n; i++) nmCloud(i * (W / (n - 1)) - 60 + (i % 2) * 40, y + (i % 3) * 18, s, col, 'rgba(160,170,230,.5)'); }
function nmSnowGround(top = '#cfd9ef', bot = '#aebbd8') { fillR(0, GY - 46, W, 46, lg(0, GY - 46, 0, GY, [[0, top], [1, bot]])); fillR(0, GY - 52, W, 6, '#e8eefc'); }
function nmSoil(top = '#4a3426', bot = '#1e140c', crust = '#eef4ff') { dirtGround(GY, top, bot, null); fillR(0, GY - 4, W, 14, crust); for (let x = 0; x < W; x += 30) ell(x + 15, GY + 8 + (x % 60 ? 2 : 6), 22, 9, crust); }

// ---------- les 16 mondes ----------
Object.assign(NM, {
  parvis: { sky: [[0, '#050b24'], [.45, '#16285a'], [.8, '#3b3f7a'], [1, '#c9785a']], draw(B) { nmStars(240, 560); fillR(0, 420, W, 380, lg(0, 420, 0, 800, [[0, 'rgba(255,150,90,0)'], [1, 'rgba(255,160,100,.28)']])); nmMoon(1640, 170, 70); hills(600, 30, '#141a3e', .004, 1.5);
    noelCathedral(1240, B - 10); seed = 4242; [[620, 150, 5, '#c9b28a'], [770, 120, 6, '#d9c6a0'], [890, 110, 4, '#b89a74'], [1440, 130, 5, '#d4bf98'], [1570, 150, 6, '#c2a782'], [1720, 120, 4, '#cdb690'], [1840, 110, 5, '#bfa27c']].forEach(([x, w, f, col]) => noelHouse(x, B, w, f, mixc(col, '#1a2048', .55)));
    noelFerris(430, B - 290, 170, 0); seed = 12; [[40, 150], [210, 140], [780, 150], [950, 140], [1560, 150], [1730, 150]].forEach(([x, w], k) => noelChalet(x, B + 6, w, 0, k)); nmSnowGround(); nmSoil(); },
    anim(t, B) { [[600, 1000], [1000, 1440], [1440, 1920]].forEach(([a, b], i) => noelGarland(a, B - 190 + i * 10, b, B - 200, 30, 16, t, i * 3)); noelFerris(430, B - 290, 170, t); if (!(L && L.noelTs)) noelTree(1120, B + 8, 300, t, true); const u = (t % 22) / 22; if (u < .45) noelSleigh(W + 200 - u / .45 * (W + 600), 150 + Math.sin(u * 14) * 26, 1.1, t); } },
  marche: { sky: [[0, '#1a0a2e'], [.5, '#4a1f5a'], [.85, '#a8486a'], [1, '#ffb27a']], draw(B) { nmStars(120, 400); hills(560, 26, '#2a1240', .005, 2);
    seed = 77; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) noelChalet(-40 + i * 230 + r * 110, B - 70 + r * 76, 170 - r * 20, 0, i + r * 3);
    for (let i = 0; i < 40; i++) { const x = rnd() * W, s = .7 + rnd() * .4; ell(x, B + 4, 10 * s, 26 * s, 'rgba(20,10,30,.85)'); ell(x, B - 26 * s, 8 * s, 8 * s, 'rgba(20,10,30,.85)'); fillR(x - 8 * s, B - 36 * s, 16 * s, 5 * s, ['#d8343a', '#1f9a56', '#ffd447'][i % 3]); }
    nmSnowGround('#e8d6e8', '#bfa6c6'); nmSoil(); },
    anim(t, B) { for (let i = 0; i < 4; i++) noelGarland(i * 520 - 60, 70 + (i % 2) * 20, i * 520 + 460, 80, 40, 18, t, i); for (let i = 0; i < 8; i++) { const x = 140 + i * 230, y = B - 150 - ((t * 30 + i * 40) % 120); c.save(); c.globalAlpha = Math.max(0, .5 - ((t * 30 + i * 40) % 120) / 240); ell(x + Math.sin(t + i) * 10, y, 16, 10, '#fff'); c.restore(); } noelTree(L && L.noelTs ? 590 : 960, B - 60, L && L.noelTs ? 300 : 360, t, true); } },
  foret: { sky: [[0, '#020a1a'], [.6, '#0b2a3a'], [1, '#1d5a5a']], draw(B) { nmStars(300, 600, .9); nmMoon(300, 160, 56, '#fffbe6', 'rgba(255,250,220,.9)');
    seed = 5; for (let row = 0; row < 4; row++) for (let i = 0; i < 18; i++) nmPine(i * 115 + rnd() * 60 - 40 + row * 30, B - 160 + row * 55, 140 + row * 60 + rnd() * 50, mixc('#0f4a30', '#02101a', .6 - row * .18), true);
    nmSnowGround('#d8f0ee', '#a6ccd0'); nmSoil('#3a3a2a', '#14140c'); },
    anim(t, B) { for (let k = 0; k < 3; k++) { c.save(); c.globalAlpha = .22 + .1 * Math.sin(t * .7 + k); c.fillStyle = ['#3cf29b', '#4db8ff', '#b06bff'][k]; c.beginPath(); c.moveTo(0, 120 + k * 40); for (let x = 0; x <= W; x += 40) c.lineTo(x, 120 + k * 40 + Math.sin(x * .004 + t * .6 + k) * 50); for (let x = W; x >= 0; x -= 40) c.lineTo(x, 220 + k * 40 + Math.sin(x * .005 + t * .5 + k) * 60); c.fill(); c.restore(); }
      for (let i = 0; i < 40; i++) { const x = (i * 211 + Math.sin(t * .8 + i) * 40) % W, y = B - 40 - (i * 37 % 300) + Math.cos(t + i) * 20; ell(x, y, 2.5, 2.5, `rgba(255,240,150,${.4 + .4 * Math.sin(t * 3 + i)})`); } } },
  toits: { sky: [[0, '#06102e'], [.7, '#24306a'], [1, '#6a6aa8']], draw(B) { nmStars(260, 500); nmMoon(1500, 220, 120, '#fff7d6', 'rgba(255,240,200,.8)');
    NM.toits.ch = nmRoofs(B, '#5a6ab8'); nmSnowGround('#c9d3ec', '#9ea9c9'); nmSoil(); },
    anim(t, B) { (NM.toits.ch || []).forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { const u = ((t * .4 + k * .25 + i * .13) % 1); c.save(); c.globalAlpha = .45 * (1 - u); ell(x + Math.sin(u * 6 + i) * 14 + u * 30, y - u * 120, 10 + u * 24, 8 + u * 18, '#dfe6f5'); c.restore(); } });
      const u = (t % 18) / 18; if (u < .5) noelSleigh(-300 + u / .5 * (W + 600), 280 + Math.sin(u * 10) * 30, 1.2, t); } },
  bonhommes: { sky: [[0, '#7aa8e6'], [.6, '#c6dcf6'], [1, '#ffe3ef']], draw(B) { for (let i = 0; i < 6; i++) nmCloud(180 + i * 330, 130 + (i % 2) * 60, 1.1, 'rgba(255,255,255,.9)'); hills(560, 40, '#e6eefc', .003, 1); hills(640, 30, '#d4e0f6', .005, 3);
    seed = 61; for (let i = 0; i < 16; i++) { const x = 40 + i * 122 + rnd() * 30, s = .55 + rnd() * .5, y = B - 30 + rnd() * 30; noelSnowman(x, y - 130 * s, 100 * s, 130 * s); fillR(x - 30 * s, y - 130 * s + 34 * s, 60 * s, 8 * s, ['#d8343a', '#1f9a56', '#2a6fd8', '#ffd447'][i % 4]); }
    nmSnowGround('#f6f9ff', '#d6e0f2'); nmSoil('#6a6a7a', '#3a3a46', '#ffffff'); },
    anim(t, B) { for (let i = 0; i < 3; i++) { const x = ((t * 60 + i * 640) % (W + 200)) - 100; c.save(); c.translate(x, B - 10); ell(0, -16, 16, 16, '#fff'); ell(0, -40, 11, 11, '#fff'); fillR(-12, -34, 24, 5, '#d8343a'); c.restore(); } } },
  atelier: { sky: [[0, '#2a1608'], [1, '#5a3418']], draw(B) {
    for (let x = 0; x < W; x += 60) { fillR(x, 0, 58, B, x % 120 ? '#6a3e1c' : '#5e3618'); ln(x, 0, x, B, '#3a200c', 2); }
    for (let k = 0; k < 3; k++) { fillR(0, 60 + k * 190, W, 26, '#3a200c'); for (let x = 30; x < W; x += 150) { noelGift(x + 40, 60 + k * 190 - 46, 46, 46, ['#d8343a', '#2a6fd8', '#1f9a56', '#ffd447'][(x / 150 + k) % 4 | 0], '#fff'); } }
    fillR(0, B - 120, W, 30, '#2a1608'); for (let x = 40; x < W; x += 80) ell(x, B - 90, 14, 14, '#555'); fillR(0, B - 128, W, 10, '#888');
    for (let i = 0; i < 6; i++) { const x = 160 + i * 320; ln(x, 0, x, 120, '#222', 3); c.fillStyle = '#c9a050'; c.beginPath(); c.moveTo(x - 40, 160); c.lineTo(x - 18, 120); c.lineTo(x + 18, 120); c.lineTo(x + 40, 160); c.fill(); }
    nmSnowGround('#8a5a30', '#6a4220'); nmSoil('#5a3a20', '#24160a', '#a87a48'); },
    anim(t, B) { for (let i = 0; i < 6; i++) { const x = 160 + i * 320; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7 + .3 * Math.sin(t * 9 + i * 3) * (i % 2); fillR(x - 200, 160, 400, 500, rg(x, 160, 0, 360, [[0, 'rgba(255,200,110,.45)'], [1, 'rgba(255,200,110,0)']])); c.restore(); }
      for (let i = 0; i < 14; i++) { const x = ((t * 80 + i * 150) % (W + 150)) - 75; noelGift(x, B - 170, 40, 40, ['#d8343a', '#2a6fd8', '#1f9a56', '#ffd447', '#b06bff'][i % 5], '#fff'); }
      for (let i = 0; i < 4; i++) { const x = 200 + i * 460 + Math.sin(t * 2 + i) * 30; c.save(); c.translate(x, B - 4); ell(0, -18, 12, 18, '#1f9a56'); ell(0, -42, 9, 9, '#f0c8a0'); c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(-9, -48); c.lineTo(12, -64 + Math.sin(t * 6 + i) * 4); c.lineTo(9, -46); c.fill(); c.restore(); } } },
  quais: { sky: [[0, '#040a26'], [.6, '#1a2c66'], [1, '#5a5aa0']], draw(B) { nmStars(220, 420); nmMoon(360, 150, 60);
    seed = 8; for (let i = 0; i < 20; i++) noelHouse(i * 100 - 20, B - 200, 90, 3 + (i % 3), mixc(['#c9b28a', '#d9c6a0', '#b89a74'][i % 3], '#1a2048', .55));
    fillR(0, B - 200, W, 160, lg(0, B - 200, 0, B - 40, [[0, '#0c1a40'], [1, '#2a4a80']])); for (let i = 0; i < 60; i++) fillR(rnd() * W, B - 190 + rnd() * 140, 30 + rnd() * 80, 3, 'rgba(200,230,255,.35)');
    c.fillStyle = '#1a2246'; c.fillRect(0, B - 250, W, 24); for (let x = 60; x < W; x += 300) { c.beginPath(); c.moveTo(x, B - 226); c.quadraticCurveTo(x + 150, B - 140, x + 300, B - 226); c.lineTo(x + 300, B - 200); c.quadraticCurveTo(x + 150, B - 120, x, B - 200); c.fill(); fillR(x - 14, B - 226, 28, 186, '#1a2246'); }
    nmSnowGround('#cad6ee', '#9fb0d0'); nmSoil(); },
    anim(t, B) { for (let x = 60; x < W; x += 75) noelBulb(x, B - 254, NOEL_LC[(x / 75 | 0) % 5], 4, t, x); for (let i = 0; i < 3; i++) { const x = ((t * 40 + i * 700) % (W + 300)) - 150, y = B - 110 + i * 20; fillR(x - 70, y, 140, 16, '#5a3a20'); fillR(x - 40, y - 24, 70, 24, '#d8e0f0'); for (let k = 0; k < 6; k++) noelBulb(x - 60 + k * 24, y - 30, NOEL_LC[k % 5], 3, t, k); } } },
  patinoire: { sky: [[0, '#1a1040'], [.55, '#5a3a8a'], [.9, '#f08aa8'], [1, '#ffd0a0']], draw(B) { nmStars(100, 300); hills(520, 30, '#3a2a6a', .004, 2);
    noelCathedral(1500, B - 140); seed = 9; for (let i = 0; i < 8; i++) noelHouse(60 + i * 150, B - 140, 130, 4, mixc('#d9c6a0', '#2a1a48', .5));
    c.fillStyle = lg(0, B - 140, 0, B, [[0, '#cfeaff'], [1, '#8ec6ee']]); c.beginPath(); c.ellipse(W / 2, B - 60, 900, 90, 0, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 30; i++) ln(rnd() * W, B - 100 + rnd() * 80, rnd() * W, B - 100 + rnd() * 80, 'rgba(255,255,255,.35)', 1.5);
    nmSnowGround('#e6f2ff', '#bcd6f0'); nmSoil(); },
    anim(t, B) { for (let i = 0; i < 7; i++) { const a = t * .5 + i * .9, x = W / 2 + Math.cos(a) * 760, y = B - 60 + Math.sin(a) * 60; nmSkater(x, y, .9, t + i, Math.sin(a) < 0 ? 1 : -1, ['#d8343a', '#2a6fd8', '#1f9a56', '#b06bff', '#ff9a3a', '#ffd447', '#3cf29b'][i]); }
      noelGarland(0, 40, 960, 80, 30, 20, t, 0); noelGarland(960, 80, W, 40, 30, 20, t, 3); } },
  polenord: { sky: [[0, '#01040f'], [.6, '#08203a'], [1, '#1a4a5a']], draw(B) { nmStars(320, 620, .9); hills(620, 50, '#d8e6f6', .003, 1); hills(680, 30, '#c2d4ec', .006, 4);
    nmIgloo(320, B, 110); nmIgloo(560, B + 6, 70); nmIgloo(1560, B, 95);
    fillR(1180, B - 150, 220, 150, '#6a3a1c'); c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(1160, B - 150); c.lineTo(1290, B - 230); c.lineTo(1420, B - 150); c.fill(); txt('ÉCURIE DES RENNES', 1290, B - 160, '#ffd447', 15, 900, 'center'); fillR(1250, B - 90, 80, 90, '#2a160a');
    fillR(860, B - 260, 14, 260, '#d8343a'); for (let y = B - 260; y < B; y += 26) fillR(860, y, 14, 12, '#fff'); ell(867, B - 266, 14, 14, '#ffd447'); txt('PÔLE NORD', 867, B - 286, '#fff', 20, 900, 'center');
    nmBear(700, B, .9); nmSnowGround('#f2f7ff', '#cfdcf0'); nmSoil('#5a6a80', '#2a3446', '#ffffff'); },
    anim(t, B) { for (let k = 0; k < 4; k++) { c.save(); c.globalAlpha = .28 + .12 * Math.sin(t * .8 + k * 1.3); c.fillStyle = ['#3cf29b', '#2fd1c8', '#7a6bff', '#3cf29b'][k]; c.beginPath(); c.moveTo(0, 60 + k * 50); for (let x = 0; x <= W; x += 30) c.lineTo(x, 60 + k * 50 + Math.sin(x * .003 + t * .5 + k) * 70); for (let x = W; x >= 0; x -= 30) c.lineTo(x, 200 + k * 50 + Math.sin(x * .004 + t * .4 + k * 2) * 80); c.fill(); c.restore(); }
      for (let i = 0; i < 2; i++) noelReindeer(1100 + i * 90 + Math.sin(t + i) * 20, B - 30, .9, t * .3 + i, i ? -1 : 1); } },
  tempete: { sky: [[0, '#5a6680'], [.6, '#a8b4c8'], [1, '#e6ecf4']], draw(B) { hills(560, 40, '#c6d0de', .003, 1);
    seed = 13; for (let i = 0; i < 22; i++) { const x = i * 92 + rnd() * 30; c.save(); c.translate(x, B); c.rotate(.12); nmPine(0, 0, 120 + rnd() * 120, 'rgba(60,80,100,.75)', true); c.restore(); }
    fillR(1600, B - 300, 50, 300, '#e6ecf4'); for (let y = B - 300; y < B; y += 60) fillR(1600, y, 50, 30, '#d8343a'); fillR(1590, B - 330, 70, 30, '#3a4660'); nmSnowGround('#f2f5fa', '#d6dde8'); nmSoil('#6a7080', '#3a3e48', '#ffffff'); },
    anim(t, B) { c.save(); c.globalCompositeOperation = 'lighter'; const a = (t * 1.4) % 6.28; c.fillStyle = 'rgba(255,240,180,.25)'; c.beginPath(); c.moveTo(1625, B - 316); c.lineTo(1625 + Math.cos(a) * 900, B - 316 + Math.sin(a) * 120 - 60); c.lineTo(1625 + Math.cos(a) * 900, B - 316 + Math.sin(a) * 120 + 60); c.fill(); c.restore();
      for (let i = 0; i < 60; i++) { const x = ((i * 97 + t * 900) % (W + 200)) - 100, y = (i * 53 + t * 120) % H; ln(x, y, x - 40, y - 8, 'rgba(255,255,255,.5)', 2); } fillR(0, 0, W, H, 'rgba(230,236,246,.18)'); } },
  bonbons: { sky: [[0, '#ff9ad5'], [.55, '#ffc4e4'], [1, '#fff0d0']], draw(B) { for (let i = 0; i < 5; i++) nmCloud(160 + i * 420, 140 + (i % 2) * 50, 1.2, 'rgba(255,255,255,.95)', 'rgba(255,190,230,.6)');
    c.fillStyle = '#b06a32'; c.beginPath(); c.moveTo(0, B - 120); for (let x = 0; x <= W; x += 40) c.lineTo(x, B - 120 + Math.sin(x * .008) * 30); c.lineTo(W, B); c.lineTo(0, B); c.fill(); fillR(0, B - 140, W, 16, '#fff');
    seed = 20; for (let i = 0; i < 7; i++) nmGinger(40 + i * 270, B, 150, 130, 0); for (let i = 0; i < 12; i++) nmCane(100 + i * 160, B + 4, 120 + (i % 3) * 30, 0);
    for (let i = 0; i < 10; i++) { const x = 60 + i * 200, y = B - 230 - (i % 2) * 40; ln(x, B - 140, x, y, '#fff', 6); ell(x, y, 34, 34, ['#ff4d5e', '#3cf29b', '#ffd447', '#4db8ff', '#b06bff'][i % 5]); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); for (let a = 0; a < 12; a += .3) c.lineTo(x + Math.cos(a) * a * 2.6, y + Math.sin(a) * a * 2.6); c.stroke(); }
    nmSnowGround('#ffe6f2', '#f6c6dc'); nmSoil('#8a4a20', '#3a1a08', '#fff6fb'); },
    anim(t, B) { for (let i = 0; i < 30; i++) { const x = (i * 131 + t * 30) % W, y = (i * 71 + t * 50) % (B - 100); ell(x, y, 4, 4, ['#ff4d5e', '#3cf29b', '#ffd447', '#4db8ff', '#fff'][i % 5]); } } },
  glace: { sky: [[0, '#020818'], [.6, '#0a2a5a'], [1, '#2a7ab0']], draw(B) { nmStars(260, 560, .9); hills(600, 40, '#9fd0f0', .003, 1);
    nmIceCastle(1300, B - 10, 1.1);
    seed = 31; for (let i = 0; i < 18; i++) { const x = rnd() * W, h = 60 + rnd() * 140; if (Math.abs(x - 1300) < 280) continue; c.fillStyle = lg(x, B - h, x, B, [[0, 'rgba(220,250,255,.9)'], [1, 'rgba(90,160,220,.8)']]); c.beginPath(); c.moveTo(x - h * .18, B); c.lineTo(x, B - h); c.lineTo(x + h * .18, B); c.fill(); }
    nmSnowGround('#d6f0ff', '#9ecbe8'); nmSoil('#3a5a7a', '#14283a', '#e6faff'); },
    anim(t, B) { for (let i = 0; i < 50; i++) { const x = (i * 157) % W, y = (i * 89) % (B - 60); const a = .5 + .5 * Math.sin(t * 2.5 + i); c.save(); c.globalAlpha = a; ln(x - 6, y, x + 6, y, '#e6faff', 2); ln(x, y - 6, x, y + 6, '#e6faff', 2); c.restore(); } } },
  tresor: { sky: [[0, '#0a0604'], [1, '#2a1a08']], draw(B) {
    c.fillStyle = '#1a1006'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 60) c.lineTo(x, 120 + Math.sin(x * .01) * 50 + (x % 120 ? 30 : 0)); c.lineTo(W, 0); c.fill();
    for (let i = 0; i < 14; i++) { const x = 60 + i * 140; c.fillStyle = '#2a1a0a'; c.beginPath(); c.moveTo(x - 20, 150); c.lineTo(x, 260 + (i % 3) * 40); c.lineTo(x + 20, 150); c.fill(); }
    seed = 41; for (let i = 0; i < 9; i++) { const x = 80 + i * 220, h = 80 + rnd() * 90; c.fillStyle = lg(x, B - h, x, B, [[0, '#ffe680'], [1, '#c98a10']]); c.beginPath(); c.moveTo(x - 110, B); c.quadraticCurveTo(x, B - h * 2, x + 110, B); c.fill(); for (let k = 0; k < 5; k++) noelGift(x - 60 + k * 30, B - h * .9 + (k % 2) * 20, 34, 30, ['#d8343a', '#2a6fd8', '#1f9a56', '#ffd447', '#b06bff'][k], '#ffd447'); }
    nmSnowGround('#c9a040', '#8a6a20'); nmSoil('#6a5020', '#2a1c08', '#ffe080'); },
    anim(t, B) { for (let i = 0; i < 40; i++) { const x = (i * 149) % W, y = B - 20 - (i * 37) % 200, a = Math.max(0, Math.sin(t * 3 + i * 1.3)); c.save(); c.globalAlpha = a; ln(x - 8, y, x + 8, y, '#fff6c8', 2); ln(x, y - 8, x, y + 8, '#fff6c8', 2); c.restore(); }
      c.save(); c.globalCompositeOperation = 'lighter'; fillR(0, 300, W, 500, rg(W / 2, 700, 0, 900, [[0, 'rgba(255,200,80,.25)'], [1, 'rgba(255,200,80,0)']])); c.restore(); } },
  lanternes: { sky: [[0, '#02030c'], [.7, '#10102a'], [1, '#2a1a3a']], draw(B) { nmStars(200, 500);
    seed = 51; for (let i = 0; i < 20; i++) noelHouse(i * 100 - 30, B, 96, 3 + (i % 4), mixc('#b89a74', '#05050f', .7));
    fillR(0, B - 30, W, 30, '#0a0a18'); },
    anim(t, B) { for (let i = 0; i < 26; i++) { const u = ((t * .05 + i * .07) % 1), x = (i * 173) % W + Math.sin(t * .6 + i) * 30, y = B - 60 - u * (B - 40); c.save(); c.globalAlpha = u > .85 ? (1 - u) / .15 : 1; nmLantern(x, y, .8 + (i % 3) * .2, ['#ffb347', '#ff7a5a', '#ffd447'][i % 3], t); c.restore(); }
      for (let i = 0; i < 4; i++) noelGarland(i * 500 - 40, B - 260 + (i % 2) * 30, i * 500 + 480, B - 250, 30, 18, t, i); } },
  minuit: { sky: [[0, '#0a0420'], [.5, '#2a0f4a'], [1, '#6a1a5a']], draw(B) { nmStars(300, 600, .9); nmMoon(960, 210, 110, '#fff3d0', 'rgba(255,220,160,.9)');
    fillR(860, B - 380, 200, 380, '#1a1036'); c.fillStyle = '#1a1036'; c.beginPath(); c.moveTo(840, B - 380); c.lineTo(960, B - 520); c.lineTo(1080, B - 380); c.fill();
    ell(960, B - 290, 70, 70, '#f6e6b0'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ell(960 + Math.cos(a) * 56, B - 290 + Math.sin(a) * 56, 4, 4, '#3a2a10'); } ln(960, B - 290, 960, B - 345, '#2a1a08', 6); ln(960, B - 290, 960, B - 330, '#2a1a08', 8);
    noelCathedral(1500, B - 10); seed = 71; for (let i = 0; i < 6; i++) noelHouse(80 + i * 130, B, 120, 4, mixc('#d4bf98', '#1a0a30', .55));
    nmSnowGround('#d6cdee', '#a698c8'); nmSoil(); },
    anim(t, B) { nmFirework(300, 220, t * .5, '#ffd447'); nmFirework(1600, 180, t * .5 + .4, '#ff4d5e'); nmFirework(700, 140, t * .5 + .7, '#3cf29b'); nmFirework(1250, 260, t * .5 + .2, '#4db8ff');
      const u = (t % 14) / 14; if (u < .6) noelSleigh(-300 + u / .6 * (W + 600), 330 + Math.sin(u * 8) * 40, 1.3, t); noelTree(560, B + 8, 260, t, true); } },
  nuages: { sky: [[0, '#0a1a5a'], [.5, '#3a5ab0'], [1, '#ffc6e0']], draw(B) { nmStars(160, 340); nmMoon(1700, 140, 50);
    nmCloudBank(560, 'rgba(255,240,250,.9)', 9, 1.6);
    [[300, 470, 1], [1480, 420, .8]].forEach(([x, y, s]) => { c.fillStyle = '#8a6a9a'; c.beginPath(); c.moveTo(x - 160 * s, y); c.lineTo(x + 160 * s, y); c.lineTo(x + 40 * s, y + 140 * s); c.lineTo(x - 50 * s, y + 160 * s); c.fill(); fillR(x - 160 * s, y - 14, 320 * s, 16, '#eef4ff'); nmIgloo(x - 40 * s, y - 12, 50 * s); nmPine(x + 80 * s, y - 12, 110 * s, '#1f6a4a', true); });
    nmCloudBank(B - 40, 'rgba(255,255,255,.96)', 11, 1.3); fillR(0, B - 20, W, 60, '#f6f2ff');
    dirtGround(GY, '#e6e0fa', '#b6a8e6', null); fillR(0, GY - 4, W, 14, '#ffffff'); },
    anim(t, B) { for (let i = 0; i < 4; i++) { const x = ((t * 20 + i * 520) % (W + 400)) - 200, y = 250 + (i % 2) * 90; [[0, 0, 60, 30], [55, -18, 48, 30], [105, 0, 55, 26], [-45, 8, 40, 22]].forEach(([dx, dy, rx, ry]) => ell(x + dx, y + dy, rx, ry, 'rgba(255,255,255,.7)')); } const u = (t % 16) / 16; if (u < .5) noelSleigh(W + 200 - u / .5 * (W + 600), 200 + Math.sin(u * 12) * 40, 1, t); } },
});
// quel monde pour quel chantier
const NOEL_WORLD = ['parvis', 'marche', 'foret', 'toits', 'bonhommes', 'atelier', 'quais', 'patinoire', 'polenord', 'tempete', 'bonbons', 'glace', 'tresor', 'lanternes', 'minuit', 'nuages'];
const noelWorldOf = k => NM[NOEL_WORLD[clamp(k || 1, 1, 16) - 1]];
NM.atelier.noSnow = NM.tresor.noSnow = true;
// ---------- les charges de Noël (x = centre, y = haut, w × h) ----------
const NOEL_LOADS = {
  etoile(x, y, w, h, t) { const cx = x, cy = y + h / 2, r = Math.min(w, h) / 2; withShadow('rgba(255,220,90,1)', 30 + 10 * Math.sin(t * 4), 0, 0, () => noelStar(cx, cy, r, '#ffd447')); noelStar(cx, cy, r * .62, '#fff2a8'); ell(cx - r * .18, cy - r * .05, r * .06, r * .08, '#3a2a10'); ell(cx + r * .18, cy - r * .05, r * .06, r * .08, '#3a2a10'); c.strokeStyle = '#3a2a10'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy + r * .08, r * .14, .2, Math.PI - .2); c.stroke(); for (let i = 0; i < 4; i++) noelSparkle(cx + Math.cos(t * 2 + i * 1.6) * r * 1.2, cy + Math.sin(t * 2 + i * 1.6) * r * 1.1, 6, t * 5 + i); },
  chalet(x, y, w, h, t) { const bx = x - w / 2, rh = h * .38; fillR(bx + w * .05, y + rh, w * .9, h - rh, lg(bx, 0, bx + w, 0, [[0, '#7a4a22'], [1, '#4a2a12']])); for (let yy = y + rh + 8; yy < y + h; yy += 9) ln(bx + w * .05, yy, bx + w * .95, yy, 'rgba(0,0,0,.25)', 1.5);
    fillR(bx + w * .2, y + rh + h * .12, w * .6, h * .26, '#ffcf7a'); c.fillStyle = '#3a1e0c'; c.beginPath(); c.moveTo(bx - 4, y + rh); c.lineTo(x, y); c.lineTo(bx + w + 4, y + rh); c.fill(); c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(bx - 4, y + rh); c.lineTo(x, y); c.lineTo(bx + w + 4, y + rh); c.lineTo(bx + w - 2, y + rh + 6); c.lineTo(x, y + 12); c.lineTo(bx + 2, y + rh + 6); c.fill();
    for (let i = 0; i < 6; i++) noelBulb(bx + w * .1 + i * w * .16, y + rh + 4, NOEL_LC[i % 5], 2.5, t, i); },
  sapin(x, y, w, h, t) { noelTree(x, y + h, h, t, true); },
  hotte(x, y, w, h, t) { const cy = y + h * .62; c.fillStyle = lg(x - w / 2, 0, x + w / 2, 0, [[0, '#8a4a20'], [.5, '#b0683a'], [1, '#6a3414']]); c.beginPath(); c.moveTo(x - w * .32, y + h * .3); c.quadraticCurveTo(x - w * .58, y + h * .95, x, y + h); c.quadraticCurveTo(x + w * .58, y + h * .95, x + w * .32, y + h * .3); c.fill();
    noelGift(x - w * .18, y + h * .02, w * .3, h * .3, '#2a6fd8', '#fff'); noelStar(x + w * .14, y + h * .14, w * .12, '#ffd447'); ell(x + w * .02, y + h * .12, w * .08, w * .08, '#d8343a'); fillR(x - w * .34, y + h * .28, w * .68, h * .07, '#d8343a'); ell(x, y + h * .31, w * .08, w * .06, '#ffd447'); },
  boule(x, y, w, h, t) { const r = w / 2; c.fillStyle = rg(x - r * .35, y + r * .6, r * .1, r * 1.1, [[0, '#ffffff'], [.7, '#e4ecfb'], [1, '#b9c9e6']]); c.beginPath(); c.arc(x, y + r, r, 0, 7); c.fill(); for (let i = 0; i < 7; i++) ell(x + Math.cos(i * 2.3) * r * .55, y + r + Math.sin(i * 1.7) * r * .55, r * .12, r * .08, 'rgba(170,190,225,.45)'); },
  train(x, y, w, h, t) { const bx = x - w / 2; fillR(bx + w * .08, y + h * .35, w * .62, h * .45, '#d8343a'); fillR(bx + w * .55, y + h * .05, w * .3, h * .75, '#1f9a56'); fillR(bx + w * .6, y + h * .14, w * .2, h * .22, '#ffcf7a'); fillR(bx + w * .14, y, w * .1, h * .38, '#2a2a3a'); fillR(bx + w * .1, y - h * .04, w * .18, h * .08, '#ffd447');
    fillR(bx, y + h * .72, w, h * .1, '#ffd447'); [.18, .42, .75].forEach(u => { ell(bx + w * u, y + h * .86, h * .15, h * .15, '#2a2a3a'); ell(bx + w * u, y + h * .86, h * .06, h * .06, '#ffd447'); }); ell(bx + w * .04, y + h * .55, h * .09, h * .09, '#fff6c8');
    for (let i = 0; i < 3; i++) { const u = (t * .8 + i * .33) % 1; c.save(); c.globalAlpha = .6 * (1 - u); ell(bx + w * .19 - u * 30, y - u * 50, 8 + u * 14, 6 + u * 10, '#fff'); c.restore(); } },
  sleigh(x, y, w, h, t) { noelSleighLoad(x, y, w, h); },
  ours(x, y, w, h, t) { const c1 = '#b07a48', c2 = '#e0b888'; ell(x, y + h * .66, w * .36, h * .3, c1); ell(x, y + h * .7, w * .2, h * .18, c2); ell(x, y + h * .28, w * .28, h * .24, c1); ell(x - w * .22, y + h * .1, w * .1, w * .1, c1); ell(x + w * .22, y + h * .1, w * .1, w * .1, c1); ell(x - w * .22, y + h * .1, w * .05, w * .05, c2); ell(x + w * .22, y + h * .1, w * .05, w * .05, c2);
    ell(x, y + h * .34, w * .11, h * .08, c2); ell(x, y + h * .31, w * .04, h * .03, '#2a1a10'); ell(x - w * .1, y + h * .24, 3, 3, '#1a1008'); ell(x + w * .1, y + h * .24, 3, 3, '#1a1008'); ell(x - w * .34, y + h * .6, w * .1, h * .12, c1); ell(x + w * .34, y + h * .6, w * .1, h * .12, c1); ell(x - w * .2, y + h * .92, w * .12, h * .08, c1); ell(x + w * .2, y + h * .92, w * .12, h * .08, c1);
    c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(x, y + h * .47); c.lineTo(x - w * .16, y + h * .4); c.lineTo(x - w * .16, y + h * .54); c.fill(); c.beginPath(); c.moveTo(x, y + h * .47); c.lineTo(x + w * .16, y + h * .4); c.lineTo(x + w * .16, y + h * .54); c.fill(); ell(x, y + h * .47, w * .04, w * .04, '#a8141c'); },
  lettres(x, y, w, h, t) { c.fillStyle = lg(x - w / 2, 0, x + w / 2, 0, [[0, '#2a4a8a'], [.5, '#3a6ab8'], [1, '#1a3266']]); c.beginPath(); c.moveTo(x - w * .3, y + h * .22); c.quadraticCurveTo(x - w * .55, y + h, x, y + h); c.quadraticCurveTo(x + w * .55, y + h, x + w * .3, y + h * .22); c.fill();
    for (let i = 0; i < 5; i++) { c.save(); c.translate(x - w * .2 + i * w * .1, y + h * .14 - (i % 2) * 6); c.rotate((i - 2) * .2); fillR(-w * .08, -h * .1, w * .16, h * .14, '#fff8e6'); ln(-w * .08, -h * .1, 0, -h * .02, '#c9a87a', 1.5); ln(w * .08, -h * .1, 0, -h * .02, '#c9a87a', 1.5); c.restore(); }
    fillR(x - w * .3, y + h * .2, w * .6, h * .06, '#ffd447'); txt('PÔLE NORD', x, y + h * .62, '#fff', Math.max(9, w * .1), 900, 'center'); },
  globe(x, y, w, h, t) { const r = w * .46, cy = y + r; fillR(x - w * .4, y + h * .78, w * .8, h * .22, '#7a4a22'); fillR(x - w * .44, y + h * .76, w * .88, h * .06, '#ffd447');
    c.fillStyle = 'rgba(180,220,255,.35)'; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(x, cy, r - 2, 0, 7); c.clip(); fillR(x - r, cy + r * .45, r * 2, r, '#eef4ff'); noelTree(x, cy + r * .55, r * 1.1, t, true); for (let i = 0; i < 18; i++) ell(x + Math.sin(t * 1.3 + i * 2.1) * r * .8, cy + ((t * 30 + i * 17) % (r * 1.6)) - r * .8, 2, 2, '#fff'); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(x, cy, r, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.arc(x - r * .1, cy - r * .1, r * .7, 3.6, 4.4); c.stroke(); },
  ginger(x, y, w, h, t) { const sc = w / 150; c.save(); c.translate(x - 75 * sc, y + h); c.scale(sc, sc * h / w / .95 * .95); nmGinger(0, 0, 150, 130 * .95, t); c.restore(); },
  cygne(x, y, w, h, t) { const g = lg(x - w / 2, y, x + w / 2, y + h, [[0, 'rgba(230,250,255,.95)'], [.6, 'rgba(150,210,245,.85)'], [1, 'rgba(90,160,220,.9)']]);
    withShadow('rgba(160,230,255,.9)', 16, 0, 0, () => { c.fillStyle = g; c.beginPath(); c.moveTo(x - w * .45, y + h * .7); c.quadraticCurveTo(x - w * .4, y + h * .95, x, y + h * .95); c.quadraticCurveTo(x + w * .45, y + h * .95, x + w * .5, y + h * .55); c.quadraticCurveTo(x + w * .2, y + h * .65, x + w * .05, y + h * .55); c.quadraticCurveTo(x + w * .2, y + h * .3, x + w * .05, y + h * .12); c.quadraticCurveTo(x - w * .1, y, x - w * .2, y + h * .14); c.lineTo(x - w * .1, y + h * .18); c.quadraticCurveTo(x - w * .1, y + h * .4, x - w * .2, y + h * .6); c.quadraticCurveTo(x - w * .35, y + h * .55, x - w * .45, y + h * .7); c.fill(); });
    fillR(x - w * .45, y + h * .92, w * .9, h * .08, 'rgba(140,200,240,.9)'); ell(x - w * .1, y + h * .12, 2.5, 2.5, '#1a3a5a'); for (let i = 0; i < 3; i++) noelSparkle(x + Math.cos(t * 2 + i * 2) * w * .3, y + h * .4 + Math.sin(t * 2 + i * 2) * h * .3, 5, t * 6 + i); },
  coffre(x, y, w, h, t) { const bx = x - w / 2; fillR(bx, y + h * .4, w, h * .6, lg(bx, 0, bx + w, 0, [[0, '#6a3a14'], [.5, '#8a5224'], [1, '#5a2e10']])); c.fillStyle = '#7a4418'; c.beginPath(); c.moveTo(bx, y + h * .42); c.quadraticCurveTo(x, y - h * .05, bx + w, y + h * .42); c.fill();
    [.08, .5, .92].forEach(u => fillR(bx + w * u - w * .04, y + h * .1, w * .08, h * .9, '#ffd447')); fillR(bx, y + h * .4, w, h * .07, '#ffd447'); fillR(x - w * .07, y + h * .45, w * .14, h * .18, '#e0a800'); ell(x, y + h * .55, w * .025, w * .025, '#3a2410');
    for (let i = 0; i < 6; i++) ell(bx + w * .15 + i * w * .14, y + h * .38 - (i % 2) * 6, w * .06, w * .03, '#ffe680'); noelSparkle(x + w * .3, y + h * .2, 7, t * 5); },
  lanterne(x, y, w, h, t) { c.save(); c.globalCompositeOperation = 'lighter'; fillR(x - w, y - h * .2, w * 2, h * 1.4, rg(x, y + h * .55, 0, w, [[0, 'rgba(255,190,90,.5)'], [1, 'rgba(255,190,90,0)']])); c.restore(); fillR(x - w * .1, y, w * .2, h * .08, '#5a2a10'); rr(x - w * .42, y + h * .08, w * .84, h * .82, w * .3); c.fillStyle = lg(x - w / 2, 0, x + w / 2, 0, [[0, '#d8343a'], [.5, '#ff7a5a'], [1, '#b0202a']]); c.fill();
    for (let i = 1; i < 4; i++) ln(x - w * .42, y + h * .08 + i * h * .2, x + w * .42, y + h * .08 + i * h * .2, 'rgba(120,20,20,.5)', 2); ell(x, y + h * .5, w * .16, h * .14, `rgba(255,240,180,${.7 + .3 * Math.sin(t * 6)})`); fillR(x - w * .12, y + h * .9, w * .24, h * .06, '#5a2a10'); for (let i = 0; i < 5; i++) ln(x - w * .1 + i * w * .05, y + h * .96, x - w * .1 + i * w * .05, y + h, '#ffd447', 2); },
  cloche(x, y, w, h, t) { const sw = Math.sin(t * 3) * .15; c.save(); c.translate(x, y + h * .1); c.rotate(sw); c.fillStyle = lg(-w / 2, 0, w / 2, 0, [[0, '#c98a10'], [.45, '#ffe680'], [1, '#a86a08']]); c.beginPath(); c.moveTo(-w * .2, 0); c.quadraticCurveTo(-w * .28, h * .5, -w * .5, h * .78); c.lineTo(w * .5, h * .78); c.quadraticCurveTo(w * .28, h * .5, w * .2, 0); c.closePath(); c.fill();
    fillR(-w * .5, h * .74, w, h * .08, '#e0a800'); ell(0, h * .86, w * .1, w * .1, '#8a5a08'); ell(-w * .1, h * .02, w * .1, w * .07, '#1f9a56'); ell(w * .1, h * .02, w * .1, w * .07, '#1f9a56'); ell(0, -h * .02, w * .05, w * .05, '#d8343a'); c.restore(); },
  perenoel(x, y, w, h, t) { const s = w / 100; c.save(); c.translate(x, y); ell(0, h * .62, 42 * s, 34 * s, '#d8343a'); fillR(-40 * s, h * .6, 80 * s, 8 * s, '#1a1a1a'); fillR(-8 * s, h * .58, 16 * s, 12 * s, '#ffd447'); ell(0, h * .3, 22 * s, 22 * s, '#f2c9a0');
    ell(0, h * .42, 26 * s, 20 * s, '#fff'); ell(-8 * s, h * .27, 2.5 * s, 2.5 * s, '#222'); ell(8 * s, h * .27, 2.5 * s, 2.5 * s, '#222'); ell(0, h * .33, 5 * s, 4 * s, '#e88a80'); c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(-24 * s, h * .2); c.quadraticCurveTo(0, -h * .05, 30 * s, h * .05); c.lineTo(22 * s, h * .2); c.fill(); fillR(-26 * s, h * .17, 52 * s, 8 * s, '#fff'); ell(32 * s, h * .05, 7 * s, 7 * s, '#fff');
    ln(-38 * s, h * .55, -52 * s, h * .4 + Math.sin(t * 6) * 6 * s, '#d8343a', 10 * s); ell(-54 * s, h * .38 + Math.sin(t * 6) * 6 * s, 7 * s, 7 * s, '#1a1a1a'); ell(-24 * s, h * .92, 14 * s, 8 * s, '#1a1a1a'); ell(24 * s, h * .92, 14 * s, 8 * s, '#1a1a1a'); c.restore(); },
};
