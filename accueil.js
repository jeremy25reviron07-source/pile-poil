// ===================== ACCUEIL DES NOUVEAUX VISITEURS (ex. auditeurs radio qui tapent pilepoiljeu.fr) =====================
// Avant : le jeu lançait directement l'entraînement, avec une bulle « Déjà un compte ? » par-dessus le titre du niveau.
// Maintenant : un écran d'accueil clair (1 bouton JOUER), un entraînement plus lisible, puis Noël proposé à la fin.
const ACCUEIL = { on: false, depuis: 0 };
function drawAccueil() {
  const en = save.lang === 'en', t = G.t, noel = typeof noelActive === 'function' && noelActive();
  G.buttons = G.buttons || [];
  // 1. le vrai jeu tourne tout seul derrière (mode démo, comme une borne d'arcade)
  if (!accDemoRun()) fillR(0, 0, W, H, lg(0, 0, 0, H, [[0, '#14306a'], [1, '#081226']]));
  // voiles haut et bas pour la lisibilité, le chantier reste visible au centre
  fillR(0, 0, W, 360, lg(0, 0, 0, 360, [[0, 'rgba(6,10,30,.92)'], [.6, 'rgba(6,10,30,.55)'], [1, 'rgba(6,10,30,0)']]));
  fillR(0, 780, W, 300, lg(0, 780, 0, H, [[0, 'rgba(6,10,30,0)'], [.35, 'rgba(6,10,30,.8)'], [1, 'rgba(6,10,30,.95)']]));
  drawLogo(960, 150, 1.05);
  { const tl = en ? 'The free crane game · no download' : 'Le jeu de grue gratuit · sans téléchargement'; c.font = '900 30px Inter'; const tw = c.measureText(tl).width + 60; rr(960 - tw / 2, 236, tw, 50, 25); c.fillStyle = 'rgba(8,12,34,.82)'; c.fill(); txt(tl, 960, 271, '#fff', 30, 900, 'center'); }
  // gros « PILE POIL ! » quand la démo réussit
  const D = ACCUEIL.D;
  if (D && D.phase === 'done' && D.result === 'perfect') { const k = Math.min(1, D.doneT / .25), a = Math.min(1, (2.3 - D.doneT) / .4);
    c.save(); c.globalAlpha = Math.max(0, a); c.translate(960, 420); c.scale(.6 + .4 * k, .6 + .4 * k); c.rotate(-.05);
    withShadow('rgba(60,242,155,.9)', 30, 0, 0, () => T(en ? 'SPOT ON!' : 'PILE POIL !', 0, 0, '#3cf29b', 110, 'center')); c.restore(); }
  // 2. bouton JOUER bien en bas, avec halo
  const pulse = 1 + .035 * Math.sin(t * 4), bw = 620, bh = 124, bx = 960 - bw / 2, by = 850;
  withShadow('rgba(255,194,26,.75)', 40 + 14 * Math.sin(t * 4), 0, 0, () => { rr(bx + 10, by + 10, bw - 20, bh - 20, 60); c.fillStyle = 'rgba(255,194,26,.25)'; c.fill(); });
  c.save(); c.translate(960, by + bh / 2); c.scale(pulse, pulse); c.translate(-960, -by - bh / 2);
  iconBtn('accJouer', bx, by, bw, bh, 'play', en ? 'PLAY' : 'JOUER', PAL.gold[0], PAL.gold[1], '#2a1a00', 62); c.restore();
  accStats(); const ST = ACCUEIL.st, nf = v => Number(v).toLocaleString('fr-FR');
  const sub = ST && ST.chantiers ? (en ? `${nf(ST.chantiers)} sites built by players` : `${nf(ST.chantiers)} chantiers déjà posés par les joueurs`) : (en ? '1-minute practice to start' : '1 minute pour apprendre');
  txt(sub, 960, 1028, 'rgba(255,255,255,.9)', 23, 800, 'center');
  // 3. Noël : une étiquette compacte en haut à gauche (plus de grande bannière)
  if (noel) { const x = 36, y = 30, w = 360, h = 92; rr(x, y, w, h, 24); c.fillStyle = 'rgba(150,20,40,.92)'; c.fill(); rr(x, y, w, h, 24); c.strokeStyle = '#ffd447'; c.lineWidth = 3; c.stroke();
    noelTree(x + 52, y + h - 10, 70, t, true); txt(en ? 'CHRISTMAS EVENT' : 'ÉVÉNEMENT DE NOËL', x + 100, y + 40, '#ffd447', 22, 900); txt(en ? '15 snowy sites' : '15 chantiers enneigés', x + 100, y + 70, '#fff', 19, 800); }
  // 4. déjà joueur : lien discret en haut à droite
  const lw = 290, lx = W - lw - 36, ly = 44; rr(lx, ly, lw, 62, 31); c.fillStyle = 'rgba(10,18,48,.8)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; rr(lx, ly, lw, 62, 31); c.stroke();
  txt(en ? 'Sign in' : 'Déjà un compte ?', lx + lw / 2, ly + 40, '#fff', 22, 800, 'center');
  G.buttons.push({ id: 'accLogin', x: lx, y: ly, w: lw, h: 62 });
  G.buttons.push({ id: 'accJouer', x: 0, y: 0, w: W, h: H });   // un toucher n'importe où lance l'entraînement
}
// chiffres en direct (mêmes compteurs que le site vitrine)
function accStats() { if (ACCUEIL.stAsk) return; ACCUEIL.stAsk = 1; try { if (typeof SB !== 'undefined' && SB) SB.rpc('site_stats_get').then(r => { if (r && r.data) ACCUEIL.st = r.data; }).catch(() => {}); } catch (e) {} }
// démo : un vrai chantier joué automatiquement, la charge part pile poil à chaque fois
const ACC_DEMO_LV = [2, 3, 6];
function accDemoRun() { try {
  let D = ACCUEIL.D; const dt = Math.min(.033, G.dt || .016);
  if (!D || (D.phase === 'done' && D.doneT > 2.4)) { ACCUEIL.k = ((ACCUEIL.k || 0) + (D ? 1 : 0)) % ACC_DEMO_LV.length; const keep = G.level;
    D = ACCUEIL.D = buildLevel(ACC_DEMO_LV[ACCUEIL.k]); G.level = keep; D.demo = true; D.C.wind = 0; if (D.gust) D.gust.amp = 0; D.relAt = 1.2 + Math.random() * .8; }
  D.time += dt;
  if (D.phase === 'hang') { updateCrane(D, dt); updatePendulum(D, dt);
    const s = loadState(D), tc = D.target.x + D.target.w / 2;
    if (D.time > D.relAt && Math.abs(s.x - tc) < 160 && Math.sign(tc - s.x) === Math.sign(s.vx || 1)) { D.power = 0; const so = sfx.drop; sfx.drop = () => {}; try { release(D); } finally { sfx.drop = so; }
      const f = D.fly, hgt = GY - D.loadH / 2 - f.y, tt = (-f.vy + Math.sqrt(f.vy * f.vy + 2 * GRAV * Math.max(1, hgt))) / GRAV; f.vx = (tc - f.x) / tt; f.vr = 0; } }
  else if (D.phase === 'fly') { updateCrane(D, dt); updateFlight(D, dt); }
  else if (D.phase === 'done') { D.doneT = (D.doneT || 0) + dt; updateCrane(D, dt); }
  try { updateWorkers(D, dt); updCity(D, dt); } catch (e) {}
  c.save(); c.translate(0, -150); drawLevel(D); c.restore(); return true; } catch (e) { ACCUEIL.D = null; return false; } }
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
