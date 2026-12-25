// Prinzipskizzen für die Bauanleitung (nicht maßstäblich, Höhen überhöht).
//   node tools/prototyp-skizzen.mjs [Bildordner]     (Standard: docs/bilder/prototyp/)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const fig = process.argv[2] || 'docs/bilder/prototyp';
await mkdir(fig, { recursive: true });
const FONT = 'font-family="Arial, Helvetica, sans-serif"';
const C = { body: '#2a78d6', sleeve: '#d98a1f', sep: '#7a8791', mach: '#3d4a45', grip: '#c0392b', feed: '#1a8f4a', ink: '#1c2422', mute: '#6b7773', car: '#9aa7b3', table: '#d9dedb', foam: '#f0c9a0', wheel: '#5b4bb5', cover: '#e4e0f5' };
const doc = (w, h, inner, title) => `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${FONT} font-size="13">\n<rect width="100%" height="100%" fill="#fff"/>\n<title>${title}</title>\n<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.ink}"/></marker></defs>\n${inner}\n</svg>\n`;
const rect = (x, y, w, h, fill, stroke = C.ink, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
const text = (x, y, t, o = {}) => `<text x="${x}" y="${y}" fill="${o.c || C.ink}" font-size="${o.s || 13}" text-anchor="${o.a || 'start'}"${o.b ? ' font-weight="bold"' : ''}>${t}</text>`;
const line = (x1, y1, x2, y2, o = {}) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${o.c || C.ink}" stroke-width="${o.w || 1}" fill="none"${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.m ? ' marker-end="url(#ar)"' : ''}/>`;
const lead = (x1, y1, x2, y2, t, o = {}) => line(x1, y1, x2, y2, { c: C.mute, w: 0.8 }) + text(o.a === 'end' ? x1 - 4 : x1 + 4, y1 + 4, t, { s: 12, ...o });

// ------------------------------------------------------------- Abb. 5: Schnitte durch die Nahtstelle
{
  let s = text(20, 26, 'A – Querschnitt 30 mm vor der Nadel (Blick in Transportrichtung, Höhen 12-fach überhöht)', { b: true });
  // Maßstab: quer 6 px/mm, hoch 12-fach → 1 mm = 72 px wäre zu viel; hier 1 mm Höhe = 22 px
  const x0 = 420, xs = 6, yT = 250, hz = 22;           // x0 = Nahtlinie (X = 0), yT = Tischoberkante
  const X = (mm) => x0 + mm * xs, H = (mm) => mm * hz;
  s += rect(60, yT, 640, 36, C.table) + text(70, yT + 24, 'Tisch / Stichplatte', { c: C.mach });
  // Träger 1 mm bis 16 mm links der Naht
  s += rect(60, yT - H(1), X(-16) - 60, H(1), C.car) + text(70, yT - H(1) + 16, 'Träger 1 mm', { s: 12 });
  // Körper 0,55 mm: auf dem Träger, dann Stufe auf den Tisch bis zur Schnittkante (+10 mm)
  const b = H(0.55);
  s += `<path d="M60,${yT - H(1) - b} L${X(-16) - 4},${yT - H(1) - b} L${X(-12)},${yT - b} L${X(10)},${yT - b} L${X(10)},${yT} L${X(-12) - 6},${yT} L${X(-16) - 4},${yT - H(1)} L60,${yT - H(1)} Z" fill="${C.body}" fill-opacity="0.55" stroke="${C.body}"/>`;
  // Trennblech 0,3 mm: liegt auf dem Körper, über dem Schlitz frei (leicht durchhängend)
  const yS = yT - H(1) - b - H(0.3);
  s += `<path d="M60,${yS} L${X(-16)},${yS} Q${X(-4)},${yS + 6} ${X(13)},${yS + 12} L${X(13)},${yS + 12 + H(0.3)} Q${X(-4)},${yS + 6 + H(0.3)} ${X(-16)},${yS + H(0.3)} L60,${yS + H(0.3)} Z" fill="${C.sep}" stroke="${C.ink}"/>`;
  // Ärmel 0,55 mm auf dem Trennblech bis zur Schnittkante
  s += `<path d="M60,${yS - b} L${X(-16)},${yS - b} Q${X(-4)},${yS - b + 6} ${X(10)},${yS - b + 11} L${X(10)},${yS + 11} Q${X(-4)},${yS + 6} ${X(-16)},${yS} L60,${yS} Z" fill="${C.sleeve}" fill-opacity="0.6" stroke="${C.sleeve}"/>`;
  // Ärmelplatte mit Moosgummi bis 25 mm links der Naht; daneben die ortsfeste Deckplatte, 1 mm Luft
  const yP = yS - b;
  s += rect(60, yP - H(1), X(-25) - 60, H(1), C.foam, C.ink) + rect(60, yP - H(1) - 34, X(-25) - 60, 34, '#e7ecea');
  s += text(70, yP - H(1) - 12, 'Ärmelplatte mit Moosgummi 1 mm', { s: 12 });
  s += rect(X(-22), yP - H(2), X(35) - X(-22), H(1), C.cover, C.wheel, 'stroke-width="1.4"');
  // Dosierrolle (9 mm dahinter, gestrichelt): 6 mm breit, 1 mm links der Nahtlinie, greift durch das Fenster
  s += rect(X(-4), yP - H(2) - 52, 6 * xs, 52 + H(2) + 3, C.wheel, C.wheel, 'fill-opacity="0.18" stroke-dasharray="4,3"');
  // Nahtlinie, Fußbreite
  s += line(x0, 46, x0, yT + 50, { c: C.grip, d: '5,4' }) + text(x0 + 6, 56, 'Nahtlinie = Nadelbahn', { c: C.grip, s: 12 });
  s += rect(X(-9), 66, 18 * xs, 22, 'none', C.grip, 'stroke-dasharray="3,3"') + text(X(11), 82, 'Breite des Nähfußes (18 mm), folgt 18 mm dahinter', { c: C.grip, s: 12 });
  // Maße unten
  const yd = yT + 62;
  s += line(X(-16), yd, x0, yd, { m: true }) + line(x0, yd, X(-16), yd, { m: true }) + text(X(-8), yd + 16, 'Schlitz 16', { a: 'middle', s: 12 });
  s += line(x0, yd, X(10), yd, { m: true }) + line(X(10), yd, x0, yd, { m: true }) + text(X(5), yd + 16, 'Zugabe 10', { a: 'middle', s: 12 });
  s += line(X(-25), yd + 26, x0, yd + 26, { m: true, c: C.wheel }) + line(x0, yd + 26, X(-25), yd + 26, { m: true, c: C.wheel }) + text(X(-12), yd + 42, 'Plattenkante 25', { a: 'middle', s: 12, c: C.wheel });
  // Legende rechts
  const lx = 720;
  [[C.sleeve, 'Ärmel 0,55 mm (oben, rechte Seite unten)'], [C.sep, 'Trennblech 0,3 mm, poliert'], [C.body, 'Körper 0,55 mm (rechte Seite oben)'], [C.car, 'Werkstückträger 1 mm'], [C.cover, 'Deckplatte 1 mm (klar), 1 mm über dem Blech'], ['#d6d1ee', 'Dosierrolle (9 mm dahinter)']].forEach(([c, t], i) => { s += rect(lx, 140 + i * 24, 18, 12, c, C.ink) + text(lx + 26, 151 + i * 24, t, { s: 12 }); });
  ['Die Platte führt den Ärmel nur grob. An der Naht', 'führt die Rolle: Sie drückt den Ärmel auf das', 'glatte Blech, schiebt ihn stichgenau vor und', 'lenkt die Schnittkante auf Sollabstand.'].forEach((t, i) => { s += text(lx, 310 + i * 16, t, { s: 12, c: C.mute }); });

  // B – Längsschnitt in der Nahtbahn
  const oy = 400;
  s += text(20, oy + 26, 'B – Längsschnitt in der Nahtbahn (Blick von rechts, Transport nach rechts)', { b: true });
  const y2 = oy + 250, n0 = 560, ys = 5.2;            // n0 = Nadel, ys px/mm in Transportrichtung
  const Yx = (mm) => n0 + mm * ys;                     // mm: Y-Koordinate (negativ = vor der Nadel)
  s += rect(60, y2, 900, 36, C.table) + rect(Yx(-7), y2 - 6, 14 * ys, 10, '#8b9792') + text(Yx(8), y2 + 52, 'Transporteur', { s: 12, c: C.mach });
  // Körper durchgehend auf der Stichplatte (im Schlitz kein Träger)
  s += rect(60, y2 - b, 900, b, C.body, C.body, 'fill-opacity="0.55"');
  // Trennblech bis 16 mm vor der Nadel, 2 mm über dem Tisch
  const yS2 = y2 - b - 26;
  s += `<path d="M60,${yS2} L${Yx(-16) - 14},${yS2} L${Yx(-16)},${yS2 + 7} L60,${yS2 + 7} Z" fill="${C.sep}" stroke="${C.ink}"/>`;
  // Ärmel: auf dem Blech, fällt hinter der Kante auf den Körper
  s += `<path d="M60,${yS2 - b} L${Yx(-16) - 10},${yS2 - b} C${Yx(-14)},${yS2 - b} ${Yx(-13)},${y2 - 2 * b} ${Yx(-9)},${y2 - 2 * b} L960,${y2 - 2 * b} L960,${y2 - b} L${Yx(-9)},${y2 - b} C${Yx(-13)},${y2 - b} ${Yx(-13)},${yS2} ${Yx(-16) - 10},${yS2} L60,${yS2} Z" fill="${C.sleeve}" fill-opacity="0.6" stroke="${C.sleeve}"/>`;
  // Deckplatte (ortsfest) und Dosierrolle Ø 14 mm, Aufstandspunkt 21 mm vor der Nadel
  const yD = yS2 - b - 18, r = 7 * ys, yR = yS2 - b - r;
  s += rect(120, yD, Yx(-31) - 120, 9, C.cover, C.wheel) + `<path d="M120,${yD} L92,${yD - 18} L92,${yD - 9} L120,${yD + 9} Z" fill="${C.cover}" stroke="${C.wheel}"/>`;
  s += `<circle cx="${Yx(-21)}" cy="${yR}" r="${r}" fill="#d6d1ee" stroke="${C.wheel}" stroke-width="1.6"/><circle cx="${Yx(-21)}" cy="${yR}" r="4" fill="${C.wheel}"/>`;
  s += `<path d="M${Yx(-21) - 20},${yR - 12} A24,24 0 0 0 ${Yx(-21) + 20},${yR - 12}" transform="rotate(180 ${Yx(-21)} ${yR - 12})" fill="none" stroke="${C.wheel}"/>`;
  s += text(Yx(-29), yR + 4, 'Dosierrolle Ø 14', { s: 12, c: C.wheel, a: 'end' }) + text(96, yD - 24, 'Deckplatte, 1 mm Luft', { s: 12, c: C.wheel });
  // Nähfuß und Nadel
  s += `<path d="M${Yx(-12)},${y2 - 2 * b - 2} L${Yx(-9)},${y2 - 2 * b - 14} L${Yx(-3)},${y2 - 2 * b - 14} L${Yx(-3)},${y2 - 2 * b - 110} L${Yx(3)},${y2 - 2 * b - 110} L${Yx(3)},${y2 - 2 * b - 14} L${Yx(16)},${y2 - 2 * b - 14} L${Yx(16)},${y2 - 2 * b - 2} Z" fill="#eef1ef" stroke="${C.mach}" stroke-width="1.4"/>`;
  s += line(n0, y2 - 2 * b - 170, n0, y2 + 14, { c: C.ink, w: 2 }) + text(n0 + 8, y2 - 2 * b - 150, 'Nadel', { s: 12 }) + text(Yx(18), y2 - 2 * b - 60, 'Nähfuß (PTFE), Zehen auf 12 mm gekürzt', { s: 12, c: C.mach });
  // Stiche hinter der Nadel
  for (let k = 1; k <= 12; k++) s += line(Yx(k * 2.5 * 1.6), y2 - 2 * b, Yx(k * 2.5 * 1.6), y2, { c: C.grip, w: 1.2 });
  s += text(Yx(40), y2 - 2 * b - 10, 'vernäht', { s: 12, c: C.grip });
  // Linien: Kamera 27, Rolle 21, Blechkante 16
  s += line(Yx(-27), oy + 60, Yx(-27), y2 + 60, { c: C.feed, d: '3,3' }) + text(Yx(-27) - 6, oy + 56, 'Messlinie der Kamera −27 mm', { s: 12, c: C.feed, a: 'end' });
  s += line(Yx(-21), yR, Yx(-21), y2 + 60, { c: C.wheel, d: '3,3' }) + text(Yx(-21) + 4, y2 + 74, 'Rolle −21 mm', { s: 12, c: C.wheel, a: 'end' });
  s += line(Yx(-16), yS2 - 10, Yx(-16), y2 + 44, { c: C.sep, d: '3,3' }) + text(Yx(-16) + 4, y2 + 74, 'Blechkante −16 mm', { s: 12, c: '#4f5b63' });
  s += line(700, oy + 60, 800, oy + 60, { m: true, w: 1.5 }) + text(700, oy + 52, 'Transportrichtung', { s: 12 });
  s += text(70, yS2 + 22, 'Trennblech', { s: 12 }) + text(200, yS2 - b + 11, 'Ärmel', { s: 12, c: '#8a5410' }) + text(70, y2 - b + 30, 'Körper liegt hier auf der Stichplatte (Schlitz im Träger)', { s: 12, c: C.body });
  await writeFile(join(fig, 'abb5-schnitt.svg'), doc(1010, 730, s, 'Schnitte durch die Nahtstelle'));
}

// ------------------------------------------------------------- Abb. 6: Dosierkopf
{
  let s = text(20, 26, 'A – Seitenansicht von links (Transport nach links, nicht maßstäblich)', { b: true });
  const yB = 330, wx = 210, r = 44;                    // Oberkante Ärmel, Rollenachse
  s += rect(120, yB + 18, 470, 12, C.sep) + rect(60, yB, 530, 18, C.sleeve, C.sleeve, 'fill-opacity="0.6"') + text(470, yB + 14, 'Ärmel', { s: 12 }) + text(450, yB + 46, 'Trennblech 0,3 mm', { s: 12 });
  s += rect(266, yB - 22, 300, 10, C.cover, C.wheel) + `<path d="M566,${yB - 22} L592,${yB - 40} L592,${yB - 30} L566,${yB - 12} Z" fill="${C.cover}" stroke="${C.wheel}"/>`;
  s += text(400, yB - 28, 'Deckplatte, klar', { s: 12, c: C.wheel });
  // Rolle, Gabel, Lenkachse, Motor, Riemen
  s += `<circle cx="${wx}" cy="${yB - r}" r="${r}" fill="#d6d1ee" stroke="${C.wheel}" stroke-width="2"/><circle cx="${wx}" cy="${yB - r}" r="${r - 12}" fill="#fff" stroke="${C.wheel}"/><circle cx="${wx}" cy="${yB - r}" r="6" fill="${C.wheel}"/>`;
  s += rect(wx - 8, 176, 16, yB - r - 176, '#9aa7b3') + rect(wx - 8, 168, 90, 16, '#9aa7b3') + rect(wx + 26, 184, 56, 46, '#3a4a55') + text(wx + 54, 204, 'NEMA 8', { c: '#fff', a: 'middle', s: 11 }) + text(wx + 54, 219, 'Vorschub', { c: '#fff', a: 'middle', s: 11 });
  s += `<circle cx="${wx + 40}" cy="${240}" r="9" fill="#fff" stroke="${C.ink}"/><path d="M${wx + 34},${234} L${wx - 7},${yB - r - 8} M${wx + 47},${246} L${wx + 8},${yB - r + 6}" stroke="${C.ink}" stroke-dasharray="3,2"/>`;
  s += line(wx, 96, wx, yB + 40, { c: C.grip, d: '6,4' }) + text(wx - 8, 108, 'Lenkachse', { s: 12, c: C.grip, a: 'end' });
  s += rect(wx - 16, 128, 32, 40, '#c3c9cf') + text(wx - 22, 152, 'Lagerbuchse', { s: 12, a: 'end' });
  // Schwenkarm mit Feder und Hubmagnet, Lenkservo
  s += rect(wx + 16, 134, 330, 18, '#c3c9cf') + `<circle cx="${wx + 330}" cy="143" r="9" fill="#fff" stroke="${C.ink}" stroke-width="2"/>`;
  s += text(wx + 290, 172, 'Drehpunkt am Gestell', { s: 12 });
  s += rect(wx + 100, 100, 64, 34, '#3a4a55') + text(wx + 132, 121, 'Lenkservo', { c: '#fff', a: 'middle', s: 11 }) + line(wx + 100, 116, wx + 4, 124, { w: 2 });
  s += `<path d="M${wx + 200},152 l0,8 l8,4 l-16,8 l16,8 l-16,8 l8,4 l0,10" fill="none" stroke="${C.ink}" stroke-width="1.6"/>` + text(wx + 214, 200, 'Zugfeder: 1–1,5 N an der Rolle', { s: 12 });
  s += rect(wx + 256, 80, 30, 54, '#7a8791') + text(wx + 292, 100, 'Hubmagnet hebt', { s: 12 }) + text(wx + 292, 114, '15 mm (Einlegen)', { s: 12 });
  // Kamera
  s += `<path d="M300,${yB - 34} L356,238 L380,238 Z" fill="${C.feed}" fill-opacity="0.12" stroke="${C.feed}" stroke-dasharray="3,3"/>` + rect(346, 206, 44, 32, C.feed) + text(396, 226, 'Kamera + Lichtstreifen', { s: 12, c: C.feed });
  // Fuß
  s += `<path d="M60,${yB - 2} L150,${yB - 2} L140,${yB - 16} L104,${yB - 16} L104,${yB - 120} L84,${yB - 120} L84,${yB - 16} L60,${yB - 16} Z" fill="#eef1ef" stroke="${C.mach}"/>` + line(94, yB - 150, 94, yB + 26, { w: 2 }) + text(70, yB - 156, 'Nadel', { s: 12 });
  const yd = yB + 62;
  s += line(94, yd, wx, yd, { m: true }) + line(wx, yd, 94, yd, { m: true }) + text((94 + wx) / 2, yd + 16, '21', { a: 'middle', s: 12 });
  s += line(94, yd + 24, 300, yd + 24, { m: true, c: C.feed }) + line(300, yd + 24, 94, yd + 24, { m: true, c: C.feed }) + text(250, yd + 40, '27 bis zur Messlinie', { a: 'middle', s: 12, c: C.feed }) + line(300, yB - 10, 300, yd + 30, { c: C.feed, d: '3,3' });
  // B: Draufsicht
  const ox = 850, oy = 210, k = 7;
  s += text(690, 26, 'B – Draufsicht auf den Nahtstreifen', { b: true });
  const Q = (x, y) => [ox + x * k, oy - y * k - 60];   // mm, Ursprung Nadel, +Y (hinten) oben
  const q = (x, y) => Q(x, y).map((v) => v.toFixed(1)).join(',');
  s += `<path d="M${q(-21, -50)} L${q(12, -50)} Q${q(10.5, -25)} ${q(10, 0)} L${q(-21, 0)} Z" fill="${C.sleeve}" fill-opacity="0.35" stroke="${C.sleeve}"/>`;
  s += `<path d="M${q(2.5, -50)} Q${q(0.4, -25)} ${q(0, 0)}" fill="none" stroke="${C.grip}" stroke-dasharray="5,4"/>`;
  for (let t = 3; t <= 48; t += 5) { const d = 10 + (t / 50) ** 2 * 2, e = (t / 50) ** 2 * 2.5; s += line(...Q(d - 0.4, -t), ...Q(d - 5.4 + e * 0, -t + 0.3), { w: 2.4, c: C.ink }); }
  s += `<g transform="rotate(-6 ${Q(-1, -21).join(' ')})">` + rect(Q(-4, 0)[0], Q(0, -14)[1], 6 * k, 14 * k, '#d6d1ee', C.wheel, 'fill-opacity="0.9"') + '</g>';
  s += line(...Q(4, -27), ...Q(18, -27), { c: C.feed, d: '4,3', w: 1.6 }) + text(Q(18, -27)[0] + 4, Q(0, -27)[1] + 4, 'Messlinie', { s: 12, c: C.feed });
  s += `<circle cx="${ox}" cy="${Q(0, 0)[1]}" r="4" fill="${C.ink}"/>` + text(ox + 8, Q(0, 0)[1] - 6, 'Nadel', { s: 12 });
  s += text(Q(-20, 0)[0], Q(0, -21)[1] + 4, 'Rolle lenkt', { s: 12, c: C.wheel }) + text(Q(-20, 0)[0], Q(0, -21)[1] + 19, '± 35°', { s: 12, c: C.wheel });
  s += text(Q(13, 0)[0], Q(0, -43)[1], 'Schnittkante → Lenkwinkel', { s: 12, c: C.feed }) + text(Q(13, 0)[0], Q(0, -37)[1], 'Teilstriche → Vorschub', { s: 12, c: C.feed });
  s += text(Q(-20, 0)[0], Q(0, -50)[1] + 18, 'rot gestrichelt: Nahtlinie', { s: 12, c: C.grip });
  await writeFile(join(fig, 'abb6-dosierkopf.svg'), doc(1130, 550, s, 'Dosierkopf mit Kamera'));
}

// ------------------------------------------------------------- Abb. 7: Portal und Zuführung, Ansicht von vorn
{
  let s = text(20, 26, 'Ansicht von vorn (Bedienerseite), nicht maßstäblich', { b: true });
  const yT = 430;
  s += rect(40, yT, 930, 22, C.table) + text(50, yT + 16, 'Gleitfläche, bündig mit dem Maschinenbett', { s: 12, c: C.mach });
  // Maschine
  s += rect(560, yT - 150, 250, 52, '#cfd8d3', C.mach) + rect(790, yT - 150, 70, 150, '#b4c0ba', C.mach) + rect(520, yT - 170, 80, 130, '#dfe6e2', C.mach);
  s += line(560, yT - 40, 560, yT - 4, { w: 2 }) + rect(548, yT - 12, 24, 8, '#fff', C.grip) + text(610, yT - 120, 'A6000', { c: C.mach }) + text(798, yT - 70, 'Ständer', { c: C.mach, s: 12 });
  s += lead(470, yT - 190, 540, yT - 160, 'Nähkopf ≈ 200 mm hoch', { a: 'end' });
  // Träger, Körper, Trennblech, Ärmel (schematisch)
  s += rect(150, yT - 5, 560, 5, C.car) + rect(170, yT - 10, 400, 5, C.body, C.body, 'fill-opacity="0.6"') + rect(330, yT - 16, 240, 4, C.sep) + rect(360, yT - 22, 200, 5, C.sleeve, C.sleeve, 'fill-opacity="0.7"');
  s += rect(370, yT - 36, 150, 14, '#e7ecea') + rect(530, yT - 30, 60, 4, C.cover, C.wheel) + rect(556, yT - 38, 10, 16, '#d6d1ee', C.wheel) + rect(566, yT - 40, 60, 5, '#c3c9cf');
  s += lead(600, yT + 44, 561, yT - 30, 'Dosierkopf und Deckplatte (vor der Nadel)', { c: C.wheel });
  // Zuführung von links: Ausleger, θ, Z, XY-Einheit
  s += rect(410, yT - 96, 44, 60, '#3a4a55') + text(432, yT - 62, 'θ', { c: '#fff', a: 'middle' }) + rect(80, yT - 118, 380, 22, C.feed, C.ink, 'fill-opacity="0.35"') + rect(60, yT - 210, 90, 92, '#e7ecea');
  s += text(72, yT - 170, 'X-Y', { b: true }) + text(72, yT - 152, 'Zuführung', { s: 12 }) + text(170, yT - 124, 'Ausleger, Z-Hub 30 mm an der Lagerung', { s: 12, c: C.feed });
  s += line(60, yT - 118, 60, yT, { w: 3 }) + line(150, yT - 118, 150, yT - 0, { w: 0 });
  // Portal: Gestell, Brücke, Z-Säule zum Griffpunkt hinter dem Arm
  s += rect(30, 70, 16, yT - 70, '#c3c9cf') + rect(960, 70, 16, yT - 70, '#c3c9cf') + rect(30, 62, 946, 22, '#c3c9cf') + text(60, 56, 'Portalgestell (eigenes Gestell, Aluprofil 40×80), Brücke ≥ 450 mm über dem Tisch', { s: 12 });
  s += rect(600, 84, 120, 46, '#e7ecea') + text(612, 112, 'X-Y Portal', { b: true }) + rect(640, 130, 40, 60, '#3a4a55') + text(660, 166, 'C', { c: '#fff', a: 'middle' });
  s += rect(652, 190, 16, yT - 190 - 26, '#9aa7b3') + rect(636, yT - 26, 48, 18, C.grip, C.ink, 'fill-opacity="0.5"') + rect(610, yT - 8, 100, 4, C.car);
  s += lead(730, 250, 668, 280, 'Z-Säule Ø ≤ 60 mm, läuft hinter dem Arm');
  s += lead(730, yT - 40, 690, yT - 18, 'Kupplung auf der Trägerlasche');
  s += lead(250, yT - 60, 380, yT - 30, 'Ärmelplatte (führt grob)', { a: 'end' });
  s += lead(250, yT - 40, 340, yT - 15, 'Trennblech (Ladeschublade)', { a: 'end' });
  // Maße
  s += line(1000, 62, 1000, yT, { m: true }) + line(1000, yT, 1000, 62, { m: true }) + text(954, 300, '≥ 450 mm', { a: 'end', s: 12 });
  await writeFile(join(fig, 'abb7-ansicht.svg'), doc(1020, 494, s, 'Portal und Zuführung von vorn'));
}

// ------------------------------------------------------------- Abb. 8: Elektrik
{
  let s = text(20, 26, 'Blockschaltbild Steuerung', { b: true });
  const box = (x, y, w, h, t1, t2, fill = '#eef1ef') => rect(x, y, w, h, fill, C.ink, 'rx="6"') + text(x + w / 2, y + (t2 ? h / 2 - 3 : h / 2 + 5), t1, { a: 'middle', b: true }) + (t2 ? text(x + w / 2, y + h / 2 + 14, t2, { a: 'middle', s: 11.5, c: C.mute }) : '');
  const wire = (x1, y1, x2, y2, t, o = {}) => line(x1, y1, x2, y2, { m: true, ...o }) + (t ? text((x1 + x2) / 2 + (o.dx ?? 0), (y1 + y2) / 2 - 6 + (o.dy ?? 0), t, { a: 'middle', s: 11, c: C.mute }) : '');
  s += box(30, 190, 130, 60, 'PC / Laptop', 'Bahn, Bildauswertung');
  s += box(240, 150, 180, 140, 'Teensy 4.1', 'Echtzeit 1 kHz', '#e3eef9');
  s += wire(160, 220, 240, 220, 'USB');
  // links unten: Sensoren
  s += box(30, 262, 150, 42, 'Kamera 120 Bilder/s', '', '#e3f3e9') + wire(95, 262, 95, 250, '');
  s += box(30, 60, 150, 54, 'Drehgeber', 'Handrad, 600 Imp. + Z');
  s += wire(180, 87, 262, 150, 'A/B/Z');
  s += box(30, 320, 150, 54, 'Endschalter 7×', 'induktiv / mechanisch');
  s += wire(180, 347, 262, 290, 'Eingänge', { dx: 34, dy: 14 });
  // rechts: Achsen
  s += box(520, 50, 190, 54, '4 Treiber Portal', 'X1, X2/Y, C – Closed Loop');
  s += box(520, 122, 190, 54, '3 Treiber Zuführung', 'X, Y, θ – Closed Loop');
  s += box(520, 194, 190, 54, 'TMC2209 + Servo', 'Dosierrolle, Lenkung');
  s += box(520, 266, 190, 54, 'MOSFET-Karte 24 V', 'Fuß, Z-Zylinder 2×, Hubmagnet');
  s += box(520, 338, 190, 54, 'DAC MCP4725 + OPV', 'Pedal-Sollwert (Stufe 2)');
  [77, 149, 221, 293, 365].forEach((y, i) => { s += wire(420, 180 + i * 20, 520, y, ['Step/Dir', 'Step/Dir', 'Step/PWM', 'GPIO', 'I²C'][i], { dx: -22, dy: i > 2 ? 14 : 0 }); });
  s += box(790, 50, 190, 54, 'Motoren Portal', 'NEMA 23, 3 Nm') + box(790, 122, 190, 54, 'Motoren Zuführung', 'NEMA 17') + box(790, 194, 190, 54, 'NEMA 8 + Lenkservo', '24 V und 6 V') + box(790, 266, 190, 54, 'Ventile 24 V', '5/2-Wege') + box(790, 338, 190, 54, 'Steuerkasten A6000', 'Pedal-Eingang');
  [77, 149, 221, 293, 365].forEach((y) => { s += wire(710, y, 790, y); });
  // Sicherheit
  s += box(240, 330, 180, 62, 'Not-Aus-Relais', 'zweikanalig', '#fbe3df');
  s += wire(330, 330, 330, 290, '', {}) + text(338, 314, 'Freigabe', { s: 11, c: C.grip });
  s += `<path d="M420,372 L470,372 L470,420 L885,420 L885,392" fill="none" stroke="${C.grip}" stroke-dasharray="5,4" marker-end="url(#ar)"/>` + text(660, 414, 'Not-Aus: Sollwert auf „Ruhe“ (Relaiskontakt), Treiber-Freigabe aus', { a: 'middle', s: 11.5, c: C.grip });
  s += `<path d="M470,372 L470,30 L615,30 L615,50" fill="none" stroke="${C.grip}" stroke-dasharray="5,4" marker-end="url(#ar)"/>`;
  s += text(30, 440, 'Netzteile: 48 V / 10 A (Schrittmotoren) · 24 V / 5 A (Ventile, Sensoren) · 6 V / 5 A (Servo) · Teensy über USB bzw. 5 V', { s: 12, c: C.mute });
  await writeFile(join(fig, 'abb8-elektrik.svg'), doc(1010, 456, s, 'Blockschaltbild'));
}
// ------------------------------------------------------------- Abb. 9: Regelkreise
{
  let s = text(20, 26, 'Zwei Regelkreise, eine Kamera: Mehrweite und Kante werden gemessen, nicht nur vorgegeben', { b: true });
  const box = (x, y, w, h, t1, t2, fill = '#eef1ef', st = C.ink) => rect(x, y, w, h, fill, st, 'rx="6"') + text(x + w / 2, y + h / 2 - 4, t1, { a: 'middle', b: true }) + text(x + w / 2, y + h / 2 + 14, t2, { a: 'middle', s: 11.5, c: C.mute });
  const w = (x1, y1, x2, y2, t, dy = -8) => line(x1, y1, x2, y2, { m: true, w: 1.3 }) + (t ? text((x1 + x2) / 2, (y1 + y2) / 2 + dy, t, { a: 'middle', s: 11.5, c: C.mute }) : '');
  s += box(20, 60, 160, 62, 'Bahntabelle', 'Soll-Kugelweg je Stich') + box(20, 176, 160, 62, 'Sollabstand', 'Kante 10 mm neben Naht');
  s += box(270, 60, 170, 62, 'Vorschubregler', 'PI, Eingriff ± 10 %', '#ebe8f8', C.wheel) + box(270, 176, 170, 62, 'Lenkregler', 'P + Vorsteuerung, ± 25°', '#ebe8f8', C.wheel);
  s += box(530, 60, 170, 62, 'Schrittmotor', '182 Schritte je Stich') + box(530, 176, 170, 62, 'Lenkservo', '± 35°');
  s += box(790, 104, 170, 90, 'Rolle und Ärmel', '21 mm vor der Nadel', '#fbf1e2', C.sleeve);
  s += w(180, 91, 270, 91, 'Soll') + w(180, 207, 270, 207, 'Soll') + w(440, 91, 530, 91, 'Weg') + w(440, 207, 530, 207, '') + text(472, 199, 'Winkel', { a: 'middle', s: 11.5, c: C.mute }) + w(700, 91, 790, 130, '') + w(700, 207, 790, 170, '');
  s += box(530, 296, 430, 58, 'Kamera, Messlinie 27 mm vor der Nadel', 'zwei Bilder je Stich, ausgelöst vom Drehgeber', '#e3f3e9', C.feed) + w(875, 194, 875, 296, '');
  s += `<path d="M530,312 L508,312 L508,146 L355,146 L355,122" fill="none" stroke="${C.feed}" stroke-width="1.4" marker-end="url(#ar)"/>` + text(364, 164, 'Teilstriche: Ist-Kugelweg', { s: 11.5, c: C.feed });
  s += `<path d="M530,336 L355,336 L355,238" fill="none" stroke="${C.feed}" stroke-width="1.4" marker-end="url(#ar)"/>` + text(364, 328, 'Schnittkante: Ist-Abstand', { s: 11.5, c: C.feed });
  s += box(20, 296, 240, 58, 'Nahtprotokoll', 'Soll und Ist je Stich, gut / prüfen') + `<path d="M530,346 L262,346" fill="none" stroke="${C.ink}" stroke-width="1.3" marker-end="url(#ar)"/>`;
  s += text(20, 388, 'Fällt die Kamera aus oder fehlt ein Strich, läuft die Rolle mit der Bahntabelle weiter; die Naht wird als „prüfen“ gemeldet.', { s: 12, c: C.mute });
  await writeFile(join(fig, 'abb9-regelung.svg'), doc(1000, 406, s, 'Regelkreise der Dosierrolle'));
}

// ------------------------------------------------------------- Abb. 10: Simulationsvergleich bisheriger Plan / Dosierrolle
{
  const data = JSON.parse(await readFile(new URL('../prototyp/aermel-varianten.json', import.meta.url), 'utf8')).faelle;
  const get = (v, k) => data.find((d) => d.variante === v && d.stoerung === String(k));
  const cases = ['ohne Störung', 'Transporteur schiebt 4 % zu wenig', 'Fuß hält Ärmel um 3 % zurück', 'Zuführung schlupft 3 %', 'Ärmel 2 mm / 1 mm verlegt', 'alle Störungen zusammen'];
  const A = '#2a78d6', E = '#eb6834', INK = '#0b0b0b', SEC = '#52514e', GRID = '#e4e3df';
  let s = text(20, 28, 'Mit Dosierrolle und Kamera bleiben die Fehler auch bei Störungen klein (Simulation)', { b: true, s: 15, c: INK });
  s += `<circle cx="28" cy="52" r="5" fill="${A}"/>` + text(40, 56, 'bisheriger Plan (11 Klappfinger)', { s: 12, c: SEC }) + `<circle cx="248" cy="52" r="5" fill="${E}"/>` + text(260, 56, 'neuer Plan (Dosierrolle, Kamera, Deckplatte)', { s: 12, c: SEC });
  const y0 = 112, dy = 34, f = (v) => v.toFixed(1).replace('.', ',');
  const panel = (x0, wd, max, step, title, val) => {
    let g = text(x0, 88, title, { s: 12.5, b: true, c: INK });
    for (let t = 0; t <= max + 1e-9; t += step) { const x = x0 + (t / max) * wd; g += line(x, y0 - 14, x, y0 + 5 * dy + 14, { c: GRID }) + text(x, y0 + 5 * dy + 30, String(t).replace('.', ','), { a: 'middle', s: 11, c: SEC }); }
    cases.forEach((_, k) => {
      const y = y0 + k * dy, a = val(get('A', k)), e = val(get('E', k)), xa = x0 + (a / max) * wd, xe = x0 + (e / max) * wd, lo = Math.min(xa, xe), hi = Math.max(xa, xe);
      g += line(xa, y, xe, y, { c: '#c9c7c0', w: 2 }) + `<circle cx="${xa}" cy="${y}" r="5.5" fill="${A}" stroke="#fff" stroke-width="2"/><circle cx="${xe}" cy="${y}" r="5.5" fill="${E}" stroke="#fff" stroke-width="2"/>`;
      g += text(lo - 9, y + 4, f(lo === xa ? a : e), { a: 'end', s: 11, c: INK }) + text(hi + 9, y + 4, f(hi === xa ? a : e), { s: 11, c: INK });
    });
    return g;
  };
  cases.forEach((c, k) => { s += text(228, y0 + k * dy + 4, c, { a: 'end', s: 12, c: INK }); });
  s += panel(270, 330, 8, 2, 'Fehler der Mehrweite entlang der Naht, Effektivwert [mm]', (d) => d.markeRms);
  s += panel(660, 260, 2.5, 0.5, 'Abstand Naht – Ärmellinie, Mittelwert [mm]', (d) => d.aermel.mittel);
  s += text(20, 340, 'Mehrweitenfehler: Lage der Ärmelmarken gegenüber dem Soll am selben Punkt des Armlochs. Je Fall eine Rechnung über 83 Stiche. Reale Reibwerte sind noch nicht gemessen.', { s: 11.5, c: SEC });
  await writeFile(join(fig, 'abb10-vergleich.svg'), doc(970, 356, s, 'Simulationsvergleich bisheriger und neuer Plan'));
}
console.log('Skizzen geschrieben nach', fig);
