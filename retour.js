// =====================================================================
//  PILE POIL — FAIRE REVENIR LES JOUEURS (18/12)
//  Constat : 3 nouveaux joueurs sur 48 reviennent un autre jour ; la moitié des joueurs
//  s'arrête entre les niveaux 11 et 15 (réussite 30-40 % contre 75-95 % avant).
//  1. Niveaux 11 → 17 : la vitesse variable de la grue arrive progressivement (plus de mur au 11)
//  2. Niveau 11, la première fois : une astuce explique la vitesse qui change
//  3. Fin de session : « À DEMAIN ! » montre ce qui attend le joueur demain
//     (sa série, la caisse du jour suivant, le chantier de Noël suivant) + installer l'appli
// =====================================================================

// ---------- 1. vitesse variable progressive ----------
cfg = (prev => function (n) {
  const C = prev(n);
  try { if (C.variable && C.t === 1 && typeof rythmeP === 'function' && !G.hwRun && !G.noelRun) C.varK = lerp(.3, 1, rythmeP(C)); } catch (e) {}
  return C;
})(cfg);

// ---------- 2. astuce « la vitesse change » au premier niveau 11 ----------
startLevel = (prev => function (n) {
  prev(n);
  try {
    if (L && L.C && L.C.variable && L.C.t === 1 && (G.mode || 'career') === 'career' && !G.replay && !save.tipVar && !G.hwRun && !G.noelRun) { save.tipVar = 1; writeSave(save); L.tipVarT = 1; }
  } catch (e) {}
})(startLevel);
hud = (prev => function (lvl) {
  prev(lvl);
  if (!lvl || !lvl.tipVarT || G.screen !== 'play' || G.paused) return;
  const a = lvl.time - 2.2; if (a < 0 || a > 6.5) return;
  const en = save.lang === 'en', k = window.CROP || 0, al = Math.min(1, a * 3, (6.5 - a) * 2);
  c.save(); c.globalAlpha = al;
  bubble(560, 300 + k, 800, en ? 'New: the crane speed changes!' : 'Nouveau : la vitesse de la grue change !', en ? 'Wait for it to slow down, then drop' : 'Attends qu\'elle ralentisse, puis lâche');
  c.restore();
})(hud);

// ---------- 3. « À DEMAIN ! » en fin de session ----------
const RETOUR = { k: 'pp_jour' };
function retourJour() { let o = null; try { o = JSON.parse(localStorage.getItem(RETOUR.k) || 'null'); } catch (e) {} const d = todayKey(); if (!o || o.d !== d) o = { d, n: 0, vu: 0 }; return o; }
function retourSave(o) { try { localStorage.setItem(RETOUR.k, JSON.stringify(o)); } catch (e) {} }
finish = (prev => function (lvl, res) {
  const was = lvl && lvl.phase !== 'done'; prev.apply(this, arguments);
  try { if (was && !G.tuto && G.mode !== 'live') { const o = retourJour(); o.n++; retourSave(o); } } catch (e) {}
})(finish);
function retourLignes() {
  const en = save.lang === 'en', L2 = [];
  try { const s = (save.st && save.st.streak) || 1; L2.push(en ? `🔥 Your streak: ${s} day${s > 1 ? 's' : ''}. Come back tomorrow for day ${s + 1}!` : `🔥 Ta série : ${s} jour${s > 1 ? 's' : ''}. Reviens demain pour passer à ${s + 1} !`); } catch (e) {}
  try { if (CR && CR.st) { const nx = CR.st.free ? CR.st.next || 1 : Math.min(7, (CR.st.streak || 0) + 1); L2.push(nx >= 7 ? (en ? '🎁 Tomorrow: the GOLDEN CRATE (rare or better)!' : '🎁 Demain : la CAISSE DORÉE (que du rare ou mieux) !') : (en ? `🎁 Tomorrow: crate of day ${nx}/7 (day 7 = golden crate)` : `🎁 Demain : la caisse du jour ${nx}/7 (le 7ᵉ jour = caisse dorée)`)); } } catch (e) {}
  try { if (typeof noelActive === 'function' && noelActive()) { let k = 0; for (let i = 1; i <= 15; i++) if (noelUnlocked(i)) k = i; if (k < 15) L2.push(en ? `🎄 Tomorrow: Christmas site no. ${k + 1} opens` : `🎄 Demain : le chantier de Noël n°${k + 1} ouvre`); } } catch (e) {}
  return L2.slice(0, 3);
}
function retourModal() {
  const en = save.lang === 'en', inst = typeof canInstall === 'function' && canInstall();
  modal({
    title: en ? 'SEE YOU TOMORROW, CRANE OPERATOR!' : 'À DEMAIN, GRUTIER ! 👷',
    lines: retourLignes(),
    yes: inst ? (en ? '📲 INSTALL THE APP' : '📲 INSTALLER L\'APPLI') : (en ? 'SEE YOU TOMORROW!' : 'À DEMAIN !'),
    onYes: () => { if (inst) { try { act('pwaInstall'); } catch (e) {} if (typeof ppTrack === 'function') ppTrack('retour_install'); } },
    no: inst ? (en ? 'LATER' : 'PLUS TARD') : null,
    onNo: () => {},
  });
  if (typeof ppTrack === 'function') ppTrack('retour_vu');
}
// déclencheur : retour au menu après au moins 3 chantiers dans la journée, une fois par jour
(function () {
  let prevScr = null;
  setInterval(() => {
    const s = G.screen;
    if (s === 'title' && prevScr && prevScr !== 'title' && !MO && !G.tuto) {
      const from = ['play', 'gameover', 'victory', 'runEnd', 'checkpoint', 'noelmap', 'noelvilles'].includes(prevScr) || G.paused;
      const o = retourJour();
      if (from && o.n >= 3 && !o.vu && (!ACCO || ACCO.hidden)) { o.vu = 1; retourSave(o); setTimeout(() => { if (G.screen === 'title' && !MO) retourModal(); }, 450); }
    }
    prevScr = s;
  }, 250);
})();
Object.assign(EN, { 'À DEMAIN, GRUTIER ! 👷': 'SEE YOU TOMORROW! 👷' });
// ---------- 4. le lendemain : la série est fêtée dès le premier chantier ----------
startLevel = (prev => function (n) {
  const s0 = save.st ? save.st.streak || 0 : 0, d0 = save.st ? save.st.lastDay : '';
  prev(n);
  try { const s = save.st; if (s && s.lastDay !== d0 && s.streak > s0 && s.streak >= 2) { const en = save.lang === 'en'; setTimeout(() => toast(en ? `🔥 ${s.streak} days in a row! Keep it up` : `🔥 ${s.streak} jours de suite ! Continue comme ça`, '#ffb020'), 900); } } catch (e) {}
})(startLevel);
