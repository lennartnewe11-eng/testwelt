// Fertigungsunterlagen Stufe 1: Werkstattzeichnungen der Anbauteile (A4 quer, Maße in mm),
// 3D-Druckdaten (STL), Kennwerte und die Abbildungen der Bauanleitung.
//
//   node tools/stufe1-zeichnungen.mjs
//
// Eingabe:  prototyp/stufe1/aufmass.json   (an der eigenen Maschine gemessen, Abschnitt 4)
// Ausgabe:  prototyp/stufe1/Z*.svg, *.stl, kennwerte.json
//           docs/bilder/stufe1/s*.svg
//
// Die Zeichnungen sind im Maßstab 1:1 angelegt (außer wo im Schriftfeld anders angegeben).
// Ausgedruckt mit „Tatsächliche Größe / 100 %“ dienen sie als Bohrschablone; das Kontrollmaß
// oben links muss dann genau 100 mm messen.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const OUT = 'prototyp/stufe1', FIG = 'docs/bilder/stufe1';
await mkdir(OUT, { recursive: true });
await mkdir(FIG, { recursive: true });
const A = JSON.parse(await readFile(`${OUT}/aufmass.json`, 'utf8'));
const warn = [];

// ------------------------------------------------------------------ abgeleitete Maße
const D_hr = A.A2_handrad_durchmesser, d_flach = A.A3_handrad_ebene_mitte_durchmesser;
const h_achse = A.A4_handradachse_ueber_tisch, s_k = A.A5_kniehebelweg_fuer_8mm_fusshub;
const F_k = A.A6_kniehebelkraft_N, z_k = A.A7_druckpunkt_unter_tischunterseite;
const s_v = A.A8_sollwertgeber_weg_vor, s_z = A.A8_sollwertgeber_weg_zurueck, F_s = A.A8_sollwertgeber_kraft_N;
const r_horn = A.servohebel_radius, SW = A.mutter_m10x125_schluesselweite;

const flansch = Math.min(40, Math.floor(d_flach));                 // Flansch des Handrad-Adapters
if (d_flach < 30) warn.push(`Ebene Fläche in der Handradmitte nur Ø ${d_flach} mm: Klebefläche für den Adapter zu klein, Flansch auf Ø ${flansch} verkleinert – Haftung mit Probestück prüfen.`);
const zyl = { d: 25, hub: 30, flaeche: Math.PI * 12.5 ** 2 };    // ISO 6432 Ø 25
const spalt = zyl.hub - s_k;                                       // Abstand Druckstück ↔ Kniehebelplatte in Ruhe
if (spalt < 2) warn.push(`Kniehebelweg ${s_k} mm: Zylinder mit Hub 30 reicht nicht (Spalt ${spalt} mm < 2 mm). Zylinder Ø 25, Hub 50 nehmen und Langlöcher in Z1 entsprechend verlängern.`);
const druck = Math.min(6, Math.max(2, Math.ceil((1.3 * F_k / zyl.flaeche) * 10 * 2) / 2)); // bar, auf 0,5 gerundet
if (1.3 * F_k / zyl.flaeche * 10 > 6) warn.push(`Kniehebelkraft ${F_k} N braucht mehr als 6 bar: Zylinder Ø 32 vorsehen.`);
// Langloch für den Zylinder in Z1: Druckpunkt z_k ± 15 mm
let schenkelH = 100;
let zMin = Math.max(30, z_k - 15), zMax = z_k + 15;
if (zMax + 11.25 + 8 > schenkelH) { schenkelH = Math.ceil((zMax + 11.25 + 8) / 10) * 10; warn.push(`Druckpunkt ${z_k} mm unter dem Tisch: senkrechter Schenkel von Z1 muss ${schenkelH} mm lang sein (Winkel ${schenkelH} × 60 × 6).`); }
if (z_k < 40) warn.push(`Druckpunkt ${z_k} mm unter dem Tisch liegt sehr hoch: prüfen, ob der Zylinderkörper (Ø 30) unter der Tischplatte Platz hat.`);
const geberL = h_achse + 15;                                       // Länge der Geberplatte Z4b
const theta = (s) => (Math.asin(Math.min(1, s / r_horn)) * 180) / Math.PI;
const th_v = theta(s_v), th_z = theta(s_z);
if (s_v > 0.82 * r_horn) warn.push(`Weg „vor“ ${s_v} mm ist für den Servohebel r = ${r_horn} mm zu groß (> 55°): Hebelloch mit r ≥ ${Math.ceil(s_v / 0.82)} mm nehmen.`);
const M_servo = 3.43, M_bedarf = (F_s * r_horn) / 1000;
if (M_bedarf > 0.5 * M_servo) warn.push(`Federkraft am Sollwertgeber ${F_s} N braucht ${M_bedarf.toFixed(2)} Nm am Servo, mehr als die Hälfte von 3,4 Nm: kleineren Hebelradius oder stärkeren Servo wählen.`);
if (A.A9_tischplattendicke < 35) warn.push(`Tischplatte nur ${A.A9_tischplattendicke} mm: Holzschrauben 5 × 25 statt 30 verwenden.`);

const kennwerte = {
  stand: new Date().toISOString().slice(0, 10), aufmass_gemessen: A.gemessen,
  z1: { schenkel_hoehe: schenkelH, langloch_mitte_von: zMin, langloch_mitte_bis: zMax },
  fusslueftung: { zylinder: 'ISO 6432 Ø 25 Hub 30', spalt_in_ruhe_mm: spalt, druck_bar: druck, kraft_bei_druck_N: Math.round(zyl.flaeche * druck / 10), kniehebelkraft_N: F_k },
  handrad_adapter: { flansch_d: flansch, lehre_aussen_d: D_hr + 8, lehre_tasche_d: +(D_hr + 0.4).toFixed(1) },
  geberplatte: { laenge: geberL, bohrung_mitte_von_unten: h_achse - 10 },
  pedal_servo: { hebelradius: r_horn, winkel_vor_grad: +th_v.toFixed(1), winkel_zurueck_grad: +th_z.toFixed(1), us_je_grad_180: 11.1, us_vor_schaetzung: Math.round(1500 + th_v * 11.1), us_zurueck_schaetzung: Math.round(1500 - th_z * 11.1), moment_bedarf_Nm: +M_bedarf.toFixed(2) },
  abnahme: { stiche_20_laenge_mm: +(20 * A.A10_stichlaenge).toFixed(1) },
  warnungen: warn,
};
await writeFile(`${OUT}/kennwerte.json`, JSON.stringify(kennwerte, null, 2) + '\n');

// ------------------------------------------------------------------ Zeichnen in mm
const de = (v, n = 2) => (Math.round(v * 10 ** n) / 10 ** n).toString().replace('.', ',');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const STYLE = `<style>
.v{stroke:#000;stroke-width:.5;fill:none;stroke-linejoin:round}
.t{stroke:#000;stroke-width:.25;fill:none}
.h{stroke:#000;stroke-width:.3;fill:none;stroke-dasharray:2 1}
.c{stroke:#000;stroke-width:.2;fill:none;stroke-dasharray:6 1.5 1 1.5}
.p{stroke:#555;stroke-width:.3;fill:none;stroke-dasharray:6 1.2 1 1.2 1 1.2}
.d{stroke:#000;stroke-width:.18;fill:none}
.a{fill:#000;stroke:none}
.s{fill:url(#sch);stroke:#000;stroke-width:.5}
.g{fill:#d6d6d6;stroke:#000;stroke-width:.3}
text{font-family:Arial,Helvetica,sans-serif;fill:#000}
</style>`;
const DEFS = `<defs><pattern id="sch" patternUnits="userSpaceOnUse" width="1.6" height="1.6" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#000" stroke-width=".18"/></pattern></defs>`;

const L = (x1, y1, x2, y2, c = 'v') => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const R = (x, y, w, h, c = 'v') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const C = (x, y, r, c = 'v') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const PL = (pts, c = 'v', close = true) => `<path class="${c}" d="M${pts.map((p) => p.join(',')).join(' L')}${close ? ' Z' : ''}"/>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 3.2}" text-anchor="${o.a || 'start'}"${o.b ? ' font-weight="bold"' : ''}${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ''}${o.mid ? ' dominant-baseline="middle"' : ''}${o.fill ? ` style="fill:${o.fill}"` : ''}>${esc(t)}</text>`;
// Mittellinienkreuz
const kreuz = (x, y, r, ü = 2) => L(x - r - ü, y, x + r + ü, y, 'c') + L(x, y - r - ü, x, y + r + ü, 'c');
// Langloch (Stadion) zwischen zwei Mittelpunkten
function langloch(x1, y1, x2, y2, r, c = 'v') {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1e-9, nx = (-dy / l) * r, ny = (dx / l) * r;
  if (l < 1e-6) return C(x1, y1, r, c);
  return `<path class="${c}" d="M${x1 + nx},${y1 + ny} L${x2 + nx},${y2 + ny} A${r},${r} 0 0 0 ${x2 - nx},${y2 - ny} L${x1 - nx},${y1 - ny} A${r},${r} 0 0 0 ${x1 + nx},${y1 + ny} Z"/>`;
}
const pfeil = (x, y, ux, uy) => { const l = 2.6, w = 0.75; return `<path class="a" d="M${x},${y} L${x - ux * l - uy * w},${y - uy * l + ux * w} L${x - ux * l + uy * w},${y - uy * l - ux * w} Z"/>`; };
// Bemaßung zwischen p1 und p2, Maßlinie um off senkrecht versetzt (n = u um 90° gedreht)
function mass(p1, p2, off, text, o = {}) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], n = [-u[1], u[0]], sg = Math.sign(off) || 1;
  const a = [p1[0] + n[0] * off, p1[1] + n[1] * off], b = [p2[0] + n[0] * off, p2[1] + n[1] * off];
  let s = '';
  if (!o.noExt1) s += L(p1[0] + n[0] * sg * 1, p1[1] + n[1] * sg * 1, a[0] + n[0] * sg * 1.5, a[1] + n[1] * sg * 1.5, 'd');
  if (!o.noExt2) s += L(p2[0] + n[0] * sg * 1, p2[1] + n[1] * sg * 1, b[0] + n[0] * sg * 1.5, b[1] + n[1] * sg * 1.5, 'd');
  const innen = l >= 9;
  if (innen) s += L(a[0], a[1], b[0], b[1], 'd') + pfeil(a[0], a[1], -u[0], -u[1]) + pfeil(b[0], b[1], u[0], u[1]);
  else s += L(a[0] - u[0] * 6, a[1] - u[1] * 6, b[0] + u[0] * 6, b[1] + u[1] * 6, 'd') + pfeil(a[0], a[1], u[0], u[1]) + pfeil(b[0], b[1], -u[0], -u[1]);
  let ang = (Math.atan2(u[1], u[0]) * 180) / Math.PI;
  if (ang > 90.01 || ang <= -90.01) ang -= 180 * Math.sign(ang);
  let m = [(a[0] + b[0]) / 2 + n[0] * sg * 2, (a[1] + b[1]) / 2 + n[1] * sg * 2];
  if (!innen && o.textAussen !== false) m = [b[0] + u[0] * 9 + n[0] * sg * 2, b[1] + u[1] * 9 + n[1] * sg * 2];
  if (o.tx) m = [m[0] + o.tx * u[0], m[1] + o.tx * u[1]];
  s += T(m[0], m[1], text, { a: 'middle', mid: true, r: ang.toFixed(2), s: o.s || 3.2 });
  return s;
}
// Hinweislinie mit Pfeil auf Punkt (x,y), Text an (tx,ty)
function hinweis(x, y, tx, ty, text, o = {}) {
  const l = Math.hypot(tx - x, ty - y), u = [(x - tx) / l, (y - ty) / l];
  const lines = Array.isArray(text) ? text : [text];
  const right = o.links ? false : o.rechts ? true : tx >= x;
  const w = Math.max(...lines.map((t) => t.length)) * 1.65;
  let s = L(tx, ty, x, y, 'd') + (o.punkt ? `<circle class="a" cx="${x}" cy="${y}" r=".6"/>` : pfeil(x, y, u[0], u[1]));
  s += L(tx, ty, right ? tx + w : tx - w, ty, 'd');
  lines.forEach((t, i) => { s += T(right ? tx + 0.5 : tx - 0.5, ty - 1 + i * 4.2 + (i ? 1.5 : 0), t, { a: right ? 'start' : 'end', s: 3 }); });
  return s;
}
const ansichtTitel = (x, y, t) => T(x, y, t, { s: 3.6, b: true });

// Zeichnungsblatt A4 quer mit Rahmen, Kontrollmaß, Hinweisen und Schriftfeld
const heute = new Date().toLocaleDateString('de-DE');
function blatt(nr, benennung, inhalt, o) {
  const { werkstoff, stueck, massstab = '1:1', hinweise = [], hx = 10, hy = 150, blattNr } = o;
  let s = R(5, 5, 287, 200) ;
  // Kontrollmaß
  s += L(12, 14, 112, 14, 'v') + [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((k) => L(12 + k, k % 50 ? 12.5 : 11.5, 12 + k, 14, 'd')).join('');
  s += T(12, 19, 'Kontrollmaß 100 mm – mit „Tatsächliche Größe / 100 %“ drucken', { s: 2.6 });
  // Hinweise
  if (hinweise.length) {
    s += T(hx, hy, 'Hinweise', { s: 3.4, b: true });
    let y = hy + 5;
    for (const h of hinweise) {
      const parts = h.match(/.{1,62}(\s|$)/g) || [h];
      parts.forEach((p, i) => { s += T(hx + (i ? 3 : 0), y, (i ? '' : '– ') + p.trim(), { s: 2.75 }); y += 3.6; });
      y += 0.6;
    }
  }
  // Schriftfeld 175 × 28
  const x0 = 117, y0 = 177, w = 175;
  s += R(x0, y0, w, 28) + L(x0, y0 + 11, x0 + w, y0 + 11, 't') + L(x0, y0 + 19.5, x0 + w, y0 + 19.5, 't') + L(x0 + 110, y0, x0 + 110, y0 + 28, 't') + L(x0 + 142, y0 + 11, x0 + 142, y0 + 28, 't');
  const lab = (x, y, t) => T(x + 1, y + 2.6, t, { s: 2 });
  s += lab(x0, y0, 'Benennung') + T(x0 + 1.5, y0 + 9, benennung, { s: 4.6, b: true });
  s += lab(x0 + 110, y0, 'Zeichnungs-Nr.') + T(x0 + 112, y0 + 9, nr, { s: 4.6, b: true });
  s += lab(x0, y0 + 11, 'Werkstoff / Halbzeug') + T(x0 + 1.5, y0 + 17.6, werkstoff, { s: 2.9 });
  s += lab(x0 + 110, y0 + 11, 'Stück') + T(x0 + 112, y0 + 17.6, stueck, { s: 3.2 });
  s += lab(x0 + 142, y0 + 11, 'Maßstab') + T(x0 + 144, y0 + 17.6, massstab, { s: 3.2 });
  s += lab(x0, y0 + 19.5, 'Allgemeintoleranz') + T(x0 + 1.5, y0 + 26.3, 'ISO 2768-m · Kanten gebrochen 0,3 · Maße in mm', { s: 2.7 });
  s += lab(x0 + 110, y0 + 19.5, 'Projekt') + T(x0 + 112, y0 + 26.3, 'Ärmel-Prototyp Stufe 1', { s: 2.4 });
  s += lab(x0 + 142, y0 + 19.5, 'Stand / Blatt') + T(x0 + 144, y0 + 26.3, `${heute} · ${blattNr}`, { s: 2.5 });
  if (!A.gemessen) s += T(290, 174, 'VORLÄUFIG – Aufmaß noch nicht gemessen', { s: 3, a: 'end', b: true, fill: '#b00' });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210">\n<title>${esc(nr + ' ' + benennung)}</title>\n${STYLE}${DEFS}\n<rect width="297" height="210" fill="#fff"/>\n${s}\n${inhalt}\n</svg>\n`;
}
const zeichnungen = [];
async function speichere(datei, svg) { await writeFile(`${OUT}/${datei}`, svg); zeichnungen.push(datei); }
const NBL = 7; // Anzahl Blätter

// ------------------------------------------------------------------ Z1 Halterwinkel Fußlüftung
{
  const B = 80, H = schenkelH, Tt = 60, t = 6, rL = 11.25;
  const x0 = 28, y0 = 42;
  let s = ansichtTitel(x0, y0 - 14, 'Ansicht A – senkrechter Schenkel');
  s += R(x0, y0, B, H) + L(x0, y0 + t, x0 + B, y0 + t, 'h');
  s += langloch(x0 + B / 2, y0 + zMin, x0 + B / 2, y0 + zMax, rL) + L(x0 + B / 2, y0 + zMin - rL - 3, x0 + B / 2, y0 + zMax + rL + 3, 'c');
  s += L(x0 + B / 2 - rL - 2, y0 + zMin, x0 + B / 2 + rL + 2, y0 + zMin, 'c') + L(x0 + B / 2 - rL - 2, y0 + zMax, x0 + B / 2 + rL + 2, y0 + zMax, 'c');
  s += mass([x0, y0], [x0 + B, y0], -7, de(B));
  s += mass([x0, y0 + H], [x0, y0], -8, de(H));
  s += mass([x0 + B, y0], [x0 + B, y0 + zMin], -7, de(zMin), { noExt2: false });
  s += mass([x0 + B, y0], [x0 + B, y0 + zMax], -14, de(zMax));
  s += mass([x0 + B / 2 - rL, y0 + zMax + rL + 4], [x0 + B / 2 + rL, y0 + zMax + rL + 4], 0, de(22.5), { noExt1: true, noExt2: true });
  s += hinweis(x0 + B / 2 + rL * 0.7, y0 + zMax + rL * 0.7, x0 + B / 2 + 8, y0 + H + 10, ['Langloch 22,5 breit', 'für M22×1,5'], { rechts: true });

  const x1 = 140;
  s += ansichtTitel(x1, y0 - 14, 'Ansicht B – von der Seite');
  s += PL([[x1, y0], [x1 + Tt, y0], [x1 + Tt, y0 + t], [x1 + t, y0 + t], [x1 + t, y0 + H], [x1, y0 + H]]);
  s += L(x1, y0 + zMin - rL, x1 + t, y0 + zMin - rL, 'h') + L(x1, y0 + zMax + rL, x1 + t, y0 + zMax + rL, 'h');
  s += L(x1 + 30 - 3.25, y0, x1 + 30 - 3.25, y0 + t, 'h') + L(x1 + 45 + 3.25, y0, x1 + 45 + 3.25, y0 + t, 'h');
  s += mass([x1, y0], [x1 + Tt, y0], -7, de(Tt));
  s += mass([x1 + t, y0 + H], [x1, y0 + H], -6, de(t));
  s += mass([x1 + Tt, y0 + t], [x1 + Tt, y0], 6, de(t));
  // Zylinder als Strichpunktlinie (Lage)
  s += R(x1 + t, y0 + z_k - 13, 62, 26, 'p') + R(x1 - 8, y0 + z_k - 5, 8, 10, 'p');
  s += T(x1 + t + 31, y0 + z_k + 1.2, 'Zylinder Ø 25 (Lage)', { s: 2.6, a: 'middle', fill: '#555' }) + T(x1 - 2, y0 + z_k + 10, '← Kolbenstange', { s: 2.4, a: 'end', fill: '#555' });

  const x2 = 222, y2 = y0;
  s += ansichtTitel(x2 - 6, y0 - 14, 'Ansicht C – waagerechter Schenkel');
  s += R(x2, y2, Tt, B) + L(x2 + t, y2, x2 + t, y2 + B, 'h');
  for (const yy of [20, 60]) s += langloch(x2 + 30, y2 + yy, x2 + 45, y2 + yy, 3.25) + L(x2 + 25, y2 + yy, x2 + 50, y2 + yy, 'c') + L(x2 + 30, y2 + yy - 5, x2 + 30, y2 + yy + 5, 'c') + L(x2 + 45, y2 + yy - 5, x2 + 45, y2 + yy + 5, 'c');
  s += mass([x2, y2 + B], [x2, y2 + 60], -6, '20') + mass([x2, y2 + 60], [x2, y2 + 20], -6, '40') + mass([x2, y2 + 20], [x2, y2], -6, '20');
  s += mass([x2, y2 + B], [x2 + 30, y2 + B], 7, '30') + mass([x2, y2 + B], [x2 + 45, y2 + B], 14, '45');
  s += hinweis(x2 + 45 + 3.25 * 0.7, y2 + 60 + 2.3, x2 + 56, y2 + B + 24, '2× Langloch 6,5 breit', { links: true });
  s += T(x2 + Tt / 2, y2 - 4, 'Blick von oben (liegt an der Tischplatte)', { s: 2.4, a: 'middle' });

  await speichere('Z1_halterwinkel_fusslueftung.svg', blatt('Z1', 'Halterwinkel Fußlüftung', s, {
    werkstoff: 'Alu-Winkel 100 × 60 × 6, EN AW-6060, L = 80', stueck: '1', blattNr: `1/${NBL}`, hy: 158,
    hinweise: [
      'Ausdruck 1:1 aufkleben, Bohrungsmitten ankörnen.',
      'Langlöcher: Endbohrungen (Stufenbohrer bis 22,5 bzw. 6,5), Steg aussägen, feilen.',
      'Zylinder mit zwei Muttern M22×1,5 beidseitig klemmen; Körper unter dem waagerechten Schenkel.',
      'Der waagerechte Schenkel liegt an der Tischunterseite. Befestigung: 2 Holzschrauben 6 × 30 mit Scheibe.',
      `Mitte Langloch = Druckpunkt ${de(z_k)} ± 15 mm unter der Tischunterseite (A7).`,
      `Ruhestellung: Druckstück ${de(spalt)} mm vor der Kniehebelplatte (Hub 30 − Weg ${de(s_k)}).`,
    ],
  }));
}

// ------------------------------------------------------------------ Z2 Druckstück (3D-Druck), Maßstab 2:1
{
  const k = 2, Dd = 30, Ll = 25, sw = SW + 0.4, tT = 8.5, rb = 5.25, lb = 21;
  const x0 = 40, yA = 95;                         // Achse horizontal, Rückseite links
  const P = (x, r) => [x0 + x * k, yA - r * k];
  let s = ansichtTitel(x0, 34, 'Schnitt A–A (durch die Schlüsselflächen)');
  s += PL([P(0, sw / 2), P(0, Dd / 2), P(Ll - 1, Dd / 2), P(Ll, Dd / 2 - 1), P(Ll, -(Dd / 2 - 1)), P(Ll - 1, -Dd / 2), P(0, -Dd / 2), P(0, -sw / 2), P(tT, -sw / 2), P(tT, -rb), P(lb, -rb), P(lb, rb), P(tT, rb), P(tT, sw / 2)], 's');
  s += R(x0 + Ll * k, yA - (Dd / 2) * k, 2 * k, Dd * k, 'g');
  s += L(x0 - 8, yA, x0 + (Ll + 2) * k + 8, yA, 'c');
  s += mass([x0, yA - 15 * k], [x0 + Ll * k, yA - 15 * k], -8, '25');
  s += mass([x0, yA - 15 * k], [x0 + tT * k, yA - 15 * k], -16, de(tT), { textAussen: true });
  s += mass([x0, yA + 15 * k], [x0 + lb * k, yA + 15 * k], 8, '21');
  s += mass([x0 + (Ll + 2) * k, yA + 15 * k], [x0 + (Ll + 2) * k, yA - 15 * k], 10, 'Ø30');
  s += mass([x0 + 13 * k, yA + rb * k], [x0 + 13 * k, yA - rb * k], 0, 'Ø10,5', { noExt1: true, noExt2: true, tx: 0 });
  s += mass([x0 + 4 * k, yA + (sw / 2) * k], [x0 + 4 * k, yA - (sw / 2) * k], 0, `SW ${de(sw, 1)}`, { noExt1: true, noExt2: true });
  s += hinweis(...P(Ll - 0.5, Dd / 2 - 0.5), x0 + Ll * k + 18, 38, '1 × 45°');
  s += hinweis(x0 + (Ll + 1) * k, yA + 10 * k, x0 + Ll * k + 22, yA + 44, ['Gummi 2 mm, Ø 30,', 'aufgeklebt']);
  s += mass([x0 + Ll * k, yA - 15 * k], [x0 + (Ll + 2) * k, yA - 15 * k], -8, '2', { textAussen: true });
  s += T(x0 - 3, yA - 2, 'Kolbenstange →', { s: 2.8, a: 'end' }) + T(x0 + (Ll + 2) * k + 16, yA - 2, '→ Kniehebelplatte', { s: 2.8 });
  // Ansicht von hinten
  const cx = 205, cy = 95;
  s += ansichtTitel(cx - 30, 34, 'Ansicht von hinten');
  s += C(cx, cy, 15 * k) + kreuz(cx, cy, 15 * k);
  const hex = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; const rr = (sw / 2 / Math.cos(Math.PI / 6)) * k; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; });
  s += PL(hex) + C(cx, cy, rb * k);
  s += L(cx - 40, cy - 44, cx - 40, cy - 34, 'v') + L(cx - 40, cy + 34, cx - 40, cy + 44, 'v') + pfeil(cx - 33, cy - 44, 1, 0) + pfeil(cx - 33, cy + 44, 1, 0) + L(cx - 40, cy - 44, cx - 33, cy - 44, 'v') + L(cx - 40, cy + 44, cx - 33, cy + 44, 'v');
  s += T(cx - 44, cy - 43, 'A', { s: 4, b: true }) + T(cx - 44, cy + 46, 'A', { s: 4, b: true }) + L(cx - 40, cy - 34, cx - 40, cy + 34, 'c');
  s += mass([cx - (sw / 2 / Math.cos(Math.PI / 6)) * k, cy + 20 * k], [cx + (sw / 2 / Math.cos(Math.PI / 6)) * k, cy + 20 * k], 0, `Ecken ${de((sw / Math.cos(Math.PI / 6)), 1)}`, { noExt1: true, noExt2: true });
  await speichere('Z2_druckstueck.svg', blatt('Z2', 'Druckstück Fußlüftung', s, {
    werkstoff: 'PETG, 3D-Druck (Datei Z2_druckstueck.stl)', stueck: '1', massstab: '2:1', blattNr: `2/${NBL}`, hy: 150,
    hinweise: [
      'Drucken mit der Vorderseite auf dem Bett, 100 % Füllung oder 5 Wände, Schicht 0,2.',
      `Mutter M10×1,25 (SW ${SW}) von hinten in die Sechskanttasche drücken (warm einpressen).`,
      'Auf die Kolbenstange schrauben, mit der Rod-Mutter kontern.',
      'Gummischeibe Ø 30 × 2 vorn aufkleben (Sekundenkleber für Gummi).',
      'Alternative: POM-Rundstab Ø 30 drehen, Gewinde M10×1,25 16 tief.',
    ],
  }));
}

// ------------------------------------------------------------------ Z3 Handrad-Adapter (2:1) und Zentrierlehre (1:1)
{
  const k = 2, rf = flansch / 2;
  const x0 = 48, yA = 92;
  const P = (x, r) => [x0 + x * k, yA - r * k];
  let s = ansichtTitel(28, 30, 'Z3 Handrad-Adapter – Schnitt, 2:1');
  // Klebeband und Handrad (Strichpunkt)
  s += R(x0 - 1 * k, yA - rf * k, 1 * k, flansch * k, 'g') + L(x0 - 1 * k, yA - 44, x0 - 1 * k, yA + 44, 'p');
  s += T(x0 - 4, yA + 50, 'Handradstirn', { s: 2.6, a: 'end' });
  s += PL([P(0, rf), P(5, rf), P(5, 8), P(17, 8), P(17, 3), P(2, 3), P(2, -3), P(17, -3), P(17, -8), P(5, -8), P(5, -rf), P(0, -rf)], 's');
  s += R(x0 + 2 * k, yA - 3 * k, 30 * k, 6 * k, 'v') + L(x0 + 17 * k, yA - 3 * k, x0 + 17 * k, yA + 3 * k, 't');
  s += L(x0 - 8, yA, x0 + 34 * k, yA, 'c');
  s += mass([x0, yA - rf * k], [x0 + 5 * k, yA - rf * k], -8, '5');
  s += mass([x0, yA - rf * k], [x0 + 17 * k, yA - rf * k], -16, '17');
  s += mass([x0 + 17 * k, yA - 3 * k], [x0 + 32 * k, yA - 3 * k], -10, '15 Überstand');
  s += mass([x0 + 2 * k, yA + rf * k], [x0 + 17 * k, yA + rf * k], 8, '15 tief');
  s += mass([x0 + 10 * k, yA + 8 * k], [x0 + 10 * k, yA - 8 * k], 0, 'Ø16', { noExt1: true, noExt2: true, tx: -3 });
  s += mass([x0 - 9, yA + rf * k], [x0 - 9, yA - rf * k], 0, `Ø${de(flansch)}`, { noExt1: true, noExt2: true });
  s += hinweis(x0 + 26 * k, yA - 3 * k, x0 + 40 * k, yA - 40, ['Zylinderstift Ø 6 m6 × 30', 'eingeklebt (2K-Epoxid)']);
  s += hinweis(x0 + 11 * k, yA + 3 * k, x0 + 40 * k, yA + 30, ['Bohrung Ø 6 H7:', 'gedruckt Ø 5,8, aufreiben']);
  s += hinweis(x0 - 1 * k, yA + (rf - 4) * k, x0 + 22 * k, yA + 52, '3M VHB 4910, 1 mm');

  // Zentrierlehre 1:1
  const xl = 205, yl = 100, Ro = (D_hr + 8) / 2, Rp = (D_hr + 0.4) / 2, Rh = (flansch + 0.3) / 2;
  s += ansichtTitel(185, 30, 'Z3b Zentrierlehre – Schnitt, 1:1');
  s += PL([[xl, yl - Rp], [xl, yl - Ro], [xl + 8.5, yl - Ro], [xl + 8.5, yl - Rh], [xl + 6, yl - Rh], [xl + 6, yl - Rp]], 's');
  s += PL([[xl, yl + Rp], [xl, yl + Ro], [xl + 8.5, yl + Ro], [xl + 8.5, yl + Rh], [xl + 6, yl + Rh], [xl + 6, yl + Rp]], 's');
  s += L(xl - 6, yl, xl + 16, yl, 'c');
  s += mass([xl + 8.5, yl + Ro], [xl + 8.5, yl - Ro], -38, `Ø${de(D_hr + 8, 1)}`);
  s += mass([xl + 8.5, yl + Rp], [xl + 8.5, yl - Rp], -27, `Ø${de(D_hr + 0.4, 1)}`);
  s += mass([xl + 8.5, yl + Rh], [xl + 8.5, yl - Rh], -16, `Ø${de(flansch + 0.3, 1)}`);
  s += mass([xl, yl - Ro], [xl + 6, yl - Ro], -6, '6', { textAussen: true });
  s += mass([xl, yl + Ro], [xl + 8.5, yl + Ro], 6, '8,5', { textAussen: true });
  s += T(xl + 12, yl - Ro + 12, 'Tasche über den', { s: 2.6 }) + T(xl + 12, yl - Ro + 15.5, `Handradrand Ø ${de(D_hr)} (A2)`, { s: 2.6 });
  s += T(xl + 12, yl + 2, 'Flansch des Adapters', { s: 2.6 }) + T(xl + 12, yl + 5.5, 'durch diese Bohrung', { s: 2.6 });
  await speichere('Z3_handrad_adapter.svg', blatt('Z3', 'Handrad-Adapter und Zentrierlehre', s, {
    werkstoff: 'PETG, 3D-Druck (Z3_handrad_adapter.stl, Z3b_zentrierlehre.stl)', stueck: 'je 1', massstab: '2:1 / 1:1', blattNr: `3/${NBL}`, hy: 150,
    hinweise: [
      'Adapter mit dem Flansch auf dem Bett drucken, 100 % Füllung.',
      'Bohrung mit Reibahle Ø 6 H7 von Hand aufreiben, Stift mit 2K-Epoxid einkleben, 24 h aushärten.',
      'Handradstirn mit Isopropanol entfetten. Lehre auf das Handrad setzen, Adapter mit VHB durch die Bohrung der Lehre andrücken (30 s, 100 N), Lehre abziehen.',
      'VHB erreicht die volle Festigkeit nach 24 h: erst dann den Drehgeber kuppeln.',
      'Rundlauf am Stift mit der Messuhr prüfen: ≤ 0,2 mm (Schritt M5).',
    ],
  }));
}

// ------------------------------------------------------------------ Z4a Halterwinkel Drehgeber
{
  const B = 50, H = 60, Tt = 60, t = 5, x0 = 30, y0 = 48;
  let s = ansichtTitel(x0, y0 - 22, 'Ansicht A – senkrechter Schenkel');
  s += R(x0, y0, B, H) + L(x0, y0 + H - t, x0 + B, y0 + H - t, 'h');
  for (const xx of [10, 40]) s += C(x0 + xx, y0 + H - 40, 2.75) + kreuz(x0 + xx, y0 + H - 40, 2.75);
  s += mass([x0, y0], [x0 + B, y0], -8, '50') + mass([x0 + 10, y0], [x0 + 40, y0], -16, '30', {});
  s += mass([x0 + B, y0 + H], [x0 + B, y0], 8, '60') + mass([x0 + B, y0 + H], [x0 + B, y0 + H - 40], 16, '40');
  s += hinweis(x0 + 10 + 2, y0 + H - 40 + 2, x0 + 14, y0 + H + 14, '2× Ø 5,5');
  const x1 = 120;
  s += ansichtTitel(x1, y0 - 22, 'Ansicht B – von der Seite');
  s += PL([[x1, y0], [x1 + t, y0], [x1 + t, y0 + H - t], [x1 + Tt, y0 + H - t], [x1 + Tt, y0 + H], [x1, y0 + H]]);
  s += L(x1, y0 + H - 40 - 2.75, x1 + t, y0 + H - 40 - 2.75, 'h') + L(x1, y0 + H - 40 + 2.75, x1 + t, y0 + H - 40 + 2.75, 'h');
  s += mass([x1, y0 + H], [x1 + Tt, y0 + H], 8, '60') + mass([x1, y0], [x1 + t, y0], -6, '5', {}) + mass([x1 + Tt, y0 + H], [x1 + Tt, y0 + H - t], 6, '5');
  s += T(x1 - 4, y0 + 4, '← zum Handrad', { s: 2.6, a: 'end' }) + hinweis(x1 + 40, y0 + H, x1 + 48, y0 + H + 18, 'Tischplatte', { punkt: true });
  const x2 = 200, y2 = y0;
  s += ansichtTitel(x2, y0 - 22, 'Ansicht C – Grundschenkel von oben');
  s += R(x2, y2, Tt, B) + L(x2 + t, y2, x2 + t, y2 + B, 'v');
  for (const yy of [10, 40]) s += langloch(x2 + 25, y2 + yy, x2 + 45, y2 + yy, 2.75) + L(x2 + 20, y2 + yy, x2 + 50, y2 + yy, 'c');
  s += mass([x2, y2 + B], [x2 + 25, y2 + B], 7, '25') + mass([x2, y2 + B], [x2 + 45, y2 + B], 14, '45');
  s += mass([x2 + Tt, y2 + B], [x2 + Tt, y2 + 40], 7, '10') + mass([x2 + Tt, y2 + 40], [x2 + Tt, y2 + 10], 7, '30') + mass([x2 + Tt, y2 + 10], [x2 + Tt, y2], 7, '10');
  s += hinweis(x2 + 45, y2 + 40 + 2.2, x2 + 52, y2 + B + 24, '2× Langloch 5,5 breit', { links: true });
  await speichere('Z4a_halterwinkel_drehgeber.svg', blatt('Z4a', 'Halterwinkel Drehgeber', s, {
    werkstoff: 'Alu-Winkel 60 × 60 × 5, EN AW-6060, L = 50', stueck: '1', blattNr: `4/${NBL}`, hy: 140,
    hinweise: [
      'Ausdruck 1:1 als Bohrschablone verwenden.',
      'Geberplatte Z4b mit 2 Zylinderschrauben M5 × 20, Scheiben und Stoppmuttern an Ansicht A schrauben.',
      'Lage auf dem Tisch erst bei gekuppeltem Drehgeber anzeichnen (Schritt M5), dann mit 2 Holzschrauben 5 × 30 befestigen.',
      'Die Langlöcher erlauben ± 10 mm in Achsrichtung.',
    ],
  }));
}

// ------------------------------------------------------------------ Z4b Geberplatte
{
  const W = 60, t = 6, Lg = geberL, sc = Lg > 250 ? 0.5 : 1, x0 = 22, y0 = 56;
  const X = (v) => x0 + v * sc, Y = (v) => y0 + v * sc;   // v: Länge (von unten), Breite
  const hy = h_achse - 10;
  let s = ansichtTitel(x0, y0 - 24, 'Ansicht auf die Platte (liegend gezeichnet, links = unten am Tisch)');
  s += R(X(0), Y(0), Lg * sc, W * sc);
  for (const yy of [15, 45]) s += langloch(X(20), Y(yy), X(40), Y(yy), 2.75 * sc) + L(X(16), Y(yy), X(44), Y(yy), 'c');
  s += C(X(hy), Y(30), 10.25 * sc) + kreuz(X(hy), Y(30), 15 * sc);
  s += C(X(hy), Y(30), 15 * sc, 'c');
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; s += C(X(hy + 15 * Math.cos(a)), Y(30 + 15 * Math.sin(a)), 1.7 * sc); }
  s += mass([X(0), Y(0)], [X(Lg), Y(0)], -8, de(Lg));
  s += mass([X(0), Y(0)], [X(hy), Y(0)], -16, de(hy));
  s += mass([X(0), Y(W)], [X(20), Y(W)], 7, '20') + mass([X(0), Y(W)], [X(40), Y(W)], 14, '40');
  s += mass([X(Lg), Y(W)], [X(Lg), Y(0)], 8, '60') + mass([X(0), Y(45)], [X(0), Y(15)], -8, '30');
  s += hinweis(X(hy) + 7 * sc, Y(30) + 7 * sc, X(hy) - 60, Y(W) + 12, ['Ø 20,5 für den Zentrierbund, 3× Ø 3,4 auf Lochkreis Ø 30'], { rechts: true });
  s += hinweis(X(40), Y(45) + 2.5 * sc, X(56), Y(W) + 12, '2× Langloch 5,5 breit', { rechts: true });
  s += T(X(3), Y(W / 2) + 1, 'unten', { s: 2.8 }) + T(X(Lg) - 3, Y(8), 'oben', { s: 2.8, a: 'end' });
  // Kante
  s += ansichtTitel(x0, Y(W) + 24, 'Kante');
  s += R(X(0), Y(W) + 27, Lg * sc, t * sc) + mass([X(Lg), Y(W) + 27 + t * sc], [X(Lg), Y(W) + 27], 6, '6');
  await speichere('Z4b_geberplatte.svg', blatt('Z4b', 'Geberplatte', s, {
    werkstoff: `Alu-Flach 60 × 6, EN AW-6060, L = ${de(Lg)}`, stueck: '1', massstab: sc === 1 ? '1:1' : '1:2', blattNr: `5/${NBL}`, hx: 10, hy: 156,
    hinweise: [
      `Länge und Bohrungsmitte folgen aus Handradachse ${de(h_achse)} über Tisch (A4).`,
      'Lochbild des Drehgebers VOR dem Bohren am gelieferten Geber nachmessen (Datenblatt): Zentrierbund und Lochkreis weichen je nach Hersteller ab.',
      'Langlöcher: ± 10 mm Höhenausgleich.',
      'Drehgeber mit 3 Zylinderschrauben M3 × 10 und Scheiben befestigen: 6 mm Platte + 3–4 mm Gewinde. Gewindetiefe im Geber vorher prüfen (Bauart: 7 mm).',
    ],
  }));
}

// ------------------------------------------------------------------ Z5 Servohalter
{
  const B = 70, H = 60, Tt = 60, t = 5, x0 = 26, y0 = 48, cy = 33;
  let s = ansichtTitel(x0, y0 - 22, 'Ansicht A – Servoschenkel');
  s += R(x0, y0, B, H) + L(x0, y0 + t, x0 + B, y0 + t, 'h');
  s += R(x0 + B / 2 - 20.25, y0 + cy - 10.25, 40.5, 20.5);
  for (const dx of [-24.75, 24.75]) for (const dy of [-5, 5]) s += C(x0 + B / 2 + dx, y0 + cy + dy, 2.15) + kreuz(x0 + B / 2 + dx, y0 + cy + dy, 2.15, 1.2);
  s += mass([x0, y0 + H], [x0 + B, y0 + H], 8, '70') + mass([x0 + B / 2 - 20.25, y0 + H], [x0 + B / 2 + 20.25, y0 + H], 16, '40,5');
  s += mass([x0 + B / 2 - 24.75, y0], [x0 + B / 2 + 24.75, y0], -8, '49,5');
  s += mass([x0, y0 + H], [x0, y0], -8, '60') + mass([x0 + B, y0], [x0 + B, y0 + cy], -8, '33') + mass([x0 + B, y0 + cy - 10.25], [x0 + B, y0 + cy + 10.25], -18, '20,5');
  s += mass([x0 + B / 2 - 24.75 - 6, y0 + cy + 5], [x0 + B / 2 - 24.75 - 6, y0 + cy - 5], 0, '10', { noExt1: true, noExt2: true });
  s += hinweis(x0 + B / 2 + 24.75 + 1.5, y0 + cy + 6.5, x0 + B + 12, y0 + H + 22, '4× Ø 4,3');
  const x1 = 125;
  s += ansichtTitel(x1, y0 - 22, 'Ansicht B – von der Seite');
  s += PL([[x1, y0], [x1 + Tt, y0], [x1 + Tt, y0 + t], [x1 + t, y0 + t], [x1 + t, y0 + H], [x1, y0 + H]]);
  s += L(x1, y0 + cy - 10.25, x1 + t, y0 + cy - 10.25, 'h') + L(x1, y0 + cy + 10.25, x1 + t, y0 + cy + 10.25, 'h');
  s += R(x1 + t, y0 + cy - 10, 30, 20, 'p') + T(x1 + t + 15, y0 + cy + 1, 'Servo', { s: 2.6, a: 'middle', fill: '#555' });
  s += mass([x1, y0], [x1 + Tt, y0], -8, '60') + hinweis(x1 + 40, y0 + t, x1 + 46, y0 + 22, ['Tischunterseite', 'oder Holzleiste'], { punkt: true });
  const x2 = 205, y2 = y0;
  s += ansichtTitel(x2, y0 - 22, 'Ansicht C – Grundschenkel');
  s += R(x2, y2, Tt, B) + L(x2 + t, y2, x2 + t, y2 + B, 'h');
  for (const yy of [15, 55]) s += langloch(x2 + 25, y2 + yy, x2 + 45, y2 + yy, 3.25) + L(x2 + 20, y2 + yy, x2 + 50, y2 + yy, 'c');
  s += mass([x2, y2 + B], [x2 + 25, y2 + B], 7, '25') + mass([x2, y2 + B], [x2 + 45, y2 + B], 14, '45');
  s += mass([x2 + Tt, y2 + B], [x2 + Tt, y2 + 55], 7, '15') + mass([x2 + Tt, y2 + 55], [x2 + Tt, y2 + 15], 7, '40') + mass([x2 + Tt, y2 + 15], [x2 + Tt, y2], 7, '15');
  s += hinweis(x2 + 45, y2 + 55 + 2.6, x2 + 54, y2 + B + 26, '2× Langloch 6,5 breit', { links: true });
  await speichere('Z5_servohalter.svg', blatt('Z5', 'Servohalter Pedal', s, {
    werkstoff: 'Alu-Winkel 60 × 60 × 5, EN AW-6060, L = 70', stueck: '1', blattNr: `6/${NBL}`, hy: 140,
    hinweise: [
      'Fenster: 4 Eckbohrungen Ø 6, mit der Stichsäge (Metallblatt) aussägen, auf Maß feilen; Servo muss ohne Klemmen hineinpassen.',
      'Servo mit 4 Schrauben M4 × 16, Scheiben und Stoppmuttern; die Gummitüllen des Servos weglassen.',
      'Befestigung mit 2 Holzschrauben 6 × 30 unter der Tischplatte oder an einer Holzleiste 40 × 40; Lage nach Z6.',
    ],
  }));
}

// ------------------------------------------------------------------ Z6 Anordnung Pedal-Servo (Prinzip)
{
  let s = ansichtTitel(14, 32, 'Anordnung Servo – Koppelstange – Sollwertgeber (Prinzip, nicht maßstäblich)');
  // Tischplatte
  s += R(14, 40, 170, 8, 'g') + T(16, 46, 'Tischplatte', { s: 2.6 });
  // Sollwertgeber mit Hebel
  s += R(30, 48, 40, 26) + T(50, 63, 'Sollwertgeber', { s: 2.8, a: 'middle' }) + T(50, 67.5, '(Steuerkasten)', { s: 2.4, a: 'middle' });
  const px = 68, py = 70; s += C(px, py, 1.6);
  s += L(px, py, 120, py, 'v') + C(120, py, 1.2) + T(95, py - 2, 'Hebel', { s: 2.6, a: 'middle' });
  s += L(120, py, 120, 76, 'p') + T(122, 79, 'alte Pedalstange ausgehängt', { s: 2.4, fill: '#555' });
  // Koppelstange senkrecht nach unten zum Servo
  const hx = 120, hy = 128;
  s += L(120, py, hx, hy - 0, 'v') + T(123, 100, `Koppelstange M4, Kugelköpfe beidseitig`, { s: 2.6 });
  // Servo und Hebel (Ruhe waagrecht → Stange senkrecht)
  s += R(hx - r_horn - 22, hy - 10, 28, 20, 'v') + T(hx - r_horn - 8, hy + 1, 'Servo', { s: 2.8, a: 'middle', mid: true });
  const sx = hx - r_horn, sy = hy;
  s += C(sx, sy, 2) + L(sx, sy, hx, hy, 'v') + C(hx, hy, 1.2);
  const ang = (d) => [sx + r_horn * Math.cos((-d * Math.PI) / 180), sy + r_horn * Math.sin((-d * Math.PI) / 180)];
  const pv = ang(-th_v), pz = ang(th_z);
  s += L(sx, sy, pv[0], pv[1], 'p') + L(sx, sy, pz[0], pz[1], 'p');
  s += T(pv[0] + 2, pv[1] + 3, `vor: ${de(th_v, 0)}°`, { s: 2.6 }) + T(pz[0] + 2, pz[1] - 1, `zurück: ${de(th_z, 0)}°`, { s: 2.6 });
  s += mass([sx, sy - 12], [hx, hy - 12], 0, `r = ${de(r_horn)}`, { noExt1: true, noExt2: true });
  s += T(14, 150, 'Ruhe: Servohebel steht senkrecht zur Koppelstange, Sollwertgeber in seiner Mittelstellung.', { s: 2.8 });
  // Tabelle Kennwerte
  const tx = 196, ty = 40;
  const rows = [
    ['Weg am Anlenkpunkt vor (A8)', `${de(s_v)} mm`], ['Weg zurück (A8)', `${de(s_z)} mm`], ['Servohebel r', `${de(r_horn)} mm`],
    ['Winkel vor = asin(s/r)', `${de(th_v, 1)}°`], ['Winkel zurück', `${de(th_z, 1)}°`],
    ['Impuls vor (180°-Servo)', `≈ ${Math.round(1500 + th_v * 11.1)} µs`], ['Impuls zurück (180°-Servo)', `≈ ${Math.round(1500 - th_z * 11.1)} µs`],
    ['Federkraft Sollwertgeber (A8)', `${de(F_s)} N`], ['Moment am Servo', `${de(M_bedarf, 2)} Nm (von 3,4)`],
  ];
  s += T(tx, ty - 3, 'Kennwerte aus dem Aufmaß', { s: 3.2, b: true });
  rows.forEach(([a, b], i) => { s += R(tx, ty + i * 6, 88, 6, 't') + L(tx + 56, ty + i * 6, tx + 56, ty + i * 6 + 6, 't') + T(tx + 1.2, ty + i * 6 + 4.2, a, { s: 2.5 }) + T(tx + 57.5, ty + i * 6 + 4.2, b, { s: 2.6 }); });
  s += T(tx, ty + rows.length * 6 + 6, '270°-Servo: 7,4 µs je Grad. Die Werte sind Startwerte;', { s: 2.4 }) + T(tx, ty + rows.length * 6 + 9.5, 'eingelernt wird an der Maschine (Schritt M8).', { s: 2.4 });
  await speichere('Z6_anordnung_pedal_servo.svg', blatt('Z6', 'Anordnung Pedal-Servo', s, {
    werkstoff: 'Gewindestange M4 Edelstahl, 2 Kugelgelenkköpfe M4 (DIN 71802)', stueck: '1', massstab: 'ohne', blattNr: `7/${NBL}`, hy: 158,
    hinweise: [
      'Kugelkopf am Servohebel: Loch auf Ø 4,2 aufbohren, Kugelzapfen mit Mutter M4 und Sicherungslack.',
      'Stangenlänge so einstellen, dass Ruhe bei ≈ 1500 µs liegt (Schritt M8).',
      'Am Ende „vor“ 1–2 mm vor dem Anschlag des Sollwertgebers bleiben: sonst blockiert der Servo und wird heiß.',
    ],
  }));
}

// ------------------------------------------------------------------ STL-Dateien (Rotationsteile und Sechskanttasche)
// Ein Körper aus gestapelten Schichten; jede Schicht ist der Bereich zwischen innerer und äußerer
// Randkurve r(θ) (0 = voll). Alle Flächen werden je Winkelschritt zusammengenäht.
function koerper(schichten, N = 96) {
  const tri = [];
  const pt = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
  const ang = (i) => (2 * Math.PI * (i % N)) / N;   // i = N → exakt derselbe Punkt wie i = 0 (geschlossene Naht)
  const add = (a, b, c) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]]; if (Math.hypot(...n) > 1e-9) tri.push([a, b, c]); };
  const ring = (fi, fo, z, oben) => { for (let i = 0; i < N; i++) { const a0 = ang(i), a1 = ang(i + 1); const P1 = pt(fi(a0), a0, z), P2 = pt(fi(a1), a1, z), Q1 = pt(fo(a0), a0, z), Q2 = pt(fo(a1), a1, z); if (oben) { add(P1, Q1, Q2); add(P1, Q2, P2); } else { add(P1, Q2, Q1); add(P1, P2, Q2); } } };
  const wand = (f, z0, z1, aussen) => { for (let i = 0; i < N; i++) { const a0 = ang(i), a1 = ang(i + 1); const A_ = pt(f(a0), a0, z0), B_ = pt(f(a1), a1, z0), C_ = pt(f(a1), a1, z1), D_ = pt(f(a0), a0, z1); if (aussen) { add(A_, B_, C_); add(A_, C_, D_); } else { add(A_, C_, B_); add(A_, D_, C_); } } };
  const nul = () => 0;
  schichten.forEach((s, k) => { s.innen = s.innen || nul; });
  const groesser = (f, g) => f(0.1) > g(0.1) + 1e-9;
  ring(schichten[0].innen, schichten[0].aussen, schichten[0].z0, false);
  schichten.forEach((s, k) => {
    wand(s.aussen, s.z0, s.z1, true);
    if (s.innen(0.1) > 0) wand(s.innen, s.z0, s.z1, false);
    const o = schichten[k + 1];
    if (!o) { ring(s.innen, s.aussen, s.z1, true); return; }
    if (groesser(s.aussen, o.aussen)) ring(o.aussen, s.aussen, s.z1, true);
    if (groesser(o.aussen, s.aussen)) ring(s.aussen, o.aussen, s.z1, false);
    if (groesser(o.innen, s.innen)) ring(s.innen, o.innen, s.z1, true);
    if (groesser(s.innen, o.innen)) ring(o.innen, s.innen, s.z1, false);
  });
  return tri;
}
function stl(name, tri) {
  const f = (v) => v.toFixed(4);
  let s = `solid ${name}\n`;
  for (const [a, b, c] of tri) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]], l = Math.hypot(...n);
    s += ` facet normal ${n.map((v) => f(v / l)).join(' ')}\n  outer loop\n${[a, b, c].map((p) => `   vertex ${p.map(f).join(' ')}\n`).join('')}  endloop\n endfacet\n`;
  }
  return s + `endsolid ${name}\n`;
}
// Prüfung: geschlossen (jede Kante genau zweimal, gegenläufig) und Volumen
function pruefeNetz(tri) {
  const key = (p) => p.map((v) => v.toFixed(5)).join(',');
  const kanten = new Map();
  let vol = 0;
  for (const [a, b, c] of tri) {
    vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = key(p) + '>' + key(q); kanten.set(k, (kanten.get(k) || 0) + 1); }
  }
  let offen = 0;
  for (const [k, n] of kanten) { const [p, q] = k.split('>'); if (n !== 1 || kanten.get(q + '>' + p) !== 1) offen++; }
  return { dreiecke: tri.length, offeneKanten: offen, volumen_mm3: Math.round(vol) };
}
const kreis = (r) => () => r;
const sechskant = (sw) => (a) => { const s = ((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6; return sw / 2 / Math.cos(s); };
const netze = {
  Z2_druckstueck: koerper([
    { z0: 0, z1: 1, aussen: (a) => 14 + 0 * a },                                // Fase vorn (vereinfacht als Stufe 1 × 1)
    { z0: 1, z1: 4, aussen: kreis(15) },
    { z0: 4, z1: 25 - 8.5, aussen: kreis(15), innen: kreis(5.25) },
    { z0: 25 - 8.5, z1: 25, aussen: kreis(15), innen: sechskant(SW + 0.4) },
  ]),
  Z3_handrad_adapter: koerper([
    { z0: 0, z1: 2, aussen: kreis(flansch / 2) },
    { z0: 2, z1: 5, aussen: kreis(flansch / 2), innen: kreis(2.9) },
    { z0: 5, z1: 17, aussen: kreis(8), innen: kreis(2.9) },
  ]),
  Z3b_zentrierlehre: koerper([
    { z0: 0, z1: 2.5, aussen: kreis((D_hr + 8) / 2), innen: kreis((flansch + 0.3) / 2) },
    { z0: 2.5, z1: 8.5, aussen: kreis((D_hr + 8) / 2), innen: kreis((D_hr + 0.4) / 2) },
  ]),
};
const netzInfo = {};
for (const [name, tri] of Object.entries(netze)) {
  netzInfo[name] = pruefeNetz(tri);
  await writeFile(`${OUT}/${name}.stl`, stl(name, tri));
}

// ------------------------------------------------------------------ Abbildungen der Bauanleitung (Pixel)
const FONT = 'font-family="Arial, Helvetica, sans-serif"';
const K = { ink: '#1c2422', mute: '#6b7773', mach: '#3d4a45', table: '#d9dedb', p24: '#c0392b', gnd: '#1f4e9c', sig: '#1a8f4a', v6: '#d98a1f', v5: '#8e44ad', air: '#2a78d6', box: '#f4f6f5', warn: '#a85d00' };
const fig = (w, h, inner, title) => `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${FONT} font-size="13">\n<rect width="100%" height="100%" fill="#fff"/>\n<title>${esc(title)}</title>\n<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${K.ink}"/></marker></defs>\n${inner}\n</svg>\n`;
const r_ = (x, y, w, h, fill = K.box, stroke = K.ink, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
const t_ = (x, y, t, o = {}) => `<text x="${x}" y="${y}" fill="${o.c || K.ink}" font-size="${o.s || 13}" text-anchor="${o.a || 'start'}"${o.b ? ' font-weight="bold"' : ''}${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ''}>${esc(t)}</text>`;
const l_ = (pts, o = {}) => `<path d="M${pts.map((p) => p.join(',')).join(' L')}" stroke="${o.c || K.ink}" stroke-width="${o.w || 1.6}" fill="none"${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.m ? ' marker-end="url(#ar)"' : ''} stroke-linejoin="round"/>`;
const dot = (x, y, c = K.ink) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`;

// S1 Anbauplan (Ansicht von vorn, schematisch)
{
  let s = t_(20, 28, 'Anbauplan Stufe 1 – Ansicht von vorn (schematisch, nicht maßstäblich)', { b: true, s: 15 });
  s += r_(40, 300, 900, 34, K.table) + t_(50, 322, 'Tischplatte', { c: K.mach });
  // Maschinenkopf
  s += `<path d="M150,300 L150,250 L210,250 L210,120 Q210,90 240,90 L640,90 Q670,90 670,120 L670,300 Z" fill="#e7ecea" stroke="${K.mach}" stroke-width="2"/>`;
  s += r_(560, 300, 80, 34, '#c8d0cc', K.mach) + t_(170, 280, 'Nadel', { s: 12, c: K.mach }) + l_([[190, 250], [190, 290]], { c: K.mach, w: 2 });
  s += t_(400, 160, 'Zoje A6000', { a: 'middle', s: 18, b: true, c: K.mach });
  // Handrad + Drehgeber
  s += r_(670, 140, 26, 120, '#c8d0cc', K.mach) + t_(683, 132, 'Handrad', { a: 'middle', s: 12 });
  s += r_(696, 190, 10, 20, '#fff') + r_(706, 196, 34, 8, '#9aa7b3') + r_(740, 186, 22, 28, '#ccc') + r_(762, 200 - 3, 16, 6, '#9aa7b3');
  s += r_(778, 176, 36, 48, '#fff2cc', K.ink) + t_(770, 168, 'Drehgeber', { a: 'middle', s: 12, b: true });
  s += r_(814, 150, 8, 150, '#c9d3dc') + r_(814, 286, 60, 14, '#c9d3dc');
  s += l_([[701, 212], [640, 78]], { c: K.mute, w: 1 }) + t_(640, 72, 'Z3 Adapter + Stift Ø 6', { s: 12, a: 'end' });
  s += l_([[751, 192], [751, 106]], { c: K.mute, w: 1 }) + t_(700, 100, 'Wellenkupplung 6 × 6', { s: 12 });
  s += l_([[818, 240], [870, 380]], { c: K.mute, w: 1 }) + t_(845, 394, 'Z4b Geberplatte', { s: 12 }) + t_(845, 410, 'Z4a Halterwinkel', { s: 12 });
  // unter dem Tisch: Kniehebel + Zylinder
  s += r_(360, 334, 18, 90, '#c8d0cc', K.mach) + r_(330, 424, 60, 40, '#e7ecea', K.mach) + t_(360, 480, 'Kniehebelplatte', { a: 'middle', s: 12 });
  s += r_(250, 334, 70, 8, '#c9d3dc') + r_(250, 334, 8, 90, '#c9d3dc') + t_(214, 352, 'Z1', { s: 12, b: true });
  s += r_(160, 425, 90, 22, '#fff2cc') + r_(258, 432, 60, 8, '#9aa7b3') + r_(318, 426, 10, 20, '#e0a96d');
  s += t_(160, 465, 'Zylinder Ø 25 × 30', { s: 12 }) + t_(300, 465, 'Z2', { s: 12, b: true });
  s += l_([[200, 425], [200, 395], [120, 395]], { c: K.air, w: 2.5 }) + l_([[230, 447], [230, 500], [120, 500]], { c: K.air, w: 2.5 });
  s += r_(40, 380, 80, 130, '#eaf2fb', K.air) + t_(80, 400, 'Ventil Y1', { a: 'middle', s: 12, b: true }) + t_(80, 416, '5/2, 24 V', { a: 'middle', s: 12 });
  // Sollwertgeber + Servo
  s += r_(560, 334, 120, 50, '#e7ecea', K.mach) + t_(620, 364, 'Steuerkasten', { a: 'middle', s: 12 });
  s += l_([[680, 372], [740, 372]], { w: 3, c: K.mach }) + l_([[740, 372], [740, 440]], { w: 2 }) + r_(700, 440, 60, 36, '#fff2cc') + t_(730, 463, 'Servo', { a: 'middle', s: 12, b: true });
  s += t_(770, 420, 'Koppelstange (Z6)', { s: 12 }) + t_(770, 470, 'Z5 Servohalter', { s: 12 });
  // Elektronikplatte und Taster
  s += r_(880, 450, 100, 70, '#f4f6f5') + t_(930, 476, 'Montage-', { a: 'middle', s: 12 }) + t_(930, 492, 'platte', { a: 'middle', s: 12 }) + t_(930, 508, '(Abb. S4)', { a: 'middle', s: 11, c: K.mute });
  s += r_(880, 240, 100, 40, '#f4f6f5') + [0, 1, 2].map((i) => `<circle cx="${902 + i * 28}" cy="260" r="9" fill="${['#2e9e57', '#d0453a', '#e6b821'][i]}" stroke="${K.ink}"/>`).join('') + t_(930, 296, 'Start / Stopp / Quitt.', { a: 'middle', s: 11 });
  s += t_(20, 560, 'Blau = Druckluft. Elektrische Leitungen: Abb. S2. Lage von Steuerkasten und Kniehebel an der eigenen Maschine aufnehmen (Aufmaß).', { s: 12, c: K.mute });
  await writeFile(`${FIG}/s1-anbauplan.svg`, fig(1000, 570, s, 'Anbauplan Stufe 1'));
}

// S2 Schaltplan mit Pinbelegung
{
  let s = t_(20, 28, 'Schaltplan Stufe 1 mit Pinbelegung', { b: true, s: 15 });
  // Netzseite
  s += r_(20, 50, 130, 50, '#fde8e6') + t_(85, 72, 'Netz 230 V', { a: 'middle', b: true }) + t_(85, 90, 'Wandsteckdose', { a: 'middle', s: 11 });
  s += r_(180, 50, 150, 50, '#fde8e6') + t_(255, 70, 'S0 Not-Aus-', { a: 'middle', b: true }) + t_(255, 88, 'Vorschaltgerät', { a: 'middle', b: true, s: 12 });
  s += r_(360, 50, 150, 50, '#fde8e6') + t_(435, 72, 'Steckdosenleiste', { a: 'middle', b: true, s: 12 }) + t_(435, 90, 'ohne Schalter', { a: 'middle', s: 11 });
  s += l_([[150, 75], [180, 75]], { w: 3, c: K.p24 }) + l_([[330, 75], [360, 75]], { w: 3, c: K.p24 });
  s += r_(560, 40, 170, 34, '#e7ecea') + t_(645, 62, 'Nähmaschine A6000', { a: 'middle', b: true, s: 12 });
  s += r_(560, 84, 170, 34, '#e7ecea') + t_(645, 106, 'G1 Netzteil 24 V / 5 A', { a: 'middle', b: true, s: 12 });
  s += l_([[510, 66], [535, 66], [535, 57], [560, 57]], { w: 3, c: K.p24 }) + l_([[510, 84], [535, 84], [535, 101], [560, 101]], { w: 3, c: K.p24 });
  s += t_(760, 56, 'PC mit USB: eigene Steckdose (nicht über S0) –', { s: 11, c: K.mute }) + t_(760, 72, 'der Teensy bleibt bei Not-Aus an, schaltet aber', { s: 11, c: K.mute }) + t_(760, 88, 'nichts mehr: alle Lasten hängen an den 24 V.', { s: 11, c: K.mute });
  // 24-V-Verteilung
  const yb = 160, yg = 690;
  s += l_([[645, 118], [645, 140], [80, 140], [80, yb]], { c: K.p24, w: 2.2 }) + t_(90, 136, '+24 V über Hohlbuchse X0 → F1 T4A → X1:1…4', { s: 12, c: K.p24 });
  s += l_([[40, yb], [980, yb]], { c: K.p24, w: 2.5 }) + t_(984, yb + 4, '+24 V', { c: K.p24, b: true, s: 12 });
  s += l_([[40, yg], [980, yg]], { c: K.gnd, w: 2.5 }) + t_(984, yg + 4, '0 V / GND', { c: K.gnd, b: true, s: 12 });
  s += t_(44, yg + 20, 'X1:5…8 – einziger gemeinsamer Massepunkt für 24 V, 6 V, Teensy und Drehgeber', { s: 11, c: K.gnd });
  // Teensy
  const tx = 420, ty = 280, tw = 170, th = 380;
  s += r_(tx, ty, tw, th, '#eef6ee', K.ink, 'stroke-width="2"') + t_(tx + tw / 2, ty + 24, 'A1 Teensy 4.1', { a: 'middle', b: true, s: 14 });
  const pinsL = [['2', 'ENC_A'], ['3', 'ENC_B'], ['4', 'ENC_Z'], ['17/A3', 'U24'], ['14', 'START'], ['15', 'STOPP'], ['16', 'QUITT']];
  const pinsR = [['9', 'SERVO'], ['10', 'VENTIL'], ['11', 'LAMPE GRÜN'], ['12', 'LAMPE ROT']];
  const yL = (i) => ty + 80 + i * 34, yR = (i) => ty + 70 + i * 40;
  pinsL.forEach(([p, n], i) => { s += t_(tx + 8, yL(i) + 4, `${p} ${n}`, { s: 12 }) + dot(tx, yL(i), K.sig); });
  pinsR.forEach(([p, n], i) => { s += t_(tx + tw - 8, yR(i) + 4, `${n} ${p}`, { s: 12, a: 'end' }) + dot(tx + tw, yR(i), K.sig); });
  s += t_(tx + tw / 2, ty + th - 44, '3V3 → R1–R3 (3,3 V)', { a: 'middle', s: 11, c: K.sig }) + t_(tx + tw / 2, ty + th - 28, 'VIN → Drehgeber braun (5 V)', { a: 'middle', s: 11, c: K.v5 });
  s += t_(tx + tw / 2, ty + th - 10, 'USB vom PC · GND ↓', { a: 'middle', s: 11, c: K.mute }) + l_([[tx + tw / 2, ty + th], [tx + tw / 2, yg]], { c: K.gnd }) + dot(tx + tw / 2, ty + th, K.gnd);
  // Drehgeber, Leitungen A, B, Z direkt auf die Pins, Pull-ups als Netz „3,3 V“
  s += r_(60, 290, 150, 160, '#fff8e0') + t_(135, 308, 'B1 Drehgeber', { a: 'middle', b: true, s: 12 }) + t_(135, 324, 'E6B2-CWZ6C, 600 I/U', { a: 'middle', s: 11 });
  s += t_(68, 342, 'braun +5 V → VIN', { s: 11, c: K.v5 });
  [['schwarz', 'A'], ['weiß', 'B'], ['orange', 'Z']].forEach(([f, n], i) => { s += t_(68, yL(i) + 4, `${f}: ${n}`, { s: 11 }) + l_([[210, yL(i)], [tx, yL(i)]], { c: K.sig }); });
  s += t_(68, 444, 'blau 0 V', { s: 11, c: K.gnd }) + l_([[210, 440], [222, 440], [222, yg]], { c: K.gnd, w: 1.4 });
  [0, 1, 2].forEach((i) => { const x = 280 + i * 34; s += r_(x - 5, yL(i) - 46, 10, 30, '#fff') + l_([[x, yL(i) - 16], [x, yL(i)]], { c: K.sig, w: 1 }) + dot(x, yL(i), K.sig) + l_([[x, yL(i) - 46], [x, yL(i) - 54]], { c: K.sig, w: 1 }) + t_(x, yL(i) - 58, '3,3 V', { a: 'middle', s: 10, c: K.sig }); });
  s += t_(340, 292, 'R1–R3 2,2 kΩ', { s: 11 });
  s += t_(240, 482, 'Schirm nur an X1:GND', { s: 11, c: K.mute });
  // 24-V-Messung an Pin 17 (Teiler links am Rand)
  const yu = yL(3), xu = 30;
  s += l_([[xu, yb], [xu, 200]], { c: K.p24, w: 1.4 }) + r_(xu - 5, 200, 10, 30, '#fff') + l_([[xu, 230], [xu, yu], [tx, yu]], { c: K.sig }) + dot(xu, yu, K.sig);
  s += r_(xu - 5, yu + 16, 10, 30, '#fff') + l_([[xu, yu], [xu, yu + 16]], { c: K.sig, w: 1 }) + l_([[xu, yu + 46], [xu, yg]], { c: K.gnd, w: 1.2 });
  s += t_(xu + 10, 214, 'R5 15 kΩ', { s: 11 }) + t_(xu + 10, yu + 34, 'R6 1,5 kΩ', { s: 11 });
  s += l_([[150, yu], [150, yu + 14]], { c: K.sig, w: 1 }) + l_([[142, yu + 14], [158, yu + 14]], { w: 2 }) + l_([[142, yu + 19], [158, yu + 19]], { w: 2 }) + l_([[150, yu + 19], [150, 540]], { c: K.gnd, w: 1 }) + dot(150, yu, K.sig) + t_(162, yu + 22, 'C4 100 nF → GND', { s: 11 });
  // Taster
  s += r_(40, 560, 230, 84, '#fff8e0') + t_(155, 578, 'S1 Start (grün, Schließer)', { a: 'middle', s: 11 }) + t_(155, 594, 'S2 Stopp (rot, ÖFFNER)', { a: 'middle', s: 11, b: true }) + t_(155, 610, 'S3 Quittieren (gelb, Schließer)', { a: 'middle', s: 11 }) + t_(155, 630, 'je gegen GND, C1–C3 100 nF am Pin', { a: 'middle', s: 11, c: K.mute });
  [4, 5, 6].forEach((k, i) => { s += l_([[270, 574 + i * 16], [330 + i * 14, 574 + i * 16], [330 + i * 14, yL(k)], [tx, yL(k)]], { c: K.sig, w: 1.4 }); });
  s += l_([[155, 644], [155, yg]], { c: K.gnd, w: 1.4 });
  // rechte Seite: Servo
  const xr = 640;
  s += l_([[tx + tw, yR(0)], [xr + 20, yR(0)]], { c: K.sig }) + r_(xr + 20, yR(0) - 6, 26, 12, '#fff') + t_(xr + 6, yR(0) - 10, 'R4 220 Ω', { s: 11 });
  s += r_(860, 300, 110, 60, '#fff2cc') + t_(915, 322, 'M1 Servo', { a: 'middle', b: true, s: 12 }) + t_(915, 338, 'DS3235', { a: 'middle', s: 11 }) + t_(915, 352, 'gelb Signal', { a: 'middle', s: 10, c: K.mute });
  s += l_([[xr + 46, yR(0)], [860, yR(0)]], { c: K.sig });
  s += r_(760, 190, 110, 56, '#fff2cc') + t_(815, 212, 'A3 DC/DC', { a: 'middle', b: true, s: 12 }) + t_(815, 228, '24 V → 6,0 V', { a: 'middle', s: 11 });
  s += l_([[790, yb], [790, 190]], { c: K.p24 }) + l_([[870, 210], [900, 210], [900, 250]], { c: K.v6, w: 2.2 }) + r_(892, 250, 16, 26, '#fff') + t_(914, 268, 'F2 T5A', { s: 11 }) + l_([[900, 276], [900, 300]], { c: K.v6, w: 2.2 }) + t_(906, 292, '+6 V rot', { s: 10, c: K.v6 });
  s += l_([[960, 360], [960, yg]], { c: K.gnd, w: 1.6 }) + t_(966, 380, 'braun', { s: 10, c: K.gnd }) + l_([[840, 246], [840, 270], [950, 270], [950, yg]], { c: K.gnd, w: 1.2, d: '4,3' }) + t_(845, 285, 'IN−/OUT−', { s: 10, c: K.gnd });
  // MOSFET-Platine und Lasten
  s += r_(640, 420, 150, 170, '#eef2fb') + t_(715, 440, 'A2 MOSFET-Platine', { a: 'middle', b: true, s: 12 }) + t_(715, 456, '4 Kanäle, Optokoppler', { a: 'middle', s: 11 });
  [1, 2, 3].forEach((k, i) => {
    s += l_([[tx + tw, yR(k)], [615, yR(k)], [615, 480 + i * 34], [640, 480 + i * 34]], { c: K.sig, w: 1.4 }) + t_(646, 484 + i * 34, `IN${k}`, { s: 11 });
    s += t_(784, 484 + i * 34, `OUT${k}−`, { s: 11, a: 'end' }) + l_([[790, 480 + i * 34], [830 + i * 0, 480 + i * 34]], { c: K.ink, w: 1.4 });
  });
  s += t_(646, 584, 'GND Eingang → GND', { s: 10, c: K.gnd }) + l_([[700, 590], [700, yg]], { c: K.gnd, w: 1.2 }) + l_([[770, 590], [770, yg]], { c: K.gnd, w: 1.6 }) + t_(776, 610, 'V− Last', { s: 10, c: K.gnd });
  const loads = [['Y1 Ventil Fußlüftung', 'Spule 24 V'], ['H1 Leuchte grün', 'im Start-Taster'], ['H2 Leuchte rot', 'im Stopp-Taster']];
  loads.forEach(([a, b], i) => { const y = 466 + i * 34; s += r_(830, y, 150, 28, '#fff') + t_(838, y + 13, a, { s: 11, b: true }) + t_(838, y + 25, b, { s: 10, c: K.mute }); s += l_([[975, y + 2], [975, yb]], { c: K.p24, w: 1.2 }); });
  s += r_(830, 578, 150, 28, '#fff') + t_(838, 591, 'H3 Leuchte gelb', { s: 11, b: true }) + t_(838, 603, 'fest an: „24 V da“', { s: 10, c: K.mute }) + l_([[905, 606], [905, yg]], { c: K.gnd, w: 1.2 });
  s += l_([[790, 420], [790, 400], [640, 400], [640, yb]], { c: K.p24, w: 1.2, d: '5,3' }) + t_(646, 396, 'V+ Last', { s: 10, c: K.p24 });
  await writeFile(`${FIG}/s2-schaltplan.svg`, fig(1040, 730, s, 'Schaltplan Stufe 1'));
}

// S3 Pneumatikplan
{
  let s = t_(20, 28, 'Pneumatikplan Fußlüftung (Stufe 1)', { b: true, s: 15 });
  // Zylinder
  s += r_(300, 60, 240, 60, '#fff') + l_([[380, 60], [380, 120]], { w: 4 }) + l_([[380, 90], [600, 90]], { w: 4 }) + r_(600, 70, 14, 40, '#e0a96d');
  s += t_(420, 52, '1A Zylinder Ø 25 × 30, doppeltwirkend', { a: 'middle', s: 12, b: true }) + t_(640, 94, 'Druckstück → Kniehebel (ausfahren = Fuß hoch)', { s: 12 });
  // Drosselrückschlagventile
  const drossel = (x, y, lab) => r_(x - 22, y, 44, 44, '#fff') + `<path d="M${x - 10},${y + 6} Q${x},${y + 22} ${x - 10},${y + 38} M${x + 10},${y + 6} Q${x},${y + 22} ${x + 10},${y + 38}" stroke="${K.ink}" fill="none" stroke-width="1.4"/>` + t_(x + 30, y + 26, lab, { s: 12 });
  s += l_([[320, 120], [320, 160]], { c: K.air, w: 2.4 }) + drossel(320, 160, '1V2 Drossel-Rückschlag (Abluft)');
  s += l_([[520, 120], [520, 140], [700, 140], [700, 160]], { c: K.air, w: 2.4 }) + drossel(700, 160, '1V3 Drossel-Rückschlag (Abluft)');
  s += t_(326, 140, 'Kolbenseite', { s: 11, c: K.mute }) + t_(526, 136, 'Stangenseite', { s: 11, c: K.mute });
  // Ventil 5/2
  const vx = 380, vy = 280, cw = 90, ch = 70;
  s += r_(vx, vy, cw, ch, '#fff') + r_(vx + cw, vy, cw, ch, '#fff');
  // Anschlüsse (Abstand vom linken Rand eines Feldes): oben 4 und 2, unten 5, 1, 3
  const o4 = 22, o2 = 68, o5 = 12, o1 = 45, o3 = 78, xa = vx, xr = vx + cw;      // xa: Feld „bestromt“, xr: Feld „Ruhe“
  s += l_([[xa + o1, vy + ch], [xa + o4, vy + 2]], { m: true, w: 1.4 }) + l_([[xa + o2, vy], [xa + o3, vy + ch - 2]], { m: true, w: 1.4 });
  s += l_([[xr + o1, vy + ch], [xr + o2, vy + 2]], { m: true, w: 1.4 }) + l_([[xr + o4, vy], [xr + o5, vy + ch - 2]], { m: true, w: 1.4 });
  s += r_(vx - 40, vy + 15, 40, 40, '#fff') + l_([[vx - 34, vy + 50], [vx - 6, vy + 20]], { w: 1.4 }) + t_(vx - 70, vy + 40, 'Y1', { s: 13, b: true }) + t_(vx - 120, vy + 58, '24 V, Pin 10', { s: 11, c: K.mute });
  s += `<path d="M${vx + 2 * cw},${vy + 35} l10,-12 l10,24 l10,-24 l10,24 l10,-12" stroke="${K.ink}" fill="none" stroke-width="1.4"/>` + t_(vx + 2 * cw + 60, vy + 40, 'Feder', { s: 11 });
  s += t_(vx + 45, vy + ch + 16, 'bestromt', { a: 'middle', s: 11, c: K.mute }) + t_(vx + cw + 45, vy - 30, 'Ruhe (stromlos) – Anschlüsse an diesem Feld', { a: 'middle', s: 11, c: K.mute });
  s += t_(xr + o4 - 12, vy - 8, '4', { s: 12, b: true }) + t_(xr + o2 + 4, vy - 8, '2', { s: 12, b: true });
  s += l_([[xr + o4, vy], [xr + o4, 240], [320, 240], [320, 204]], { c: K.air, w: 2.4 }) + l_([[xr + o2, vy], [xr + o2, 240], [700, 240], [700, 204]], { c: K.air, w: 2.4 });
  s += t_(xr + o1 + 5, vy + ch + 18, '1', { s: 12, b: true }) + t_(xr + o5 - 14, vy + ch + 18, '5', { s: 12, b: true }) + t_(xr + o3 + 6, vy + ch + 18, '3', { s: 12, b: true });
  s += l_([[xr + o1, vy + ch], [xr + o1, vy + ch + 60]], { c: K.air, w: 2.4 });
  const sd = (x, y) => `<path d="M${x - 10},${y} L${x + 10},${y} L${x},${y + 14} Z" fill="#fff" stroke="${K.ink}"/>`;
  s += l_([[xr + o5, vy + ch], [xr + o5, vy + ch + 22]], { w: 1.4 }) + sd(xr + o5, vy + ch + 22) + l_([[xr + o3, vy + ch], [xr + o3, vy + ch + 22]], { w: 1.4 }) + sd(xr + o3, vy + ch + 22);
  s += t_(xr + 110, vy + ch + 34, 'Schalldämpfer an 3 und 5', { s: 11 });
  // Wartungseinheit
  const wy = vy + ch + 60;
  s += r_(vx + cw - 20, wy, 130, 50, '#eaf2fb', K.air) + t_(vx + cw + 45, wy + 22, '0Z1 Filter-Druckregler', { a: 'middle', s: 11, b: true }) + t_(vx + cw + 45, wy + 40, `mit Manometer, ${de(druck, 1)} bar`, { a: 'middle', s: 11 });
  s += l_([[vx + cw + 45, wy + 50], [vx + cw + 45, wy + 80]], { c: K.air, w: 2.4 }) + `<circle cx="${vx + cw + 45}" cy="${wy + 92}" r="12" fill="#fff" stroke="${K.ink}"/>` + t_(vx + cw + 65, wy + 97, 'Druckluft 6 bar (Kompressor, Kupplung)', { s: 11 });
  s += t_(20, 600, 'Ruhe (stromlos): 1 → 2 → Stangenseite, Zylinder eingefahren, Fuß unten. Bestromt: 1 → 4 → Kolbenseite, Zylinder fährt aus, Fuß hebt.', { s: 12 });
  s += t_(20, 618, `Fällt Strom oder Luft aus, senkt sich der Fuß durch seine eigene Feder. Kraft bei ${de(druck, 1)} bar: ${Math.round(zyl.flaeche * druck / 10)} N (gemessene Kniehebelkraft ${F_k} N, Faktor ≥ 1,3).`, { s: 12 });
  await writeFile(`${FIG}/s3-pneumatik.svg`, fig(1000, 640, s, 'Pneumatikplan Fußlüftung'));
}

// S4 Montageplatte (Maßstab 1:4, 1 mm = 1,6 px)
{
  const k = 1.6, ox = 60, oy = 70;
  const P = (x, y) => [ox + x * k, oy + y * k];
  const box = (x, y, w, h, fill, lab, sub) => { const [a, b] = P(x, y); return r_(a, b, w * k, h * k, fill) + t_(a + (w * k) / 2, b + (h * k) / 2 - (sub ? 2 : -4), lab, { a: 'middle', s: 12, b: true }) + (sub ? t_(a + (w * k) / 2, b + (h * k) / 2 + 14, sub, { a: 'middle', s: 10, c: K.mute }) : ''); };
  let s = t_(20, 28, 'Montageplatte Stufe 1 – Multiplex 400 × 300 × 12 (Lageplan, Maßstab etwa 1:4)', { b: true, s: 15 });
  s += r_(ox, oy, 400 * k, 300 * k, '#f3e7d3', '#8a6d3b', 'stroke-width="2"');
  // Verdrahtungskanal oben und mitte
  s += box(10, 10, 380, 25, '#dfe5e2', 'Verdrahtungskanal 25 × 25');
  s += box(10, 150, 380, 25, '#dfe5e2', 'Verdrahtungskanal');
  // Hutschiene mit Klemmen und Sicherungen
  s += box(10, 45, 380, 35, '#eceff1', '', '');
  const kl = ['X0+', 'F1', 'X1:1', '2', '3', '4', '5', '6', '7', '8', 'F2', 'X2:1', '2', '3', '4', '5', '6', '7', '8'];
  kl.forEach((n, i) => { const [a, b] = P(16 + i * 19.5, 48); s += r_(a, b, 17 * k, 29 * k, n.startsWith('F') ? '#ffe9a8' : (i >= 2 && i <= 5) ? '#f6c9c3' : (i >= 6 && i <= 9) ? '#c9d8f2' : '#fff') + t_(a + 13.6, b + 28, n, { a: 'middle', s: 10 }); });
  s += t_(ox + 4, oy + 92 * k, 'Hutschiene: X0+ 24 V ein · F1 T4A · X1:1–4 +24 V · X1:5–8 0 V (je gebrückt) · F2 T5A · X2:1–8 Abgänge zu Ventil, Leuchten, Servo, Tastern (7.4)', { s: 11 });
  s += box(10, 100, 90, 45, '#fff2cc', 'A3 DC/DC', '24 → 6,0 V');
  s += box(110, 100, 110, 45, '#eef2fb', 'A2 MOSFET', '4 Kanäle');
  s += box(230, 100, 70, 45, '#fde8e6', 'X0', 'Hohlbuchse 24 V');
  s += box(10, 185, 250, 105, '#eef6ee', 'Lochrasterplatine 160 × 100', 'Teensy 4.1 auf Klemmenadapter, R1–R6, C1–C4, Schraubklemmen');
  s += box(270, 185, 120, 105, '#fff', 'Kabeleinführung', 'Zugentlastung mit Kabelbindern');
  ['Komponenten mit Holzschrauben 3 × 12 auf Abstandshaltern 5 mm befestigen.', 'Netzteil G1 bleibt als Tischnetzteil außerhalb, nur sein 24-V-Stecker kommt an X0.', 'Farben: rot +24 V, blau 0 V, orange +6 V, weiß/grün Signale. Jede Ader mit Aderendhülse und Klemmen-Nummer.'].forEach((z, i) => { s += t_(ox, oy + 300 * k + 26 + i * 18, z, { s: 12 }); });
  await writeFile(`${FIG}/s4-montageplatte.svg`, fig(780, 640, s, 'Montageplatte Stufe 1'));
}

// S5 Drehgeber-Anbau (Schnitt durch die Handradachse)
{
  const k = 4, ox = 120, oy = 220;                     // 1 mm = 4 px, ox = Handradstirn
  const X = (mm) => ox + mm * k, Y = (mm) => oy - mm * k;
  let s = t_(20, 28, 'Drehgeber-Anbau – Schnitt durch die Handradachse (Maße in mm, Maßstab etwa 4:1)', { b: true, s: 15 });
  s += r_(X(-14), Y(D_hr / 2 > 40 ? 40 : D_hr / 2), 14 * k, Math.min(D_hr, 80) * k, '#c8d0cc', K.mach) + t_(X(-7), Y(-41) + 18, 'Handrad', { a: 'middle', s: 12 });
  s += r_(X(-1), Y(flansch / 2), 1 * k, flansch * k, '#bbb') + r_(X(0), Y(flansch / 2), 5 * k, flansch * k, '#f6c9a0', K.ink) + r_(X(5), Y(8), 12 * k, 16 * k, '#f6c9a0', K.ink);
  s += r_(X(2), Y(3), 30 * k, 6 * k, '#9aa7b3') + r_(X(22), Y(9.5), 25 * k, 19 * k, 'none', K.ink, 'stroke-dasharray="6,3" stroke-width="1.5"');
  s += r_(X(40), Y(3), 15 * k, 6 * k, '#9aa7b3');
  const gx = 55;                                       // Flanschfläche des Gebers = Rückseite der Geberplatte
  s += r_(X(gx - 5), Y(10), 5 * k, 20 * k, '#fff2cc') + r_(X(gx), Y(20), 35 * k, 40 * k, '#fff2cc') + t_(X(gx + 22), Y(0) + 5, 'Drehgeber', { a: 'middle', s: 13, b: true });
  s += r_(X(gx - 6), Y(42), 6 * k, 32 * k - 1, '#c9d3dc') + r_(X(gx - 6), Y(-10.25), 6 * k, 29.75 * k, '#c9d3dc') + t_(X(gx - 3) + 18, Y(38), 'Z4b Geberplatte (6 mm)', { s: 12, b: true });
  s += l_([[X(-20), oy], [X(100), oy]], { c: K.mute, w: 1, d: '12,4,2,4' });
  const lab = (x, y, tx, ty, t) => l_([[x, y], [tx, ty]], { c: K.mute, w: 1 }) + t_(tx + 4, ty + 4, t, { s: 12 });
  const yl = Y(-62);
  s += lab(X(-0.5), Y(-15), X(-24), yl, 'VHB 1 mm') + lab(X(3), Y(-15), X(4), yl, `Z3 Adapter, Flansch Ø ${de(flansch)}`);
  s += lab(X(12), Y(2), X(8), Y(38), 'Stift Ø 6 × 30') + lab(X(30), Y(-9.5), X(24), yl + 20, 'Balgkupplung 6 × 6, 25 lang: Stift 10 mm, Geberwelle ≥ 7 mm gesteckt') + lab(X(45), Y(-2), X(66), yl, 'Geberwelle Ø 6');
  const dimH = (a, b, y, t) => l_([[X(a), y], [X(b), y]], { w: 1 }) + l_([[X(a), y - 6], [X(a), y + 6]], { w: 1 }) + l_([[X(b), y - 6], [X(b), y + 6]], { w: 1 }) + t_((X(a) + X(b)) / 2, y - 5, t, { a: 'middle', s: 12 });
  s += dimH(0, 17, Y(-30), '17') + dimH(17, 32, Y(-30), '15') + dimH(0, gx, Y(-38), `≈ ${gx} Handradstirn – Flanschfläche des Gebers`) + dimH(47, gx - 6, Y(30), '≥ 2');
  ['Der Geber sitzt fest am Tisch, das Handrad schwingt mit dem Kopf auf dessen Gummilagern:', 'die Balgkupplung gleicht bis 0,3 mm Versatz aus. Zum Umlegen des Kopfes die Kupplung', 'am Stift lösen (Madenschraube), nicht den Adapter.'].forEach((z, i) => { s += t_(20, 520 + i * 18, z, { s: 12 }); });
  await writeFile(`${FIG}/s5-drehgeber.svg`, fig(760, 580, s, 'Drehgeber-Anbau'));
}

console.log('Zeichnungen:', zeichnungen.join(', '));
console.log('STL:', Object.entries(netzInfo).map(([k, v]) => `${k} ${v.dreiecke} Dreiecke, offene Kanten ${v.offeneKanten}, ${v.volumen_mm3} mm³`).join('; '));
console.log('Kennwerte:', JSON.stringify(kennwerte.fusslueftung), JSON.stringify(kennwerte.pedal_servo));
if (warn.length) console.log('WARNUNGEN:\n- ' + warn.join('\n- '));
