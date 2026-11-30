const { C, T, tw, svg, arc } = require('./lib');
// Icon A: Doppelring (wie zw-Logo) offen nach oben, Dreieck bricht nach oben aus
function iconA(x, y, s) {
  const k = s / 100; const g = (b) => `<g transform="translate(${x} ${y}) scale(${k})">${b}</g>`;
  return g(`<path d="${arc(50, 56, 41, -58, -122)}" fill="none" stroke="${C.logo}" stroke-width="9" stroke-linecap="butt"/>
  <path d="${arc(50, 56, 27, -50, -130)}" fill="none" stroke="${C.deep}" stroke-width="7"/>
  <path d="M50 4 L72 46 L28 46 Z" fill="${C.logo}"/>
  <path d="M30 62 L50 48 L70 62 L70 72 L50 58 L30 72 Z" fill="${C.deep}"/>`);
}
// Icon B: Dreieck + zwei Chevrons (Rang-Abzeichen) im offenen Ring
function iconB(x, y, s) {
  const k = s / 100; const g = (b) => `<g transform="translate(${x} ${y}) scale(${k})">${b}</g>`;
  return g(`<path d="${arc(50, 54, 42, -62, -118)}" fill="none" stroke="${C.logo}" stroke-width="9"/>
  <path d="M50 0 L74 36 L26 36 Z" fill="${C.logo}"/>
  <path d="M26 56 L50 40 L74 56 L74 66 L50 50 L26 66 Z" fill="${C.deep}"/>
  <path d="M26 76 L50 60 L74 76 L74 86 L50 70 L26 86 Z" fill="${C.deep}" opacity=".45"/>`);
}
// Icon C: Treppe aus drei Stufen, oben Dreieck (zw-"Play" nach oben gedreht)
function iconC(x, y, s) {
  const k = s / 100; const g = (b) => `<g transform="translate(${x} ${y}) scale(${k})">${b}</g>`;
  return g(`<path d="${arc(50, 50, 44, -40, -140)}" fill="none" stroke="${C.logo}" stroke-width="8"/>
  <rect x="22" y="64" width="16" height="16" fill="${C.deep}"/><rect x="42" y="50" width="16" height="30" fill="${C.deep}"/><rect x="62" y="36" width="16" height="44" fill="${C.deep}"/>
  <path d="M70 6 L84 30 L56 30 Z" fill="${C.logo}"/>`);
}
function word(x, y, size, dark = C.deep, acc = C.logo) {
  const wL = tw('os800', 'LEVEL', size, { tracking: -20 });
  const step = size * 0.22;
  return T('os800', 'LEVEL', x, y, size, dark, { tracking: -20 }) +
    T('os800', 'up!', x + wL + size * 0.06, y - step, size, acc, { tracking: -20 });
}
let b = '';
const rows = [iconA, iconB, iconC];
rows.forEach((ic, i) => { const y0 = 30 + i * 200; b += ic(30, y0, 140) + word(200, y0 + 112, 96) +
  T('os700', 'DIE AUSBILDUNGSMESSE DER WEDEMARK', 204, y0 + 150, 19, C.greenDark, { tracking: 120 }); });
require('fs').writeFileSync('/tmp/claude-0/-home-user-testwelt/d1257b9d-15c0-52dc-996b-942744366d8a/scratchpad/proto.svg', svg(900, 640, b, { bg: '#fff' }));
