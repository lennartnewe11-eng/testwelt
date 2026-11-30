// Pixel-Werkzeuge: Raster mit Formen, automatischer Kontur und Schattierung, Pixelschrift
const { C } = require('./lib');

// Pixel-Palette (Markenfarben + wenige Ergänzungen für Holz, Metall, Haut)
const X = {
  K: C.deep, F: C.forest, D: C.greenDark, G: C.green, L: C.logo, T: C.tint, P: C.green30, A: C.pastel,
  W: '#FFFFFF', S: '#E3E8E1', s: '#9AA59A', sd: '#5F6B5F',
  Y: C.gold, y: C.goldLight, o: '#D99A00', R: C.red, r: C.peach, rd: '#8A2200',
  B: C.blue, C: C.turq, c: '#B4F0F7', cd: '#1E8E9E', M: C.berry,
  N: '#8A5A2B', n: '#B07A3F', nd: '#5A3A1E',
};

class G {
  constructor(w, h) { this.w = w; this.h = h; this.p = Array.from({ length: h }, () => Array(w).fill(null)); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.p[y][x]; }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y][x] = c; return this; }
  fill(test, c) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (test(x + 0.5, y + 0.5)) this.p[y][x] = c; return this; }
  rect(x, y, w, h, c) { return this.fill((px, py) => px >= x && px < x + w && py >= y && py < y + h, c); }
  circle(cx, cy, r, c) { return this.fill((px, py) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r, c); }
  poly(pts, c) {
    return this.fill((px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, c);
  }
  line(x0, y0, x1, y1, w, c) {
    return this.fill((px, py) => {
      const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy)));
      return (px - x0 - t * dx) ** 2 + (py - y0 - t * dy) ** 2 <= (w / 2) ** 2;
    }, c);
  }
  // gedrehtes Rechteck: Mitte, Länge, Breite, Winkel in Grad
  rrect(cx, cy, len, wid, deg, c) {
    const a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
    const pt = (s, t) => [cx + u[0] * s + v[0] * t, cy + u[1] * s + v[1] * t];
    return this.poly([pt(-len / 2, -wid / 2), pt(len / 2, -wid / 2), pt(len / 2, wid / 2), pt(-len / 2, wid / 2)], c);
  }
  rows(rows, map, ox = 0, oy = 0) {
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && ch !== ' ') this.set(ox + x, oy + y, map[ch] ?? X[ch]); }));
    return this;
  }
  // Licht von oben links: Kanten oben/links hell, unten/rechts dunkel
  shade(base, light, dark) {
    const q = this.p.map(r => r.slice());
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (q[y][x] !== base) continue;
      const edge = (dx, dy) => { const v = q[y + dy]?.[x + dx]; return v == null || v === X.K; };
      if (dark && (edge(1, 0) || edge(0, 1))) this.p[y][x] = dark;
      if (light && (edge(-1, 0) || edge(0, -1))) this.p[y][x] = light;
    }
    return this;
  }
  pad(n) {
    const g = new G(this.w + 2 * n, this.h + 2 * n);
    this.p.forEach((r, y) => r.forEach((c, x) => g.p[y + n][x + n] = c));
    return g;
  }
  outline(col = X.K) {
    const q = this.p.map(r => r.slice());
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (q[y][x] != null) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => q[y + dy]?.[x + dx] != null)) this.p[y][x] = col;
    }
    return this;
  }
  // innere Löcher (leere Pixel) bekommen Kontur, äußere nicht: nur für Sonderfälle
  svg(px, ox = 0, oy = 0) {
    let s = '';
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.p[y][x];
        if (c == null) { x++; continue; }
        let e = x; while (e + 1 < this.w && this.p[y][e + 1] === c) e++;
        s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${(e - x + 1) * px}" height="${px}" fill="${c}"/>`;
        x = e + 1;
      }
    }
    return `<g shape-rendering="crispEdges">${s}</g>`;
  }
}

// ---------------------------------------------------------------------------
// Pixelschrift 5 × 7 (Versalien, Ziffern, Umlaute, Satzzeichen)
// ---------------------------------------------------------------------------
const F5 = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'], J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'], X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  'Ä': ['.#.#.', '.....', '.###.', '#...#', '#####', '#...#', '#...#'], 'Ö': ['.#.#.', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'],
  'Ü': ['.#.#.', '.....', '#...#', '#...#', '#...#', '#...#', '.###.'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'], '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.....', '..#..'], ',': ['.....', '.....', '.....', '.....', '.....', '..#..', '.#...'],
  ':': ['.....', '..#..', '.....', '.....', '.....', '..#..', '.....'], '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'], '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '%': ['##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'], '>': ['#....', '##...', '###..', '####.', '###..', '##...', '#....'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  "'": ['..#..', '..#..', '.....', '.....', '.....', '.....', '.....'], '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
  '♥': ['.....', '##.##', '#####', '#####', '.###.', '..#..', '.....'], ' ': ['...', '...', '...', '...', '...', '...', '...'],
};
const NARROW = new Set(['!', '.', ',', ':', "'"]);
function trim(g) { // leere Spalten links/rechts entfernen (schmale Satzzeichen)
  let l = 0, r = g[0].length - 1;
  while (l < r && g.every(row => row[l] !== '#')) l++;
  while (r > l && g.every(row => row[r] !== '#')) r--;
  return g.map(row => row.slice(l, r + 1));
}
const glyph = ch => { const g = F5[ch] || F5[ch.toUpperCase()] || F5['?']; return NARROW.has(ch) ? trim(g) : g; };
const shOff = px => Math.max(2, Math.round(px / 3));
function ptextW(str, px, sp = 1) {
  const g = [...str].map(glyph);
  return (g.reduce((a, r) => a + r[0].length + sp, 0) - sp) * px;
}
// Pixeltext. anchor start|middle|end. shadow: {dx, dy, c} in Pixeln der Schrift
function ptext(str, x, y, px, col, { anchor = 'start', shadow, sp = 1 } = {}) {
  const w = ptextW(str, px, sp);
  let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  cx = Math.round(cx);
  const draw = (ox, oy, c) => {
    let s = '', xx = ox;
    for (const ch of str) {
      const g = glyph(ch);
      g.forEach((row, ry) => {
        let i = 0;
        while (i < row.length) {
          if (row[i] !== '#') { i++; continue; }
          let e = i; while (row[e + 1] === '#') e++;
          s += `<rect x="${xx + i * px}" y="${oy + ry * px}" width="${(e - i + 1) * px}" height="${px}" fill="${c}"/>`;
          i = e + 1;
        }
      });
      xx += (g[0].length + sp) * px;
    }
    return s;
  };
  let s = '';
  if (shadow) s += draw(cx + shadow.dx * shOff(px), y + shadow.dy * shOff(px), shadow.c);
  s += draw(cx, y, col);
  return `<g shape-rendering="crispEdges">${s}</g>`;
}

// Pixel-Kasten mit abgestuften Ecken (Spiel-Fenster). b = Pixelgröße
function pbox(x, y, w, h, b, fill, border, inner) {
  const r = (xx, yy, ww, hh, c) => `<rect x="${xx}" y="${yy}" width="${ww}" height="${hh}" fill="${c}"/>`;
  let s = r(x + b, y, w - 2 * b, h, border) + r(x, y + b, w, h - 2 * b, border);
  s += r(x + 2 * b, y + b, w - 4 * b, h - 2 * b, fill) + r(x + b, y + 2 * b, w - 2 * b, h - 4 * b, fill);
  if (inner) s += `<rect x="${x + 2 * b}" y="${y + 2 * b}" width="${w - 4 * b}" height="${h - 4 * b}" fill="none" stroke="${inner}" stroke-width="${b}"/>`.replace(/x="([\d.]+)"/, (m, v) => `x="${+v + b / 2}"`).replace(/y="([\d.]+)"/, (m, v) => `y="${+v + b / 2}"`).replace(/width="([\d.]+)"/, (m, v) => `width="${+v - b}"`).replace(/height="([\d.]+)"/, (m, v) => `height="${+v - b}"`);
  return `<g shape-rendering="crispEdges">${s}</g>`;
}

module.exports = { G, X, ptext, ptextW, pbox };
