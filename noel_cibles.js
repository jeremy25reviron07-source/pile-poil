// =====================================================================
//  PILE POIL — NOËL : DE VRAIES CIBLES (plus de trou dans le sol)
//  Chaque chantier a sa propre cible : le haut du sapin, des cheminées, une péniche qui bouge,
//  la base d'un bonhomme de neige, un clocher à 3 étages… La charge s'y pose ou tombe dedans.
// =====================================================================
// h = hauteur du dessus de la cible au-dessus du sol · sink = part de la charge qui rentre dedans
const NOEL_TGT = ['sapintop', 'stand', 'pot', 'chimney', 'snowman', 'conveyor', 'barge', 'podium', 'sleigh', 'lighthouse', 'cake', 'pedestal', 'wagon', 'kiosque', 'belfry', 'cloud'];
const NT = {
  sapintop: { h: 64, sink: 0 }, stand: { h: 28, sink: 0 }, pot: { h: 96, sink: .45 }, chimney: { h: 210, sink: .72 }, snowman: { h: 0, sink: 0 }, conveyor: { h: 120, sink: .5, move: [190, .55] },
  barge: { h: 34, sink: .25, move: [240, .45] }, podium: { h: 150, sink: 0 }, sleigh: { h: 92, sink: .45 }, lighthouse: { h: 270, sink: 0 }, cake: { h: 130, sink: 0 }, pedestal: { h: 170, sink: 0 },
  wagon: { h: 74, sink: .5 }, kiosque: { h: 230, sink: 0 }, belfry: { h: 0, sink: .2 }, cloud: { h: 240, sink: 0, move: [150, .35], bob: 26 },
};
const noelTgtKind = () => NOEL_TGT[clamp(NOEL.cur || 1, 1, 16) - 1];
// construit les cibles du chantier (après buildLevel)
buildLevel = (prev => function (n) {
  const lvl = prev(n); if (!lvl.noel) return lvl; const P = noelCur(), S = lvl.noelS, t = lvl.target, kind = noelTgtKind(), K = NT[kind];
  lvl.noelTol = lvl.tolK || 1; lvl.tolK = .0001; lvl.holes = [];   // plus de fouille : rater = poser au sol
  const D = noelDiff(lvl.noelK), cx = clamp(t.x + t.w / 2, 520, W - 520), lw0 = (lvl.noelS && lvl.noelS.w0) || lvl.loadW, tolT = lvl.noelK === 1 ? 58 : 52 - 30 * D, w = Math.max(Math.round(2 * tolT + .64 * lw0), Math.round(lw0 * 1.1)),   // marge de réussite visée : ±58 px au chantier 1 → ±22 px au final
    offA = cx > 1150 ? -340 : 340, mk = (x, extra) => Object.assign({ x: x - w / 2, x0: x - w / 2, w, kind, role: 'deco' }, extra || {});
  let list;
  if (P.mech === 'chimney' || P.mech === 'lutin') list = [mk(cx), mk(cx + offA)];
  else if (P.multi) { const st = G.noelStep || 0, xs = [cx, cx + offA, cx - offA]; list = xs.slice(0, P.multi).map((x, i) => mk(clamp(x, 480, W - 480), { role: i < st ? 'done' : i === st ? 'target' : 'wait', lvlH: kind === 'belfry' ? [120, 230, 340][i] : 0 })); }
  else list = [mk(cx)];
  // la cible doit rester nettement sous la charge accrochée (câble au plus court) : on plafonne sa hauteur
  const pv = pivotOf(lvl)[1], maxH = Math.max(30, Math.round(GY - (pv + lvl.Lh + 84 + lvl.loadH) - 70));
  if (kind === 'belfry') list.forEach((T, i) => { T.h = Math.round(maxH * [.3, .62, .95][i]); });
  list.forEach(T => { T.h = T.h !== undefined ? T.h : K.h; if (kind === 'snowman') T.h = Math.round(w * 1.05); T.h = Math.min(T.h, maxH); T.y = GY - T.h; T.ph = Math.random() * 6; });
  lvl.noelMaxLh = lvl.Lh;
  lvl.noelTs = list; S.tgt = list;
  if (P.mech === 'chimney' || P.mech === 'lutin') noelTgtSync(lvl); else { const a = list.find(T => T.role === 'target') || list[0]; a.role = 'target'; lvl.target.x = a.x; lvl.target.w = a.w; }
  return lvl;
})(buildLevel);
function noelTgtSync(lvl) {
  const S = lvl.noelS, P = noelCur(); if (!lvl.noelTs) return;
  if (P.mech === 'chimney' || P.mech === 'lutin') lvl.noelTs.forEach((T, i) => { T.role = i === S.open ? 'target' : 'closed'; });
  const a = lvl.noelTs.find(T => T.role === 'target'); if (a) { lvl.target.x = a.x; lvl.target.w = a.w; }
}
// mouvement des cibles (péniche, tapis roulant, nuage) et changement de cheminée
updateCrane = (prev => function (lvl, dt) {
  prev(lvl, dt); if (!lvl.noel || !lvl.noelTs) return; const K = NT[noelTgtKind()];
  lvl.noelTs.forEach(T => { if (K.move) T.x = T.x0 + Math.sin(G.t * K.move[1] + T.ph) * K.move[0]; if (K.bob) T.y = GY - T.h + Math.sin(G.t * 1.6 + T.ph) * K.bob; });
  noelTgtSync(lvl); if (lvl.noelMaxLh && lvl.phase === 'hang') lvl.Lh = Math.min(lvl.Lh, lvl.noelMaxLh + 40);   // pas de câble qui descend sous la cible
})(updateCrane);
// atterrissage : on vérifie le passage au niveau du dessus de chaque cible
updateFlight = (prev => function (lvl, dt) {
  if (!lvl.noel || !lvl.noelTs) return prev(lvl, dt); const f = lvl.fly; if (!f) return prev(lvl, dt);
  const pb = f.y + lvl.loadH / 2; prev(lvl, dt); if (lvl.phase !== 'fly' || f.sunk || f.broken) return;
  const b = f.y + lvl.loadH / 2;
  for (const T of lvl.noelTs) {
    if (!(pb < T.y + 1 && b >= T.y)) continue; const cx = T.x + T.w / 2, err = Math.abs(f.x - cx), half = T.w / 2 + lvl.loadW / 2;
    if (err > half + 4) continue;   // passe à côté : on continue la chute
    const tol = ((T.w - lvl.loadW) / 2 + lvl.loadW * .18) * (lvl.noelTol || 1), K = NT[T.kind];
    if (T.role === 'target' && err <= tol) {
      const perfect = err <= Math.max(8, tol * (lvl.perfK || .3) * (1 - .15 * noelDiff(lvl.noelK))); lvl.impactV = clamp(f.vy / 1100, .5, 1.6);
      lvl.noelLand = { T, dx: f.x - (T.x + T.w / 2), dy: lvl.loadH * K.sink, rot: f.rot % 6.283 * .25 };
      f.y = T.y - lvl.loadH / 2; finish(lvl, perfect ? 'perfect' : 'in'); dust(f.x, T.y - 4, T.w, .7); FX.shake = 8; sfx.thud(.8);
      for (let i = 0; i < 14; i++) noelBurst.push({ x: f.x, y: T.y - 10, vx: (Math.random() - .5) * 520, vy: -200 - Math.random() * 380, c: NOEL_LC[i % 5], t: 0 });
      return;
    }
    // sur le bord, sur un couvercle fermé ou sur une charge déjà livrée : raté
    f.y = T.y - lvl.loadH / 2; dust(f.x, T.y - 4, Math.min(lvl.loadW, 200), 1); FX.shake = 14; sfx.thud(1); finish(lvl, 'miss'); if (lvl.result === 'miss') shatter(lvl); return;
  }
  if (b >= GY) { f.y = GY - lvl.loadH / 2; dust(f.x, GY - 4, Math.min(lvl.loadW, 200), 1); FX.shake = 14; sfx.thud(1); finish(lvl, f.x < 0 || f.x > W ? 'out' : 'miss'); if (lvl.result === 'miss') shatter(lvl); }
})(updateFlight);
const noelBurst = [];
// ---------- dessin ----------
function noelGroundCover(lvl) {   // recouvre les fouilles de la scène : le sol est enneigé et lisse
  const Wd = noelWorldOf(lvl.noelK || 1), cloud = lvl.noelK === 16, top = cloud ? '#f6f2ff' : Wd === NM.atelier ? '#8a5a30' : Wd === NM.tresor ? '#c9a040' : '#e8eefc';
  fillR(0, GY - 2, W, H - GY + 2, lg(0, GY, 0, H, cloud ? [[0, '#e6e0fa'], [1, '#b6a8e6']] : Wd === NM.atelier ? [[0, '#5a3a20'], [1, '#24160a']] : Wd === NM.tresor ? [[0, '#6a5020'], [1, '#2a1c08']] : [[0, '#4a3426'], [1, '#1e140c']]));
  fillR(0, GY - 6, W, 16, top); for (let x = 0; x < W; x += 30) ell(x + 15, GY + 9 + (x % 60 ? 2 : 6), 22, 9, top);
  if (lvl.noelK === 7) {   // la Seine : de l'eau à droite du quai, avec les reflets des guirlandes
    const x0 = 1180, t = G.t; fillR(x0, GY - 8, W - x0, H - GY + 8, lg(0, GY, 0, H, [[0, '#14305a'], [1, '#040a1a']])); fillR(x0 - 30, GY - 10, 34, H - GY + 10, '#6a7088'); fillR(x0 - 36, GY - 14, 46, 10, '#eef4ff');
    for (let i = 0; i < 40; i++) { const y = GY + 10 + (i * 37) % (H - GY - 20), x = x0 + 20 + ((i * 173 + t * 30 * (i % 2 ? 1 : -1)) % (W - x0 - 40) + (W - x0 - 40)) % (W - x0 - 40), col = ['#ffd447', '#ff5a6a', '#5ad1ff', '#7aff9a'][i % 4]; c.save(); c.globalAlpha = .25 + .2 * Math.sin(t * 2 + i); fillR(x, y, 26 + (i % 3) * 14, 3, col); c.restore(); }
  }
}
const NTD = {   // dessin de chaque cible : back = derrière la charge, front = devant (bords, parois)
  sapintop: { back(T, t) { const cx = T.x + T.w / 2; noelTree(cx, GY + 4, 300, t, false);   // le grand sapin, l'étoile sera hissée au sommet
      withShadow('rgba(255,212,71,.7)', 18, 0, 0, () => { rr(T.x, T.y, T.w, GY - T.y, 10); c.fillStyle = lg(T.x, 0, T.x + T.w, 0, [[0, '#c98a10'], [.5, '#ffd447'], [1, '#b07408']]); c.fill(); });
      fillR(T.x - 8, T.y - 4, T.w + 16, 12, '#fff3b0'); fillR(cx - 9, T.y + 8, 18, GY - T.y - 8, '#d8343a'); for (let i = 0; i < 3; i++) noelSparkle(T.x + i * T.w / 2, T.y - 14, 5, t * 5 + i); } },
  stand: { back(T, t) { fillR(T.x - 10, T.y, T.w + 20, 12, '#b0783a'); fillR(T.x - 10, T.y + 12, T.w + 20, 6, '#7a4a1c'); [.08, .5, .92].forEach(u => fillR(T.x - 10 + (T.w + 20) * u - 8, T.y + 18, 16, GY - T.y - 18, '#7a4a1c')); rr(T.x + T.w / 2 - 70, T.y + 24, 140, 26, 8); c.fillStyle = '#fff8e6'; c.fill(); txt('EMPLACEMENT', T.x + T.w / 2, T.y + 43, '#7a1418', 15, 900, 'center'); } },
  pot: { back(T, t) { c.fillStyle = '#5a1418'; c.fillRect(T.x, T.y, T.w, 20); }, front(T, t) { c.fillStyle = lg(T.x, 0, T.x + T.w, 0, [[0, '#a8141c'], [.5, '#e0343c'], [1, '#8a1018']]); c.beginPath(); c.moveTo(T.x - 18, T.y); c.lineTo(T.x + T.w + 18, T.y); c.lineTo(T.x + T.w + 2, GY); c.lineTo(T.x - 2, GY); c.fill(); fillR(T.x - 24, T.y - 6, T.w + 48, 18, '#ffd447'); for (let i = 0; i < 6; i++) noelBulb(T.x + i * T.w / 5, T.y + 40, NOEL_LC[i % 5], 3, t, i); } },
  chimney: { back(T, t) { const open = T.role === 'target', bx = T.x - 70, bw = T.w + 140, by = T.y + Math.round(Math.min(62, (GY - T.y) * .5));
      c.fillStyle = lg(0, by, 0, GY, [[0, '#4a5478'], [1, '#2a3050']]); c.beginPath(); c.moveTo(bx - 30, GY - 2); c.lineTo(bx + 24, by); c.lineTo(bx + bw - 24, by); c.lineTo(bx + bw + 30, GY - 2); c.closePath(); c.fill();
      for (let y = by + 14, r = 0; y < GY - 4; y += 14, r++) { const k = (y - by) / (GY - by), xa = bx + 24 - 54 * k, xb = bx + bw - 24 + 54 * k; ln(xa, y, xb, y, 'rgba(10,14,30,.45)', 2); for (let x = xa + (r % 2) * 13; x < xb; x += 26) ln(x, y - 14, x, y, 'rgba(10,14,30,.3)', 1.5); }
      c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(bx + 18, by + 2); c.lineTo(bx + 24, by - 8); c.lineTo(bx + bw - 24, by - 8); c.lineTo(bx + bw - 18, by + 2); for (let x = bx + bw - 30; x > bx + 24; x -= 28) c.quadraticCurveTo(x + 6, by + 12, x - 14, by + 2); c.closePath(); c.fill();
      fillR(T.x - 16, T.y, T.w + 32, by - T.y + 10, '#8a3a2a'); for (let y = T.y + 12; y < by; y += 16) ln(T.x - 16, y, T.x + T.w + 16, y, 'rgba(0,0,0,.25)', 2); fillR(T.x - 22, T.y - 10, T.w + 44, 14, '#eef4ff'); fillR(T.x, T.y, T.w, 10, open ? '#120806' : '#dfe8f8');
      if (open) { c.save(); c.globalCompositeOperation = 'lighter'; fillR(T.x - T.w / 2, T.y - 120, T.w * 2, 160, rg(T.x + T.w / 2, T.y, 0, T.w, [[0, 'rgba(255,180,80,.45)'], [1, 'rgba(255,180,80,0)']])); c.restore(); }
      else { c.fillStyle = lg(0, T.y - 16, 0, T.y + 8, [[0, '#ffffff'], [1, '#b9c9e6']]); c.beginPath(); c.ellipse(T.x + T.w / 2, T.y - 2, T.w / 2 + 14, 18, 0, Math.PI, 0); c.fill(); }
      txt(open ? 'OUVERTE' : 'FERMÉE', T.x + T.w / 2, T.y - 40, open ? '#3cf29b' : '#ff5a48', 24, 900, 'center'); },
    front(T, t) { fillR(T.x - 16, T.y + 6, 16, 40, '#8a3a2a'); fillR(T.x + T.w, T.y + 6, 16, 40, '#8a3a2a'); fillR(T.x - 22, T.y - 10, T.w + 44, 14, '#eef4ff'); } },
  snowman: { back(T, t) { const r = T.h * .5, cx = T.x + T.w / 2; c.fillStyle = rg(cx - r * .3, GY - r * 1.2, r * .1, r * 1.1, [[0, '#ffffff'], [.75, '#e4ecfb'], [1, '#b9c9e6']]); c.beginPath(); c.arc(cx, GY - r, r, 0, 7); c.fill(); for (let i = 0; i < 3; i++) ell(cx, GY - r * 1.5 + i * r * .45, 6, 6, '#1a1a1a'); fillR(T.x, T.y - 4, T.w, 8, 'rgba(255,255,255,.0)'); } },
  conveyor: { back(T, t) { const y = T.y + 50; fillR(260, y, W - 520, 22, '#3a3a46'); for (let x = 270; x < W - 270; x += 40) ell(x + ((t * 60) % 40), y + 11, 8, 8, '#777'); [300, 960, W - 300].forEach(x => fillR(x - 10, y + 22, 20, GY - y - 22, '#2a2a34'));
      fillR(T.x - 8, T.y + 8, T.w + 16, 42, '#c98a40'); fillR(T.x, T.y + 8, T.w, 10, '#3a200c'); },
    front(T, t) { fillR(T.x - 8, T.y + 14, T.w + 16, 36, lg(T.x, 0, T.x + T.w, 0, [[0, '#b0703a'], [.5, '#d8994e'], [1, '#9a5e2e']])); fillR(T.x - 8, T.y + 28, T.w + 16, 6, '#d8343a'); txt('FRAGILE', T.x + T.w / 2, T.y + 46, '#3a200c', 14, 900, 'center'); } },
  barge: { back(T, t) { const y = T.y; fillR(0, GY - 14, W, 14, 'rgba(40,80,140,.9)'); for (let i = 0; i < 20; i++) fillR(((i * 113 + t * 40) % W), GY - 10, 40, 3, 'rgba(200,230,255,.5)'); c.fillStyle = '#5a2a14'; c.beginPath(); c.moveTo(T.x - 60, y); c.lineTo(T.x + T.w + 60, y); c.lineTo(T.x + T.w + 30, GY - 4); c.lineTo(T.x - 30, GY - 4); c.fill(); fillR(T.x - 60, y - 6, T.w + 120, 8, '#ffd447'); for (let i = 0; i < 8; i++) noelBulb(T.x - 50 + i * (T.w + 100) / 7, y + 16, NOEL_LC[i % 5], 3, t, i); } },
  podium: { back(T, t) { const cx = T.x + T.w / 2, g = (x, w, h, col, n) => { fillR(x, GY - h, w, h, lg(0, GY - h, 0, GY, [[0, '#e6faff'], [1, col]])); fillR(x, GY - h, w, 8, '#ffffff'); txt(n, x + w / 2, GY - h + 50, '#2a6fd8', 36, 900, 'center'); };
      g(T.x - 150, 150, 70, '#9ecbe8', '2'); g(T.x + T.w, 150, 46, '#9ecbe8', '3'); g(T.x, T.w, T.h, '#8ec6ee', '1'); withShadow('rgba(255,220,90,.9)', 16, 0, 0, () => noelStar(cx, T.y - 60, 16, '#ffd447')); } },
  sleigh: { back(T, t) { fillR(T.x - 10, T.y, T.w + 20, GY - T.y - 20, '#5a0a10'); for (let i = 0; i < 3; i++) noelReindeer(T.x + T.w + 120 + i * 100, GY - 40, 1, t * .3 + i, 1); },
    front(T, t) { c.fillStyle = '#c2272d'; c.beginPath(); c.moveTo(T.x - 30, T.y); c.lineTo(T.x + T.w + 10, T.y); c.quadraticCurveTo(T.x + T.w + 60, T.y + 30, T.x + T.w + 30, GY - 22); c.lineTo(T.x - 30, GY - 22); c.closePath(); c.fill(); fillR(T.x - 34, T.y - 6, T.w + 50, 10, '#ffd447'); ln(T.x - 40, GY - 8, T.x + T.w + 40, GY - 8, '#ffd447', 6); ln(T.x + T.w + 40, GY - 8, T.x + T.w + 60, GY - 26, '#ffd447', 6); } },
  lighthouse: { back(T, t) { const cx = T.x + T.w / 2; c.fillStyle = '#e6ecf4'; c.beginPath(); c.moveTo(cx - 60, GY); c.lineTo(cx - 40, T.y + 20); c.lineTo(cx + 40, T.y + 20); c.lineTo(cx + 60, GY); c.fill(); for (let y = T.y + 50; y < GY; y += 60) fillR(cx - 60, y, 120, 26, '#d8343a');
      fillR(T.x - 14, T.y, T.w + 28, 14, '#3a4660'); for (let x = T.x - 10; x <= T.x + T.w + 10; x += 18) ln(x, T.y, x, T.y - 26, '#3a4660', 3); ln(T.x - 14, T.y - 26, T.x + T.w + 14, T.y - 26, '#3a4660', 3);
      c.save(); c.globalCompositeOperation = 'lighter'; ell(cx, T.y + 40, 20, 14, 'rgba(255,240,180,.8)'); c.restore(); } },
  cake: { back(T, t) { const open = T.role === 'target', cx = T.x + T.w / 2; fillR(T.x - 20, T.y + 10, T.w + 40, GY - T.y - 10, lg(0, T.y, 0, GY, [[0, '#ffb6d6'], [1, '#e07aa8']])); for (let i = 0; i < 3; i++) fillR(T.x - 20, T.y + 40 + i * 32, T.w + 40, 8, '#fff'); fillR(T.x - 26, T.y, T.w + 52, 14, '#fff6fb');
      for (let i = 0; i < 6; i++) ell(T.x - 10 + i * (T.w + 20) / 5, T.y + 2, 7, 7, ['#ff4d5e', '#3cf29b', '#ffd447', '#4db8ff', '#b06bff', '#ff9a3a'][i]);
      if (!open) { c.fillStyle = 'rgba(220,235,255,.85)'; c.beginPath(); c.ellipse(cx, T.y, T.w / 2 + 26, 70, 0, Math.PI, 0); c.fill(); ell(cx, T.y - 72, 10, 10, '#ffd447'); }
      txt(open ? 'OUVERT' : 'FERMÉ', cx, T.y - (open ? 30 : 92), open ? '#3cf29b' : '#ff5a48', 24, 900, 'center'); } },
  pedestal: { back(T, t) { const cx = T.x + T.w / 2; c.fillStyle = lg(cx - 40, 0, cx + 40, 0, [[0, 'rgba(120,190,240,.9)'], [.5, 'rgba(220,250,255,.95)'], [1, 'rgba(90,160,220,.9)']]); c.fillRect(cx - 34, T.y + 14, 68, GY - T.y - 14); fillR(T.x - 16, T.y, T.w + 32, 16, 'rgba(220,250,255,.95)'); fillR(cx - 70, GY - 20, 140, 20, 'rgba(160,210,245,.9)'); noelSparkle(cx + 30, T.y + 60, 7, t * 5); } },
  wagon: { back(T, t) { ln(0, GY - 4, W, GY - 4, '#5a4a3a', 5); for (let x = 0; x < W; x += 40) fillR(x, GY - 6, 24, 6, '#3a2a1a'); fillR(T.x - 8, T.y, T.w + 16, GY - T.y - 16, '#2a1a0a'); },
    front(T, t) { c.fillStyle = lg(T.x, 0, T.x + T.w, 0, [[0, '#6a6a7a'], [.5, '#9a9aaa'], [1, '#5a5a6a']]); c.beginPath(); c.moveTo(T.x - 14, T.y); c.lineTo(T.x + T.w + 14, T.y); c.lineTo(T.x + T.w, GY - 16); c.lineTo(T.x, GY - 16); c.fill(); fillR(T.x - 16, T.y - 4, T.w + 32, 8, '#c98a10'); ell(T.x + 18, GY - 12, 12, 12, '#222'); ell(T.x + T.w - 18, GY - 12, 12, 12, '#222'); } },
  kiosque: { back(T, t) { const cx = T.x + T.w / 2; [T.x - 6, T.x + T.w - 6].forEach(x => fillR(x, T.y + 14, 12, GY - T.y - 14, '#2a4a3a')); fillR(T.x - 30, T.y, T.w + 60, 16, '#1f6a4a'); c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(T.x - 30, T.y + 16); c.lineTo(T.x + T.w + 30, T.y + 16); c.lineTo(T.x + T.w + 10, T.y + 40); c.lineTo(T.x - 10, T.y + 40); c.fill(); noelGarland(T.x - 30, T.y + 40, T.x + T.w + 30, T.y + 40, 14, 10, t, 1); } },
  belfry: { back(T, t) {   // trois tours de clocher en pierre enneigée, de hauteurs différentes
      const x0 = T.x - 22, w = T.w + 44, top = T.y + 12, h = GY - top, cx = T.x + T.w / 2;
      fillR(x0, top, w, h, lg(x0, 0, x0 + w, 0, [[0, '#4a3f66'], [.5, '#7a6c98'], [1, '#43395e']]));
      for (let y = top + 26, r = 0; y < GY - 4; y += 26, r++) { ln(x0, y, x0 + w, y, 'rgba(20,10,40,.35)', 2); for (let x = x0 + (r % 2 ? 22 : 0); x < x0 + w; x += 44) ln(x, y - 26, x, y, 'rgba(20,10,40,.28)', 2); }
      fillR(x0, top, 6, h, 'rgba(255,255,255,.12)');
      if (h > 150) { const ah = Math.min(110, h - 70), ay = top + 24; c.fillStyle = '#1a1036'; c.beginPath(); c.moveTo(cx - 26, ay + ah); c.lineTo(cx - 26, ay + 26); c.arc(cx, ay + 26, 26, Math.PI, 0); c.lineTo(cx + 26, ay + ah); c.fill();
        c.save(); c.globalAlpha = .55 + .45 * Math.sin(t * 2 + T.ph); withShadow('rgba(255,200,90,.9)', 18, 0, 0, () => { c.fillStyle = 'rgba(255,190,80,.55)'; c.beginPath(); c.moveTo(cx - 26, ay + ah); c.lineTo(cx - 26, ay + 26); c.arc(cx, ay + 26, 26, Math.PI, 0); c.lineTo(cx + 26, ay + ah); c.fill(); }); c.restore(); }
      if (h > 300) { const cy = top + h * .62; ell(cx, cy, 30, 30, '#f6eed8'); c.strokeStyle = '#c98a10'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 30, 0, 7); c.stroke(); ln(cx, cy, cx, cy - 22, '#2a1a4a', 4); ln(cx, cy, cx + 3, cy - 18, '#2a1a4a', 3); }
      noelGarland(x0, top + 30, x0 + w, top + 30, 14, 8, t, 1 + (T.ph | 0));
      fillR(T.x - 16, T.y, T.w + 32, 14, '#c98a10'); c.fillStyle = '#f6f9ff'; c.beginPath(); c.moveTo(T.x - 20, T.y + 2); c.quadraticCurveTo(cx, T.y - 10, T.x + T.w + 20, T.y + 2); c.lineTo(T.x + T.w + 20, T.y + 6); c.lineTo(T.x - 20, T.y + 6); c.fill();
      for (let i = 0; i < 5; i++) { const x = T.x - 10 + i * (T.w + 20) / 4, hh = 8 + (i * 5) % 12; c.fillStyle = 'rgba(220,240,255,.9)'; c.beginPath(); c.moveTo(x - 3, T.y + 14); c.lineTo(x, T.y + 14 + hh); c.lineTo(x + 3, T.y + 14); c.fill(); }
    } },
  cloud: { back(T, t) { const cx = T.x + T.w / 2; nmCloud(cx - 90, T.y + 30, 1.2, 'rgba(255,255,255,.98)', 'rgba(190,180,240,.7)'); fillR(T.x - 10, T.y, T.w + 20, 12, '#fff'); for (let i = 0; i < 3; i++) noelSparkle(T.x + i * T.w / 2, T.y - 14, 6, t * 4 + i); } },
};
drawBackAnim = (prev => function (lvl) {
  prev(lvl); if (!lvl.noel || !lvl.noelTs) return; noelGroundCover(lvl); lvl.noelTs.forEach((T, i) => { T.first = i === 0; const D = NTD[T.kind]; if (D && D.bg) D.bg(T, G.t); });
})(drawBackAnim);
drawFX = (prev => function () { if (NOEL.deferFX) return; return prev.apply(this, arguments); })(drawFX);
drawLoad = (prev => function (lvl, x, y, rot) { if (NOEL.hideLoad) return; return prev(lvl, x, y, rot); })(drawLoad);
drawLevel = (prev => function (lvl) {
  if (!lvl.noel || !lvl.noelTs) return prev(lvl);
  const landed = lvl.phase === 'done' && (lvl.result === 'in' || lvl.result === 'perfect') && lvl.noelLand; NOEL.hideLoad = true;
  lvl.vieGust = false; lvl.gold = false; NOEL.deferFX = true; try { prev(lvl); } finally { NOEL.hideLoad = false; NOEL.deferFX = false; }
  const t = G.t, P = noelCur(), D0 = NOEL_LOADS[lvl.noelLoad];
  // les cibles passent devant les engins du chantier, puis la charge par-dessus
  lvl.noelTs.forEach((T, i) => { T.first = i === 0; const D = NTD[T.kind]; if (D && D.back) D.back(T, t); });
  if (lvl.phase === 'hang') { const [px, py] = pivotOf(lvl); c.save(); c.translate(px, py); c.rotate(-lvl.th); drawLoad(lvl, 0, lvl.Lh + 84); c.restore(); }
  else if (lvl.fly && !lvl.fly.broken && !landed && !lvl.fly.sunk) { const f = lvl.fly; c.save(); c.translate(f.x, f.y); c.rotate(f.rot); drawLoad(lvl, 0, -lvl.loadH / 2); c.restore(); }
  // charges déjà livrées (plusieurs livraisons) puis charge posée sur la cible
  lvl.noelTs.forEach(T => { if (T.role !== 'done') return; const h = lvl.loadH; (D0 || noelGift)(T.x + T.w / 2, T.y - h + h * NT[T.kind].sink, lvl.loadW, h, t, lvl); });
  if (landed) { const N = lvl.noelLand, T = N.T, u = Math.min(1, lvl.doneT / .35); let y = T.y - lvl.loadH + N.dy * u;
    if (lvl.noelLoad === 'etoile') { const v = clamp((lvl.doneT - .6) / 1.1, 0, 1), e = v * v * (3 - 2 * v); y += (GY + 4 - 336 - lvl.loadH * .55 - y) * e; N.dx *= 1 - e * .2; if (v > 0 && v < 1 && Math.random() < .5) noelBurst.push({ x: T.x + T.w / 2 + (Math.random() - .5) * 60, y: y + lvl.loadH, vx: (Math.random() - .5) * 120, vy: 60, t: 0, c: '#ffd447' }); } (D0 || noelGift)(T.x + T.w / 2 + N.dx, y, lvl.loadW, lvl.loadH, t, lvl);
    if (lvl.noelLoad === 'boule') { const cx = T.x + T.w / 2 + N.dx, r = lvl.loadW / 2; ell(cx - r * .3, y + r * .8, 5, 5, '#1a1a1a'); ell(cx + r * .3, y + r * .8, 5, 5, '#1a1a1a'); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(cx, y + r); c.lineTo(cx + r * .6, y + r * 1.08); c.lineTo(cx, y + r * 1.14); c.fill(); fillR(cx - r * .6, y + r * 1.6, r * 1.2, 10, '#d8343a'); } }
  lvl.noelTs.forEach(T => { const D = NTD[T.kind]; if (D && D.front) D.front(T, t); });
  // le lutin farceur court d'une gâteau à l'autre juste avant de changer
  if (P.mech === 'lutin' && lvl.phase !== 'done') { const S = lvl.noelS, a = lvl.noelTs[S.open], b2 = lvl.noelTs[1 - S.open], u = clamp(1 - S.lutT / .9, 0, 1), lx = a.x + a.w / 2 + (b2.x - a.x) * u, hop = Math.abs(Math.sin(t * 16)) * 8 * (u > 0 && u < 1);
    c.save(); c.translate(lx, a.y - 30 - hop); ell(0, 0, 14, 20, '#1f9a56'); ell(0, -28, 11, 11, '#f0c8a0'); c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(-11, -34); c.lineTo(16, -54 + Math.sin(t * 8) * 4); c.lineTo(11, -32); c.fill(); ell(16, -54 + Math.sin(t * 8) * 4, 4, 4, '#fff'); c.restore(); if (u > 0 && u < 1) txt('Hé hé !', lx, a.y - 110, '#ffd447', 22, 900, 'center'); }
  drawFX();
  // étincelles de réussite
  for (let i = noelBurst.length - 1; i >= 0; i--) { const p = noelBurst[i]; p.t += G.dt || 1 / 60; p.vy += 900 * (G.dt || 1 / 60); p.x += p.vx * (G.dt || 1 / 60); p.y += p.vy * (G.dt || 1 / 60); if (p.t > 1.2) { noelBurst.splice(i, 1); continue; } ell(p.x, p.y, 5, 5, p.c); }
})(drawLevel);
// le repère vert entoure maintenant la vraie cible (et plus un trou)
target = (prev => function (x, w, gy, depth, label) {
  if (!L || !L.noel || !L.noelTs) return prev(x, w, gy, depth, label); const T = L.noelTs.find(q => q.role === 'target'); if (!T || L.phase === 'done') return;
  c.save(); c.shadowColor = '#36f59a'; c.shadowBlur = 22; c.strokeStyle = '#3cf29b'; c.lineWidth = 5; c.setLineDash([16, 10]); rr(T.x - 12, T.y - 16, T.w + 24, 30, 12); c.stroke(); c.restore();
  const ax = T.x + T.w / 2, ay = T.y - 130 + Math.sin(G.t * 4) * 6; withShadow('#36f59a', 20, 0, 0, () => { c.fillStyle = '#3cf29b'; c.beginPath(); c.moveTo(ax - 22, ay); c.lineTo(ax + 22, ay); c.lineTo(ax, ay + 32); c.closePath(); c.fill(); });
})(target);
// ---------- un vrai chantier de Noël : ouvriers en bonnet, grue enneigée, guirlandes, lutins ----------
buildLevel = (prev => function (n) {
  const lvl = prev(n); if (!lvl.noel) return lvl; lvl.piles = {}; lvl.gold = false;
  (lvl.crew || []).forEach((w, i) => { w.look = Object.assign({}, w.look, { vest: i % 2 ? '#1f9a56' : '#d8343a', santa: true }); });
  lvl.noelElves = [0, 1, 2].map(i => ({ x: 260 + i * 640, sp: 70 + i * 12, gift: i % 3 }));
  return lvl;
})(buildLevel);
function noelElf(x, y, t, k, dir) {
  const b = Math.abs(Math.sin(t * 9 + k)) * 4; c.save(); c.translate(x, y - b); c.scale(dir, 1);
  ln(-5, -10, -8 + Math.sin(t * 9 + k) * 5, 4, '#3a2410', 4); ln(5, -10, 8 - Math.sin(t * 9 + k) * 5, 4, '#3a2410', 4);
  rr(-11, -40, 22, 30, 8); c.fillStyle = '#1f9a56'; c.fill(); fillR(-11, -22, 22, 4, '#ffd447'); ell(0, -50, 10, 10, '#f0c8a0'); ell(4, -51, 1.6, 1.6, '#222');
  c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(-10, -56); c.lineTo(18, -74 + Math.sin(t * 7 + k) * 3); c.lineTo(10, -54); c.fill(); ell(18, -74 + Math.sin(t * 7 + k) * 3, 4, 4, '#fff');
  noelGift(16, -46, 26, 24, ['#d8343a', '#2a6fd8', '#ffd447'][k % 3], k % 3 === 2 ? '#d8343a' : '#fff'); c.restore();
}
function noelJibSnow(t) {   // neige sur la flèche et la contre-flèche, stalactites qui scintillent
  const x0 = TOWER.mx + 30, x1 = TOWER.jibR, y = TOWER.jt - 4;
  c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(x0, y + 2); for (let x = x0; x <= x1; x += 24) c.lineTo(x, y - 4 - Math.sin(x * .05) * 3); c.lineTo(x1, y + 2); c.fill();
  for (let x = x0 + 12, i = 0; x < x1; x += 37, i++) { const h = 8 + (i * 7) % 14; c.fillStyle = 'rgba(220,240,255,.9)'; c.beginPath(); c.moveTo(x - 3, y + 24); c.lineTo(x, y + 24 + h); c.lineTo(x + 3, y + 24); c.fill(); if ((i + Math.floor(t * 2)) % 7 === 0) noelSparkle(x, y + 24 + h, 4, t * 6 + i); }
}
function noelSiteGarland(t) { for (let i = 0; i < 4; i++) noelGarland(i * 500 - 20, GY - 58, i * 500 + 480, GY - 58, 10, 14, t, i * 2); }
drawLevel = (prev => function (lvl) {
  window.__noelSanta = !!lvl.noel; try { prev(lvl); } finally { window.__noelSanta = false; }
  if (!lvl.noel) return; const t = G.t, dt = G.dt || 1 / 60;
  const k = lvl.noelK, indoor = k === 6 || k === 13; if (k === 16) return;
  if (!indoor && lvl.C.crane !== 'crawler') noelJibSnow(t);
  if (!indoor) { noelSiteGarland(t); noelTree(150, GY + 4, 150, t, true); noelGift(470, GY - 46, 50, 46, '#d8343a'); noelGift(522, GY - 36, 40, 36, '#2a6fd8', '#fff'); noelGift(494, GY - 78, 36, 32, '#1f9a56');
    if (k !== 5 && k !== 7) { noelSnowman(1660, GY - 130, 84, 132); noelGift(1728, GY - 40, 44, 40, '#ffd447', '#d8343a'); }
    for (let i = 0; i < 26; i++) { const r = 3 + (i % 3) * 1.6, x = ((i * 211.7 + Math.sin(t * .7 + i) * 60 + t * 18) % (W + 40) + W + 40) % (W + 40) - 20, y = ((i * 131.9 + t * (55 + (i % 4) * 18)) % (H + 30)) - 15; c.save(); c.globalAlpha = .75; ell(x, y, r, r, '#ffffff'); c.restore(); } }
  if (k !== 6) (lvl.noelElves || []).forEach((e, j) => { if (!G.paused) e.x += e.sp * dt; if (e.x > (k === 7 ? 1120 : W + 200)) e.x = -200 - Math.random() * 600; noelElf(e.x, GY + 2, t, j, 1); });
})(drawLevel);
// le petit panneau de chantier gênait les cibles : pas de panneau sur les chantiers de Noël
siteSign2 = (prev => function (lvl) { if (lvl && lvl.noel) return; return prev.apply(this, arguments); })(siteSign2);
// météo de Noël dans le panneau « Conditions »
window.NOEL_METEO = ['Neige douce', 'Neige douce', 'Flocons géants', 'Nuit étoilée', 'Grand froid', 'Neige dehors', 'Givre', 'Neige', 'Aurore boréale', 'Blizzard', 'Sucre glace', 'Grand froid', 'Neige dehors', 'Nuit claire', 'Minuit', 'Ciel dégagé'];
ICONS.snow = (x, y) => { c.save(); c.strokeStyle = '#cfe8ff'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * 13, y - Math.sin(a) * 13); c.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); c.stroke(); } c.restore(); };
Object.assign(EN, { 'Neige douce': 'Light snow', 'Flocons géants': 'Giant flakes', 'Nuit étoilée': 'Starry night', 'Grand froid': 'Deep freeze', 'Neige dehors': 'Snowing outside', 'Givre': 'Frost', 'Neige': 'Snow', 'Aurore boréale': 'Northern lights', 'Blizzard': 'Blizzard', 'Sucre glace': 'Icing sugar', 'Nuit claire': 'Clear night', 'Minuit': 'Midnight', 'Ciel dégagé': 'Clear sky' });
// la circulation devient des traîneaux tirés par des rennes
drawCar = (prev => function (v, t) {
  if (!(L && L.noel)) return prev.apply(this, arguments);
  const s = v.bus ? .62 : .5, y = laneY(t) - (v.far ? 12 : 0) - 22 * s; c.save(); if (v.far) c.globalAlpha = .85; c.translate(v.x, y); if (v.dir < 0) c.scale(-1, 1); noelSleigh(-60 * s, 0, s, G.t + v.x * .01);
  if (v.bus) { noelGift(-40 * s, -46 * s, 30 * s, 28 * s, '#1f9a56'); noelGift(-10 * s, -40 * s, 24 * s, 22 * s, '#2a6fd8', '#fff'); } c.restore();
})(drawCar);
Object.assign(EN, { 'LIVRÉ !': 'DELIVERED!' });
// ---------- récompenses de Noël visibles partout ----------
function noelBow(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#d8343a'; c.beginPath(); c.ellipse(-13, -6, 14, 9, -.45, 0, 7); c.fill(); c.beginPath(); c.ellipse(13, -6, 14, 9, .45, 0, 7); c.fill(); c.fillStyle = '#a8141c'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-12, 16); c.lineTo(-5, 15); c.lineTo(0, 4); c.lineTo(5, 15); c.lineTo(12, 16); c.lineTo(3, 0); c.fill(); ell(0, -3, 6, 6, '#ff5a64'); c.restore(); }
const noelFx = k => !!(save.noelFx && save.noelFx[k]);
Object.assign(EN, { 'Rudolph, ton renne': 'Rudolph, your reindeer', 'Il te suit + 500 pièces': 'Follows you + 500 coins', '✓ ACTIVÉ': '✓ ON', 'DÉSACTIVÉ': 'OFF' });
// 40 ★ : Rudolph, le renne au nez rouge, se promène sur tous tes chantiers et saute de joie sur un PILE POIL
function noelRenne(x, y, s, t, walk, dir = 1) {   // x,y = sol sous le renne
  const st = walk ? Math.sin(t * 10) : 0; c.save(); c.translate(x, y); c.scale(s * dir, s);
  [[-18, 1], [-8, -1], [14, 1], [24, -1]].forEach(([lx, k]) => { const a = st * k * .35; c.save(); c.translate(lx, -30); c.rotate(a); fillR(-3, 0, 6, 28, '#6a4422'); fillR(-4, 24, 8, 6, '#2a1a0c'); c.restore(); });
  ell(3, -40, 34, 17, '#8a5a30'); ell(3, -34, 24, 9, '#c89a6a'); ell(-30, -48, 6, 8, '#f4ecdc');
  c.save(); c.translate(30, -52); c.rotate(-.5); fillR(-7, -22, 14, 26, '#8a5a30'); c.restore();
  ell(44, -74, 14, 12, '#8a5a30'); ell(56, -70, 9, 7, '#9a6a3a'); ell(46, -78, 3, 3, '#111'); ell(39, -86, 4, 7, '#6a4422');
  c.strokeStyle = '#5a3a1a'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(42, -84); c.lineTo(36, -106); c.lineTo(26, -112); c.moveTo(36, -106); c.lineTo(42, -116); c.moveTo(48, -84); c.lineTo(54, -104); c.lineTo(64, -110); c.moveTo(54, -104); c.lineTo(50, -116); c.stroke();
  withShadow('rgba(255,40,40,.95)', 18 + 6 * Math.sin(t * 4), 0, 0, () => ell(64, -70, 6, 6, '#ff2a2a')); ell(62, -72, 2, 2, '#ffb0b0');
  fillR(20, -62, 22, 8, '#d8343a'); fillR(26, -58, 7, 18, '#d8343a'); ell(14, -20 - 26, 0, 0, '#fff');
  c.restore();
}
const RUDOLPH = { x: 260, dir: 1, jump: 0, seen: null };
drawLevel = (prev => function (lvl) {
  prev(lvl);
  try { if (!lvl || !noelFx('renne') || G.screen !== 'play') return; const R = RUDOLPH, dt = 1 / 60, t = G.t, joy = lvl.phase === 'done' && lvl.result === 'perfect';
    if (R.seen !== lvl) { R.seen = lvl; R.x = 200; R.dir = 1; }
    if (!joy && !G.paused) { R.x += R.dir * 55 * dt; if (R.x > 640) R.dir = -1; if (R.x < 110) R.dir = 1; }
    const hop = joy ? Math.abs(Math.sin(lvl.doneT * 7)) * 46 : 0; noelRenne(R.x, GY + 6 - hop, 1, t, !joy, R.dir);
    if (joy) for (let i = 0; i < 4; i++) noelSparkle(R.x - 30 + i * 22, GY - 80 - hop - (i % 2) * 18, 5, t * 6 + i);
  } catch (e) {}
})(drawLevel);
// ---------- traductions anglaises de l'événement ----------
Object.assign(EN, {
  '🎄 Noël': '🎄 Xmas', '⚠ LES RENNES ARRIVENT': '⚠ REINDEER INCOMING', '⭐ Chantier secret débloqué par toute la France !': '⭐ Secret site unlocked by all of France!', 'OUVERT': 'OPEN',
  'TES RÉCOMPENSES DE NOËL': 'YOUR CHRISTMAS REWARDS', '✓ OBTENU': '✓ EARNED', 'Mon année de grutier': 'My crane year', 'Disponible le 20 décembre': 'Available on December 20',
  'Chantier secret : quand le sapin atteint 75 %': 'Secret site: when the tree reaches 75%', 'LE SAPIN DE TOUTE LA FRANCE': 'THE TREE OF ALL FRANCE',
  "Chaque tonne posée par n'importe quel joueur, dans tous les modes, fait monter le sapin géant de Noël": 'Every tonne placed by any player, in any mode, grows the giant Christmas tree',
  'TONNES POSÉES ENSEMBLE': 'TONNES PLACED TOGETHER', 'LA COUPE DES VILLES': 'THE CITY CUP', 'Chaque tonne posée et chaque étoile de Noël rapportent des points à ta ville': 'Every tonne and every Christmas star earns points for your city',
  "Une seule fois pour tout l'événement : choisis bien !": 'Only once for the whole event: choose wisely!', 'Hors ligne : ton choix sera envoyé dès que possible': 'Offline: your choice will be sent as soon as possible',
  'Toutes les villes sont à égalité : à toi de lancer la course !': 'All cities are tied: start the race!', 'RÉCOMPENSE DE LA VILLE GAGNANTE': "WINNING CITY'S REWARD", 'Comment gagner des points ?': 'How to earn points?',
  'Envoie le lien sur Snap, WhatsApp ou par SMS : ton ami ouvre son cadeau dans Pile-Poil': 'Send the link on Snap, WhatsApp or by text: your friend opens the gift in Pile-Poil',
  'TON CADEAU EST PRÊT !': 'YOUR GIFT IS READY!', 'Offrir un autre cadeau ›': 'Send another gift ›', '1. CHOISIS TON CADEAU': '1. PICK YOUR GIFT', '2. CHOISIS TON MOT': '2. PICK YOUR MESSAGE',
  'Lien copié : colle-le dans ta conversation 📋': 'Link copied: paste it in your chat 📋', 'DE GRUTIER': 'AS A CRANE OPERATOR', "MON TITRE DE L'ANNÉE": 'MY TITLE OF THE YEAR', 'Fais mieux sur Pile-Poil 🎄': 'Beat me on Pile-Poil 🎄',
  'TA CARTE 2026': 'YOUR 2026 CARD', "L'image est enregistrée si ton téléphone ne propose pas le partage.": "The image is saved if your phone can't share it.",
  'ÉCURIE DES RENNES': 'REINDEER STABLE', 'PÔLE NORD': 'NORTH POLE', 'EMPLACEMENT': 'SPOT', 'Hé hé !': 'Hee hee!', 'JOYEUX NOËL !': 'MERRY CHRISTMAS!',
  "L'étoile du grand sapin": 'The great tree star', 'Le marché de Noël': 'The Christmas market', 'La forêt enchantée': 'The enchanted forest', 'Les toits de Paris': 'The rooftops of Paris', 'La boule de neige géante': 'The giant snowball',
  "L'atelier des lutins": "The elves' workshop", 'La Seine illuminée': 'The illuminated Seine', 'La patinoire magique': 'The magic ice rink', 'Le pôle Nord': 'The North Pole', 'La tempête de neige': 'The snowstorm',
  'Le pays des bonbons': 'Candy land', 'Le royaume de glace': 'The ice kingdom', 'Le trésor du Père Noël': "Santa's treasure", 'La nuit des lumières': 'The night of lights', 'MINUIT, LE 24': 'MIDNIGHT, THE 24TH', 'Au-dessus des nuages': 'Above the clouds',
  "Pose l'étoile sur le socle doré : elle montera toute seule au sommet du sapin !": 'Put the star on the golden base: it will rise to the top of the tree!',
  "Deux chalets à installer d'affilée pour ouvrir le marché !": 'Two chalets to place in a row to open the market!', 'Des flocons géants traversent le ciel : s\'ils touchent le sapin, il est dévié': 'Giant snowflakes cross the sky: if they hit the tree, it drifts',
  'Livre la hotte par la bonne cheminée : une seule est ouverte, elles changent toutes les 3 s': 'Deliver the sack down the right chimney: only one is open, they switch every 3 s',
  "La boule de neige grossit tant qu'elle est accrochée : lâche-la avant qu'elle soit trop grosse !": 'The snowball grows while hooked: drop it before it gets too big!',
  "Coupure de courant ! La cible s'éclaire quand les lampes clignotent": 'Power cut! The target lights up when the lamps flash', 'Le vent du fleuve change de sens toutes les 4 secondes': 'The river wind changes direction every 4 seconds',
  "L'ours en peluche est accroché à un ballon : il flotte et va plus loin": 'The teddy bear hangs from a balloon: it floats further', "Le sac des lettres au Père Noël ! Les rennes s'échappent et poussent la charge": "Santa's letter sack! The reindeer escape and push the load",
  'Blizzard ! La boule à neige géante est secouée par les rafales': 'Blizzard! The giant snow globe is shaken by gusts', 'Un lutin farceur change la bonne cible sans prévenir : surveille-le !': 'A prankster elf swaps the right target without warning: watch him!',
  'Le cygne de glace fond : tu as 7 secondes pour le poser, sinon il tombe tout seul': 'The ice swan is melting: 7 seconds to place it or it drops', "Deux coffres d'or à poser sur des wagonnets étroits": 'Two gold chests to place on narrow carts',
  "Les lanternes qui s'envolent dévient la charge : passe entre elles": 'Flying lanterns push the load: go between them', 'Le grand final : 3 cloches à poser, rennes et rafales, aux 12 coups de minuit !': 'The grand finale: 3 bells, reindeer and gusts, at the stroke of midnight!',
  'Le Père Noël en personne, accroché à un ballon ! Débloqué par toute la France': 'Santa himself, hanging from a balloon! Unlocked by all of France',
  'Strasbourg, capitale de Noël': 'Strasbourg, Christmas capital', 'Forêt des Vosges': 'Vosges forest', 'Rovaniemi, Laponie': 'Rovaniemi, Lapland', 'Quais de Seine, Rouen': 'Seine quays, Rouen', 'Pôle Nord': 'North Pole', 'Cap Nord, Norvège': 'North Cape, Norway',
  'Nuremberg, Allemagne': 'Nuremberg, Germany', 'Hôtel de glace, Suède': 'Ice hotel, Sweden', 'Grotte des lutins, Laponie': "Elves' cave, Lapland", 'Lyon, Fête des Lumières': 'Lyon, Festival of Lights', 'Le ciel du Père Noël': "Santa's sky",
  'Laponie': 'Lapland', 'Suède': 'Sweden', 'Norvège': 'Norway', 'Ciel': 'Sky',
  'Tenue « Lutin »': 'Elf outfit', 'Tenue Lutin': 'Elf outfit', 'Grue illuminée': 'Lit-up crane', 'Neige sur tous les chantiers': 'Snow on every site', 'Peinture « Grue dorée » pour tous': 'Golden crane paint for all', 'Chantier secret débloqué': 'Secret site unlocked', 'Tenue « Étoile » pour tous': 'Star outfit for all',
  'Lutin': 'Elf', 'Père Noël': 'Santa', 'Bonnet de Noël': 'Santa hat', 'Étoile': 'Star', 'Grue dorée': 'Golden crane', "Sucre d'orge": 'Candy cane', 'Champion de Noël': 'Christmas champion',
  'Cadeau géant': 'Giant gift', 'Étoile géante': 'Giant star', 'Chalet du marché': 'Market chalet', 'Sapin de 15 m': '15 m fir tree', 'Hotte du Père Noël': "Santa's sack", 'Boule de neige': 'Snowball', 'Train jouet géant': 'Giant toy train', 'Traîneau du Père Noël': "Santa's sleigh",
  'Ours en peluche géant': 'Giant teddy bear', 'Sac des lettres au Père Noël': "Santa's letter sack", 'Boule à neige géante': 'Giant snow globe', "Maison en pain d'épices": 'Gingerbread house', 'Cygne de glace': 'Ice swan', "Coffre d'or": 'Gold chest', 'Lanterne géante': 'Giant lantern', 'Cloche de minuit': 'Midnight bell', 'Le Père Noël': 'Santa Claus',
  'Casque vert, veste rouge': 'Green helmet, red jacket', 'Guirlandes + étoile': 'Lights + star', 'Le sapin de la France': 'The tree of France', 'La Coupe des villes': 'The City Cup', 'Offre un cadeau à un ami': 'Send a friend a gift',
  'Choisis ta ville et fais-la gagner': 'Pick your city and make it win', 'Chaque tonne posée le fait grandir': 'Every tonne makes it grow', 'LIVRÉ !': 'DELIVERED!',
});
EN_RX.push([/^Le (\d+) déc\.$/, 'Dec. $1'], [/^Le 24 · 21 h$/, 'Dec. 24 · 9 pm'], [/^De Rouen à la Laponie · un nouveau chantier chaque jour · encore (\d+) jours?$/, 'From Rouen to Lapland · a new site every day · $1 days left'],
  [/^(\d+) cadeaux à offrir aujourd'hui$/, '$1 gifts to send today'], [/^(\d+) % · (.+) t posées ensemble$/, '$1% · $2 t placed together'], [/^encore (\d+) ★$/, '$1 ★ to go'], [/^JOUER · CHANTIER (\d+)$/, 'PLAY · SITE $1']);
Object.assign(EN, { 'CHANTIER SECRET': 'SECRET SITE', 'Rudolph, ton renne': 'Rudolph reindeer' });
