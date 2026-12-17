// ===================== ACCUEIL DES NOUVEAUX VISITEURS (ex. auditeurs radio qui tapent pilepoiljeu.fr) =====================
// Avant : le jeu lançait directement l'entraînement, avec une bulle « Déjà un compte ? » par-dessus le titre du niveau.
// Maintenant : un écran d'accueil clair (1 bouton JOUER), un entraînement plus lisible, puis Noël proposé à la fin.
const ACCUEIL = { on: false, depuis: 0 };
function drawAccueil() {
  const en = save.lang === 'en', t = G.t, noel = typeof noelActive === 'function' && noelActive();
  if (noel) noelMapBg(); else { fillR(0, 0, W, H, lg(0, 0, 0, H, [[0, '#14306a'], [1, '#081226']])); }
  G.buttons = G.buttons || [];
  drawLogo(960, 250, 1.25);
  txt(en ? 'The free crane game · no download' : 'Le jeu de grue gratuit · sans téléchargement', 960, 372, '#fff', 34, 800, 'center');
  txt(en ? 'Drop the load right in the pit. Easy to learn, hard to master.' : 'Lâche la charge pile poil dans la fouille. Facile à comprendre, dur à maîtriser.', 960, 420, 'rgba(255,255,255,.8)', 24, 700, 'center');
  const pulse = 1 + .03 * Math.sin(t * 4), bw = 620, bh = 132, bx = 960 - bw / 2, by = 470;
  c.save(); c.translate(960, by + bh / 2); c.scale(pulse, pulse); c.translate(-960, -by - bh / 2);
  iconBtn('accJouer', bx, by, bw, bh, 'play', en ? 'PLAY' : 'JOUER', PAL.gold[0], PAL.gold[1], '#2a1a00', 58); c.restore();
  accStats();
  const ST = ACCUEIL.st, nf = v => Number(v).toLocaleString('fr-FR');
  if (ST && ST.chantiers) { const l = en ? `${nf(ST.auj || 0)} sites built today · ${nf(ST.chantiers)} in total` : `${nf(ST.auj || 0)} chantiers posés aujourd'hui · ${nf(ST.chantiers)} au total`;
    c.font = '800 23px Inter'; const tw = c.measureText(l).width + 70, px = 960 - tw / 2; rr(px, 612, tw, 44, 22); c.fillStyle = 'rgba(8,14,36,.72)'; c.fill();
    const k = .55 + .45 * Math.sin(t * 3.2); withShadow('rgba(60,242,155,.9)', 12 * k, 0, 0, () => ell(px + 30, 634, 8, 8, `rgba(60,242,155,${.6 + .4 * k})`)); txt(l, px + 50, 642, '#fff', 23, 800); }
  else txt(en ? '1-minute practice to learn the controls' : '1 minute d\'entraînement pour apprendre les commandes', 960, 640, 'rgba(255,255,255,.85)', 22, 700, 'center');
  accDemo(1548, 420, 340, 250, t, en);
  if (noel) {   // l'événement dont parlent les médias
    const x = 410, y = 690, w = 1100, h = 150;
    withShadow('rgba(255,190,60,.55)', 30, 0, 0, () => { rr(x, y, w, h, 30); c.fillStyle = 'rgba(120,16,30,.88)'; c.fill(); });
    c.strokeStyle = '#ffd447'; c.lineWidth = 3; rr(x, y, w, h, 30); c.stroke();
    noelTree(x + 92, y + h - 18, 104, t, true);
    T(en ? 'THE GREAT CHRISTMAS SITE' : 'LE GRAND CHANTIER DE NOËL', x + 180, y + 62, '#ffd447', 40);
    txt(en ? 'A new Christmas site every day until the 24th' : 'Un nouveau chantier de Noël chaque jour jusqu\'au 24', x + 180, y + 102, '#fff', 24, 800);
    txt(en ? 'From Rouen to Lapland · right after the practice' : 'De Rouen à la Laponie · accessible juste après l\'entraînement', x + 180, y + 133, 'rgba(255,255,255,.8)', 20, 700);
  }
  // déjà joueur ? on récupère sa progression
  const ly = noel ? 900 : 720, lw = 560, lx = 960 - lw / 2;
  rr(lx, ly, lw, 70, 35); c.fillStyle = 'rgba(10,18,48,.75)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; rr(lx, ly, lw, 70, 35); c.stroke();
  txt(en ? 'Already have an account? Sign in' : 'Déjà un compte ? Se connecter', 960, ly + 45, '#fff', 26, 800, 'center');
  G.buttons.push({ id: 'accLogin', x: lx, y: ly, w: lw, h: 70 });
  G.buttons.push({ id: 'accJouer', x: 0, y: 0, w: W, h: H });   // un toucher n'importe où lance l'entraînement
}
// chiffres en direct (mêmes compteurs que le site vitrine)
function accStats() { if (ACCUEIL.stAsk) return; ACCUEIL.stAsk = 1; try { if (typeof SB !== 'undefined' && SB) SB.rpc('site_stats_get').then(r => { if (r && r.data) ACCUEIL.st = r.data; }).catch(() => {}); } catch (e) {} }
// mini-démo en boucle : la grue avance, on lâche, la charge tombe PILE POIL dans la fouille
function accDemo(x, y, w, h, t, en) {
  const L = 4.6, u = t % L, gy = y + h - 58, hx = x + w * .72, hw = 74, jy = y + 66;
  withShadow('rgba(0,0,0,.45)', 24, 0, 10, () => { rr(x, y, w, h, 26); c.fillStyle = '#16306a'; c.fill(); });
  c.save(); rr(x, y, w, h, 26); c.clip();
  fillR(x, y, w, h, lg(0, y, 0, y + h, [[0, '#3f7fd0'], [1, '#9fd0f0']]));
  fillR(x, gy, w, h, lg(0, gy, 0, y + h, [[0, '#8a5a32'], [1, '#5a3a20']])); fillR(x, gy - 4, w, 6, '#e9f2ff');
  fillR(hx - hw / 2, gy, hw, 40, '#2a1a10');
  c.setLineDash([7, 6]); c.strokeStyle = '#3cf29b'; c.lineWidth = 3; c.strokeRect(hx - hw / 2, gy - 2, hw, 42); c.setLineDash([]);
  fillR(x + 34, jy - 6, 14, gy - jy + 6, '#f2b81e'); fillR(x + 20, jy - 14, w - 30, 12, '#f2b81e');
  for (let k = x + 52; k < x + w - 16; k += 22) { c.strokeStyle = '#c98f0a'; c.lineWidth = 2; c.beginPath(); c.moveTo(k, jy - 2); c.lineTo(k + 11, jy - 13); c.lineTo(k + 22, jy - 2); c.stroke(); }
  const rel = 2.15, land = 2.75, tx0 = x + 70, vx = (hx - 26 - tx0) / rel;
  const trol = u < rel ? tx0 + vx * u : tx0 + vx * rel, sw = Math.sin(u * 5.2) * .16 * (u < rel ? 1 : 0), cable = 78;
  fillR(trol - 12, jy - 2, 24, 10, '#d23a3a');
  let lx, ly; const bw = 52, bh = 32;
  if (u < rel) { lx = trol + Math.sin(sw) * cable; ly = jy + 8 + Math.cos(sw) * cable; c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(trol, jy + 8); c.lineTo(lx, ly - bh / 2); c.stroke(); }
  else { const k = Math.min(1, (u - rel) / (land - rel)); lx = trol + (hx - trol) * k; const y0 = jy + 8 + cable, y1 = gy + 16; ly = y0 + (y1 - y0) * k * k; c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(trol, jy + 8); c.lineTo(trol, jy + 8 + cable * .6); c.stroke(); }
  fillR(lx - bw / 2, ly - bh / 2, bw, bh, '#c9cdd3'); fillR(lx - bw / 2, ly - bh / 2, bw, 5, '#e8ebef');
  if (u > rel - .5 && u < rel + .35) { const a = 1 - Math.abs(u - rel) / .5; c.globalAlpha = a; rr(x + w - 150, y + 12, 136, 30, 15); c.fillStyle = '#ffd447'; c.fill(); txt(en ? 'TAP!' : '👆 LÂCHE !', x + w - 82, y + 33, '#2a1a00', 17, 900, 'center'); c.globalAlpha = 1; }
  if (u >= land) { const k = Math.min(1, (u - land) / .25), fade = Math.min(1, (L - u) / .35);
    c.globalAlpha = fade; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, d = 16 + (u - land) * 70; ell(hx + Math.cos(a) * d, gy - 6 + Math.sin(a) * d * .6, 3, 3, i % 2 ? '#ffd447' : '#fff'); }
    c.save(); c.translate(x + w / 2, y + 108); c.scale(.6 + .4 * k, .6 + .4 * k); withShadow('rgba(60,242,155,.9)', 18, 0, 0, () => T(en ? 'SPOT ON!' : 'PILE POIL !', 0, 0, '#3cf29b', 40, 'center')); c.restore(); c.globalAlpha = 1; }
  c.restore(); rr(x, y, w, h, 26); c.strokeStyle = 'rgba(255,212,71,.9)'; c.lineWidth = 3; c.stroke();
  rr(x + 14, y + 12, 150, 28, 14); c.fillStyle = 'rgba(8,14,36,.7)'; c.fill(); txt(en ? 'HOW TO PLAY' : 'COMMENT JOUER', x + 89, y + 32, '#ffd447', 14, 900, 'center');
}
drawOnline = (prev => function () { if (G.screen === 'ppaccueil') return drawAccueil(); return prev(); })(drawOnline);
act = (prev => function (id) {
  if (id === 'accJouer') { try { sfx.click(); } catch (e) {} ACCUEIL.on = false; G.accueilTuto = true; ppTrack && ppTrack('accueil_jouer'); return lancerTuto(); }
  if (id === 'accLogin') { try { sfx.click(); } catch (e) {} if (typeof accForm === 'function') accForm('login'); return; }
  return prev(id);
})(act);
// un tout nouveau visiteur arrive sur l'écran d'accueil au lieu d'être lancé directement dans le niveau 1
bienvenue = (prev => function () {
  if (!ACC.name && !save.name && !window.PP_ARRIVEE) { ACCUEIL.on = true; ACCUEIL.depuis = G.t; G.screen = 'ppaccueil'; if (typeof ppTrack === 'function') ppTrack('accueil'); return; }
  return prev();
})(bienvenue);
// connecté depuis l'accueil : sa progression arrive, on l'envoie au menu
setInterval(() => { if (G.screen === 'ppaccueil' && ACC.token && (save.tuto || (save.maxLevel || 1) > 1)) G.screen = 'title'; }, 500);

// ---------- entraînement plus lisible ----------
// 1) la bulle « MAINTENANT ! » ne clignote plus : une fois affichée, elle reste au moins 1,2 s et la grue ralentit franchement
tutoUpdate = (prev => function () {
  const T = G.tuto, before = T && T.step; prev();
  if (!T || !L || G.screen !== 'play') return;
  if (before === 'now' && T.step === 'wait' && !L.charging && L.phase === 'hang' && G.t - (T.nowT || 0) < 1.2) { T.step = 'now'; L.cr.speedK = L.cr.speedK0 * .2; }
  if (T.step === 'now' && before !== 'now') T.nowT = G.t;
  if (T.step === 'now') L.cr.speedK = L.cr.speedK0 * .2;
})(tutoUpdate);
// 2) pas de bulle pendant que le titre du niveau s'affiche (elles se superposaient)
drawTuto = (prev => function () { const T = G.tuto; if (T && L && T.step === 'wait' && L.time < 2.2 && !T.retryT) return; return prev(); })(drawTuto);
// 3) la bulle « Déjà un compte ? » ne s'affiche plus pendant l'entraînement lancé depuis l'accueil (voir inject_noel.py : !G.accueilTuto)
// 4) fin de l'entraînement : pendant Noël, on propose directement le Grand Chantier de Noël
modal = (prev => function (o) {
  if (o && /ENTRAÎNEMENT RÉUSSI|PRACTICE DONE/.test(o.title || '') && typeof noelActive === 'function' && noelActive()) {
    const en = save.lang === 'en', yes0 = o.onYes;
    o = Object.assign({}, o, {
      lines: [en ? 'You know the basics!' : 'Tu connais les bases !', en ? 'The Great Christmas Site is open: a new site every day.' : 'Le Grand Chantier de Noël est ouvert : un nouveau chantier chaque jour.', en ? 'Or keep going with the 50 career sites.' : 'Ou continue avec les 50 chantiers de la carrière.'],
      yes: en ? '🎄 PLAY CHRISTMAS' : '🎄 JOUER À NOËL', onYes: () => { G.paused = false; G.accueilTuto = false; if (typeof noelFetch === 'function') noelFetch(); G.screen = 'noelmap'; noelSave().seen = 1; },
      no: en ? 'CAREER' : 'CARRIÈRE', onNo: () => { G.accueilTuto = false; yes0 && yes0(); },
    });
  }
  return prev(o);
})(modal);
Object.assign(EN, { 'Le jeu de grue gratuit · sans téléchargement': 'The free crane game · no download' });

// ---------- compte joueur : bien visible pour ceux qui n'en ont pas ----------
// 1) sur le menu principal, un bouton clair en haut (avant : seulement « Mon profil », en petit)
drawTitle = (prev => function () {
  prev();
  try { if (ACC.token || MO || (typeof ACCO !== 'undefined' && ACCO && !ACCO.hidden)) return; const en = save.lang === 'en', x = window.MENU_A ? 40 + (window.ACC_CHIP_W || 260) + 14 : 820, y = 40, w = 470, h = 72, p = .5 + .5 * Math.sin(G.t * 3);
    withShadow(`rgba(255,200,60,${.25 + .35 * p})`, 22, 0, 0, () => { rr(x, y, w, h, 36); c.fillStyle = lg(0, y, 0, y + h, [[0, '#ffd36a'], [1, '#f2a20f']]); c.fill(); });
    icon('user', x + 40, y + 36, 26, '#2a1a00'); txt(en ? 'Save my progress' : 'Sauvegarder ma partie', x + 72, y + 34, '#2a1a00', 25, 900); txt(en ? 'Free account · 10 seconds' : 'Compte gratuit · 10 secondes', x + 72, y + 58, 'rgba(42,26,0,.75)', 17, 800);
    G.buttons.push({ id: 'accNew', x, y, w, h }); } catch (e) {}
})(drawTitle);
act = (prev => function (id) { if (id === 'accNew') { try { sfx.click(); } catch (e) {} if (typeof accForm === 'function') accForm('new'); return; } return prev(id); })(act);
// 2) au bon moment, on le propose clairement : après les niveaux 3, 7 et 14 de la carrière, et après le 1er chantier de Noël
const ACC_ASK = [3, 7, 14];
finish = (prev => function (lvl, res) {
  prev(lvl, res);
  try { if (ACC.token || !(res === 'in' || res === 'perfect')) return; const A = save.accAsk = save.accAsk || {};
    if ((G.mode || 'career') === 'career' && !G.tuto && lvl.C && ACC_ASK.includes(lvl.C.n) && !A[lvl.C.n]) { A[lvl.C.n] = 1; G.accAskPending = 'carriere'; writeSave(save); }
    else if (G.noelRun && !A.noel) { A.noel = 1; G.accAskPending = 'noel'; writeSave(save); } } catch (e) {}
})(finish);
function accAsk() {
  const en = save.lang === 'en'; G.accAskPending = null; G.paused = true; G.accAskPause = true;
  modal({ title: en ? 'SAVE YOUR PROGRESS' : 'SAUVEGARDE TA PARTIE',
    lines: [en ? 'Free account in 10 seconds: nickname + password.' : 'Compte gratuit en 10 secondes : pseudo + mot de passe.',
      en ? 'Keep your levels, coins and cranes on all your devices' : 'Garde tes niveaux, pièces et grues sur tous tes appareils',
      en ? 'and appear in the world ranking.' : 'et apparais au classement mondial.'],
    yes: en ? 'CREATE ACCOUNT' : 'CRÉER UN COMPTE', onYes: () => { if (typeof accForm === 'function') accForm('new'); else { G.paused = false; G.accAskPause = false; } },
    no: en ? 'LATER' : 'PLUS TARD', onNo: () => { G.paused = false; G.accAskPause = false; } });
}
startLevel = (prev => function (n) { prev(n); try { if (G.accAskPending === 'carriere' && !ACC.token && !MO) accAsk(); } catch (e) {} })(startLevel);
setInterval(() => {
  try { if (G.accAskPending === 'noel' && G.screen === 'noelmap' && !MO && !ACC.token) accAsk();
    if (G.accAskPause && !MO && (typeof ACCO === 'undefined' || !ACCO || ACCO.hidden)) { G.accAskPause = false; G.paused = false; } } catch (e) {}
}, 300);

// ---------- classement : le champ « pseudo » ne recouvre plus le texte du bas ----------
// le texte « Ton record… choisis un pseudo » devient un bouton ; le champ s'ouvre au centre dans un panneau
drawBoard = (prev => function () {
  prev();
  try { if (!needPseudoPanel()) { WB.pseudoOpen = false; return; } const en = save.lang === 'en', b = regData(WB.reg).cbest;
    if (!WB.pseudoOpen) { const w = 760, x = 960 - w / 2, y = 944, h = 76;
      withShadow('rgba(0,0,0,.4)', 18, 0, 6, () => { rr(x, y, w, h, h / 2); c.fillStyle = lg(0, y, 0, y + h, [[0, '#3cf29b'], [1, '#17a764']]); c.fill(); });
      txt((en ? '✏️  POST MY RECORD · ' : '✏️  PUBLIER MON RECORD · ') + b.score.toLocaleString('fr-FR') + ' pts', 960, y + 50, '#06210f', 28, 900, 'center'); G.buttons.push({ id: 'bdOpen', x, y, w, h }); return; }
    fillR(0, 0, W, H, 'rgba(4,8,20,.78)'); const w = 1000, h = 340, x = 960 - w / 2, y = 325;
    rr(x, y, w, h, 30); c.fillStyle = '#121a30'; c.fill(); c.strokeStyle = '#ffc21a'; c.lineWidth = 3; rr(x, y, w, h, 30); c.stroke();
    T(en ? 'YOUR NICKNAME' : 'TON PSEUDO', 960, y + 78, '#ffd447', 46, 'center');
    txt((en ? 'Your record: ' : 'Ton record : ') + b.score.toLocaleString('fr-FR') + ' pts' + (en ? ` (level ${b.level})` : ` (niveau ${b.level})`), 960, y + 124, '#cfe0ff', 24, 800, 'center');
    if (WB.msg && !WB.msg.startsWith('Record')) txt(WB.msg, 960, y + 290, '#ffd447', 22, 800, 'center');
    rr(x + w - 70, y + 18, 52, 52, 26); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); txt('✕', x + w - 44, y + 54, '#fff', 26, 900, 'center'); G.buttons.push({ id: 'bdClose', x: x + w - 70, y: y + 18, w: 52, h: 52 });
  } catch (e) {}
})(drawBoard);
act = (prev => function (id) {
  if (id === 'bdOpen') { try { sfx.click(); } catch (e) {} WB.pseudoOpen = true; WB.msg = ''; setTimeout(() => { try { const n = document.getElementById('bdName'); n && n.focus(); } catch (e) {} }, 200); return; }
  if (id === 'bdClose') { try { sfx.click(); } catch (e) {} WB.pseudoOpen = false; return; }
  return prev(id);
})(act);
// le champ HTML se place au centre du panneau, quelle que soit la taille de l'écran
setInterval(() => { try { const o = document.getElementById('bdo'); if (!o || o.hidden) return; const r = cv.getBoundingClientRect(), k = r.height / H;
  o.style.top = (r.top + 560 * k) + 'px'; o.style.bottom = 'auto'; o.style.transform = 'translate(-50%,-50%)'; } catch (e) {} }, 100);
Object.assign(EN, { 'Sauvegarder ma partie': 'Save my progress' });
// juste après « Se connecter » : pas de pop-up de parrainage par-dessus le menu (elle reviendra plus tard)
if (typeof accLogin === 'function') accLogin = (prev => async function () { const r = await prev.apply(this, arguments); try { save.refNudgeAt = Date.now(); writeSave(save); } catch (e) {} return r; })(accLogin);
