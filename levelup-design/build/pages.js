// Erzeugt ../export/LEVELup-Logos-und-Elemente.docx (öffnet in Apple Pages und Word)
const fs = require('fs'), path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType,
  ShadingType, BorderStyle, AlignmentType, HeadingLevel, PageBreak, LevelFormat, VerticalAlign,
} = require('docx');

const PNG = path.join(__dirname, '..', 'png');
const OUT = path.join(__dirname, '..', 'export');
fs.mkdirSync(OUT, { recursive: true });

const FONT = 'Open Sans';
const DEEP = '122707', GREEN = '71B40F', DARKG = '2E6B0C', PASTEL = 'EEF6E2';
const CONTENT = 9638; // A4 mit 2 cm Rand, in DXA
const HALF = CONTENT / 2;

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), data: b };
}
// Bild in einen Kasten (Pixel bei 96 dpi) einpassen
function img(name, maxW, maxH) {
  const { w, h, data } = pngSize(path.join(PNG, name + '.png'));
  const k = Math.min(maxW / w, maxH / h);
  return new ImageRun({ type: 'png', data, transformation: { width: Math.round(w * k), height: Math.round(h * k) },
    altText: { title: name, description: name, name } });
}
const P = (text, o = {}) => new Paragraph({ spacing: { after: 120 }, ...o.p, children: [new TextRun({ text, font: FONT, size: 22, color: DEEP, ...o.r })] });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const HAND = t => new Paragraph({ keepNext: true, spacing: { before: 200, after: 0 }, children: [new TextRun({ text: t, font: 'Caveat', size: 36, bold: true, color: DARKG })] });
const NOB = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const NOBORDERS = { top: NOB, bottom: NOB, left: NOB, right: NOB, insideHorizontal: NOB, insideVertical: NOB };

// Kachel: Bild + Bildunterschrift. bg: w (weiß), d (dunkel), p (pastell)
function cell([f, t, bg, use], width, maxW, maxH) {
  const fill = bg === 'd' ? DEEP : bg === 'p' ? PASTEL : 'FFFFFF';
  const ink = bg === 'd' ? 'FFFFFF' : DEEP, sub = bg === 'd' ? 'C8E8A3' : DARKG;
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill },
    margins: { top: 200, bottom: 200, left: 200, right: 200 },
    verticalAlign: VerticalAlign.TOP,
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 140 }, children: [img(f, maxW, maxH)] }),
      new Paragraph({ spacing: { after: 20 }, children: [new TextRun({ text: t, font: FONT, size: 20, bold: true, color: ink })] }),
      new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: `${use} · Datei: ${f}`, font: FONT, size: 16, color: sub })] }),
    ],
  });
}
function grid(items, cols = 2, maxH = 170) {
  const cw = Math.floor(CONTENT / cols);
  const maxW = Math.floor(cw / 15) - 30; // DXA → px (1 px = 15 DXA) minus Innenabstand
  const rows = [];
  for (let i = 0; i < items.length; i += cols) {
    const row = items.slice(i, i + cols).map(it => cell(it, cw, maxW, maxH));
    while (row.length < cols) row.push(new TableCell({ width: { size: cw, type: WidthType.DXA }, children: [new Paragraph('')] }));
    rows.push(new TableRow({ cantSplit: true, children: row }));
  }
  return new Table({ width: { size: cw * cols, type: WidthType.DXA }, columnWidths: Array(cols).fill(cw), borders: {
    ...NOBORDERS, insideHorizontal: { style: BorderStyle.SINGLE, size: 24, color: 'FFFFFF' }, insideVertical: { style: BorderStyle.SINGLE, size: 24, color: 'FFFFFF' } }, rows });
}

// ---- Inhalte (wie im Markenblatt) ----
const logos = [
  ['logo-quer-farbig', 'Logo quer, farbig', 'p', 'Standard auf hellem Grund'],
  ['logo-quer-negativ', 'Logo quer, negativ', 'w', 'auf Waldgrün'],
  ['logo-gestapelt-farbig', 'Logo gestapelt, farbig', 'p', 'quadratische Flächen, Roll-up'],
  ['logo-gestapelt-negativ', 'Logo gestapelt, negativ', 'w', 'Plakat, Bühne'],
  ['logo-quer-gruen', 'Logo quer auf Logo-Grün', 'w', 'Banner, Aufkleber'],
  ['logo-gestapelt-gruen', 'Logo gestapelt auf Logo-Grün', 'w', 'T-Shirts, Taschen'],
  ['logo-quer-schwarz', 'Logo quer, schwarz', 'w', 'Einfarbdruck'],
  ['logo-quer-weiss', 'Logo quer, weiß (transparent)', 'd', 'auf Fotos und dunklen Flächen'],
  ['logo-gestapelt-schwarz', 'Logo gestapelt, schwarz', 'w', 'Einfarbdruck'],
  ['logo-gestapelt-weiss', 'Logo gestapelt, weiß (transparent)', 'd', 'auf dunklem Grund'],
  ['logo-wortmarke-farbig', 'Nur Schriftzug', 'p', 'wenn das Signet schon daneben steht'],
  ['logo-wortmarke-negativ', 'Nur Schriftzug, negativ', 'w', 'Fußzeilen, Abspann'],
  ['signet-farbig', 'Signet', 'p', 'Stempel, kleine Flächen'],
  ['signet-negativ', 'Signet, negativ', 'w', 'Buttons, Ecken'],
  ['profilbild-dunkel', 'Profilbild dunkel', 'w', 'Instagram, Facebook'],
  ['profilbild-gruen', 'Profilbild grün', 'w', 'alternative Profilfarbe'],
  ['app-icon-dunkel', 'App-Icon', 'p', 'abgerundet'],
  ['favicon', 'Favicon', 'p', 'Browser-Tab'],
];
const elemente = [
  ['sticker-save-the-date', 'Sticker: Save the Date', 'w', 'rund, gold'],
  ['sticker-plus-1-level', 'Sticker: +1 Level', 'w', 'Störer auf Plakaten und Posts'],
  ['sticker-sprechblase', 'Sprechblase', 'w', '„Bereit fürs nächste Level?"'],
  ['handschrift-hashtag', 'Handschrift #zusammenwedemark', 'p', 'Absender'],
  ['badge-erfolg-praktikum', 'Badge: Praktikum gefunden', 'w', 'Story, Nachbericht'],
  ['badge-erfolg-ausbildung', 'Badge: Ausbildungsplatz klar', 'w', 'Story, Nachbericht'],
  ['chip-datum-dunkel', 'Datum-Chip dunkel', 'w', 'über Fotos'],
  ['chip-datum-hell', 'Datum-Chip hell', 'w', 'auf weißem Grund'],
  ['handschrift-zukunft-gruen', 'Handschrift grün', 'w', 'Claim auf hell'],
  ['handschrift-zukunft-hellgruen', 'Handschrift hellgrün', 'd', 'Claim auf dunkel'],
  ['handschrift-save-the-date', 'Handschrift Save the Date', 'd', 'auf dunkel'],
  ['chips-wege', 'Wege nach der Schule', 'w', 'alle sechs Wege'],
];
const breit = [
  ['level-treppe-hell', 'Level-Treppe hell', 'w', 'Schule bis Berufseinstieg'],
  ['level-treppe-dunkel', 'Level-Treppe dunkel', 'w', 'Präsentation, Bühne'],
  ['fortschrittsbalken-hell', 'Fortschrittsbalken hell', 'w', 'Countdown, Anmeldestand'],
  ['fortschrittsbalken-dunkel', 'Fortschrittsbalken dunkel', 'w', 'Story, Countdown'],
  ['farbstreifen', 'Farbstreifen', 'p', 'wie unter den Fotos der Website'],
  ['farbstreifen-stufen', 'Farbstreifen gestuft', 'p', 'Abschluss von Seiten'],
];
const flaechen = [
  ['muster-chevron-hell', 'Muster hell', 'w', 'Hintergrund'],
  ['muster-chevron-dunkel', 'Muster dunkel', 'w', 'Hintergrund'],
  ['muster-chevron-gruen', 'Muster grün', 'w', 'Hintergrund'],
  ['muster-chevron-hell-kachel', 'Musterkachel hell', 'w', 'nahtlos kachelbar'],
  ['treppen-ecke-gruen', 'Treppen-Ecke grün', 'p', 'rechte untere Ecke'],
  ['treppen-ecke-bunt', 'Treppen-Ecke bunt', 'p', 'rechte untere Ecke'],
];
const vorlagen = [
  ['vorlage-instagram-beitrag', 'Instagram-Beitrag', 'w', '1080 × 1080'],
  ['vorlage-instagram-story', 'Instagram-Story', 'w', '1080 × 1920'],
  ['vorlage-plakat', 'Plakat', 'w', 'Hochformat DIN A'],
  ['vorlage-web-banner', 'Web-Banner', 'w', '1200 × 630'],
];
const farben = [
  ['71B40F', 'Logo-Grün', 'Ring, „up!", Hauptfarbe'], ['449911', 'Grün', 'Flächen, Stufen'],
  ['2E6B0C', 'Dunkelgrün', 'Unterzeile, Text auf hell'], ['1C3A0D', 'Waldgrün', 'Muster auf dunkel'],
  ['122707', 'Waldgrün tief', '„LEVEL", dunkle Flächen'], ['80EA3E', 'Leuchtgrün', 'Akzent auf dunkel'],
  ['C8E8A3', 'Hellgrün', 'Text auf dunkel, Linien'], ['EEF6E2', 'Pastellgrün', 'helle Hintergründe'],
  ['CC3300', 'Rot', 'Farbstreifen'], ['3300DD', 'Blau', 'Farbstreifen'], ['FFCC00', 'Gold', 'Farbstreifen, Sticker'],
  ['44CCDD', 'Türkis', 'Farbstreifen'], ['990088', 'Beere', 'Zitate, sparsam'],
];
function rgb(h) { return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(' / '); }
function farbTabelle() {
  const w = [1300, 2300, 1500, 1938, 2600];
  const c = (t, i, o = {}) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 },
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined, verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({ children: [new TextRun({ text: t, font: FONT, size: 19, bold: !!o.b, color: o.c || DEEP })] })] });
  const line = { style: BorderStyle.SINGLE, size: 4, color: 'C8E8A3' };
  return new Table({ width: { size: CONTENT, type: WidthType.DXA }, columnWidths: w,
    borders: { top: line, bottom: line, left: NOB, right: NOB, insideHorizontal: line, insideVertical: NOB },
    rows: [new TableRow({ tableHeader: true, children: ['Farbe', 'Name', 'HEX', 'RGB', 'Einsatz'].map((t, i) => c(t, i, { b: true, c: DARKG })) }),
      ...farben.map(([h, n, u]) => new TableRow({ children: [c('', 0, { fill: h }), c(n, 1, { b: true }), c('#' + h, 2), c(rgb(h), 3), c(u, 4)] }))] });
}
const bullet = t => new Paragraph({ numbering: { reference: 'b', level: 0 }, spacing: { after: 60 }, children: [new TextRun({ text: t, font: FONT, size: 21, color: DEEP })] });
const br = () => new Paragraph({ children: [new PageBreak()] });

const pixelA = [
  ['pixel-logo-hell', 'Pixel-Logo hell', 'p', 'Game-Variante des Logos'],
  ['pixel-logo-dunkel', 'Pixel-Logo dunkel', 'w', 'auf Waldgrün'],
  ['pixel-signet', 'Pixel-Signet', 'p', 'Avatar, Stempel'],
  ['pixel-signet-sticker', 'Pixel-Signet Sticker', 'p', 'mit weißer Stanzkante'],
];
const ICON_KEYS = [['herz', 'Leben'], ['stern', 'XP'], ['muenze', 'Münze'], ['pokal', 'Pokal'], ['schluessel', 'Schlüssel'], ['hammer', 'Handwerk'], ['laptop', 'Büro & IT'], ['doktorhut', 'Studium'], ['zahnrad', 'Technik'], ['helm', 'Bau'], ['truhe', 'Schatztruhe'], ['brief', 'Bewerbung'], ['lupe', 'Entdecken'], ['pfeil', 'Level up'], ['controller', 'Spielen'], ['handy', 'Social'], ['quest', 'Quest'], ['kochmuetze', 'Gastro'], ['trank', 'Energie'], ['pinsel', 'Kreativ'], ['waage', 'Verwaltung'], ['blatt', 'Grüne Berufe']];
const pixelIcons = ICON_KEYS.map(([k, n]) => ['pixel-icon-' + k, n, 'd', 'Pixel-Icon']);
const pixelB = [
  ['pixel-hud', 'HUD-Leiste', 'w', 'Level, Leben, XP, Münzen'],
  ['pixel-dialog-quest', 'Dialog: Neue Quest', 'w', 'Ankündigung'],
  ['pixel-dialog-erfolg', 'Dialog: Erfolg', 'w', 'Nachbericht, Story'],
  ['pixel-dialog-item', 'Dialog: Item gefunden', 'w', 'Schlüssel zur Zukunft'],
  ['pixel-levelup-popup', 'LEVEL UP! Pop-up', 'd', 'Störer, Video-Einblender'],
  ['pixel-weiterspielen', 'Weiterspielen?', 'w', 'Save the Date im Game-Look'],
];
const pixelC = [
  ['pixel-button-start', 'Button: Drücke Start', 'w', 'Web, Story'], ['pixel-button-los', "Button: Los geht's", 'w', 'Web, Story'],
  ['pixel-button-weiter', 'Button: Weiter', 'w', 'Präsentation'], ['pixel-button-anmelden', 'Button: Stand buchen', 'w', 'für Betriebe'],
  ['pixel-sticker-xp', 'Sticker: +100 XP', 'w', 'Messe-Rallye'], ['pixel-sticker-bereit', 'Sticker: Bereit?', 'w', 'Ankündigung'],
  ['pixel-sticker-bonus', 'Sticker: Bonus', 'w', 'Aktionen am Stand'], ['pixel-sticker-neu', 'Sticker: Neu!', 'w', 'neue Aussteller'],
  ['pixel-figur-1-gruen', 'Figur 1', 'p', 'Spieler:in'], ['pixel-figur-2-tuerkis', 'Figur 2', 'p', 'Spieler:in'],
  ['pixel-figur-3-gold', 'Figur 3', 'p', 'Spieler:in'], ['pixel-figur-4-beere', 'Figur 4', 'p', 'Spieler:in'],
  ['pixel-figur-5-helm', 'Figur 5', 'p', 'mit Bauhelm'], ['pixel-cursor-hand', 'Cursor Hand', 'p', '„Hier klicken"'],
  ['pixel-cursor-pfeil', 'Cursor Pfeil', 'p', 'Zeiger'], ['pixel-trenner-pfeile', 'Trenner', 'w', 'Pfeil-Linie'],
];
const pixelD = [
  ['pixel-figuren-treppe', 'Figuren auf der Treppe', 'w', 'Level 1 bis 4'], ['pixel-fotorahmen', 'Fotorahmen', 'p', 'über Messefotos legen'],
  ['pixel-verlauf-dither', 'Pixel-Verlauf', 'w', 'Boden für Szenen'], ['pixel-konfetti', 'Pixel-Konfetti', 'w', 'Hintergrund'],
  ['pixel-vorlage-instagram', 'Instagram „Bereit?"', 'w', '1080 × 1080'], ['pixel-vorlage-story', 'Story „Neue Quest"', 'w', '1080 × 1920'],
];
const neueLogos = [["logo-neu-1-gaming-hell", "Gaming", "w", "Controller mit Spieltitel. Für Social Media, Sticker und T-Shirts."], ["logo-neu-1-gaming-dunkel", "Gaming, dunkel", "w", "Mit weißer Kontur für dunkle Flächen."], ["logo-neu-2-arbeit-hell", "Arbeit", "w", "Wasserwaage, auf Englisch „level“. Für Betriebe, Banner und Plakate."], ["logo-neu-2-arbeit-dunkel", "Arbeit, dunkel", "w", "Variante für dunkle Flächen."], ["logo-neu-3-mensch-hell", "Mensch", "w", "Das V springt als jubelnde Figur aus der Reihe."], ["logo-neu-3-mensch-dunkel", "Mensch, auf Beere", "w", "Variante auf farbiger Fläche."]];
const altLogos = [["logo-alt-1-stufen-farbig", "Stufen-Badge", "p", "Drei Stufen im Waldgrün-Quadrat, goldenes Ausrufezeichen. Stark als App-Icon und Profilbild."], ["logo-alt-1-stufen-negativ", "Stufen-Badge, negativ", "w", "Variante für dunkle Flächen"], ["logo-alt-2-monogramm-farbig", "Monogramm L↑", "p", "Ein „L\", dessen Strich zum Pfeil nach oben wird, im zw-Grün #449911. Kompakt für Stempel und Buttons."], ["logo-alt-2-monogramm-negativ", "Monogramm L↑, negativ", "w", "Variante für dunkle Flächen"], ["logo-alt-3-sprechblase-farbig", "Sprechblase", "p", "„up!\" in einer Sprechblase: Gespräche statt Prospektstapel. Türkiser Punkt als Akzent aus dem Farbstreifen."], ["logo-alt-3-sprechblase-negativ", "Sprechblase, negativ", "w", "Variante für dunkle Flächen"], ["logo-alt-4-handschrift-farbig", "Handschrift", "p", "„up!\" in Caveat wie die Zeilen auf zusammenwedemark.de, goldener Schwung nach oben. Am persönlichsten."], ["logo-alt-4-handschrift-negativ", "Handschrift, negativ", "w", "Variante für dunkle Flächen"], ["logo-alt-5-emblem-farbig", "Emblem", "p", "Runder Stempel mit Umschrift. Für Aufkleber, Merch und Social Media; Variante in Gold."], ["logo-alt-5-emblem-gold", "Emblem, Gold", "p", "Gold-Variante, auch auf Fotos"], ["logo-alt-6-pegel-farbig", "Level-Meter", "p", "Ansteigende Pegel-Anzeige in Grüntönen, letzte Stufe gold. Klar und ruhig für Briefe und Web."], ["logo-alt-6-pegel-negativ", "Level-Meter, negativ", "w", "Variante für dunkle Flächen"]];
const children = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1600, after: 600 }, children: [img('logo-gestapelt-farbig', 420, 400)] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: 'Logo und Design-Elemente', font: FONT, size: 48, bold: true, color: DEEP })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: 'Die Ausbildungsmesse der Wedemark · Do, 4. März 2027 · Schulzentrum Mellendorf', font: FONT, size: 22, color: DARKG })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 800 }, children: [new TextRun({ text: 'Entwurf für #zusammenwedemark', font: 'Caveat', size: 40, bold: true, color: GREEN })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [img('farbstreifen', 640, 8)] }),
  br(),
  HAND('So arbeitest Du damit'), H1('Benutzung in Pages'),
  bullet('Jedes Bild in diesem Dokument ist ein eigenes Objekt: anklicken, dann kopieren (⌘C) und in Dein Pages-Dokument einfügen (⌘V), verschieben oder an den Ecken größer ziehen.'),
  bullet('Die Bilder sind hochaufgelöste PNGs mit transparentem Hintergrund, wo keiner vorgesehen ist.'),
  bullet('Für Druck in jeder Größe: Im Ordner „PDF (Vektor)" liegt jedes Motiv als PDF. Einfach in Pages hineinziehen, es bleibt gestochen scharf.'),
  bullet('Texte auf den Vorlagen (Datum, Ort) sind Teil der Grafik. Für eigene Texte die Elemente einzeln kombinieren und Text in Pages dazusetzen.'),
  HAND('Die Idee'), H1('Der Schriftzug steigt selbst ein Level auf'),
  P('Das Signet nimmt Ring und grünes „Play"-Dreieck aus dem #zusammenwedemark-Logo und dreht das Dreieck nach oben; zwei Rang-Chevrons darunter zeigen den Aufstieg. Im Schriftzug steht „up!" eine Stufe höher als „LEVEL".'),
  HAND('Schrift'), H1('Schriften'),
  P('Open Sans (ExtraBold für Überschriften, Regular für Text) und Caveat für kurze handgeschriebene Zeilen. Beide kostenlos bei Google Fonts (fonts.google.com); nach der Installation stehen sie in Pages zur Verfügung.'),
  HAND('Regeln'), H1('So bleibt das Logo stark'),
  bullet('Rundum Freiraum lassen, mindestens so breit wie das „L" in LEVEL.'),
  bullet('Querlogo ab 35 mm Breite im Druck, Signet allein ab 16 px.'),
  bullet('„up!" nie auf die Grundlinie zurücksetzen, nicht verzerren, keine Schatten oder Konturen.'),
  bullet('Auf unruhigen Fotos die Negativ-Variante oder die weiße Variante auf einer Fläche verwenden.'),
  br(),
  HAND('Farben'), H1('Farbpalette von zusammenwedemark.de'),
  P('In Pages: Form auswählen → Format → Füllung → Farbe → Farbregler → HEX-Wert eingeben.', { r: { size: 19, color: DARKG } }),
  farbTabelle(),
  br(),
  HAND('Logo'), H1('Logo-Varianten'), grid(logos, 2, 118),
  br(),
  HAND('Drei Richtungen'), H1('Gaming, Arbeit, Mensch'),
  P('Drei eigenständige Logos mit jeweils eigener Schrift, Form und Leitfarbe.', { r: { size: 19, color: DARKG } }),
  grid(neueLogos, 2, 170),
  br(),
  HAND('Alternativen'), H1('Weitere Logo-Konzepte'),
  P('Gleiche Palette, anderer Schwerpunkt: Stufen-Badge, Monogramm, Sprechblase, Handschrift, Emblem und Level-Meter.', { r: { size: 19, color: DARKG } }),
  grid(altLogos, 2, 140),
  br(),
  HAND('Zum Einfügen'), H1('Sticker, Badges und Handschrift'), grid(elemente, 2, 135),
  br(),
  H1('Infografiken und Streifen'), grid(breit, 1, 230),
  br(),
  HAND('Flächen'), H1('Muster und Treppen-Ecken'), grid(flaechen, 2, 170),
  br(),
  HAND('Vorlagen'), H1('Social Media, Plakat und Web'), grid(vorlagen, 2, 330),
  br(),
  HAND('Pixel & Game'), H1('Pixel-Logo und Signet'),
  P('Retro-Variante für Social Media und alles, was Jugendliche ansprechen soll. Tipp: Pixelgrafik beim Vergrößern in Pages als PDF einsetzen, dann bleibt jede Kante scharf.', { r: { size: 19, color: DARKG } }),
  grid(pixelA, 2, 150),
  H1('Pixel-Items'), grid(pixelIcons, 4, 64),
  br(),
  HAND('Pixel & Game'), H1('Spielfenster'), grid(pixelB, 2, 150),
  br(),
  H1('Buttons, Sticker und Figuren'), grid(pixelC, 4, 110),
  br(),
  H1('Szenen, Flächen und Vorlagen'), grid(pixelD, 2, 230),
];

const doc = new Document({
  creator: '#zusammenwedemark', title: 'LEVELup! – Logo und Design-Elemente',
  styles: {
    default: { document: { run: { font: FONT, size: 22, color: DEEP } } },
    paragraphStyles: [{ id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
      run: { font: FONT, size: 36, bold: true, color: DEEP }, paragraph: { spacing: { before: 40, after: 200 }, keepNext: true, outlineLevel: 0 } }],
  },
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '▲', alignment: AlignmentType.LEFT,
    style: { run: { color: GREEN, size: 14 }, paragraph: { indent: { left: 400, hanging: 300 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children }],
});
Packer.toBuffer(doc).then(b => { const f = path.join(OUT, 'LEVELup-Logos-und-Elemente.docx'); fs.writeFileSync(f, b); console.log(f, (b.length / 1e6).toFixed(1) + ' MB'); });
