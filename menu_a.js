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
  const yP = ev ? 476 : 510, hP = 150, yS = yP + hP + 26, yE = yS + 84, yD = ev ? yE + 156 : yS + 130;
  // ---- JOUER : le seul élément qui brille ----
  const xP = 560, wP = 800, p = .5 + .5 * Math.sin(t * 2.6);
  withShadow(`rgba(255,200,60,${.25 + .3 * p})`, 40 + 20 * p, 0, 0, () => { rr(xP, yP, wP, hP, hP / 2); c.fillStyle = 'rgba(255,200,60,.5)'; c.fill(); });
  iconBtn('play', xP, yP, wP, hP, 'play', cp > 1 ? (cp < cur ? (en ? `RESUME · LVL ${cp}` : `REPRENDRE · NIV. ${cp}`) : (en ? `CONTINUE · LVL ${cp}` : `CONTINUER · NIV. ${cp}`)) : (en ? 'PLAY' : 'JOUER'), PAL.gold[0], PAL.gold[1], '#2a1a00', cp > 1 ? 58 : 70);
  { const ph = (t % 4) / 1.1; if (ph < 1) { c.save(); rr(xP, yP, wP, hP, hP / 2); c.clip(); const sx = xP - 200 + ph * (wP + 400); c.fillStyle = lg(sx, 0, sx + 160, 0, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.moveTo(sx + 60, yP); c.lineTo(sx + 160, yP); c.lineTo(sx + 100, yP + hP); c.lineTo(sx, yP + hP); c.fill(); c.restore(); } }
  // ---- ligne Carrière (ouvre la carte des niveaux) ----
  let pays = '';
  try { const r = lastCountry(); pays = r === 'fr' ? 'France' : RTHEME[r].name; pays = pays.charAt(0) + pays.slice(1).toLowerCase(); } catch (er) {}
  const st = String(totalStars());
  const lab = `${en ? 'Career' : 'Carrière'}${pays ? ' ' + tr(pays) : ''} · ${en ? 'level' : 'niveau'} ${cur} / 50 · ${tr(trancheName(trancheOf(cur)))}`;
  // bouton bien visible (retours joueurs : on ne trouvait pas la carrière sur téléphone)
  const big = en ? 'CHOOSE A LEVEL' : 'CHOISIR UN NIVEAU', small = `${en ? 'Career' : 'Carrière'}${pays ? ' ' + tr(pays) : ''} · ${en ? 'lvl' : 'niv.'} ${cur}/50`;
  c.font = '900 30px Inter'; const bwT = c.measureText(big).width; c.font = '800 22px Inter'; const swT = c.measureText(small).width + c.measureText(st).width + 60;
  const wS = Math.max(640, bwT + swT + 170), xS = 960 - wS / 2, hS = 68, yB = yS - 6;
  const hv = hov(xS, yB, wS, hS); rr(xS, yB, wS, hS, hS / 2); c.fillStyle = hv ? '#3a7bea' : '#2f6fd1'; c.fill(); rr(xS, yB, wS, hS, hS / 2); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.stroke();
  rr(xS + 4, yB + 4, wS - 8, hS / 2 - 4, hS / 2 - 4); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
  txt('🗺️', xS + 44, yB + 45, '#fff', 30, 900, 'center'); txt(big, xS + 78, yB + 45, '#fff', 30, 900);
  const sx = xS + 78 + bwT + 26; rr(sx - 12, yB + 14, wS - (sx - xS) - 50, hS - 28, (hS - 28) / 2); c.fillStyle = 'rgba(8,20,60,.35)'; c.fill();
  txt(small, sx + 4, yB + 42, '#dbe7ff', 22, 800); c.font = '800 22px Inter'; const sw2 = c.measureText(small).width;
  icon('star', sx + sw2 + 24, yB + 34, 22, PAL.yellow); txt(st, sx + sw2 + 40, yB + 42, '#fff', 22, 900);
  icon('chev', xS + wS - 30, yB + 34, 26, '#fff');
  G.buttons.push({ id: 'career', x: xS, y: yB, w: wS, h: hS });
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
  const wT = 236, hT = 140, gap = 26, x0 = 960 - (tiles.length * wT + (tiles.length - 1) * gap) / 2;
  tiles.forEach(([id, col, ic, title, badge], i) => {
    const x = x0 + i * (wT + gap), d = relief(x, yD, wT, hT, CARD[col][0], CARD[col][1], RAD, 10), tc = col === 'gold' ? '#2a1a00' : '#fff';
    rr(x + wT / 2 - 34, yD + 16 + d, 68, 68, 22); c.fillStyle = col === 'gold' ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.2)'; c.fill();
    icon(ic, x + wT / 2, yD + 50 + d, 40, tc);
    c.font = `400 30px ${TF}`; const s = Math.min(30, 30 * (wT - 28) / Math.max(1, c.measureText(tr(title)).width));
    if (tc === '#fff') T(title, x + wT / 2, yD + 123 + d, 'rgba(0,0,0,.22)', s, 'center'); T(title, x + wT / 2, yD + 120 + d, tc, s, 'center');
    if (badge) { const pu = 1 + Math.max(0, Math.sin(t * 4)) * .07; c.font = '900 20px Inter'; const bw = c.measureText(tr(badge)).width + 28, bx = x + wT - 10 - bw / 2, by = yD + d - 4;
      c.save(); c.translate(bx, by); c.scale(pu, pu); withShadow('rgba(224,57,43,.5)', 12, 0, 3, () => { rr(-bw / 2, -18, bw, 36, 18); c.fillStyle = '#e0392b'; c.fill(); }); rr(-bw / 2, -18, bw, 36, 18); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); txt(badge, 0, 7, '#fff', 20, 900, 'center'); c.restore(); }
    G.buttons.push({ id, x, y: yD, w: wT, h: hT + 10 });
  });
  menuSide();
  if (DEMO) txt('Mode démo : scores et duels restent sur cet appareil', 960, 1066, '#ffb36b', 18, 700, 'center');
  return true;
}

// ---- colonne d'icônes rondes à gauche (style Brawl Stars) : Missions, Amis, Ma ville, Installer ----
if (MENU_A) { missionChip = function () {}; amisChip = function () {}; }
function sideBadge(x, y, lab, col) {
  const pu = 1 + Math.max(0, Math.sin(G.t * 5)) * .1; c.font = '900 20px Inter'; const bw = Math.max(34, c.measureText(lab).width + 20);
  c.save(); c.translate(x, y); c.scale(pu, pu); withShadow('rgba(224,57,43,.55)', 12, 0, 3, () => { rr(-bw / 2, -17, bw, 34, 17); c.fillStyle = col || '#e0392b'; c.fill(); }); rr(-bw / 2, -17, bw, 34, 17); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); txt(lab, 0, 7, col === '#ffb300' ? '#2a1a00' : '#fff', 20, 900, 'center'); c.restore();
}
function menuSide() {
  const en = save.lang === 'en', items = [];
  try { const M = missionsToday(), done = M.list.filter(m => m.claimed).length, rd = missionsReady();
    items.push(['missions', en ? 'Missions' : 'Missions', (x, y) => {
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 30, 0, 7); c.stroke();
      if (done) { c.strokeStyle = '#3cf29b'; c.beginPath(); c.arc(x, y, 30, -Math.PI / 2, -Math.PI / 2 + done / 3 * Math.PI * 2); c.stroke(); }
      rr(x - 12, y - 15, 24, 31, 4); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); fillR(x - 6, y - 19, 12, 7, '#fff'); fillR(x - 7, y - 4, 14, 3, '#fff'); fillR(x - 7, y + 4, 10, 3, '#fff');
    }, rd ? [String(rd)] : null, `${done}/3`]); } catch (e) {}
  if (!window.PP_PLATFORM) { let b = null; try { const n = frTotalBadge(), r = typeof refReady === 'function' ? refReady() : 0; b = n ? ['+' + Math.min(99, n)] : r ? ['+' + (r * REF_PRIME), '#ffb300'] : null; } catch (e) {}
    items.push(['friends', en ? 'Friends' : 'Amis', (x, y) => { [[-11, 0, '#ffc21a'], [11, 4, '#6fb1ff']].forEach(([dx, dy, col]) => { ell(x + dx, y - 9 + dy, 9, 9, col); c.fillStyle = col; c.beginPath(); c.ellipse(x + dx, y + 15 + dy, 14, 10, 0, Math.PI, 0); c.fill(); }); }, b, null]); }
  try { if (!VI.cnt || G.t - VI.cnt.t > 1 || G.t < VI.cnt.t) { const A = viAll(); VI.cnt = { t: G.t, n: VREG.reduce((a, r) => a + A[r].filter(d => d.st === 'd').length, 0) }; }
    const nb = (save.villeNew || []).length;
    items.push(['ville', en ? 'My city' : 'Ma ville', (x, y) => icon('build', x, y, 38, PAL.yellow), nb ? ['+' + nb] : null, null]); } catch (e) {}
  try { if (!window.PP_PLATFORM && canInstall()) items.push(['pwaInstall', en ? 'Install' : 'Installer', (x, y) => { rr(x - 12, y - 20, 24, 40, 6); c.strokeStyle = '#ffc21a'; c.lineWidth = 3.5; c.stroke(); ln(x, y - 10, x, y + 8, '#ffc21a', 3.5); ln(x - 7, y + 1, x, y + 8, '#ffc21a', 3.5); ln(x + 7, y + 1, x, y + 8, '#ffc21a', 3.5); }, null, null]); } catch (e) {}
  const R = 50, cx = 104, y0 = 320, step = 160;
  items.forEach(([id, lab, draw, badge, small], i) => {
    const cy = y0 + i * step, hv = hov(cx - R, cy - R, 2 * R, 2 * R + 34);
    withShadow('rgba(0,0,0,.4)', 24, 0, 8, () => { c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = PAL.panel; c.fill(); });
    c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = lg(0, cy - R, 0, cy + R, [[0, hv ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.09)'], [1, 'rgba(255,255,255,0)']]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R - 1, 0, 7); c.stroke();
    draw(cx, cy);
    txt(lab, cx, cy + R + 30, '#fff', 22, 900, 'center');
    if (badge) sideBadge(cx + R - 8, cy - R + 8, badge[0], badge[1]);
    G.buttons.unshift({ id, x: cx - R, y: cy - R, w: 2 * R, h: 2 * R + 40 });
  });
}
// ---- suivi anonyme des clics du menu (table track, ev = 'menu', lvl = n° du bouton) ----
const MENU_IDS = { play: 1, career: 2, noelOpen: 3, hwOpen: 3, catEpreuves: 4, catDefis: 5, garage: 6, shop: 7, board: 8, missions: 9, friends: 10, ville: 11, pwaInstall: 12, crate: 13, account: 14, accNew: 15, settings: 16, tgSound: 17 };
const MQ = [];
act = (prev => function (id) {
  try { if (G.screen === 'title' && !MO && MENU_IDS[id] && !(typeof MI !== 'undefined' && MI.open)) MQ.push(MENU_IDS[id]); } catch (e) {}
  return prev.apply(this, arguments);
})(act);
(function () {
  const C = window.PP_CONFIG || {}; if (!C.url || !C.key || (typeof DEMO !== 'undefined' && DEMO)) return;
  const send = keep => { if (!MQ.length) return; let did = null, src = 'direct'; try { did = localStorage.getItem('pp_did'); src = localStorage.getItem('pp_src') || 'direct'; } catch (e) {} if (!did) return;
    const body = JSON.stringify(MQ.splice(0, MQ.length).map(n => ({ did, src, ev: 'menu', reg: 'fr', lvl: n, mode: 'menu' })));
    try { fetch(C.url + '/rest/v1/track', { method: 'POST', keepalive: !!keep, headers: { apikey: C.key, Authorization: 'Bearer ' + C.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body }).catch(() => {}); } catch (e) {} };
  setInterval(send, 20000); document.addEventListener('visibilitychange', () => { if (document.hidden) send(true); }); addEventListener('pagehide', () => send(true));
})();
