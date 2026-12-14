// =====================================================================
//  PILE POIL — LE GRAND CHANTIER DE NOËL (10 décembre 2026 → 1er janvier 2027)
//  · 15 chantiers de Noël à Rouen (un nouveau chaque jour, final le 24 à 21 h) + 1 chantier secret
//  · le sapin de toute la France : chaque tonne posée (tous modes) le fait grandir, paliers pour tous
//  · la Coupe des villes · les cadeaux entre amis (3 par jour) · le retour des anciens · « Mon année »
//  Mode à part (G.mode = 'noel') : ne touche ni à la carrière ni à son économie.
// =====================================================================
const NOEL = { from: '2026-12-10', to: '2027-01-01', wrapFrom: '2026-12-20', N: 15, cur: 0, st: null, stAt: 0, busy: false };
const NOEL_LOCAL = /^(localhost|127\.|192\.168\.)/.test(location.hostname);
function noelNow() {   // 'AAAA-MM-JJ' et heure de Paris (date de test possible en local : ?noelday=2026-12-24T21)
  const m = NOEL_LOCAL && /[?&]noelday=(\d{4}-\d\d-\d\d)(?:T(\d\d))?/.exec(location.search);
  if (m) return { d: m[1], h: m[2] ? +m[2] : 12 };
  const h = +new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(new Date()) % 24;
  return { d: todayKey(), h };
}
function noelActive() { if (window.PP_PLATFORM) return false; if (NOEL_LOCAL && /[?&]noel\b/.test(location.search)) return true; const d = noelNow().d; return d >= NOEL.from && d <= NOEL.to; }
const noelAddDays = (d, k) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
function noelDaysLeft() { const a = new Date(noelNow().d + 'T12:00:00Z'), b = new Date(NOEL.to + 'T12:00:00Z'); return Math.max(0, Math.round((b - a) / 864e5)); }
// ---------- les 15 chantiers (+ le secret) ----------
const NOEL_C = [
  { n: 3,  load: 'etoile',  title: 'L\'étoile du grand sapin',      place: 'Parvis de la cathédrale', tip: 'Pose l\'étoile géante au pied du grand sapin' },
  { n: 5,  load: 'chalet',  title: 'Le marché de Noël',            place: 'Place de la Cathédrale', mech: 'multi', multi: 2, tip: 'Deux chalets à installer d\'affilée pour ouvrir le marché !' },
  { n: 7,  load: 'sapin',   title: 'La forêt enchantée',           place: 'Forêt de Roumare', mech: 'flakes', swing: 1.1, tip: 'Des flocons géants traversent le ciel : s\'ils touchent le sapin, il est dévié' },
  { n: 9,  load: 'hotte',   title: 'Les toits de Rouen',           place: 'Au-dessus de la ville', mech: 'chimney', tip: 'Livre la hotte par la bonne cheminée : une seule est ouverte, elles changent toutes les 3 s' },
  { n: 10, load: 'boule',   title: 'La boule de neige géante',     place: 'Plaine de Bihorel', mech: 'grow', tip: 'La boule de neige grossit tant qu\'elle est accrochée : lâche-la avant qu\'elle soit trop grosse !' },
  { n: 12, load: 'train',   title: 'L\'atelier des lutins',        place: 'Chez le Père Noël', mech: 'lights', tip: 'Coupure de courant ! Le trou s\'éclaire quand les lampes clignotent' },
  { n: 13, load: 'sleigh',  title: 'La Seine illuminée',           place: 'Quais de Seine', mech: 'flip', wind: 7, tip: 'Le vent du fleuve change de sens toutes les 4 secondes' },
  { n: 14, load: 'ours',    title: 'La patinoire magique',         place: 'Place de l\'Hôtel de Ville', mech: 'ballon', tip: 'L\'ours en peluche est accroché à un ballon : il flotte et va plus loin' },
  { n: 16, load: 'lettres', title: 'Le pôle Nord',                 place: 'Écurie des rennes', mech: 'rennes', tip: 'Le sac des lettres au Père Noël ! Les rennes s\'échappent et poussent la charge' },
  { n: 17, load: 'globe',   title: 'La tempête de neige',          place: 'Phare de la côte', mech: 'storm', gust: 9, tip: 'Blizzard ! La boule à neige géante est secouée par les rafales' },
  { n: 18, load: 'ginger',  title: 'Le pays des bonbons',          place: 'Village en pain d\'épices', mech: 'lutin', tip: 'Un lutin farceur change la bonne fouille sans prévenir : surveille-le !' },
  { n: 19, load: 'cygne',   title: 'Le royaume de glace',          place: 'Château de cristal', mech: 'melt', tip: 'Le cygne de glace fond : tu as 7 secondes pour le poser, sinon il tombe tout seul' },
  { n: 20, load: 'coffre',  title: 'Le trésor du Père Noël',       place: 'La grotte aux cadeaux', mech: 'multi', multi: 2, holeK: .85, tip: 'Deux coffres d\'or à cacher dans des fouilles étroites' },
  { n: 22, load: 'lanterne', title: 'La nuit des lanternes',       place: 'Rouen, la nuit du 23', mech: 'lanterns', wind: 4, tip: 'Les lanternes qui s\'envolent dévient la charge : passe entre elles' },
  { n: 24, load: 'cloche',  title: 'MINUIT, LE 24',                place: 'La grande horloge', mech: 'boss', multi: 3, gust: 7, swing: 1.15, tip: 'Le grand final : 3 cloches à poser, rennes et rafales, aux 12 coups de minuit !' },
  { n: 26, load: 'perenoel', title: 'Au-dessus des nuages',        place: 'Le ciel du Père Noël', mech: 'ballon', gust: 6, tip: 'Le Père Noël en personne, accroché à un ballon ! Débloqué par toute la France', secret: true },
];
const noelCur = () => NOEL_C[clamp(NOEL.cur || 1, 1, NOEL_C.length) - 1];
// date d'ouverture : chantier 1 le 10 décembre … chantier 14 le 23, le final le 24 à 21 h
function noelOpenAt(k) { return k >= 15 ? { d: '2026-12-24', h: 21 } : { d: noelAddDays(NOEL.from, k - 1), h: 0 }; }
function noelUnlocked(k) {
  if (k === 16) return noelPct() >= .75;
  if (NOEL_LOCAL && /[?&]noelall\b/.test(location.search)) return true;
  const o = noelOpenAt(k), n = noelNow(); return n.d > o.d || (n.d === o.d && n.h >= o.h);
}
function noelSave() { const S = save.noel || (save.noel = {}); S.lvl = S.lvl || {}; S.rew = S.rew || []; return S; }
const noelStars = () => Object.entries(noelSave().lvl).reduce((a, [k, v]) => a + (+k <= 15 ? (v || 0) : 0), 0);
function noelNext() { const S = noelSave(); for (let k = 1; k <= 15; k++) if (noelUnlocked(k) && !S.lvl[k]) return k; let best = 1; for (let k = 1; k <= 15; k++) if (noelUnlocked(k)) best = k; return best; }
const NOEL_REW = [
  { st: 10, id: 'of_lutin', name: 'Tenue « Lutin »', sub: 'Casque vert, veste rouge' },
  { st: 25, id: 'sk_illuminee', name: 'Grue illuminée', sub: 'Guirlandes et étoile sur ta grue' },
  { st: 40, id: 'of_perenoel', name: 'Tenue « Père Noël »', sub: 'Exclusive + 500 pièces' },
];
const NOEL_PAL = [
  { p: .25, id: 'p25', name: 'Neige sur tous les chantiers' },
  { p: .5, id: 'p50', name: 'Peinture « Grue dorée » pour tous' },
  { p: .75, id: 'p75', name: 'Chantier secret débloqué' },
  { p: 1, id: 'p100', name: 'Tenue « Étoile » pour tous' },
];
const NOEL_VILLES = ['Rouen', 'Le Havre', 'Évreux', 'Vernon', 'Caen', 'Paris', 'Autre ville'];
const NOEL_GIFTS = { bonnet: 'Tenue « Bonnet de Noël »', pieces: '200 pièces', sucre: 'Peinture « Sucre d\'orge »' };
const NOEL_MSGS = ['Joyeux Noël !', 'Bats mon score sur le sapin !', 'Viens aider ma ville à gagner la Coupe !', 'Un cadeau pour mon grutier préféré'];
const noelPct = () => { const s = NOEL.st; return s && s.objectif ? Math.min(1, s.tonnes / s.objectif) : 0; };
// ---------- tenues et peintures de Noël ----------
OUTFITS.push(
  { id: 'lutin', name: 'Lutin', helm: '#1d8a4c', jacket: '#c2272d', stripe: '#ffd447', vest: '#1d8a4c', price: -2, noel: 1 },
  { id: 'perenoel', name: 'Père Noël', helm: '#d8343a', jacket: '#d8343a', stripe: '#ffffff', vest: '#f4f4f4', price: -2, noel: 1 },
  { id: 'bonnet', name: 'Bonnet de Noël', helm: '#d8343a', jacket: '#1f3a5f', stripe: '#ffffff', vest: '#1f3a5f', price: -2, noel: 1 },
  { id: 'etoile', name: 'Étoile', helm: '#ffd447', jacket: '#0e1a3e', stripe: '#ffd447', vest: '#0e1a3e', price: -2, noel: 1 });
SKINS.push(
  { id: 'illuminee', name: 'Grue illuminée', col: '#1d8a4c', dark: '#0c4a28', trolley: '#c2272d', price: -2, noel: 1 },
  { id: 'or_noel', name: 'Grue dorée', col: '#ffd447', dark: '#c2272d', trolley: '#1d8a4c', price: -2, noel: 1 },
  { id: 'sucre', name: 'Sucre d\'orge', col: '#f4f4f4', dark: '#d8343a', trolley: '#d8343a', price: -2, noel: 1 },
  { id: 'champion', name: 'Champion de Noël', col: '#c2272d', dark: '#ffd447', trolley: '#ffffff', price: -2, noel: 1 });
function noelGiveItem(id, name, silent) {   // 'of_x' ou 'sk_x' ; renvoie false si déjà possédé
  if (id.startsWith('sk_')) { const k = id.slice(3); if (save.skins.includes(k)) return false; save.skins.push(k); }
  else if (id.startsWith('of_')) { const k = id.slice(3); save.outfits = save.outfits || []; if (save.outfits.includes(k)) return false; save.outfits.push(k); }
  if (!silent) setTimeout(() => toast(`🎁 ${name}`, '#ffd447'), 700);
  return true;
}
price = (prev => function (x, y, n, ok, size = 19) { if (n === -2) return txt('🎄 Noël', x, y, '#ff6b6b', size * .85, 900); return prev(x, y, n, ok, size); })(price);
CARD.noel = ['#ff5a5f', '#b3122a', '#5e0614'];
SVGI.gift = ['M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9C10 5 6 5 6.5 7.5S12 9 12 9c2-4 6-4 5.5-1.5S12 9 12 9', 's', 2];
SVGI.tree = ['M12 2l5 7h-3l4 6h-3l3 5H6l3-5H6l4-6H7zM11 20h2v2h-2z', 'f'];

// ---------- entrer / sortir de l'événement ----------
function noelStart(k) {
  if (!noelUnlocked(k)) return;
  if (typeof setRegion === 'function' && window.REGION !== 'fr') setRegion('fr');
  if (typeof hwStop === 'function') hwStop();
  G.noelRun = true; NOEL.cur = k; LCACHE.clear(); G.mode = 'noel'; G.replay = false; G.runSeed = 0; G.lives = 3; G.score = 0; G.perfects = 0; G.combo = 0; G.noelTries = 0; G.noelStep = 0; G.noelAllPerf = true;
  startLevel(NOEL_C[k - 1].n); G.screen = 'play';
}
function noelStop() { if (G.noelRun) { G.noelRun = false; G.mode = 'career'; LCACHE.clear(); } }
act = (prev => function (id) {
  if (G.noelRun && (id === 'menu' || id === 'title')) { noelStop(); G.paused = false; G.screen = 'noelmap'; return; }
  return prev(id);
})(act);

// ---------- conditions et mécaniques ----------
const noelTheme = k => { const P = NOEL_C[k - 1]; return Object.assign({}, THEMES[5], { name: P.title, place: P.place, moa: 'Le Père Noël', bd: 'village', tod: 'noel', g: 'terre', noel: true, noelK: k, hw: false, rouen: undefined, sc: undefined }); };
themeOf = (prev => function (n) { return G.noelRun ? noelTheme(NOEL.cur || 1) : prev(n); })(themeOf);
cfg = (prev => function (n) {
  const C = prev(n); if (!G.noelRun) return C; const P = noelCur();
  C.night = true; C.rain = null; C.fog = P.mech === 'storm' || P.mech === 'boss' ? .1 : 0; C.crane = 'tower'; C.workers = 0; C.t = Math.min(C.t, 1);
  C.wind = (NOEL.cur % 2 ? 1 : -1) * (P.wind || 0); C.swing *= P.swing || 1; if (P.holeK) C.holeW = Math.round(C.holeW * P.holeK); C.variable = NOEL.cur >= 5; return C;
})(cfg);
Object.assign(LOADS, {
  noel_gift: { name: 'Cadeau géant', r: .8, t: 1.2, sw: 1, wd: 1 }, noel_etoile: { name: 'Étoile géante', r: 1, t: .9, sw: 1, wd: 1 }, noel_chalet: { name: 'Chalet du marché', r: .85, t: 2.2, sw: 1, wd: 1 },
  noel_sapin: { name: 'Sapin de 15 m', r: 1.5, t: 1.6, sw: 1, wd: 1 }, noel_hotte: { name: 'Hotte du Père Noël', r: 1.1, t: 1.1, sw: 1, wd: 1 }, noel_boule: { name: 'Boule de neige', r: 1, t: 1.5, sw: 1, wd: 1 },
  noel_train: { name: 'Train jouet géant', r: .7, t: 1.9, sw: 1, wd: 1 }, noel_sleigh: { name: 'Traîneau du Père Noël', r: .55, t: 1.8, sw: 1, wd: 1 }, noel_ours: { name: 'Ours en peluche géant', r: 1.1, t: .8, sw: 1, wd: 1 },
  noel_lettres: { name: 'Sac des lettres au Père Noël', r: 1, t: 1.3, sw: 1, wd: 1 }, noel_globe: { name: 'Boule à neige géante', r: 1.15, t: 2.1, sw: 1, wd: 1 }, noel_ginger: { name: 'Maison en pain d\'épices', r: .95, t: 1.4, sw: 1, wd: 1 },
  noel_cygne: { name: 'Cygne de glace', r: 1, t: 1.7, sw: 1, wd: 1 }, noel_coffre: { name: 'Coffre d\'or', r: .75, t: 2.6, sw: 1, wd: 1 }, noel_lanterne: { name: 'Lanterne géante', r: 1.3, t: .7, sw: 1, wd: 1 },
  noel_cloche: { name: 'Cloche de minuit', r: 1, t: 2.4, sw: 1, wd: 1 }, noel_perenoel: { name: 'Le Père Noël', r: 1.2, t: 1.1, sw: 1, wd: 1 } });
buildLevel = (prev => function (n) {
  const lvl = prev(n); if (!G.noelRun) return lvl; const P = noelCur(), t = lvl.target;
  lvl.noel = true; lvl.noelK = NOEL.cur; lvl.noelLoad = P.load; lvl.load = 'noel_' + P.load; delete lvl.special; delete lvl.spSide; lvl.workers = [];
  const L0 = LOADS[lvl.load], kW = P.load === 'sleigh' ? 1.15 : P.load === 'train' ? 1.1 : 1;
  lvl.loadW = Math.round(Math.min(t.w * .8, lvl.loadW * kW)); lvl.loadH = Math.round(lvl.loadW * L0.r); lvl.tons = L0.t;
  const S = lvl.noelS = { renne: P.mech === 'rennes' ? 4 : P.mech === 'boss' ? 5 : 99, renT: -1, slotT: 0, open: 0, bell: P.mech === 'boss' && !G.noelStep ? 0 : -1, flash: 0, wdir: 1, flipT: 0, g: 0, melt: 0, lutT: 3 + Math.random() * 1.5, done: [] };
  if (P.gust) { lvl.gust = { amp: P.gust, ph: (n * 1.7) % 6.28 }; lvl.windBase = lvl.C.wind; }
  if (P.mech === 'chimney' || P.mech === 'lutin') {
    const off = t.x + t.w / 2 > 1150 ? -320 : 320; lvl.holes = lvl.holes.filter(h => h.kind === 'target');
    S.slots = [{ x: t.x, w: t.w }, { x: t.x + off, w: t.w }]; if (typeof hwRebake === 'function') hwRebake(lvl, S.slots);
  }
  if (P.multi) {   // plusieurs livraisons d'affilée : chaque nouvelle fouille, les précédentes restent remplies
    const offs = [0, t.x + t.w / 2 > 1150 ? -330 : 330, t.x + t.w / 2 > 1150 ? -660 : 660], st = G.noelStep || 0;
    S.done = offs.slice(0, st).map(o => ({ x: t.x + o, w: t.w }));
    if (st > 0) { const nx = clamp(t.x + offs[st], 360, W - 420 - t.w); S.done = S.done.map((d, i) => ({ x: i ? clamp(d.x, 360, W - 420 - t.w) : d.x, w: d.w })); t.x = nx; lvl.holes = [{ x: nx, w: t.w, kind: 'target' }]; if (typeof hwRebake === 'function') hwRebake(lvl, [...S.done, { x: nx, w: t.w }]); }
  }
  if (P.mech === 'grow') { S.w0 = lvl.loadW; lvl.loadW = Math.round(S.w0 * .7); lvl.loadH = lvl.loadW; }
  if (P.mech === 'flakes' || P.mech === 'lanterns') { const ls = P.mech === 'lanterns'; S.obs = [0, 1, 2].map(i => ({ x: 300 + i * 560, y: 360 + i * 110, vx: (i % 2 ? -1 : 1) * (ls ? 70 : 110), r: ls ? 46 : 40, cd: 0 })); }
  return lvl;
})(buildLevel);
function noelWind(lvl) {
  const S = lvl.noelS, P = noelCur(); let base = lvl.gust ? lvl.windBase + gustNow(lvl) : (P.wind || 0) * (NOEL.cur % 2 ? 1 : -1);
  if (P.mech === 'flip') base = (P.wind || 6) * S.wdir;
  return base + (S.renT > .6 && S.renT < 2.6 ? 15 * S.renDir : 0);
}
updateCrane = (prev => function (lvl, dt) {
  const S = lvl.noelS; if (!lvl.noel || !S) return prev(lvl, dt); const P = noelCur(), live = lvl.phase !== 'done';
  if (S.bell >= 0 && S.bell < 12) { S.bt = (S.bt || 0) - dt; if (S.bt <= 0) { S.bt = .42; S.bell++; try { tone(196, .9, 'triangle', .06); tone(392, .5, 'sine', .02); } catch (e) {} } }
  if (P.mech === 'chimney' && live) { S.slotT += dt; if (S.slotT > 3) { S.slotT = 0; if (lvl.phase === 'hang') { S.open = 1 - S.open; try { tone(660, .15, 'sine', .04); } catch (e) {} } } noelSlotSync(lvl); }
  if (P.mech === 'lutin' && live) { if (lvl.phase === 'hang') S.lutT -= dt; if (S.lutT <= 0) { S.open = 1 - S.open; S.lutT = 2.6 + Math.random() * 2.2; try { tone(880, .12, 'square', .03); tone(1175, .12, 'square', .02); } catch (e) {} } noelSlotSync(lvl); }
  if (P.mech === 'flip' && live) { S.flipT += dt; if (S.flipT > 4) { S.flipT = 0; S.wdir *= -1; try { tone(330, .2, 'sine', .04); } catch (e) {} } }
  if (P.mech === 'grow' && lvl.phase === 'hang' && lvl.time > 1) { S.g = Math.min(1, S.g + dt / 7); const w = Math.round(Math.min(lvl.target.w * .97, S.w0 * (.7 + .55 * S.g))); lvl.loadW = w; lvl.loadH = w; lvl.tons = Math.round(LOADS.noel_boule.t * (.6 + S.g) * 10) / 10; }
  if (P.mech === 'melt' && lvl.phase === 'hang' && lvl.time > 1.2) { S.melt += dt; if (S.melt >= 7 && !lvl.charging) { pressPower(); releasePower(); } }
  if (S.obs) S.obs.forEach(o => { o.x += o.vx * dt; if (o.x < -80) o.x = W + 80; if (o.x > W + 80) o.x = -80; o.cd = Math.max(0, o.cd - dt); });
  if (live) { S.renne -= dt; if (S.renne <= 0 && S.renT < 0) { S.renT = 0; S.renDir = Math.random() < .5 ? 1 : -1; } if (S.renT >= 0) { S.renT += dt; if (S.renT > 3) { S.renT = -1; S.renne = P.mech === 'boss' ? 7 : 5.5; } } }
  S.flash = (S.flash || 0) + dt;
  prev(lvl, dt); lvl.C.wind = noelWind(lvl);
})(updateCrane);
function noelSlotSync(lvl) { const S = lvl.noelS, o = S.slots[S.open]; lvl.target.x = o.x; lvl.target.w = o.w; lvl.holes = [{ x: o.x, w: o.w, kind: 'target' }]; }
updateFlight = (prev => function (lvl, dt) {
  if (!lvl.noel || !lvl.noelS) return prev(lvl, dt); const S = lvl.noelS, f = lvl.fly; lvl.C.wind = noelWind(lvl);
  if (noelCur().mech === 'ballon' && f) f.vy -= GRAV * .4 * dt;
  if (S.obs && f) S.obs.forEach(o => { if (o.cd > 0) return; const dx = f.x - o.x, dy = f.y - o.y; if (dx * dx + dy * dy < (o.r + lvl.loadW * .42) ** 2) { o.cd = 1; const d = Math.sign(dx) || 1; f.vx = f.vx * .35 + d * 230; f.vy = Math.min(f.vy * .4, 40); f.vr += d * 3; FX.shake = 6; try { tone(1320, .18, 'triangle', .05); tone(1760, .12, 'sine', .03); } catch (e) {} } });
  return prev(lvl, dt);
})(updateFlight);

// les fouilles déjà remplies des chantiers voisins : des cadeaux au lieu des blocs béton
concreteBlock = (prev => function (x, y, w, h) { if (!G.noelRun) return prev.apply(this, arguments); const k = Math.abs(Math.round(x)) % 3; return noelGift(x, y, w, h, ['#c2272d', '#2a6fd8', '#3c9a5f'][k], k === 1 ? '#ffffff' : '#ffd447'); })(concreteBlock);
// ---------- dessins : décor de Rouen sous la neige ----------
TOD.noel = { sky: [[0, '#050b24'], [.45, '#16285a'], [.8, '#3b3f7a'], [1, '#c9785a']], sun: null, haze: '#2a3466', far: '#1a2148', mid: '#141a3a', win: 'rgba(255,200,110,.95)', tint: null, night: true };
const NOEL_LC = ['#ff4d5e', '#ffd447', '#3cf29b', '#4db8ff', '#ff9a3a'];
const noelA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function noelBulb(x, y, col, r, t, k) {
  const on = .55 + .45 * Math.sin(t * 3 + k * 1.7);
  if (!window.LOWFX) { c.save(); c.globalCompositeOperation = 'lighter'; fillR(x - r * 6, y - r * 6, r * 12, r * 12, rg(x, y, 0, r * 6, [[0, noelA(col, .5 * on)], [1, noelA(col, 0)]])); c.restore(); }
  ell(x, y, r, r * 1.2, col);
}
function noelGarland(x0, y0, x1, y1, sag, n, t, k0 = 0) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
  c.strokeStyle = 'rgba(20,20,30,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
  for (let i = 1; i < n; i++) { const u = i / n, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1; noelBulb(x, y + 4, NOEL_LC[(i + k0) % 5], 3.5, t, i + k0); }
}
function noelStar(x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
function noelHouse(x, base, w, floors, col) {
  const fh = 34, h = floors * fh; fillR(x, base - h, w, h, col);
  for (let f = 0; f <= floors; f++) ln(x, base - f * fh, x + w, base - f * fh, '#2a160c', 4);
  for (let k = 0; k <= w; k += 26) ln(x + k, base - h, x + k, base, '#2a160c', 3);
  for (let f = 0; f < floors; f++) for (let k = 0; k + 26 <= w; k += 26) if (rnd() < .5) ln(x + k, base - f * fh, x + k + 26, base - (f + 1) * fh, '#2a160c', 2.5);
  for (let f = 0; f < floors; f++) for (let k = 6; k + 16 < w; k += 52) { const lit = rnd() < .7; fillR(x + k + 4, base - (f + 1) * fh + 8, 16, 18, lit ? 'rgba(255,205,120,.95)' : '#1a1830'); if (lit) { c.save(); c.globalCompositeOperation = 'lighter'; fillR(x + k - 20, base - (f + 1) * fh - 14, 64, 62, rg(x + k + 12, base - (f + 1) * fh + 17, 0, 32, [[0, 'rgba(255,180,90,.3)'], [1, 'rgba(255,180,90,0)']])); c.restore(); } }
  c.fillStyle = '#20182e'; c.beginPath(); c.moveTo(x - 8, base - h); c.lineTo(x + w / 2, base - h - w * .55); c.lineTo(x + w + 8, base - h); c.fill();
  c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(x - 8, base - h); c.lineTo(x + w / 2, base - h - w * .55); c.lineTo(x + w + 8, base - h); c.lineTo(x + w + 2, base - h + 6); c.lineTo(x + w / 2, base - h - w * .55 + 14); c.lineTo(x - 2, base - h + 6); c.fill();
}
function noelCathedral(x, base) {
  const col = '#2b3374', hl = '#3a4390';
  fillR(x - 150, base - 260, 300, 260, col);
  [[-150, 60], [90, 60]].forEach(([dx, w]) => { fillR(x + dx, base - 380, w, 380, col); c.fillStyle = col; c.beginPath(); c.moveTo(x + dx - 6, base - 380); c.lineTo(x + dx + w / 2, base - 470); c.lineTo(x + dx + w + 6, base - 380); c.fill(); });
  fillR(x - 26, base - 430, 52, 170, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - 30, base - 430); c.lineTo(x, base - 760); c.lineTo(x + 30, base - 430); c.fill();
  for (let y = base - 440; y > base - 740; y -= 22) { const k = (base - 430 - y) / 330 * 30; ln(x - 30 + k, y, x + 30 - k, y, hl, 2); }
  c.save(); c.globalCompositeOperation = 'lighter'; fillR(x - 90, base - 290, 180, 180, rg(x, base - 200, 0, 90, [[0, 'rgba(255,170,90,.45)'], [1, 'rgba(255,170,90,0)']])); c.restore();
  ell(x, base - 200, 34, 34, '#1a1440'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ell(x + Math.cos(a) * 22, base - 200 + Math.sin(a) * 22, 7, 7, ['#d8343a', '#4db8ff', '#ffd447', '#3c9a5f'][i % 4]); } ell(x, base - 200, 9, 9, '#ffd447');
  [-110, -70, 70, 110].forEach(dx => { fillR(x + dx - 10, base - 140, 20, 60, '#c9763a'); ell(x + dx, base - 140, 10, 10, '#c9763a'); });
  fillR(x - 30, base - 90, 60, 90, '#0c0e22'); ell(x, base - 90, 30, 26, '#0c0e22');
  c.fillStyle = 'rgba(238,244,255,.85)'; [[-150, 60], [90, 60]].forEach(([dx, w]) => { c.beginPath(); c.moveTo(x + dx - 6, base - 380); c.lineTo(x + dx + w / 2, base - 470); c.lineTo(x + dx + w + 6, base - 380); c.lineTo(x + dx + w / 2, base - 455); c.fill(); });
}
function noelFerris(x, cy, r, t) {
  ln(x, cy, x - r * .55, cy + r + 60, '#2a3060', 8); ln(x, cy, x + r * .55, cy + r + 60, '#2a3060', 8);
  c.strokeStyle = '#2a3060'; c.lineWidth = 6; c.beginPath(); c.arc(x, cy, r, 0, 7); c.stroke();
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + t * .08, gx = x + Math.cos(a) * r, gy = cy + Math.sin(a) * r; ln(x, cy, gx, gy, 'rgba(60,70,130,.9)', 2); noelBulb(gx, gy, NOEL_LC[i % 5], 4, t, i); rr(gx - 13, gy + 4, 26, 22, 6); c.fillStyle = i % 2 ? '#c2272d' : '#2a6fd8'; c.fill(); }
  ell(x, cy, 12, 12, '#ffd447');
}
function noelTree(cx, base, h, t, star = true) {
  const w = h * .62; fillR(cx - h * .05, base - h * .1, h * .1, h * .1, '#4a2a14');
  for (let k = 0; k < 4; k++) { const y0 = base - h * .1 - k * h * .22, ww = w * (1 - k * .2);
    c.fillStyle = lg(cx - ww / 2, 0, cx + ww / 2, 0, [[0, '#0f5a32'], [.5, '#1d8a4c'], [1, '#0c4a28']]); c.beginPath(); c.moveTo(cx - ww / 2, y0); c.lineTo(cx, y0 - h * .36); c.lineTo(cx + ww / 2, y0); c.fill();
    c.fillStyle = 'rgba(238,244,255,.9)'; c.beginPath(); c.moveTo(cx - ww / 2, y0); c.quadraticCurveTo(cx - ww / 4, y0 - 10, cx, y0 - 4); c.quadraticCurveTo(cx + ww / 4, y0 - 10, cx + ww / 2, y0); c.lineTo(cx + ww / 2 - 8, y0 + 5); c.lineTo(cx - ww / 2 + 8, y0 + 5); c.fill(); }
  const sd = seed; seed = Math.round(cx); for (let i = 0; i < Math.round(h / 6); i++) { const u = rnd(), y = base - h * .12 - u * h * .78, half = (1 - u) * w * .45; noelBulb(cx + (rnd() * 2 - 1) * half, y, NOEL_LC[i % 5], h > 200 ? 4.5 : 3, t, i); } seed = sd;
  if (star) { const sy = base - h * .1 - 3 * h * .22 - h * .36; withShadow('rgba(255,220,90,1)', 40, 0, 0, () => noelStar(cx, sy, h * .06, '#ffd447')); }
}
function noelChalet(x, base, w, t, k) {
  const h = w * .7; fillR(x, base - h, w, h, lg(x, 0, x + w, 0, [[0, '#6b3e1e'], [1, '#4a2a12']]));
  for (let yy = base - h + 8; yy < base; yy += 10) ln(x, yy, x + w, yy, 'rgba(0,0,0,.25)', 1.5);
  fillR(x + w * .12, base - h * .72, w * .76, h * .42, '#ffcf7a'); c.save(); c.globalCompositeOperation = 'lighter'; fillR(x - w * .3, base - h * 1.2, w * 1.6, h * 1.4, rg(x + w / 2, base - h * .5, 0, w * .9, [[0, 'rgba(255,170,80,.35)'], [1, 'rgba(255,170,80,0)']])); c.restore();
  for (let i = 0; i < 5; i++) ell(x + w * .2 + i * w * .15, base - h * .4, 6, 7, ['#c2272d', '#ffd447', '#3c9a5f', '#fff', '#c2272d'][i]);
  fillR(x + w * .08, base - h * .3, w * .84, 8, '#3a200c');
  c.fillStyle = '#3a1e0c'; c.beginPath(); c.moveTo(x - 14, base - h); c.lineTo(x + w / 2, base - h - w * .38); c.lineTo(x + w + 14, base - h); c.fill();
  c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(x - 14, base - h); c.lineTo(x + w / 2, base - h - w * .38); c.lineTo(x + w + 14, base - h); c.lineTo(x + w + 8, base - h + 7); c.lineTo(x + w / 2, base - h - w * .38 + 12); c.lineTo(x - 8, base - h + 7); c.fill();
  noelGarland(x - 10, base - h + 2, x + w + 10, base - h + 2, 8, 9, t, k);
  txt(['VIN CHAUD', 'CRÊPES', 'JOUETS', 'MARRONS', 'BREDELE', 'CHURROS'][k % 6], x + w / 2, base - h * .78, '#ffe6b0', Math.round(w * .1), 900, 'center');
}
function noelBackdrop(th, C) {
  const k = th.noelK || 1, Wd = noelWorldOf(k); seed = (C.n || 1) * 811 + 9 + k; window.__P = TOD.noel; window.__bdNight = true;
  const anim = { turb: [], boats: [], train: null, flares: [], steam: [], planes: [], road: true, roadY: GY - 16, water: null, noel: true, noelK: k };
  sky(Wd.sky); Wd.draw(GY - 46);
  seed = 77; anim.noelg = { flakes: Array.from({ length: Wd.noSnow ? 0 : window.LOWFX ? 110 : 200 }, () => ({ x: rnd() * W, y: rnd() * H, s: .6 + rnd() * 2.4, sp: 30 + rnd() * 70, ph: rnd() * 6 })) };
  return anim;
}
function noelSleigh(x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 3; i++) { const rx = 90 + i * 70, b = Math.sin(t * 8 + i) * 4; ell(rx, b, 22, 10, '#5a3a20'); ell(rx + 20, b - 12, 8, 7, '#5a3a20'); ln(rx - 12, b + 6, rx - 16, b + 22, '#5a3a20', 3); ln(rx + 10, b + 6, rx + 14, b + 22, '#5a3a20', 3); ln(rx + 22, b - 18, rx + 30, b - 30, '#3a2410', 2); ln(rx + 18, b - 18, rx + 14, b - 30, '#3a2410', 2); if (i === 2) withShadow('#ff3030', 14, 0, 0, () => ell(rx + 28, b - 12, 3.5, 3.5, '#ff3a3a')); }
  ln(14, 0, 220, 0, 'rgba(255,220,160,.6)', 1.5);
  c.fillStyle = '#c2272d'; c.beginPath(); c.moveTo(-50, -20); c.lineTo(20, -20); c.quadraticCurveTo(30, 10, 10, 14); c.lineTo(-60, 14); c.closePath(); c.fill();
  ln(-66, 22, 28, 22, '#ffd447', 3); ell(-20, -32, 12, 14, '#c2272d'); ell(-20, -44, 9, 9, '#f2d0b0'); fillR(-29, -58, 18, 8, '#c2272d'); ell(-20, -38, 10, 6, '#fff'); ell(-46, -28, 16, 12, '#7a4a1e');
  c.restore();
}
function noelAnim(lvl) { const k = (lvl && (lvl.noelK || (lvl.anim && lvl.anim.noelK))) || 1; noelWorldOf(k).anim(G.t, GY - 46); }
function noelJibLights(t) { for (let x = TOWER.mx + 40, i = 0; x < TOWER.jibR - 20; x += 46, i++) noelBulb(x, TOWER.jt + 6 + Math.sin(i) * 2, NOEL_LC[i % 5], 4, t, i); withShadow('rgba(255,220,90,1)', 30, 0, 0, () => noelStar(TOWER.mx, TOWER.jt - 40, 22, '#ffd447')); }
function noelSnow(n, t, sp = 1) { for (let i = 0; i < n; i++) { const s = .8 + (i % 4) * .6, x = ((i * 137.5 + Math.sin(t * .6 + i) * 30) % W + W) % W, y = ((i * 97.3 + t * (36 + (i % 5) * 14) * sp) % (H + 20)) - 10; ell(x, y, s, s, 'rgba(255,255,255,.8)'); } }
function noelReindeer(x, y, s, t, dir) {
  c.save(); c.translate(x, y); c.scale(s * dir, s); const b = Math.sin(t * 14) * 5, col = '#7a4a22';
  ell(0, b, 34, 16, col); ell(34, b - 20, 12, 10, col); ln(28, b - 8, 32, b - 18, col, 8);
  [[-22, 1], [-10, -1], [12, 1], [24, -1]].forEach(([lx, d]) => ln(lx, b + 10, lx + d * Math.sin(t * 14) * 8, b + 36, '#4a2a12', 4));
  ln(30, b - 28, 24, b - 46, '#3a2410', 3); ln(38, b - 28, 44, b - 46, '#3a2410', 3); ln(24, b - 46, 18, b - 52, '#3a2410', 2.5); ln(44, b - 46, 50, b - 52, '#3a2410', 2.5);
  withShadow('#ff3030', 12, 0, 0, () => ell(45, b - 18, 4, 4, '#ff3a3a')); ell(-34, b - 6, 6, 5, '#fff');
  c.restore();
}
function noelFront(lvl) {
  const t = G.t, A = lvl.anim && lvl.anim.noelg, dt = G.dt || 1 / 60, P = noelCur(), S = lvl.noelS || {};
  if (lvl.C.crane !== 'crawler') noelJibLights(t);
  const storm = P.mech === 'storm' || P.mech === 'boss', sp = storm ? 2.6 : 1;
  if (A) A.flakes.forEach(f => { f.y += f.sp * sp * dt; f.x += (Math.sin(t + f.ph) * 12 + (lvl.C.wind || 0) * (storm ? 6 : 2)) * dt; if (f.y > H) { f.y = -10; f.x = Math.random() * W; } if (f.x > W) f.x -= W; if (f.x < 0) f.x += W; ell(f.x, f.y, f.s, f.s, 'rgba(255,255,255,.85)'); });
  if (storm) fillR(0, 0, W, H, 'rgba(220,230,255,.06)');
  fillR(0, 0, W, H, rg(W / 2, H / 2, 380, 1150, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(5,10,40,.5)']]));
}
function noelGift(x, y, w, h, col = '#c2272d', rib = '#ffd447') {
  fillR(x - w / 2, y + h * .22, w, h * .78, lg(x - w / 2, 0, x + w / 2, 0, [[0, mixc(col, '#000000', .15)], [.5, col], [1, mixc(col, '#000000', .3)]]));
  fillR(x - w / 2 - 4, y + h * .1, w + 8, h * .16, mixc(col, '#ffffff', .1));
  fillR(x - w * .07, y + h * .1, w * .14, h * .9, rib); fillR(x - w / 2 - 4, y + h * .14, w + 8, h * .06, rib);
  c.fillStyle = rib; c.beginPath(); c.ellipse(x - w * .16, y + h * .04, w * .17, h * .1, -.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w * .16, y + h * .04, w * .17, h * .1, .5, 0, 7); c.fill(); ell(x, y + h * .09, w * .06, h * .06, mixc(rib, '#000000', .2));
}
function noelSnowman(x, y, w, h) { ell(x, y + h * .74, w * .5, h * .26, '#f2f6ff'); ell(x, y + h * .4, w * .36, h * .18, '#f6f9ff'); ell(x, y + h * .16, w * .26, h * .13, '#fafcff'); ell(x - w * .08, y + h * .13, 3, 3, '#111'); ell(x + w * .08, y + h * .13, 3, 3, '#111'); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(x, y + h * .17); c.lineTo(x + w * .2, y + h * .19); c.lineTo(x, y + h * .2); c.fill(); fillR(x - w * .3, y + h * .27, w * .6, h * .05, '#c2272d'); fillR(x - w * .2, y - h * .04, w * .4, h * .08, '#1a1a1a'); fillR(x - w * .28, y + h * .03, w * .56, h * .03, '#1a1a1a'); }
function noelSleighLoad(x, y, w, h) { c.save(); c.translate(x, y + h * .6); c.scale(w / 160, w / 160); c.fillStyle = '#c2272d'; c.beginPath(); c.moveTo(-80, -40); c.lineTo(60, -40); c.quadraticCurveTo(80, 10, 50, 22); c.lineTo(-80, 22); c.closePath(); c.fill(); ln(-90, 36, 70, 36, '#ffd447', 6); ln(70, 36, 86, 20, '#ffd447', 6); noelGift(-30, -86, 54, 50, '#2a6fd8', '#fff'); noelGift(24, -70, 40, 34, '#3c9a5f', '#ffd447'); c.restore(); }
drawBackdrop = (prev => function (th, C) { return th.noel ? noelBackdrop(th, C) : prev(th, C); })(drawBackdrop);
drawBackAnim = (prev => function (lvl) { prev(lvl); if (lvl.noel) noelAnim(lvl); })(drawBackAnim);
drawLoad = (prev => function (lvl, x, y, rot) {
  if (!lvl.noel) return prev(lvl, x, y, rot); const k = lvl.noelLoad, w = lvl.loadW, h = lvl.loadH;
  if (noelCur().mech === 'ballon') { ln(x, y, x + 6, y - 70, 'rgba(255,255,255,.7)', 1.5); withShadow('rgba(255,80,90,.6)', 14, 0, 0, () => ell(x + 6, y - 92, 22, 27, '#ff4d5e')); ell(x - 2, y - 102, 6, 9, 'rgba(255,255,255,.45)'); }
  const D = NOEL_LOADS[k]; if (D) return D(x, y, w, h, G.t, lvl);
  return noelGift(x, y, w, h);
})(drawLoad);
drawLevel = (prev => function (lvl) {
  prev(lvl); if (!lvl.noel) return; const P = noelCur(), S = lvl.noelS || {}, t = G.t, live = lvl.phase !== 'done';
  // livraisons déjà faites (chantiers à plusieurs charges)
  (S.done || []).forEach(d => { const D = NOEL_LOADS[lvl.noelLoad], w = lvl.loadW * .9, h = w * (LOADS[lvl.load].r || 1); c.save(); c.beginPath(); c.rect(d.x - 10, GY - h - 20, d.w + 20, h + 170); c.clip(); (D || noelGift)(d.x + d.w / 2, GY + 150 - h, w, h, t, lvl); c.restore(); noelSparkle(d.x + d.w / 2, GY - 30, 10, t * 4); });
  if ((P.mech === 'chimney' || P.mech === 'lutin') && S.slots) S.slots.forEach((sl, i) => { const sx = sl.x + sl.w / 2, open = i === S.open, gin = P.mech === 'lutin';
    fillR(sl.x - 14, GY - 30, 14, 30, gin ? '#b06a32' : '#8a3a2a'); fillR(sl.x + sl.w, GY - 30, 14, 30, gin ? '#b06a32' : '#8a3a2a'); fillR(sl.x - 18, GY - 34, sl.w + 36, 8, '#eef4ff');
    if (!open) { c.fillStyle = lg(0, GY - 14, 0, GY + 12, gin ? [[0, '#ffd0e6'], [1, '#e08ab0']] : [[0, '#eef4ff'], [1, '#a9b6d4']]); c.fillRect(sl.x - 6, GY - 14, sl.w + 12, 26); }
    else { c.save(); c.globalCompositeOperation = 'lighter'; fillR(sl.x - sl.w / 2, GY - 80, sl.w * 2, 200, rg(sx, GY + 30, 0, sl.w, [[0, 'rgba(255,180,80,.4)'], [1, 'rgba(255,180,80,0)']])); c.restore(); }
    txt(open ? 'OUVERTE' : 'FERMÉE', sx, GY - 150, open ? '#3cf29b' : '#ff5a48', 24, 900, 'center'); });
  if (P.mech === 'lutin' && S.slots && live) {   // le lutin farceur court vers l'autre fouille juste avant de changer
    const from = S.slots[S.open], to = S.slots[1 - S.open], u = clamp(1 - S.lutT / .9, 0, 1), lx = from.x + from.w / 2 + (to.x - from.x) * u, b = Math.abs(Math.sin(t * 16)) * 8 * (u > 0 && u < 1);
    c.save(); c.translate(lx, GY - 40 - b); ell(0, 0, 14, 20, '#1f9a56'); ell(0, -28, 11, 11, '#f0c8a0'); c.fillStyle = '#d8343a'; c.beginPath(); c.moveTo(-11, -34); c.lineTo(16, -54 + Math.sin(t * 8) * 4); c.lineTo(11, -32); c.fill(); ell(16, -54 + Math.sin(t * 8) * 4, 4, 4, '#fff'); ln(-6, 18, -9, 34, '#3a2410', 4); ln(6, 18, 9, 34, '#3a2410', 4); c.restore();
    if (u > 0 && u < 1) txt('Hé hé !', lx, GY - 120, '#ffd447', 22, 900, 'center'); }
  if (S.obs) S.obs.forEach((o, i) => { if (P.mech === 'lanterns') nmLantern(o.x, o.y + Math.sin(t * 1.5 + i) * 10, 1.9, ['#ffb347', '#ff7a5a', '#ffd447'][i % 3], t);
    else { c.save(); c.translate(o.x, o.y + Math.sin(t + i) * 12); c.rotate(t * .6 + i); withShadow('rgba(180,230,255,.9)', 18, 0, 0, () => { for (let a = 0; a < 6; a++) { c.rotate(Math.PI / 3); ln(0, 0, 0, -o.r, '#eaf8ff', 6); ln(0, -o.r * .55, -12, -o.r * .75, '#eaf8ff', 4); ln(0, -o.r * .55, 12, -o.r * .75, '#eaf8ff', 4); } }); c.restore(); } });
  if (P.mech === 'flip' && live) { const d = S.wdir, warn = S.flipT > 3.3; rr(790, 410, 340, 64, 32); c.fillStyle = warn ? 'rgba(255,212,71,.95)' : 'rgba(14,26,62,.85)'; c.fill(); txt(warn ? 'LE VENT TOURNE !' : d > 0 ? 'VENT  →→→' : '←←←  VENT', 960, 453, warn ? '#2a1000' : '#9fd6ff', 26, 900, 'center'); }
  if (P.mech === 'melt' && lvl.phase === 'hang' && lvl.time > 1.2) { const left = Math.max(0, 7 - S.melt), s0 = loadState(lvl); rr(760, 410, 400, 64, 32); c.fillStyle = left < 2.5 ? 'rgba(255,90,72,.95)' : 'rgba(14,26,62,.85)'; c.fill(); txt(`LA GLACE FOND : ${Math.ceil(left)} s`, 960, 453, '#fff', 26, 900, 'center'); for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i * .33) % 1; ell(s0.x - 20 + i * 20, s0.y + lvl.loadH / 2 + u * 60, 3, 5, `rgba(170,225,255,${1 - u})`); } }
  if (P.mech === 'grow' && lvl.phase === 'hang') txt(S.g > .7 ? 'ELLE DEVIENT ÉNORME !' : 'LA BOULE GROSSIT…', 960, 453, S.g > .7 ? '#ff7a5a' : '#9fd6ff', 26, 900, 'center');
  if (P.multi && live) { rr(30, 236, 262, 52, 26); c.fillStyle = 'rgba(14,26,62,.92)'; c.fill(); c.strokeStyle = '#ffd447'; c.lineWidth = 2; c.stroke(); txt(`LIVRAISON ${(G.noelStep || 0) + 1} / ${P.multi}`, 161, 270, '#ffd447', 24, 900, 'center'); }
  if (lvl.phase !== 'done' && S.renT >= 0) { const u = S.renT / 3, bx = S.renDir > 0 ? -300 + u * (W + 600) : W + 300 - u * (W + 600), s = loadState(lvl); if (S.renT < .6) txt('⚠ LES RENNES ARRIVENT', 960, 340, '#ffd447', 34, 900, 'center'); for (let i = 0; i < 3; i++) noelReindeer(bx - S.renDir * i * 90, s.y + 30 + i * 18, 1.1, G.t + i, S.renDir); }
  if (P.mech === 'lights' && lvl.phase !== 'done') { const on = (S.flash % 2.4) < .55; if (!on && typeof mechDark === 'function') mechDark(lvl); }
  if (S.bell >= 0 && S.bell <= 12 && lvl.time < 6) txt(`MINUIT · ${S.bell}/12`, 960, 340, '#ffd447', 36, 900, 'center');
  noelFront(lvl);
})(drawLevel);
drawIntro = (prev => function (lvl) {
  if (!lvl || !lvl.noel) return prev(lvl); const k = G.level; G.level = NOEL.cur; try { prev(lvl); } finally { G.level = k; }
  if (lvl.time > 3) return; const P = noelCur(); c.font = '800 24px Inter'; const w = c.measureText(tr(P.tip)).width + 60; rr(960 - w / 2, 340, w, 52, 26); c.fillStyle = 'rgba(14,26,62,.94)'; c.fill(); c.strokeStyle = '#ffd447'; c.lineWidth = 2; c.stroke(); txt(P.tip, 960, 375, '#fff', 24, 800, 'center');
})(drawIntro);
function noelBadge(x, y, w, h, R) {
  rr(x, y, w, h, R); c.fillStyle = '#0e1a3e'; c.fill(); c.strokeStyle = 'rgba(255,212,71,.6)'; c.lineWidth = 2; c.stroke();
}
hud = (prev => function (lvl) {
  prev(lvl); if (!lvl.noel || TOUCH) return;
  noelBadge(36, 30, 470, 122, 22); noelGift(92, 50, 58, 52);
  txt('NOËL À ROUEN', 146, 70, '#ffd447', 22, 900); txt(String(NOEL.cur), 146, 124, '#fff', 58, 900); c.font = '900 58px Inter'; const nw = c.measureText(String(NOEL.cur)).width; txt(NOEL.cur > 15 ? '' : '/15', 152 + nw, 124, 'rgba(255,255,255,.55)', 30, 800);
  for (let i = 0; i < 3; i++) icon('star', 340 + i * 30, 66, 24, i < (noelSave().lvl[NOEL.cur] || 0) ? '#ffd447' : 'rgba(255,255,255,.18)');
  { let tt = tr(noelCur().title); c.font = '800 16px Inter'; while (c.measureText(tt).width > 168 && tt.length > 4) tt = tt.slice(0, -2).trim() + '…'; txt(tt, 326, 120, 'rgba(220,230,255,.9)', 16, 800); }
})(hud);
hudPhone = (prev => function (lvl) {
  prev(lvl); if (!lvl || !lvl.noel) return;
  noelBadge(30, 24, 470, 104, 30); noelGift(86, 40, 56, 52);
  txt('NOËL À ROUEN', 134, 66, '#ffd447', 22, 900); txt(String(NOEL.cur), 134, 114, '#fff', 46, 900); c.font = '900 46px Inter'; const nw = c.measureText(String(NOEL.cur)).width; txt(NOEL.cur > 15 ? '' : '/15', 140 + nw, 114, 'rgba(255,255,255,.55)', 24, 800);
  for (let i = 0; i < 3; i++) icon('star', 320 + i * 34, 96, 28, i < (noelSave().lvl[NOEL.cur] || 0) ? '#ffd447' : 'rgba(255,255,255,.18)');
})(hudPhone);

// ---------- fin d'un chantier de Noël : étoiles, pièces, récompenses ----------
afterResult = (prev => function () {
  if (!G.noelRun) return prev();
  const r = L.result, ok = r === 'in' || r === 'perfect', k = NOEL.cur, P = noelCur();
  if (!ok) { G.noelTries = (G.noelTries || 0) + 1; G.lives = 3; startLevel(P.n); G.screen = 'play'; return; }
  if (P.multi && (G.noelStep || 0) < P.multi - 1) { G.noelStep = (G.noelStep || 0) + 1; G.noelAllPerf = G.noelAllPerf !== false && r === 'perfect'; toast(`🎁 Livraison ${G.noelStep} / ${P.multi} réussie !`, '#3cf29b'); G.lives = 3; startLevel(P.n); G.screen = 'play'; return; }
  const allPerf = r === 'perfect' && (!P.multi || G.noelAllPerf !== false);
  const st = (G.noelTries || 0) === 0 ? (allPerf ? 3 : 2) : 1;
  const S = noelSave(), had = S.lvl[k] || 0, first = !had, gain = Math.max(0, st - had); S.lvl[k] = Math.max(had, st);
  const coins = (first ? 20 : 0) + gain * 5; if (coins) save.coins += coins;
  if (gain && k <= 15) NOELP.st += gain;
  noelCheckRewards(); writeSave(save); noelStop(); G.screen = 'noelmap'; if (typeof schedulePush === 'function') schedulePush(2000);
  toast(`🎄 Chantier ${k} réussi · ${'★'.repeat(st)}${coins ? ` · +${coins} pièces` : ''}`, '#ffd447');
  if (k === 15 && first) setTimeout(() => modal({ title: 'JOYEUX NOËL !', lines: ['Tu as terminé le grand final de minuit.', 'Merci d\'avoir construit Noël avec toute la France 🎄', 'Partage ta carte « Mon année » avec tes amis !'], yes: 'MON ANNÉE', onYes: () => { G.screen = 'noelwrap'; }, no: 'OK', onNo: () => {} }), 900);
})(afterResult);
function noelCheckRewards() {
  const S = noelSave(), st = noelStars();
  NOEL_REW.forEach(rw => { if (st >= rw.st && !S.rew.includes(rw.id)) { S.rew.push(rw.id); noelGiveItem(rw.id, `Récompense débloquée : ${rw.name}`); if (rw.id === 'of_perenoel') save.coins += 500; } });
  const p = noelPct();
  if (p >= .5 && !S.rew.includes('p50')) { S.rew.push('p50'); noelGiveItem('sk_or_noel', 'Le sapin a atteint 50 % : Grue dorée offerte à tous !'); }
  if (p >= 1 && !S.rew.includes('p100')) { S.rew.push('p100'); noelGiveItem('of_etoile', 'Le sapin est terminé : tenue « Étoile » offerte à tous !'); }
  if (p >= .75 && !S.rew.includes('p75')) { S.rew.push('p75'); setTimeout(() => toast('⭐ Chantier secret débloqué par toute la France !', '#ffd447'), 1400); }
}

// ---------- serveur : sapin, villes, cadeaux (best effort, le jeu marche sans) ----------
const NOELP = { t: 0, st: 0 };
const noelSB = () => typeof SB !== 'undefined' && SB && !(typeof DEMO !== 'undefined' && DEMO);
async function noelRpc(fn, args) { const { data, error } = await SB.rpc(fn, args); if (error) throw new Error(error.message || 'Serveur indisponible'); return data; }
async function noelFetch(force) {
  if (!noelSB() || NOEL.busy) return; if (!force && NOEL.st && Date.now() - NOEL.stAt < 30000) return;
  NOEL.busy = true; try { noelSetStatus(await noelRpc('noel_status', { p_pid: save.pid })); } catch (e) { NOEL.err = 1; } finally { NOEL.busy = false; }
}
function noelSetStatus(d) {
  if (!d || typeof d !== 'object') return; NOEL.st = d; NOEL.stAt = Date.now(); NOEL.err = 0;
  const S = noelSave(); if (d.ville && S.ville !== d.ville) S.ville = d.ville;
  if (!d.ville && S.ville && noelSB() && !S.villeSent) { S.villeSent = 1; noelRpc('noel_ville', { p_pid: save.pid, p_ville: S.ville }).then(noelSetStatus).catch(() => { S.villeSent = 0; }); }
  noelCheckRewards(); writeSave(save);
}
async function noelFlush() {
  if (!noelSB() || (NOELP.t < 1 && !NOELP.st)) return; const t = Math.floor(NOELP.t), st = NOELP.st; NOELP.t -= t; NOELP.st = 0;
  try { noelSetStatus(await noelRpc('noel_add', { p_pid: save.pid, p_t: t, p_st: st })); } catch (e) { NOELP.t += t; NOELP.st += st; }
}
setInterval(() => { if (noelActive()) noelFlush(); }, 25000);
document.addEventListener('visibilitychange', () => { if (document.hidden && noelActive()) noelFlush(); });
// chaque tonne posée pendant l'événement (tous les modes) fait monter le sapin
finish = (prev => function (lvl, res) {
  const was = lvl && lvl.phase !== 'done'; prev(lvl, res);
  if (was && noelActive() && (res === 'in' || res === 'perfect')) { const t = lvl.tons || 1; NOELP.t += t; if (NOEL.st) NOEL.st.tonnes += t; noelSave().tons = Math.round(((noelSave().tons || 0) + t) * 10) / 10; }
})(finish);

// ---------- le menu : la carte de l'événement en tête de l'accueil ----------
function noelMenuRow() {
  if (!noelActive()) return null; const d = noelDaysLeft(), S = noelSave(), done = Object.keys(S.lvl).filter(k => +k <= 15).length, k = noelNext(), fresh = noelUnlocked(k) && !S.lvl[k];
  return ['noelOpen', 'noel', 'gift', 'NOËL', done ? `${done}/15 chantiers · ${noelStars()} ★ · sapin ${Math.round(noelPct() * 100)} %` : 'Le Grand Chantier de Noël · 15 chantiers', fresh && done ? 'NOUVEAU' : d <= 1 ? 'DERNIER JOUR' : `J-${d}`];
}
if (typeof hwMenuRow === 'function') hwMenuRow = (prev => function () { return noelMenuRow() || prev(); })(hwMenuRow);
act = (prev => function (id) {
  if (id === 'noelOpen') { sfx.click(); noelFetch(); G.screen = 'noelmap'; noelSave().seen = 1; return; }
  if (id === 'noelBack') { sfx.click(); noelStop(); G.screen = 'title'; return; }
  if (id === 'noelSub') { sfx.click(); G.screen = 'noelmap'; return; }
  if (id === 'noelPlay') { sfx.click(); noelStart(noelNext()); return; }
  if (id.startsWith('noelLvl:')) { const k = +id.slice(8); if (noelUnlocked(k)) { sfx.click(); noelStart(k); } else { sfx.click(); const o = noelOpenAt(k); toast(k >= 15 ? 'Le grand final ouvre le 24 décembre à 21 h' : k === 16 ? 'Débloqué quand le sapin atteint 75 %' : `Ce chantier ouvre le ${+o.d.slice(8)} décembre`, '#9fd6ff'); } return; }
  if (id === 'noelSapin') { sfx.click(); noelFetch(); G.screen = 'noelsapin'; return; }
  if (id === 'noelVilles') { sfx.click(); noelFetch(); G.screen = 'noelvilles'; return; }
  if (id === 'noelGiftScr') { sfx.click(); noelFetch(); NOELG.code = null; G.screen = 'noelgift'; return; }
  if (id === 'noelWrapScr') { sfx.click(); NOELW.cnv = null; G.screen = 'noelwrap'; return; }
  if (id.startsWith('noelCity:')) { sfx.click(); noelPickCity(NOEL_VILLES[+id.slice(9)]); return; }
  if (id.startsWith('noelGk:')) { sfx.click(); NOELG.kind = id.slice(7); return; }
  if (id.startsWith('noelGm:')) { sfx.click(); NOELG.msg = +id.slice(7); return; }
  if (id === 'noelSend') { noelSendGift(); return; }
  if (id === 'noelShareGift') { noelShareGift(); return; }
  if (id === 'noelWrapShare') { noelShareWrap(); return; }
  // récompenses de Noël encore verrouillées dans le garage
  const it = id.startsWith('sk_') ? SKINS.find(s => s.id === id.slice(3) && s.noel && !save.skins.includes(s.id)) : id.startsWith('of_') ? OUTFITS.find(o => o.id === id.slice(3) && o.noel && !(save.outfits || []).includes(o.id)) : null;
  if (it) return modal({ title: 'RÉCOMPENSE DE NOËL', lines: [`« ${it.name} » se gagne pendant le Grand Chantier de Noël`, 'chantiers de Noël, sapin de la France, cadeaux entre amis.'], yes: noelActive() ? 'Y ALLER' : 'OK', onYes: noelActive() ? () => { G.screen = 'noelmap'; } : null, no: null });
  return prev(id);
})(act);
drawOnline = (prev => function () {
  const s = G.screen; if (s === 'noelmap') return drawNoelMap(); if (s === 'noelsapin') return drawNoelSapin(); if (s === 'noelvilles') return drawNoelVilles(); if (s === 'noelgift') return drawNoelGift(); if (s === 'noelwrap') return drawNoelWrap();
  return prev();
})(drawOnline);

// ---------- écrans ----------
function noelScreenBg() {
  screenBg(); fillR(0, 0, W, H, lg(0, 0, 0, H, [[0, 'rgba(6,12,40,.94)'], [.6, 'rgba(14,26,70,.9)'], [1, 'rgba(60,16,40,.9)']]));
  noelSnow(70, G.t, .6);
}
function noelPanel(x, y, w, h, hl) { rr(x, y, w, h, 30); c.fillStyle = 'rgba(10,18,48,.82)'; c.fill(); c.strokeStyle = hl ? '#ffd447' : 'rgba(255,255,255,.12)'; c.lineWidth = hl ? 3 : 2; c.stroke(); }
function noelCard(id, x, y, w, h, title, sub, ic, col) {
  const hv = hov(x, y, w, h); noelPanel(x, y, w, h, hv); rr(x + 24, y + h / 2 - 34, 68, 68, 20); c.fillStyle = col; c.fill(); icon(ic, x + 58, y + h / 2, 40, '#0b1438');
  txt(title, x + 112, y + h / 2 - 4, '#fff', 30, 900); txt(sub, x + 112, y + h / 2 + 32, 'rgba(220,230,255,.85)', 20, 700); icon('chev', x + w - 40, y + h / 2, 34, 'rgba(255,255,255,.7)');
  G.buttons.push({ id, x, y, w, h });
}
// décor de l'accueil : Rouen sous la neige (dessiné une fois), animé par-dessus
function noelMapBg() {
  if (!NOEL.bg) { NOEL.bg = mk(); onCanvas(NOEL.bg, () => { const sd = seed; noelBackdrop(noelTheme(1), { n: 1 }); seed = sd; }); }
  c.drawImage(NOEL.bg, 0, 0); noelAnim({ noelK: 1 }); noelSnow(window.LOWFX ? 60 : 120, G.t, .7);
  fillR(0, 0, W, H, lg(0, 0, 0, H, [[0, 'rgba(4,8,30,.55)'], [.35, 'rgba(4,8,30,.25)'], [.75, 'rgba(4,8,30,.55)'], [1, 'rgba(4,8,30,.85)']]));
  // guirlande en haut de l'écran
  noelGarland(-20, 8, W / 2, 26, 22, 22, G.t, 0); noelGarland(W / 2, 26, W + 20, 8, 22, 22, G.t, 2);
}
function noelSparkle(x, y, r, t) { const a = .5 + .5 * Math.sin(t); c.save(); c.globalAlpha = a; c.strokeStyle = '#fff6c8'; c.lineWidth = 2; ln(x - r, y, x + r, y, '#fff6c8', 2); ln(x, y - r, x, y + r, '#fff6c8', 2); c.restore(); }
function noelDoor(k, x, y, w, h, t) {   // une case du calendrier : un cadeau emballé
  const S = noelSave(), st = S.lvl[k] || 0, un = noelUnlocked(k), cur = k === noelNext() && un && !st, fin = k === 15, o = noelOpenAt(k), hv = hov(x, y, w, h);
  const col = !un ? (k % 2 ? ['#5a2030', '#33121c'] : ['#1d4636', '#10281f']) : fin ? ['#7a1830', '#3a0818'] : k % 2 ? ['#d8343a', '#8e1426'] : ['#1f9a56', '#0c5a30'];
  c.save();
  if (cur) withShadow('rgba(255,212,71,.9)', 40 + 14 * Math.sin(t * 3), 0, 0, () => { rr(x, y, w, h, 20); c.fillStyle = '#ffd447'; c.fill(); });
  rr(x, y, w, h, 20); c.fillStyle = st ? lg(x, y, x, y + h, [[0, '#123a2c'], [1, '#0a2219']]) : lg(x, y, x, y + h, [[0, col[0]], [1, col[1]]]); c.fill();
  if (!st) { fillR(x + w / 2 - 9, y, 18, h, un ? '#ffd447' : '#8a7a3c'); fillR(x, y + 54, w, 14, un ? '#ffd447' : '#8a7a3c');   // ruban
    c.fillStyle = un ? '#ffd447' : '#8a7a3c'; c.beginPath(); c.ellipse(x + w / 2 - 18, y + 52, 18, 10, -.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w / 2 + 18, y + 52, 18, 10, .5, 0, 7); c.fill(); ell(x + w / 2, y + 56, 8, 8, un ? '#e0a800' : '#6a5c2a'); }
  rr(x, y, w, h, 20); c.strokeStyle = cur ? '#fff' : st ? '#3cf29b' : hv && un ? '#fff6c8' : 'rgba(255,255,255,.18)'; c.lineWidth = cur ? 4 : 2; c.stroke();
  // numéro du jour
  ell(x + 34, y + 30, 26, 22, 'rgba(0,0,0,.35)'); txt(fin ? '24' : String(+o.d.slice(8)), x + 34, y + 40, '#fff', 26, 900, 'center');
  // bas de la case : nom du chantier ou cadenas
  rr(x + 8, y + h - 66, w - 16, 58, 14); c.fillStyle = 'rgba(0,0,0,.42)'; c.fill();
  if (un) { c.font = '800 15px Inter'; const words = tr(NOEL_C[k - 1].title).split(' '); const lines = []; let line = ''; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (c.measureText(tt).width > w - 34 && line) { lines.push(line); line = wd; } else line = tt; } lines.push(line);
    lines.slice(0, 2).forEach((l, i) => txt(l, x + w / 2, y + h - (lines.length > 1 ? 42 : 32) + i * 18, '#fff', 15, 800, 'center')); }
  else { icon('lock', x + w / 2 - 50, y + h - 37, 22, 'rgba(255,255,255,.8)'); txt(fin ? 'Le 24 · 21 h' : `Le ${+o.d.slice(8)} déc.`, x + w / 2 + 14, y + h - 30, '#fff', 16, 800, 'center'); }
  if (st) { for (let s = 0; s < 3; s++) withShadow(s < st ? 'rgba(255,212,71,.8)' : 'rgba(0,0,0,0)', 12, 0, 0, () => icon('star', x + w / 2 - 34 + s * 34, y + 58 + (s === 1 ? -8 : 0), 32, s < st ? '#ffd447' : 'rgba(255,255,255,.2)')); txt('OUVERT', x + w / 2, y + 104, '#3cf29b', 15, 900, 'center'); }
  if (cur) { rr(x + w / 2 - 66, y - 14, 132, 28, 14); c.fillStyle = '#fff'; c.fill(); txt('AUJOURD\'HUI', x + w / 2, y + 6, '#c2272d', 15, 900, 'center'); for (let i = 0; i < 4; i++) noelSparkle(x + [12, w - 12, 20, w - 20][i], y + [12, 20, h - 80, h - 90][i], 7, t * 4 + i * 1.7); }
  c.restore();
  G.buttons.push({ id: 'noelLvl:' + k, x, y, w, h });
}
function noelCraneIcon(x, y, s, sk, lights) {   // petite grue avec la peinture donnée
  const o = sk.col, k = sk.dark;
  fillR(x - 4 * s, y - 70 * s, 10 * s, 70 * s, o); for (let i = 0; i < 6; i++) fillR(x - 4 * s, y - 66 * s + i * 11 * s, 10 * s, 4 * s, k);
  fillR(x - 30 * s, y - 78 * s, 110 * s, 9 * s, o); for (let i = 0; i < 10; i++) fillR(x - 26 * s + i * 11 * s, y - 76 * s, 5 * s, 5 * s, k);
  fillR(x - 34 * s, y - 72 * s, 14 * s, 14 * s, '#8a96b8'); ln(x + 1 * s, y - 92 * s, x + 76 * s, y - 78 * s, o, 2 * s); ln(x + 1 * s, y - 92 * s, x - 30 * s, y - 78 * s, o, 2 * s); fillR(x - 2 * s, y - 94 * s, 6 * s, 16 * s, o);
  ln(x + 60 * s, y - 70 * s, x + 60 * s, y - 44 * s, '#c9d2dc', 1.5 * s); noelGift(x + 60 * s, y - 44 * s, 20 * s, 18 * s);
  if (lights) { for (let i = 0; i < 8; i++) noelBulb(x - 22 * s + i * 13 * s, y - 70 * s, NOEL_LC[i % 5], 2.5 * s, G.t, i); withShadow('rgba(255,220,90,1)', 16, 0, 0, () => noelStar(x + 1 * s, y - 104 * s, 9 * s, '#ffd447')); }
}
function noelRewardShelf(x, y, w, h) {
  const st = noelStars(); noelPanel(x, y, w, h);
  txt('TES RÉCOMPENSES DE NOËL', x + 34, y + 44, '#ffd447', 22, 900); txt(`${st} / 45 ★`, x + w - 34, y + 44, '#ffd447', 24, 900, 'right');
  // barre d'étoiles avec les 3 paliers
  const bx = x + 34, bw = w - 68, by = y + 62; rr(bx, by, bw, 14, 7); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); if (st > 0) { rr(bx, by, Math.max(14, bw * Math.min(1, st / 45)), 14, 7); c.fillStyle = lg(bx, 0, bx + bw, 0, [[0, '#3cf29b'], [1, '#ffd447']]); c.fill(); }
  const cw = (w - 68 - 40) / 3;
  NOEL_REW.forEach((r, i) => {
    const got = st >= r.st, cx = x + 34 + i * (cw + 20), cy = y + 92, ch = h - 112, mk2 = bx + bw * r.st / 45;
    ell(mk2, by + 7, 9, 9, got ? '#3cf29b' : '#ffd447');
    rr(cx, cy, cw, ch, 20); c.fillStyle = got ? 'rgba(60,242,155,.16)' : 'rgba(255,255,255,.06)'; c.fill(); rr(cx, cy, cw, ch, 20); c.strokeStyle = got ? '#3cf29b' : 'rgba(255,212,71,.35)'; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(cx + 70, cy + ch / 2 + 6); withShadow(got ? 'rgba(60,242,155,.5)' : 'rgba(255,212,71,.35)', 24, 0, 0, () => ell(0, -4, 52, 52, 'rgba(255,255,255,.07)'));
    if (r.id === 'sk_illuminee') noelCraneIcon(-28, 40, .78, SKINS.find(q => q.id === 'illuminee'), true);
    else { const O = OUTFITS.find(q => q.id === r.id.slice(3)); person2(0, 44, .62, 1, { vest: O.vest, helm: O.helm, skin: '#e3ae86', pants: '#2b3a55', shirt: O.jacket }, {}); }
    c.restore();
    txt(r.name.replace(/[«»]/g, '').replace('  ', ' ').trim(), cx + 132, cy + 44, '#fff', 19, 900); txt(r.sub, cx + 132, cy + 72, 'rgba(220,230,255,.8)', 15, 700);
    rr(cx + 132, cy + ch - 50, 110, 34, 17); c.fillStyle = got ? '#3cf29b' : 'rgba(0,0,0,.35)'; c.fill();
    if (got) txt('✓ OBTENU', cx + 187, cy + ch - 27, '#06210f', 15, 900, 'center'); else { icon('star', cx + 154, cy + ch - 33, 18, '#ffd447'); txt(`${r.st}`, cx + 194, cy + ch - 27, '#fff', 18, 900, 'center'); }
    if (!got) txt(`encore ${r.st - st} ★`, cx + 252, cy + ch - 28, 'rgba(255,214,120,.9)', 14, 800);
  });
}
function drawNoelMap() {
  noelMapBg(); navBar('noelBack', 'NOËL'); const t = G.t, S = noelSave(), now = noelNow();
  withShadow('rgba(255,190,60,.9)', 36, 0, 0, () => T('LE GRAND CHANTIER DE NOËL', 960, 168, '#ffd447', 66, 'center'));
  noelStar(960 - 470, 146, 18, '#fff6c8'); noelStar(960 + 470, 146, 18, '#fff6c8');
  const d = noelDaysLeft(); txt(`Rouen sous la neige · un nouveau chantier chaque jour · ${d ? `encore ${d} jour${d > 1 ? 's' : ''}` : 'dernier jour !'}`, 960, 212, '#fff', 24, 800, 'center');
  // calendrier de l'Avent des chantiers
  for (let k = 1; k <= 15; k++) { const i = k - 1, x = 70 + (i % 5) * 222, y = 252 + Math.floor(i / 5) * 186; noelDoor(k, x, y, 204, 168, t); }
  noelRewardShelf(60, 812, 1120, 250);
  // colonne de droite
  const p = noelPct(), sv = NOEL.st;
  noelCard('noelSapin', 1220, 240, 640, 120, 'Le sapin de la France', sv ? `${Math.round(p * 100)} % · ${Math.round(sv.tonnes).toLocaleString('fr-FR')} t posées ensemble` : 'Chaque tonne posée le fait grandir', 'tree', '#3cf29b');
  { const bx = 1332, by = 336, bw = 470; rr(bx, by, bw, 10, 5); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); if (p > 0) { rr(bx, by, Math.max(10, bw * p), 10, 5); c.fillStyle = lg(bx, 0, bx + bw, 0, [[0, '#3cf29b'], [1, '#ffd447']]); c.fill(); } }
  const vi = sv && S.ville ? (sv.villes || []).findIndex(v => v.v === S.ville) : -1;
  noelCard('noelVilles', 1220, 376, 640, 120, 'La Coupe des villes', S.ville ? `${S.ville}${vi >= 0 ? ` · ${vi + 1}e sur ${sv.villes.length}` : ''}` : 'Choisis ta ville et fais-la gagner', 'podium', '#ffd447');
  noelCard('noelGiftScr', 1220, 512, 640, 120, 'Offre un cadeau à un ami', sv ? `${sv.gifts_left} cadeau${sv.gifts_left > 1 ? 'x' : ''} à offrir aujourd'hui` : '3 cadeaux par jour à envoyer', 'gift', '#ff7a8a');
  const wrapOk = now.d >= NOEL.wrapFrom || (NOEL_LOCAL && /[?&]noelall\b/.test(location.search));
  if (wrapOk) noelCard('noelWrapScr', 1220, 648, 640, 120, 'Mon année de grutier', 'Ta carte 2026 à partager en story', 'user', '#9fd6ff');
  else { noelPanel(1220, 648, 640, 120); rr(1244, 674, 68, 68, 20); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); icon('lock', 1278, 708, 34, 'rgba(255,255,255,.5)'); txt('Mon année de grutier', 1332, 704, 'rgba(255,255,255,.75)', 30, 900); txt('Disponible le 20 décembre', 1332, 740, 'rgba(220,230,255,.65)', 20, 700); }
  const k = noelNext(), done = S.lvl[k];
  iconBtn('noelPlay', 1220, 800, 640, 110, 'play', done ? `REJOUER · CHANTIER ${k}` : `JOUER · CHANTIER ${k}`, PAL.gold[0], PAL.gold[1], '#2a1a00', 40);
  if (noelUnlocked(16)) iconBtn('noelLvl:16', 1220, 950, 640, 90, 'star', `CHANTIER SECRET${S.lvl[16] ? ' · ' + '★'.repeat(S.lvl[16]) : ''}`, CARD.violet[0], CARD.violet[1], '#fff', 32);
  else { rr(1220, 950, 640, 90, 45); c.fillStyle = 'rgba(10,18,48,.7)'; c.fill(); icon('lock', 1290, 995, 28, 'rgba(255,255,255,.6)'); txt('Chantier secret : quand le sapin atteint 75 %', 1560, 1004, 'rgba(255,255,255,.75)', 21, 800, 'center'); }
}
function drawNoelSapin() {
  noelScreenBg(); navBar('noelSub', 'LE SAPIN'); const sv = NOEL.st, p = noelPct(), t = G.t;
  T('LE SAPIN DE TOUTE LA FRANCE', 960, 196, '#ffd447', 62, 'center'); txt('Chaque tonne posée par n\'importe quel joueur, dans tous les modes, fait monter le sapin géant de Rouen', 960, 240, '#dbe4ff', 24, 800, 'center');
  // sapin en construction
  const cx = 960, base = 1010, Hh = 660, rows = 16;
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.setLineDash([8, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 260, base); c.lineTo(cx, base - Hh); c.lineTo(cx + 260, base); c.stroke(); c.setLineDash([]);
  for (let r = 0; r < rows; r++) { const u = r / rows, y = base - u * Hh, hw = 260 * (1 - u); if (u >= p) break; for (let x = cx - hw; x < cx + hw - 4; x += 40) { const w = Math.min(37, cx + hw - x); fillR(x, y - Hh / rows + 2, w, Hh / rows - 3, ['#11613a', '#1d8a4c', '#167a43'][(r + Math.round(x / 40)) % 3]); fillR(x, y - Hh / rows + 2, w, 5, 'rgba(238,244,255,.85)'); }
    for (let q = 0; q < 4; q++) noelBulb(cx - hw + 20 + ((q * 97 + r * 53) % Math.max(1, hw * 2 - 40)), y - Hh / rows / 2, NOEL_LC[(q + r) % 5], 5, t, q + r); }
  const ty = base - p * Hh; fillR(cx + 300, 290, 16, base - 290, '#ffc21a'); fillR(cx - 220, 286, 560, 14, '#ffc21a'); ln(cx + 30, 300, cx + 30, ty - 90, '#ccd', 2); fillR(cx - 10, ty - 90, 80, 26, '#1d8a4c'); fillR(cx - 10, ty - 90, 80, 5, 'rgba(238,244,255,.9)');
  for (let i = 0; i < 13; i++) noelBulb(cx - 210 + i * 40, 304, NOEL_LC[i % 5], 4, t, i);
  c.save(); c.globalAlpha = p >= 1 ? 1 : .35; withShadow('rgba(255,220,90,1)', p >= 1 ? 40 : 0, 0, 0, () => noelStar(cx, base - Hh - 10, 34, '#ffd447')); c.restore();
  fillR(560, base, 800, 30, '#e8eefc');
  // chiffres
  noelPanel(60, 290, 430, 720);
  txt('TONNES POSÉES ENSEMBLE', 100, 350, '#9fb7e8', 20, 900);
  txt(sv ? `${Math.round(sv.tonnes).toLocaleString('fr-FR')} t` : '…', 100, 420, '#ffd447', 60, 900);
  txt(sv ? `objectif : ${sv.objectif.toLocaleString('fr-FR')} t` : (noelSB() ? 'chargement…' : 'hors ligne'), 100, 456, '#dbe4ff', 22, 700);
  rr(100, 480, 350, 24, 12); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); if (p > 0) { rr(100, 480, Math.max(24, 350 * p), 24, 12); c.fillStyle = lg(100, 0, 450, 0, [[0, '#3cf29b'], [1, '#ffd447']]); c.fill(); }
  txt(`${Math.round(p * 100)} %`, 450, 540, '#fff', 30, 900, 'right');
  txt('TA PART', 100, 610, '#9fb7e8', 20, 900); txt(`+ ${Math.round(sv ? sv.mes_t : noelSave().tons || 0).toLocaleString('fr-FR')} t`, 100, 666, '#3cf29b', 46, 900);
  if (sv && sv.mes_t > 0 && sv.total > 1) txt(`${sv.rang}e bâtisseur sur ${sv.total}`, 100, 704, '#dbe4ff', 22, 700);
  iconBtn('noelPlay', 90, 890, 370, 96, 'play', 'POSER DES TONNES', PAL.play[0], PAL.play[1], '#052014', 30);
  noelPanel(1430, 290, 430, 720); txt('CADEAUX POUR TOUS', 1470, 350, '#9fb7e8', 20, 900);
  NOEL_PAL.forEach((q, i) => { const ok = p >= q.p, y = 400 + i * 150; ell(1514, y + 40, 44, 44, ok ? '#3cf29b' : 'rgba(255,255,255,.08)'); c.strokeStyle = ok ? '#3cf29b' : 'rgba(255,212,71,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(1514, y + 40, 44, 0, 7); c.stroke(); txt(`${q.p * 100}%`, 1514, y + 48, ok ? '#06281a' : '#ffd447', 22, 900, 'center'); c.font = '800 22px Inter'; const words = tr(q.name).split(' '); let line = '', yy = y + 30; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (c.measureText(tt).width > 260 && line) { txt(line, 1576, yy, ok ? '#3cf29b' : '#fff', 22, 800); line = wd; yy += 28; } else line = tt; } txt(line, 1576, yy, ok ? '#3cf29b' : '#fff', 22, 800); });
}
function drawNoelVilles() {
  noelScreenBg(); navBar('noelSub', 'LES VILLES'); const sv = NOEL.st, S = noelSave();
  T('LA COUPE DES VILLES', 960, 196, '#ffd447', 62, 'center'); txt('Chaque tonne posée et chaque étoile de Noël rapportent des points à ta ville', 960, 240, '#dbe4ff', 24, 800, 'center');
  if (!S.ville) {
    noelPanel(360, 300, 1200, 700, true); T('CHOISIS TA VILLE', 960, 390, '#fff', 52, 'center'); txt('Une seule fois pour tout l\'événement : choisis bien !', 960, 436, '#dbe4ff', 24, 700, 'center');
    NOEL_VILLES.forEach((v, i) => { const x = 420 + (i % 3) * 370, y = 490 + Math.floor(i / 3) * 150, w = 340; if (i === 6) { iconBtn('noelCity:' + i, 790, 790, 340, 110, null, v, CARD.slate[0], CARD.slate[1], '#fff', 34); return; } iconBtn('noelCity:' + i, x, y, w, 110, null, v, CARD.blue[0], CARD.blue[1], '#fff', 36); });
    if (!noelSB()) txt('Hors ligne : ton choix sera envoyé dès que possible', 960, 960, '#ffb36b', 20, 700, 'center');
    return;
  }
  const list = sv && sv.villes ? sv.villes : NOEL_VILLES.map(v => ({ v, p: 0, n: 0 })), mx = Math.max(1, ...list.map(v => v.p));
  list.forEach((v, i) => { const y = 290 + i * 100, me = v.v === S.ville; rr(60, y, 1180, 86, 20); c.fillStyle = me ? 'rgba(255,212,71,.14)' : 'rgba(10,18,48,.82)'; c.fill(); rr(60, y, 1180, 86, 20); c.strokeStyle = me ? '#ffd447' : 'rgba(255,255,255,.1)'; c.lineWidth = 2; c.stroke();
    txt(String(i + 1), 100, y + 56, ['#ffd447', '#dbe4ff', '#e09a5a'][i] || '#8f9bc4', 34, 900); txt(v.v, 160, y + 56, '#fff', 32, 900);
    rr(420, y + 30, 560, 26, 13); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); if (v.p > 0) { rr(420, y + 30, Math.max(26, 560 * v.p / mx), 26, 13); c.fillStyle = NOEL_LC[i % 5]; c.fill(); }
    txt(Math.round(v.p).toLocaleString('fr-FR'), 1210, y + 56, '#fff', 28, 900, 'right'); });
  noelPanel(1290, 290, 570, 690, true); const me = list.findIndex(v => v.v === S.ville);
  txt('TON ÉQUIPE', 1330, 350, '#9fb7e8', 20, 900); T(S.ville.toUpperCase(), 1330, 420, '#fff', 54);
  if (me >= 0 && !list.some(v => v.p > 0)) txt('Toutes les villes sont à égalité : à toi de lancer la course !', 1330, 466, '#dbe4ff', 20, 700);
  else if (me >= 0) txt(me === 0 ? 'En tête : tiens bon jusqu\'au 1er janvier !' : `${me + 1}e · il manque ${Math.round(list[me - 1].p - list[me].p + 1).toLocaleString('fr-FR')} points pour doubler ${list[me - 1].v}`, 1330, 466, '#dbe4ff', 20, 700);
  txt('RÉCOMPENSE DE LA VILLE GAGNANTE', 1330, 560, '#ffd447', 20, 900);
  wrapText('Le 2 janvier, tous ses joueurs reçoivent la peinture « Champion de Noël ».', 1330, 600, 490, 30, '#dbe4ff', 22);
  txt('Comment gagner des points ?', 1330, 720, '#fff', 22, 900); wrapText('1 tonne posée = 10 points · 1 étoile de Noël = 100 points. Invite tes amis de ta ville !', 1330, 756, 490, 30, '#dbe4ff', 21);
  iconBtn('noelGiftScr', 1320, 860, 510, 96, 'gift', 'INVITER UN AMI', PAL.gold[0], PAL.gold[1], '#2a1a00', 32);
}
function noelPickCity(v) {
  const S = noelSave(); if (S.ville || !v) return; S.ville = v; writeSave(save); toast(`Tu joues pour ${v} !`, '#ffd447');
  if (noelSB()) { S.villeSent = 1; noelRpc('noel_ville', { p_pid: save.pid, p_ville: v }).then(noelSetStatus).catch(() => { S.villeSent = 0; }); }
}
// ---------- cadeaux entre amis ----------
const NOELG = { kind: 'bonnet', msg: 0, code: null, busy: false, err: '' };
function drawNoelGift() {
  noelScreenBg(); navBar('noelSub', 'CADEAU'); const sv = NOEL.st;
  T('OFFRE UN CADEAU À UN AMI', 960, 196, '#ffd447', 62, 'center'); txt('Envoie le lien sur Snap, WhatsApp ou par SMS : ton ami ouvre son cadeau dans Pile-Poil', 960, 240, '#dbe4ff', 24, 800, 'center');
  noelPanel(60, 290, 1800, 720);
  if (NOELG.code) {
    noelGift(960, 340, 220, 200); T('TON CADEAU EST PRÊT !', 960, 620, '#fff', 54, 'center');
    txt(`${NOEL_GIFTS[NOELG.kind]} · « ${NOEL_MSGS[NOELG.msg]} »`, 960, 670, '#dbe4ff', 26, 700, 'center');
    txt(noelGiftLink(), 960, 720, '#9fd6ff', 22, 700, 'center');
    iconBtn('noelShareGift', 660, 780, 600, 110, 'gift', 'ENVOYER LE LIEN', PAL.play[0], PAL.play[1], '#052014', 38);
    txt(sv ? `Encore ${sv.gifts_left} cadeau${sv.gifts_left > 1 ? 'x' : ''} aujourd'hui` : '', 960, 950, '#dbe4ff', 22, 700, 'center');
    G.buttons.push({ id: 'noelGiftScr', x: 1500, y: 950, w: 300, h: 50 }); txt('Offrir un autre cadeau ›', 1790, 980, '#ffd447', 22, 800, 'right');
    return;
  }
  txt('1. CHOISIS TON CADEAU', 110, 350, '#ffd447', 24, 900);
  [['bonnet', '#c2272d', '#ffd447'], ['pieces', '#2a6fd8', '#ffffff'], ['sucre', '#3c9a5f', '#ffd447']].forEach(([k, a, b], i) => { const x = 110 + i * 300, y = 380, sel = NOELG.kind === k; rr(x, y, 270, 280, 24); c.fillStyle = sel ? 'rgba(60,242,155,.16)' : 'rgba(255,255,255,.06)'; c.fill(); if (sel) { rr(x, y, 270, 280, 24); c.strokeStyle = '#3cf29b'; c.lineWidth = 4; c.stroke(); } noelGift(x + 135, y + 40, 130, 120, a, b); wrapText(NOEL_GIFTS[k], x + 24, y + 210, 230, 28, '#fff', 22); G.buttons.push({ id: 'noelGk:' + k, x, y, w: 270, h: 280 }); });
  txt('2. CHOISIS TON MOT', 1040, 350, '#ffd447', 24, 900);
  NOEL_MSGS.forEach((m, i) => { const y = 380 + i * 72, sel = NOELG.msg === i; rr(1040, y, 780, 60, 18); c.fillStyle = sel ? 'rgba(60,242,155,.16)' : 'rgba(255,255,255,.06)'; c.fill(); if (sel) { rr(1040, y, 780, 60, 18); c.strokeStyle = '#3cf29b'; c.lineWidth = 3; c.stroke(); } txt(`« ${m} »`, 1066, y + 39, '#fff', 23, 800); G.buttons.push({ id: 'noelGm:' + i, x: 1040, y, w: 780, h: 60 }); });
  const left = sv ? sv.gifts_left : 3, ok = noelSB() && left > 0 && !NOELG.busy;
  if (ok) iconBtn('noelSend', 560, 800, 800, 120, 'gift', NOELG.busy ? 'PRÉPARATION…' : 'PRÉPARER MON CADEAU', PAL.play[0], PAL.play[1], '#052014', 40);
  else { rr(560, 800, 800, 120, 60); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); txt(!noelSB() ? 'Connexion nécessaire pour offrir un cadeau' : NOELG.busy ? 'Préparation…' : 'Plus de cadeau aujourd\'hui : reviens demain !', 960, 872, 'rgba(255,255,255,.75)', 28, 900, 'center'); }
  txt(`${left} cadeau${left > 1 ? 'x' : ''} à offrir aujourd'hui${NOELG.err ? ' · ' + NOELG.err : ''}`, 960, 970, NOELG.err ? '#ffb36b' : '#dbe4ff', 22, 700, 'center');
}
const noelGiftLink = () => PP_SITE + '?cadeau=' + NOELG.code + (typeof refQ === 'function' ? refQ('&') : '');
async function noelSendGift() {
  if (NOELG.busy || !noelSB()) return; NOELG.busy = true; NOELG.err = ''; sfx.click();
  try {
    const name = (typeof ACC !== 'undefined' && ACC.name) || playerName() || 'Un ami';
    const d = await noelRpc('noel_gift_create', { p_pid: save.pid, p_name: name, p_kind: NOELG.kind, p_msg: NOELG.msg, p_token: (typeof ACC !== 'undefined' && ACC.token) || null });
    NOELG.code = d.code; if (NOEL.st) NOEL.st.gifts_left = d.left; ppTrack('noel_gift'); sfx.win();
  } catch (e) { NOELG.err = e.message || 'Erreur'; } finally { NOELG.busy = false; }
}
function noelShareGift() {
  const link = noelGiftLink(), name = (typeof ACC !== 'undefined' && ACC.name) || playerName();
  const text = `🎁 ${name ? name + ' t\'offre' : 'Je t\'offre'} un cadeau de Noël dans Pile-Poil : ${NOEL_GIFTS[NOELG.kind]} ! « ${NOEL_MSGS[NOELG.msg]} » Ouvre-le ici :`;
  sfx.click();
  if (navigator.share) { navigator.share({ title: 'PILE POIL', text, url: link }).catch(() => {}); return; }
  try { navigator.clipboard.writeText(text + ' ' + link).then(() => toast('Lien copié : colle-le dans ta conversation 📋', '#3cf29b')).catch(() => toast(link, '#9fd6ff')); } catch (e) { toast(link, '#9fd6ff'); }
}
// réception : ?cadeau=CODE
const NOEL_SHOW = [];
(function noelReceive() {
  const m = /[?&]cadeau=([A-Za-z0-9]{8})/.exec(location.search); if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])cadeau=[A-Za-z0-9]{8}&?/, '$1').replace(/[?&]$/, '')); } catch (e) {}
  const go = async (n) => {
    if (!noelSB()) { if (n < 20) setTimeout(() => go(n + 1), 500); return; }
    try {
      const d = await noelRpc('noel_gift_claim', { p_code: m[1], p_pid: save.pid }); if (!d || d.again) return;
      let what = NOEL_GIFTS[d.kind] || 'un cadeau';
      if (d.kind === 'pieces') save.coins += 200;
      else if (!noelGiveItem(d.kind === 'bonnet' ? 'of_bonnet' : 'sk_sucre', '', true)) { save.coins += 100; what += ' (déjà à toi : +100 pièces)'; }
      writeSave(save); ppTrack('noel_gift_open'); toast(`🎁 Cadeau de ${d.from} : ${what}`, '#ffd447');
      NOEL_SHOW.push({ title: `${String(d.from).toUpperCase()} T'A ENVOYÉ UN CADEAU !`, lines: [what, 'Joyeux Noël 🎄 Le Grand Chantier de Noël t\'attend :', '15 chantiers à Rouen, un sapin géant à construire ensemble.'], yes: noelActive() ? 'VOIR L\'ÉVÉNEMENT' : 'MERCI !', onYes: noelActive() ? () => { G.screen = 'noelmap'; } : () => {}, no: noelActive() ? 'PLUS TARD' : null, onNo: () => {} });
    } catch (e) { toast('🎁 ' + (e.message || 'Cadeau indisponible'), '#ff9a6a'); }
  };
  setTimeout(() => go(0), 1200);
})();
// ---------- retour des anciens + présentation de l'événement ----------
(function noelWelcome() {
  if (!noelActive()) return; const S = noelSave(), st = save.st, last = st && st.lastDay;
  const away = last ? Math.round((new Date(noelNow().d + 'T12:00:00Z') - new Date(last + 'T12:00:00Z')) / 864e5) : ((save.maxLevel || 1) > 3 ? 99 : 0);
  if (!S.back && away >= 10) {
    S.back = 1; S.intro = 1; save.coins += 300; noelGiveItem('of_bonnet', '', true); writeSave(save); ppTrack('noel_back');
    const nom = (typeof ACC !== 'undefined' && ACC.name) || playerName();
    NOEL_SHOW.push({ title: nom ? `TU NOUS AS MANQUÉ, ${nom.toUpperCase()} !` : 'TU NOUS AS MANQUÉ !', lines: ['Cadeau de retour : 300 pièces + tenue « Bonnet de Noël ».', 'Le Grand Chantier de Noël a commencé : 15 chantiers à Rouen,', 'un sapin géant à construire avec toute la France.'], yes: 'VOIR L\'ÉVÉNEMENT', onYes: () => { G.screen = 'noelmap'; noelFetch(); }, no: 'PLUS TARD', onNo: () => {} });
  } else if (!S.intro && ((save.maxLevel || 1) > 1 || save.tuto)) {
    S.intro = 1; writeSave(save);
    NOEL_SHOW.push({ title: 'LE GRAND CHANTIER DE NOËL', lines: ['15 chantiers de Noël à Rouen : un nouveau chaque jour.', 'Construis le sapin géant avec toute la France,', 'fais gagner ta ville et offre des cadeaux à tes amis 🎄'], yes: 'DÉCOUVRIR', onYes: () => { G.screen = 'noelmap'; noelFetch(); }, no: 'PLUS TARD', onNo: () => {} });
  }
})();
setInterval(() => { if (!NOEL_SHOW.length || MO || G.tuto || !['title', 'noelmap', 'career'].includes(G.screen)) return; modal(NOEL_SHOW.shift()); }, 700);
// ---------- « Mon année de grutier » (à partir du 20 décembre) ----------
const NOELW = { cnv: null };
function noelTitle(s) { return s.perfect >= 50 ? 'Légende du Pile-Poil' : s.tons >= 1000 ? 'Titan du béton' : (s.bestStreak || 0) >= 5 ? 'Grutier fidèle' : s.ok >= 100 ? 'Bâtisseur acharné' : s.ok >= 30 ? 'Grutier confirmé' : 'Apprenti prometteur'; }
function noelWrapCanvas() {
  if (NOELW.cnv) return NOELW.cnv; const cv2 = document.createElement('canvas'); cv2.width = 1080; cv2.height = 1920; const s = ST(), S = noelSave(), name = (typeof ACC !== 'undefined' && ACC.name) || playerName() || 'Grutier';
  const reg = ['fr', 'jp', 'eg'].map(r => [r, (regData(r) || {}).maxLevel || 1]).filter(([r, m]) => r === 'fr' || m > 1);
  onCanvas(cv2, () => {
    c.fillStyle = lg(0, 0, 400, 1920, [[0, '#1c2b6e'], [.5, '#0b1438'], [1, '#3a0f2a']]); c.fillRect(0, 0, 1080, 1920);
    seed = 99; for (let i = 0; i < 140; i++) ell(rnd() * 1080, rnd() * 1920, 1 + rnd() * 2.5, 1 + rnd() * 2.5, `rgba(255,255,255,${.2 + rnd() * .5})`);
    txt('PILE POIL', 80, 150, '#ffd447', 40, 900); c.font = '900 40px Inter'; txt('· 2026', 96 + c.measureText('PILE POIL').width, 150, '#fff', 40, 900);
    T('MON ANNÉE', 80, 290, '#fff', 110); T('DE GRUTIER', 80, 400, '#fff', 110); txt('@' + name, 84, 470, '#b9c6ea', 36, 900);
    const box = (y, k, v, sub, col) => { rr(80, y, 920, 210, 30); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); txt(k, 120, y + 56, '#b9c6ea', 28, 900); txt(v, 120, y + 140, col, 72, 900); if (sub) txt(sub, 120, y + 186, '#cdd6f2', 26, 700); };
    const cars = Math.round((s.tons || 0) / 1.2);
    box(540, 'TONNES POSÉES', `${Math.round(s.tons || 0).toLocaleString('fr-FR')} t`, cars > 1 ? `= le poids de ${cars.toLocaleString('fr-FR')} voitures` : '', '#ff4d5e');
    box(775, 'CHANTIERS RÉUSSIS', String(s.ok || 0), `dont ${s.perfect || 0} pile poil parfaits`, '#ffd447');
    box(1010, 'MEILLEURS NIVEAUX', reg.map(([r, m]) => ({ fr: 'France', jp: 'Japon', eg: 'Égypte' }[r] + ' ' + m)).join(' · '), (s.bestStreak || 0) > 1 ? `meilleure série : ${s.bestStreak} jours de suite` : '', '#3cf29b');
    box(1245, 'NOËL 2026', `${noelStars()} ★ · ${Math.round(S.tons || 0).toLocaleString('fr-FR')} t`, S.ville ? `pour le sapin et pour ${S.ville}` : 'pour le sapin de la France', '#4db8ff');
    rr(80, 1500, 920, 200, 30); c.fillStyle = lg(80, 0, 1000, 0, [[0, '#ffd447'], [1, '#ff9a3a']]); c.fill(); txt('MON TITRE DE L\'ANNÉE', 120, 1560, '#2a1000', 30, 900); txt(noelTitle(s), 120, 1650, '#2a1000', 62, 900);
    txt('Fais mieux sur Pile-Poil 🎄', 540, 1810, '#fff', 38, 900, 'center');
  });
  NOELW.cnv = cv2; return cv2;
}
function drawNoelWrap() {
  noelScreenBg(); navBar('noelSub', 'MON ANNÉE'); const cv2 = noelWrapCanvas();
  rr(220, 150, 486, 864, 24); c.save(); c.clip(); c.drawImage(cv2, 220, 150, 486, 864); c.restore();
  T('TA CARTE 2026', 1000, 330, '#ffd447', 64); wrapText('Partage-la en story sur Insta, Snap ou TikTok et défie tes amis de faire mieux en 2027 !', 1000, 400, 820, 40, '#dbe4ff', 30);
  iconBtn('noelWrapShare', 1000, 560, 640, 120, 'gift', 'PARTAGER MA CARTE', PAL.play[0], PAL.play[1], '#052014', 40);
  txt('L\'image est enregistrée si ton téléphone ne propose pas le partage.', 1000, 740, 'rgba(220,230,255,.7)', 22, 700);
}
function noelShareWrap() {
  sfx.click(); const cv2 = noelWrapCanvas();
  cv2.toBlob(b => { if (!b) return; const file = new File([b], 'pile-poil-mon-annee-2026.png', { type: 'image/png' }); ppTrack('noel_wrap'); ppShare({ text: 'Mon année de grutier sur Pile-Poil 🎄 Fais mieux que moi :', file }); }, 'image/png');
}
// ---------- neige partout (palier 25 %) et grue illuminée ----------
drawLevel = (prev => function (lvl) {
  prev(lvl); if (!lvl || lvl.noel || (lvl.C && lvl.C.t === 5)) return;
  if (save.skin === 'illuminee' && lvl.C.crane !== 'crawler') noelJibLights(G.t);
  if (noelActive() && noelPct() >= .25) noelSnow(window.LOWFX ? 50 : 90, G.t, .8);
})(drawLevel);
// ---------- coupe des villes : récompense de la ville gagnante (à partir du 2 janvier) ----------
(function noelChampion() {
  const S = noelSave(), d = noelNow().d; if (!S.ville || S.rew.includes('champ') || d <= NOEL.to || d > '2027-01-31') return;
  setTimeout(async () => { if (!noelSB()) return; try { const st = await noelRpc('noel_status', { p_pid: save.pid }); const top = st && st.villes && st.villes[0]; if (top && top.v === S.ville && top.p > 0) { S.rew.push('champ'); noelGiveItem('sk_champion', `${S.ville} a gagné la Coupe des villes : peinture « Champion de Noël » !`); writeSave(save); } } catch (e) {} }, 4000);
})();
// ---------- sauvegarde entre appareils : on garde le meilleur des deux ----------
mergeSaves = (prev => function (local, remote, base) {
  const m = prev(local, remote, base); const a = (local && local.noel) || {}, b = (remote && remote.noel) || {}; if (!a.lvl && !b.lvl && !a.ville && !b.ville) return m;
  const n = Object.assign({}, b, a); n.lvl = Object.assign({}, b.lvl || {}); Object.entries(a.lvl || {}).forEach(([k, v]) => { n.lvl[k] = Math.max(n.lvl[k] || 0, v); });
  n.rew = [...new Set([...(b.rew || []), ...(a.rew || [])])]; n.ville = b.ville || a.ville; n.tons = Math.max(a.tons || 0, b.tons || 0); n.back = a.back || b.back; n.intro = a.intro || b.intro;
  m.noel = n; return m;
})(mergeSaves);
// ---------- garage : les tenues et peintures d'événement dans leur propre onglet ----------
const noelEvItem = q => !!(q.hw || q.noel);
drawStyle = (prev => function () {
  const skAll = SKINS.slice(), ofAll = OUTFITS.slice(), skEv = skAll.filter(noelEvItem), ofEv = ofAll.filter(noelEvItem);
  if (!GA.skCat && skEv.some(q => q.id === save.skin)) GA.skCat = 'ev'; if (!GA.ofCat && ofEv.some(q => q.id === save.outfit)) GA.ofCat = 'ev';
  const sk0 = GA.skCat, of0 = GA.ofCat; if (sk0 === 'ev') GA.skCat = '__ev'; if (of0 === 'ev') GA.ofCat = '__ev';
  SKINS.length = 0; SKINS.push(...skAll.filter(q => !noelEvItem(q))); OUTFITS.length = 0; OUTFITS.push(...ofAll.filter(q => !noelEvItem(q)));
  try { prev(); } finally { SKINS.length = 0; SKINS.push(...skAll); OUTFITS.length = 0; OUTFITS.push(...ofAll); GA.skCat = sk0; GA.ofCat = of0; }
  const chipEnd = (cats, list, catOf, owned, x) => { c.font = '900 17px Inter'; cats.forEach(([id, label]) => { const items = list.filter(q => !noelEvItem(q) && catOf(q) === id); if (!items.length) return; const n = items.filter(q => owned.includes(q.id)).length; x += c.measureText(`${tr(label)}  ${n}/${items.length}`).width + 40 + 12; }); return x; };
  const evChip = (pre, x, y, items, owned, on) => { const n = items.filter(q => owned.includes(q.id)).length, t = `🎄 ${tr('Événements')}  ${n}/${items.length}`; c.font = '900 17px Inter'; const w = c.measureText(t).width + 40; rr(x, y, w, 40, 20); c.fillStyle = on ? '#ff6b6b' : 'rgba(255,255,255,.08)'; c.fill(); if (!on && hov(x, y, w, 40)) { rr(x, y, w, 40, 20); c.strokeStyle = '#ff6b6b'; c.lineWidth = 2; c.stroke(); } txt(t, x + w / 2, y + 27, on ? '#0b1020' : '#e6eef8', 17, 900, 'center'); G.buttons.push({ id: pre + 'ev', x, y, w, h: 40 }); };
  if (skEv.length) evChip('skc_', chipEnd(SK_CATS, skAll, skCat, save.skins, 420), 207, skEv, save.skins, sk0 === 'ev');
  if (ofEv.length) evChip('ofc_', chipEnd(OF_CATS, ofAll, ofCat, save.outfits, 1000), 740, ofEv, save.outfits, of0 === 'ev');
  if (sk0 === 'ev') skEv.forEach((sk, i) => {
    const st = 257, x = 60 + i * st, y = 262, w = st - 18, h = 150, own = save.skins.includes(sk.id), eq = save.skin === sk.id;
    rr(x, y, w, h, 18); c.fillStyle = eq ? 'rgba(60,242,155,.18)' : 'rgba(12,18,32,.84)'; c.fill(); rr(x, y, w, h, 18); c.strokeStyle = eq ? '#3cf29b' : hov(x, y, w, h) ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.14)'; c.lineWidth = eq ? 4 : 2; c.stroke();
    const sx = x + 30, sy = y + 24; fillR(sx, sy, w - 60, 9, sk.col); fillR(sx, sy + 32, w - 60, 9, sk.col);
    c.strokeStyle = sk.dark; c.lineWidth = 3; c.beginPath(); for (let xx = sx; xx < sx + w - 70; xx += 24) { c.moveTo(xx, sy + 36); c.lineTo(xx + 12, sy + 5); c.lineTo(xx + 24, sy + 36); } c.stroke();
    if (sk.id === 'illuminee') for (let q = 0; q < 7; q++) noelBulb(sx + 8 + q * (w - 76) / 6, sy + 4, NOEL_LC[q % 5], 3, G.t, q);
    rr(x + w / 2 - 22, sy + 48, 44, 16, 4); c.fillStyle = sk.trolley; c.fill(); txt(sk.name, x + w / 2, y + 110, '#fff', 20, 800, 'center');
    if (eq) txt('ÉQUIPÉE', x + w / 2, y + 138, '#3cf29b', 17, 900, 'center'); else if (own) txt('ÉQUIPER', x + w / 2, y + 138, '#9fd6ff', 17, 900, 'center'); else price(x + w / 2 - 40, y + 140, sk.price, false);
    G.buttons.push({ id: 'sk_' + sk.id, x, y, w, h });
  });
  if (of0 === 'ev') ofEv.forEach((o, i) => {
    const x = 1000 + (i % 3) * 280, y = 800 + Math.floor(i / 3) * 96, w = 260, h = 78, own = (save.outfits || []).includes(o.id), eq = save.outfit === o.id;
    rr(x, y, w, h, 16); c.fillStyle = eq ? 'rgba(60,242,155,.18)' : 'rgba(255,255,255,.06)'; c.fill(); rr(x, y, w, h, 16); c.strokeStyle = eq ? '#3cf29b' : 'rgba(255,255,255,.14)'; c.lineWidth = eq ? 3 : 1.5; c.stroke();
    ell(x + 38, y + 30, 18, 12, o.helm); fillR(x + 22, y + 42, 32, 26, o.jacket); fillR(x + 22, y + 52, 32, 5, o.stripe); txt(o.name, x + 72, y + 34, '#fff', 19, 800);
    if (eq) txt('PORTÉE', x + 72, y + 62, '#3cf29b', 16, 900); else if (own) txt('PORTER', x + 72, y + 62, '#9fd6ff', 16, 900); else price(x + 72, y + 64, o.price, false, 17);
    G.buttons.push({ id: 'of_' + o.id, x, y, w, h });
  });
})(drawStyle);
// sécurité : un chantier lancé hors de l'événement (carrière, défi, duel…) n'a jamais le décor de Noël
startLevel = (prev => function (n) { if (G.noelRun && G.mode !== 'noel') { G.noelRun = false; LCACHE.clear(); } return prev.apply(this, arguments); })(startLevel);
// ---------- démarrage ----------
if (noelActive()) setTimeout(() => noelFetch(true), 2500);
Object.assign(EN, { 'NOËL': 'CHRISTMAS', 'LE GRAND CHANTIER DE NOËL': 'THE GREAT CHRISTMAS SITE', 'NOËL À ROUEN': 'CHRISTMAS IN ROUEN', 'Événements': 'Events', 'RÉCOMPENSE DE NOËL': 'CHRISTMAS REWARD', 'PLUS TARD': 'LATER', 'DÉCOUVRIR': 'DISCOVER', 'VOIR L\'ÉVÉNEMENT': 'SEE THE EVENT', 'LE CALENDRIER DES CHANTIERS': 'THE SITE CALENDAR', 'RÉCOMPENSES': 'REWARDS', 'CADEAUX POUR TOUS': 'GIFTS FOR EVERYONE', 'TA PART': 'YOUR SHARE', 'TON ÉQUIPE': 'YOUR TEAM', 'CHOISIS TA VILLE': 'PICK YOUR CITY', 'OFFRE UN CADEAU À UN AMI': 'SEND A GIFT TO A FRIEND', 'ENVOYER LE LIEN': 'SEND THE LINK', 'PARTAGER MA CARTE': 'SHARE MY CARD', 'MON ANNÉE': 'MY YEAR', 'LE SAPIN': 'THE TREE', 'LES VILLES': 'CITIES', 'CADEAU': 'GIFT' });
