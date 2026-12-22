// =====================================================================
//  PILE POIL — JEU CALME (18/12) : jamais plus d'une notification à la fois pendant un chantier
//  · en jeu, les notifications attendent leur tour (une seule, en haut, jamais pendant
//    l'annonce du chantier ni pendant le vol de la charge) ; doublons ignorés, 3 en attente max
//  · chantier spécial : son bandeau remplace le carton « NIVEAU … » (ils se superposaient)
// =====================================================================
const CALME = { q: [] };
function calmeToast(t, col, d) { if (CALME.q.some(x => x.t === t) || TOASTS.some(x => x.t === t)) return; CALME.q.push({ t, col: col || '#3cf29b', d: d || 3200 }); if (CALME.q.length > 3) CALME.q.shift(); }
toast = (prev => function (t, col) {
  if (G.screen === 'play') return calmeToast(t, col);   // en pause (fenêtre ouverte) aussi : on attend qu'elle se ferme
  return prev(t, col);
})(toast);
setInterval(() => {
  if (!CALME.q.length) return;
  const play = G.screen === 'play';
  if (!play) { while (CALME.q.length) { const x = CALME.q.shift(); TOASTS.push({ t: x.t, col: x.col, at: performance.now(), d: Math.min(x.d, 3200) }); } return; }
  if (TOASTS.length || !L || G.paused || MO) return;
  if (L.phase === 'hang' && L.time < 2.4) return;   // annonce du chantier en cours
  if ((L.gold || L.vieGust) && (L.vieT || 0) < 5) return;   // bandeau « CHARGE DORÉE » / « RAFALES ! » en cours
  if (L.phase === 'fly') return;                     // la charge vole : on ne cache rien
  const x = CALME.q.shift(); TOASTS.push({ t: x.t, col: x.col, at: performance.now(), d: x.d });
}, 150);
drawIntro = (prev => function (lvl) { if (lvl && lvl.special) return; return prev(lvl); })(drawIntro);
