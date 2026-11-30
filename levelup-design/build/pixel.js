// Pixel-/Game-Erweiterung für LEVELup!: schreibt pixel-*.svg nach ../svg
const fs = require('fs'), path = require('path');
const { C, svg, T } = require('./lib');
const { G, X, ptext, ptextW, pbox } = require('./pixel-lib');
const { ICONS } = require('./pixel-icons');

const OUT = path.join(__dirname, '..', 'svg');
fs.mkdirSync(OUT, { recursive: true });
const save = (n, s) => fs.writeFileSync(path.join(OUT, 'pixel-' + n + '.svg'), s);
const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const crisp = s => `<g shape-rendering="crispEdges">${s}</g>`;

// ---------------------------------------------------------------------------
// Icons einzeln (144 px) + Übersicht
// ---------------------------------------------------------------------------
const icon = (k, px, x, y) => ICONS[k].draw().svg(px, x, y);
for (const k of Object.keys(ICONS)) save('icon-' + k, svg(144, 144, icon(k, 8, 0, 0)));
(() => {
  const keys = Object.keys(ICONS), cols = 7, cw = 224, ch = 220, W = cols * cw + 40, rows = Math.ceil(keys.length / cols), H = rows * ch + 150;
  let b = ptext('LEVELUP! ITEMS', 40, 40, 6, X.T, { shadow: { dx: 1, dy: 1, c: X.K } });
  keys.forEach((k, i) => {
    const x = 20 + (i % cols) * cw, y = 120 + Math.floor(i / cols) * ch;
    b += pbox(x + 10, y, cw - 20, ch - 20, 6, X.F, X.K) + icon(k, 7, x + (cw - 126) / 2, y + 16);
    b += ptext(ICONS[k].name.toUpperCase(), x + cw / 2, y + 160, 3, X.P, { anchor: 'middle' });
  });
  save('icons-uebersicht', svg(W, H, b, { bg: C.deep }));
})();

// ---------------------------------------------------------------------------
// Pixel-Signet (Ring, Dreieck, Chevrons auf 24 × 25 Raster)
// ---------------------------------------------------------------------------
function signetGrid(p = { ring: X.L, tri: X.T, ch1: X.D, ch2: X.K }) {
  const g = new G(24, 25), cx = 12, cy = 13.5;
  g.fill((x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(x - cx, cy - y) * 180 / Math.PI; return d >= 8.8 && d <= 11 && Math.abs(a) > 34; }, p.ring);
  const span = (y, ...r) => { for (let i = 0; i < r.length; i += 2) for (let x = r[i]; x <= r[i + 1]; x++) g.set(x, y, span.c); };
  span.c = p.tri; [[11, 12], [10, 13], [9, 14], [8, 15], [7, 16], [6, 17]].forEach((r, y) => span(y, ...r));
  span.c = p.ch1; span(9, 11, 12); span(10, 10, 13); span(11, 9, 14); span(12, 8, 10, 13, 15); span(13, 7, 9, 14, 16); span(14, 6, 8, 15, 17);
  span.c = p.ch2; span(16, 11, 12); span(17, 10, 13); span(18, 9, 14); span(19, 8, 10, 13, 15); span(20, 7, 9, 14, 16);
  return g;
}
save('signet', svg(24 * 8, 25 * 8, signetGrid().svg(8)));
save('signet-negativ', svg(24 * 8 + 64, 25 * 8 + 64, signetGrid({ ring: X.L, tri: X.T, ch1: X.W, ch2: X.P }).svg(8, 32, 32), { bg: C.deep }));
save('signet-sticker', (() => { const g = signetGrid().pad(3).outline(X.K).outline(X.W).outline(X.W); return svg(g.w * 8, g.h * 8, g.svg(8)); })());

// ---------------------------------------------------------------------------
// Pixel-Logo: LEVEL + eine Stufe höher UP! (wie das Hauptlogo)
// ---------------------------------------------------------------------------
function pixelLogo(dark) {
  const px = 10, step = 2 * px;
  const level = dark ? X.W : X.K, up = dark ? X.T : X.L, sh = dark ? X.D : X.P;
  const sg = signetGrid(dark ? { ring: X.L, tri: X.T, ch1: X.W, ch2: X.P } : undefined), sp = 6;
  const pad = 40, sw = sg.w * sp, sh2 = sg.h * sp, gap = 36;
  const wl = ptextW('LEVEL', px), wu = ptextW('UP!', px);
  const tx = pad + sw + gap, top = pad + (sh2 - (7 * px + step + 30)) / 2;
  const base = top + step; // Oberkante LEVEL
  let b = sg.svg(sp, pad, pad);
  b += ptext('LEVEL', tx, base, px, level, { shadow: { dx: 1, dy: 1, c: sh } });
  b += ptext('UP!', tx + wl + 2 * px, base - step, px, up, { shadow: { dx: 1, dy: 1, c: sh } });
  const tw = wl + 2 * px + wu;
  b += ptext('DIE AUSBILDUNGSMESSE DER WEDEMARK', tx + tw / 2, base + 8 * px + 14, 2, dark ? X.P : X.D, { anchor: 'middle' });
  return svg(Math.round(tx + tw + 10 + pad), Math.round(sh2 + 2 * pad), b, { bg: dark ? C.deep : null });
}
save('logo-hell', pixelLogo(false));
save('logo-dunkel', pixelLogo(true));

// ---------------------------------------------------------------------------
// HUD-Leiste: Level, Leben, XP-Balken, Münzen
// ---------------------------------------------------------------------------
(() => {
  const W = 1200, H = 150, b6 = 6;
  let b = pbox(0, 0, W, H, b6, X.K, X.W) + pbox(b6 * 2, b6 * 2, W - b6 * 4, H - b6 * 4, b6, X.K, X.K);
  b += ptext('LVL', 40, 44, 4, X.P) + ptext('09', 40, 80, 6, X.T, { shadow: { dx: 1, dy: 1, c: X.D } });
  [0, 1, 2].forEach(i => { b += icon('herz', 3, 150 + i * 60, 46); });
  b += ptext('XP', 360, 58, 5, X.Y, { shadow: { dx: 1, dy: 1, c: X.o } });
  const bx = 430, bw = 450, by = 52, bh = 44;
  b += crisp(R(bx, by, bw, bh, X.W) + R(bx + 6, by + 6, bw - 12, bh - 12, X.F));
  const segs = 10, gw = (bw - 12 - (segs + 1) * 4) / segs;
  for (let i = 0; i < 8; i++) b += crisp(R(bx + 10 + i * (gw + 4), by + 10, gw, bh - 20, i === 7 ? X.T : X.L) + R(bx + 10 + i * (gw + 4), by + 10, gw, 4, i === 7 ? X.W : X.T));
  b += ptext('800/1000', bx + bw / 2, by + bh + 14, 2, X.P, { anchor: 'middle' });
  b += icon('muenze', 3, 930, 46) + ptext('X30', 995, 62, 5, X.W);
  b += icon('stern', 3, 1100, 46);
  save('hud', svg(W, H, b));
})();

// ---------------------------------------------------------------------------
// Dialogboxen (Rollenspiel-Stil)
// ---------------------------------------------------------------------------
function dialog(name, title, lines, ic, col = X.Y) {
  const W = 1000, H = 300, b6 = 6;
  let b = pbox(0, 0, W, H, b6, X.W, X.W) + pbox(b6 * 2, b6 * 2, W - b6 * 4, H - b6 * 4, b6, X.K, X.K);
  b += pbox(40, 40, 170, 170, 6, X.F, X.L) + icon(ic, 7, 40 + (170 - 126) / 2, 40 + (170 - 126) / 2);
  b += ptext(title, 250, 52, 6, col, { shadow: { dx: 1, dy: 1, c: X.D } });
  lines.forEach((l, i) => { b += ptext(l, 250, 130 + i * 50, 4, X.W); });
  b += crisp(R(930, 240, 24, 6, X.T) + R(936, 246, 12, 6, X.T) + R(939, 252, 6, 6, X.T));
  save('dialog-' + name, svg(W, H, b));
}
dialog('quest', 'NEUE QUEST!', ['FINDE DEIN PRAKTIKUM', 'AUF DER LEVELUP!', 'BELOHNUNG: +500 XP'], 'quest');
dialog('erfolg', 'ERFOLG!', ['ERSTES GESPRÄCH GEFÜHRT', 'NEUES LEVEL: AUSBILDUNG', 'BELOHNUNG: +1 LEVEL'], 'pokal', X.T);
dialog('item', 'ITEM GEFUNDEN!', ['SCHLÜSSEL ZUR ZUKUNFT', 'ÖFFNET: PRAKTIKUM,', 'AUSBILDUNG, STUDIUM'], 'schluessel');

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------
function button(name, label, base = X.L, light = X.T, dark = X.D, ink = X.W, inkSh = X.D) {
  const px = 6, tw = ptextW(label, px), W = tw + 120, H = 120, b6 = 6;
  let b = pbox(0, 0, W, H, b6, X.K, X.K);
  b += pbox(b6, b6, W - 2 * b6, H - 2 * b6 - 12, b6, base, base);
  b += crisp(R(b6 * 3, b6 * 2, W - b6 * 6, b6, light) + R(b6 * 2, b6 * 3, b6, H - b6 * 7 - 12, light));
  b += crisp(R(b6 * 2, H - b6 * 3 - 6, W - b6 * 4, 12, dark));
  b += ptext(label, W / 2, 34, px, ink, { anchor: 'middle', shadow: { dx: 1, dy: 1, c: inkSh } });
  save('button-' + name, svg(W, H, b));
}
button('start', '> DRÜCKE START');
button('los', "LOS GEHT'S!", X.Y, X.y, X.o, X.K, X.y);
button('weiter', 'WEITER >', X.C, X.c, X.cd, X.K, X.c);
button('anmelden', 'STAND BUCHEN', X.M, '#C640B4', '#5E0054');

// ---------------------------------------------------------------------------
// LEVEL UP! Pop-up mit Funkeln
// ---------------------------------------------------------------------------
function sparkle(x, y, p, c) { // Plus-Funkeln
  return crisp(R(x - p / 2, y - 2.5 * p, p, 5 * p, c) + R(x - 2.5 * p, y - p / 2, 5 * p, p, c) + R(x - p / 2, y - p / 2, p, p, X.W));
}
(() => {
  const W = 1100, H = 420, px = 16, step = 2 * px;
  const wl = ptextW('LEVEL', px), wu = ptextW('UP!', px), tw = wl + 2 * px + wu, x0 = (W - tw) / 2, y0 = 150;
  let b = '';
  b += ptext('LEVEL', x0, y0, px, X.W, { shadow: { dx: 1, dy: 1, c: X.K } });
  b += ptext('UP!', x0 + wl + 2 * px, y0 - step, px, X.T, { shadow: { dx: 1, dy: 1, c: X.K } });
  [[120, 90, 10, X.Y], [980, 70, 12, X.T], [1030, 300, 8, X.Y], [70, 320, 8, X.T], [520, 40, 6, X.W], [860, 380, 6, X.W], [250, 380, 10, X.Y]].forEach(([x, y, p, c]) => { b += sparkle(x, y, p, c); });
  b += ptext('+1 LEVEL FREIGESCHALTET', W / 2, y0 + 7 * px + 50, 5, X.Y, { anchor: 'middle', shadow: { dx: 1, dy: 1, c: X.K } });
  save('levelup-popup', svg(W, H, b));
})();

// ---------------------------------------------------------------------------
// Weiterspielen? (Save the Date im Game-Look)
// ---------------------------------------------------------------------------
(() => {
  const W = 1080, H = 640;
  let b = ptext('WEITERSPIELEN?', W / 2, 90, 9, X.W, { anchor: 'middle', shadow: { dx: 1, dy: 1, c: X.D } });
  b += ptext('04.03.2027', W / 2, 230, 16, X.Y, { anchor: 'middle', shadow: { dx: 1, dy: 1, c: X.o } });
  b += ptext('SCHULZENTRUM MELLENDORF', W / 2, 380, 4, X.P, { anchor: 'middle' });
  b += ptext('> JA', 330, 480, 7, X.T) + ptext('NEIN', 620, 480, 7, X.D);
  b += crisp(R(0, H - 16, W / 4, 16, C.red) + R(W / 4, H - 16, W / 4, 16, C.blue) + R(W / 2, H - 16, W / 4, 16, C.gold) + R(3 * W / 4, H - 16, W / 4, 16, C.turq));
  save('weiterspielen', svg(W, H, b, { bg: C.deep }));
})();

// ---------------------------------------------------------------------------
// Figuren (Spieler:innen) 12 × 16
// ---------------------------------------------------------------------------
const FIG = [
  '...NNNNNN...', '..NNNNNNNN..', '..NHHHHHHN..', '..HHEHHEHH..', '..HHHHHHHH..', '...HHmmHH...', '....HHHH....',
  '..SSSSSSSS..', '.SSSSTTSSSS.', '.SSSTTTTSSS.', '.HSSSSSSSSH.', '..PPPPPPPP..', '..PPP..PPP..', '..PPP..PPP..', '..QQQ..QQQ..',
];
const FIGV = [
  { n: 'gruen', N: '#5A3A1E', H: '#F1C29B', m: '#C98E64', S: X.L, T: X.T, P: X.F },
  { n: 'tuerkis', N: '#2B2118', H: '#B9784C', m: '#8C5432', S: X.C, T: X.c, P: X.B },
  { n: 'gold', N: '#E2B84E', H: '#F7D7BC', m: '#D9A07C', S: X.Y, T: X.y, P: X.D },
  { n: 'beere', N: '#7A2E12', H: '#8D5A3B', m: '#6A3F27', S: X.M, T: '#C640B4', P: X.F },
];
function figure(v, helm) {
  const g = new G(12, 16).rows(FIG, { N: v.N, H: v.H, E: X.K, m: v.m, S: v.S, T: v.T, P: v.P, Q: X.K });
  g.shade(v.S, null, null);
  if (helm) g.rows(['..YYYYYYYY..', '.YYYYYYYYYY.'], { Y: X.Y }, 0, 0).set(1, 1, X.Y).rows(['...yyy......'], { y: X.y }, 0, 0);
  return g.pad(1).outline(X.K);
}
FIGV.forEach((v, i) => save(`figur-${i + 1}-${v.n}`, (() => { const g = figure(v); return svg(g.w * 10, g.h * 10, g.svg(10)); })()));
save('figur-5-helm', (() => { const g = figure(FIGV[0], true); return svg(g.w * 10, g.h * 10, g.svg(10)); })());
// Gruppe auf Treppe
(() => {
  const W = 1200, H = 560, st = [0, 1, 2, 3];
  let b = '';
  const cols = [X.P, X.L, X.G, X.D];
  st.forEach(i => {
    const x = 60 + i * 270, h = 80 + i * 70, y = H - h;
    b += crisp(R(x, y, 260, h, cols[i]) + R(x, y, 260, 10, i < 1 ? X.A : X.T));
    const g = i === 3 ? figure(FIGV[0], true) : figure(FIGV[[2, 1, 3][i]]);
    b += g.svg(9, x + 130 - g.w * 4.5, y - g.h * 9);
    b += ptext('LVL ' + (i + 1), x + 20, y + 30, 4, i < 2 ? X.K : X.W);
  });
  b += sparkle(1110, 60, 8, X.Y) + sparkle(1040, 120, 5, X.T);
  save('figuren-treppe', svg(W, H, b));
})();

// ---------------------------------------------------------------------------
// Sticker mit Pixelkante: +100 XP, NEU!, GG
// ---------------------------------------------------------------------------
function pixelSticker(name, label, fill, ink, sub) {
  const px = 8, tw = ptextW(label, px), W = Math.max(tw + 100, 260), H = sub ? 190 : 150;
  let b = pbox(0, 0, W, H, 10, X.W, X.W) + pbox(10, 10, W - 20, H - 20, 10, fill, X.K) + pbox(20, 20, W - 40, H - 40, 8, fill, fill);
  b += ptext(label, W / 2, 48, px, ink, { anchor: 'middle', shadow: { dx: 1, dy: 1, c: X.K } });
  if (sub) b += ptext(sub, W / 2, 126, 3, ink, { anchor: 'middle' });
  save('sticker-' + name, svg(W, H, b));
}
pixelSticker('xp', '+100 XP', X.Y, X.W, 'FÜR JEDES GESPRÄCH');
pixelSticker('neu', 'NEU!', X.R, X.W);
pixelSticker('bonus', 'BONUS', X.M, X.W, 'PRAKTIKUM FREI');
pixelSticker('bereit', 'BEREIT?', X.L, X.W, 'SPIELER 1');

// ---------------------------------------------------------------------------
// Cursor
// ---------------------------------------------------------------------------
const CUR = ['K..........', 'KK.........', 'KWK........', 'KWWK.......', 'KWWWK......', 'KWWWWK.....', 'KWWWWWK....', 'KWWWWWWK...', 'KWWWWWWWK..', 'KWWWWWWWWK.', 'KWWWWWKKKKK', 'KWWKWWK....', 'KWK.KWWK...', 'KK..KWWK...', 'K....KWWK..', '.....KWWK..', '......KK...'];
save('cursor-pfeil', (() => { const g = new G(11, 17).rows(CUR, { K: X.K, W: X.W }); return svg(g.w * 8, g.h * 8, g.svg(8)); })());
const HAND = ['....KK.......', '...KWWK......', '...KWWK......', '...KWWK......', '...KWWKKK....', '...KWWKWWKKK.', '.KKKWWKWWKWWK', 'KWWKWWWWWKWWK', 'KWWWWWWWWWWWK', '.KWWWWWWWWWWK', '.KWWWWWWWWWWK', '..KWWWWWWWWK.', '..KWWWWWWWWK.', '...KWWWWWWK..', '...KKKKKKKK..'];
save('cursor-hand', (() => { const g = new G(13, 15).rows(HAND, { K: X.K, W: X.W }); return svg(g.w * 8, g.h * 8, g.svg(8)); })());

// ---------------------------------------------------------------------------
// Flächen: Dither-Verlauf, Rahmen, Trenner, Konfetti
// ---------------------------------------------------------------------------
(() => {
  const W = 1920, H = 360, p = 12, cols = W / p, rows = H / p;
  const steps = [X.K, X.F, X.D, X.G, X.L];
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const g = new G(cols, rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = y / (rows - 1) * (steps.length - 1), i = Math.floor(t), f = t - i;
    g.set(x, y, f * 16 > bayer[y % 4][x % 4] + 0.5 ? steps[Math.min(i + 1, steps.length - 1)] : steps[i]);
  }
  save('verlauf-dither', svg(W, H, g.svg(p)));
})();
(() => { // Fotorahmen mit Pixelecken
  const S = 1080, p = 12, n = S / p, g = new G(n, n);
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { g.set(i, j, X.L); g.set(i, n - 1 - j, X.L); g.set(j, i, X.L); g.set(n - 1 - j, i, X.L); }
  for (let i = 4; i < n - 4; i++) { g.set(i, 4, X.K); g.set(i, n - 5, X.K); g.set(4, i, X.K); g.set(n - 5, i, X.K); }
  const corner = ['TTTTTTTT', 'TTTTTT..', 'TTTT....', 'TTT.....', 'TT......', 'TT......', 'T.......', 'T.......'];
  const put = (fx, fy) => corner.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'T') g.set(fx ? n - 1 - (x + 5) : x + 5, fy ? n - 1 - (y + 5) : y + 5, X.T); }));
  put(0, 0); put(1, 0); put(0, 1); put(1, 1);
  let b = g.svg(p);
  b += pbox(S - 420, S - 120, 380, 84, 6, X.K, X.L) + ptext('LEVELUP! 2027', S - 230, S - 92, 4, X.W, { anchor: 'middle' });
  save('fotorahmen', svg(S, S, b));
})();
(() => { // Trenner aus Pixel-Pfeilen
  const W = 1600, H = 48, p = 6;
  const a = ['..LL..', '.LLLL.', 'LLLLLL', '..LL..', '..LL..', '..LL..'];
  let b = '';
  for (let i = 0; i < W / 60; i++) { const g = new G(6, 6).rows(a, { L: i % 4 === 3 ? X.T : X.L }); b += g.svg(p, i * 60 + 12, 6); }
  save('trenner-pfeile', svg(W, H, b));
})();
(() => { // Pixel-Konfetti (kachelbar 240 × 240)
  const S = 240, p = 8; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cols = [X.L, X.T, X.Y, X.C, X.M, X.R, X.W];
  let b = '';
  for (let i = 0; i < 26; i++) { const x = Math.floor(rnd() * (S / p)) * p, y = Math.floor(rnd() * (S / p)) * p, c = cols[i % cols.length]; b += rnd() > 0.7 ? sparkle(x + 2 * p, y + 2 * p, p / 2, c) : R(x, y, p, p, c); }
  save('konfetti-kachel', svg(S, S, crisp(b), { bg: C.deep }));
  save('konfetti', svg(1920, 1080, `<defs><pattern id="k" width="${S}" height="${S}" patternUnits="userSpaceOnUse"><rect width="${S}" height="${S}" fill="${C.deep}"/>${crisp(b)}</pattern></defs><rect width="1920" height="1080" fill="url(#k)"/>`));
})();

// ---------------------------------------------------------------------------
// Vorlagen: Instagram-Beitrag und Story im Pixel-Look
// ---------------------------------------------------------------------------
function dither(W, y0, h, p = 12) {
  const cols = W / p, rows = Math.round(h / p), steps = [X.K, X.F, X.D, X.G], bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const g = new G(cols, rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = y / (rows - 1) * (steps.length - 1), i = Math.floor(t), f = t - i;
    g.set(x, y, f * 16 > bayer[y % 4][x % 4] + 0.5 ? steps[Math.min(i + 1, steps.length - 1)] : steps[i]);
  }
  return g.svg(p, 0, y0);
}
(() => {
  const W = 1080, H = 1080;
  let b = dither(W, 600, 480);
  b += ptext('SPIELER 1', 70, 80, 6, X.P) + ptext('BEREIT?', 70, 140, 14, X.W, { shadow: { dx: 1, dy: 1, c: X.D } });
  const sg = signetGrid({ ring: X.L, tri: X.T, ch1: X.W, ch2: X.P }); b += sg.svg(7, W - 70 - sg.w * 7, 70);
  b += ptext('LEVEL', 70, 330, 9, X.W, { shadow: { dx: 1, dy: 1, c: X.D } }) + ptext('UP!', 70 + ptextW('LEVEL', 9) + 18, 312, 9, X.T, { shadow: { dx: 1, dy: 1, c: X.D } });
  b += ptext('DIE AUSBILDUNGSMESSE DER WEDEMARK', 72, 412, 3, X.P);
  b += ptext('04.03.2027', 70, 470, 8, X.Y, { shadow: { dx: 1, dy: 1, c: X.o } });
  b += ptext('SCHULZENTRUM MELLENDORF', 72, 548, 3, X.W);
  // Figuren und Items
  [[0, 160], [1, 420], [2, 680]].forEach(([vi, x]) => { const g = figure(FIGV[[0, 1, 2][vi]], vi === 2); b += g.svg(12, x, 1000 - g.h * 12); });
  b += icon('quest', 6, 196, 610) + icon('stern', 5, 470, 640) + icon('pokal', 5, 735, 640);
  b += sparkle(950, 700, 8, X.Y) + sparkle(110, 760, 6, X.T);
  b += crisp(R(0, H - 20, W / 4, 20, C.red) + R(W / 4, H - 20, W / 4, 20, C.blue) + R(W / 2, H - 20, W / 4, 20, C.gold) + R(3 * W / 4, H - 20, W / 4, 20, C.turq));
  save('vorlage-instagram', svg(W, H, b, { bg: C.deep }));
})();
(() => {
  const W = 1080, H = 1920;
  let b = dither(W, 1200, 720);
  const sg = signetGrid({ ring: X.L, tri: X.T, ch1: X.W, ch2: X.P }); b += sg.svg(12, (W - sg.w * 12) / 2, 140);
  const px = 14, wl = ptextW('LEVEL', px), wu = ptextW('UP!', px), tw = wl + 2 * px + wu, x0 = (W - tw) / 2;
  b += ptext('LEVEL', x0, 560, px, X.W, { shadow: { dx: 1, dy: 1, c: X.D } }) + ptext('UP!', x0 + wl + 2 * px, 532, px, X.T, { shadow: { dx: 1, dy: 1, c: X.D } });
  b += ptext('DIE AUSBILDUNGSMESSE DER WEDEMARK', W / 2, 700, 4, X.P, { anchor: 'middle' });
  b += pbox(110, 800, W - 220, 300, 8, X.K, X.W);
  b += ptext('NEUE QUEST!', W / 2, 850, 7, X.Y, { anchor: 'middle', shadow: { dx: 1, dy: 1, c: X.o } });
  b += ptext('04.03.2027', W / 2, 950, 9, X.W, { anchor: 'middle' });
  b += ptext('SCHULZENTRUM MELLENDORF', W / 2, 1040, 4, X.P, { anchor: 'middle' });
  [[1, 200], [0, 460], [3, 720]].forEach(([vi, x]) => { const g = figure(FIGV[vi], vi === 0); b += g.svg(13, x, 1700 - g.h * 13); });
  b += ptext('> DRÜCKE START', W / 2, 1780, 6, X.W, { anchor: 'middle' });
  b += crisp(R(0, H - 24, W / 4, 24, C.red) + R(W / 4, H - 24, W / 4, 24, C.blue) + R(W / 2, H - 24, W / 4, 24, C.gold) + R(3 * W / 4, H - 24, W / 4, 24, C.turq));
  save('vorlage-story', svg(W, H, b, { bg: C.deep }));
})();

console.log('Pixel-SVGs:', fs.readdirSync(OUT).filter(f => f.startsWith('pixel-')).length);
