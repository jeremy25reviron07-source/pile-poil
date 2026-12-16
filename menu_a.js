// =====================================================================
//  MENU PRINCIPAL « A » (déc. 2026) : la grue + le logo au centre, un seul gros bouton JOUER,
//  l'évènement en bannière, puis une barre de 5 cases (Épreuves, Duels, Garage, Boutique, Classements)
// =====================================================================
var MENU_A = true;
if (typeof titleCountry === 'function') titleCountry = function () {};   // le pays s'affiche dans la ligne Carrière
function titleMenuA() {
  if (!MENU_A) return false;
  const t = G.t, cur = careerLevel(), cp = resumeLevel(), en = save.lang === 'en';
  const ev = typeof hwMenuRow === 'function' ? hwMenuRow() : null;
  const yP = ev ? 470 : 500, hP = 146, yS = yP + hP + 28, yE = yS + 82, yD = ev ? yE + 148 : yS + 120;
  // ---- JOUER : le seul élément qui brille ----
  const xP = 560, wP = 800, p = .5 + .5 * Math.sin(t * 2.6);
  withShadow(`rgba(255,200,60,${.25 + .3 * p})`, 40 + 20 * p, 0, 0, () => { rr(xP, yP, wP, hP, hP / 2); c.fillStyle = 'rgba(255,200,60,.5)'; c.fill(); });
  iconBtn('play', xP, yP, wP, hP, 'play', cp > 1 ? `CONTINUER · NIV. ${cp}` : 'JOUER', PAL.gold[0], PAL.gold[1], '#2a1a00', cp > 1 ? 58 : 70);
  { const ph = (t % 4) / 1.1; if (ph < 1) { c.save(); rr(xP, yP, wP, hP, hP / 2); c.clip(); const sx = xP - 200 + ph * (wP + 400); c.fillStyle = lg(sx, 0, sx + 160, 0, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.moveTo(sx + 60, yP); c.lineTo(sx + 160, yP); c.lineTo(sx + 100, yP + hP); c.lineTo(sx, yP + hP); c.fill(); c.restore(); } }
  // ---- ligne Carrière (ouvre la carte des niveaux) ----
  let pays = '';
  try { const r = lastCountry(); pays = r === 'fr' ? 'France' : RTHEME[r].name; pays = pays.charAt(0) + pays.slice(1).toLowerCase(); } catch (er) {}
  const st = String(totalStars());
  const lab = `${en ? 'Career' : 'Carrière'}${pays ? ' ' + tr(pays) : ''} · ${en ? 'level' : 'niveau'} ${cur} / 50 · ${tr(trancheName(trancheOf(cur)))}`;
  c.font = '800 28px Inter'; const lw = c.measureText(lab).width, sw = c.measureText(st).width, wS = lw + sw + 170, xS = 960 - wS / 2;
  const hv = hov(xS, yS, wS, 58); chip(xS, yS, wS, 58); if (hv) { rr(xS, yS, wS, 58, 29); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); }
  txt(lab, xS + 32, yS + 39, '#dbe7ff', 28, 800);
  icon('star', xS + 32 + lw + 30, yS + 29, 26, PAL.yellow); txt(st, xS + 32 + lw + 50, yS + 39, '#fff', 28, 900);
  icon('chev', xS + wS - 36, yS + 29, 28, 'rgba(255,255,255,.75)');
  G.buttons.push({ id: 'career', x: xS, y: yS, w: wS, h: 58 });
  // ---- bannière de l'évènement (Noël…) ----
  if (ev) {
    const [id, col, ic, title, sub, badge] = ev, xE = 460, wE = 1000, hE = 118, d = relief(xE, yE, wE, hE, CARD[col][0], CARD[col][1], RAD, 10);
    if (col === 'hw' && typeof hwCardFx === 'function') hwCardFx(xE, yE + d, wE, hE);
    if (col === 'noel') { c.save(); rr(xE, yE + d, wE, hE, RAD); c.clip();
      for (let i = 0; i < 14; i++) { const fx = xE + ((i * 137 + t * 18 * (1 + i % 3)) % wE), fy = yE + d + ((i * 53 + t * 26 * (1 + i % 2)) % hE); ell(fx, fy, 2.5 + i % 3, 2.5 + i % 3, 'rgba(255,255,255,.55)'); }
      c.strokeStyle = 'rgba(20,60,30,.9)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 40; i++) { const gx = xE + 20 + i * (wE - 40) / 40, gy = yE + d + 4 + 12 * Math.abs(Math.sin(i * Math.PI / 8)); i ? c.lineTo(gx, gy) : c.moveTo(gx, gy); } c.stroke();
      for (let i = 1; i < 40; i += 2) { const gx = xE + 20 + i * (wE - 40) / 40, gy = yE + d + 4 + 12 * Math.abs(Math.sin(i * Math.PI / 8)), on = Math.sin(t * 3 + i) > -.3, colB = ['#ffd447', '#3cf29b', '#7cc4ff', '#ff8a8a'][(i >> 1) % 4];
        if (on) ell(gx, gy + 9, 11, 11, colB.replace(')', '') && 'rgba(255,255,255,.18)'); ell(gx, gy + 9, 5, 7, on ? colB : 'rgba(0,0,0,.3)'); }
      c.restore(); }
    const IB = 84; rr(xE + 30, yE + hE / 2 + d - IB / 2, IB, IB, 26); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill();
    if (ic === 'pumpkin') pumpkin(xE + 30 + IB / 2, yE + hE / 2 + d - IB * .34, IB * .8, IB * .66, false, true); else icon(ic, xE + 30 + IB / 2, yE + hE / 2 + d, IB * .55, '#fff');
    const big = col === 'noel' ? (en ? 'THE BIG CHRISTMAS SITE' : 'LE GRAND CHANTIER DE NOËL') : title;
    T(big, xE + 140, yE + 62 + d, 'rgba(0,0,0,.22)', 44); T(big, xE + 140, yE + 59 + d, col === 'noel' ? '#ffe27a' : '#fff', 44);
    const sub2 = col === 'noel' && /^Le Grand Chantier de Noël · /.test(sub) ? (en ? '15 sites to deliver · exclusive rewards' : '15 chantiers à livrer · récompenses exclusives') : sub;
    txt(sub2, xE + 142, yE + 96 + d, 'rgba(255,255,255,.92)', 24, 800);
    icon('chev', xE + wE - 46, yE + hE / 2 + d, 40, 'rgba(255,255,255,.85)');
    if (badge) { c.font = '900 22px Inter'; const bw = c.measureText(tr(badge)).width + 32; rr(xE + wE - 96 - bw, yE + hE / 2 + d - 20, bw, 40, 20); c.fillStyle = '#fff'; c.fill(); txt(badge, xE + wE - 96 - bw / 2, yE + hE / 2 + d + 8, CARD[col][2], 22, 900, 'center'); }
    G.buttons.push({ id, x: xE, y: yE, w: wE, h: hE + 10 });
  }
  // ---- barre du bas : 5 cases avec pastilles ----
  const done = save.dailyBonus === todayKey(), nd = typeof tdPendingCount === 'function' ? tdPendingCount() : 0;
  const tiles = [
    ['catEpreuves', 'orange', 'trophy', 'ÉPREUVES', done ? null : 'NOUVEAU'],
    ['catDefis', 'violet', 'swords', 'DUELS', nd ? `${nd} À TOI` : null],
    ['garage', 'blue', 'crane', 'GARAGE', null],
    ['shop', 'gold', 'cart', 'BOUTIQUE', typeof SHOP_OPEN !== 'undefined' && !SHOP_OPEN ? 'BIENTÔT' : save.starterBought ? null : 'PROMO'],
    ['board', 'slate', 'podium', 'CLASSEMENTS', null],
  ];
  const wT = 262, hT = 168, gap = 24, x0 = 960 - (tiles.length * wT + (tiles.length - 1) * gap) / 2;
  tiles.forEach(([id, col, ic, title, badge], i) => {
    const x = x0 + i * (wT + gap), d = relief(x, yD, wT, hT, CARD[col][0], CARD[col][1], RAD, 10), tc = col === 'gold' ? '#2a1a00' : '#fff';
    rr(x + wT / 2 - 40, yD + 22 + d, 80, 80, 26); c.fillStyle = col === 'gold' ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.2)'; c.fill();
    icon(ic, x + wT / 2, yD + 62 + d, 48, tc);
    c.font = `400 34px ${TF}`; const s = Math.min(34, 34 * (wT - 28) / Math.max(1, c.measureText(tr(title)).width));
    if (tc === '#fff') T(title, x + wT / 2, yD + 145 + d, 'rgba(0,0,0,.22)', s, 'center'); T(title, x + wT / 2, yD + 142 + d, tc, s, 'center');
    if (badge) { const pu = 1 + Math.max(0, Math.sin(t * 4)) * .07; c.font = '900 20px Inter'; const bw = c.measureText(tr(badge)).width + 28, bx = x + wT - 10 - bw / 2, by = yD + d - 4;
      c.save(); c.translate(bx, by); c.scale(pu, pu); withShadow('rgba(224,57,43,.5)', 12, 0, 3, () => { rr(-bw / 2, -18, bw, 36, 18); c.fillStyle = '#e0392b'; c.fill(); }); rr(-bw / 2, -18, bw, 36, 18); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); txt(badge, 0, 7, '#fff', 20, 900, 'center'); c.restore(); }
    G.buttons.push({ id, x, y: yD, w: wT, h: hT + 10 });
  });
  if (DEMO) txt('Mode démo : scores et duels restent sur cet appareil', 960, 1066, '#ffb36b', 18, 700, 'center');
  return true;
}
