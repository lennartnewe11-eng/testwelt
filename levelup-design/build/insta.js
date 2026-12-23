// Instagram-Post (1080 × 1350): Abstimmung über vier Logos, im Stil der LEVELup!-Posts des Vereins. Schreibt post-logo-abstimmung.svg nach ../svg
const fs = require('fs'), path = require('path');
const { C, T, tw, svg } = require('./lib');
const DIR = path.join(__dirname, '..', 'svg');
const M = 72, W = 1080, H = 1350;   // Rand wie in den Vereins-Posts

const fit = (f, t, w, max) => Math.min(max, 100 * w / tw(f, t, 100));

// Zweiter Wert: sichtbare Fläche der Motive [x0, y0, x1, y1], damit alle vier exakt gleich breit stehen
const logos = [
  ['logo-quer-farbig', [45.9, 41.7, 658.9, 188.6]],
  ['logo-quer-schwarz', [45.9, 41.7, 658.9, 188.6]],
  ['logo-edel-1-gaming-farbig', [49.7, 69, 1165.4, 348.3]],
  ['logo-edel-2-arbeit-farbig', [50, 69, 1075.4, 348.3]],
];
const inhalt = f => { const s = fs.readFileSync(path.join(DIR, f + '.svg'), 'utf8'); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); };
const gap = 26, cw = (W - 2 * M - gap) / 2, ch = 326, y0 = 402, r = 22;
const weich = (body, dy = 10) => `<g transform="translate(0 ${dy})" filter="url(#weich)" opacity=".2">${body}</g>`;

// Hintergrund der LEVELup!-Posts: diagonal Gold → Hellgold → Grau
let b = `<defs><linearGradient id="grund" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.gold}"/><stop offset=".5" stop-color="${C.goldLight}"/><stop offset="1" stop-color="${C.grey}"/></linearGradient>` +
  `<filter id="weich" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="13"/></filter></defs><rect width="${W}" height="${H}" fill="url(#grund)"/>`;

b += T('cav700', 'Deine Meinung zählt!', M, 116, 64, C.forest);
const zeile2 = 'gefällt Dir am besten?', hs = fit('os800', zeile2, W - 2 * M, 90);
b += T('os800', 'Welches Logo', M - 3, 206, hs, C.deep) + T('os800', zeile2, M - 3, 206 + hs * 1.12, hs, C.deep);
b += T('os400', 'Vier Vorschläge für unsere Ausbildungsmesse LEVELup!', M, 363, fit('os400', 'Vier Vorschläge für unsere Ausbildungsmesse LEVELup!', W - 2 * M, 33), C.deep);

// Datums-Plakette
const kreis = `<circle r="93" fill="${C.forest}" stroke="${C.gold}" stroke-width="6"/>`;
b += `<g transform="translate(${W - M - 82} 134)">${weich('<circle r="93" fill="#000"/>')}<g transform="rotate(4)">${kreis}` +
  T('os800', '4', 0, -8, 82, C.gold, { anchor: 'middle' }) + T('os800', 'MÄRZ', 2, 32, 34, C.white, { anchor: 'middle', tracking: 60 }) + T('os700', '2027', 2, 66, 27, C.gold, { anchor: 'middle', tracking: 60 }) + '</g></g>';

logos.forEach(([f, [bx0, by0, bx1, by1]], i) => {
  const x = M + (i % 2) * (cw + gap), y = y0 + Math.floor(i / 2) * (ch + gap);
  const karte = c => `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="${r}" fill="${c}"/>`;
  b += weich(karte('#000')) + karte(C.white);
  b += `<circle cx="${x + 54}" cy="${y + 54}" r="33" fill="${C.forest}"/>` + T('os800', String(i + 1), x + 54, y + 69, 42, C.gold, { anchor: 'middle' });
  const k = 392 / (bx1 - bx0);
  b += `<g transform="translate(${x + cw / 2 - k * (bx0 + bx1) / 2} ${y + 196 - k * (by0 + by1) / 2}) scale(${k})">${inhalt(f)}</g>`;
});

// Absender links, Aufforderung rechts
// Vereinslogo in der Anordnung der Vereins-Posts: Zeichen und Schriftzug gleich breit untereinander
const teile = fs.readFileSync(path.join(__dirname, 'assets', 'zusammenwedemark-logo.svg'), 'utf8').match(/<(?:path|polygon)[^>]*\/>/g);
const lb = 148, z = lb / 185.1, t = lb / 361.28;
b += `<g fill-rule="evenodd"><g transform="translate(${M - 176.1 * z} 1118) scale(${z})">${teile.slice(0, 3).join('')}</g><g transform="translate(${M} ${1118 + 200.6 * z + 9 - 220 * t}) scale(${t})">${teile.slice(3).join('')}</g></g>`;
const p1 = 'Schreib 1, 2, 3 oder 4', p2 = 'in die Kommentare', ps = 35, pw = tw('os700', p1, ps) + 84, px = W - M - pw, py = 1146;
const pille = c => `<rect x="${px}" y="${py}" width="${pw}" height="120" rx="60" fill="${c}"/>`;
b += weich(pille('#000'), 8) + pille(C.forest) + T('os700', p1, W - M - 42, py + 53, ps, C.white, { anchor: 'end' }) + T('os800', p2, W - M - 42, py + 95, ps, C.gold, { anchor: 'end' });
fs.writeFileSync(path.join(DIR, 'post-logo-abstimmung.svg'), svg(W, H, b));
