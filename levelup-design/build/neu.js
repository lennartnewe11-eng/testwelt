// Drei eigenständige Logos für LEVELup!: Gaming, Arbeit, Mensch. Schreibt logo-neu-*.svg nach ../svg
const fs = require('fs'), path = require('path');
const ot = require('opentype.js');
const { C, svg } = require('./lib');
const OUT = path.join(__dirname, '..', 'svg');
const save = (n, s) => fs.writeFileSync(path.join(OUT, `logo-neu-${n}.svg`), s);
const FF = f => ot.loadSync(path.join(__dirname, 'node_modules/@fontsource', f));
const bungee = FF('bungee/files/bungee-latin-400-normal.woff');
const stencil = FF('saira-stencil-one/files/saira-stencil-one-latin-400-normal.woff');
const barlow = FF('barlow-condensed/files/barlow-condensed-latin-700-normal.woff');
const fredoka = FF('fredoka/files/fredoka-latin-700-normal.woff');

// Text als Pfad; warp(x, y) verformt optional jeden Punkt
function txt(f, str, x, y, size, { track = 0, warp } = {}) {
  const k = size / f.unitsPerEm, gl = f.stringToGlyphs(str);
  let cx = x, d = '';
  const n = v => v.toFixed(1);
  gl.forEach((g, i) => {
    for (const c of g.getPath(cx, y, size).commands) {
      const p = (a, b) => { const [u, v] = warp ? warp(c[a], c[b]) : [c[a], c[b]]; return `${n(u)} ${n(v)}`; };
      d += c.type === 'Z' ? 'Z' : c.type === 'Q' ? `Q${p('x1', 'y1')} ${p('x', 'y')}` : c.type === 'C' ? `C${p('x1', 'y1')} ${p('x2', 'y2')} ${p('x', 'y')}` : c.type + p('x', 'y');
    }
    cx += g.advanceWidth * k + (i < gl.length - 1 ? f.getKerningValue(g, gl[i + 1]) * k + track * size : 0);
  });
  return { d, w: cx - x };
}
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;

// 1 · GAMING: Controller mit Spieltitel ---------------------------------------
function gaming(dark) {
  const W = 1000, H = 800, OL = C.deep, key = dark ? C.white : null;
  // Controller, symmetrisch um x = 500
  const pad = 'M270 300 H730 C850 300 900 370 925 480 C950 590 955 690 880 712 C815 730 780 670 740 610 C725 588 705 580 680 580 H320 C295 580 275 588 260 610 C220 670 185 730 120 712 C45 690 50 590 75 480 C100 370 150 300 270 300 Z';
  const lw = txt(bungee, 'LEVEL', 0, 0, 230, { track: -0.01 }).w, x0 = (W - lw) / 2;
  // Oberkante steigt nach rechts an: der Titel wird Buchstabe für Buchstabe größer
  const base = 338, warp = (x, y) => [x, base - (base - y) * (0.86 + 0.62 * (x - x0) / lw)];
  const level = txt(bungee, 'LEVEL', x0, base, 230, { track: -0.01, warp }).d;
  const uw = txt(bungee, 'UP!', 0, 0, 178).w, up = txt(bungee, 'UP!', 500 - uw / 2 + 4, 535, 178).d;
  const J = 'stroke-linejoin="round"';
  const depth = (d, col, n) => Array.from({ length: n }, (_, i) => P(d, col, `transform="translate(0 ${(i + 1) * 3})"`)).join('');
  let b = `<defs><clipPath id="lv"><path d="${level}"/></clipPath><clipPath id="u"><path d="${up}"/></clipPath><clipPath id="pd"><path d="${pad}"/></clipPath></defs>`;
  if (key) b += P(pad, key, `stroke="${key}" stroke-width="46" ${J}`) + P(level, key, `stroke="${key}" stroke-width="54" ${J}`) + P(level, key, `transform="translate(0 20)" stroke="${key}" stroke-width="54" ${J}`);
  b += P(pad, OL, `stroke="${OL}" stroke-width="26" ${J}`) + P(pad, C.blue);
  b += `<g clip-path="url(#pd)"><path d="${pad}" fill="none" stroke="#6B4BFF" stroke-width="26" transform="translate(0 10)"/><path d="M0 640 H1000 V800 H0 Z" fill="#2400A3"/></g>`;
  // Steuerkreuz und Aktionstasten
  b += `<path d="M188 406 h48 v46 h46 v48 h-46 v46 h-48 v-46 h-46 v-48 h46 Z" fill="${C.white}" stroke="${OL}" stroke-width="14" ${J}/>`;
  [[788, 418, C.gold], [846, 476, C.red], [788, 534, C.tint], [730, 476, C.turq]].forEach(([x, y, c]) => { b += `<circle cx="${x}" cy="${y}" r="29" fill="${c}" stroke="${OL}" stroke-width="13"/>`; });
  // Schriftzug mit Tiefe
  b += P(up, OL, `stroke="${OL}" stroke-width="26" ${J}`) + P(up, C.gold) + `<rect x="250" y="478" width="500" height="80" fill="#FFA800" clip-path="url(#u)"/>`;
  b += P(level, OL, `stroke="${OL}" stroke-width="32" ${J}`) + P(level, OL, `transform="translate(0 20)" stroke="${OL}" stroke-width="32" ${J}`);
  b += depth(level, C.greenDark, 6) + P(level, C.tint) + `<path d="M0 ${base - 62} L1000 ${base - 100} V500 H0 Z" fill="${C.logo}" clip-path="url(#lv)"/>`;
  const t = 'AUSBILDUNGSMESSE WEDEMARK', tl = txt(bungee, t, 0, 0, 34, { track: 0.03 }).w;
  b += P(txt(bungee, t, 500 - tl / 2, 778, 34, { track: 0.03 }).d, dark ? C.white : C.deep);
  return svg(W, H + 10, b, { bg: dark ? C.deep : null });
}

// 2 · ARBEIT: die Wasserwaage (engl. „level"), nach oben angesetzt ------------
function arbeit(dark) {
  const W = 1330, H = 580, ink = C.deep;
  const L = 1240, T = 226, fs = 170;
  let g = `<rect x="0" y="0" width="${L}" height="${T}" rx="10" fill="${C.gold}"/>`;
  g += `<rect x="0" y="0" width="${L}" height="18" rx="8" fill="${C.goldLight}"/><rect x="0" y="${T - 24}" width="${L}" height="24" rx="8" fill="#DDA600"/>`;
  g += [0, L - 36].map(x => `<rect x="${x}" y="-9" width="36" height="${T + 18}" rx="8" fill="${dark ? C.logo : C.green}"/>`).join('');
  const lv = txt(stencil, 'LEVEL', 60, 170, fs), up = txt(stencil, 'up!', 0, 0, fs);
  const ux = L - 36 - 24 - up.w, vx = 60 + lv.w + 26, vw = ux - 26 - vx;
  g += P(lv.d, ink) + P(txt(stencil, 'up!', ux, 156, fs).d, ink);
  // Libelle: die Blase ist über die Marke hinaus nach oben gewandert
  g += `<rect x="${vx}" y="52" width="${vw}" height="116" rx="58" fill="${ink}"/><rect x="${vx + 13}" y="65" width="${vw - 26}" height="90" rx="45" fill="${C.tint}"/>`;
  g += [0.36, 0.56].map(k => `<rect x="${vx + vw * k - 4}" y="65" width="8" height="90" fill="${ink}"/>`).join('');
  g += `<ellipse cx="${vx + vw * 0.755}" cy="104" rx="${vw * 0.145}" ry="25" fill="${C.white}"/>`;
  let b = `<g transform="translate(36 224) rotate(-8)">${g}</g>`;
  const t = 'AUSBILDUNGSMESSE WEDEMARK', s = 76, tw = txt(barlow, t, 0, 0, s, { track: 0.04 }).w;
  b += P(txt(barlow, t, W - 36 - tw, 540, s, { track: 0.04 }).d, dark ? C.white : ink);
  return svg(W, H, b, { bg: dark ? ink : null });
}

// 3 · MENSCH: das V springt als jubelnde Figur aus der Reihe -------------------
function mensch(dark) {
  const s = 300, tr = 0.0, M = 50, base = 500, jump = 92;
  const c1 = dark ? C.white : C.berry, fig = dark ? C.gold : C.peach, c2 = dark ? C.goldLight : C.turq;
  const le = txt(fredoka, 'LE', M, base, s, { track: tr });
  const vx = M + le.w - 2, vw = 210, cx = vx + vw / 2;
  const el = txt(fredoka, 'EL', vx + vw + 2, base, s, { track: tr });
  const R = vx + vw + 2 + el.w - 8, W = R + M, H = 830;
  let b = P(le.d, c1) + P(el.d, c1);
  const y0 = base - 0.7 * s - jump, y1 = base - jump;
  b += `<path d="M${cx - 80} ${y0 + 25} L${cx} ${y1 - 27} L${cx + 80} ${y0 + 25}" fill="none" stroke="${fig}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `<circle cx="${cx}" cy="${y0 + 6}" r="42" fill="${fig}"/>`;
  // Absprung
  b += [[-52, 34, -66], [0, 44, 0], [52, 34, 66]].map(([dx, l, e]) => `<path d="M${cx + dx} ${base - 56 + (dx ? -6 : 0)} L${cx + e} ${base - 56 + l}" stroke="${c2}" stroke-width="18" stroke-linecap="round"/>`).join('');
  const us = 300, uw = txt(fredoka, 'up!', 0, 0, us).w;
  b += P(txt(fredoka, 'up!', R - uw + 10, 742, us).d, c2);
  const room = R - uw - M - 48, k = room / txt(fredoka, 'Ausbildungsmesse', 0, 0, 100).w * 100;
  b += P(txt(fredoka, 'Ausbildungsmesse', M + 14, 742 - k * 1.12, k).d, c1) + P(txt(fredoka, 'Wedemark', M + 14, 742, k).d, c1);
  return svg(Math.round(W), H, `<g transform="translate(0 -60)">${b}</g>`, { bg: dark ? C.berry : null });
}
for (const [n, f] of [['1-gaming', gaming], ['2-arbeit', arbeit], ['3-mensch', mensch]]) { save(n + '-hell', f(false)); save(n + '-dunkel', f(true)); }
