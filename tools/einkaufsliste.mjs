// Einkaufsliste für den Prototyp „Ärmel einsetzen“ an der Zoje A6000.
// Erzeugt prototyp/einkaufsliste.csv und docs/prototyp-einkaufsliste.md.
//   node tools/einkaufsliste.mjs
//
// Preise: Richtwerte in Euro inkl. MwSt. (Stand Ende 2026, Versandhandel; von–bis je Stück).
// Die untere Grenze entspricht Importware/Marktplatz, die obere Markenware vom Fachhandel.
// stufe: ab welcher Ausbaustufe das Teil gebraucht wird (1 … 4); opt: nur bei Bedarf.
import { mkdir, writeFile } from 'node:fs/promises';

const G = (id, name, note) => ({ id, name, note });
const groups = [
  G('A', 'Nähmaschine: Zubehör und Verbrauch', 'Nähmaschinen-Fachhandel'),
  G('B', 'Maschinenanbau: Fußlüftung, Pedal, Drehgeber', 'Pneumatik- und Elektronik-Versand'),
  G('C', 'Gleitfläche und Gestell', 'Baumarkt, Profil-Versand'),
  G('D', 'Werkstückträger und Kalibrierplatte', 'Kunststoffhandel, Laserservice'),
  G('E', 'Körperportal X-Y-C-Z', 'CNC-Zubehör-Versand'),
  G('F', 'Ärmelzuführung X-Y-θ-Z mit Platte und Dosierkopf', 'CNC-Zubehör, Modellbau, 3D-Druck'),
  G('G', 'Trennblech mit Ladeschublade, Deckplatte', 'Metall- und Kunststoffhandel, Laserservice'),
  G('H', 'Steuerung und Elektrik', 'Elektronik-Versand, Elektro-Großhandel'),
  G('I', 'Pneumatik-Versorgung', 'Pneumatik-Versand, Baumarkt'),
  G('J', 'Messen, Einrichten, Kamera', 'Werkzeughandel, Elektronik-Versand'),
];

// [Gruppe, Bezeichnung, Spezifikation, Menge, Preis von, Preis bis, Stufe, Hinweis, optional]
const items = [
  ['A', 'Nähfuß mit PTFE-Sohle (Teflonfuß)', 'Standard-Steppstichfuß für Industrie-Flachbett, Schaftbefestigung, z. B. Typ T35/MT-18', 1, 5, 12, 1, 'bremst die obere Lage weniger; ab Stufe 3 Zehen vor der Nadel auf 12 mm kürzen (Platz für die Dosierrolle)'],
  ['A', 'Maschinennadeln Kugelspitze', 'System DB×1 / 16×231 / 1738, SUK, Nm 70, 10 Stück', 1, 4, 8, 1, 'Maschenware; Nadelsystem am Typenschild prüfen'],
  ['A', 'Maschinennadeln Kugelspitze', 'wie oben, Nm 75, 10 Stück', 1, 4, 8, 1, 'Ausweichstärke'],
  ['A', 'Nähgarn', 'Polyester-Umspinnzwirn Nm 120 (Tex 25), Kone 5 000 m, Farbe kontrastierend', 2, 6, 14, 1, 'Ober- und Unterfaden; Kontrastfarbe erleichtert das Messen'],
  ['A', 'Spulen', 'passend zum Greifer der A6000 (Standard-Steppstichspule Alu)', 5, 0.5, 1.5, 1, ''],
  ['A', 'Single Jersey', '95 % CO / 5 % EL, ≈ 180 g/m², 150 cm breit', 3, 9, 15, 1, 'Meterware; reicht für rund 25 Körper und Ärmel'],
  ['A', 'Sprühstärke', 'Bügelhilfe/Sprühstärke 400 ml', 1, 3, 6, 3, 'nur auf die 15 mm an der Schnittkante, gegen das Einrollen; wäscht sich aus'],
  ['A', 'Nähgarn dehnbar', 'dehnbarer Steppstichfaden, Etikett-Nr. 120 (Tex ≈ 27), Dehnung 40–80 %, z. B. Coats Eloflex 120, Kone', 2, 8, 20, 3, 'Ober- und Unterfaden der Ärmelnaht: Steppstich mit normalem Garn reißt, wenn der Jersey gedehnt wird'],
  ['A', 'Transporteur und Stichplatte fein', 'Ausführung für leichte Stoffe passend zur A6000', 1, 15, 35, 3, 'nur wenn der Standard-Transporteur den Jersey markiert', true],

  ['B', 'Pneumatikzylinder Fußlüftung', 'doppeltwirkend, ISO 6432, Ø 25 mm, Hub 30 mm, Kolbenstange M10×1,25, Befestigungsgewinde M22×1,5 mit Mutter, Anschlüsse G1/8', 1, 18, 40, 1, 'drückt auf die Kniehebelplatte; Befestigung im Halterwinkel Z1'],
  ['B', '5/2-Wegeventil', '24 V DC, G1/8, monostabil mit Federrückstellung, mit Leitungsdose und LED', 1, 12, 25, 1, 'Fußlüftung'],
  ['B', '5/2-Wegeventil', 'wie oben', 1, 12, 25, 2, 'Z-Hub Portal'],
  ['B', '5/2-Wegeventil', 'wie oben', 1, 12, 25, 3, 'Z-Hub Zuführung'],
  ['B', 'Drosselrückschlagventil', 'G1/8 auf Schlauch 6 mm, Abluftdrosselung', 2, 3, 6, 1, 'Fußlüftung: beide Zylinderanschlüsse'],
  ['B', 'Drosselrückschlagventil', 'wie oben', 4, 3, 6, 2, 'Z-Zylinder Portal und Zuführung'],
  ['B', 'Schalldämpfer', 'Sinterbronze G1/8', 2, 1.5, 4, 1, 'Entlüftungen 3 und 5 des Ventils Fußlüftung'],
  ['B', 'Stellantrieb für das Pedal (Stufe 1)', 'Modellbau-Servo ≥ 35 kg·cm, Metallgetriebe (z. B. DS3235), mit Servohebel aus Alu', 1, 18, 30, 1, 'bewegt das Originalpedal; kein Eingriff in die Elektrik'],
  ['B', 'Gestänge Pedal', 'Gewindestange M4 Edelstahl 200 mm, 2 Kugelgelenkköpfe M4 (Winkelgelenk DIN 71802), 2 Muttern M4', 1, 6, 12, 1, 'Koppelstange Servo ↔ Sollwertgeber'],
  ['B', 'Drehgeber inkremental', '600 Impulse/U mit Nullimpuls (A, B, Z), NPN-Ausgang offener Kollektor, 5–24 V, Welle Ø 6 mm, Gehäuse Ø 40 mm (Bauart E6B2-CWZ6C), Kabel 2 m', 1, 20, 95, 1, 'koaxial am Handrad; unempfindlich gegen das Magnetfeld des Direktantriebs'],
  ['B', 'Wellenkupplung', 'flexibel (Balg oder Klauen), 6 × 6 mm', 1, 4, 10, 1, 'Handrad-Adapter ↔ Drehgeber'],
  ['B', 'Halbzeuge Anbauteile Stufe 1', 'Alu-Winkel 100 × 60 × 6 (100 mm), Alu-Winkel 60 × 60 × 5 (150 mm), Alu-Flach 60 × 6 (250 mm), Kantholz 40 × 40 (500 mm)', 1, 20, 40, 1, 'für die Zeichnungen Z1, Z4a, Z4b, Z5'],
  ['B', 'Kleinteile Anbauteile Stufe 1', 'Zylinderstift Ø 6 m6 × 30; 2 Muttern M10×1,25 (SW 17); 2 Muttern M22×1,5; 3M VHB 4910 (Rolle 19 mm oder Pad); 2K-Epoxidkleber; Gummiplatte 2 mm', 1, 18, 35, 1, 'Handrad-Adapter Z3, Druckstück Z2, Zylinderbefestigung Z1'],
  ['B', 'Schraubensortiment', 'Holzschrauben 6 × 30, 5 × 30, 3 × 12 (je 20); Zylinderschrauben M3 × 10, M4 × 16, M5 × 20 mit Scheiben und Stoppmuttern; Abstandshalter 5 mm; Kabelbinder, Klebesockel', 1, 15, 30, 1, ''],
  ['B', 'Magnetischer Winkelsensor', 'AS5600-Modul mit diametralem Magnet 6 × 2,5 mm', 1, 3, 8, 1, 'billige Alternative zum Drehgeber; erst bei laufendem Motor auf Störungen prüfen', true],
  ['B', 'Pedal-Sollwert elektrisch (Stufe 2)', 'DAC MCP4725 (Breakout), Operationsverstärker MCP6002, Signalrelais 5 V 2 Wechsler, Lochrasterplatine', 1, 12, 20, 2, 'erst nach dem Ausmessen des Pedalsteckers; Umschalter Pedal/Rechner vorsehen'],

  ['C', 'Tischerweiterung vorn', 'Spanplatte melaminbeschichtet oder Multiplex 19 mm, 1250 × 400 mm', 1, 15, 30, 2, 'bündig mit Tisch und Maschinenbett; der Körper schwenkt 47 cm vor die Nadel'],
  ['C', 'Tischerweiterung hinten und links', 'wie oben, 1250 × 450 mm und 450 × 600 mm', 2, 15, 30, 2, '47 cm hinter und 31 cm links der Nadel werden überstrichen'],
  ['C', 'Tischverbinder und Stützwinkel', 'Flachverbinder, 4 Konsolen 300 mm, Schrauben', 1, 15, 30, 2, ''],
  ['C', 'PTFE-Glasgewebe-Klebeband', '50 mm × 10 m, 0,13 mm', 1, 14, 28, 2, 'über alle Fugen und die Kante zum Maschinenbett'],
  ['C', 'Aluprofil 40 × 40 Nut 8', 'Zuschnitte: 4 × 1 300 mm (Stützen), 2 × 1 300 mm, 2 × 1 100 mm (Rahmen oben)', 9.6, 9, 16, 2, 'Preis je Meter; eigenes Gestell über dem Tisch, nicht auf der Tischplatte'],
  ['C', 'Aluprofil 40 × 80 Nut 8', '2 × 700 mm (Träger der Y-Achse), 1 × 600 mm (Brücke)', 2, 16, 28, 2, 'Preis je Meter'],
  ['C', 'Winkel, Nutensteine, Schrauben', '24 Winkel 40 × 40, 100 Nutensteine M6, 100 Schrauben M6 × 16, 4 Stellfüße M8', 1, 45, 80, 2, ''],

  ['D', 'Polycarbonat-Platte', '1,5 mm, 750 × 500 mm, klar', 3, 10, 20, 2, 'Träger, Kalibrierplatte, Reserve; Zuschnitt nach traeger.svg (Stichsäge, Fräse oder Laserservice)'],
  ['D', 'PTFE-Klebefolie', '0,13–0,25 mm, 300 mm × 2 m', 1, 20, 35, 2, 'Unterseite des Trägers'],
  ['D', 'Sprühkleber wieder ablösbar', 'Textil-Sprühzeitkleber (z. B. Odif 505), 250 ml', 1, 10, 18, 2, 'hält den Jersey flach auf dem Träger, trägt nicht auf'],
  ['D', 'Zentrierstifte und Bohrbuchsen', 'Zylinderstifte Ø 6 m6 und Ø 4 m6, je 2; Bundbohrbuchsen Ø 6 und Ø 4, je 2', 1, 8, 16, 2, 'Kupplung Portal ↔ Trägerlasche'],
  ['D', 'Topfmagnet', 'Neodym Ø 20 mm mit Gewinde M4, ≈ 9 kg; Stahlscheibe Ø 25 mm', 2, 3, 6, 2, 'hält die Kupplung zusammen'],
  ['D', 'Laserzuschnitt Träger', 'Kontur nach traeger.svg und kalibrierplatte.svg in PC 1,5 mm oder Alu 1 mm', 1, 30, 70, 2, 'statt Selbstzuschnitt; genauer', true],

  ['E', 'Linearmodul mit Kugelgewindetrieb', 'Hub 400 mm, Steigung 5 mm (1605), Profilschienen- oder Doppelwellenführung, Flansch NEMA 23 (Bauart FSL40/FSK40)', 2, 85, 160, 2, 'X- und Y-Achse des Portals'],
  ['E', 'Linearführung für die zweite Seite', 'Profilschiene MGN15, 500 mm, mit Wagen MGN15H', 1, 20, 45, 2, 'stützt die Brücke gegenüber dem Y-Modul'],
  ['E', 'Closed-Loop-Schrittmotor mit Treiber', 'NEMA 23, 2 Nm, Geber 1 000 Striche, Treiber HBS57/CL57T, Kabel 3 m', 3, 45, 110, 2, 'X, Y, C'],
  ['E', 'Hohlwellen-Drehtisch', 'Baugröße 60–85, Untersetzung 10:1, Umkehrspiel ≤ 3 Winkelminuten, Flansch passend zum Motor', 1, 110, 300, 2, 'C-Achse; Datenblatt: „Umkehrspiel“ prüfen, nicht nur „Wiederholgenauigkeit“'],
  ['E', 'Führungszylinder Z', 'Kompaktschlitten oder Zwillingskolben Ø 16 mm, Hub 40 mm', 1, 20, 45, 2, 'hebt die Kupplung vom Träger'],
  ['E', 'Z-Säule', 'Alu-Rundrohr Ø 30 × 3 mm, 300 mm; 2 Klemmflansche', 1, 10, 20, 2, 'vom Drehtisch nach unten zur Kupplung'],
  ['E', 'Kupplungsplatte', 'Alu 8 mm, 80 × 60 mm, für Stifte und Magnet', 1, 4, 10, 2, ''],
  ['E', 'Induktiver Näherungsschalter', 'M8 oder M12, NPN Schließer, 10–30 V, Schaltabstand 2–4 mm', 4, 3, 9, 2, 'Referenz X, Y, C und Z oben'],
  ['E', 'Energiekette', '10 × 15 mm, 1 m', 2, 5, 10, 2, ''],

  ['F', 'Linearmodul mit Kugelgewindetrieb', 'Hub 150 mm und Hub 250 mm, Steigung 4–5 mm, Flansch NEMA 17 oder 23', 2, 60, 130, 3, 'X und Y der Zuführung; steht links neben dem Tisch auf dem Gestell'],
  ['F', 'Closed-Loop-Schrittmotor mit Treiber', 'NEMA 17 (0,5–0,7 Nm) oder NEMA 23, Geber 1 000 Striche', 3, 40, 100, 3, 'X, Y, θ'],
  ['F', 'Hohlwellen-Drehtisch klein', 'Baugröße 42–60, Untersetzung 10:1, Umkehrspiel ≤ 3 Winkelminuten', 1, 90, 260, 3, 'θ-Achse am Ende des Auslegers'],
  ['F', 'Führungszylinder Z', 'Ø 12–16 mm, Hub 30 mm', 1, 18, 40, 3, 'senkt die Platte auf das Trennblech'],
  ['F', 'Ausleger', 'Alu-Rechteckrohr 50 × 30 × 3 mm, 600 mm', 1, 8, 16, 3, 'biegesteif: an der Spitze ≤ 0,2 mm Durchbiegung'],
  ['F', 'Grundplatte', 'Alu 5 mm, 260 × 160 mm (Kontur nach aermelplatte.svg) oder 3D-Druck PETG 6 mm', 1, 8, 30, 3, ''],
  ['F', 'Filament', 'PETG 1,75 mm, 1 kg', 1, 18, 28, 1, 'Stufe 1: Handrad-Adapter und Zentrierlehre; später Gabel, Lagerbock und Kamerahalter'],
  ['F', 'Schrittmotor Dosierrolle', 'NEMA 8 oder NEMA 11, 1,8°, ≥ 0,03 Nm, 24 V-tauglich, mit Kabel', 1, 18, 35, 3, 'treibt die Rolle: 182 Schritte (1/16) je Stich'],
  ['F', 'Schrittmotor-Treiber', 'TMC2209-Modul, 1/16 Schritt, 24 V, mit Kühlkörper', 2, 5, 10, 3, 'einer als Reserve'],
  ['F', 'Lenkservo', 'Digitalservo 20–35 g, Metallgetriebe, Kugellager, ≥ 3 kg·cm, ≤ 0,12 s/60°, 6 V', 1, 12, 25, 3, 'lenkt die Rolle ± 35°'],
  ['F', 'Rolle und Achse', 'Nabe Ø 10 × 6 mm mit Stahlachse Ø 3 mm; Silikonschlauch 10 × 2 mm (Shore A ≈ 40), 100 mm', 1, 3, 8, 3, 'ergibt Ø 14 mm; Belag ist Verschleißteil'],
  ['F', 'Zahnriemenantrieb klein', 'GT2, 6 mm breit, geschlossen ≈ 110 mm; 2 Räder 16 Zähne, Bohrung passend zu Motor und Achse 3 mm', 1, 6, 12, 3, 'Motor ↔ Rolle, Übersetzung 1:1'],
  ['F', 'Lager Dosierkopf', '2 Rillenkugellager 3 × 8 × 4 (Rolle), 2 Lager 8 × 16 × 5 (Lenkachse), 2 Bundbuchsen Ø 6 (Schwenkarm)', 1, 8, 15, 3, 'spielfrei: 0,1 mm Spiel an der Rolle ist 0,1 mm in der Naht'],
  ['F', 'Schwenkarm-Teile', 'Alu-Flach 20 × 8 mm, 300 mm; Zugfeder ≈ 0,1 N/mm mit Einstellschraube; Hubmagnet 24 V, Hub 10 mm, ≥ 5 N', 1, 12, 25, 3, 'Feder drückt die Rolle mit 1–1,5 N an, der Magnet hebt Rolle und Deckplatte zum Einlegen'],
  ['F', 'MOSFET-Schaltplatine', '4 Kanäle, wie Gruppe H', 1, 6, 12, 3, 'Hubmagnet und LED-Streifenlicht'],
  ['F', 'Moosgummi selbstklebend', 'Zellkautschuk oder Silikonschaum 1 mm, 200 × 300 mm', 2, 5, 12, 3, 'Reibbelag unter der Ärmelplatte'],
  ['F', 'Induktiver Näherungsschalter', 'wie Gruppe E', 3, 3, 9, 3, 'Referenz X, Y, θ'],

  ['G', 'Federstahlblech', '1.4310, 0,3 mm, mindestens 300 × 300 mm, blank', 1, 12, 30, 3, 'Kontur nach trennblech.svg; Blechschere genügt, Kanten polieren'],
  ['G', 'Halter Trennblech', 'Alu-Flach 30 × 5 mm, 400 mm; 2 Rändelschrauben M5; Distanzscheiben', 1, 6, 12, 3, 'greift von vorn oben; Höhe einstellbar'],
  ['G', 'Ladeschublade', '2 Miniatur-Profilschienen MGN9, 350 mm, mit je einem Wagen MGN9H; Alu-Winkel 40 × 20 × 2, 600 mm', 1, 18, 38, 3, 'Trennblech fährt 250 mm nach vorn: Ärmel wird außerhalb der Nadel aufgelegt'],
  ['G', 'Endanschlag mit Schalter', 'Haftmagnet Ø 10 mm, Anschlagschraube M5 fein, Mikroschalter mit Rolle', 1, 4, 9, 3, 'Nähen nur bei eingeschobenem Blech'],
  ['G', 'Deckplatte', 'Polycarbonat klar 1 mm, 200 × 250 mm', 1, 4, 10, 3, 'Kontur nach deckplatte.svg; hält Kante und Ecke des Ärmels flach'],
  ['G', 'Zweites Trennblech', 'Federstahl wie oben, mit eigenem Schlitten', 1, 25, 55, 4, 'auflegen, während die Maschine näht', true],
  ['G', 'Polierpaste und Schleifvlies', 'fein', 1, 5, 10, 3, 'Blechoberseite und Kante zur Nadel'],
  ['G', 'Laserzuschnitt Trennblech', 'nach trennblech.svg in 1.4310 0,3 mm', 1, 25, 60, 3, 'statt Selbstzuschnitt', true],

  ['H', 'Mikrocontroller', 'Teensy 4.1 mit Stiftleisten', 1, 35, 45, 1, 'Echtzeit: Drehgeber, Schritterzeugung, Abläufe'],
  ['H', 'Klemmenplatine', 'Schraubklemmen-Adapter für Teensy 4.1', 1, 10, 22, 1, ''],
  ['H', 'Pegelwandler Ausgänge', '74HCT245 oder fertige 8-Kanal-Platine 3,3 V → 5 V', 3, 2, 8, 2, 'Teensy liefert 3,3 V, die Treibereingänge brauchen 5 V'],
  ['H', 'Optokoppler-Eingangsplatine', '8 Kanäle, 24 V → 3,3 V', 2, 6, 14, 2, 'Näherungsschalter ab Stufe 2 (der Drehgeber braucht sie nicht: zu langsam für 10 kHz)'],
  ['H', 'Bauteile Eingangsbeschaltung', 'Widerstände 2,2 kΩ (5×), 15 kΩ, 1,5 kΩ und 220 Ω (je 2), Kondensator 100 nF Keramik (5×), Lochrasterplatine 160 × 100, Schraubklemmen RM 5,08 (10×), Stiftleisten', 1, 6, 12, 1, 'R1–R6, C1–C4 laut Schaltplan'],
  ['H', 'USB-Kabel', 'USB-A auf Micro-USB, 2 m, Datenkabel', 1, 4, 8, 1, 'PC ↔ Teensy'],
  ['H', 'DC/DC-Abwärtswandler', '24 V → 6,0 V einstellbar, ≥ 8 A (Bauart XL4016), mit Anzeige', 1, 8, 16, 1, 'Versorgung des Pedal-Servos'],
  ['H', 'Sicherungshalter mit Feinsicherungen', 'Hutschienen-Sicherungshalter 5 × 20 (2×), Feinsicherungen T4A und T5A', 1, 8, 15, 1, '24-V-Kreis und Servokreis'],
  ['H', 'MOSFET-Schaltplatine', '4 Kanäle, Eingang 3–20 V mit Optokoppler, Last 5–36 V, mit Freilaufdiode', 1, 6, 12, 1, 'Ventil Fußlüftung, Leuchten der Taster'],
  ['H', 'Netzteil 48 V', '48 V / 10 A (≈ 480 W), Schaltnetzteil im Gehäuse', 1, 40, 90, 2, 'Schrittmotoren'],
  ['H', 'Netzteil 24 V', 'Tischnetzteil 24 V / 5 A (≈ 120 W) mit Kaltgerätekabel und Hohlstecker 5,5/2,5; Hohlbuchse mit Schraubklemmen', 1, 20, 40, 1, 'keine offenen Netzanschlüsse im Eigenbau'],
  ['H', 'Not-Aus-Vorschaltgerät', 'Not-Aus-Schalter für Steckdose (Zwischenstecker oder Wandgehäuse) mit Nullspannungsauslösung / Wiederanlaufsperre, 230 V, 16 A', 1, 30, 70, 1, 'Stufe 1: trennt Nähmaschine und Netzteile vom Netz'],
  ['H', 'Steckdosenleiste', '4-fach, ohne Schalter, 1,5 m', 1, 6, 12, 1, 'hinter dem Not-Aus-Vorschaltgerät'],
  ['H', 'Not-Aus-Taster', 'Pilztaster rot/gelb, 2 Öffner, im Aufbaugehäuse', 1, 10, 20, 2, 'ab Stufe 2 am Sicherheitsrelais'],
  ['H', 'Sicherheitsrelais', 'Not-Aus-Schaltgerät 24 V, zweikanalig (z. B. Bauart PNOZ X oder gleichwertig)', 1, 50, 150, 2, 'schaltet Treiber-Freigabe und Pedal-Sollwert ab'],
  ['H', 'Zustimmtaster', 'dreistufig, 2 Schließer', 1, 35, 80, 2, 'für das Einrichten mit den Händen in Maschinennähe', true],
  ['H', 'Montageplatte Stufe 1', 'Multiplexplatte 12 mm 400 × 300, Hutschiene 0,5 m, 20 Reihenklemmen 2,5 mm² mit Brücken, Verdrahtungskanal 1 m', 1, 20, 40, 1, 'Elektronik der Stufe 1'],
  ['H', 'Schaltschrankausbau ab Stufe 2', 'Stahlblech 400 × 500 mm, Hutschiene 1 m, Verdrahtungskanal 2 m, 20 Reihenklemmen, Leitungsschutzschalter C6', 1, 35, 70, 2, ''],
  ['H', 'Leitungen Stufe 1', 'Steuerleitung LiYY 8 × 0,25 mm² 3 m (Tastergehäuse); Litze 0,5 mm² rot/blau/schwarz/weiß/grün/orange je 5 m; Litze 1,0 mm² rot/blau je 3 m; Aderendhülsen-Sortiment mit Zange; Schrumpfschlauch', 1, 30, 55, 1, 'Leitungsliste W1–W6 in der Bauanleitung Stufe 1'],
  ['H', 'Leitungen und Stecker ab Stufe 2', 'Steuerleitung geschirmt 4 × 0,5 mm² 15 m, 8 Rundstecker 4-polig', 1, 30, 55, 2, ''],
  ['H', 'Bedientaster', 'Leuchttaster 22 mm, LED 24 V: grün mit Schließer, rot mit Öffner, gelb mit Schließer', 3, 3, 7, 1, 'Start, Stopp, Quittieren'],
  ['H', 'Tastergehäuse', 'Leergehäuse für 3 Befehlsgeräte 22 mm, Kabelverschraubung M20', 1, 8, 15, 1, ''],

  ['I', 'Wartungseinheit', 'Filter-Druckregler G1/4 mit Manometer', 1, 18, 35, 1, ''],
  ['I', 'Schlauch und Verschraubungen', 'PU-Schlauch 6 mm 10 m; Steckverschraubungen G1/8 und T-Stücke, Sortiment', 1, 18, 30, 1, ''],
  ['I', 'Kompressor', 'ölfrei, leise, 24 l, ≥ 6 bar', 1, 110, 220, 1, 'nur falls keine Druckluft vorhanden; Verbrauch ist gering', true],

  ['J', 'Messuhr mit Magnetstativ', 'Ablesung 0,01 mm, Messweg 10 mm', 1, 25, 45, 1, 'Vorschubverlauf, Spiel und Wiederholgenauigkeit der Achsen'],
  ['J', 'Fühlerlehre und Stahlmaßstab', 'Fühlerlehre 0,05–1 mm; Stahlmaßstab 300 mm; Messschieber', 1, 15, 40, 1, 'falls nicht vorhanden'],
  ['J', 'Multimeter', 'mit Durchgangsprüfer, Gleichspannung 200 mV–600 V', 1, 20, 40, 1, 'falls nicht vorhanden', true],
  ['J', 'Kofferwaage', 'digital, bis 40 kg', 1, 8, 15, 1, 'Kraft am Kniehebel und am Sollwertgeber messen'],
  ['J', 'Handreibahle und Stufenbohrer', 'Handreibahle Ø 6 H7; Stufenbohrer HSS 4–32 mm', 1, 20, 40, 1, 'Bohrung im Handrad-Adapter; Langlöcher in Z1'],
  ['J', 'Markierstift selbstlöschend', 'Trickmarker für Textil', 2, 3, 6, 2, 'Sollinie und Passzeichen'],
  ['J', 'Markierstift fein, auswaschbar', 'dunkel, Strich ≤ 0,5 mm, auf Jersey geprüft', 2, 3, 6, 3, 'Teilstriche in der Nahtzugabe; Schablone nach teilstriche.svg'],
  ['J', 'Linienlaser', 'Kreuzlinien-Lasermodul 650 nm, 5 mW, fokussierbar, 5 V', 2, 5, 12, 3, 'zeigt beim Auflegen von Hand die Sollage des Ärmels'],
  ['J', 'USB-Kamera mit Global Shutter', '1280 × 800 monochrom, ≥ 100 Bilder/s, externer Auslöser (Bauart OV9281), M12-Objektiv 6–8 mm', 1, 35, 80, 3, 'liest Schnittkante und Teilstriche; Rolling-Shutter-Kameras verzerren die bewegte Kante'],
  ['J', 'LED-Streifenlicht', 'weiß, 24 V, 60–100 mm lang, dimmbar', 1, 8, 20, 3, 'flach von der Seite: Kante wirft einen Schatten, auch bei gleicher Stofffarbe'],
];

const rows = items.map(([g, name, spec, qty, lo, hi, stage, note, opt], i) => ({ pos: 0, g, name, spec, qty, lo, hi, stage, note: note || '', opt: !!opt, i }));
const byG = (id) => rows.filter((r) => r.g === id);
for (const g of groups) byG(g.id).forEach((r, k) => { r.pos = `${g.id}${k + 1}`; });
const eur = (v) => v.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const eur2 = (v) => v.toLocaleString('de-DE', { minimumFractionDigits: v < 10 && v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const sum = (list, f) => list.reduce((a, r) => a + r.qty * f(r), 0);

await mkdir('prototyp', { recursive: true });
const csv = ['pos;gruppe;bezeichnung;spezifikation;menge;einzelpreis_von_eur;einzelpreis_bis_eur;summe_von_eur;summe_bis_eur;ab_stufe;optional;hinweis'];
for (const r of rows) csv.push([r.pos, groups.find((g) => g.id === r.g).name, r.name, r.spec, String(r.qty).replace('.', ','), String(r.lo).replace('.', ','), String(r.hi).replace('.', ','), (r.qty * r.lo).toFixed(2).replace('.', ','), (r.qty * r.hi).toFixed(2).replace('.', ','), r.stage, r.opt ? 'ja' : 'nein', r.note].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';'));
await writeFile('prototyp/einkaufsliste.csv', '﻿' + csv.join('\r\n') + '\r\n');

const must = rows.filter((r) => !r.opt), opt = rows.filter((r) => r.opt);
let md = `# Einkaufsliste Prototyp „Ärmel einsetzen“ (Zoje A6000)\n\n`;
md += `Zur Bauanleitung [prototyp-aermel-a6000.md](prototyp-aermel-a6000.md). Dieselbe Liste als Tabelle für Excel/Numbers: [\`prototyp/einkaufsliste.csv\`](../prototyp/einkaufsliste.csv).\n\n`;
md += `**Preise:** Richtwerte in Euro inkl. MwSt., von–bis je Stück. Die untere Grenze entspricht Importware vom Marktplatz, die obere Markenware vom Fachhandel. Es sind Schätzungen, keine Angebote; vor dem Bestellen aktuelle Preise prüfen. Die Nähmaschine selbst, ein Rechner, ein 3D-Drucker und Handwerkzeug sind nicht enthalten.\n\n`;
md += `**Spalte „ab Stufe“:** Die Teile werden erst in der genannten Ausbaustufe gebraucht. So lässt sich schrittweise bestellen.\n\n`;
md += `## Summen\n\n| Gruppe | Pflichtteile | optionale Teile |\n|---|---|---|\n`;
for (const g of groups) { const m = byG(g.id).filter((r) => !r.opt), o = byG(g.id).filter((r) => r.opt); md += `| ${g.id} – ${g.name} | ${eur(sum(m, (r) => r.lo))}–${eur(sum(m, (r) => r.hi))} € | ${o.length ? `${eur(sum(o, (r) => r.lo))}–${eur(sum(o, (r) => r.hi))} €` : '–'} |\n`; }
md += `| **Gesamt** | **${eur(sum(must, (r) => r.lo))}–${eur(sum(must, (r) => r.hi))} €** | ${eur(sum(opt, (r) => r.lo))}–${eur(sum(opt, (r) => r.hi))} € |\n\n`;
md += `### Nach Ausbaustufe (Pflichtteile, aufsummiert)\n\n| bis einschließlich | zusätzlich nötig | Summe bis hier |\n|---|---|---|\n`;
let acc = [0, 0];
for (const s of [1, 2, 3, 4]) { const l = must.filter((r) => r.stage === s), a = sum(l, (r) => r.lo), b = sum(l, (r) => r.hi); acc = [acc[0] + a, acc[1] + b]; md += `| Stufe ${s} | ${eur(a)}–${eur(b)} € | ${eur(acc[0])}–${eur(acc[1])} € |\n`; }
md += `\n`;
for (const g of groups) {
  md += `## ${g.id} – ${g.name}\n\nBezug: ${g.note}.\n\n| Pos. | Teil | Spezifikation | Menge | Stückpreis | ab Stufe | Hinweis |\n|---|---|---|---|---|---|---|\n`;
  for (const r of byG(g.id)) md += `| ${r.pos} | ${r.name}${r.opt ? ' *(optional)*' : ''} | ${r.spec} | ${String(r.qty).replace('.', ',')} | ${eur2(r.lo)}–${eur2(r.hi)} € | ${r.stage} | ${r.note} |\n`;
  md += `\n`;
}
md += `## Selbst anzufertigen (kein Kauf)\n\n| Teil | Vorlage | Verfahren |\n|---|---|---|\n`;
md += `| Werkstückträger mit Lasche | \`prototyp/traeger.svg\` | PC 1,5 mm sägen/fräsen oder Laserservice |\n| Kalibrierplatte | \`prototyp/kalibrierplatte.svg\` | wie Träger, Löcher Ø 1,5 mm bohren |\n| Trennblech | \`prototyp/trennblech.svg\` | Blechschere, Kanten polieren |\n| Ärmelplatte | \`prototyp/aermelplatte.svg\` | Alu sägen bzw. 3D-Druck |\n| Deckplatte | \`prototyp/deckplatte.svg\` | PC 1 mm sägen, Vorderkante warm biegen |\n| Strichschablone | \`prototyp/teilstriche.svg\` | PETG 0,5 mm drucken oder Karton schneiden |\n| Dosierkopf (Gabel, Lagerbock, Kamerahalter) | Abbildung 6 der Bauanleitung | 3D-Druck PETG; Konstruktion in Stufe 3a |\n| Anbauteile Stufe 1 (Z1–Z6) | \`prototyp/stufe1/\`, aus dem Aufmaß erzeugt | Alu sägen/bohren, 3D-Druck (STL) – siehe [stufe1-bauanleitung.md](stufe1-bauanleitung.md) |\n| Zuschnitte Körper und Ärmel | \`prototyp/schnittteile.svg\` | 1:1 drucken, zuschneiden |\n`;
await writeFile('docs/prototyp-einkaufsliste.md', md);

// Teileliste Stufe 1 in die Bauanleitung Stufe 1 einsetzen (zwischen den Markierungen)
{
  const { readFile } = await import('node:fs/promises');
  const f = 'docs/stufe1-bauanleitung.md';
  let doc = null;
  try { doc = await readFile(f, 'utf8'); } catch { /* Anleitung noch nicht vorhanden */ }
  const A_ = '<!-- teileliste-stufe1:start -->', B_ = '<!-- teileliste-stufe1:ende -->';
  if (doc && doc.includes(A_) && doc.includes(B_)) {
    const st1 = rows.filter((r) => r.stage === 1);
    let t = `\n| Pos. | Teil | Spezifikation | Menge | Stückpreis | Zweck |\n|---|---|---|---|---|---|\n`;
    for (const r of st1) t += `| ${r.pos} | ${r.name}${r.opt ? ' *(optional)*' : ''} | ${r.spec} | ${String(r.qty).replace('.', ',')} | ${eur2(r.lo)}–${eur2(r.hi)} € | ${r.note} |\n`;
    const m1 = st1.filter((r) => !r.opt), o1 = st1.filter((r) => r.opt);
    t += `\n**Summe Stufe 1:** ${m1.length} Pflichtpositionen ${eur(sum(m1, (r) => r.lo))}–${eur(sum(m1, (r) => r.hi))} €; optional (${o1.map((r) => r.name).join(', ')}) ${eur(sum(o1, (r) => r.lo))}–${eur(sum(o1, (r) => r.hi))} €.\n\n`;
    doc = doc.slice(0, doc.indexOf(A_) + A_.length) + t + doc.slice(doc.indexOf(B_));
    await writeFile(f, doc);
    console.log(`Teileliste Stufe 1 in ${f} aktualisiert (${st1.length} Positionen)`);
  }
}
console.log(`Positionen: ${rows.length} (${must.length} Pflicht, ${opt.length} optional)`);
console.log(`Pflichtteile: ${eur(sum(must, (r) => r.lo))}–${eur(sum(must, (r) => r.hi))} €, optional ${eur(sum(opt, (r) => r.lo))}–${eur(sum(opt, (r) => r.hi))} €`);
for (const g of groups) console.log(g.id, eur(sum(byG(g.id).filter((r) => !r.opt), (r) => r.lo)), '–', eur(sum(byG(g.id).filter((r) => !r.opt), (r) => r.hi)));
