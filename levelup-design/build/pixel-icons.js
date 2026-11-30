// Pixel-Icons (16 × 16 Raster, Licht von oben links, dunkle Kontur)
const { G, X } = require('./pixel-lib');

const ICONS = {};
const def = (key, name, fn) => { ICONS[key] = { name, draw: () => { const g = new G(16, 16); fn(g); return g.pad(1).outline(X.K); } }; };

def('herz', 'Leben', g => {
  g.circle(5, 5.6, 3.6, X.R).circle(11, 5.6, 3.6, X.R).poly([[1.4, 6.3], [14.6, 6.3], [8, 13.8]], X.R);
  g.shade(X.R, X.r, X.rd).set(4, 4, X.W).set(3, 5, X.W);
});
def('stern', 'XP', g => {
  const pts = []; for (let i = 0; i < 10; i++) { const a = (-90 + 36 * i) * Math.PI / 180, r = i % 2 ? 3 : 7.2; pts.push([8 + r * Math.cos(a), 8.7 + r * Math.sin(a)]); }
  g.poly(pts, X.Y).shade(X.Y, X.y, X.o);
});
def('muenze', 'Münze', g => {
  g.circle(8, 8, 6.6, X.Y).shade(X.Y, X.y, X.o);
  g.poly([[8, 3.4], [11.6, 7.2], [4.4, 7.2]], X.o).rect(7, 7, 2, 5, X.o);
});
def('pokal', 'Pokal', g => {
  g.poly([[3, 1.6], [13, 1.6], [12.6, 6], [10.4, 9], [5.6, 9], [3.4, 6]], X.Y).rect(7, 9, 2, 3, X.Y);
  [[2, 3], [1, 4], [1, 5], [2, 6], [13, 3], [14, 4], [14, 5], [13, 6]].forEach(([x, y]) => g.set(x, y, X.Y));
  g.shade(X.Y, X.y, X.o).rect(4, 12, 8, 3, X.D).shade(X.D, X.G, X.F).set(5, 3, X.W).set(5, 4, X.W);
});
def('schluessel', 'Schlüssel', g => {
  g.circle(4.5, 8, 3.7, X.Y).rect(7, 7, 8, 2, X.Y).rect(11, 9, 1, 2, X.Y).rect(13, 9, 1, 3, X.Y);
  g.shade(X.Y, X.y, X.o).circle(4.5, 8, 1.3, X.K);
});
def('hammer', 'Handwerk', g => {
  g.line(3, 13, 9.5, 6.5, 2.4, X.N).shade(X.N, X.n, X.nd);
  g.rrect(10.5, 4.5, 9.5, 3.6, 45, X.s).shade(X.s, X.S, X.sd);
});
def('laptop', 'Büro & IT', g => {
  g.rect(2, 2, 12, 9, X.F).rect(3, 3, 10, 7, X.C).shade(X.C, X.c, X.cd);
  g.rect(4, 4, 5, 1, X.L).rect(4, 6, 7, 1, X.T).rect(4, 8, 4, 1, X.L);
  g.poly([[0.6, 11], [15.4, 11], [14.4, 13.8], [1.6, 13.8]], X.S).shade(X.S, X.W, X.s);
});
def('doktorhut', 'Studium', g => {
  g.rect(4, 7, 8, 4.5, X.F).shade(X.F, X.D, null);
  g.poly([[8, 1.6], [15.2, 5.4], [8, 9.2], [0.8, 5.4]], X.D).shade(X.D, X.G, X.F);
  g.set(8, 5, X.Y).set(9, 6, X.Y).set(10, 6, X.Y).set(11, 7, X.Y).rect(12, 7, 1, 5, X.Y).set(12, 12, X.o);
});
def('zahnrad', 'Technik', g => {
  g.circle(8, 8, 4.9, X.s).rect(7, 1, 2, 3, X.s).rect(7, 12, 2, 3, X.s).rect(1, 7, 3, 2, X.s).rect(12, 7, 3, 2, X.s);
  g.rect(3, 3, 2, 2, X.s).rect(11, 3, 2, 2, X.s).rect(3, 11, 2, 2, X.s).rect(11, 11, 2, 2, X.s);
  g.shade(X.s, X.S, X.sd).circle(8, 8, 1.9, X.K);
});
def('helm', 'Bau', g => {
  g.fill((x, y) => y <= 10 && (x - 8) ** 2 + (y - 10) ** 2 <= 6.4 ** 2, X.Y).rect(0.5, 9.5, 15, 2.5, X.Y);
  g.shade(X.Y, X.y, X.o).rect(7, 4, 2, 5, X.y).rect(4, 7, 1, 2, X.L).rect(11, 7, 1, 2, X.L);
});
def('truhe', 'Schatztruhe', g => {
  g.rect(2, 4, 12, 10, X.N).rect(3, 3, 10, 1, X.N).shade(X.N, X.n, X.nd);
  g.rect(2, 7, 12, 1, X.nd).rect(4, 3, 1, 11, X.Y).rect(11, 3, 1, 11, X.Y).rect(7, 6, 2, 3, X.Y).set(7, 7, X.K).set(8, 7, X.o);
});
def('brief', 'Bewerbung', g => {
  g.rect(1, 3.5, 14, 9.5, X.W).shade(X.W, null, X.S);
  for (let i = 0; i < 7; i++) { g.set(1 + i, 4 + i, X.s); g.set(14 - i, 4 + i, X.s); }
  g.rect(7, 9, 2, 2, X.L).set(7, 9, X.T);
});
def('lupe', 'Entdecken', g => {
  g.line(10.4, 10.4, 14, 14, 2.8, X.N).shade(X.N, X.n, X.nd);
  g.circle(6.6, 6.6, 5.4, X.s).shade(X.s, X.S, X.sd).circle(6.6, 6.6, 3.6, X.c).set(5, 4, X.W).set(4, 5, X.W).set(5, 5, X.W);
});
def('pfeil', 'Level up', g => {
  g.poly([[8, 0.8], [15, 8], [10.6, 8], [10.6, 15], [5.4, 15], [5.4, 8], [1, 8]], X.L).shade(X.L, X.T, X.D);
});
def('controller', 'Spielen', g => {
  g.rect(2, 5, 12, 5, X.S).circle(4, 10.2, 2.9, X.S).circle(12, 10.2, 2.9, X.S).shade(X.S, X.W, X.s);
  g.rect(3, 7, 3, 1, X.K).rect(4, 6, 1, 3, X.K).set(11, 6, X.L).set(12, 7, X.R).set(10, 7, X.Y).set(11, 8, X.C);
});
def('handy', 'Social', g => {
  g.rect(4, 0.6, 8, 15, X.F).rect(5, 2.6, 6, 10, X.C).shade(X.C, X.c, X.cd);
  g.rect(7, 4, 2, 1, X.L).rect(6, 5, 4, 1, X.L).rect(7, 6, 2, 4, X.L).rect(7, 1.6, 2, 1, X.s).rect(7, 13.6, 2, 1, X.s);
});
def('quest', 'Quest', g => {
  g.rect(6, 0.6, 4, 10, X.Y).rect(6, 12, 4, 3.4, X.Y).shade(X.Y, X.y, X.o);
});
def('kochmuetze', 'Gastro', g => {
  g.circle(4.8, 5.6, 3.2, X.W).circle(8, 4.2, 3.6, X.W).circle(11.2, 5.6, 3.2, X.W).rect(4, 6, 8, 8, X.W);
  g.shade(X.W, null, X.S).rect(4, 11, 8, 1, X.s);
});
def('trank', 'Energie', g => {
  g.circle(8, 10.4, 4.8, X.C).rect(7, 3, 2, 4, X.c).shade(X.C, X.c, X.cd).rect(6, 0.6, 4, 2.4, X.N).shade(X.N, X.n, X.nd);
  g.set(5, 9, X.W).set(6, 8, X.W).set(9, 12, X.c);
});
def('pinsel', 'Kreativ', g => {
  g.line(2, 14, 7.6, 8.4, 2.4, X.M).shade(X.M, '#C640B4', '#5E0054');
  g.line(7.4, 8.6, 9.6, 6.4, 3, X.s).shade(X.s, X.S, X.sd);
  g.poly([[9.4, 4.2], [11.8, 6.6], [15, 1], [14.6, 0.8]], X.L).shade(X.L, X.T, X.D);
});
def('waage', 'Verwaltung', g => {
  g.rect(7, 2, 2, 11, X.s).rect(4, 13, 8, 2, X.s).rect(1, 4, 14, 1, X.s).shade(X.s, X.S, X.sd);
  g.poly([[0.6, 9], [5.4, 9], [4.6, 11], [1.4, 11]], X.Y).poly([[10.6, 9], [15.4, 9], [14.6, 11], [11.4, 11]], X.Y).shade(X.Y, X.y, X.o);
  g.set(1, 5, X.s).set(1, 6, X.s).set(1, 7, X.s).set(1, 8, X.s).set(14, 5, X.s).set(14, 6, X.s).set(14, 7, X.s).set(14, 8, X.s);
});
def('blatt', 'Grüne Berufe', g => {
  g.poly([[2, 14], [3, 7], [7, 3], [14.6, 1.4], [13, 9], [9, 13]], X.L).shade(X.L, X.T, X.D);
  g.line(3, 13, 11, 5, 1, X.D).set(2, 14, X.nd).set(1, 15, X.nd);
});

module.exports = { ICONS };
