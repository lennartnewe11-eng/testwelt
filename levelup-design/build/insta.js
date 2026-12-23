// Instagram-Post (1080 × 1350): Abstimmung über vier Logos. Schreibt post-logo-abstimmung.svg nach ../svg
const fs = require('fs'), path = require('path');
const { C, T, tw, svg } = require('./lib');
const DIR = path.join(__dirname, '..', 'svg');
const M = 60, W = 1080, H = 1350;

// SVG-Datei in einen Kasten einpassen und zentrieren (ax: 0 links, .5 Mitte)
function bild(file, x, y, w, h, ax = 0.5) {
  const s = fs.readFileSync(file, 'utf8'), [, vw, vh] = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
  const k = Math.min(w / vw, h / vh), body = s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
  return `<g transform="translate(${(x + (w - vw * k) * ax).toFixed(2)} ${(y + (h - vh * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})">${body}</g>`;
}
const fit = (f, t, w, max) => Math.min(max, 100 * w / tw(f, t, 100));

// Letzter Wert: sichtbare Fläche der Motive [x0, y0, x1, y1], damit alle vier exakt gleich breit stehen
const logos = [
  ['logo-quer-farbig', C.red, C.white, [45.9, 41.7, 658.9, 188.6]],
  ['logo-quer-schwarz', C.blue, C.white, [45.9, 41.7, 658.9, 188.6]],
  ['logo-edel-1-gaming-farbig', C.gold, C.deep, [49.7, 69, 1165.4, 348.3]],
  ['logo-edel-2-arbeit-farbig', C.turq, C.deep, [50, 69, 1075.4, 348.3]],
];
const inhalt = f => { const s = fs.readFileSync(path.join(DIR, f + '.svg'), 'utf8'); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); };
const gap = 28, cw = (W - 2 * M - gap) / 2, ch = 324, y0 = 374;
let b = T('cav700', 'Deine Meinung zählt!', M, 112, 78, C.berry);
['Welches Logo', 'gefällt Dir am besten?'].forEach((t, i) => { b += T('os600', t, M, 222 + i * 92, fit('os600', 'gefällt Dir am besten?', W - 2 * M, 88), C.deep, { tracking: -8 }); });
logos.forEach(([f, c, ink, [bx0, by0, bx1, by1]], i) => {
  const x = M + (i % 2) * (cw + gap), y = y0 + Math.floor(i / 2) * (ch + gap), r = 24;
  b += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="${r}" fill="${C.white}"/>`;
  const t = 12, dx = r - Math.sqrt(r * r - (r - t) ** 2);   // farbige Oberkante folgt der Rundung
  b += `<path d="M${x + dx} ${y + t} A${r} ${r} 0 0 1 ${x + r} ${y} H${x + cw - r} A${r} ${r} 0 0 1 ${x + cw - dx} ${y + t} Z" fill="${c}"/>`;
  b += `<circle cx="${x + 52}" cy="${y + 66}" r="32" fill="${c}"/>` + T('os700', String(i + 1), x + 52, y + 81, 42, ink, { anchor: 'middle' });
  const k = 402 / (bx1 - bx0);
  b += `<g transform="translate(${x + cw / 2 - k * (bx0 + bx1) / 2} ${y + 206 - k * (by0 + by1) / 2}) scale(${k})">${inhalt(f)}</g>`;
});
const cta = 'Schreib 1, 2, 3 oder 4 in die Kommentare.';
b += T('os600', cta, M, 1130, fit('os600', cta, W - 2 * M, 47), C.deep);
// Fuß: Vierfarb-Streifen und Absender
const fy = 1180;
b += `<rect y="${fy}" width="${W}" height="${H - fy}" fill="${C.white}"/>` + [C.red, C.blue, C.gold, C.turq].map((c, i) => `<rect x="${i * W / 4}" y="${fy}" width="${W / 4}" height="12" fill="${c}"/>`).join('');
b += bild(path.join(__dirname, 'assets', 'zusammenwedemark-logo.svg'), M, fy + 32, 220, 118, 0);
b += T('os600', 'Ausbildungsmesse der Wedemark', W - M, fy + 86, 32, C.deep, { anchor: 'end' }) + T('os400', '4. März 2027 · Schulzentrum Mellendorf', W - M, fy + 128, 28, C.greenDark, { anchor: 'end' });
fs.writeFileSync(path.join(DIR, 'post-logo-abstimmung.svg'), svg(W, H, b, { bg: C.logo }));
