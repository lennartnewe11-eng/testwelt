// Drei reduzierte Logos in der Formensprache von #zusammenwedemark:
// halbfette Open Sans, wenige Farben, klare Schnittkanten. Schreibt logo-edel-*.svg nach ../svg
const fs = require('fs'), path = require('path');
const { C, text, svg } = require('./lib');
const save = (n, s) => fs.writeFileSync(path.join(__dirname, '..', 'svg', `logo-edel-${n}.svg`), s);
const K = C.deep, Wt = C.white;
const path_ = (d, c) => `<path d="${d}" fill="${c}"/>`;
const Z = 200, TR = -6;                       // Schriftgröße und Laufweite der Wortmarke
const CAP = 0.714 * Z;
const TAG = 'Ausbildungsmesse Wedemark';

// Wortmarke; Unterzeile exakt auf Wortbreite, unterhalb der Unterlänge des „p"
function wortmarke(x, y, c1, c2, cTag) {
  const L = text('os600', 'LEVEL', x, y, Z, { tracking: TR }), u = text('os600', 'up!', x + L.w + 2, y, Z, { tracking: TR });
  const x0 = x + 0.098 * Z, right = x + L.w + 2 + u.w - 0.075 * Z, w = right - x0;
  const s = 100 * w / text('os400', TAG, 0, 0, 100).w;
  return { s: path_(L.d, c1) + path_(u.d, c2) + path_(text('os400', TAG, x0, y + 122, s).d, cTag), right, x0 };
}

// 1 · Steuerkreuz: vier Tasten, die obere hebt ab. Mittelpunkt (0,0), Armlänge 100
function kreuz(c, up) {
  const b = 29, i = 11, r = 7;                // halbe Armbreite, halbe Fuge, Eckradius
  const arm = `M0 ${-i * 1.42} L${-b} ${-b - i * 1.42} V${-100 + r} A${r} ${r} 0 0 1 ${-b + r} -100 H${b - r} A${r} ${r} 0 0 1 ${b} ${-100 + r} V${-b - i * 1.42} Z`;
  return [90, 180, 270].map(a => `<path transform="rotate(${a})" d="${arm}" fill="${c}"/>`).join('') + `<path transform="translate(0 -24)" d="${arm}" fill="${up}"/>`;
}
// 2 · Schraubenschlüssel, zugleich Mensch mit erhobenen Armen. Kopfmitte (0,0)
function schluessel(c, kopf, L = 178) {
  const r = 70, s = 37, h = 20, n = v => v.toFixed(2);
  const yT = -Math.sqrt(r * r - s * s), yh = Math.sqrt(r * r - h * h);
  return `<path d="M${-s} ${n(yT)} A${r} ${r} 0 0 0 ${-h} ${n(yh)} V${L - h} A${h} ${h} 0 0 0 ${h} ${L - h} V${n(yh)} A${r} ${r} 0 0 0 ${s} ${n(yT)} V-4 L0 18 L${-s} -4 Z" fill="${c}"/><circle cx="0" cy="-60" r="27" fill="${kopf}"/>`;
}
// 3 · Kontakte knüpfen: zwei Seiten (Jugendliche, Betriebe) verbinden sich, der Treffpunkt steigt auf.
// Zusammen ein Pfeil nach oben. Höhe 265, Breite 2 * (dx + ru), Mitte unten = (0,0)
const NETZ = { dx: 114, ru: 45, ro: 50, w: 38, fuge: 13, H: 265 };
function kontakt(c1, c2, treff, { dx, ru, ro, w, fuge, H } = NETZ) {
  const yu = -ru, yo = -H + ro, L = Math.hypot(dx, yo - yu), ux = dx / L, uy = (yo - yu) / L, h = w / 2, n = v => v.toFixed(3);
  // Verbindung endet konzentrisch zum oberen Punkt, damit die Fuge überall gleich breit ist
  const R = ro + fuge, t = L - Math.sqrt(R * R - h * h);
  const p = (s, k) => `${n(-dx + ux * s - uy * h * k)} ${n(yu + uy * s + ux * h * k)}`;
  const seite = c => `<path d="M${p(0, 1)} L${p(t, 1)} A${R} ${R} 0 0 1 ${p(t, -1)} L${p(0, -1)} Z" fill="${c}"/><circle cx="${-dx}" cy="${yu}" r="${ru}" fill="${c}"/>`;
  return seite(c1) + `<g transform="scale(-1 1)">${seite(c2)}</g><circle cx="0" cy="${yo}" r="${ro}" fill="${treff}"/>`;
}

function gaming(c, up, tag, bg) {
  const w = wortmarke(312, 212, c, up, tag);
  return svg(Math.round(w.right + 50), 390, `<g transform="translate(168 215.7) scale(1.183)">${kreuz(c, up)}</g>` + w.s, { bg });
}
function arbeit(c, kopf, tag, bg) {
  const w = wortmarke(222, 212, c, c, tag);
  return svg(Math.round(w.right + 50), 390, `<g transform="translate(120 156)">${schluessel(c, kopf)}</g>` + w.s, { bg });
}
function verbinden(c, c2, treff, tag, bg, m2 = c2) {
  const b = NETZ.dx + NETZ.ru, w = wortmarke(50 + 2 * b + 24, 212, c, c2, tag);
  return svg(Math.round(w.right + 50), 390, `<g transform="translate(${50 + b} 334)">${kontakt(c, m2, treff)}</g>` + w.s, { bg });
}
const icon = (bg, body) => svg(512, 512, `<rect width="512" height="512" fill="${bg}"/>${body}`);

save('1-gaming-farbig', gaming(K, C.logo, K));
save('1-gaming-negativ', gaming(Wt, C.tint, C.green30, K));
save('1-gaming-icon', icon(K, `<g transform="translate(256 278) scale(1.45)">${kreuz(Wt, C.tint)}</g>`));
save('2-arbeit-farbig', arbeit(C.greenDark, C.gold, C.greenDark));
save('2-arbeit-negativ', arbeit(Wt, C.gold, C.green30, C.greenDark));
save('2-arbeit-icon', icon(C.greenDark, `<g transform="translate(256 198) scale(1.36)">${schluessel(Wt, C.gold, 172)}</g>`));
save('3-kontakt-farbig', verbinden(C.berry, C.logo, C.gold, C.berry));
save('3-kontakt-negativ', verbinden(Wt, C.gold, C.gold, Wt, C.berry, Wt));
save('3-kontakt-icon', icon(C.berry, `<g transform="translate(256 392) scale(1.04)">${kontakt(Wt, Wt, C.gold)}</g>`));
