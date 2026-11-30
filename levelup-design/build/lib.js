// Gemeinsame Helfer: Farben, Text→Pfad, SVG-Bausteine
const ot = require('opentype.js');
const path = require('path');
const FONTDIR = path.join(__dirname, 'node_modules/@fontsource');
const fonts = {};
function font(key) {
  const files = {
    os800: 'open-sans/files/open-sans-latin-800-normal.woff',
    os700: 'open-sans/files/open-sans-latin-700-normal.woff',
    os600: 'open-sans/files/open-sans-latin-600-normal.woff',
    os400: 'open-sans/files/open-sans-latin-400-normal.woff',
    cav700: 'caveat/files/caveat-latin-700-normal.woff',
    cav600: 'caveat/files/caveat-latin-600-normal.woff',
  };
  if (!fonts[key]) fonts[key] = ot.loadSync(path.join(FONTDIR, files[key]));
  return fonts[key];
}
// Farben aus dem CSS von zusammenwedemark.de (--color-zw-*)
const C = {
  logo: '#71B40F', green: '#449911', greenDark: '#2E6B0C', forest: '#1C3A0D', deep: '#122707',
  tint: '#80EA3E', green30: '#C8E8A3', pastel: '#EEF6E2', lightGreen: '#AABB11',
  gold: '#FFCC00', goldLight: '#FFE680', red: '#CC3300', blue: '#3300DD', turq: '#44CCDD',
  berry: '#990088', peach: '#EE7766', grey: '#EFEDEF', white: '#FFFFFF', black: '#000000',
};
// Text als Pfad. tracking in em/1000. anchor: start|middle|end. Liefert {d, w}
function text(fk, str, x, y, size, { tracking = 0, anchor = 'start' } = {}) {
  const f = font(fk);
  const glyphs = f.stringToGlyphs(str);
  const scale = size / f.unitsPerEm;
  let w = 0; const adv = [];
  glyphs.forEach((g, i) => {
    let a = g.advanceWidth * scale;
    if (i < glyphs.length - 1) a += f.getKerningValue(g, glyphs[i + 1]) * scale + tracking / 1000 * size;
    adv.push(a); w += a;
  });
  let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  let d = '';
  glyphs.forEach((g, i) => { d += g.getPath(cx, y, size).toPathData(2); cx += adv[i]; });
  return { d, w };
}
const T = (fk, str, x, y, size, fill, opt) => `<path fill="${fill}" d="${text(fk, str, x, y, size, opt).d}"/>`;
const tw = (fk, str, size, opt) => text(fk, str, 0, 0, size, opt).w;
function svg(w, h, body, { bg } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
    (bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : '') + body + `</svg>\n`;
}
// Kreisbogen (Winkel in Grad, 0 = rechts, im Uhrzeigersinn, -90 = oben)
function arc(cx, cy, r, a0, a1) {
  const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = ((a1 - a0 + 360) % 360) > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
module.exports = { C, text, T, tw, svg, arc, font };
