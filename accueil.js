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
  txt(en ? '1-minute practice to learn the controls' : '1 minute d\'entraînement pour apprendre les commandes', 960, 640, 'rgba(255,255,255,.85)', 22, 700, 'center');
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
