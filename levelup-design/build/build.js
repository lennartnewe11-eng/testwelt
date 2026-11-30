// Erzeugt alle SVGs für LEVELup! nach ../svg
const fs = require('fs');
const path = require('path');
const { C, T, tw, svg, arc, text } = require('./lib');

const OUT = path.join(__dirname, '..', 'svg');
fs.mkdirSync(OUT, { recursive: true });
const save = (name, content) => fs.writeFileSync(path.join(OUT, name + '.svg'), content);

// ---------------------------------------------------------------------------
// Signet: offener Ring (wie im zw-Logo) + Dreieck (zw-"Play", nach oben gedreht)
// + zwei Rang-Chevrons. Grundfläche 100 × 106, Ursprung oben links.
// ---------------------------------------------------------------------------
const ICON_W = 100, ICON_H = 106;
const PAL = {
  color: { ring: C.logo, tri: C.logo, ch1: C.greenDark, ch2: C.deep },
  dark: { ring: C.logo, tri: C.tint, ch1: C.white, ch2: C.green30 },
  black: { ring: C.black, tri: C.black, ch1: C.black, ch2: C.black },
  white: { ring: C.white, tri: C.white, ch1: C.white, ch2: C.white },
  onGreen: { ring: C.white, tri: C.white, ch1: C.deep, ch2: C.deep },
};
function icon(x, y, h, p = PAL.color) {
  const k = h / ICON_H;
  return `<g transform="translate(${x} ${y}) scale(${k}) translate(0 8)">` +
    `<path d="${arc(50, 50, 43, -64, -116)}" fill="none" stroke="${p.ring}" stroke-width="8"/>` +
    `<path d="M50 -8 L72 26 L28 26 Z" fill="${p.tri}"/>` +
    `<path d="M28 53 L50 39 L72 53 L72 63 L50 49 L28 63 Z" fill="${p.ch1}"/>` +
    `<path d="M33 71 L50 60 L67 71 L67 80 L50 69 L33 80 Z" fill="${p.ch2}"/>` +
    `</g>`;
}
const iconW = h => h * ICON_W / ICON_H;

// ---------------------------------------------------------------------------
// Wortmarke: "LEVEL" + hochgestelltes "up!" (der Schriftzug steigt selbst ein Level)
// Maße relativ zur Schriftgröße s, Bezug = Grundlinie von LEVEL.
// ---------------------------------------------------------------------------
const TR = -20; // Laufweite in 1/1000 em
const STEP = 0.24; // Stufenhöhe von "up!"
const GAP = 0.025; // Abstand LEVEL ↔ up!
function wordW(s) { return tw('os800', 'LEVEL', s, { tracking: TR }) + s * GAP + tw('os800', 'up!', s, { tracking: TR }); }
function word(x, y, s, dark = C.deep, acc = C.logo) {
  const wL = tw('os800', 'LEVEL', s, { tracking: TR });
  return T('os800', 'LEVEL', x, y, s, dark, { tracking: TR }) +
    T('os800', 'up!', x + wL + s * GAP, y - s * STEP, s, acc, { tracking: TR });
}
// Unterzeile, exakt auf Breite w gesetzt (Blocksatz über die Schriftgröße)
const TAG = 'DIE AUSBILDUNGSMESSE DER WEDEMARK';
function tagline(x, y, w, fill, str = TAG, tracking = 140) {
  const s = 100 * w / tw('os700', str, 100, { tracking });
  return { svg: T('os700', str, x, y, s, fill, { tracking }), size: s };
}

// Farbschemata für Logos
const SCHEME = {
  farbig: { bg: null, dark: C.deep, acc: C.logo, tag: C.greenDark, icon: PAL.color },
  negativ: { bg: C.deep, dark: C.white, acc: C.tint, tag: C.green30, icon: PAL.dark },
  schwarz: { bg: null, dark: C.black, acc: C.black, tag: C.black, icon: PAL.black },
  weiss: { bg: C.black, dark: C.white, acc: C.white, tag: C.white, icon: PAL.white, transparent: true },
  gruen: { bg: C.logo, dark: C.deep, acc: C.white, tag: C.deep, icon: PAL.onGreen },
};

// Logo quer: Signet links, Wortmarke + Unterzeile rechts
function logoQuer(sc, { withTag = true } = {}) {
  const s = 100, pad = 40;
  const ww = wordW(s);
  const ih = withTag ? 150 : 128;
  const iw = iconW(ih);
  const gap = 34;
  const top = -s * (0.714 + STEP) - 8; // Oberkante "up!"
  const bottom = withTag ? 50 : s * 0.02 + 4;
  const contentH = bottom - top;
  const W = pad * 2 + iw + gap + ww, H = pad * 2 + Math.max(contentH, ih);
  const oy = pad + (H - 2 * pad - contentH) / 2 - top; // Grundlinie
  const iy = pad + (H - 2 * pad - ih) / 2;
  let b = icon(pad, iy, ih, sc.icon) + word(pad + iw + gap, oy, s, sc.dark, sc.acc);
  if (withTag) b += tagline(pad + iw + gap + 3, oy + 44, ww - 6, sc.tag).svg;
  return svg(Math.round(W), Math.round(H), b, { bg: sc.transparent ? null : sc.bg });
}
// Logo gestapelt: Signet oben, darunter Wortmarke und Unterzeile
function logoStapel(sc) {
  const s = 100, pad = 50, ww = wordW(s), ih = 190, iw = iconW(ih);
  const W = ww + pad * 2;
  const wy = pad + ih + 36 + s * (0.714 + STEP);
  const H = wy + 50 + pad;
  let b = icon((W - iw) / 2, pad, ih, sc.icon) + word(pad, wy, s, sc.dark, sc.acc);
  b += tagline(pad + 3, wy + 44, ww - 6, sc.tag).svg;
  return svg(Math.round(W), Math.round(H), b, { bg: sc.transparent ? null : sc.bg });
}

for (const [k, sc] of Object.entries(SCHEME)) {
  save(`logo-quer-${k}`, logoQuer(sc));
  save(`logo-gestapelt-${k}`, logoStapel(sc));
}
save('logo-wortmarke-farbig', (() => { const s = 100, ww = wordW(s); return svg(Math.round(ww + 40), Math.round(s * 1.0 + 40), word(20, 20 + s * (0.714 + STEP), s)); })());
save('logo-wortmarke-negativ', (() => { const s = 100, ww = wordW(s); return svg(Math.round(ww + 40), Math.round(s * 1.0 + 40), word(20, 20 + s * (0.714 + STEP), s, C.white, C.tint), { bg: C.deep }); })());

// Signet einzeln + Profilbilder
save('signet-farbig', svg(120, 120, icon(10 + (100 - iconW(100)) / 2, 10, 100)));
save('signet-negativ', svg(120, 120, icon(10 + (100 - iconW(100)) / 2, 10, 100, PAL.dark), { bg: C.deep }));
function avatar(bg, p, r = 0) {
  const S = 1024, h = 600;
  const rect = r ? `<rect width="${S}" height="${S}" rx="${r}" fill="${bg}"/>` : `<rect width="${S}" height="${S}" fill="${bg}"/>`;
  return svg(S, S, rect + icon((S - iconW(h)) / 2, (S - h) / 2 + 10, h, p));
}
save('profilbild-dunkel', avatar(C.deep, PAL.dark));
save('profilbild-gruen', avatar(C.logo, PAL.onGreen));
save('app-icon-dunkel', avatar(C.deep, PAL.dark, 224));
save('favicon', svg(64, 64, `<rect width="64" height="64" rx="14" fill="${C.deep}"/>` +
  `<g transform="translate(9 6) scale(.46) translate(0 8)"><path d="${arc(50, 50, 43, -64, -116)}" fill="none" stroke="${C.logo}" stroke-width="10"/>` +
  `<path d="M50 -8 L74 28 L26 28 Z" fill="${C.tint}"/><path d="M26 54 L50 38 L74 54 L74 68 L50 52 L26 68 Z" fill="${C.white}"/></g>`));

// ---------------------------------------------------------------------------
// Farbstreifen (wie unter den Titelbildern von zusammenwedemark.de)
// ---------------------------------------------------------------------------
const STRIPE = [C.red, C.blue, C.gold, C.turq];
save('farbstreifen', svg(1600, 16, STRIPE.map((c, i) => `<rect x="${i * 400}" width="400" height="16" fill="${c}"/>`).join('')));
// Stufen-Streifen: die vier Farben steigen wie Level an
save('farbstreifen-stufen', svg(1600, 64, STRIPE.map((c, i) => `<rect x="${i * 400}" y="${48 - i * 16}" width="400" height="${16 + i * 16}" fill="${c}"/>`).join('')));

// ---------------------------------------------------------------------------
// Level-Treppe: Wege nach der Schule als Spielstufen
// ---------------------------------------------------------------------------
function treppe(dark = false) {
  const W = 1600, H = 640;
  const steps = [
    ['LEVEL 1', 'Schule', 'Jahrgang 9 bis 13'],
    ['LEVEL 2', 'Praktikum', 'reinschnuppern'],
    ['LEVEL 3', 'Ausbildung', 'oder duales Studium'],
    ['LEVEL 4', 'Berufseinstieg', 'in der Wedemark'],
  ];
  const fills = dark ? [C.forest, C.greenDark, C.green, C.logo] : [C.green30, C.logo, C.green, C.greenDark];
  const ink = dark ? [C.white, C.white, C.white, C.deep] : [C.deep, C.deep, C.white, C.white];
  const sw = 340, gap = 16, x0 = 70, base = 600, h0 = 150, dh = 90;
  let b = '';
  steps.forEach(([lv, t, sub], i) => {
    const x = x0 + i * (sw + gap), h = h0 + i * dh, y = base - h;
    b += `<rect x="${x}" y="${y}" width="${sw}" height="${h}" rx="10" fill="${fills[i]}"/>`;
    b += T('os800', lv, x + 26, y + 46, 24, ink[i], { tracking: 120 });
    b += T('os800', t, x + 24, y + 92, 36, ink[i], { tracking: -10 });
    b += T('os400', sub, x + 26, y + 130, 24, ink[i]);
  });
  // Signet steht auf der obersten Stufe
  const lx = x0 + 3 * (sw + gap), ly = base - h0 - 3 * dh;
  b += icon(lx + sw - iconW(110) - 20, ly - 125, 110, dark ? PAL.dark : PAL.color);
  b += T('cav700', 'Dein nächstes Level wartet!', x0, 110, 84, dark ? C.tint : C.greenDark);
  return svg(W, H, b, { bg: dark ? C.deep : null });
}
save('level-treppe-hell', treppe(false));
save('level-treppe-dunkel', treppe(true));

// ---------------------------------------------------------------------------
// Fortschrittsbalken ("Zukunft lädt …")
// ---------------------------------------------------------------------------
function fortschritt(dark) {
  const W = 1200, H = 220, segs = 10, filled = 8;
  const fg = dark ? C.white : C.deep, track = dark ? C.forest : C.pastel;
  let b = T('os800', 'LEVEL 9', 40, 70, 30, fg, { tracking: 100 });
  b += T('os800', 'LEVEL 10', W - 40, 70, 30, dark ? C.tint : C.greenDark, { tracking: 100, anchor: 'end' });
  b += T('cav700', 'Zukunft lädt …', W / 2, 70, 46, dark ? C.tint : C.green, { anchor: 'middle' });
  b += `<rect x="40" y="100" width="${W - 80}" height="64" rx="32" fill="${track}"/>`;
  const iw = (W - 80 - 16 - (segs - 1) * 8) / segs;
  for (let i = 0; i < filled; i++) {
    const x = 48 + i * (iw + 8);
    const rx = i === 0 ? 24 : 6;
    b += `<rect x="${x}" y="108" width="${iw}" height="48" rx="${rx}" fill="${i === filled - 1 ? (dark ? C.tint : C.logo) : (dark ? C.logo : C.green)}"/>`;
  }
  b += T('os700', '80 %', W - 40, 205, 24, fg, { anchor: 'end' });
  return svg(W, H, b, { bg: dark ? C.deep : null });
}
save('fortschrittsbalken-hell', fortschritt(false));
save('fortschrittsbalken-dunkel', fortschritt(true));

// ---------------------------------------------------------------------------
// Sticker und Badges
// ---------------------------------------------------------------------------
function starburst(cx, cy, r, n = 18, depth = 0.88) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * depth : r;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}
// Save the Date (rund, gold)
save('sticker-save-the-date', svg(600, 600,
  `<circle cx="300" cy="300" r="290" fill="${C.gold}"/><circle cx="300" cy="300" r="262" fill="none" stroke="${C.deep}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>` +
  T('cav700', 'Save the Date', 300, 175, 70, C.deep, { anchor: 'middle' }) +
  T('os800', '04.03.', 300, 300, 128, C.deep, { anchor: 'middle', tracking: -30 }) +
  T('os800', '2027', 300, 390, 84, C.deep, { anchor: 'middle', tracking: -10 }) +
  T('os700', 'SCHULZENTRUM MELLENDORF', 300, 450, 20, C.deep, { anchor: 'middle', tracking: 100 }) +
  icon(300 - iconW(54) / 2, 476, 54, { ring: C.deep, tri: C.deep, ch1: C.deep, ch2: C.deep })));
// +1 Level (Zackenkreis)
save('sticker-plus-1-level', svg(600, 600,
  `<path d="${starburst(300, 300, 290)}" fill="${C.logo}"/><path d="${starburst(300, 300, 290)}" fill="none" stroke="${C.deep}" stroke-width="0" />` +
  `<circle cx="300" cy="300" r="215" fill="${C.deep}"/>` +
  T('os800', '+1', 300, 305, 210, C.tint, { anchor: 'middle', tracking: -40 }) +
  T('os800', 'LEVEL', 300, 400, 76, C.white, { anchor: 'middle', tracking: 60 })));
// Erfolg freigeschaltet (Spiel-Benachrichtigung)
function achievement(title, sub) {
  const W = 1000, H = 220;
  return svg(W, H,
    `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="28" fill="${C.deep}"/>` +
    `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="28" fill="none" stroke="${C.logo}" stroke-width="4"/>` +
    `<circle cx="120" cy="110" r="74" fill="${C.forest}"/>` + icon(120 - iconW(100) / 2, 58, 100, PAL.dark) +
    T('os800', 'ERFOLG FREIGESCHALTET', 230, 82, 26, C.tint, { tracking: 140 }) +
    T('os800', title, 230, 140, 50, C.white, { tracking: -10 }) +
    T('os400', sub, 230, 180, 26, C.green30), { bg: null });
}
save('badge-erfolg-praktikum', achievement('Praktikum gefunden!', 'Neues Level: Praxis erleben'));
save('badge-erfolg-ausbildung', achievement('Ausbildungsplatz klar!', 'Neues Level: Beruf lernen'));
// Sprechblase
save('sticker-sprechblase', svg(720, 400,
  `<path d="M40 30 H680 a30 30 0 0 1 30 30 V260 a30 30 0 0 1 -30 30 H230 L130 370 L150 290 H40 a30 30 0 0 1 -30 -30 V60 a30 30 0 0 1 30 -30Z" fill="${C.logo}"/>` +
  T('os800', 'Bereit fürs', 360, 140, 76, C.deep, { anchor: 'middle', tracking: -20 }) +
  T('os800', 'nächste Level?', 360, 230, 76, C.white, { anchor: 'middle', tracking: -20 })));
// Datum-Chip
function chip(str, bg, fg, file) {
  const s = 34, w = tw('os700', str, s, { tracking: 40 }) + 80;
  save(file, svg(Math.round(w), 80, `<rect width="${Math.round(w)}" height="80" rx="40" fill="${bg}"/>` + T('os700', str, w / 2, 52, s, fg, { anchor: 'middle', tracking: 40 })));
}
chip('Do, 4. März 2027 · Schulzentrum Mellendorf', C.deep, C.white, 'chip-datum-dunkel');
chip('Do, 4. März 2027 · Schulzentrum Mellendorf', C.pastel, C.greenDark, 'chip-datum-hell');
// Wege-Chips (wie die Liste auf der Messe-Seite)
const WEGE = ['Praktikum', 'Ausbildung', 'Duales Studium', 'Studium', 'Werkstudententätigkeit', 'Berufseinstieg'];
(() => {
  let x = 0, y = 0, b = ''; const s = 30, H = 64, maxW = 1100; const rows = [];
  WEGE.forEach((w, i) => {
    const cw = tw('os600', w, s) + 56 + 30;
    if (x + cw > maxW) { x = 0; y += H + 16; }
    const col = [C.logo, C.green30, C.gold, C.turq, C.peach, C.green30][i];
    b += `<rect x="${x}" y="${y}" width="${cw}" height="${H}" rx="32" fill="${C.white}" stroke="${C.green30}" stroke-width="3"/>`;
    b += `<path d="M${x + 22} ${y + 42} L${x + 34} ${y + 22} L${x + 46} ${y + 42} Z" fill="${col === C.green30 ? C.green : col}"/>`;
    b += T('os600', w, x + 58, y + 43, s, C.deep);
    x += cw + 14;
  });
  save('chips-wege', svg(maxW, y + H + 4, `<g transform="translate(2 2)">${b}</g>`));
})();

// ---------------------------------------------------------------------------
// Handschrift-Elemente (Caveat wie auf zusammenwedemark.de)
// ---------------------------------------------------------------------------
function handschrift(str, col, file, arrow = true) {
  const s = 84, w = tw('cav700', str, s);
  const W = Math.round(w + (arrow ? 190 : 40)), H = 150;
  let b = T('cav700', str, 20, 95, s, col);
  if (arrow) b += `<path d="M${w + 40} 110 C ${w + 90} 112, ${w + 140} 90, ${w + 150} 30" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M${w + 126} 46 L${w + 151} 24 L${w + 168} 54" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  save(file, svg(W, H, b));
}
handschrift('Aus der Wedemark in Deine Zukunft', C.green, 'handschrift-zukunft-gruen');
handschrift('Aus der Wedemark in Deine Zukunft', C.tint, 'handschrift-zukunft-hellgruen');
handschrift('#zusammenwedemark', C.green, 'handschrift-hashtag', false);
handschrift('Save the Date: 4. März 2027', C.tint, 'handschrift-save-the-date', false);

// ---------------------------------------------------------------------------
// Muster: Chevrons, nahtlos kachelbar
// ---------------------------------------------------------------------------
function chevronTile(bg, fg, op = 1) {
  const S = 120;
  const ch = (x, y) => `<path d="M${x - 18} ${y + 10} L${x} ${y - 2} L${x + 18} ${y + 10} L${x + 18} ${y + 18} L${x} ${y + 6} L${x - 18} ${y + 18} Z"/>`;
  let p = ch(30, 26) + ch(90, 86);
  // Dreieck als Akzent
  p += `<path d="M90 16 L102 34 L78 34 Z"/><path d="M30 76 L42 94 L18 94 Z"/>`;
  return { S, body: `<rect width="${S}" height="${S}" fill="${bg}"/><g fill="${fg}" opacity="${op}">${p}</g>` };
}
function pattern(file, bg, fg, op, W = 1920, H = 1080) {
  const t = chevronTile(bg, fg, op);
  save(file + '-kachel', svg(t.S, t.S, t.body));
  const tileSvg = `<pattern id="p" width="${t.S}" height="${t.S}" patternUnits="userSpaceOnUse">${t.body}</pattern>`;
  save(file, svg(W, H, `<defs>${tileSvg}</defs><rect width="${W}" height="${H}" fill="url(#p)"/>`));
}
pattern('muster-chevron-hell', C.pastel, C.green30, 1);
pattern('muster-chevron-dunkel', C.deep, C.forest, 1);
pattern('muster-chevron-gruen', C.logo, C.green, 0.55);

// Treppen-Ecke als Gestaltungselement für Folien/Plakate
function ecke(file, cols) {
  const S = 600, n = cols.length, st = S / n;
  let b = '';
  cols.forEach((c, i) => { b += `<rect x="${i * st}" y="${S - (i + 1) * st}" width="${st}" height="${(i + 1) * st}" fill="${c}"/>`; });
  save(file, svg(S, S, b));
}
ecke('treppen-ecke-gruen', [C.green30, C.logo, C.green, C.greenDark, C.deep]);
ecke('treppen-ecke-bunt', [C.red, C.blue, C.gold, C.turq]);

// ---------------------------------------------------------------------------
// Vorlagen: Social Media
// ---------------------------------------------------------------------------
function chevBg(W, H, op = 1) {
  const t = chevronTile(C.deep, C.forest, op);
  return `<defs><pattern id="bgp" width="${t.S}" height="${t.S}" patternUnits="userSpaceOnUse">${t.body}</pattern></defs><rect width="${W}" height="${H}" fill="url(#bgp)"/>`;
}
const stripeAt = (y, W, h = 16) => STRIPE.map((c, i) => `<rect x="${i * W / 4}" y="${y}" width="${W / 4}" height="${h}" fill="${c}"/>`).join('');
function logoInline(x, y, s, sc = SCHEME.negativ) { // y = Grundlinie, Signet links
  const ih = s * 1.5, iw = iconW(ih);
  return icon(x, y - s * 1.08, ih, sc.icon) + word(x + iw + s * 0.34, y, s, sc.dark, sc.acc) +
    tagline(x + iw + s * 0.34 + 3, y + s * 0.44, wordW(s) - 6, sc.tag).svg;
}
// Instagram-Beitrag 1080 × 1080
(() => {
  const W = 1080, H = 1080;
  let b = chevBg(W, H);
  b += `<rect x="0" y="0" width="${W}" height="${H}" fill="${C.deep}" opacity=".55"/>`;
  b += logoInline(90, 250, 108);
  b += T('cav700', 'Save the Date', 90, 470, 92, C.tint);
  b += T('os800', 'Do, 4. März 2027', 90, 590, 104, C.white, { tracking: -25 });
  b += T('os400', 'Schulzentrum Mellendorf · CampusW', 92, 660, 44, C.green30);
  b += T('os600', 'Praktikum · Ausbildung · Duales Studium', 92, 790, 38, C.white);
  b += T('os600', 'Unternehmen aus der Region treffen Dich.', 92, 845, 38, C.white);
  b += `<path d="${starburst(925, 175, 112, 16)}" fill="${C.gold}"/>` +
    T('os800', '+1', 925, 182, 80, C.deep, { anchor: 'middle', tracking: -40 }) + T('os800', 'LEVEL', 925, 222, 28, C.deep, { anchor: 'middle', tracking: 80 });
  b += T('os700', '#zusammenwedemark', 92, 985, 32, C.logo);
  b += stripeAt(H - 20, W, 20);
  save('vorlage-instagram-beitrag', svg(W, H, b, { bg: C.deep }));
})();
// Instagram-Story 1080 × 1920
(() => {
  const W = 1080, H = 1920;
  let b = chevBg(W, H) + `<rect width="${W}" height="${H}" fill="${C.deep}" opacity=".5"/>`;
  const ih = 380; b += icon((W - iconW(ih)) / 2, 230, ih, PAL.dark);
  const s = 150, ww = wordW(s); b += word((W - ww) / 2, 900, s, C.white, C.tint);
  b += tagline((W - ww) / 2 + 4, 966, ww - 8, C.green30).svg;
  b += T('cav700', 'Bereit fürs nächste Level?', W / 2, 1150, 92, C.tint, { anchor: 'middle' });
  b += `<rect x="120" y="1240" width="${W - 240}" height="250" rx="36" fill="${C.white}"/>`;
  b += T('os800', 'Do, 4. März 2027', W / 2, 1350, 84, C.deep, { anchor: 'middle', tracking: -20 });
  b += T('os400', 'Schulzentrum Mellendorf · CampusW', W / 2, 1430, 42, C.greenDark, { anchor: 'middle' });
  b += T('os600', 'Für Schüler:innen der Jahrgänge 9 bis 13', W / 2, 1600, 40, C.white, { anchor: 'middle' });
  b += T('os700', '#zusammenwedemark', W / 2, 1720, 40, C.logo, { anchor: 'middle' });
  b += stripeAt(H - 24, W, 24);
  save('vorlage-instagram-story', svg(W, H, b, { bg: C.deep }));
})();
// Web-Banner / Vorschaubild 1200 × 630
(() => {
  const W = 1200, H = 630;
  let b = `<rect width="${W}" height="${H}" fill="${C.pastel}"/>`;
  // Treppen-Ecke rechts unten
  const cols = [C.green30, C.logo, C.green, C.greenDark, C.deep], st = 74;
  cols.forEach((c, i) => { const h = (i + 1) * st; b += `<rect x="${W - (cols.length - i) * st}" y="${H - 16 - h}" width="${st}" height="${h}" fill="${c}"/>`; });
  b += logoInline(70, 210, 92, SCHEME.farbig);
  b += T('cav700', 'Aus der Wedemark in Deine Zukunft', 72, 360, 62, C.green);
  b += T('os800', 'Do, 4. März 2027', 72, 460, 64, C.deep, { tracking: -20 });
  b += T('os400', 'Schulzentrum Mellendorf · CampusW', 74, 515, 32, C.greenDark);
  b += stripeAt(H - 16, W, 16);
  save('vorlage-web-banner', svg(W, H, b));
})();
// Plakat A-Format (Hochformat, Verhältnis 1:√2) 1240 × 1754
(() => {
  const W = 1240, H = 1754;
  let b = `<rect width="${W}" height="${H}" fill="${C.white}"/>`;
  b += `<rect width="${W}" height="1000" fill="${C.deep}"/>`;
  const t = chevronTile(C.deep, C.forest, 1);
  b += `<defs><pattern id="pp" width="${t.S}" height="${t.S}" patternUnits="userSpaceOnUse">${t.body}</pattern></defs><rect width="${W}" height="1000" fill="url(#pp)" opacity=".7"/>`;
  b += icon((W - iconW(300)) / 2, 120, 300, PAL.dark);
  const s = 170, ww = wordW(s); b += word((W - ww) / 2, 700, s, C.white, C.tint);
  b += tagline((W - ww) / 2 + 4, 776, ww - 8, C.green30).svg;
  b += T('cav700', 'Entdecke, was möglich ist!', W / 2, 900, 84, C.tint, { anchor: 'middle' });
  b += stripeAt(1000, W, 22);
  b += T('os800', 'Donnerstag, 4. März 2027', 100, 1150, 76, C.deep, { tracking: -20 });
  b += T('os400', 'Schulzentrum Mellendorf · CampusW', 102, 1220, 44, C.greenDark);
  let x = 100, y = 1300; const s2 = 32;
  WEGE.forEach((w) => {
    const cw = tw('os600', w, s2) + 60;
    if (x + cw > W - 100) { x = 100; y += 80; }
    b += `<rect x="${x}" y="${y}" width="${cw}" height="62" rx="31" fill="${C.pastel}"/>` + T('os600', w, x + 30, y + 42, s2, C.deep);
    x += cw + 14;
  });
  b += T('os600', 'Für Schüler:innen der Jahrgänge 9 bis 13 aus Realschule,', 100, 1530, 34, C.deep);
  b += T('os600', 'Gesamtschule und Gymnasium.', 100, 1576, 34, C.deep);
  b += T('os400', 'Veranstalter: #zusammenwedemark mit der Gemeinde Wedemark', 100, 1680, 28, C.greenDark);
  b += T('os400', 'und den drei Wedemärker Schulen · zusammenwedemark.de', 100, 1718, 28, C.greenDark);
  [C.green30, C.logo, C.green, C.greenDark].forEach((c, i) => { const st = 60, h = (i + 1) * st; b += `<rect x="${W - (4 - i) * st}" y="${H - h}" width="${st}" height="${h}" fill="${c}"/>`; });
  save('vorlage-plakat', svg(W, H, b));
})();

console.log('SVGs:', fs.readdirSync(OUT).length);
