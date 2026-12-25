// =====================================================================
//  PILE POIL — GRUES 2.0
//  1. Raretés + POUVOIR unique par grue (1 fois par chantier) + bonus passif
//  2. Améliorations de 1 à 10, visibles sur la grue (feux, drapeau, flèche dorée)
//  3. Nouvelles grues légendaire / épique : Cathédrale et Néon (Pass Chantier)
//  4. Grutiers à talents (collection)
//  5. Renforts en jeu : Ralenti, Viseur, Aimant (+ offert après 3 échecs)
//  6. Pass Chantier : 30 paliers, ligne gratuite + ligne Or
//  7. Garage, boutique et accueil refaits pour mettre tout ça en avant
//  Duels, défis du jour et survie restent à armes égales (aucun pouvoir, aucun renfort).
// =====================================================================
const G2 = { st: 'une', pp: 0, from: 'title', flash: null };
const g2Can = () => (isCareer() || !!G.noelRun || !!G.hwRun) && G.mode !== 'live';
const g2Lang = () => save.lang === 'en';
const g2Unlocked = () => (save.maxLevel || 1) >= 4 || !!G.noelRun || !!G.hwRun;   // débloqué au niveau 4 : le début reste simple

// ---------- 1. raretés ----------
const RAR = {
  C: { n: 'COMMUNE', en: 'COMMON', col: '#8a9bc4' }, R: { n: 'RARE', en: 'RARE', col: '#4f9bff' },
  E: { n: 'ÉPIQUE', en: 'EPIC', col: '#a66bff' }, L: { n: 'LÉGENDAIRE', en: 'LEGENDARY', col: '#ffa51f' },
};
const CR_RAR = { elements: 'C', treillis: 'C', automontante: 'R', flattop: 'R', telescopique: 'R', xxl: 'E', superlift: 'E', neon: 'E', cathedrale: 'L' };

// pouvoirs (effets : prec = zone parfait, still = fige le balancement, calm = coupe le vent, slow = ralenti, turbo = chariot rapide, aim = laser)
const POWERS = {
  reglage: { n: 'Réglage fin', em: '📐', d: 'Zone « parfait » +60 % pour ce chantier', fx: { prec: 1 } },
  stabil: { n: 'Lest express', em: '🪨', d: 'Fige le balancement pendant 3 s', fx: { still: 3 } },
  turbo: { n: 'Coup de frein', em: '⚡', d: 'Le balayage ralentit fort pendant 3 s : visée facile', fx: { turbo: 3 } },
  ancrage: { n: 'Ancrage', em: '⚓', d: 'Coupe le vent pendant 4 s', fx: { calm: 4 } },
  visee: { n: 'Visée laser', em: '🔴', d: 'Laser de visée 3 s pour ce lancer', fx: { aim: 3 } },
  contrepoids: { n: 'Main lourde', em: '🏋️', d: 'Ralenti 3 s et charge figée 2 s', fx: { slow: 3, still: 2 } },
  cloche: { n: 'Coup de cloche', em: '🔔', d: 'Fige la charge et coupe le vent 3 s, avec un éclair de visée', fx: { still: 3, calm: 3, aim: 1 } },
  neon: { n: 'Vision néon', em: '💡', d: 'Laser de visée 2,5 s pour ce lancer', fx: { aim: 2.5 } },
};
const CR_POW = { elements: 'reglage', treillis: 'reglage', automontante: 'stabil', flattop: 'turbo', xxl: 'ancrage', telescopique: 'visee', superlift: 'contrepoids', cathedrale: 'cloche', neon: 'neon' };

// nouvelles grues (dessin : grue à montage par éléments + décor propre)
CRANES.tower.push(
  { id: 'neon', name: 'Grue Néon de nuit', st: [4.5, 3.5, 3.5], req: 1, price: 0, pass: 'neon',
    desc: 'Structure noire entièrement soulignée de néons roses, cyan et violets. Faite pour les chantiers de nuit : le pouvoir allume un laser de visée pendant 2,5 s.' },
  { id: 'cathedrale', name: 'Grue Cathédrale', st: [4, 4.5, 4], req: 1, price: 0, pass: 'cathedrale',
    desc: 'Pilier gothique aux vitraux, flèche en arcades dorées, rosace et lanterne, en hommage à la cathédrale de Rouen. La grue la plus complète du jeu : son coup de cloche fige la charge, coupe le vent et éclaire la visée.' });
Object.assign(CR_CAP, { neon: 18, cathedrale: 24 });
Object.assign(CR_SIG, { neon: 'Vive et précise, reine des chantiers de nuit', cathedrale: 'Légendaire : stable, précise, presque insensible au vent' });
const SK_PASS = [
  { id: 'or', name: 'Or massif', col: '#e8b923', dark: '#8f6a08', trolley: '#2b2f36', price: 0, shop: 1, pass: 1 },
  { id: 'givre', name: 'Givre', col: '#bfefff', dark: '#4a8fb0', trolley: '#e9edf2', price: 0, shop: 1, pass: 1 },
];
SK_PASS.push(
  { id: 'vitrail', name: 'Vitrail de Rouen', col: '#3a5bb0', dark: '#16224a', trolley: '#d9a92a', price: 0, shop: 1, pass: 1 },
  { id: 'guirlandes', name: 'Guirlandes de Noël', col: '#c8323c', dark: '#5a1014', trolley: '#f2f2f2', price: 0, shop: 1, pass: 1 },
  { id: 'nuit', name: 'Nuit étoilée', col: '#34408c', dark: '#141a44', trolley: '#e8e8f0', price: 0, shop: 1, pass: 1 });
SK_PASS.forEach(s => { if (!SKINS.find(k => k.id === s.id)) SKINS.push(s); });
const CR_LOOK = { cathedrale: { col: '#e2b84a', dark: '#7a5a12', trolley: '#7a1d2a' }, neon: { col: '#2a2f45', dark: '#141826', trolley: '#ff3fb4' } };

// ---------- 2. améliorations 1 → 10 ----------
const G2_MAX = 10, G2_COST = [100, 140, 190, 250, 320, 400, 490, 590, 700, 820];
if (!save.g2) { save.g2 = { v: 1 }; for (const k in save.clvl || {}) save.clvl[k] = Math.min(G2_MAX, (save.clvl[k] || 0) * 3); writeSave(save); }
save.inv = save.inv || { ralenti: 1, viseur: 1, aimant: 1 };
save.grutiers = save.grutiers || ['leo']; save.grutier = save.grutier || 'leo';
statsOf = function (slot, id) { const m = modelOf(slot, id), lv = (save.clvl || {})[id] || 0; return m.st.map(v => v + lv * .105); };
crCap = function (slot, id) { const lv = (save.clvl || {})[id] || 0; return (CR_CAP[id] || 6) * (1 + .036 * lv); };
upgCost = function (slot, id) { const lv = save.clvl[id] || 0; if (lv >= G2_MAX) return 0; const t = Math.max(0, tierOf(slot, id)); return Math.round(G2_COST[lv] * (1 + Math.min(t, 4) * .35) / 10) * 10; };
const crLv = id => (save.clvl || {})[id] || 0;

// ---------- 3. dessin : peinture propre aux grues spéciales + marques de niveau ----------
let G2_TOWER = null;
craneSkin = (prev => function () { const sk = prev(); if (G2_TOWER && CR_LOOK[G2_TOWER] && sk.id === 'jaune') return Object.assign({}, sk, CR_LOOK[G2_TOWER]); return sk; })(craneSkin);
towerStatic = (prev => function (night) {
  const id = save.crane.tower; G2_TOWER = id;
  try { prev(night); } finally { G2_TOWER = null; }
  try { g2Decor(id, night); } catch (e) {}
  try { g2SkinDecor(save.skin, night); } catch (e) {}
})(towerStatic);
function g2Decor(id, night) {
  const mx = TOWER.mx, jt = TOWER.jt, [bx, by] = towerBeaconPos(), lv = crLv(id), jr = towerJibEnd();
  if (id === 'cathedrale') { try { g2Gothic(mx, jt, jr, night); } catch (e) {}
    // flèche gothique dorée + lanterne de rosace
    c.save(); c.fillStyle = lg(bx - 26, 0, bx + 26, 0, [[0, '#a8780c'], [.5, '#ffe27a'], [1, '#a8780c']]);
    c.beginPath(); c.moveTo(bx - 22, by + 8); c.lineTo(bx, by - 60); c.lineTo(bx + 22, by + 8); c.closePath(); c.fill();
    for (let k = 0; k < 3; k++) { const yy = by - 4 - k * 18, w = 17 - k * 5; fillR(bx - w, yy, w * 2, 3, '#7a5506'); }
    withShadow('rgba(255,200,80,.9)', night ? 40 : 22, 0, 0, () => { ell(bx, by - 18, 11, 11, '#fff1b0'); });
    c.strokeStyle = '#7a5506'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by - 18, 11, 0, 7); c.moveTo(bx - 11, by - 18); c.lineTo(bx + 11, by - 18); c.moveTo(bx, by - 29); c.lineTo(bx, by - 7); c.stroke();
    ell(bx, by - 62, 4, 4, '#ffe27a'); c.restore();
    // liseré doré sous la flèche
    c.save(); c.globalAlpha = night ? .9 : .55; c.strokeStyle = '#ffe27a'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx + 70, jt + 40); c.lineTo(jr - 20, jt + 40); c.stroke(); c.restore();
  }
  if (id === 'neon') { try { g2NeonFrame(mx, jt, jr, night); } catch (e) {}
    c.save(); c.lineCap = 'round';
    [[jt + 3, '#ff3fb4'], [jt + 38, '#3fe8ff']].forEach(([y, col]) => { withShadow(col, night ? 26 : 14, 0, 0, () => { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(mx + 70, y); c.lineTo(jr - 16, y); c.stroke(); }); });
    withShadow('#ff3fb4', 20, 0, 0, () => { c.strokeStyle = '#ff3fb4'; c.lineWidth = 4; c.beginPath(); c.moveTo(mx + 12, GY - 20); c.lineTo(mx + 12, jt + 50); c.stroke(); });
    withShadow('#3fe8ff', 20, 0, 0, () => { c.strokeStyle = '#3fe8ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(mx + 58, GY - 20); c.lineTo(mx + 58, jt + 50); c.stroke(); });
    c.restore();
  }
  // marques de niveau (toutes les grues à tour)
  if (lv >= 4) for (let x = mx + 140; x < jr - 40; x += 180) { withShadow('rgba(255,210,90,.9)', night ? 16 : 6, 0, 0, () => ell(x, jt - 3, 5, 5, night ? '#ffe9a8' : '#ffcf4a')); }
  if (lv >= 7) { const fx = bx, fy = by - (id === 'cathedrale' ? 64 : 6); ln(fx, fy, fx, fy - 46, '#2b2f36', 3); c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(fx, fy - 46); c.quadraticCurveTo(fx + 22, fy - 44, fx + 40, fy - 36); c.lineTo(fx, fy - 26); c.fill(); }
  if (lv >= 10) { withShadow('rgba(255,215,80,1)', 30, 0, 0, () => { c.fillStyle = '#ffd447'; star5(jr - 30, jt + 20, 16); }); }
}
function star5(x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fill(); }

// ---------- 4. grutiers ----------
const GRUTIERS = [
  { id: 'leo', n: 'Léo', r: 'C', t: 'Motivé', d: '+10 % d\'XP de Pass', how: 'Offert', skin: '#e3ae86', helm: '#f3f5f7', vest: '#ff7a1a' },
  { id: 'lucie', n: 'Lucie', r: 'R', t: 'Œil de vent', d: 'Vent −70 % et rafales −80 %', price: 1500, skin: '#c98d6b', helm: '#ffd21a', vest: '#2f6fd1', hair: '#3a2416', long: 1 },
  { id: 'momo', n: 'Momo', r: 'R', t: 'Main sûre', d: 'Balancement −60 %', price: 1500, pass: 'f10', skin: '#8a5a3c', helm: '#3cf29b', vest: '#1f3a5f' },
  { id: 'chef', n: 'Le Chef', r: 'E', t: 'Coup d\'œil', d: 'Zone « parfait » +80 %, pose bien plus tolérante', pass: 'g10', skin: '#e8b48f', helm: '#2f6fd1', vest: '#ffd21a', glasses: 1 },
  { id: 'nadia', n: 'Nadia', r: 'E', t: 'Double tour', d: 'Pouvoir de la grue utilisable 2 fois', pass: 'g20', skin: '#b07a55', helm: '#ff3fb4', vest: '#2a2650', hair: '#120c0a', long: 1 },
  { id: 'marcel', n: 'Pépé Marcel', r: 'L', t: 'Vieux briscard', d: '+1 vie à chaque checkpoint', pass: 'g30', skin: '#f0c4a0', helm: '#e8b923', vest: '#7a1d2a', mous: 1 },
];
const grOf = id => GRUTIERS.find(g => g.id === id) || GRUTIERS[0];
const grEq = id => save.grutier === id && save.grutiers.includes(id);
function grPortrait(g, x, y, s, dim) {
  c.save(); c.translate(x, y); c.scale(s, s); if (dim) c.globalAlpha = .45;
  if (g.long) { c.fillStyle = g.hair; c.beginPath(); c.ellipse(0, 10, 34, 40, 0, 0, 7); c.fill(); }
  c.fillStyle = g.vest; c.beginPath(); c.ellipse(0, 78, 52, 34, 0, Math.PI, 0); c.fill(); fillR(-52, 74, 104, 10, g.vest);
  fillR(-40, 58, 80, 7, 'rgba(255,255,255,.85)');
  ell(0, 8, 30, 34, g.skin);
  ell(-10, 8, 3.5, 4.5, '#1a1410'); ell(10, 8, 3.5, 4.5, '#1a1410');
  c.strokeStyle = '#7a3b2a'; c.lineWidth = 3; c.beginPath(); c.arc(0, 18, 9, .2, Math.PI - .2); c.stroke();
  if (g.mous) { c.fillStyle = '#e8e8e8'; c.beginPath(); c.ellipse(-8, 16, 10, 5, .2, 0, 7); c.ellipse(8, 16, 10, 5, -.2, 0, 7); c.fill(); }
  if (g.glasses) { c.strokeStyle = '#1a1410'; c.lineWidth = 3; c.strokeRect(-19, 2, 15, 11); c.strokeRect(4, 2, 15, 11); ln(-4, 7, 4, 7, '#1a1410', 3); }
  c.fillStyle = g.helm; c.beginPath(); c.ellipse(0, -14, 34, 26, 0, Math.PI, 0); c.fill(); fillR(-40, -16, 80, 8, g.helm);
  fillR(-3, -40, 6, 22, 'rgba(0,0,0,.15)');
  c.restore();
}
gotoCheckpointScreen = (prev => function (n) { const rp = G.replay; prev(n); try { if (!rp && isCareer() && grEq('marcel')) G.lives += 1; } catch (e) {} })(gotoCheckpointScreen);

// ---------- 5 & 6. pouvoirs et renforts en jeu ----------
const RENF = [
  { id: 'ralenti', n: 'Ralenti', em: '⏱️', col: '#3f8cff', d: 'Tout ralentit pendant 4 s', key: '1', fx: { slow: 4 }, p: [120, 500, 1350] },
  { id: 'viseur', n: 'Viseur', em: '🎯', col: '#17b56b', d: 'Laser de visée 6 s pour ce lancer', key: '2', fx: { aim: 6 }, p: [150, 600, 1600] },
  { id: 'aimant', n: 'Aimant', em: '🧲', col: '#ff7a2f', d: 'Attire la charge vers la fouille', key: '3', fx: { mag: 1 }, p: [200, 800, 2100] },
];
const PACK_Q = [1, 5, 15];
function g2(lvl) { return lvl.g2 || (lvl.g2 = { t: {}, used: {}, pw: 0, aim: false, mag: false, prec: false }); }
function g2Pow(lvl) { const sl = slotOfLevel(lvl.C), id = save.crane[sl]; return { id, p: POWERS[CR_POW[id] || 'reglage'] }; }
function g2PowMax() { return grEq('nadia') ? 2 : 1; }
function g2Apply(lvl, fx) {
  const f = g2(lvl);
  if (fx.prec && !f.prec) { f.prec = true; lvl.perfK = (lvl.perfK || .3) * 1.6; lvl.tolK = (lvl.tolK || 1) * 1.15; }
  if (fx.aim) { f.aim = true; lvl.lzBat = Math.max(lvl.lzBat || 0, fx.aim); }
  if (fx.mag) f.mag = true;
  if (fx.turbo && !(f.t.turbo > 0)) { f.tb = { m: lvl.manK || 1, s: lvl.cr ? lvl.cr.speedK : 1 }; if (lvl.cr) lvl.cr.speedK *= .35; }
  if (fx.calm && !(f.t.calm > 0)) { f.w0 = { w: lvl.C.wind, wb: lvl.windBase, g: lvl.gust }; lvl.C.wind = 0; if (lvl.windBase !== undefined) lvl.windBase = 0; lvl.gust = null; }
  if (fx.slow && !(f.t.slow > 0)) { f.gk = lvl.gaugeK || 1; lvl.gaugeK = f.gk * .45; }
  ['still', 'calm', 'slow', 'turbo'].forEach(k => { if (fx[k]) f.t[k] = Math.max(f.t[k] || 0, fx[k]); });
}
function g2Tick(lvl, dt) {
  const f = lvl.g2; if (!f) return;
  for (const k in f.t) if (f.t[k] > 0) {
    f.t[k] -= dt; if (f.t[k] > 0) continue; f.t[k] = 0;
    if (k === 'calm' && f.w0) { lvl.C.wind = f.w0.w; if (f.w0.wb !== undefined) lvl.windBase = f.w0.wb; lvl.gust = f.w0.g; f.w0 = null; }
    if (k === 'slow') lvl.gaugeK = f.gk || 1;
    if (k === 'turbo' && f.tb) { lvl.manK = f.tb.m; if (lvl.cr) lvl.cr.speedK = f.tb.s; f.tb = null; }
  }
}
const g2Slow = lvl => lvl.g2 && lvl.g2.t.slow > 0 ? .45 : 1;
updateCrane = (prev => function (lvl, dt) { if (lvl && lvl.g2) { g2Tick(lvl, dt); if (lvl.g2.t.calm > 0) { const r = prev(lvl, dt * g2Slow(lvl)); lvl.C.wind = 0; return r; } } return prev(lvl, lvl && lvl.g2 ? dt * g2Slow(lvl) : dt); })(updateCrane);
updatePendulum = (prev => function (lvl, dt) {
  const f = lvl.g2; if (!f) return prev(lvl, dt);
  if (f.t.calm > 0) lvl.C.wind = 0;
  prev(lvl, dt * g2Slow(lvl));
  if (f.t.still > 0) { lvl.om *= Math.exp(-7 * dt); lvl.th *= Math.exp(-4.5 * dt); }
})(updatePendulum);
updateFlight = (prev => function (lvl, dt) {
  const f = lvl.g2; if (!f) return prev(lvl, dt);
  if (f.t.calm > 0) lvl.C.wind = 0;
  const r = prev(lvl, dt * g2Slow(lvl)); if (f.t.calm > 0) lvl.C.wind = 0;
  const fl = lvl.fly; if (f.mag && fl && lvl.target) {   // l'aimant corrige la trajectoire, mais pas tout (360 px/s max)
    const tx = lvl.target.x + lvl.target.w / 2, ttg = Math.max(.12, (GY - fl.y) / Math.max(260, fl.vy)), want = (tx - fl.x) / ttg;
    const dv = clamp(want - fl.vx, -900, 900) * Math.min(1, 2.4 * dt), room = 450 - (f.magV || 0), use = clamp(dv, -room, room);
    if (room > 0) { fl.vx += use; f.magV = (f.magV || 0) + Math.abs(use); }
  }
  return r;
})(updateFlight);
laserOn = (prev => function () { return prev() || !!(L && L.g2 && L.g2.aim && G.screen === 'play'); })(laserOn);

function g2Use(kind) {
  const lvl = L; if (!lvl || G.screen !== 'play' || G.paused || MO || !g2Can() || lvl.C.t === 5 || G.tuto || !g2Unlocked()) return;
  const f = g2(lvl);
  if (kind === 'pow') {
    if (lvl.phase !== 'hang' || f.pw >= g2PowMax()) return;
    const { id, p } = g2Pow(lvl); f.pw++; g2Apply(lvl, p.fx);
    G2.flash = { t: G.t, s: `${p.em} ${p.n.toUpperCase()} !`, col: '#ffe27a' };
    try { if (id === 'cathedrale') { tone(1046, .5, 'sine', .06); tone(1568, .7, 'sine', .04, .05); } else { tone(880, .12, 'triangle', .05); tone(1318, .18, 'triangle', .04, .08); } } catch (e) {}
    return;
  }
  const R = RENF.find(r => r.id === kind); if (!R) return;
  if (f.used[kind]) return;
  if (kind !== 'aimant' && lvl.phase !== 'hang') return;
  if (kind === 'aimant' && !(lvl.phase === 'hang' || lvl.phase === 'fly')) return;
  if (!((save.inv || {})[kind] > 0)) { toast(`Plus de ${R.n} : boutique › Renforts`, '#ffb36b'); return; }
  save.inv[kind]--; writeSave(save); f.used[kind] = true; g2Apply(lvl, R.fx);
  G2.flash = { t: G.t, s: `${R.em} ${R.n.toUpperCase()}`, col: R.col }; try { tone(1180, .1, 'square', .03); } catch (e) {}
}
addEventListener('keydown', e => {
  if (G.screen !== 'play' || !L || MO) return; const k = e.key.toLowerCase();
  if (k === 'p' || k === 'e') { g2Use('pow'); return; }
  const R = RENF.find(r => r.key === k); if (R) g2Use(R.id);
});
act = (prev => function (id) { if (id.startsWith('g2u_')) { g2Use(id.slice(4)); return; } return prev(id); })(act);

// barre d'actions en jeu (pouvoir + 3 renforts) — boutons précalculés (ombres et émojis coûtent cher à chaque image)
const G2_SPR = new Map();
function g2Sprite(it, cell, badge, act2) {
  const key = [it.k, it.em, cell, badge, !!it.ok, act2, it.lab].join('|'); let k = G2_SPR.get(key); if (k) return k;
  if (G2_SPR.size > 80) G2_SPR.clear();
  k = document.createElement('canvas'); k.width = cell + 60; k.height = cell + 60;
  onCanvas(k, () => { c.translate(30, 30); const cx = cell / 2, cy = cell / 2, R = it.big ? cell / 2 : 22;
    c.globalAlpha = it.ok || act2 ? 1 : .45;
    withShadow(it.ok && it.big ? 'rgba(255,190,40,.85)' : 'rgba(0,0,0,.45)', it.ok && it.big ? 24 : 10, 0, 4, () => { rr(0, 0, cell, cell, R); c.fillStyle = it.big ? rg(cx, cy - 10, 6, cell * .7, [[0, '#fff3c0'], [.55, '#ffb300'], [1, '#b36b00']]) : it.col; c.fill(); });
    rr(0, 0, cell, cell, R); c.strokeStyle = act2 ? '#3cf29b' : 'rgba(255,255,255,.55)'; c.lineWidth = act2 ? 5 : 2.5; c.stroke();
    c.font = `${Math.round(cell * .5)}px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(it.em, cx, cy + 2); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.globalAlpha = 1;
    if (badge) { rr(cell - 34, -10, 44, 26, 13); c.fillStyle = '#0b1020'; c.fill(); txt(badge, cell - 12, 9, '#fff', 16, 900, 'center'); }
    if (it.lab) { rr(-6, cell - 20, 26, 26, 8); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); txt(it.lab, 7, cell - 1, '#121a2c', 16, 900, 'center'); }
  });
  G2_SPR.set(key, k); return k;
}
function g2Bar(lvl) {
  if (!g2Can() || !lvl || lvl.C.t === 5 || G.paused || lvl.phase === 'done' || G.tuto || !g2Unlocked()) return;
  if (!save.g2seen) { save.g2seen = 1; writeSave(save); setTimeout(() => toast(TOUCH ? 'Nouveau : le pouvoir de ta grue (bouton doré) et tes renforts !' : 'Nouveau : touche P = pouvoir de ta grue · 1 2 3 = renforts', '#ffd447'), 600); }
  const f = g2(lvl), ph = lvl.phase, touch = TOUCH, k = touch ? (window.CROP || 0) : 0;
  const cell = touch ? 100 : 74, gap = 10, x0 = touch ? 1880 - 2 * cell - gap : 40, y0 = (touch ? 236 : 330) + k;
  const { id, p } = g2Pow(lvl), pwLeft = g2PowMax() - f.pw, pwOk = ph === 'hang' && pwLeft > 0;
  const items = [{ k: 'pow', em: p.em, col: '#ffb300', ok: pwOk, n: pwLeft, lab: touch ? '' : 'P', big: 1 }].concat(RENF.map(r => ({ k: r.id, em: r.em, col: r.col, n: (save.inv || {})[r.id] || 0, ok: !f.used[r.id] && ((save.inv || {})[r.id] || 0) > 0 && (r.id === 'aimant' ? (ph === 'hang' || ph === 'fly') : ph === 'hang'), on: f.used[r.id], lab: touch ? '' : r.key })));
  items.forEach((it, i) => {
    const x = x0 + (i % 2) * (cell + gap), y = y0 + Math.floor(i / 2) * (cell + gap), act2 = it.k === 'pow' ? !!(lvl.g2 && (lvl.g2.t.still > 0 || lvl.g2.t.calm > 0 || lvl.g2.t.turbo > 0 || lvl.g2.t.slow > 0 || lvl.g2.prec || lvl.g2.aim)) : !!it.on;
    const badge = it.k === 'pow' ? (pwLeft > 1 ? '×' + pwLeft : '') : '×' + it.n, spr = g2Sprite(it, cell, badge, act2);
    c.drawImage(spr, x - 30, y - 30);
    G.buttons.unshift({ id: 'g2u_' + it.k, x: x - 6, y: y - 6, w: cell + 12, h: cell + 12 });
  });
  if (!touch) { const t = `${p.n}`; txt(t, x0, y0 + 2 * cell + gap + 30, '#ffe27a', 17, 900); }
  // annonce du pouvoir / renfort
  const F = G2.flash; if (F && G.t - F.t < 1.4) { const a = 1 - Math.max(0, G.t - F.t - 1) / .4, s = 1 + .15 * Math.max(0, .25 - (G.t - F.t)) * 4; c.save(); c.globalAlpha = a; c.translate(960, 330 + k); c.scale(s, s); T(F.s, 0, 0, F.col, 70, 'center'); c.restore(); }
}
hud = (prev => function (lvl) { prev(lvl); try { if (G.screen === 'play') g2Bar(lvl); } catch (e) {} })(hud);

// renfort offert après 3 échecs au même niveau (une fois par niveau)
startLevel = (prev => function (n) {
  prev(n);
  try { if (isCareer() && !G.replay && typeof helpKey === 'function') { const k = helpKey(n), fails = ((save.helpF || {})[k]) || 0; save.g2free = save.g2free || {};
    if (fails >= 3 && !save.g2free[k]) { save.g2free[k] = 1; save.inv.viseur = (save.inv.viseur || 0) + 1; writeSave(save); setTimeout(() => toast('Renfort offert : Viseur ×1 (touche 2 ou 🎯)', '#3cf29b'), 900); } } } catch (e) {}
})(startLevel);

// talents des grutiers (sur les chantiers où les bonus sont permis)
buildLevel = (prev => function (n) {
  const lvl = prev(n); if (!g2Can() || lvl.C.t === 5) return lvl;
  const g = save.grutier;
  if (g === 'lucie') { lvl.C.wind *= .3; if (lvl.windBase !== undefined) lvl.windBase *= .3; if (lvl.gust) lvl.gust.amp *= .2; }
  if (g === 'momo') { lvl.C.swing *= .4; lvl.th *= .4; }
  if (g === 'chef') { lvl.perfK = (lvl.perfK || .3) * 1.8; lvl.tolK = (lvl.tolK || 1) * 1.35; }
  return lvl;
})(buildLevel);


// ---------- comptes : sauvegardes venues d'une ancienne version (améliorations sur 3) et fusion des nouveautés ----------
function g2Up(o) { if (o && typeof o === 'object' && !o.g2) { o.clvl = o.clvl || {}; for (const k in o.clvl) o.clvl[k] = Math.min(G2_MAX, (o.clvl[k] || 0) * 3); o.g2 = { v: 1 }; } return o; }
mergeSaves = (prev => function (local, remote, baseCoins) {
  g2Up(local); g2Up(remote); const m = prev(local, remote, baseCoins); m.g2 = { v: 1 };
  const li = local.inv || {}, ri = remote.inv || {}; m.inv = {}; RENF.forEach(r => { m.inv[r.id] = Math.max(li[r.id] || 0, ri[r.id] || 0); });
  m.grutiers = [...new Set([...(remote.grutiers || ['leo']), ...(local.grutiers || [])])]; m.grutier = local.grutier || remote.grutier || 'leo';
  const lp = local.pass, rp = remote.pass;
  if (lp || rp) { const a = lp && lp.s === PASS.s ? lp : null, b = rp && rp.s === PASS.s ? rp : null;
    if (a || b) { const x = a || b, y = (a && b) ? b : null; m.pass = { s: PASS.s, xp: Math.max(x.xp || 0, y ? y.xp || 0 : 0), gold: !!(x.gold || (y && y.gold)), cf: [...new Set([...(x.cf || []), ...(y ? y.cf || [] : [])])], cg: [...new Set([...(x.cg || []), ...(y ? y.cg || [] : [])])] }; } }
  m.g2free = Object.assign({}, remote.g2free || {}, local.g2free || {}); m.g2seen = local.g2seen || remote.g2seen;
  m.g2k = [...new Set([...(remote.g2k || []), ...(local.g2k || [])])]; g2KFix(m, false);
  const lc = local.cos || {}, rc = remote.cos || {}; m.cos = { own: [...new Set([...(rc.own || []), ...(lc.own || [])])], eq: Object.assign({}, rc.eq || {}, lc.eq || {}) };
  return m;
})(mergeSaves);
importSave = (prev => function (remote) { g2Up(remote); const r = prev(remote); save.inv = save.inv || { ralenti: 1, viseur: 1, aimant: 1 }; save.grutiers = save.grutiers || ['leo']; save.grutier = save.grutier || 'leo'; if (!save.g2) save.g2 = { v: 1 }; save.g2free = save.g2free || {}; cosS(); g2KFix(save, true); return r; })(importSave);

// ---------- 7. PASS CHANTIER ----------
const PASS = { s: 1, from: '2026-12-17', to: '2027-01-17', tiers: 30, xp: 250, coinsGold: 3500, euros: '3,99 €' };
const PASS_F = [['c', 20], ['r', 'ralenti', 1], ['c', 20], ['r', 'viseur', 1], ['c', 30], ['r', 'aimant', 1], ['c', 30], ['c', 30], ['r', 'ralenti', 1], ['g', 'momo'],
  ['c', 30], ['r', 'viseur', 1], ['c', 40], ['r', 'aimant', 1], ['s', 'givre'], ['c', 40], ['r', 'ralenti', 1], ['c', 40], ['r', 'viseur', 1], ['c', 40],
  ['r', 'aimant', 1], ['c', 50], ['c', 50], ['r', 'ralenti', 1], ['c', 50], ['r', 'viseur', 1], ['c', 50], ['r', 'aimant', 1], ['c', 80], ['r', 'viseur', 3]];
const PASS_G = [['k', 'cathedrale'], ['c', 150], ['r', 'ralenti', 3], ['s', 'or'], ['c', 150], ['r', 'viseur', 3], ['c', 200], ['r', 'aimant', 3], ['c', 200], ['g', 'chef'],
  ['c', 200], ['r', 'ralenti', 4], ['c', 200], ['r', 'viseur', 4], ['k', 'neon'], ['c', 250], ['r', 'aimant', 4], ['c', 250], ['r', 'ralenti', 5], ['g', 'nadia'],
  ['r', 'viseur', 5], ['c', 250], ['r', 'aimant', 5], ['c', 300], ['r', 'ralenti', 5], ['c', 300], ['r', 'viseur', 5], ['c', 300], ['r', 'aimant', 5], ['g', 'marcel']];
function passS() { const p = save.pass; if (!p || p.s !== PASS.s) save.pass = { s: PASS.s, xp: 0, gold: false, cf: [], cg: [] }; return save.pass; }
const passTier = () => Math.min(PASS.tiers, Math.floor(passS().xp / PASS.xp));
const passEnded = () => (typeof todayKey === 'function' ? todayKey() : new Date().toISOString().slice(0, 10)) > PASS.to;
function passDays() { return Math.max(0, Math.ceil((new Date(PASS.to + 'T23:59:59+01:00') - Date.now()) / 864e5)); }
function passReady() { const p = passS(), t = passTier(); let n = 0; for (let i = 1; i <= t; i++) { if (!p.cf.includes(i)) n++; if (p.gold && !p.cg.includes(i)) n++; } return n; }
function passAddXp(x) {
  if (passEnded()) return; const p = passS(), t0 = passTier(); p.xp += Math.round(x * (grEq('leo') ? 1.1 : 1) * (p.gold && !p.goldCoins ? 1.2 : 1)); writeSave(save);
  const t1 = passTier(); if (t1 > t0) setTimeout(() => toast(`Pass Chantier : palier ${t1} atteint ! Récompense à récupérer`, '#ffd447'), 1300);
}
finish = (prev => function (lvl, res) {
  let first = false; try { first = isCareer() && !((save.lvl || {})[G.level]); } catch (e) {}
  prev(lvl, res);
  try { if ((res === 'in' || res === 'perfect') && G.mode !== 'live') passAddXp(40 + (res === 'perfect' ? 20 : 0) + (first ? 30 : 0) + (lvl.noel || G.noelRun ? 20 : 0)); } catch (e) {}
})(finish);
function rwLabel(r) {
  if (r[0] === 'c') return [`${r[1].toLocaleString('fr-FR')}`, 'coin'];
  if (r[0] === 'r') { const R = RENF.find(q => q.id === r[1]); return [`${R.n} ×${r[2]}`, R.em]; }
  if (r[0] === 'g') { const g = grOf(r[1]); return [`Grutier ${g.n}`, 'gr']; }
  if (r[0] === 's') { const s = SKINS.find(q => q.id === r[1]); return [`Peinture ${s ? s.name : r[1]}`, '🎨']; }
  if (r[0] === 'k') { const m = CRANES.tower.find(q => q.id === r[1]); return [m.name.replace(/^Grue /, 'Grue '), 'crane']; }
  return ['', ''];
}
function rwGive(r) {
  if (r[0] === 'c') { save.coins += r[1]; }
  if (r[0] === 'r') { save.inv[r[1]] = (save.inv[r[1]] || 0) + r[2]; }
  if (r[0] === 'g' && !save.grutiers.includes(r[1])) save.grutiers.push(r[1]);
  if (r[0] === 's' && !save.skins.includes(r[1])) save.skins.push(r[1]);
  if (r[0] === 'k') { if (!save.owned.includes(r[1])) save.owned.push(r[1]); save.g2k = [...new Set([...(save.g2k || []), r[1]])]; }
}
function passClaim(gold, i, quiet) {
  const p = passS(), arr = gold ? p.cg : p.cf, r = (gold ? PASS_G : PASS_F)[i - 1];
  if (!r || arr.includes(i) || i > passTier() || (gold && !p.gold)) return false;
  arr.push(i); rwGive(r); writeSave(save); const [lab] = rwLabel(r); if (!quiet) { sfx.perfect(); toast(`Récupéré : ${lab}${r[0] === 'c' ? ' pièces' : ''}`, '#ffd447'); }
  if (r[0] === 'k') setTimeout(() => modal({ title: 'NOUVELLE GRUE ! 🏗️', lines: [`${CRANES.tower.find(q => q.id === r[1]).name} rejoint ton parc.`, 'Équipe-la au garage pour utiliser son pouvoir.'], yes: 'AU GARAGE', onYes: () => { GA.tab = 'tower'; act('garage'); GA.view.tower = r[1]; }, no: 'PLUS TARD' }), 500);
  return true;
}
function passGrantGold(viaCoins) { const p = passS(); if (p.gold) return; try { if (!viaCoins) ppTrack('pass_paid', passTier()); } catch (e) {} p.gold = true; if (viaCoins) p.goldCoins = true; else p.xp += 5 * PASS.xp;   // en euros : +5 paliers et +20 % d'XP ; en pièces : le Pass seul
  writeSave(save); CELEB.at = performance.now(); sfx.win(); }
window.passGrantGold = passGrantGold;
purchaseInfo = (prev => function (id) {
  let m;
  if (id === 'g2pass_coins') { if (passS().gold) return null; return { name: 'Pass Chantier Or · Saison 1 (sans les bonus de l\'achat en euros)', price: PASS.coinsGold }; }
  if ((m = id.match(/^g2r_(\w+)_(\d)$/))) { const R = RENF.find(r => r.id === m[1]); if (!R) return null; const q = PACK_Q[+m[2]]; return { name: `Renfort ${R.n} ×${q}`, price: R.p[+m[2]] }; }
  if ((m = id.match(/^g2gr_(\w+)$/))) { const g = grOf(m[1]); if (save.grutiers.includes(g.id) || !g.price) return null; return { name: `Grutier ${g.n} · ${g.t}`, price: g.price }; }
  if ((m = id.match(/^up_(\w+)_(\w+)$/))) { const cost = upgCost(m[1], m[2]); if (!cost) return null; const md = modelOf(m[1], m[2]); return { name: `Amélioration ${(save.clvl[md.id] || 0) + 1}/${G2_MAX} · ${md.name}`, price: cost }; }
  return prev(id);
})(purchaseInfo);
function passPayEuro() {
  const link = SHOP_LINKS.passor;
  if (!SHOP_OPEN || !link || DEMO) return modal({ title: 'PASS OR · ' + PASS.euros, lines: ['Le paiement par carte arrive très bientôt.', `En attendant, le Pass Or s'obtient avec ${PASS.coinsGold.toLocaleString('fr-FR')} pièces.`], yes: 'AVEC MES PIÈCES', onYes: () => act('g2pass_coins'), no: 'PLUS TARD' });
  modal({ title: `PASS CHANTIER OR · ${PASS.euros}`, lines: ['Ligne dorée : Grue Cathédrale, Grue Néon, Pépé Marcel, Le Chef, Nadia,', '22 objets exclusifs · XP +20 % · badge PASS OR visible par tous · +5 paliers', 'Paiement sécurisé par Stripe (carte, Apple Pay, Google Pay).'], yes: 'PAYER ' + PASS.euros, no: 'ANNULER',
    onYes: () => { const u = link + (link.includes('?') ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(save.pid); if (window.top !== window) { const w = window.open(u, '_blank'); if (w) return; } location.href = u; } });
}
act = (prev => function (id) {
  let m;
  if (id === 'g2pass') { sfx.click(); if (G.screen !== 'g2pass') { G2.from = G.screen; try { ppTrack('pass_open', passTier()); } catch (e) {} } G.screen = 'g2pass'; const t = passTier(); G2.pp = Math.max(0, Math.min(PASS.tiers - 7, t - 2)); return; }
  if (id === 'g2back') { sfx.click(); G.screen = ['shop', 'garage'].includes(G2.from) ? G2.from : 'title'; return; }
  if (id === 'g2pl') { sfx.click(); G2.pp = Math.max(0, G2.pp - 6); return; }
  if (id === 'g2pr') { sfx.click(); G2.pp = Math.min(PASS.tiers - 7, G2.pp + 6); return; }
  if (id === 'g2gold') { try { ppTrack('pass_gold', passTier()); } catch (e) {} return passPayEuro(); }
  if ((m = id.match(/^g2c_([fg])_(\d+)$/))) { const gold = m[1] === 'g', i = +m[2]; if (gold && !passS().gold) return passPayEuro(); if (i > passTier()) { sfx.click(); return toast(`Palier ${i} : encore ${((i * PASS.xp) - passS().xp).toLocaleString('fr-FR')} XP`, '#9fd6ff'); } passClaim(gold, i); return; }
  if (id === 'g2claimall') { const t = passTier(), c0 = save.coins; let n = 0; for (let i = 1; i <= t; i++) { if (passClaim(false, i, 1)) n++; if (passS().gold && passClaim(true, i, 1)) n++; } if (!n) sfx.click(); else { sfx.perfect(); toast(`${n} récompense${n > 1 ? 's' : ''} récupérée${n > 1 ? 's' : ''}${save.coins > c0 ? ` · +${(save.coins - c0).toLocaleString('fr-FR')} pièces` : ''}`, '#ffd447'); } return; }
  if (id.startsWith('g2st_')) { sfx.click(); G2.st = id.slice(5); return; }
  if (SH.confirmed) {
    if (id === 'g2pass_coins') { if (passS().gold || save.coins < PASS.coinsGold) return; save.coins -= PASS.coinsGold; passGrantGold(true); try { ppTrack('pass_coins', passTier()); } catch (e) {} toast('Pass Or activé !', '#ffd447'); return; }
    if ((m = id.match(/^g2r_(\w+)_(\d)$/))) { const R = RENF.find(r => r.id === m[1]), pr = R.p[+m[2]]; if (save.coins < pr) return; save.coins -= pr; save.inv[R.id] = (save.inv[R.id] || 0) + PACK_Q[+m[2]]; writeSave(save); sfx.perfect(); toast(`+${PACK_Q[+m[2]]} ${R.n}`, R.col); return; }
    if ((m = id.match(/^g2gr_(\w+)$/))) { const g = grOf(m[1]); if (save.grutiers.includes(g.id) || save.coins < g.price) return; save.coins -= g.price; save.grutiers.push(g.id); save.grutier = g.id; writeSave(save); sfx.perfect(); gaMsg(`${g.n} rejoint ton équipe !`, true); return; }
  }
  if ((m = id.match(/^g2gr_(\w+)$/))) { const g = grOf(m[1]);
    if (save.grutiers.includes(g.id)) { save.grutier = g.id; writeSave(save); sfx.win(); return gaMsg(`${g.n} est aux commandes`, true); }
    if (!g.price) return modal({ title: 'GRUTIER DU PASS CHANTIER', lines: [`${g.n} se débloque au palier ${g.pass.slice(1)} de la ligne ${g.pass[0] === 'g' ? 'Or' : 'gratuite'}.`], yes: 'VOIR LE PASS', onYes: () => act('g2pass'), no: 'OK' });
  }
  if ((m = id.match(/^(?:buy|mv)_tower_(neon|cathedrale)$/)) && id.startsWith('buy_')) { return act('g2pass'); }
  if (id.startsWith('sk_')) { const sk = SKINS.find(s => s.id === id.slice(3)); if (sk && sk.pass && !save.skins.includes(sk.id)) return modal({ title: 'PEINTURE DU PASS CHANTIER', lines: [`${sk.name} se gagne dans le Pass Chantier (saison 1).`], yes: 'VOIR LE PASS', onYes: () => act('g2pass'), no: 'OK' }); }
  const r = prev(id);
  if (/^up_/.test(id) && SH.confirmed) invalidateCrane();
  return r;
})(act);

// ---------- écran PASS ----------
function g2RwIcon(r, x, y, big, dim) {
  const [lab, ic] = rwLabel(r);
  c.save(); if (dim) c.globalAlpha = .55;
  if (ic === 'coin') { coinIcon(x, y - 6, big ? 30 : 24); }
  else if (ic === 'gr') { grPortrait(grOf(r[1]), x, y - 14, big ? .9 : .72); }
  else if (ic === 'crane') { const pv = cranePreview('tower', r[1]); c.drawImage(pv, 0, 40, 1900, 820, x - 120, y - 70, 240, 104); }
  else { c.font = `${big ? 58 : 50}px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ic, x, y - 6); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; }
  c.restore();
  let fs = 19; c.font = `800 ${fs}px Inter`; while (c.measureText(lab).width > 200 && fs > 13) { fs--; c.font = `800 ${fs}px Inter`; }
  txt(lab, x, y + 58, dim ? 'rgba(255,255,255,.6)' : '#fff', fs, 800, 'center');
}
function drawPass() {
  screenBg(); const p = passS(), t = passTier(), en = passEnded();
  button('g2back', 40, 30, 220, 64, '◀ RETOUR', 'rgba(255,255,255,.2)', 'rgba(255,255,255,.1)', '#fff');
  T('PASS CHANTIER', 960, 92, '#fff', 66, 'center'); txt(`SAISON ${PASS.s}`, 960, 128, '#ffd447', 22, 900, 'center');
  coinPill(1500, 34);
  // progression
  rr(60, 160, 1180, 150, 26); c.fillStyle = 'rgba(12,18,32,.86)'; c.fill();
  rr(84, 184, 100, 100, 26); c.fillStyle = lg(0, 184, 0, 284, [[0, '#ffdc55'], [1, '#ff9f1a']]); c.fill(); T(String(t), 134, 255, '#3a2400', 58, 'center');
  txt(en ? 'SAISON TERMINÉE · la saison 2 arrive' : `PALIER ${t} / ${PASS.tiers}  ·  se termine dans ${passDays()} j`, 210, 212, '#cfe0ff', 22, 900);
  const into = t >= PASS.tiers ? 1 : (p.xp - t * PASS.xp) / PASS.xp; rr(210, 230, 1000, 28, 14); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); rr(210, 230, Math.max(28, 1000 * into), 28, 14); c.fillStyle = lg(210, 0, 1210, 0, [[0, '#ffd447'], [1, '#ff8a3d']]); c.fill();
  txt(t >= PASS.tiers ? 'Pass terminé, bravo !' : `${Math.round(into * PASS.xp)} / ${PASS.xp} XP  ·  chantier réussi +40 · Pile Poil +20 · 1er passage +30`, 210, 290, '#9fb7cf', 19, 800);
  // carte Or
  rr(1270, 160, 590, 150, 26); c.fillStyle = lg(1270, 160, 1860, 310, [[0, '#6a35e6'], [1, '#2a1670']]); c.fill();
  if (p.gold) { T('PASS OR ACTIVÉ', 1300, 228, '#ffd447', 44); txt(p.goldCoins ? 'Toute la ligne dorée est à toi' : 'Toute la ligne dorée est à toi · XP du pass +20 %', 1300, 270, '#e3d9ff', 21, 800); }
  else { T('PASS OR', 1300, 214, '#fff', 44); txt(t > 0 ? `${t} récompense${t > 1 ? 's' : ''} Or déjà débloquée${t > 1 ? 's' : ''} : à toi tout de suite` : 'Ligne dorée + 5 paliers tout de suite', 1300, 250, t > 0 ? '#ffe27a' : '#e3d9ff', 19, 800); smallBtnF('g2gold', 1300, 262, 270, 40, PASS.euros, 'go', 24);
    rr(1590, 262, 250, 40, 20); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); coinIcon(1618, 282, 12); txt(PASS.coinsGold.toLocaleString('fr-FR'), 1714, 290, '#ffd447', 22, 900, 'center'); G.buttons.push({ id: 'g2pass_coins', x: 1590, y: 262, w: 250, h: 40 });
    rr(1676, 178, 166, 30, 15); c.fillStyle = '#ffd447'; c.fill(); txt('EN € : +5 PALIERS', 1759, 199, '#2a1a00', 15, 900, 'center'); }
  // piste
  txt('GRATUIT', 60, 470, '#cfe0ff', 22, 900); txt('pour tous', 60, 498, '#8a9bb5', 17, 700);
  txt('PASS OR', 60, 760, '#ffd447', 22, 900); txt('exclusif', 60, 788, '#c9a96a', 17, 700);
  const x0 = 210, cw = 224, gp = 14;
  for (let j = 0; j < 7; j++) {
    const i = G2.pp + j + 1; if (i > PASS.tiers) break; const x = x0 + j * (cw + gp), reach = i <= t;
    // ligne gratuite
    const cf = p.cf.includes(i), rf = PASS_F[i - 1]; rr(x, 350, cw, 240, 22); c.fillStyle = 'rgba(18,26,48,.9)'; c.fill();
    if (reach && !cf) { rr(x, 350, cw, 240, 22); c.strokeStyle = '#ffd447'; c.lineWidth = 4; c.stroke(); }
    g2RwIcon(rf, x + cw / 2, 450, false, cf);
    if (cf) { rr(x + cw / 2 - 80, 548, 160, 32, 16); c.fillStyle = '#11b56b'; c.fill(); txt('✓ RÉCUPÉRÉ', x + cw / 2, 570, '#fff', 16, 900, 'center'); }
    else if (reach) { rr(x + cw / 2 - 80, 548, 160, 32, 16); c.fillStyle = '#ffd447'; c.fill(); txt('RÉCUPÉRER', x + cw / 2, 570, '#3a2400', 16, 900, 'center'); }
    G.buttons.push({ id: `g2c_f_${i}`, x, y: 350, w: cw, h: 240 });
    // numéro du palier
    ell(x + cw / 2, 620, 30, 30, reach ? '#ffd447' : '#2a3358'); T(String(i), x + cw / 2, 633, reach ? '#3a2400' : '#9fb2e8', 32, 'center');
    // ligne Or
    const cg = p.cg.includes(i), rgd = PASS_G[i - 1], lock = !p.gold; rr(x, 655, cw, 260, 22); c.fillStyle = lg(0, 655, 0, 915, [[0, '#5a3a12'], [1, '#2e1d0a']]); c.fill();
    rr(x, 655, cw, 260, 22); c.strokeStyle = !lock && reach && !cg ? '#fff' : '#ffb300'; c.lineWidth = !lock && reach && !cg ? 5 : 3; c.stroke();
    g2RwIcon(rgd, x + cw / 2, 770, rgd[0] === 'k', cg);
    if (lock) { c.font = "28px 'Noto Color Emoji', sans-serif"; c.fillText('🔒', x + cw - 44, 696); }
    if (cg) { rr(x + cw / 2 - 80, 872, 160, 32, 16); c.fillStyle = '#11b56b'; c.fill(); txt('✓ RÉCUPÉRÉ', x + cw / 2, 894, '#fff', 16, 900, 'center'); }
    else if (reach && !lock) { rr(x + cw / 2 - 80, 872, 160, 32, 16); c.fillStyle = '#ffd447'; c.fill(); txt('RÉCUPÉRER', x + cw / 2, 894, '#3a2400', 16, 900, 'center'); }
    G.buttons.push({ id: `g2c_g_${i}`, x, y: 655, w: cw, h: 260 });
  }
  // flèches
  const arrow = (id, x, dir, on) => { ell(x, 620, 34, 34, on ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.06)'); c.fillStyle = on ? '#fff' : 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x + dir * 12, 620); c.lineTo(x - dir * 8, 606); c.lineTo(x - dir * 8, 634); c.fill(); if (on) G.buttons.push({ id, x: x - 40, y: 580, w: 80, h: 80 }); };
  arrow('g2pl', 140, -1, G2.pp > 0); arrow('g2pr', 1880, 1, G2.pp < PASS.tiers - 7);
}
drawOnline = (prev => function () { if (G.screen === 'g2pass') return drawPass(); return prev(); })(drawOnline);

// ---------- 8. GARAGE : fiche grue 2.0 ----------
function rarChip(r, x, y, al = 'left') { const R = RAR[r]; const s = g2Lang() ? R.en : R.n; c.font = '900 16px Inter'; const w = c.measureText(s).width + 28; const xx = al === 'right' ? x - w : x; rr(xx, y, w, 30, 15); c.fillStyle = R.col; c.fill(); txt(s, xx + w / 2, y + 21, '#fff', 16, 900, 'center'); return w; }
function lvBar(x, y, lv, w = 300) { const sw = (w - 9 * 6) / 10; for (let i = 0; i < 10; i++) { rr(x + i * (sw + 6), y, sw, 16, 5); c.fillStyle = i < lv ? (lv >= 10 ? '#ffd447' : '#3cf29b') : 'rgba(255,255,255,.14)'; c.fill(); } }
drawModels = function (slot) {
  const list = CRANES[slot], viewId = GA.view[slot] || save.crane[slot], m = modelOf(slot, viewId);
  const own = save.owned.includes(m.id), eq = save.crane[slot] === m.id, locked = (save.maxLevel || 1) < m.req && !m.pass;
  const n = list.length, h = Math.min(154, Math.floor((830 - (n - 1) * 12) / n)), sp = h + 12;
  list.forEach((md, i) => {
    const x = 60, y = 200 + i * sp, w = 500, o = save.owned.includes(md.id), e = save.crane[slot] === md.id, lk = (save.maxLevel || 1) < md.req && !md.pass, sel = md.id === m.id, R = RAR[CR_RAR[md.id] || 'C'];
    rr(x, y, w, h, 18); c.fillStyle = e ? 'rgba(60,242,155,.16)' : 'rgba(12,18,32,.84)'; c.fill();
    rr(x, y, w, h, 18); c.strokeStyle = sel ? '#ffc21a' : R.col; c.lineWidth = sel ? 4 : 2.5; c.stroke();
    const th = cranePreview(slot, md.id), tw = Math.min(170, h * 1.3); c.save(); rr(x + 10, y + 10, tw, h - 20, 12); c.clip(); fillR(x + 10, y + 10, tw, h - 20, R.col + '40'); c.globalAlpha = lk || (!o && md.pass) ? .45 : 1; c.drawImage(th, 0, 60, 1900, 820, x, y + 14, tw * 1.25, (tw * 1.25) * 820 / 1900); c.restore();
    const tx = x + tw + 24; let nm = md.name, fs = 21; c.font = `900 ${fs}px Inter`; while (c.measureText(nm).width > w - tw - 150 && fs > 14) { fs--; c.font = `900 ${fs}px Inter`; }
    txt(nm, tx, y + 34, '#fff', fs, 900);
    const P2 = POWERS[CR_POW[md.id]]; txt(`${P2.em} ${P2.n}`, tx, y + 34 + h * .3, '#ffe3a6', 17, 800);
    const yb = y + h - 16;
    if (e) txt('ÉQUIPÉE', tx, yb, '#3cf29b', 18, 900);
    else if (o) txt(`Niv. ${crLv(md.id)}/10 · disponible`, tx, yb, '#9fd6ff', 17, 800);
    else if (md.pass) txt('★ PASS CHANTIER', tx, yb, '#ffb300', 17, 900);
    else if (lk) txt(`🔒 Niveau ${md.req}`, tx, yb, '#ff9a8a', 17, 800);
    else price(tx, yb, md.price, save.coins >= md.price, 18);
    rarChip(CR_RAR[md.id] || 'C', x + w - 10, y + 8, 'right');
    G.buttons.push({ id: `mv_${slot}_${md.id}`, x, y, w, h });
  });
  const X = 600, Y = 200, Wd = 1260, R = RAR[CR_RAR[m.id] || 'C'], P2 = POWERS[CR_POW[m.id]];
  rr(X, Y, Wd, 830, 24); c.fillStyle = 'rgba(12,18,32,.84)'; c.fill();
  c.save(); rr(X, Y, Wd, 480, 24); c.clip(); fillR(X, Y, Wd, 480, lg(0, Y, 0, Y + 480, [[0, R.col + '66'], [1, 'rgba(160,200,235,.1)']])); fillR(X, Y + 430, Wd, 50, 'rgba(90,60,35,.6)');
  if (CR_RAR[m.id] === 'L') fillR(X, Y, Wd, 480, rg(X + 500, Y + 330, 20, 520, [[0, 'rgba(255,200,80,.45)'], [1, 'rgba(255,200,80,0)']]));
  c.globalAlpha = locked || (!own && m.pass) ? .55 : 1; c.drawImage(cranePreview(slot, m.id), 0, 0, 1900, 880, X + 110, Y + 12, 1900 * .55, 880 * .55); c.restore();
  rarChip(CR_RAR[m.id] || 'C', X + Wd - 24, Y + 22, 'right');
  if (locked) { rr(X + Wd / 2 - 230, Y + 190, 460, 90, 20); c.fillStyle = 'rgba(12,18,32,.85)'; c.fill(); txt(`🔒 Atteins le niveau ${m.req} en Carrière`, X + Wd / 2, Y + 246, '#fff', 26, 900, 'center'); }
  // pouvoir
  const px = X + Wd - 470, py = Y + 300; rr(px, py, 446, 112, 20); c.fillStyle = 'rgba(70,35,160,.88)'; c.fill(); rr(px, py, 446, 112, 20); c.strokeStyle = '#b98cff'; c.lineWidth = 2; c.stroke();
  ell(px + 56, py + 56, 40, 40, '#ffb300'); c.font = "44px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(P2.em, px + 56, py + 58); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  txt('POUVOIR · 1 fois par chantier', px + 110, py + 30, '#d9c9ff', 15, 900); txt(P2.n, px + 110, py + 62, '#fff', 26, 900); wrapText(P2.d, px + 110, py + 92, 320, 20, '#e3d9ff', 16);
  txt(m.name.toUpperCase(), X + 40, Y + 530, '#ffc21a', 30, 900);
  wrapText(m.desc, X + 40, Y + 570, 640, 26, '#cfe0ff', 19);
  const lv = crLv(m.id), st = statsOf(slot, m.id);
  statBars(X + 760, Y + 520, st, 450, m.st);
  txt(own ? `Niveau ${lv} / 10${lv >= 10 ? ' · MAXIMUM ★' : ''}` : 'Améliorable 10 fois après obtention', X + 760, Y + 668, lv >= 10 ? '#ffd447' : '#9fb7cf', 17, 900);
  if (own) lvBar(X + 990, Y + 655, lv, 230);
  const by = Y + 720;
  if (locked) smallBtn('', X + 40, by, 420, 70, `NIVEAU ${m.req} REQUIS`, 'off');
  else if (!own && m.pass) smallBtn('g2pass', X + 40, by, 420, 70, '★ VOIR LE PASS CHANTIER', 'buy');
  else if (!own) { const ok = save.coins >= m.price; smallBtn(`buy_${slot}_${m.id}`, X + 40, by, 420, 70, `ACHETER · ${m.price.toLocaleString('fr-FR')}`, ok ? 'buy' : 'off'); if (!ok) G.buttons.push({ id: `buy_${slot}_${m.id}`, x: X + 40, y: by, w: 420, h: 70 }); }
  else if (!eq) smallBtn(`eq_${slot}_${m.id}`, X + 40, by, 420, 70, 'ÉQUIPER', 'go');
  else smallBtn('', X + 40, by, 420, 70, '✓ ÉQUIPÉE', 'off');
  if (own) { const cost = upgCost(slot, m.id); if (lv < 10) { const ok = save.coins >= cost; smallBtn(`up_${slot}_${m.id}`, X + 500, by, 460, 70, `AMÉLIORER → ${lv + 1} · ${cost.toLocaleString('fr-FR')}`, ok ? 'blue' : 'off'); if (!ok) G.buttons.push({ id: `up_${slot}_${m.id}`, x: X + 500, y: by, w: 460, h: 70 }); } else smallBtn('', X + 500, by, 460, 70, '★ AU MAXIMUM', 'off'); }
  txt(slot === 'tower' ? 'Utilisée aux niveaux 1-20 et 31-49 · niv. 4 : feux · niv. 7 : drapeau · niv. 10 : étoile dorée' : 'Utilisée aux niveaux 21-30 (conditions extrêmes)', X + 40, by - 22, 'rgba(255,255,255,.5)', 16, 700);
};
TABS[3][1] = 'ÉQUIPE & RENFORTS';
drawEquip = function () {
  // grutiers
  rr(60, 200, 1180, 830, 24); c.fillStyle = 'rgba(12,18,32,.84)'; c.fill();
  txt('GRUTIERS', 90, 244, '#ffc21a', 26, 900); txt('Chacun a un talent qui agit vraiment en jeu (carrière et événements)', 240, 244, '#9fb7cf', 18, 700);
  GRUTIERS.forEach((g, i) => {
    const w = 360, h = 370, x = 90 + (i % 3) * (w + 20), y = 270 + Math.floor(i / 3) * (h + 16), own = save.grutiers.includes(g.id), e = grEq(g.id), R = RAR[g.r];
    rr(x, y, w, h, 20); c.fillStyle = e ? 'rgba(60,242,155,.14)' : 'rgba(255,255,255,.05)'; c.fill(); rr(x, y, w, h, 20); c.strokeStyle = e ? '#3cf29b' : R.col; c.lineWidth = e ? 4 : 2.5; c.stroke();
    fillR(x + 2, y + 2, w - 4, 150, rg(x + w / 2, y + 110, 10, 170, [[0, R.col + '55'], [1, R.col + '00']]));
    grPortrait(g, x + w / 2, y + 86, 1.15, !own);
    rarChip(g.r, x + 14, y + 14);
    txt(g.n, x + w / 2, y + 196, '#fff', 26, 900, 'center'); txt(`« ${g.t} »`, x + w / 2, y + 226, '#ffe3a6', 19, 800, 'center');
    wrapTextC(g.d, x + w / 2, y + 258, w - 40, 22, '#cfe0ff', 17);
    const by = y + h - 64;
    if (e) smallBtn('', x + 30, by, w - 60, 48, '✓ AUX COMMANDES', 'off');
    else if (own) smallBtn('g2gr_' + g.id, x + 30, by, w - 60, 48, 'CHOISIR', 'go');
    else if (g.price) { smallBtn('g2gr_' + g.id, x + 30, by, w - 60, 48, `${g.price.toLocaleString('fr-FR')} pièces`, save.coins >= g.price ? 'buy' : 'off'); if (save.coins < g.price) G.buttons.push({ id: 'g2gr_' + g.id, x: x + 30, y: by, w: w - 60, h: 48 }); }
    else smallBtn('g2gr_' + g.id, x + 30, by, w - 60, 48, `★ PASS · palier ${g.pass.slice(1)}`, 'buy');
  });
  // renforts + équipement
  rr(1270, 200, 590, 830, 24); c.fillStyle = 'rgba(12,18,32,.84)'; c.fill();
  txt('MES RENFORTS', 1300, 244, '#ffc21a', 26, 900);
  RENF.forEach((r, i) => { const y = 270 + i * 108; rr(1300, y, 530, 94, 18); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
    rr(1314, y + 12, 70, 70, 18); c.fillStyle = r.col; c.fill(); c.font = "40px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.em, 1349, y + 49); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    txt(r.n, 1400, y + 40, '#fff', 22, 900); txt(r.d, 1400, y + 70, '#9fb7cf', 16, 700); T('×' + ((save.inv || {})[r.id] || 0), 1814, y + 60, '#ffd447', 38, 'right'); });
  smallBtn('g2st_renforts', 1300, 600, 530, 56, 'ACHETER DES RENFORTS', 'buy'); G.buttons.push({ id: 'g2shopR', x: 1300, y: 600, w: 530, h: 56 });
  txt('ÉQUIPEMENT DE LA GRUE', 1300, 712, '#ffc21a', 22, 900);
  UPGRADES.forEach((u, i) => { const y = 732 + i * 140, own = hasUpg(u.id); rr(1300, y, 530, 124, 18); c.fillStyle = own ? 'rgba(60,242,155,.12)' : 'rgba(255,255,255,.06)'; c.fill();
    c.save(); c.translate(1350, y + 56); c.scale(1.8, 1.8); ICONS[u.icon](0, 0); c.restore();
    txt(u.name, 1400, y + 36, '#fff', 21, 900); wrapText(u.desc, 1400, y + 62, 410, 20, '#9fb7cf', 15);
    if (own) txt('✓ INSTALLÉ', 1814, y + 36, '#3cf29b', 17, 900, 'right'); else { const ok = save.coins >= u.price; rr(1650, y + 14, 166, 36, 18); c.fillStyle = ok ? '#ffd447' : 'rgba(255,255,255,.14)'; c.fill(); coinIcon(1674, y + 32, 11); txt(u.price.toLocaleString('fr-FR'), 1800, y + 39, ok ? '#2a1a00' : 'rgba(255,255,255,.6)', 19, 900, 'right'); G.buttons.push({ id: 'ug_' + u.id, x: 1650, y: y + 14, w: 166, h: 36 }); } });
};
function wrapTextC(s, x, y, maxW, lh, col, size) { c.font = `700 ${size}px Inter`; let line = '', yy = y; s.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW) { txt(line, x, yy, col, size, 700, 'center'); line = w; yy += lh; } else line = t; }); if (line) txt(line, x, yy, col, size, 700, 'center'); }
act = (prev => function (id) { if (id === 'g2shopR' || (id === 'g2st_renforts' && G.screen === 'garage')) { G2.st = 'renforts'; SH.from = 'garage'; G.screen = 'shop'; sfx.click(); return; } return prev(id); })(act);

// ---------- 9. BOUTIQUE 2.0 (onglets) ----------
window.SHOPTABS = true;
function shopTabs() {
  const tabs = [['une', '★ À LA UNE'], ['renforts', 'RENFORTS'], ['pieces', 'PIÈCES']]; let x = 960 - (tabs.length * 250 + (tabs.length - 1) * 14) / 2;
  tabs.forEach(([id, lab]) => { const on = G2.st === id; rr(x, 124, 250, 50, 25); c.fillStyle = on ? '#c77dff' : 'rgba(255,255,255,.1)'; c.fill(); if (id === 'une' && !passS().gold) { ell(x + 238, 128, 9, 9, '#ff3d5a'); } txt(lab, x + 125, 157, on ? '#fff' : '#e6eef8', 20, 900, 'center'); G.buttons.push({ id: 'g2st_' + id, x, y: 124, w: 250, h: 50 }); x += 264; });
}
drawShop = (prev => function () {
  if (G2.st === 'pieces') return prev();
  screenBg(); T('BOUTIQUE', 960, 92, '#c77dff', 64, 'center');
  button('shopBack', 40, 30, 220, 64, '◀ RETOUR', 'rgba(255,255,255,.2)', 'rgba(255,255,255,.1)', '#fff'); coinPill(1380, 34); shopTabs();
  if (G2.st === 'une') shopUne(); else shopRenforts();
  rr(1560, 975, 300, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); txt('Conditions de vente', 1710, 1005, '#cfe0ff', 18, 800, 'center'); G.buttons.push({ id: 'legalCgv', x: 1560, y: 975, w: 300, h: 46 });
  if (SH.msg) txt(SH.msg, 960, 1060, '#ffd447', 20, 800, 'center');
})(drawShop);
function shopUne() {
  const p = passS();
  // Pass Or : la grande vitrine
  rr(80, 200, 1100, 560, 30); c.fillStyle = lg(80, 200, 1180, 760, [[0, '#6a35e6'], [1, '#21114f']]); c.fill(); rr(80, 200, 1100, 560, 30); c.strokeStyle = '#ffd447'; c.lineWidth = 3; c.stroke();
  c.save(); rr(80, 200, 1100, 560, 30); c.clip(); fillR(80, 200, 1100, 560, rg(960, 600, 20, 380, [[0, 'rgba(255,200,80,.5)'], [1, 'rgba(255,200,80,0)']])); c.drawImage(cranePreview('tower', 'cathedrale'), 40, 0, 1200, 880, 888, 318, 1200 * .24, 880 * .24); c.restore();
  rarChip('L', 110, 226); txt(`SAISON ${PASS.s} · ${passDays()} JOURS RESTANTS`, 290, 249, '#e3d9ff', 17, 900);
  T('PASS CHANTIER OR', 110, 330, '#fff', 64);
  const pts = ['Grue Cathédrale (légendaire) + Grue Néon (épique)', 'Grutiers Pépé Marcel, Le Chef et Nadia', '3 tenues · 3 effets « Pile Poil » · 3 crochets · 2 traces', '4 peintures · 2 sons · 2 bulles · 2 titres · cadre · XP +20 % · +5 paliers'];
  pts.forEach((s, i) => { txt('✓', 112, 392 + i * 44, '#3cf29b', 24, 900); txt(s, 146, 392 + i * 44, '#fff', 22, 800); });
  if (p.gold) smallBtn('g2pass', 110, 600, 420, 76, '✓ ACTIVÉ · VOIR LE PASS', 'go');
  else { smallBtn('g2gold', 110, 600, 300, 76, PASS.euros, 'buy'); rr(426, 600, 260, 76, 38); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); coinIcon(466, 638, 16); txt(PASS.coinsGold.toLocaleString('fr-FR'), 570, 648, '#ffd447', 28, 900, 'center'); G.buttons.push({ id: 'g2pass_coins', x: 426, y: 600, w: 260, h: 76 }); }
  txt(passTier() > 0 ? `Tu as déjà ${passTier()} récompense${passTier() > 1 ? 's' : ''} Or en attente · valeur de plus de 25 €` : 'Valeur : plus de 25 € · ce qui est dans la ligne dorée ne revient pas', 110, 716, passTier() > 0 ? '#ffe27a' : '#cbb8ff', 17, 700);
  // offre du moment : pack démarrage ou caisse à outils
  const st = OFFERS[0];
  rr(1210, 200, 630, 270, 30); c.fillStyle = 'rgba(12,18,32,.88)'; c.fill(); rr(1210, 200, 630, 270, 30); c.strokeStyle = '#ffd447'; c.lineWidth = 2; c.stroke();
  if (!save.starterBought) { rr(1240, 222, 190, 32, 16); c.fillStyle = '#ffd447'; c.fill(); txt('UNE SEULE FOIS', 1335, 244, '#2a1a00', 15, 900, 'center'); T('PACK DÉMARRAGE', 1240, 310, '#fff', 40); txt(st.desc, 1240, 348, '#ffe6b0', 19, 800); coinPile(1750, 340, 2); smallBtn('of_buy_starter', 1240, 380, 300, 64, st.euros, 'buy'); }
  else { T('PIÈCES', 1240, 300, '#fff', 40); txt('Packs de 1 000 à 14 000 pièces', 1240, 340, '#ffe6b0', 20, 800); smallBtn('g2st_pieces', 1240, 380, 300, 64, 'VOIR', 'buy'); coinPile(1750, 340, 3); }
  // caisse à outils (renforts)
  rr(1210, 490, 630, 270, 30); c.fillStyle = 'rgba(12,18,32,.88)'; c.fill(); rr(1210, 490, 630, 270, 30); c.strokeStyle = '#3cf29b'; c.lineWidth = 2; c.stroke();
  T('CAISSE À OUTILS', 1240, 580, '#fff', 40); txt('5 Ralenti · 5 Viseur · 5 Aimant', 1240, 618, '#c9f5e3', 20, 800);
  RENF.forEach((r, i) => { c.font = "42px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.em, 1640 + i * 62, 560); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; });
  rr(1240, 666, 300, 64, 32); c.fillStyle = '#ffd447'; c.fill(); coinIcon(1290, 698, 15); txt('1 650', 1420, 709, '#2a1a00', 26, 900, 'center'); G.buttons.push({ id: 'g2kit', x: 1240, y: 666, w: 300, h: 64 });
  txt('au lieu de 1 900', 1560, 706, 'rgba(255,255,255,.55)', 18, 700);
  // grutiers : les 5 talents, côte à côte (boutique ou Pass)
  rr(80, 790, 1760, 172, 30); c.fillStyle = 'rgba(12,18,32,.88)'; c.fill(); txt('GRUTIERS À TALENT', 110, 830, '#ffc21a', 22, 900); txt('un grutier à la fois · son talent marche sur tous les chantiers', 370, 830, '#8aa0bd', 17, 700);
  const SH = { lucie: 'Vent −70 %', momo: 'Balancement −60 %', chef: 'Zone parfait +80 %', nadia: 'Pouvoir ×2', marcel: '+1 vie par checkpoint' };
  GRUTIERS.filter(g => g.id !== 'leo').forEach((g, i) => { const x = 100 + i * 348, own = save.grutiers.includes(g.id), gold = g.pass && g.pass[0] === 'g';
    grPortrait(g, x + 44, 906, .6); txt(g.n, x + 92, 878, '#fff', 20, 900); txt(SH[g.id] || g.t, x + 92, 903, '#9fd6ff', 16, 800);
    if (own) { rr(x + 92, 916, 196, 34, 17); c.fillStyle = 'rgba(60,242,155,.18)'; c.fill(); txt('✓ DANS TON ÉQUIPE', x + 190, 939, '#3cf29b', 14, 900, 'center'); }
    else if (g.price) { const ok = save.coins >= g.price; rr(x + 92, 916, 196, 34, 17); c.fillStyle = ok ? '#ffd447' : 'rgba(255,255,255,.14)'; c.fill(); coinIcon(x + 114, 933, 10); txt(g.price.toLocaleString('fr-FR'), x + 274, 940, ok ? '#2a1a00' : '#fff', 18, 900, 'right'); G.buttons.push({ id: 'g2gr_' + g.id, x: x + 92, y: 916, w: 196, h: 34 }); }
    else { rr(x + 92, 916, 196, 34, 17); c.fillStyle = gold ? lg(x + 92, 0, x + 288, 0, [[0, '#ffe27a'], [1, '#e89a0c']]) : 'rgba(199,125,255,.35)'; c.fill(); txt(gold ? `PASS OR · palier ${g.pass.slice(1)}` : `PASS · palier ${g.pass.slice(1)}`, x + 190, 939, gold ? '#3a2300' : '#fff', 14, 900, 'center'); G.buttons.push({ id: 'g2pass', x: x + 92, y: 916, w: 196, h: 34 }); }
    if (i) fillR(x - 8, 856, 1, 92, 'rgba(255,255,255,.08)'); });
}
function shopRenforts() {
  txt('Les renforts s\'utilisent en carrière et en événement · jamais en duel', 960, 226, '#cfe0ff', 20, 700, 'center');
  RENF.forEach((r, i) => {
    const x = 80 + i * 600, y = 260, w = 560, h = 680;
    rr(x, y, w, h, 30); c.fillStyle = 'rgba(12,18,32,.88)'; c.fill(); rr(x, y, w, h, 30); c.strokeStyle = r.col; c.lineWidth = 3; c.stroke();
    rr(x + w / 2 - 75, y + 34, 150, 150, 40); c.fillStyle = r.col; c.fill(); c.font = "90px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.em, x + w / 2, y + 112); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    T(r.n.toUpperCase(), x + w / 2, y + 240, '#fff', 46, 'center'); txt(r.d, x + w / 2, y + 278, '#cfe0ff', 20, 800, 'center');
    txt(`Tu en as : ${(save.inv || {})[r.id] || 0}  ·  touche ${r.key} au clavier`, x + w / 2, y + 312, '#9fb7cf', 17, 700, 'center');
    PACK_Q.forEach((q, j) => { const by = y + 350 + j * 104, pr = r.p[j], full = r.p[0] * q, ok = save.coins >= pr;
      rr(x + 30, by, w - 60, 88, 22); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); T('×' + q, x + 64, by + 58, '#fff', 40);
      if (full > pr) { rr(x + 160, by + 26, 84, 34, 17); c.fillStyle = '#3cf29b'; c.fill(); txt(`−${Math.round((1 - pr / full) * 100)} %`, x + 202, by + 50, '#06210f', 17, 900, 'center'); }
      rr(x + w - 240, by + 16, 180, 56, 28); c.fillStyle = ok ? '#ffd447' : 'rgba(255,255,255,.14)'; c.fill(); coinIcon(x + w - 210, by + 44, 13); txt(pr.toLocaleString('fr-FR'), x + w - 76, by + 53, ok ? '#2a1a00' : '#fff', 24, 900, 'right');
      G.buttons.push({ id: `g2r_${r.id}_${j}`, x: x + 30, y: by, w: w - 60, h: 88 }); });
  });
}
purchaseInfo = (prev => function (id) { if (id === 'g2kit') return { name: 'Caisse à outils · 5 Ralenti + 5 Viseur + 5 Aimant', price: 1650 }; return prev(id); })(purchaseInfo);
act = (prev => function (id) { if (id === 'g2kit' && SH.confirmed) { if (save.coins < 1650) return; save.coins -= 1650; RENF.forEach(r => save.inv[r.id] = (save.inv[r.id] || 0) + 5); writeSave(save); sfx.perfect(); toast('Caisse à outils : +5 de chaque renfort', '#3cf29b'); return; } return prev(id); })(act);
act = (prev => function (id) { if (id === 'shop' && G.screen !== 'shop') G2.st = G.screen === 'garage' ? 'pieces' : 'une'; return prev(id); })(act);

// ---------- 10. ACCUEIL : carte du Pass (précalculée : redessinée seulement quand elle change) ----------
let G2_CARD = null, G2_CARDK = '';
drawTitle = (prev => function () {
  prev();
  try { if (!window.MENU_A || G.screen !== 'title' || passEnded()) return;
    const p = passS(), t = passTier(), rd = passReady(), x = 1620, y = 420, w = 260, h = 210, hv = hov(x, y, w, h), into = t >= PASS.tiers ? 1 : (p.xp - t * PASS.xp) / PASS.xp;
    const key = [t, Math.round(into * 40), rd, passDays(), hv, save.lang].join('|');
    if (key !== G2_CARDK || !G2_CARD) { G2_CARDK = key; G2_CARD = G2_CARD || document.createElement('canvas'); G2_CARD.width = w + 60; G2_CARD.height = h + 60;
      onCanvas(G2_CARD, () => { c.clearRect(0, 0, w + 60, h + 60); c.translate(30 - x, 30 - y);
        withShadow('rgba(0,0,0,.45)', 24, 0, 8, () => { rr(x, y, w, h, 28); c.fillStyle = lg(x, y, x + w, y + h, [[0, '#6a35e6'], [1, '#24135e']]); c.fill(); });
        rr(x, y, w, h, 28); c.strokeStyle = hv ? '#fff' : '#ffd447'; c.lineWidth = hv ? 4 : 2.5; c.stroke();
        c.save(); rr(x, y, w, h, 28); c.clip(); fillR(x, y + 60, w, 90, rg(x + w / 2, y + 140, 5, 150, [[0, 'rgba(255,200,80,.45)'], [1, 'rgba(255,200,80,0)']])); c.drawImage(cranePreview('tower', 'cathedrale'), 0, 0, 1900, 880, x + 6, y + 50, 250, 116); c.restore();
        T('PASS CHANTIER', x + 20, y + 44, '#ffd447', 28);
        rr(x + 20, y + 150, w - 40, 16, 8); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); rr(x + 20, y + 150, Math.max(16, (w - 40) * into), 16, 8); c.fillStyle = '#ffd447'; c.fill();
        txt(`Palier ${t}/${PASS.tiers}`, x + 20, y + 192, '#fff', 20, 900); txt(`${passDays()} j`, x + w - 20, y + 192, '#cbb8ff', 18, 800, 'right');
      }); }
    c.drawImage(G2_CARD, x - 30, y - 30); if (rd) sideBadge(x + w - 10, y + 10, String(rd));
    G.buttons.unshift({ id: 'g2pass', x, y, w, h });
  } catch (e) {}
})(drawTitle);

Object.assign(EN, { 'PASS CHANTIER': 'SITE PASS', 'ÉQUIPE & RENFORTS': 'CREW & BOOSTS', 'GRUTIERS': 'OPERATORS', 'MES RENFORTS': 'MY BOOSTS', '★ À LA UNE': '★ FEATURED', 'RENFORTS': 'BOOSTS', 'PIÈCES': 'COINS',
  'ACHETER DES RENFORTS': 'BUY BOOSTS', 'ÉQUIPEMENT DE LA GRUE': 'CRANE EQUIPMENT', 'CHOISIR': 'PICK', '✓ AUX COMMANDES': '✓ AT THE CONTROLS', 'GRATUIT': 'FREE', 'pour tous': 'for everyone', 'exclusif': 'exclusive', 'RÉCUPÉRER': 'CLAIM', '✓ RÉCUPÉRÉ': '✓ CLAIMED',
  'CAISSE À OUTILS': 'TOOLBOX', 'PASS CHANTIER OR': 'GOLD SITE PASS', 'GRUTIERS À TALENT': 'SKILLED OPERATORS', '★ VOIR LE PASS CHANTIER': '★ SEE THE SITE PASS', 'POUVOIR · 1 fois par chantier': 'POWER · once per site' });

// =====================================================================
//  PASS SAISON 1 « LUMIÈRES DE ROUEN » : objets cosmétiques (aucun avantage en jeu)
//  tenues · effets « Pile Poil » · traces de charge · crochets · titres · cadre · bulles du grutier · sons de pose · décors de chantier
// =====================================================================
const COS = {
  effet: [{ id: 'boulons', n: 'Pluie de boulons', em: '🔩' }, { id: 'confettis', n: 'Confettis dorés', em: '🎊' }, { id: 'cathedrale', n: 'Feu de la cathédrale', em: '🔔' }, { id: 'eclair', n: 'Éclair néon', em: '⚡' }],
  trace: [{ id: 'flocons', n: 'Flocons', em: '❄️' }, { id: 'or', n: 'Traînée dorée', em: '✨' }, { id: 'comete', n: 'Comète néon', em: '☄️' }],
  crochet: [{ id: 'dore', n: 'Crochet doré', em: '🪝', col: '#e8b923' }, { id: 'neon', n: 'Crochet néon', em: '🪝', col: '#ff3fb4' }, { id: 'sapin', n: 'Crochet sapin', em: '🎄', col: '#1d8a4c' }],
  titre: [{ id: 'rouen', n: 'Grutier de Rouen', em: '🏷️' }, { id: 'ppor', n: 'Pile Poil d\'or', em: '🏷️' }, { id: 'legende', n: 'Légende du chantier', em: '👑' }],
  cadre: [{ id: 'vitrail', n: 'Cadre vitrail', em: '🖼️' }],
  bulle: [{ id: 'bienjoue', n: '« Bien joué ! »', em: '💬' }, { id: 'pilepoil', n: '« Pile poil ! »', em: '💬' }, { id: 'tropcourt', n: '« Large, chef ! »', em: '💬' }],
  son: [{ id: 'cloche', n: 'Cloche de la cathédrale', em: '🔔' }, { id: 'klaxon', n: 'Klaxon de chantier', em: '📯' }],
};
const COS_CAT = [['effet', 'Effet « Pile Poil »'], ['trace', 'Trace de charge'], ['crochet', 'Crochet'], ['bulle', 'Bulle du grutier'], ['son', 'Son de pose'], ['titre', 'Titre'], ['cadre', 'Cadre de profil']];
OUTFITS.push(
  { id: 'bleurouen', name: 'Bleu de Rouen', helm: '#f3f5f7', jacket: '#1f4fa0', stripe: '#ffd447', vest: '#1f4fa0', price: -3, pass: 1 },
  { id: 'gilet_or', name: 'Gilet d\'or', helm: '#ffd447', jacket: '#2b2f36', stripe: '#fff1b0', vest: '#e8b923', price: -3, pass: 1 },
  { id: 'combi_neon', name: 'Combi néon', helm: '#ff3fb4', jacket: '#141826', stripe: '#3fe8ff', vest: '#2a2650', price: -3, pass: 1 },
  { id: 'pull_noel', name: 'Pull de Noël', helm: '#d8343a', jacket: '#1d8a4c', stripe: '#ffffff', vest: '#c2272d', price: -3, pass: 1 });
if (!SKINS.find(k => k.id === 'rougerouen')) SKINS.push({ id: 'rougerouen', name: 'Rouge Rouen', col: '#a8322a', dark: '#3a1410', trolley: '#1d2026', price: 0, shop: 1, pass: 1 });
function cosS() { let o = save.cos; if (!o || typeof o !== 'object') o = save.cos = { own: [], eq: {} }; if (!Array.isArray(o.own)) o.own = []; if (!o.eq || typeof o.eq !== 'object') o.eq = {}; return o; }
cosS();
const cosOwn = (cat, id) => cosS().own.includes(cat + ':' + id);
const cosEq = cat => { const id = (cosS().eq || {})[cat]; return id && cosOwn(cat, id) ? id : null; };
const cosItem = (cat, id) => (COS[cat] || []).find(o => o.id === id);

// parcours du Pass (remplace les tableaux précédents) : un objet fort tous les 5 paliers
PASS_F.splice(0, 30,
  ['c', 20], ['r', 'ralenti', 1], ['c', 20], ['r', 'viseur', 1], ['x', 'bulle', 'bienjoue'], ['r', 'aimant', 1], ['c', 30], ['r', 'ralenti', 1], ['c', 30], ['g', 'momo'],
  ['c', 30], ['r', 'viseur', 1], ['t', 'bleurouen'], ['r', 'aimant', 1], ['s', 'givre'], ['c', 40], ['r', 'ralenti', 1], ['x', 'effet', 'boulons'], ['r', 'viseur', 1], ['x', 'titre', 'rouen'],
  ['r', 'aimant', 1], ['c', 50], ['x', 'trace', 'flocons'], ['r', 'ralenti', 1], ['s', 'nuit'], ['r', 'viseur', 1], ['c', 50], ['r', 'aimant', 1], ['c', 80], ['r', 'viseur', 3]);
PASS_G.splice(0, 30,
  ['k', 'cathedrale'], ['c', 250], ['x', 'effet', 'confettis'], ['t', 'gilet_or'], ['s', 'or'], ['r', 'ralenti', 5], ['x', 'crochet', 'dore'], ['x', 'trace', 'or'], ['c', 300], ['g', 'chef'],
  ['x', 'bulle', 'pilepoil'], ['r', 'viseur', 5], ['x', 'son', 'cloche'], ['x', 'cadre', 'vitrail'], ['k', 'neon'], ['t', 'combi_neon'], ['x', 'effet', 'eclair'], ['x', 'trace', 'comete'], ['x', 'crochet', 'neon'], ['g', 'nadia'],
  ['s', 'rougerouen'], ['x', 'titre', 'ppor'], ['x', 'son', 'klaxon'], ['x', 'bulle', 'tropcourt'], ['x', 'effet', 'cathedrale'], ['t', 'pull_noel'], ['s', 'guirlandes'], ['x', 'crochet', 'sapin'], ['s', 'vitrail'], ['g', 'marcel']);
// chaque palier Or donne aussi un bonus (pièces ou renforts) en plus de son objet
const PASS_GB = [0, 0, 50, 0, 50, 0, 100, 0, 0, 100, 100, 0, 100, 100, 0, 150, 0, 150, 150, 0, 150, 150, 150, 0, 0, 200, 200, 200, 200, 200];
const PASS_GR = [null, null, null, ['ralenti', 2], null, null, null, ['viseur', 2], null, null, null, null, null, null, ['aimant', 3], null, ['ralenti', 3], null, null, ['viseur', 3], null, null, null, ['aimant', 3], ['viseur', 3], null, null, null, null, ['ralenti', 5]];
rwLabel = (prev => function (r) {
  if (r[0] === 't') { const o = OUTFITS.find(q => q.id === r[1]); return [`Tenue ${o ? o.name : r[1]}`, '🦺']; }
  if (r[0] === 'x') { const o = cosItem(r[1], r[2]); const pre = { titre: 'Titre ', bulle: 'Bulle ', son: 'Son : ' }[r[1]] || ''; return [o ? pre + o.n : r[2], o ? o.em : '🎁']; }
  if (r[0] === 'g' && r[1] === 'marcel') return ['Pépé Marcel + titre « Légende »', 'gr'];
  return prev(r);
})(rwLabel);
rwGive = (prev => function (r) {
  if (r[0] === 't') { save.outfits = save.outfits || ['classique']; if (!save.outfits.includes(r[1])) save.outfits.push(r[1]); return; }
  if (r[0] === 'x') { const k = r[1] + ':' + r[2]; if (!cosS().own.includes(k)) cosS().own.push(k); cosS().eq = cosS().eq || {}; if (!cosS().eq[r[1]]) cosS().eq[r[1]] = r[2]; return; }
  return prev(r);
})(rwGive);
passClaim = (prev => function (gold, i, quiet) {
  const ok = prev(gold, i, quiet); if (!ok || !gold) return ok;
  if (i === 30) rwGive(['x', 'titre', 'legende']);
  const b = PASS_GB[i - 1], rr2 = PASS_GR[i - 1]; if (b) save.coins += b; if (rr2) save.inv[rr2[0]] = (save.inv[rr2[0]] || 0) + rr2[1]; writeSave(save);
  try { const r = PASS_G[i - 1]; if (r[0] === 'x' && !quiet) setTimeout(() => toast(`Équipé : ${rwLabel(r)[0]} · change-le dans « Mon style »`, '#ffd447'), 900); } catch (e) {}
  try { ppTrack('pass_claim', i); } catch (e) {}
  return ok;
})(passClaim);

// ---------- effets « Pile Poil », bulles et sons ----------
const G2FX = [];
finish = (prev => function (lvl, res) {
  prev(lvl, res);
  try { if (res !== 'perfect' || !lvl || !lvl.target) return; const x = lvl.target.x + lvl.target.w / 2, y = GY;
    const e = cosEq('effet'), b = cosEq('bulle'), s = cosEq('son');
    if (e) G2FX.push({ k: e, x, y, t: G.t, p: Array.from({ length: e === 'boulons' ? 26 : 60 }, () => ({ a: -Math.PI * Math.random(), v: 300 + Math.random() * 700, r: Math.random() * 6.3, s: 4 + Math.random() * 8 })) });
    if (b) G2FX.push({ k: 'bulle', b, x, y: GY - 150, t: G.t });
    if (s === 'cloche') { tone(1046, .6, 'sine', .07); tone(1318, .6, 'sine', .05, .18); tone(1568, .9, 'sine', .05, .36); }
    if (s === 'klaxon') { tone(392, .16, 'square', .05); tone(392, .22, 'square', .05, .22); }
  } catch (er) {}
})(finish);
const BULLE_TXT = { bienjoue: 'Bien joué !', pilepoil: 'Pile poil, chef !', tropcourt: 'Large, chef ! On est larges !' };
function g2DrawFx() {
  for (let i = G2FX.length - 1; i >= 0; i--) {
    const f = G2FX[i], a = G.t - f.t; if (a > 1.8 || a < 0) { G2FX.splice(i, 1); continue; }
    const al = Math.max(0, 1 - Math.max(0, a - 1.2) / .6);
    c.save(); c.globalAlpha = al;
    if (f.k === 'bulle') { const g = grOf(save.grutier), txt0 = BULLE_TXT[f.b]; c.font = '900 26px Inter'; const w = c.measureText(txt0).width + 110, x = f.x - w / 2, y = f.y - 40 - Math.min(1, a * 4) * 20;
      rr(x, y, w, 64, 32); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(f.x - 10, y + 62); c.lineTo(f.x, y + 82); c.lineTo(f.x + 12, y + 62); c.fill(); grPortrait(g, x + 38, y + 30, .38); txt(txt0, x + 76, y + 42, '#121a2c', 26, 900); }
    else if (f.k === 'eclair') { if (a < .3) fillR(0, 0, W, H, `rgba(255,63,180,${.25 * (1 - a / .3)})`); c.lineWidth = 6; c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) { c.strokeStyle = k % 2 ? '#3fe8ff' : '#ff3fb4'; c.beginPath(); let x = f.x + (k - 1.5) * 120, y = f.y - 600; c.moveTo(x, y); while (y < f.y) { y += 60; x += (Math.sin(k * 7 + y) * 40); c.lineTo(x, y); } c.globalAlpha = al * (1 - a / 1.8); c.stroke(); } }
    else {
      const col = f.k === 'boulons' ? ['#9aa3ad', '#6c747e', '#c8ced6'] : f.k === 'confettis' ? ['#ffd447', '#fff1b0', '#ff9a3c', '#ffe27a'] : ['#ffe27a', '#fff6c8', '#ffb300'];
      if (f.k === 'cathedrale') { c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 14; k++) { const ang = -Math.PI * (k / 13); c.strokeStyle = `rgba(255,226,122,${.5 * (1 - a / 1.8)})`; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + Math.cos(ang) * (200 + a * 260), f.y + Math.sin(ang) * (200 + a * 260)); c.stroke(); } c.globalCompositeOperation = 'source-over';
        c.font = "84px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; const sw = Math.sin(a * 12) * .3; [[-130, -1], [130, 1]].forEach(([dx, d]) => { c.save(); c.translate(f.x + dx, f.y - 300 - a * 30); c.rotate(sw * d); c.fillText('🔔', 0, 0); c.restore(); }); c.textAlign = 'left'; }
      f.p.forEach((p, k) => { const t = a, x = f.x + Math.cos(p.a) * p.v * t, y = f.y + Math.sin(p.a) * p.v * t + 600 * t * t; c.fillStyle = col[k % col.length];
        if (f.k === 'boulons') { c.save(); c.translate(x, y); c.rotate(p.r + t * 8); fillR(-p.s, -p.s / 2, p.s * 2, p.s, col[k % 3]); ell(-p.s, 0, p.s * .7, p.s * .7, col[(k + 1) % 3]); c.restore(); }
        else if (f.k === 'confettis') { c.save(); c.translate(x, y); c.rotate(p.r + t * 10); fillR(-p.s / 2, -p.s / 4, p.s, p.s / 2, col[k % col.length]); c.restore(); }
        else ell(x, y, p.s * .5, p.s * .5, col[k % col.length]); });
    }
    c.restore();
  }
}
// ---------- trace de charge ----------
updateFlight = (prev => function (lvl, dt) { const r = prev(lvl, dt); try { const tr0 = cosEq('trace'); if (tr0 && lvl.fly) { const T0 = lvl.g2tr || (lvl.g2tr = []); T0.push([lvl.fly.x, lvl.fly.y]); if (T0.length > 36) T0.shift(); } } catch (e) {} return r; })(updateFlight);
function g2DrawTrail(lvl) {
  const k = cosEq('trace'), T0 = lvl.g2tr; if (!k || !T0 || T0.length < 2) return; const fade = lvl.phase === 'done' ? Math.max(0, 1 - (lvl.doneT || 0) / .8) : 1; if (!fade) return;
  c.save(); c.globalAlpha = fade;
  if (k === 'comete') { c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 1; i < T0.length; i++) { const u = i / T0.length; c.strokeStyle = `rgba(${Math.round(255 - 190 * u)},${Math.round(63 + 170 * u)},${Math.round(180 + 75 * u)},${u * .8})`; c.lineWidth = 4 + u * 18; c.beginPath(); c.moveTo(T0[i - 1][0], T0[i - 1][1]); c.lineTo(T0[i][0], T0[i][1]); c.stroke(); } }
  else T0.forEach((p, i) => { const u = i / T0.length; if (k === 'or') { ell(p[0] + Math.sin(i * 3) * 6, p[1] + Math.cos(i * 2) * 6, 2 + u * 5, 2 + u * 5, i % 2 ? '#ffd447' : '#fff1b0'); } else { c.globalAlpha = fade * u; txt('❄', p[0], p[1], '#ffffff', 12 + u * 14, 900, 'center'); } });
  c.restore();
}
// ---------- décor de chantier ----------
drawLevel = (prev => function (lvl) { prev(lvl); try { if (lvl && lvl.C && lvl.C.crane === 'tower') g2SkinAnim(); g2DrawTrail(lvl); g2DrawFx(); } catch (e) {} })(drawLevel);
// ---------- crochet ----------
hookBlock = (prev => function (x, y, col) { const k = cosEq('crochet'), o = k && cosItem('crochet', k); if (!o || G.screen !== 'play') return prev(x, y, col);
  const r = prev(x, y, o.col);
  if (k === 'dore') withShadow('rgba(255,210,80,.9)', 14, 0, 0, () => { c.strokeStyle = '#fff1b0'; c.lineWidth = 2; rr(x - 26, y, 52, 46, 8); c.stroke(); });
  if (k === 'neon') withShadow('#ff3fb4', 18, 0, 0, () => { c.strokeStyle = '#3fe8ff'; c.lineWidth = 3; rr(x - 26, y, 52, 46, 8); c.stroke(); });
  if (k === 'sapin') for (let i = 0; i < 5; i++) ell(x - 20 + i * 10, y + 4 + (i % 2) * 4, 3, 3, Math.sin(G.t * 5 + i) > 0 ? ['#ffd447', '#ff4a5a', '#3fe8ff'][i % 3] : '#22302a');
  return r; })(hookBlock);
// ---------- titre et cadre sur l'accueil ----------
function g2Title() { const t = cosEq('titre'), o = t && cosItem('titre', t); return o ? o.n : ''; }
window.g2Title = g2Title;
topBarUI = (prev => function () { prev(); try { if (cosEq('cadre') === 'vitrail') { c.save(); c.lineWidth = 6; const g = c.createLinearGradient(54, 50, 106, 102); ['#ff4a5a', '#ffd447', '#3fe8ff', '#7a5cff', '#3fe39a'].forEach((col, i) => g.addColorStop(i / 4, col)); c.strokeStyle = g; c.beginPath(); c.arc(80, 76, 31, 0, 7); c.stroke(); c.restore(); } } catch (e) {} })(topBarUI);

// ---------- écran « MON STYLE » ----------
function drawCos() {
  screenBg(); button('g2back', 40, 30, 220, 64, '◀ RETOUR', 'rgba(255,255,255,.2)', 'rgba(255,255,255,.1)', '#fff'); T('MON STYLE', 960, 92, '#ffd447', 64, 'center');
  txt('Effets visibles en jeu · aucun avantage en partie · les objets se gagnent dans le Pass Chantier', 960, 140, '#cfe0ff', 19, 700, 'center');
  COS_CAT.forEach(([cat, lab], i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 60 + col * 910, y = 170 + row * 214, w = 890, h = 200;
    rr(x, y, w, h, 22); c.fillStyle = 'rgba(12,18,32,.86)'; c.fill(); txt(lab.toUpperCase(), x + 24, y + 38, '#ffc21a', 20, 900);
    const items = [{ id: null, n: 'Aucun', em: '⛔' }].concat(COS[cat]); const cw = Math.min(200, (w - 40 - (items.length - 1) * 12) / items.length);
    items.forEach((o, j) => { const ix = x + 20 + j * (cw + 12), iy = y + 56, own = !o.id || cosOwn(cat, o.id), eq = (cosEq(cat) || null) === o.id;
      rr(ix, iy, cw, 124, 16); c.fillStyle = eq ? 'rgba(60,242,155,.18)' : 'rgba(255,255,255,.06)'; c.fill(); rr(ix, iy, cw, 124, 16); c.strokeStyle = eq ? '#3cf29b' : own ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.08)'; c.lineWidth = eq ? 3 : 1.5; c.stroke();
      c.save(); c.globalAlpha = own ? 1 : .35; c.font = "44px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.em, ix + cw / 2, iy + 44); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.restore();
      let fs = 16; c.font = `800 ${fs}px Inter`; while (c.measureText(o.n).width > cw - 12 && fs > 11) { fs--; c.font = `800 ${fs}px Inter`; } txt(o.n, ix + cw / 2, iy + 92, own ? '#fff' : 'rgba(255,255,255,.5)', fs, 800, 'center');
      txt(eq ? '✓ ÉQUIPÉ' : own ? 'ÉQUIPER' : '🔒 PASS', ix + cw / 2, iy + 114, eq ? '#3cf29b' : own ? '#9fd6ff' : '#ffb300', 13, 900, 'center');
      G.buttons.push({ id: `g2cos_${cat}_${o.id || 'none'}`, x: ix, y: iy, w: cw, h: 124 }); });
  });
}
drawOnline = (prev => function () { if (G.screen === 'g2cos') return drawCos(); return prev(); })(drawOnline);
act = (prev => function (id) {
  let m;
  if (id === 'g2cos') { sfx.click(); G2.from = G.screen === 'g2cos' ? G2.from : G.screen; G.screen = 'g2cos'; return; }
  if (id === 'g2back' && G.screen === 'g2cos') { sfx.click(); G.screen = ['garage', 'g2pass'].includes(G2.from) ? G2.from : 'title'; if (G.screen === 'g2pass') G2.from = 'title'; return; }
  if ((m = id.match(/^g2cos_(\w+)_(\w+)$/))) { const cat = m[1], it = m[2];
    if (it === 'none') { cosS().eq[cat] = null; writeSave(save); sfx.click(); return; }
    if (!cosOwn(cat, it)) { sfx.click(); return modal({ title: 'OBJET DU PASS CHANTIER', lines: [`${cosItem(cat, it).n} se gagne dans le Pass Chantier.`], yes: 'VOIR LE PASS', onYes: () => act('g2pass'), no: 'OK' }); }
    cosS().eq[cat] = it; writeSave(save); sfx.win(); if (cat === 'son') act('g2cosTest'); return; }
  if (id === 'g2cosTest') { const s = cosEq('son'); if (s === 'cloche') { tone(1046, .6, 'sine', .07); tone(1318, .6, 'sine', .05, .18); tone(1568, .9, 'sine', .05, .36); } if (s === 'klaxon') { tone(392, .16, 'square', .05); tone(392, .22, 'square', .05, .22); } return; }
  if (id.startsWith('of_')) { const o = OUTFITS.find(q => q.id === id.slice(3)); if (o && o.pass && !save.outfits.includes(o.id)) return modal({ title: 'TENUE DU PASS CHANTIER', lines: [`La tenue ${o.name} se gagne dans le Pass Chantier.`], yes: 'VOIR LE PASS', onYes: () => act('g2pass'), no: 'OK' }); }
  return prev(id);
})(act);
// accès : bouton « MON STYLE » dans le garage (onglet peinture & tenue) et sur l'écran du Pass
drawGarage = (prev => function () { prev(); if (GA.tab === 'style') { smallBtn('g2cos', 1440, 196, 420, 56, '✨ MON STYLE · effets & décors', 'buy'); } })(drawGarage);

// ---------- défis du Pass (3 par semaine, gros paquets d'XP) ----------
function weekKey() { const d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-' + Math.ceil(((t - y0) / 864e5 + 1) / 7); }
const DEFIS = [
  { id: 'pp', n: 'Fais 8 « Pile Poil »', goal: 8, xp: 300 }, { id: 'nuit', n: 'Réussis 5 chantiers de nuit', goal: 5, xp: 300 }, { id: 'pow', n: 'Utilise 6 pouvoirs de grue', goal: 6, xp: 250 },
  { id: 'win', n: 'Réussis 25 chantiers', goal: 25, xp: 350 }, { id: 'duel', n: 'Réussis 5 chantiers en duel', goal: 5, xp: 250 }, { id: 'noel', n: 'Livre 4 chantiers de Noël', goal: 4, xp: 300 }];
function defisWeek() { const wk = weekKey(); if (!save.defis || save.defis.wk !== wk) { let h = 0; for (const ch of wk) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const pick = [0, 1, 2, 3, 4, 5].sort((a, b) => ((a * 7 + h) % 11) - ((b * 7 + h) % 11)).slice(0, 3); save.defis = { wk, ids: pick.map(i => DEFIS[i].id), n: {}, done: [] }; writeSave(save); } return save.defis; }
function defiAdd(id, k = 1) { try { if (passEnded()) return; const D = defisWeek(); if (!D.ids.includes(id) || D.done.includes(id)) return; D.n[id] = (D.n[id] || 0) + k; const d = DEFIS.find(q => q.id === id); if (D.n[id] >= d.goal) { D.done.push(id); passAddXp(d.xp); setTimeout(() => toast(`Défi du Pass réussi : ${d.n} · +${d.xp} XP`, '#3cf29b'), 1600); } writeSave(save); } catch (e) {} }
finish = (prev => function (lvl, res) { prev(lvl, res); try { if (res === 'in' || res === 'perfect') { if (res === 'perfect') defiAdd('pp'); if (lvl && lvl.C && lvl.C.night) defiAdd('nuit'); defiAdd('win'); if (lvl && (lvl.noel || G.noelRun)) defiAdd('noel'); if (G.mode === 'duel') defiAdd('duel'); } } catch (e) {} })(finish);
g2Use = (prev => function (kind) { const l = L, before = l && l.g2 ? l.g2.pw : 0; prev(kind); try { if (kind === 'pow' && l && l.g2 && l.g2.pw > before) defiAdd('pow'); } catch (e) {} })(g2Use);

// ---------- essai gratuit de la Grue Cathédrale (1 chantier par saison) ----------
function g2Trial() {
  if (save.g2trial === PASS.s || save.owned.includes('cathedrale')) return;
  save.g2trial = PASS.s; G2.trial = { prev: save.crane.tower }; save.crane.tower = 'cathedrale'; if (!save.owned.includes('cathedrale')) save.owned.push('cathedrale'); save.g2trialOwn = 1; writeSave(save); invalidateCrane();
  const n = Math.max(4, Math.min(save.maxLevel || 4, 19)); G.mode = 'career'; G.runSeed = 0; G.replay = true; G.lives = 3; G.score = 0; G.checkpoint = n; MO = null; startLevel(n); G.screen = 'play';
  setTimeout(() => toast('Essai : Grue Cathédrale · touche P ou bouton doré pour le Coup de cloche', '#ffd447'), 800);
}
function g2TrialEnd() { if (!G2.trial) return; save.crane.tower = G2.trial.prev; if (save.g2trialOwn) { save.owned = save.owned.filter(q => q !== 'cathedrale'); save.g2trialOwn = 0; } G2.trial = null; writeSave(save); invalidateCrane();
  modal({ title: 'ELLE TE PLAÎT ? 🔔', lines: ['La Grue Cathédrale est à toi dès le palier 1 du Pass Or,', 'avec Le Chef, Nadia, Pépé Marcel et 22 objets exclusifs.'], yes: 'VOIR LE PASS OR', onYes: () => act('g2pass'), no: 'PLUS TARD' }); }
afterResult = (prev => function () { const t = !!G2.trial; prev(); if (t) { G.screen = 'title'; g2TrialEnd(); } })(afterResult);
// grues du Pass : possédées seulement si gagnées dans le Pass (jamais via l'essai gratuit, même après une synchro de compte)
function g2KFix(sv, local) { try { if (!sv || !Array.isArray(sv.owned)) return; sv.g2k = Array.isArray(sv.g2k) ? sv.g2k : [];
  const p = sv.pass; if (p && p.s === PASS.s && p.gold && Array.isArray(p.cg)) PASS_G.forEach((r, i) => { if (r[0] === 'k' && p.cg.includes(i + 1) && !sv.g2k.includes(r[1])) sv.g2k.push(r[1]); });
  const keepTrial = local && G2.trial; sv.owned = sv.owned.filter(q => !['cathedrale', 'neon'].includes(q) || sv.g2k.includes(q) || (keepTrial && q === 'cathedrale'));
  if (sv.crane && ['cathedrale', 'neon'].includes(sv.crane.tower) && !sv.owned.includes(sv.crane.tower)) sv.crane.tower = 'elements'; if (!keepTrial) sv.g2trialOwn = 0; } catch (e) {} }
g2KFix(save, true); writeSave(save);
act = (prev => function (id) { if (id === 'g2try') { try { ppTrack('pass_try', passTier()); } catch (e) {} return g2Trial(); } return prev(id); })(act);

// ---------- caisses bonus après le palier 30 ----------
function bonusReady() { const p = passS(); const over = Math.max(0, p.xp - PASS.tiers * PASS.xp); return Math.floor(over / PASS.xp) - (p.bx || 0); }
act = (prev => function (id) { if (id === 'g2bonus') { const n = bonusReady(); if (n <= 0) return; const p = passS(); p.bx = (p.bx || 0) + 1; const gold = p.gold; save.coins += gold ? 150 : 50; if (gold) { const r = RENF[Math.floor(Math.random() * 3)]; save.inv[r.id] = (save.inv[r.id] || 0) + 1; } writeSave(save); sfx.perfect(); toast(gold ? 'Caisse bonus : +150 pièces + 1 renfort' : 'Caisse bonus : +50 pièces', '#ffd447'); return; } return prev(id); })(act);

// ---------- écran du Pass : défis, essai, mon style, bonus ----------
drawPass = (prev => function () {
  prev();
  const D = defisWeek(), p = passS();
  // défis de la semaine (bas de l'écran)
  fillR(0, 930, W, 150, 'rgba(8,12,24,.0)');
  txt('DÉFIS DE LA SEMAINE', 210, 962, '#3cf29b', 18, 900);
  D.ids.forEach((id, i) => { const d = DEFIS.find(q => q.id === id), n = Math.min(d.goal, D.n[id] || 0), ok = D.done.includes(id), x = 210 + i * 420, y = 976;
    rr(x, y, 400, 74, 18); c.fillStyle = ok ? 'rgba(60,242,155,.16)' : 'rgba(255,255,255,.07)'; c.fill(); txt(d.n, x + 18, y + 30, '#fff', 17, 800); txt(ok ? '✓ FAIT' : `+${d.xp} XP`, x + 382, y + 30, ok ? '#3cf29b' : '#ffd447', 16, 900, 'right');
    rr(x + 18, y + 46, 364, 12, 6); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); rr(x + 18, y + 46, Math.max(12, 364 * n / d.goal), 12, 6); c.fillStyle = ok ? '#3cf29b' : '#ffd447'; c.fill(); });
  // boutons à droite (jusqu'à 3)
  const rd = passReady(), bn = bonusReady(), B = [];
  if (rd) B.push(['g2claimall', `TOUT RÉCUPÉRER (${rd})`, 'go']);
  B.push(['g2cos', '✨ MON STYLE', 'blue']);
  if (bn > 0) B.push(['g2bonus', `🎁 CAISSE BONUS (${bn})`, 'go']);
  else if (!p.gold && save.g2trial !== PASS.s && !save.owned.includes('cathedrale')) B.push(['g2try', '🔔 ESSAYER LA CATHÉDRALE', 'buy']);
  B.forEach(([id, lab, k], i) => smallBtnF(id, 1480, 946 + i * 44, 400, 38, lab, k === 'buy' ? 'go' : k === 'blue' ? 'go' : k, 17));
})(drawPass);
// la ligne « tout récupérer » et l'aide passent au-dessus des défis

/* ---------- LOOKS : ce que les autres voient (badge Pass Or, titre, cadre, décor) ---------- */
const PLOOK = {}, LOOK_Q = new Set(); let LOOK_OFF = false;
function myLook() { const p = passS(); return { g: p.gold && !passEnded() ? 1 : 0, t: cosEq('titre') || '', c: cosEq('cadre') || '', d: '' }; }
window.myLook = myLook;
function lookOf(name) { if (!name) return null; if (name === playerName() || (window.ACC && ACC.name && name === ACC.name)) return myLook();
  const k = String(name).trim().toLowerCase(); if (!(k in PLOOK)) { PLOOK[k] = null; if (!LOOK_OFF) LOOK_Q.add(String(name).trim()); } return PLOOK[k]; }
window.lookSet = (name, l) => { if (name && l && typeof l === 'object') PLOOK[String(name).trim().toLowerCase()] = l; };
setInterval(async () => { if (!LOOK_Q.size || LOOK_OFF || typeof SB === 'undefined' || !SB) return; const names = [...LOOK_Q].slice(0, 50); names.forEach(n => LOOK_Q.delete(n));
  try { const { data, error } = await SB.rpc('pp_looks', { p_names: names }); if (error) { if (/function|schema/i.test(error.message || '')) LOOK_OFF = true; return; } Object.keys(data || {}).forEach(k => { PLOOK[k] = data[k]; }); } catch (e) {} }, 1200);
function lookTitle(l) { const o = l && l.t && cosItem('titre', l.t); return o ? o.n : ''; }
function orPill(x, y, h) { const w = h * 3.9; rr(x, y - h / 2, w, h, h / 2); c.fillStyle = lg(x, 0, x + w, 0, [[0, '#ffe27a'], [.5, '#ffc21a'], [1, '#e89a0c']]); c.fill(); txt('PASS OR', x + w / 2, y + h * .3, '#3a2300', h * .58, 900, 'center'); return w; }
// à appeler juste après txt(name, x, y, col, fs, weight) aligné à gauche
function nameDeco(name, x, y, fs, weight, noTitle) { try { const l = lookOf(name); if (!l || (!l.g && !l.t)) return; c.font = `${weight || 800} ${fs}px Inter`; let xx = x + c.measureText(name).width + 12; const h = Math.round(fs * .9), cy = y - fs * .34;
  if (l.g) xx += orPill(xx, cy, h) + 10; const t = noTitle ? '' : lookTitle(l); if (t) txt(`« ${t} »`, xx, y - 1, l.g ? '#ffd447' : '#9fd6ff', Math.round(fs * .72), 800); } catch (e) {} }
window.nameDeco = nameDeco;
function vitrailRing(x, y, r, lw) { c.save(); c.lineWidth = lw; const g = c.createLinearGradient(x - r, y - r, x + r, y + r); ['#ff4a5a', '#ffd447', '#3fe8ff', '#7a5cff', '#3fe39a'].forEach((col, i) => g.addColorStop(i / 4, col)); c.strokeStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); }
// Profil : cadre vitrail, badge Pass Or, titre
drawProfile = (prev => function () { prev(); try { const l = myLook(); if (l.c === 'vitrail') vitrailRing(152, 265, 86, 9);
  const g = gradeOf(); c.font = '900 22px Inter'; let xx = 266 + c.measureText(`⭐ ${GRADES[g][1].toUpperCase()}`).width + 36 + 14; if (l.g) { xx += orPill(xx, 276, 34) + 12; } const t = lookTitle(l); if (t) txt(`« ${t} »`, xx, 285, '#ffd447', 22, 900); } catch (e) {} })(drawProfile);
// Duel en direct : l'adversaire affiche son badge Pass Or / titre
function oppTag(y) { try { if (typeof LV === 'undefined' || !LV.opp) return; const l = LV.opp.look || lookOf(LV.opp.name); if (!l || (!l.g && !l.t)) return; const t = lookTitle(l);
  const label = `${LV.opp.name}${t ? ' · « ' + t + ' »' : ''}`; c.font = '800 22px Inter'; const tw = c.measureText(label).width, pw = l.g ? 62 : 0, w = tw + pw + 50, x = 960 - w / 2;
  rr(x, y - 26, w, 44, 22); c.fillStyle = l.g ? 'rgba(255,194,26,.18)' : 'rgba(255,255,255,.1)'; c.fill(); let xx = x + 22; if (l.g) xx += orPill(xx, y - 4, 26) + 12; txt(label, xx, y + 4, l.g ? '#ffd447' : '#cfe0ff', 22, 800); } catch (e) {} }
window.oppTag = oppTag;

/* ---------- PEINTURES DU PASS : motifs dessinés sur la grue ---------- */
function g2SkinDecor(sk, night) { const mx = TOWER.mx, jt = TOWER.jt, jr = towerJibEnd(), top = jt + 4, bot = jt + 42;
  if (sk === 'vitrail') { const cols = ['rgba(220,40,60,.85)', 'rgba(255,200,40,.85)', 'rgba(40,140,230,.85)', 'rgba(60,190,110,.85)', 'rgba(150,70,200,.85)'];
    c.save(); let i = 0; for (let x = mx + 74; x < jr - 40; x += 46, i++) { c.fillStyle = cols[i % 5]; c.beginPath(); if (i % 2) { c.moveTo(x, top); c.lineTo(x + 46, top); c.lineTo(x + 23, bot); } else { c.moveTo(x, bot); c.lineTo(x + 46, bot); c.lineTo(x + 23, top); } c.fill(); }
    for (let y = GY - 60, k = 0; y > jt + 60; y -= 44, k++) { c.fillStyle = cols[(k + 2) % 5]; c.fillRect(mx + 10, y - 34, 50, 30); }
    c.strokeStyle = '#d9a92a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(mx + 74, top); c.lineTo(jr - 40, top); c.moveTo(mx + 74, bot); c.lineTo(jr - 40, bot); c.stroke();
    if (night) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25; c.fillStyle = '#ffd27a'; c.fillRect(mx + 74, top, jr - mx - 114, bot - top); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } c.restore(); }
  if (sk === 'nuit') { c.save(); let sd = 3; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) { const onJib = i < 46, x = onJib ? mx + 74 + r() * (jr - mx - 120) : mx + 8 + r() * 54, y = onJib ? top + r() * (bot - top) : jt + 60 + r() * (GY - jt - 120), z = 1 + r() * 2.2; withShadow('rgba(255,255,220,.9)', night ? 10 : 5, 0, 0, () => ell(x, y, z, z, '#fffbe0')); }
    c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(mx - 120, jt + 20, 16, 0, 7); c.fill(); c.fillStyle = '#262e66'; c.beginPath(); c.arc(mx - 112, jt + 15, 14, 0, 7); c.fill(); c.restore(); }
  if (sk === 'guirlandes') { c.save(); c.strokeStyle = '#1d6a3c'; c.lineWidth = 6; c.beginPath(); for (let x = mx + 74; x < jr - 60; x += 120) { c.moveTo(x, top); c.quadraticCurveTo(x + 60, bot + 26, x + 120, top); } c.stroke();
    c.strokeStyle = '#2a8a4c'; c.lineWidth = 2; c.stroke(); for (let x = mx + 74; x < jr - 60; x += 120) { fillR(x - 6, top - 6, 12, 10, '#c8323c'); ell(x, top - 8, 5, 5, '#ffd447'); }
    c.strokeStyle = '#f2f2f2'; c.lineWidth = 7; c.setLineDash([16, 16]); c.beginPath(); c.moveTo(mx + 35, GY - 30); c.lineTo(mx + 35, jt + 50); c.stroke(); c.setLineDash([]); c.restore(); } }
// guirlandes qui clignotent (par image, très léger)
const G2BULB = [];
function g2SkinAnim() { if (save.skin !== 'guirlandes' || !G.screen || G.screen !== 'play' || save.crane.mode === 'crawler') return; const mx = TOWER.mx, jt = TOWER.jt, jr = towerJibEnd(), top = jt + 4, bot = jt + 42, t = G.t || 0;
  let i = 0; for (let x = mx + 74; x < jr - 60; x += 120) for (let k = 1; k < 6; k++, i++) { const u = k / 6, px = x + 120 * u, py = top + (bot + 26 - top) * 2 * u * (1 - u) * 2 * .5 + 4; if (Math.sin(t * 3 + i * 1.3) < -.1) continue;
    const col = ['#ffd447', '#ff4a5a', '#4ab0ff', '#7dff8a'][i % 4], gs = G2BULB[i % 4] || (G2BULB[i % 4] = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 28; const g = cv.getContext('2d'), q = g.createRadialGradient(14, 14, 1, 14, 14, 14); q.addColorStop(0, '#fffbe6'); q.addColorStop(.3, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 28, 28); return cv; })()); c.drawImage(gs, px - 12, py - 12, 24, 24); } }

/* ---------- GRUE CATHÉDRALE : habillage gothique (mât en pilier sculpté + flèche en arcades) ---------- */
function g2Gothic(mx, jt, jr, night) { const mw = 70, top = jt + 50, base = GY - 58, jh = 46, x0 = mx + mw, x1 = jr - 24;
  const gold = (a, b) => lg(a, 0, b, 0, [[0, '#8a6208'], [.3, '#e8b923'], [.5, '#ffe58a'], [.7, '#e0ad1c'], [1, '#7a5506']]), glass = ['#c8283c', '#2f6fd1', '#e8b923', '#2a9a55', '#8a3ab8'];
  c.save();
  // pilier : fond doré + fenêtres en ogive avec vitraux
  c.fillStyle = gold(mx - 4, mx + mw + 4); c.fillRect(mx - 4, top, mw + 8, base - top);
  let k = 0; for (let y = base - 12; y > top + 70; y -= 86, k++) { const wx = mx + 15, ww = 40, wh = 64;
    c.fillStyle = '#5a3f06'; c.beginPath(); c.moveTo(wx - 4, y + 4); c.lineTo(wx - 4, y - wh + 18); c.quadraticCurveTo(wx + ww / 2, y - wh - 18, wx + ww + 4, y - wh + 18); c.lineTo(wx + ww + 4, y + 4); c.fill();
    const g1 = c.createLinearGradient(0, y - wh, 0, y); g1.addColorStop(0, glass[k % 5]); g1.addColorStop(.5, glass[(k + 2) % 5]); g1.addColorStop(1, glass[(k + 1) % 5]); c.fillStyle = g1;
    c.beginPath(); c.moveTo(wx, y); c.lineTo(wx, y - wh + 18); c.quadraticCurveTo(wx + ww / 2, y - wh - 10, wx + ww, y - wh + 18); c.lineTo(wx + ww, y); c.fill();
    c.strokeStyle = '#5a3f06'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(wx + ww / 2, y); c.lineTo(wx + ww / 2, y - wh + 4); c.moveTo(wx, y - wh / 2); c.lineTo(wx + ww, y - wh / 2); c.stroke();
    if (night) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,200,120,.35)'; c.fillRect(wx, y - wh + 6, ww, wh - 6); c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = '#ffe58a'; c.fillRect(mx - 4, y + 8, mw + 8, 5); }
  // contreforts dorés de chaque côté du pilier
  [mx - 16, mx + mw + 4].forEach(bx => { c.fillStyle = gold(bx, bx + 12); c.fillRect(bx, top + 40, 12, base - top - 40); for (let y = top + 40; y < base; y += 120) { c.fillStyle = '#ffe58a'; c.beginPath(); c.moveTo(bx - 2, y); c.lineTo(bx + 6, y - 22); c.lineTo(bx + 14, y); c.fill(); } });
  // flèche : bandeau doré + arcades gothiques ajourées
  c.fillStyle = gold(0, 1); c.fillStyle = lg(0, jt - 4, 0, jt + jh + 4, [[0, '#ffe58a'], [.35, '#e8b923'], [1, '#8a6208']]); c.fillRect(x0, jt - 4, x1 - x0, jh + 8);
  const aw = 40; for (let x = x0 + 6; x < x1 - aw; x += aw + 6) { c.fillStyle = night ? '#3a2a10' : '#2a2f3a'; c.beginPath(); c.moveTo(x, jt + jh - 2); c.lineTo(x, jt + 20); c.quadraticCurveTo(x + aw / 2, jt - 6, x + aw, jt + 20); c.lineTo(x + aw, jt + jh - 2); c.fill();
    if (night) { c.fillStyle = 'rgba(255,190,90,.55)'; c.fill(); }
    c.fillStyle = '#ffe58a'; c.beginPath(); c.arc(x + aw / 2, jt + 22, 5, 0, 7); c.fill(); c.strokeStyle = '#8a6208'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + aw / 2, jt + 27); c.lineTo(x + aw / 2, jt + jh - 2); c.stroke(); }
  c.fillStyle = '#ffe58a'; c.fillRect(x0, jt - 6, x1 - x0, 3); c.fillStyle = '#7a5506'; c.fillRect(x0, jt + jh + 2, x1 - x0, 4);
  // pinacles sur la flèche
  for (let x = x0 + 26; x < x1 - 20; x += 138) { c.fillStyle = '#e8b923'; c.beginPath(); c.moveTo(x - 7, jt - 4); c.lineTo(x, jt - 30); c.lineTo(x + 7, jt - 4); c.fill(); ell(x, jt - 32, 3, 3, '#fff1b0'); }
  // contrepoids : rosace
  const rx = 124, ry = jt + 90, R = 42; c.fillStyle = '#7a5506'; c.beginPath(); c.arc(rx, ry, R + 6, 0, 7); c.fill();
  const rg = c.createRadialGradient(rx, ry, 3, rx, ry, R); rg.addColorStop(0, '#fff1b0'); rg.addColorStop(.35, '#3d6fb8'); rg.addColorStop(.7, '#a8324a'); rg.addColorStop(1, '#2c3550'); c.fillStyle = rg; c.beginPath(); c.arc(rx, ry, R, 0, 7); c.fill();
  c.strokeStyle = '#ffe58a'; c.lineWidth = 2.5; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(rx + Math.cos(a) * 9, ry + Math.sin(a) * 9); c.lineTo(rx + Math.cos(a) * R, ry + Math.sin(a) * R); c.stroke(); } c.beginPath(); c.arc(rx, ry, 9, 0, 7); c.stroke(); c.beginPath(); c.arc(rx, ry, R * .6, 0, 7); c.stroke();
  if (night) withShadow('rgba(255,200,120,.9)', 30, 0, 0, () => { c.globalAlpha = .35; ell(rx, ry, R, R, '#ffd27a'); c.globalAlpha = 1; });
  c.restore(); }
/* ---------- GRUE NÉON : structure sombre entièrement soulignée de néons ---------- */
function g2NeonFrame(mx, jt, jr, night) { const mw = 70, top = jt + 50, base = GY - 58, jh = 46, x0 = mx + mw, x1 = jr - 24, P = '#ff3fb4', C = '#3fe8ff', V = '#9a5cff';
  c.save(); c.fillStyle = '#10142a'; c.fillRect(mx - 2, top, mw + 4, base - top); c.fillRect(x0, jt - 3, x1 - x0, jh + 6);
  const tube = (col, w, f) => withShadow(col, night ? 22 : 12, 0, 0, () => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); f(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = w * .35; c.beginPath(); f(); c.stroke(); });
  tube(V, 3, () => { for (let y = base; y > top; y -= mw) { const y2 = Math.max(top, y - mw); c.moveTo(mx + 4, y); c.lineTo(mx + mw - 4, y2); c.moveTo(mx + mw - 4, y); c.lineTo(mx + 4, y2); } });
  tube(P, 4, () => { c.moveTo(mx + 2, base); c.lineTo(mx + 2, top); }); tube(C, 4, () => { c.moveTo(mx + mw - 2, base); c.lineTo(mx + mw - 2, top); });
  tube(V, 3, () => { for (let x = x0; x < x1 - jh; x += jh) { c.moveTo(x, jt + jh); c.lineTo(x + jh / 2, jt + 2); c.lineTo(x + jh, jt + jh); } });
  c.restore(); }

/* ---------- POP-UP DE LANCEMENT : Noël + Pass Chantier (une fois par joueur, jusqu'à la fin de l'événement) ---------- */
const PROMO = { id: 'noelpass1', until: '2027-01-01', snow: null };
function promoDue() { return false; /* pop-up retiré du jeu : il est sur le site vitrine */ try { const d = (typeof todayKey === 'function') ? todayKey() : ''; return save.promo !== PROMO.id && d <= PROMO.until && !G.tuto && !MO && (save.maxLevel || 1) > 1 && (typeof NOEL_SHOW === 'undefined' || !NOEL_SHOW.length); } catch (e) { return false; } }
function drawPromo() { const t = G.t || 0, noel = typeof noelActive === 'function' && noelActive();
  if (G2.promoT === undefined) G2.promoT = t; const u = Math.min(1, (t - G2.promoT) / .28), e = 1 - Math.pow(1 - u, 3);
  fillR(0, 0, W, H, `rgba(4,6,16,${.62 * e})`); G.buttons = [];
  const w = 1040, h = 600, x = 960 - w / 2, y = 540 - h / 2;
  c.save(); c.globalAlpha = e; c.translate(960, 540); c.scale(.92 + .08 * e, .92 + .08 * e); c.translate(-960, -540);
  withShadow('rgba(0,0,0,.55)', 40, 0, 14, () => { rr(x, y, w, h, 32); c.fillStyle = '#141a3a'; c.fill(); });
  rr(x, y, w, h, 32); c.strokeStyle = 'rgba(255,212,71,.85)'; c.lineWidth = 3; c.stroke();
  // visuel à gauche : la Grue Cathédrale sous la neige
  const vx = x + 24, vy = y + 24, vw = 360, vh = h - 48;
  c.save(); rr(vx, vy, vw, vh, 22); c.clip(); c.fillStyle = lg(vx, vy, vx, vy + vh, [[0, '#1c2b6e'], [1, '#3a1450']]); c.fillRect(vx, vy, vw, vh);
  fillR(vx, vy, vw, vh, rg(vx + vw / 2, vy + vh * .55, 10, 260, [[0, 'rgba(255,200,90,.35)'], [1, 'rgba(255,200,90,0)']]));
  try { c.drawImage(cranePreview('tower', 'cathedrale'), 120, 0, 560, 880, vx + 10, vy + 40, 560 * .6, 880 * .6); } catch (e2) {}
  if (!PROMO.snow) { PROMO.snow = []; for (let i = 0; i < 40; i++) PROMO.snow.push([Math.random(), Math.random(), .5 + Math.random()]); }
  PROMO.snow.forEach(([a, b, s]) => ell(vx + ((a * vw + Math.sin(t + b * 9) * 12) % vw), vy + ((b * vh + t * 30 * s) % vh), 2.2 * s, 2.2 * s, 'rgba(255,255,255,.85)'));
  c.restore(); rr(vx + 18, vy + 18, 150, 34, 17); c.fillStyle = '#ff3d5a'; c.fill(); txt('NOUVEAU', vx + 93, vy + 41, '#fff', 16, 900, 'center');
  // texte à droite
  const tx = x + 420; T('C\'EST NOËL', tx, y + 100, '#ffd447', 52); T('SUR LE CHANTIER !', tx, y + 160, '#fff', 52);
  const row = (yy, em, col, title, sub) => { ell(tx + 26, yy, 26, 26, col); c.fillStyle = '#fff'; c.font = "26px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(em, tx + 26, yy + 1); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    txt(title, tx + 68, yy - 4, '#fff', 24, 900); txt(sub, tx + 68, yy + 24, '#a9b8d8', 18, 700); };
  row(y + 236, '🎄', 'rgba(125,211,255,.22)', 'Le Grand Chantier de Noël', noel ? `15 chantiers enneigés · encore ${noelDaysLeft()} jours` : '15 chantiers enneigés');
  row(y + 320, '⭐', 'rgba(255,212,71,.22)', 'Pass Chantier · Saison 1', 'Grue Cathédrale, Grue Néon et 30 paliers');
  const bw = noel ? 280 : 580; if (noel) smallBtn('g2pr_noel', tx, y + 410, bw, 72, 'JOUER NOËL', 'go'); smallBtn('g2pr_pass', noel ? tx + 300 : tx, y + 410, bw, 72, 'VOIR LE PASS', 'buy');
  txt('Plus tard', tx + 290, y + 540, 'rgba(255,255,255,.55)', 19, 800, 'center'); G.buttons.push({ id: 'g2pr_close', x: tx + 200, y: y + 512, w: 180, h: 44 });
  ell(x + w - 34, y + 34, 20, 20, 'rgba(255,255,255,.12)'); txt('✕', x + w - 34, y + 42, '#fff', 20, 900, 'center'); G.buttons.push({ id: 'g2pr_close', x: x + w - 64, y: y + 4, w: 60, h: 60 });
  c.restore();
}
drawTitle = (prev => function () { prev(); try { if (G2.promo || (promoDue() && (G2.promoWait = G2.promoWait || G.t) && G.t - G2.promoWait > 1.2)) { G2.promo = true; drawPromo(); } } catch (e) {} })(drawTitle);
act = (prev => function (id) {
  if (id === 'g2pr_close' || id === 'g2pr_pass' || id === 'g2pr_noel') { save.promo = PROMO.id; G2.promo = false; writeSave(save); try { ppTrack('promo_' + id.slice(5)); } catch (e) {} sfx.click();
    if (id === 'g2pr_pass') return act('g2pass'); if (id === 'g2pr_noel') return act('noelOpen'); return; }
  if (G2.promo && G.screen === 'title') return; return prev(id); })(act);

/* ---------- DÉFI ENTRE AMIS : le partage d'un « Pile Poil » envoie l'ami directement sur ce chantier ---------- */
(function () { try { const q = new URLSearchParams(location.search), d = q.get('defi');
  if (d && /^\d{1,3}$/.test(d)) { const n = Math.max(1, Math.min(50, +d)), de = (q.get('de') || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').slice(0, 16) || 'Un ami';
    sessionStorage.setItem('ppDefi', JSON.stringify({ n, de })); ppTrack('defi_open'); }
  const s = JSON.parse(sessionStorage.getItem('ppDefi') || 'null'); if (s) G2.defi = s; } catch (e) {} })();
// lien partagé après un « Pile Poil » (carrière France) : ?defi=N&de=Pseudo
act = (prev => function (id) {
  if (id === 'poseShare' && G.pose && G.mode === 'career' && (window.REGION || 'fr') === 'fr' && !(typeof noelActive === 'function' && G.noel)) {
    const nm = playerName(); window.PP_DEFI_Q = `${ppRef() ? '&' : '?'}defi=${G.pose.n}${nm ? '&de=' + encodeURIComponent(nm) : ''}`;
    setTimeout(() => { window.PP_DEFI_Q = ''; }, 4000); }
  if (id === 'g2defi_go' && G2.defi) { sfx.click(); ppTrack('defi_try'); G2.defi.on = true; G2.defi.m0 = save.maxLevel; G.mode = 'career'; G.replay = true; startLevel(G2.defi.n); return; }
  if (id === 'g2defi_x') { G2.defi = null; try { sessionStorage.removeItem('ppDefi'); } catch (e) {} return; }
  return prev(id); })(act);
finish = (prev => function (lvl, res) { const r = prev.apply(this, arguments);
  try { if (G2.defi && G2.defi.on && lvl && lvl.C && lvl.C.n === G2.defi.n) { G2.defi.on = false; if (G2.defi.m0 && save.maxLevel > G2.defi.m0) { save.maxLevel = G2.defi.m0; writeSave(save); }
    if (res === 'perfect') { toast(`⚔️ Défi relevé ! Tu as fait PILE POIL comme ${G2.defi.de}`, '#ffd447'); ppTrack('defi_win'); G2.defi = null; sessionStorage.removeItem('ppDefi'); }
    else toast(`Presque ! Il te faut un PILE POIL pour battre ${G2.defi.de}`, '#ff9a6a'); } } catch (e) {} return r; })(finish);
// le défi prend la place de la ligne « Carrière France · niveau… » (aucun bouton recouvert)
function drawDefiCard() { if (!G2.defi || G2.defi.on || G.tuto || MO || G2.promo || (window.REGION || 'fr') !== 'fr') return;
  const cb = G.buttons.find(q => q.id === 'career'); if (!cb) return; const x = cb.x - 10, y = cb.y - 4, w = cb.w + 20, h = cb.h + 8;
  G.buttons = G.buttons.filter(q => q !== cb);
  rr(x, y, w, h, h / 2); c.fillStyle = '#1a1446'; c.fill(); rr(x, y, w, h, h / 2); c.strokeStyle = '#ffd447'; c.lineWidth = 3; c.stroke();
  txt(`⚔️ ${G2.defi.de} a posé PILE POIL au chantier ${G2.defi.n} · à toi !`, x + 28, y + h / 2 + 8, '#fff', 22, 900);
  smallBtnF('g2defi_go', x + w - 220, y + 7, 160, h - 14, 'RELEVER', 'go', 21); G.buttons.push({ id: 'g2defi_go', x, y, w: w - 60, h });
  txt('✕', x + w - 30, y + h / 2 + 8, 'rgba(255,255,255,.55)', 20, 900, 'center'); G.buttons.push({ id: 'g2defi_x', x: x + w - 56, y, w: 56, h }); }
drawTitle = (prev => function () { prev(); try { drawDefiCard(); } catch (e) {} })(drawTitle);

// accueil : le chantier de démonstration ne compte jamais (pas de pièces, pas de son, pas de progression)
finish = (prev => function (lvl, res) { if (lvl && lvl.demo) { lvl.phase = 'done'; lvl.result = res; lvl.doneT = 0; return; } return prev.apply(this, arguments); })(finish);

// =====================================================================
//  PASS : vraies vignettes dessinées pour chaque récompense (au lieu de petits émojis)
//  tenue = le grutier en tenue · peinture = la grue peinte · crochet = le vrai crochet coloré
//  bulle = la bulle avec son texte · trace = charge + traînée · effet = l'effet animé
//  son = haut-parleur + ondes · titre = plaque gravée · cadre = vitrail · renfort = bouton du jeu
// =====================================================================
function rwArt(r, x, y, big) {
  const k = big ? 1.12 : 1, t = G.t || 0, cx = x, cy = y - 12;
  const glow = (col, fn) => withShadow(col, 18, 0, 0, fn);
  if (r[0] === 't') {   // tenue : buste du grutier en gros plan (casque, veste, gilet à bandes)
    const o = OUTFITS.find(q => q.id === r[1]); if (!o) return false; const S = k;
    c.save(); c.translate(cx, cy + 4); c.scale(S, S);
    withShadow('rgba(0,0,0,.4)', 10, 0, 4, () => { c.fillStyle = o.jacket; c.beginPath(); c.moveTo(-46, 40); c.quadraticCurveTo(-44, 4, -22, -2); c.lineTo(22, -2); c.quadraticCurveTo(44, 4, 46, 40); c.closePath(); c.fill(); });
    c.fillStyle = o.vest; c.beginPath(); c.moveTo(-34, 40); c.lineTo(-30, 2); c.lineTo(-10, -2); c.lineTo(-6, 40); c.closePath(); c.fill(); c.beginPath(); c.moveTo(34, 40); c.lineTo(30, 2); c.lineTo(10, -2); c.lineTo(6, 40); c.closePath(); c.fill();
    fillR(-33, 18, 27, 6, o.stripe); fillR(6, 18, 27, 6, o.stripe); fillR(-32, 30, 26, 5, o.stripe); fillR(6, 30, 26, 5, o.stripe);
    fillR(-7, -8, 14, 10, '#d9a07a'); ell(0, -26, 18, 20, '#e3ae86'); ell(-6, -26, 2.2, 2.6, '#2b2f36'); ell(6, -26, 2.2, 2.6, '#2b2f36'); c.strokeStyle = '#8a4a2a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -20, 6, .2, Math.PI - .2); c.stroke();
    withShadow('rgba(0,0,0,.3)', 6, 0, 2, () => { c.fillStyle = o.helm; c.beginPath(); c.ellipse(0, -38, 22, 16, 0, Math.PI, 0); c.fill(); rr(-26, -40, 52, 7, 3); c.fill(); }); fillR(-3, -54, 6, 14, 'rgba(255,255,255,.35)');
    c.restore(); return true;
  }
  if (r[0] === 's' || r[0] === 'k') {   // peinture / grue : gros plan sur la flèche, le chariot et le crochet
    const sk = r[0] === 's' ? SKINS.find(q => q.id === r[1]) : null; if (r[0] === 's' && !sk) return false;
    const keep = save.skin; if (sk) save.skin = sk.id; let pv; try { pv = cranePreview('tower', r[0] === 'k' ? r[1] : 'elements'); } finally { save.skin = keep; }
    const w = 200 * k, h = 104 * k; c.save(); rr(x - w / 2, y - 76, w, h, 12); c.clip(); fillR(x - w / 2, y - 76, w, h, 'rgba(120,170,220,.16)');
    if (r[0] === 'k') c.drawImage(pv, 60, 60, 1500, 780, x - w / 2, y - 76, w, h);
    else c.drawImage(pv, 40, 30, 880, 458, x - w / 2, y - 76, w, h);
    c.restore(); return true;
  }
  if (r[0] === 'r') {   // renfort : le même bouton rond que pendant le jeu, dessiné (pas d'émoji)
    const R = RENF.find(q => q.id === r[1]); if (!R) return false; const q = 34 * k;
    withShadow('rgba(0,0,0,.45)', 10, 0, 4, () => ell(cx, cy, q, q, R.col)); ell(cx, cy - q * .3, q * .78, q * .52, 'rgba(255,255,255,.16)');
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, q, 0, 7); c.stroke();
    c.save(); c.translate(cx, cy); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round';
    if (R.id === 'ralenti') { c.lineWidth = 4; c.beginPath(); c.arc(0, 3, 16, 0, 7); c.stroke(); fillR(-5, -19, 10, 5, '#fff'); c.lineWidth = 3.5; ln(0, 3, 0, -8, '#fff', 3.5); ln(0, 3, 8, 7, '#fff', 3.5); }
    else if (R.id === 'viseur') { c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 9, 0, 7); c.stroke(); ell(0, 0, 3.5, 3.5, '#fff'); ln(-24, 0, -19, 0, '#fff', 3); ln(19, 0, 24, 0, '#fff', 3); ln(0, -24, 0, -19, '#fff', 3); ln(0, 19, 0, 24, '#fff', 3); }
    else { c.lineWidth = 9; c.beginPath(); c.arc(0, -2, 12, Math.PI, 0); c.stroke(); ln(-12, -2, -12, 14, '#fff', 9); ln(12, -2, 12, 14, '#fff', 9); c.lineCap = 'butt'; ln(-12, 9, -12, 16, '#d9e2ec', 9); ln(12, 9, 12, 16, '#d9e2ec', 9); }
    c.restore();
    if (r[2] > 1) { const s = '×' + r[2]; c.font = '900 20px Inter'; const w = c.measureText(s).width + 18; rr(cx + q - 22, cy - q - 6, w, 28, 14); c.fillStyle = '#fff'; c.fill(); txt(s, cx + q - 22 + w / 2, cy - q + 14, '#14233f', 20, 900, 'center'); }
    return true;
  }
  if (r[0] !== 'x') return false;
  const cat = r[1], id = r[2], it = cosItem(cat, id); if (!it) return false;
  c.save();
  if (cat === 'crochet') {   // le vrai moufle + crochet, aux couleurs de l'objet
    c.translate(cx, cy - 50); c.scale(1.45 * k, 1.45 * k); ln(-6, -30, -6, 0, '#1d2026', 3); ln(6, -30, 6, 0, '#1d2026', 3);
    glow(it.col + '99', () => hookBlock(0, 0, it.col));
    if (id === 'sapin') { c.fillStyle = '#1d8a4c'; c.beginPath(); c.moveTo(0, 50); c.lineTo(-16, 78); c.lineTo(16, 78); c.fill(); fillR(-3, 78, 6, 6, '#7a4a22'); ell(0, 48, 4, 4, '#ffd447'); }
    if (id === 'neon') { c.strokeStyle = '#3fe8ff'; c.lineWidth = 2; rr(-29, -3, 58, 52, 10); c.stroke(); }
  } else if (cat === 'bulle') {   // la bulle du grutier, avec son texte
    const s = it.n.replace(/[«»]/g, '').trim(); c.font = '900 22px Inter'; const w = Math.min(176, c.measureText(s).width + 34), h = 50, bx = cx - w / 2, by = cy - 40;
    withShadow('rgba(0,0,0,.4)', 12, 0, 5, () => { rr(bx, by, w, h, 22); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(cx - 18, by + h - 2); c.lineTo(cx - 30, by + h + 22); c.lineTo(cx + 2, by + h - 2); c.fill(); });
    let fs = 22; while (c.measureText(s).width > w - 22 && fs > 14) { fs--; c.font = `900 ${fs}px Inter`; } txt(s, cx, by + 33, '#14233f', fs, 900, 'center');
  } else if (cat === 'trace') {   // une charge qui file, avec sa traînée
    const bx = cx + 40, by = cy - 4;
    for (let i = 0; i < 14; i++) { const u = i / 14, px = bx - 30 - u * 120, py = by + Math.sin(u * 3 + t * 4) * 6 - u * 14, a = 1 - u;
      if (id === 'or') { c.globalAlpha = a; c.fillStyle = i % 2 ? '#ffe27a' : '#ffb020'; c.beginPath(); for (let j = 0; j < 8; j++) { const aa = j * Math.PI / 4, rr1 = j % 2 ? 3 : 8 * (1 - u * .5); c.lineTo(px + Math.cos(aa) * rr1, py + Math.sin(aa) * rr1); } c.fill(); }
      else if (id === 'flocons') { c.globalAlpha = a; c.strokeStyle = '#e6f7ff'; c.lineWidth = 2.2; const s2 = 7 * (1 - u * .4); for (let j = 0; j < 3; j++) { const aa = j * Math.PI / 3; ln(px - Math.cos(aa) * s2, py - Math.sin(aa) * s2, px + Math.cos(aa) * s2, py + Math.sin(aa) * s2, '#e6f7ff', 2.2); } }
      else { c.globalAlpha = a * .85; ell(px, py, 14 * (1 - u * .7), 9 * (1 - u * .7), i % 2 ? '#ff3fb4' : '#3fe8ff'); } }
    c.globalAlpha = 1; withShadow('rgba(0,0,0,.45)', 8, 0, 4, () => { rr(bx - 26, by - 18, 52, 36, 6); c.fillStyle = lg(bx - 26, by - 18, bx + 26, by + 18, [[0, '#d7dade'], [1, '#8f969e']]); c.fill(); });
  } else if (cat === 'effet') {   // l'effet qui éclate sur la pose
    const gy = cy + 26; rr(cx - 50, gy, 100, 12, 4); c.fillStyle = '#5a3a1e'; c.fill(); rr(cx - 22, gy - 26, 44, 26, 5); c.fillStyle = '#b5bcc4'; c.fill();
    if (id === 'confettis') { const cols = ['#ffd447', '#ff5a8a', '#3fe8ff', '#7cff6b', '#ffffff']; for (let i = 0; i < 22; i++) { const a = -Math.PI * (.1 + .8 * ((i * 37) % 22) / 22), d = 30 + (i * 13) % 46; c.save(); c.translate(cx + Math.cos(a) * d, gy - 20 + Math.sin(a) * d); c.rotate(i + t * 3); fillR(-4, -2, 8, 4, cols[i % 5]); c.restore(); } }
    else if (id === 'boulons') { for (let i = 0; i < 9; i++) { const px = cx - 60 + (i * 41) % 120, py = gy - 70 + ((i * 29 + t * 60) % 60); c.fillStyle = '#9aa3ad'; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(px + Math.cos(j * Math.PI / 3) * 7, py + Math.sin(j * Math.PI / 3) * 7); c.fill(); ell(px, py, 2.5, 2.5, '#4a5058'); } }
    else if (id === 'eclair') { glow('#ff3fb4', () => { c.strokeStyle = '#ffd1f0'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(cx + 18, gy - 82); c.lineTo(cx - 6, gy - 48); c.lineTo(cx + 10, gy - 46); c.lineTo(cx - 12, gy - 14); c.stroke(); }); glow('#3fe8ff', () => { c.strokeStyle = '#3fe8ff'; c.lineWidth = 2; c.stroke(); }); }
    else if (id === 'cathedrale') { c.save(); c.globalAlpha = .55; for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; ln(cx, gy - 40, cx + Math.cos(a) * 70, gy - 40 + Math.sin(a) * 70, '#ffd447', 3); } c.restore();
      glow('#ffd447', () => { c.fillStyle = '#e8b923'; c.beginPath(); c.moveTo(cx - 18, gy - 26); c.quadraticCurveTo(cx - 18, gy - 62, cx, gy - 64); c.quadraticCurveTo(cx + 18, gy - 62, cx + 18, gy - 26); c.closePath(); c.fill(); ell(cx, gy - 24, 5, 5, '#8f6a08'); }); }
  } else if (cat === 'son') {   // haut-parleur + ondes
    const pulse = (Math.sin(t * 6) + 1) / 2; c.fillStyle = '#e6eef8'; c.beginPath(); c.moveTo(cx - 44, cy - 14); c.lineTo(cx - 28, cy - 14); c.lineTo(cx - 6, cy - 34); c.lineTo(cx - 6, cy + 14); c.lineTo(cx - 28, cy - 6 + 8); c.lineTo(cx - 44, cy + 2); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,212,71,${(.9 - i * .25) * (.6 + .4 * pulse)})`; c.lineWidth = 4; c.beginPath(); c.arc(cx - 2, cy - 10, 16 + i * 13, -.75, .75); c.stroke(); }
    c.font = `30px 'Noto Color Emoji','Apple Color Emoji',sans-serif`; c.textAlign = 'center'; c.fillText(it.em, cx + 56, cy + 24); c.textAlign = 'left';
  } else if (cat === 'titre') {   // plaque gravée
    const s = it.n.toUpperCase(); c.font = '900 17px Inter'; const w = Math.min(190, c.measureText(s).width + 36), bx = cx - w / 2, by = cy - 26;
    withShadow('rgba(0,0,0,.45)', 10, 0, 4, () => { rr(bx, by, w, 46, 10); c.fillStyle = lg(bx, by, bx, by + 46, [[0, '#2b3350'], [1, '#141a2c']]); c.fill(); });
    c.strokeStyle = '#e8b923'; c.lineWidth = 3; rr(bx, by, w, 46, 10); c.stroke(); let fs = 17; while (c.measureText(s).width > w - 20 && fs > 11) { fs--; c.font = `900 ${fs}px Inter`; } txt(s, cx, by + 29, '#ffd447', fs, 900, 'center');
    for (const sx of [bx + 8, bx + w - 8]) ell(sx, by + 23, 2.5, 2.5, '#e8b923');
  } else if (cat === 'cadre') {   // cadre vitrail autour du portrait
    const R = 40 * k, cols = ['#3a5bb0', '#c8323c', '#e8b923', '#1d8a4c', '#7a3ab0', '#3fa8e8'];
    for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 6]; c.beginPath(); c.arc(cx, cy, R, i * Math.PI / 6, (i + 1) * Math.PI / 6); c.arc(cx, cy, R - 12, (i + 1) * Math.PI / 6, i * Math.PI / 6, true); c.closePath(); c.fill(); }
    c.strokeStyle = '#1d2026'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ln(cx + Math.cos(a) * (R - 12), cy + Math.sin(a) * (R - 12), cx + Math.cos(a) * R, cy + Math.sin(a) * R, '#1d2026', 2); }
    c.beginPath(); c.arc(cx, cy, R - 12, 0, 7); c.save(); c.clip(); fillR(cx - R, cy - R, 2 * R, 2 * R, '#d9f2ff'); person2(cx, cy + 44, .62, 1, { vest: '#ff7a1a', helm: '#ffd447', skin: '#e3ae86', pants: '#2b3a55', shirt: '#2b3a55' }, {}); c.restore();
  } else { c.restore(); return false; }
  c.restore(); return true;
}
g2RwIcon = (prev => function (r, x, y, big, dim) {
  if (!['t', 's', 'r', 'x', 'k'].includes(r[0])) return prev.apply(this, arguments);
  c.save(); if (dim) c.globalAlpha = .55; let ok = false; try { ok = rwArt(r, x, y, big); } catch (e) { ok = false; } c.restore();
  if (!ok) return prev.apply(this, arguments);
  const [lab] = rwLabel(r); let fs = 19; c.font = `800 ${fs}px Inter`; while (c.measureText(lab).width > 200 && fs > 13) { fs--; c.font = `800 ${fs}px Inter`; }
  txt(lab, x, y + 58, dim ? 'rgba(255,255,255,.6)' : '#fff', fs, 800, 'center');
})(g2RwIcon);

// =====================================================================
//  PASS : APERÇU EN GRAND d'une récompense (au lieu d'envoyer directement au paiement)
//  grande vignette animée · rareté · à quoi ça sert · « exclusif Pass Or » · ce que contient le Pass
// =====================================================================
function rwRar(r) {
  if (r[0] === 'k') return CR_RAR[r[1]] || 'E'; if (r[0] === 'g') return grOf(r[1]).r || 'R';
  if (r[0] === 't' || r[0] === 's') return 'E'; if (r[0] === 'x') return ['effet', 'trace'].includes(r[1]) ? 'E' : 'R'; return 'C';
}
function rwDesc(r) {
  const T = { effet: 'Explose à l\'écran à chaque « PILE POIL » réussi', trace: 'Ta charge laisse cette traînée pendant son vol', crochet: 'Remplace le crochet de ta grue, sur tous les chantiers', bulle: 'Ton grutier le lance à chaque pose réussie', son: 'Le son qui joue à chaque pose dans la fouille', titre: 'Affiché sous ton pseudo : classements, duels, amis', cadre: 'Encadre ton portrait de profil' };
  if (r[0] === 'x') return T[r[1]] || '';
  if (r[0] === 't') return 'Ton grutier la porte dans tous les chantiers';
  if (r[0] === 's') return 'Ta grue entière repeinte : mât, flèche et cabine';
  if (r[0] === 'k') { const p = POWERS[CR_POW[r[1]]]; return p ? `Pouvoir « ${p.n} » : ${p.d}` : 'Une nouvelle grue pour ton parc'; }
  if (r[0] === 'g') { const g = grOf(r[1]); return `Talent « ${g.t} » : ${g.d}`; }
  if (r[0] === 'r') { const R = RENF.find(q => q.id === r[1]); return R ? R.d : ''; }
  if (r[0] === 'c') return 'Des pièces pour la boutique et le garage';
  return '';
}
function passContenu() {
  const n = t => PASS_G.filter(r => r[0] === t).length, x = PASS_G.filter(r => r[0] === 'x').length;
  return `${n('k')} grues · ${n('g')} grutiers à talent · ${n('t')} tenues · ${n('s')} peintures · ${x} effets, crochets, sons…`;
}
act = (prev => function (id) {
  let m;
  if ((m = id.match(/^g2c_([fg])_(\d+)$/))) {
    const gold = m[1] === 'g', i = +m[2], r = (gold ? PASS_G : PASS_F)[i - 1], p = passS();
    const lockedGold = gold && !p.gold, notYet = i > passTier(), done = (gold ? p.cg : p.cf).includes(i);
    if (r && !gold && (r[0] === 'c' || r[0] === 'r') && notYet) return prev(id);   // petites récompenses gratuites : simple rappel d'XP
    if (r && (lockedGold || notYet || done)) { sfx.click(); G2.pv = { gold, i, r, t0: G.t }; if (typeof ppTrack === 'function' && lockedGold) ppTrack('pass_open'); return; }
  }
  if (id === 'g2pv_x') { sfx.click(); G2.pv = null; return; }
  if (id === 'g2pv_buy') { G2.pv = null; return passPayEuro(); }
  if (id === 'g2pv_coins') { G2.pv = null; return prev('g2pass_coins'); }
  return prev(id);
})(act);
drawPass = (prev => function () {
  prev(); const P = G2.pv; if (!P || G.screen !== 'g2pass') return;
  G.buttons = []; const r = P.r, en = g2Lang(), a = Math.min(1, (G.t - P.t0) * 5), p = passS();
  c.save(); c.globalAlpha = a * .82; fillR(0, 0, W, H, '#050812'); c.restore();
  const px = 260, py = 120, pw = 1400, ph = 840, R = RAR[rwRar(r)], sc = .94 + .06 * a;
  c.save(); c.globalAlpha = a; c.translate(960, 540); c.scale(sc, sc); c.translate(-960, -540);
  withShadow('rgba(0,0,0,.6)', 40, 0, 14, () => { rr(px, py, pw, ph, 36); c.fillStyle = lg(0, py, 0, py + ph, [[0, '#1c2544'], [1, '#0d1226']]); c.fill(); });
  c.strokeStyle = R.col; c.lineWidth = 5; rr(px, py, pw, ph, 36); c.stroke();
  // scène : la récompense en grand, sur un projecteur de sa rareté
  const sx = px + 40, sy = py + 40, sw = 680, sh = 600, scx = sx + sw / 2, scy = sy + sh / 2 + 20;
  rr(sx, sy, sw, sh, 28); c.fillStyle = 'rgba(255,255,255,.04)'; c.fill();
  c.save(); rr(sx, sy, sw, sh, 28); c.clip();
  const g = c.createRadialGradient(scx, scy, 10, scx, scy, 340); g.addColorStop(0, R.col + '55'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; fillR(sx, sy, sw, sh, g);
  c.save(); c.globalAlpha = .18; c.translate(scx, scy); c.rotate(G.t * .25); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = R.col; c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -420); c.lineTo(40, -420); c.fill(); } c.restore();
  const bob = Math.sin(G.t * 2) * 6;
  if (r[0] === 'g') grPortrait(grOf(r[1]), scx, scy - 70 + bob, 2.6);
  else if (r[0] === 'c') { coinIcon(scx, scy - 20 + bob, 90); T(r[1].toLocaleString('fr-FR'), scx, scy + 140, '#ffd447', 64, 'center'); }
  else if (r[0] === 'k') { const pv = cranePreview('tower', r[1]); c.drawImage(pv, 0, 0, 1900, 880, sx + 10, scy - 190 + bob, sw - 20, (sw - 20) * 880 / 1900); }
  else { c.save(); c.translate(scx, scy + bob); const s = r[0] === 's' ? 2.9 : r[0] === 'r' ? 3.2 : 3.1; c.scale(s, s); try { rwArt(r, 0, 12, false); } catch (e) {} c.restore(); }
  c.restore();
  rarChip(rwRar(r), sx + 24, sy + 22);
  // texte
  const tx = px + 770, tw2 = pw - 810; let ty = py + 90;
  const [lab] = rwLabel(r); let fs = 56; c.font = `400 ${fs}px ${TF}`; while (c.measureText(lab).width > tw2 && fs > 30) { fs -= 2; c.font = `400 ${fs}px ${TF}`; }
  T(lab, tx, ty, '#fff', fs); ty += 50;
  const desc = rwDesc(r); c.font = '800 26px Inter'; const words = desc.split(' '); let line = '', lines = [];
  for (const w of words) { const t2 = line ? line + ' ' + w : w; if (c.measureText(t2).width > tw2) { lines.push(line); line = w; } else line = t2; } if (line) lines.push(line);
  lines.slice(0, 4).forEach((l, k) => txt(l, tx, ty + 30 + k * 36, '#cfe0ff', 26, 800)); ty += 40 + Math.min(4, lines.length) * 36 + 20;
  if (P.gold) {
    rr(tx, ty, tw2, 64, 18); c.fillStyle = 'rgba(255,165,31,.14)'; c.fill(); c.strokeStyle = '#ffa51f'; c.lineWidth = 2; c.stroke();
    txt('⭐ ' + (en ? 'GOLD PASS EXCLUSIVE · never in the shop' : 'EXCLUSIF PASS OR · jamais en boutique'), tx + 20, ty + 41, '#ffd447', 22, 900); ty += 90;
    txt(en ? 'The Gold Pass contains:' : 'Le Pass Or contient :', tx, ty, '#fff', 24, 900); ty += 34;
    c.font = '800 21px Inter'; const ct = passContenu(); const cw2 = ct.split(' · '); let l2 = '', L2 = []; for (const w of cw2) { const t3 = l2 ? l2 + ' · ' + w : w; if (c.measureText(t3).width > tw2) { L2.push(l2); l2 = w; } else l2 = t3; } if (l2) L2.push(l2);
    L2.forEach((l, k) => txt(l, tx, ty + k * 30, '#cfe0ff', 21, 800)); ty += L2.length * 30 + 10;
    txt(en ? `With ${PASS.euros}: +5 tiers at once · +20 % pass XP` : `Avec ${PASS.euros} : +5 paliers tout de suite · +20 % d'XP`, tx, ty + 8, '#7cf2b0', 21, 900);
  } else {
    const need = P.i * PASS.xp - p.xp;
    txt(need > 0 ? (en ? `Tier ${P.i}: ${need.toLocaleString('fr-FR')} XP to go` : `Palier ${P.i} : encore ${need.toLocaleString('fr-FR')} XP`) : (en ? 'Already collected ✓' : 'Déjà récupéré ✓'), tx, ty + 10, '#9fd6ff', 26, 900);
    txt(en ? 'Free for everyone: complete sites to earn XP' : 'Gratuit : réussis des chantiers pour gagner de l\'XP', tx, ty + 50, '#cfe0ff', 21, 800);
  }
  // boutons
  const by = py + ph - 130;
  if (P.gold && !p.gold) {
    const pulse = 1 + .025 * Math.sin(G.t * 5); c.save(); c.translate(tx + tw2 / 2, by + 40); c.scale(pulse, pulse); c.translate(-(tx + tw2 / 2), -(by + 40));
    withShadow('rgba(255,180,40,.55)', 24, 0, 6, () => { rr(tx, by, tw2, 80, 40); c.fillStyle = lg(0, by, 0, by + 80, [[0, '#ffd66b'], [1, '#f29b0f']]); c.fill(); });
    T((en ? 'UNLOCK THE GOLD PASS · ' : 'DÉBLOQUER LE PASS OR · ') + PASS.euros, tx + tw2 / 2, by + 54, '#2a1600', 34, 'center'); c.restore();
    G.buttons.push({ id: 'g2pv_buy', x: tx, y: by, w: tw2, h: 80 });
    const cl = (en ? 'or ' : 'ou ') + PASS.coinsGold.toLocaleString('fr-FR') + (en ? ' coins (no bonus)' : ' pièces (sans les bonus)'); txt(cl, tx + tw2 / 2, by + 118, '#ffd447', 24, 900, 'center'); c.font = '900 24px Inter'; const cw3 = c.measureText(cl).width + 40;
    G.buttons.push({ id: 'g2pv_coins', x: tx + tw2 / 2 - cw3 / 2, y: by + 90, w: cw3, h: 44 });
  }
  c.restore();
  // fermer
  ell(px + pw - 6, py + 6, 30, 30, '#2b3350'); c.strokeStyle = '#fff'; c.lineWidth = 4; ln(px + pw - 17, py - 5, px + pw + 5, py + 17, '#fff', 4); ln(px + pw + 5, py - 5, px + pw - 17, py + 17, '#fff', 4);
  G.buttons.unshift({ id: 'g2pv_x', x: px + pw - 40, y: py - 28, w: 70, h: 70 });
  G.buttons.push({ id: 'g2pv_stay', x: px, y: py, w: pw, h: ph }, { id: 'g2pv_x', x: 0, y: 0, w: W, h: H });
})(drawPass);
act = (prev => function (id) { if (id === 'g2pv_stay') return; return prev(id); })(act);

// =====================================================================
//  FAIRE ACHETER (18/12) — au bon moment, sans surcharger
//  1. palier du Pass atteint (joueur gratuit) : on montre l'objet Or qu'il aurait eu
//  2. 3e et 7e échec sur un même chantier : proposition d'un renfort (en pièces), une fois par chantier
//  3. Pack Démarrage : proposé une seule fois après la réussite du niveau 5 (au lieu du seul mur du 21)
//     + le pack donne aussi Viseur ×5 et Aimant ×5
// =====================================================================
const VENTE = { aideVu: {} };
window.PP_TRK = Object.assign(window.PP_TRK || {}, { pass_fomo: ['open', 0, 'fomo'], aide_vu: ['shop', 0, 'aide'], aide_achat: ['shop', 0, 'aideok'], starter_vu: ['shop', 0, 'starter'], starter_clic: ['shop', 0, 'starterclic'] });
// ---------- 1. ce que le Pass Or aurait donné ----------
passAddXp = (prev => function (x) {
  const p = passS(), t0 = passTier(); prev(x); const t1 = passTier();
  try {
    if (t1 > t0 && !p.gold && !passEnded()) {
      let best = null; for (let i = t0 + 1; i <= t1; i++) { const r = PASS_G[i - 1]; if (r && 'kgtsx'.includes(r[0]) && (!best || 'kgtsx'.indexOf(r[0]) < 'kgtsx'.indexOf(best[0]))) best = r; }
      if (best) { const [lab] = rwLabel(best), en = g2Lang(); setTimeout(() => { const m = (en ? '🔒 Gold Pass: you would also get ' : '🔒 Pass Or : tu aurais aussi ') + '« ' + lab + ' »'; if (typeof calmeToast === 'function' && G.screen === 'play') calmeToast(m, '#ffb020', 4200); else toast(m, '#ffb020'); if (typeof ppTrack === 'function') ppTrack('pass_fomo'); }, 1500); }
    }
  } catch (e) {}
})(passAddXp);
// ---------- 2. coup de main payant (en pièces) après plusieurs échecs ----------
finish = (prev => function (lvl, res) {
  const was = lvl && lvl.phase !== 'done'; prev.apply(this, arguments);
  try {
    if (!was || !isCareer() || G.tuto || lvl.noel || G.mode === 'live' || res === 'in' || res === 'perfect') return;
    const k = (window.REGION || 'fr') + ':' + G.level, n = ((save.helpF || {})[k]) || 0;
    if ((n === 3 || n === 7) && !VENTE.aideVu[k + n] && G.level >= 4) { VENTE.aideVu[k + n] = 1; VENTE.aide = G.level; }
  } catch (e) {}
})(finish);
startLevel = (prev => function (n) {
  prev(n);
  try {
    if (VENTE.aide === n && !MO && !G.replay && G.screen === 'play') { VENTE.aide = null; setTimeout(venteAide, 350); }
    else if (VENTE.starter && !MO && G.screen === 'play') { VENTE.starter = false; setTimeout(venteStarter, 350); }
  } catch (e) {}
})(startLevel);
function venteAide() {
  if (MO || G.screen !== 'play') return; const en = g2Lang(), inv = save.inv || {};
  const own = RENF.filter(R => (inv[R.id] || 0) > 0);
  G.paused = true; G.accAskPause = true; if (typeof ppTrack === 'function') ppTrack('aide_vu');
  if (own.length) {   // il a déjà des renforts : on lui rappelle simplement de s'en servir
    const R = own.find(q => q.id === 'viseur') || own[0];
    return modal({ title: en ? 'NEED A HAND?' : 'UN COUP DE MAIN ?', lines: [en ? 'This site is tough… you have boosts!' : 'Ce chantier résiste… tu as des renforts !', `${R.em} ${R.n} ×${inv[R.id]} : ${R.d}`, en ? 'Tap its button (right side) before dropping.' : 'Touche son bouton (à droite) avant de lâcher.'], yes: 'OK', no: null, onYes: () => {} });
  }
  const R = RENF.find(q => q.id === 'viseur'), pr = R.p[0], can = save.coins >= pr;
  modal({
    title: en ? 'NEED A HAND?' : 'UN COUP DE MAIN ?',
    lines: [en ? 'This site is tough…' : 'Ce chantier te résiste…', `${R.em} ${R.n} : ${R.d}`, can ? (en ? `For ${pr} coins (you have ${save.coins}).` : `Pour ${pr} pièces (tu en as ${save.coins.toLocaleString('fr-FR')}).`) : (en ? `${pr} coins (you have ${save.coins}).` : `${pr} pièces (tu en as ${save.coins.toLocaleString('fr-FR')}).`)],
    yes: can ? (en ? `TAKE IT · ${pr} 🪙` : `LE PRENDRE · ${pr} 🪙`) : (en ? 'GET COINS' : 'OBTENIR DES PIÈCES'),
    onYes: () => { if (can) { save.coins -= pr; save.inv[R.id] = (save.inv[R.id] || 0) + 1; writeSave(save); sfx.perfect && sfx.perfect(); if (typeof ppTrack === 'function') ppTrack('aide_achat'); setTimeout(() => toast(en ? `${R.em} ${R.n} ready: tap its button before dropping` : `${R.em} ${R.n} prêt : touche son bouton avant de lâcher`, '#3cf29b'), 300); } else { G.paused = false; G.accAskPause = false; act('shop'); } },
    no: en ? 'NO THANKS' : 'NON MERCI', onNo: () => {},
  });
}
// ---------- 3. Pack Démarrage au bon moment ----------
OFFERS[0].desc = '2 500 pièces + peinture Chrome + Viseur ×5 + Aimant ×5';
EN['2 500 pièces + peinture Chrome + Viseur ×5 + Aimant ×5'] = '2,500 coins + Chrome paint + Aim ×5 + Magnet ×5';
finish = (prev => function (lvl, res) {
  const was = lvl && lvl.phase !== 'done'; prev.apply(this, arguments);
  try {
    if (was && (res === 'in' || res === 'perfect') && isCareer() && !G.replay && G.level === 5 && (window.REGION || 'fr') === 'fr' && SHOP_OPEN && SHOP_LINKS.starter && !save.starterBought && !save.starterOffer && !G.tuto) { save.starterOffer = Date.now(); writeSave(save); VENTE.starter = true; }
  } catch (e) {}
})(finish);
function venteStarter() {
  if (MO || G.screen !== 'play' || save.starterBought) return; const en = g2Lang(), o = OFFERS[0];
  G.paused = true; G.accAskPause = true; if (typeof ppTrack === 'function') ppTrack('starter_vu');
  modal({
    title: en ? '🎁 WELCOME PACK · ONE TIME ONLY' : '🎁 PACK DÉMARRAGE · UNE SEULE FOIS',
    lines: [en ? 'Well done, 5 sites already! A boost to go further:' : 'Bravo, déjà 5 chantiers ! Un coup de pouce pour aller loin :', en ? '2,500 coins (upgrade your crane) + exclusive Chrome paint' : '2 500 pièces (de quoi améliorer ta grue) + peinture Chrome exclusive', en ? '+ Aim ×5 + Magnet ×5 · offered only once' : '+ Viseur ×5 + Aimant ×5 · proposé une seule fois'],
    yes: (en ? 'SEE THE OFFER · ' : 'VOIR L\'OFFRE · ') + o.euros, onYes: () => { if (typeof ppTrack === 'function') ppTrack('starter_clic'); G.paused = false; G.accAskPause = false; askPay(o); },
    no: en ? 'LATER' : 'PLUS TARD', onNo: () => {},
  });
}
// le Pack Démarrage donne aussi Viseur ×5 et Aimant ×5 (une seule fois, dès que l'achat est crédité)
setInterval(() => { try { if (save.starterBought && !save.starterRenf) { save.starterRenf = 1; save.inv = save.inv || {}; save.inv.viseur = (save.inv.viseur || 0) + 5; save.inv.aimant = (save.inv.aimant || 0) + 5; writeSave(save); } } catch (e) {} }, 1000);
