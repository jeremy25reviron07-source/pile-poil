# Injecte noel_src.js dans index.html (remplace l'ancien bloc s'il existe) — à relancer après chaque modif de noel_src.js
import re
s = open('index.html').read(); src = open('noel_src.js').read() + '\n' + open('noel_mondes.js').read() + '\n' + open('noel_cibles.js').read() + '\n' + open('accueil.js').read() + '\n' + open('decouverte.js').read() + '\n' + open('retour.js').read() + '\n' + open('calme.js').read() + '\n' + open('menu_a.js').read() + '\n' + open('rythme.js').read() + '\n' + open('grues2.js').read() + '\n' + open('ecran.js').read() + '\n' + open('ulule.js').read()
A, B = '/* NOEL-DEBUT */', '/* NOEL-FIN */'
block = A + '\n' + src + '\n' + B + '\n'
if A in s:
    s = s[:s.index(A)] + block + s[s.index(B) + len(B) + 1:]
else:
    i = s.rindex('</script>\n</body>'); s = s[:i] + block + s[i:]
s = s.replace("/[?&](duel|salle|tour|ami|achat)=/.test(q)) return;", "/[?&](duel|salle|tour|ami|achat|cadeau)=/.test(q)) return;")
old = "'hwmap', 'ville'].includes(G.screen)) drawOnline();"
if old in s: s = s.replace(old, "'hwmap', 'ville', 'noelmap', 'noelsapin', 'noelvilles', 'noelgift', 'noelwrap', 'ppaccueil'].includes(G.screen)) drawOnline();")
s = s.replace("'noelgift', 'noelwrap'].includes(G.screen)) drawOnline();", "'noelgift', 'noelwrap', 'ppaccueil'].includes(G.screen)) drawOnline();")
assert "'ppaccueil'].includes(G.screen)) drawOnline();" in s or "'ppaccueil', 'g2pass'].includes(G.screen)) drawOnline();" in s or "'ppaccueil', 'g2pass', 'g2cos'].includes(G.screen)) drawOnline();" in s
old = "c.beginPath(); c.ellipse(1, -70 + breath, 12.5, 11.5, 0, Math.PI, 0); c.fill();"
hat = old + " if (look.santa || window.__noelSanta) { c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(-12, -76 + breath); c.quadraticCurveTo(0, -104 + breath, 20, -94 + breath); c.lineTo(13, -77 + breath); c.closePath(); c.fill(); ell(20, -94 + breath, 4.6, 4.6, '#ffffff'); fillR(-13, -78 + breath, 27, 6, '#ffffff'); }"
if hat not in s: s = s.replace(old, hat)
assert s.count('window.__noelSanta) { c.fillStyle') >= 1
old2 = "  const met = [];\n  met.push(C.eg && !C.night"
new2 = "  const met = [];\n  if (window.NOEL_METEO && lvl && lvl.noel) met.push(['snow', NOEL_METEO[(lvl.noelK || 1) - 1], '']); else met.push(C.eg && !C.night"
if new2 not in s: s = s.replace(old2, new2)
assert new2 in s
bad = "met.push(['snow', NOEL_METEO[(lvl.noelK || 1) - 1], '']); else met.push(C.eg && !C.night ? (TOD[C.eg.tod].sand ? 'cloud'"
s = s.replace(bad, "met.push('snow'); else met.push(C.eg && !C.night ? (TOD[C.eg.tod].sand ? 'cloud'")
o3 = "flash(res === 'perfect' ? 'PILE POIL !' : 'DANS LE TROU !',"
n3 = "flash(res === 'perfect' ? 'PILE POIL !' : (L && L.noel ? 'LIVRÉ !' : 'DANS LE TROU !'),"
if n3 not in s: s = s.replace(o3, n3)
assert n3 in s
o4 = "const show = G.screen === 'play' && !!G.tuto && !ACC.token"
n4 = "const show = G.screen === 'play' && !!G.tuto && !G.accueilTuto && !ACC.token"
if n4 not in s: s = s.replace(o4, n4)
assert n4 in s
MIG = open('migration_head.js').read()
if '/* PP-MIGRATION */' in s:
    i = s.index('<script>\n/* PP-MIGRATION */'); j = s.index('</script>', i) + len('</script>\n'); s = s[:i] + MIG + s[j:]
else:
    s = s.replace('<title>Pile Poil</title>\n', '<title>Pile Poil</title>\n' + MIG, 1)
assert s.count('/* PP-MIGRATION */') == 1
for a, b in [
  ("else if (!TOUCH) { rr(860, 960, 200, 64, 14); c.fillStyle = pulse > .5 ? '#ffc21a' : '#fff'; c.fill(); txt('ESPACE', 960, 1003,", "else if (!TOUCH) { rr(860, 446, 200, 64, 14); c.fillStyle = pulse > .5 ? '#ffc21a' : '#fff'; c.fill(); txt('ESPACE', 960, 489,"),
  ("  const show = needPseudoPanel();\n", "  const show = needPseudoPanel() && !!WB.pseudoOpen;\n"),
  ("    txt(WB.msg && !WB.msg.startsWith('Record') ? WB.msg : info, 960, 975,", "    if (!needPseudoPanel()) txt(WB.msg && !WB.msg.startsWith('Record') ? WB.msg : info, 960, 975,"),
  ("bubble(TOUCH ? Math.min(px - 560, 1290) : 660, TOUCH ? py - 260 : 820, 600, 'MAINTENANT !'", "bubble(TOUCH ? Math.min(px - 560, 1290) : 660, TOUCH ? py - 260 : 330, 600, 'MAINTENANT !'"),
  ("bubble(TOUCH ? Math.min(px - 560, 1290) : 660, TOUCH ? py - 260 : 820, 600, 'Relâche !'", "bubble(TOUCH ? Math.min(px - 560, 1290) : 660, TOUCH ? py - 260 : 330, 600, 'Relâche !'"),
  ("bubble(560, 280, 800, 'Bravo, tu as compris ! 🎉'", "bubble(560, 575, 800, 'Bravo, tu as compris ! 🎉'"), ("bubble(560, 430, 800, 'Bravo, tu as compris ! 🎉'", "bubble(560, 575, 800, 'Bravo, tu as compris ! 🎉'"),
  ("if (retry) bubble(660, 300, 600, 'Presque !'", "if (retry) bubble(660, 575, 600, 'Presque !'"), ("if (retry) bubble(660, 430, 600, 'Presque !'", "if (retry) bubble(660, 575, 600, 'Presque !'"),
  ("c.globalAlpha = Math.min(1, a * 3, (5 - a) * 2); bubble(560, 250, 800,", "c.globalAlpha = Math.min(1, a * 3, (5 - a) * 2); bubble(560, 330, 800,"),
]:
    if b not in s and a in s: s = s.replace(a, b)
for must in ["!!WB.pseudoOpen;", "660, TOUCH ? py - 260 : 330, 600, 'MAINTENANT !'", "bubble(560, 575, 800, 'Bravo", "bubble(660, 575, 600, 'Presque !'", "rr(860, 446, 200, 64, 14)", "bubble(560, 330, 800,"]:
    assert must in s, must
for a, b in [
  ("  topBarUI();\n  // carte CARRIÈRE", "  topBarUI();\n  if (typeof titleMenuA === 'function' && titleMenuA()) return;\n  // carte CARRIÈRE"),
  ("tx = -420 + 990 * (1 - Math.pow(1 - k, 3));", "tx = -420 + (window.MENU_A ? 1380 : 990) * (1 - Math.pow(1 - k, 3));"),
  ("fillR(0, 0, W, H, rg(570, 330, 0, 640,", "fillR(0, 0, W, H, rg(window.MENU_A ? 960 : 570, 330, 0, 640,"),
  ("  if (!canInstall() || MI.open || MI.slide > 0) return;\n  const x = 40 + (window.ACC_CHIP_W", "  if (window.MENU_A || !canInstall() || MI.open || MI.slide > 0) return;\n  const x = 40 + (window.ACC_CHIP_W"),
  ("  try { if (MO || (typeof MI !== 'undefined' && (MI.open || MI.slide > 0))) return;\n    const top = G.buttons", "  try { if (window.MENU_A || MO || (typeof MI !== 'undefined' && (MI.open || MI.slide > 0))) return;\n    const top = G.buttons"),
  ("const n = crAvail(), hx = 985, hy = 160,", "const n = crAvail(), hx = window.MENU_A ? 1490 : 985, hy = 160,"),
]:
    if b not in s and a in s: s = s.replace(a, b)
    assert b in s, b
open('index.html', 'w').write(s); print('ok', len(s))

# ---- GRUES 2.0 ----
o = "'ppaccueil'].includes(G.screen)) drawOnline();"
if "'ppaccueil', 'g2pass'].includes" not in s: s = s.replace(o, "'ppaccueil', 'g2pass'].includes(G.screen)) drawOnline();")
assert "'ppaccueil', 'g2pass'" in s
if "'g2pass', 'g2cos'].includes" not in s: s = s.replace("'ppaccueil', 'g2pass'].includes(G.screen)) drawOnline();", "'ppaccueil', 'g2pass', 'g2cos'].includes(G.screen)) drawOnline();")
assert "'g2pass', 'g2cos'].includes(G.screen)) drawOnline();" in s
o = "items.forEach(it => { if (it === 'chrome' && !save.skins.includes('chrome')) save.skins.push('chrome'); if (it === 'chrome') save.starterBought = true; });"
n = "items.forEach(it => { if (it === 'chrome' && !save.skins.includes('chrome')) save.skins.push('chrome'); if (it === 'chrome') save.starterBought = true; if (it === 'passor' && window.passGrantGold) window.passGrantGold(); });"
if n not in s: s = s.replace(o, n)
assert n in s
o = "  if (SHOP_OPEN) txt('Fais avancer ton parc de grues plus vite"
n = "  if (window.SHOPTABS) shopTabs(); else if (SHOP_OPEN) txt('Fais avancer ton parc de grues plus vite"
if n not in s: s = s.replace(o, n)
assert n in s
o = "const tip = lv < 3 ? `Ta ${m.name.replace(/^Grue /, 'grue ')} est au niveau ${lv}/3"
n = "const tip = lv < 10 ? `Ta ${m.name.replace(/^Grue /, 'grue ')} est au niveau ${lv}/10"
if n not in s: s = s.replace(o, n)
assert n in s
open('index.html','w').write(s)

o = "['N', AU.music ? 'Musique' : 'Musique coupée']];"
n = "['N', AU.music ? 'Musique' : 'Musique coupée'], ...(typeof g2Unlocked === 'function' && g2Unlocked() && g2Can() ? [['P', 'Pouvoir de la grue'], ['1 2 3', 'Renforts']] : [])];"
if n not in s: s = s.replace(o, n)
assert n in s
open('index.html','w').write(s)

o = "const lvTxt = named ? ` · ${tr('Niv.')} ${careerLevel()}` : ''"
n = "const lvTxt = named ? (window.g2Title && g2Title() ? ` · ${g2Title()}` : ` · ${tr('Niv.')} ${careerLevel()}`) : ''"
if n not in s: s = s.replace(o, n)
assert n in s
o = "const TRK = { tuto_start: ['start', 0, 'tuto'], tuto_done: ['win', 0, 'tuto'] };"
n = "const TRK = { tuto_start: ['start', 0, 'tuto'], tuto_done: ['win', 0, 'tuto'], pass_open: ['shop', 0, 'pass'], pass_gold: ['buy', 0, 'pass'], pass_coins: ['buy', 0, 'passpc'], pass_paid: ['buy', 0, 'passok'], pass_claim: ['win', 0, 'pass'], pass_try: ['start', 0, 'passtry'] };"
if n not in s and 'promo_pass' not in s: s = s.replace(o, n)
assert n in s or "pass_try: ['start', 0, 'passtry'], promo_pass" in s
o = "    const m = TRK[e]; if (m && Q.length < 200) Q.push({ did, src: first, ev: m[0], reg: reg(), lvl: m[1], mode: m[2] });\n  };"
n = "    const m = TRK[e]; if (m && Q.length < 200) Q.push({ did, src: first, ev: m[0], reg: reg(), lvl: arguments[1] != null ? Math.max(0, Math.min(999, arguments[1] | 0)) : m[1], mode: m[2] });\n  };"
if n not in s: s = s.replace(o, n)
assert n in s
open('index.html','w').write(s)

# ---- LOOKS (badge Pass Or / titre visibles par les autres) ----
for o, n in [
  ("      txt(s.name, x + 84, yy, '#fff', 24, 800);\n", "      txt(s.name, x + 84, yy, '#fff', 24, 800); if (window.nameDeco) nameDeco(s.name, x + 84, yy, 24, 800);\n"),
  ("txt(s.name, x + 60, yy, '#fff', 22, 800);", "txt(s.name, x + 60, yy, '#fff', 22, 800); if (window.nameDeco) nameDeco(s.name, x + 60, yy, 22, 800);"),
  ("    txt(f.name, x0 + 128, y + 50, '#fff', 30, 900);\n", "    txt(f.name, x0 + 128, y + 50, '#fff', 30, 900); if (window.nameDeco) nameDeco(f.name, x0 + 128, y + 50, 30, 900);\n"),
  ("LV.me = { id: Math.random().toString(36).slice(2, 10), name };", "LV.me = { id: Math.random().toString(36).slice(2, 10), name, look: window.myLook ? myLook() : null };"),
  ("960, 300, '#e6eef8', 40, 800, 'center');", "960, 300, '#e6eef8', 40, 800, 'center'); if (window.oppTag) oppTag(352);"),
  ("960, 530, LV.opp ? '#3cf29b' : '#cfe0ff', 28, 800, 'center');", "960, 530, LV.opp ? '#3cf29b' : '#cfe0ff', 28, 800, 'center'); if (window.oppTag) oppTag(580);"),
  ("txt('ADVERSAIRE', x0 + 20, y0 + 30, '#ff6a55', 16, 900); txt(oname, x0 + 130, y0 + 30, '#fff', 18, 800);", "txt('ADVERSAIRE', x0 + 20, y0 + 30, '#ff6a55', 16, 900); txt(oname, x0 + 130, y0 + 30, '#fff', 18, 800); if (window.nameDeco) nameDeco(oname, x0 + 130, y0 + 30, 18, 800, 1);"),
  ("if (opp) { LV.opp = opp; LV.absentSince = 0; }", "if (opp) { LV.opp = opp; LV.absentSince = 0; if (window.lookSet && opp.look) lookSet(opp.name, opp.look); }"),
]:
    if n not in s:
        assert s.count(o) == 1, o
        s = s.replace(o, n)
open('index.html', 'w').write(s); print('looks ok')
# ---- suivi du pop-up de lancement ----
s = open('index.html').read()
o = "pass_try: ['start', 0, 'passtry'] };"
n = "pass_try: ['start', 0, 'passtry'], promo_pass: ['shop', 0, 'promo'], promo_noel: ['start', 0, 'promo'], promo_close: ['open', 0, 'promox'] };"
if 'promo_pass' not in s:
    assert s.count(o) == 1; s = s.replace(o, n)
open('index.html', 'w').write(s); print('promo ok')

# ---- défi entre amis : le lien partagé peut porter le chantier ----
s = open('index.html').read()
o = "const ppUrl = () => PP_SITE + (ppRef() || '?via=partage');"
n = "const ppUrl = () => PP_SITE + (ppRef() || '?via=partage') + (window.PP_DEFI_Q ? window.PP_DEFI_Q.replace(/^\\?/, '&') : '');"
if n not in s:
    assert s.count(o) == 1; s = s.replace(o, n)
open('index.html', 'w').write(s); print('defi ok')
# ---- suivi : robots exclus + clic sur JOUER de l'accueil compté ----
s = open('index.html').read()
o = "  const C = window.PP_CONFIG || {}; if (!C.url || !C.key || (typeof DEMO !== 'undefined' && DEMO)) return;\n  const ls = (k, v) =>"
n = "  const C = window.PP_CONFIG || {}; if (!C.url || !C.key || (typeof DEMO !== 'undefined' && DEMO)) return;\n  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|bingpreview/i.test(navigator.userAgent || '')) return;   // robots : pas de stats\n  const ls = (k, v) =>"
if n not in s:
    assert s.count(o) == 1; s = s.replace(o, n)
o = "promo_close: ['open', 0, 'promox'] };"
n = "promo_close: ['open', 0, 'promox'], accueil_jouer: ['start', 0, 'accjouer'], defi_open: ['open', 0, 'defi'], defi_try: ['start', 0, 'defi'], defi_win: ['win', 0, 'defi'] };"
if n not in s:
    assert s.count(o) == 1; s = s.replace(o, n)
open('index.html', 'w').write(s); print('suivi ok')

# ---- première partie « découverte » (18/12) ----
s = open('index.html').read()
P = [
 ("  circ('left', 'L', keys.ArrowLeft); circ('right', 'R', keys.ArrowRight); circ('up', 'U', keys.ArrowUp); circ('down', 'D', keys.ArrowDown);",
  "  if (!window.PP_DECOUV) { circ('left', 'L', keys.ArrowLeft); circ('right', 'R', keys.ArrowRight); circ('up', 'U', keys.ArrowUp); circ('down', 'D', keys.ArrowDown); }"),
 ("    btn('left', 'L', keys.ArrowLeft); btn('right', 'R', keys.ArrowRight); btn('up', 'U', keys.ArrowUp); btn('down', 'D', keys.ArrowDown);",
  "    if (!window.PP_DECOUV) { btn('left', 'L', keys.ArrowLeft); btn('right', 'R', keys.ArrowRight); btn('up', 'U', keys.ArrowUp); btn('down', 'D', keys.ArrowDown); }"),
 ("    if (hit('pause')) { G.paused = true; return; }\n  }",
  "    if (hit('pause')) { G.paused = true; return; }\n    if (window.PP_DECOUV && L && L.time > 1.2 && !G.buttons.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)) { pressPower(); pointerKey[e.pointerId] = 'power'; return; }\n  }"),
 ("TOUCH ? 'Touche ce bouton puis relâche-le' : 'Appuie sur ESPACE puis relâche'",
  "TOUCH ? (window.PP_DECOUV ? 'Touche l\\'écran, n\\'importe où' : 'Touche ce bouton puis relâche-le') : (window.PP_DECOUV ? 'Clique ou appuie sur ESPACE' : 'Appuie sur ESPACE puis relâche')"),
 ("b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = (r.top + (205 + (window.CROP || 0)) * k) + 'px'; }",
  "b.style.left = (r.left + r.width - 30 * k) + 'px'; b.style.top = (r.top + (26 + (window.CROP || 0)) * k) + 'px'; b.style.transform = 'translateX(-100%)'; }"),
 ("  ev('open', null); setTimeout(flush, 4000);",
  "  { const m0 = G.mode, ua = navigator.userAgent || '', inApp = /FBAN|FBAV|FB_IAB|Instagram|LinkedInApp|musical_ly|BytedanceWebview|TikTok|Snapchat|GSA\\//i.test(ua); G.mode = (TOUCH ? 'm' : 'd') + (matchMedia('(orientation: portrait)').matches ? 'p' : 'l') + (inApp ? 'i' : ''); ev('open', null); G.mode = m0; } setTimeout(flush, 4000);"),
 ("tuto_done: ['win', 0, 'tuto'], pass_open", "tuto_done: ['win', 0, 'tuto'], decouv_suite: ['win', 0, 'decouv'], pass_open"),
  ("  if (G.screen !== 'play' || G.paused) return;\n  const live = G.mode === 'live', x = 1316,", "  if (G.screen !== 'play' || G.paused || window.PP_DECOUV) return;\n  const live = G.mode === 'live', x = 1316,"),
  ("    const vk = C.crane === 'crawler' ? .25 : 1;  // la flèche de la grue à chenilles varie peu", "    const vk = (C.crane === 'crawler' ? .25 : 1) * (C.varK || 1);  // la flèche de la grue à chenilles varie peu ; varK : arrivée progressive (11 → 17)"),
  ("const TRK = { tuto_start: ['start', 0, 'tuto'], tuto_done", "const TRK = { tuto_start: ['start', 0, 'tuto'], retour_vu: ['open', 0, 'retour'], retour_install: ['shop', 0, 'install'], tuto_done"),
  ("  for (let i = TOASTS.length - 1; i >= 0; i--) if (now - TOASTS[i].at > 3200) TOASTS.splice(i, 1);\n  TOASTS.forEach((t, i) => { const age = now - t.at, a = Math.min(1, age / 200, (3200 - age) / 400);",
   "  for (let i = TOASTS.length - 1; i >= 0; i--) if (now - TOASTS[i].at > (TOASTS[i].d || 3200)) TOASTS.splice(i, 1);\n  TOASTS.forEach((t, i) => { const age = now - t.at, a = Math.min(1, age / 200, ((t.d || 3200) - age) / 400);"),
  ("const tw = c.measureText(t.t).width + 60, y = 200 + i * 62 - (1 - Math.min(1, age / 200)) * 20;", "const tw = c.measureText(t.t).width + 60, y = (G.screen === 'play' ? 214 + (window.CROP || 0) : 200) + i * 62 - (1 - Math.min(1, age / 200)) * 20;"),
  ("'#ffc21a'] : lvl.vieGust ? [vieEN() ? 'GUSTS!' : 'RAFALES !'", "'#ffc21a'] : lvl.vieGust && Math.abs(lvl.windBase || wind) >= 5 ? [vieEN() ? 'GUSTS!' : 'RAFALES !'"),
  ("    px.fillStyle = '#0b1020'; px.fillRect(0, 0, W2, H2);   // bords unis (l'ancien reflet flouté du jeu donnait l'impression d'un écran dupliqué)",
   "    px.fillStyle = '#0b1020'; px.fillRect(0, 0, W2, H2); if (window.ppBands) ppBands(px, W2, H2);   // bords unis (l'ancien reflet flouté du jeu donnait l'impression d'un écran dupliqué)"),
  ("yes: inv ? 'INVITER UN POTE' : 'BOUTIQUE', onYes: () => act(inv ? 'parrain' : 'shop'), no: inv && SHOP_OPEN ? 'BOUTIQUE' : 'PLUS TARD', onNo: inv && SHOP_OPEN ? () => act('shop') : null });",
   "yes: inv ? 'INVITER UN POTE' : 'BOUTIQUE', onYes: () => act(inv ? 'parrain' : 'shopCoins'), no: inv && SHOP_OPEN ? 'BOUTIQUE' : 'PLUS TARD', onNo: inv && SHOP_OPEN ? () => act('shopCoins') : null });"),
  ("  window.ppTrack = function (e) {\n    try { save.stats", "  window.ppTrack = function (e) {\n    if (!TRK[e] && window.PP_TRK && window.PP_TRK[e]) TRK[e] = window.PP_TRK[e];\n    try { save.stats"),
]
for o, n in P:
    if n in s: continue
    assert s.count(o) == 1, o[:60]; s = s.replace(o, n)
if "'Touche l\\'écran, n\\'importe où':" not in s:
    s = s.replace("  'La grue avance toute seule': 'The crane moves on its own',", "  'Touche l\\'écran, n\\'importe où': 'Tap anywhere on the screen', 'Clique ou appuie sur ESPACE': 'Click or press SPACE',\n  'La grue avance toute seule': 'The crane moves on its own',", 1)
open('index.html', 'w').write(s); print('decouverte ok')
