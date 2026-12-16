<script>
/* PP-MIGRATION */
// pilepoiljeu.fr : un ancien joueur (partie enregistrée sur pile-poil-jeu.netlify.app) retrouve sa partie et son compte automatiquement
(function () { try {
  var h = location.hostname, local = h === 'localhost' && /[?&]migtest/.test(location.search);
  if (!(h === 'pilepoiljeu.fr' || h === 'www.pilepoiljeu.fr' || local)) return;
  if (!local && /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent)) return;
  var LS = window.localStorage, J = function (v) { try { return JSON.parse(v || '{}') || {}; } catch (e) { return {}; } };
  var poids = function (s) { var nl = s.noel && s.noel.lvl ? Object.keys(s.noel.lvl).length : 0; return (s.maxLevel || 1) * 1000 + Object.keys(s.lvl || {}).length * 10 + nl * 10 + (s.tuto ? 1 : 0); };
  var m = /#ppmig=([^&]*)/.exec(location.hash);
  if (m) {   // retour de l'ancienne adresse
    LS.setItem('pp_mig_done', '1');
    if (m[1] && m[1] !== '0') {
      var o = J(decodeURIComponent(m[1])), cur = J(LS.getItem('pilepoil_v1')), old = J(o.pilepoil_v1);
      var curTok = !!J(LS.getItem('pilepoil_compte')).token, oldTok = !!J(o.pilepoil_compte).token;
      if (!curTok && ((oldTok) || poids(old) > poids(cur))) for (var k in o) if (k.indexOf('pp_mig') !== 0) LS.setItem(k, o[k]);
    }
    history.replaceState(null, '', location.pathname + location.search); return;
  }
  if (LS.getItem('pp_mig_done') || LS.getItem('pp_mig_try')) return;
  var s = J(LS.getItem('pilepoil_v1')), a = J(LS.getItem('pilepoil_compte'));
  if (a.token || (s.maxLevel || 1) > 2) { LS.setItem('pp_mig_done', '1'); return; }   // déjà joueur ici
  LS.setItem('pp_mig_try', '1'); window.PP_MIGRATION = true;
  location.replace((local ? 'http://127.0.0.1:8791' : 'https://pile-poil-jeu.netlify.app') + '/migrer.html?back=' + encodeURIComponent(location.href.split('#')[0]));
} catch (e) {} })();
</script>
