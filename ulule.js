// =====================================================================
//  ULULE : petite carte sous le Pass Chantier (menu) — « Bientôt sur Ulule · sois prévenu »
//  le jour J : passer ULULE.live à true (texte « Soutiens Pile Poil ») et retirer /coming-soon
// =====================================================================
const ULULE = { live: false, url: 'https://fr.ulule.com/pile-poil-debarque-sur-l-app-store-et-google-play/coming-soon' };
PP_TRK = Object.assign(window.PP_TRK || {}, { ulule_clic: ['open', 0, 'ulule'] }); window.PP_TRK = PP_TRK;
drawTitle = (prev => function () {
  prev();
  try { if (!window.MENU_A || G.screen !== 'title' || MO || G.tuto) return;
    const x = 1620, y = 652, w = 260, h = 78, hv = hov(x, y, w, h), pul = .5 + .5 * Math.sin(G.t * 3);
    withShadow('rgba(0,0,0,.4)', 18, 0, 6, () => { rr(x, y, w, h, 22); c.fillStyle = lg(x, y, x + w, y + h, [[0, '#18b06e'], [1, '#0d6f45']]); c.fill(); });
    rr(x, y, w, h, 22); c.strokeStyle = hv ? '#fff' : `rgba(255,255,255,${.35 + .3 * pul})`; c.lineWidth = hv ? 4 : 2.5; c.stroke();
    txt(ULULE.live ? '💛' : '📱', x + 30, y + 49, '#fff', 26, 900, 'center');
    txt(ULULE.live ? tr('SOUTIENS L\'APPLI') : tr('L\'APPLI ARRIVE !'), x + 54, y + 35, '#fff', 17, 900);
    txt(ULULE.live ? tr('Participe dès 2 € →') : tr('Aide-nous à la sortir →'), x + 54, y + 59, '#d6ffe9', 14, 800);
    G.buttons.unshift({ id: 'g2ulule', x, y, w, h });
  } catch (e) {}
})(drawTitle);
act = (prev => function (id) { if (id === 'g2ulule') { try { sfx.click(); ppTrack('ulule_clic'); } catch (e) {} window.open(ULULE.url, '_blank'); return; } return prev.apply(this, arguments); })(act);
Object.assign(EN, { 'L\'APPLI ARRIVE !': 'APP COMING SOON!', 'Aide-nous à la sortir →': 'Help us launch it →', 'SOUTIENS L\'APPLI': 'BACK THE APP', 'Participe dès 2 € →': 'Chip in from €2 →' });
