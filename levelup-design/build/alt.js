// Alternative Logo-Konzepte für LEVELup!: schreibt logo-alt-*.svg nach ../svg
const fs = require('fs'), path = require('path');
const { C, T, tw, svg, text, font } = require('./lib');

const OUT = path.join(__dirname, '..', 'svg');
const save = (n, s) => fs.writeFileSync(path.join(OUT, 'logo-alt-' + n + '.svg'), s);
const TAG = 'DIE AUSBILDUNGSMESSE DER WEDEMARK';
function tagline(x, y, w, fill, str = TAG, tracking = 140, anchor = 'start') {
  const s = 100 * w / tw('os700', str, 100, { tracking });
  return T('os700', str, x, y, s, fill, { tracking, anchor });
}
// Text entlang eines Kreises (oben mittig zentriert, im Uhrzeigersinn)
function circleText(fk, str, cx, cy, r, size, fill, { tracking = 0, start = 0, flip = false } = {}) {
  const f = font(fk), glyphs = f.stringToGlyphs(str), k = size / f.unitsPerEm;
  const adv = glyphs.map(g => g.advanceWidth * k + tracking / 1000 * size);
  const total = adv.reduce((a, b) => a + b, 0);
  let s = '', pos = -total / 2;
  glyphs.forEach((g, i) => {
    const mid = pos + adv[i] / 2, ang = start + (flip ? -1 : 1) * mid / r * 180 / Math.PI;
    const d = g.getPath(-g.advanceWidth * k / 2, 0, size).toPathData(2);
    if (d) s += `<path transform="translate(${cx} ${cy}) rotate(${ang.toFixed(2)}) translate(0 ${-r})${flip ? ' rotate(180)' : ''}" fill="${fill}" d="${d}"/>`;
    pos += adv[i];
  });
  return s;
}
const wW = (str, s, fk = 'os800', tr = -20) => tw(fk, str, s, { tracking: tr });

// ---------------------------------------------------------------------------
// 1 · Stufen-Badge: drei Stufen und ein goldenes Dreieck im Waldgrün-Quadrat
// ---------------------------------------------------------------------------
function badge(x, y, S, dark) {
  const k = S / 160, g = b => `<g transform="translate(${x} ${y}) scale(${k})">${b}</g>`;
  return g(`<rect width="160" height="160" rx="36" fill="${dark ? C.forest : C.deep}"/>` +
    `<rect x="26" y="102" width="32" height="32" rx="4" fill="${C.green30}"/>` +
    `<rect x="64" y="78" width="32" height="56" rx="4" fill="${C.logo}"/>` +
    `<rect x="102" y="54" width="32" height="80" rx="4" fill="${C.tint}"/>` +
    `<path d="M118 18 L136 44 L100 44 Z" fill="${C.gold}"/>`);
}
function alt1(dark) {
  const s = 100, pad = 40, S = 150, gap = 34;
  const ink = dark ? C.white : C.deep, acc = dark ? C.tint : C.logo, tag = dark ? C.green30 : C.greenDark;
  const wl = wW('LEVEL', s), wu = wW('up', s), we = wW('!', s);
  const x0 = pad + S + gap, base = pad + 98;
  let b = badge(pad, pad, S, dark);
  b += T('os800', 'LEVEL', x0, base, s, ink, { tracking: -20 }) + T('os800', 'up', x0 + wl + 4, base, s, acc, { tracking: -20 }) + T('os800', '!', x0 + wl + 4 + wu, base, s, C.gold);
  b += tagline(x0 + 3, base + 46, wl + 4 + wu + we - 6, tag);
  return svg(Math.round(x0 + wl + wu + we + pad + 4), pad * 2 + S, b, { bg: dark ? C.deep : null });
}
save('1-stufen-farbig', alt1(false));
save('1-stufen-negativ', alt1(true));

// ---------------------------------------------------------------------------
// 2 · Monogramm: ein „L", dessen Strich zum Pfeil nach oben wird
// ---------------------------------------------------------------------------
function mono(x, y, S, bg, fg, acc) {
  const k = S / 160, g = b => `<g transform="translate(${x} ${y}) scale(${k})">${b}</g>`;
  return g(`<circle cx="80" cy="80" r="80" fill="${bg}"/>` +
    `<path d="M58 54 L58 118 L118 118 L118 98 L80 98 L80 54 Z" fill="${fg}"/>` +
    `<path d="M69 18 L98 58 L40 58 Z" fill="${acc}"/>`);
}
function alt2(dark) {
  const s = 96, pad = 40, S = 220, gap = 36;
  const ink = dark ? C.white : C.deep, acc = dark ? C.tint : C.green;
  const x0 = pad + S + gap, l1 = pad + 98, l2 = l1 + 92;
  let b = mono(pad, pad, S, dark ? C.green : C.green, C.white, C.gold);
  b += T('os800', 'LEVEL', x0, l1, s, ink, { tracking: -25 }) + T('os800', 'up!', x0, l2, s, acc, { tracking: -25 });
  const w = wW('LEVEL', s, 'os800', -25);
  b += `<rect x="${x0 + wW('up!', s, 'os800', -25) + 22}" y="${l2 - 66}" width="${w - wW('up!', s, 'os800', -25) - 22}" height="10" rx="5" fill="${C.gold}"/>`;
  const tx = x0 + wW('up!', s, 'os800', -25) + 22, ts = 16;
  b += T('os700', 'AUSBILDUNGSMESSE', tx, l2 - 20, ts, dark ? C.green30 : C.greenDark, { tracking: 100 });
  b += T('os700', 'WEDEMARK 2027', tx, l2 + 2, ts, dark ? C.green30 : C.greenDark, { tracking: 100 });
  const right = Math.max(x0 + w, tx + tw('os700', 'AUSBILDUNGSMESSE', ts, { tracking: 100 }));
  return svg(Math.round(right + pad), pad * 2 + S, b, { bg: dark ? C.deep : null });
}
save('2-monogramm-farbig', alt2(false));
save('2-monogramm-negativ', alt2(true));

// ---------------------------------------------------------------------------
// 3 · Sprechblase: „up!" spricht, LEVEL steht davor (Gespräche statt Prospekte)
// ---------------------------------------------------------------------------
function alt3(dark) {
  const s = 104, pad = 40;
  const ink = dark ? C.white : C.deep, bubble = dark ? C.tint : C.logo, inUp = dark ? C.deep : C.white;
  const wl = wW('LEVEL', s), wu = wW('up!', s), bx = pad + wl + 18, bw = wu + 56, by = pad, bh = 150;
  const base = by + 108;
  let b = T('os800', 'LEVEL', pad, base, s, ink, { tracking: -20 });
  b += `<path d="M${bx + 26} ${by} H${bx + bw - 26} Q${bx + bw} ${by} ${bx + bw} ${by + 26} V${by + bh - 26} Q${bx + bw} ${by + bh} ${bx + bw - 26} ${by + bh} H${bx + 58} L${bx + 14} ${by + bh + 34} L${bx + 26} ${by + bh} Q${bx} ${by + bh} ${bx} ${by + bh - 26} V${by + 26} Q${bx} ${by} ${bx + 26} ${by} Z" fill="${bubble}"/>`;
  b += T('os800', 'up!', bx + 28, base, s, inUp, { tracking: -20 });
  b += `<circle cx="${bx + bw - 6}" cy="${by + 6}" r="16" fill="${C.turq}"/>`;
  b += tagline(pad + 2, by + bh + 74, bx + bw - pad - 2, dark ? C.green30 : C.greenDark);
  return svg(Math.round(bx + bw + pad + 12), Math.round(by + bh + 74 + pad), b, { bg: dark ? C.deep : null });
}
save('3-sprechblase-farbig', alt3(false));
save('3-sprechblase-negativ', alt3(true));

// ---------------------------------------------------------------------------
// 4 · Handschrift: „up!" in Caveat wie die Zeilen auf zusammenwedemark.de
// ---------------------------------------------------------------------------
function alt4(dark) {
  const s = 100, pad = 40;
  const ink = dark ? C.white : C.deep, hand = dark ? C.tint : C.green, sw = C.gold;
  const wl = wW('LEVEL', s), base = pad + 140;
  let b = T('os800', 'LEVEL', pad, base, s, ink, { tracking: -20 });
  const ux = pad + wl + 10;
  b += `<g transform="rotate(-8 ${ux} ${base})">` + T('cav700', 'up!', ux, base - 6, 168, hand) + `</g>`;
  const uw = tw('cav700', 'up!', 168);
  // Schwung unter dem Schriftzug, steigt rechts neben „up!" nach oben
  const x1 = pad + 4, y1 = base + 40, x2 = ux + uw + 54, y2 = base - 64;
  b += `<path d="M${x1} ${y1} C ${x1 + 320} ${y1 + 40}, ${x2 - 40} ${y1 + 10}, ${x2} ${y2}" fill="none" stroke="${sw}" stroke-width="10" stroke-linecap="round"/>`;
  b += `<path d="M${x2 - 30} ${y2 + 14} L${x2 + 1} ${y2 - 4} L${x2 + 14} ${y2 + 30}" fill="none" stroke="${sw}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ts = 100 * (wl - 4) / tw('os700', 'AUSBILDUNGSMESSE', 100, { tracking: 120 });
  b += T('os700', 'AUSBILDUNGSMESSE', pad + 2, base + 100, ts, dark ? C.green30 : C.greenDark, { tracking: 120 });
  b += T('os700', 'DER WEDEMARK', pad + 2, base + 100 + ts * 1.35, ts, dark ? C.green30 : C.greenDark, { tracking: 120 });
  return svg(Math.round(x2 + pad + 20), Math.round(base + 132 + pad), b, { bg: dark ? C.deep : null });
}
save('4-handschrift-farbig', alt4(false));
save('4-handschrift-negativ', alt4(true));

// ---------------------------------------------------------------------------
// 5 · Emblem: runder Stempel mit Umschrift (Merch, Aufkleber, Social)
// ---------------------------------------------------------------------------
function alt5(dark) {
  const S = 640, c = S / 2;
  const ring = dark ? C.gold : C.deep, ringInk = dark ? C.deep : C.white, inner = dark ? C.deep : C.pastel, ink = dark ? C.white : C.deep;
  let b = `<circle cx="${c}" cy="${c}" r="${c - 8}" fill="${ring}"/><circle cx="${c}" cy="${c}" r="${c - 92}" fill="${inner}"/>`;
  b += `<circle cx="${c}" cy="${c}" r="${c - 104}" fill="none" stroke="${dark ? C.tint : C.logo}" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>`;
  b += circleText('os800', 'AUSBILDUNGSMESSE', c, c, c - 66, 40, ringInk, { tracking: 160 });
  b += circleText('os800', 'WEDEMARK · 2027', c, c, c - 36, 40, ringInk, { tracking: 160, start: 180, flip: true });
  [c + (c - 50), c - (c - 50)].forEach(x => { b += `<circle cx="${x}" cy="${c}" r="9" fill="${dark ? C.tint : C.gold}"/>`; });
  // Mitte: Pfeilspitzen und Schriftzug
  b += `<path d="M${c} ${c - 170} L${c + 54} ${c - 100} L${c - 54} ${c - 100} Z" fill="${dark ? C.tint : C.logo}"/>`;
  b += `<path d="M${c - 54} ${c - 58} L${c} ${c - 92} L${c + 54} ${c - 58} L${c + 54} ${c - 36} L${c} ${c - 70} L${c - 54} ${c - 36} Z" fill="${dark ? C.white : C.greenDark}"/>`;
  const s = 92, wl = wW('LEVEL', s);
  b += T('os800', 'LEVEL', c, c + 50, s, ink, { tracking: -20, anchor: 'middle' });
  b += T('os800', 'up!', c, c + 140, s, dark ? C.tint : C.logo, { tracking: -20, anchor: 'middle' });
  return svg(S, S, b);
}
save('5-emblem-farbig', alt5(false));
save('5-emblem-gold', alt5(true));

// ---------------------------------------------------------------------------
// 6 · Level-Meter: Schriftzug mit ansteigender Pegel-Anzeige
// ---------------------------------------------------------------------------
function alt6(dark) {
  const s = 100, pad = 40;
  const ink = dark ? C.white : C.deep, acc = dark ? C.tint : C.logo;
  const wl = wW('LEVEL', s), wu = wW('up!', s), w = wl + 6 + wu, base = pad + 110;
  let b = T('os800', 'LEVEL', pad, base, s, ink, { tracking: -20 }) + T('os800', 'up!', pad + wl + 6, base, s, acc, { tracking: -20 });
  const n = 9, gap = 8, bw = (w - (n - 1) * gap) / n, by = base + 96;
  const cols = dark ? [C.forest, C.forest, C.greenDark, C.greenDark, C.green, C.green, C.logo, C.tint, C.gold] : [C.green30, C.green30, C.logo, C.logo, C.green, C.green, C.greenDark, C.deep, C.gold];
  for (let i = 0; i < n; i++) { const h = 12 + i * 6; b += `<rect x="${(pad + i * (bw + gap)).toFixed(1)}" y="${by - h}" width="${bw.toFixed(1)}" height="${h}" rx="3" fill="${cols[i]}"/>`; }
  b += tagline(pad + 2, by + 40, w - 4, dark ? C.green30 : C.greenDark);
  return svg(Math.round(pad * 2 + w + 6), Math.round(by + 40 + pad), b, { bg: dark ? C.deep : null });
}
save('6-pegel-farbig', alt6(false));
save('6-pegel-negativ', alt6(true));

console.log('Alt-Logos:', fs.readdirSync(OUT).filter(f => f.startsWith('logo-alt-')).length);
