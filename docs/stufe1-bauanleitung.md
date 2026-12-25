# Bauanleitung Stufe 1: Zoje A6000 vom Rechner steuern

Teil der Bauanleitung [Prototyp „Ärmel einsetzen“](prototyp-aermel-a6000.md). Diese Anleitung
enthält alles, was für Stufe 1 gebaut, verdrahtet, programmiert und geprüft werden muss:
Aufmaß, Teileliste, Werkstattzeichnungen, Schaltplan mit Pinbelegung, Pneumatikplan,
Prüfprogramm und die Montagefolge mit Prüfungen.

---

## 0. Ziel und Abnahme

Nach Stufe 1 kann der Rechner die A6000 starten, nach einer vorgegebenen Stichzahl genau
anhalten und den Nähfuß heben. Ein Drehgeber am Handrad misst den Winkel der Hauptwelle.
An der Elektrik der Maschine wird nichts verändert: Ein Servo bewegt den Sollwertgeber, ein
Pneumatikzylinder drückt auf die Kniehebelplatte.

**Abnahme (Schritt M9):** Zehn Automatiknähte hintereinander mit je 83 Stichen auf zwei
Lagen Jersey:

- jedes Mal genau 83 Stiche, am Stoff nachgezählt,
- Stopp jedes Mal mit der Nadel unten,
- danach hebt der Fuß.

Diese Werte braucht Stufe 3: Die Armlochnaht hat in der Simulation 83 Stiche.

**Zeitbedarf:** zwei Wochenenden. Ein Tag geht für Fertigung und Elektronik drauf, ein Tag
für Anbau und Prüfungen. Dazu kommen 24 Stunden Aushärtezeit für Kleber und Klebeband.

**Unterlagen**

| Datei | Inhalt |
|---|---|
| `prototyp/stufe1/aufmass.json` | Maße der eigenen Maschine (Abschnitt 2), daraus entstehen alle Zeichnungen |
| `tools/stufe1-zeichnungen.mjs` | erzeugt Zeichnungen, STL-Dateien, Kennwerte und Abbildungen |
| `prototyp/stufe1/Z1 … Z6 *.svg` | Werkstattzeichnungen A4 quer, Maßstab 1:1 (Bohrschablonen) |
| `prototyp/stufe1/*.stl` | 3D-Druck: Druckstück Z2, Handrad-Adapter Z3, Zentrierlehre Z3b |
| `prototyp/stufe1/kennwerte.json` | berechnete Werte: Luftdruck, Servowinkel, Länge der Geberplatte, Warnungen |
| `firmware/stufe1_pruefprogramm/` | Prüfprogramm für den Teensy 4.1 und ein Rechnertest dazu |

---

## 1. Sicherheit

- **Not-Aus vor allem anderen.** Ab Schritt M2 hängen Nähmaschine und 24-V-Netzteil an
  einem Not-Aus-Vorschaltgerät mit Wiederanlaufsperre. Der Pilztaster liegt in Griffweite.
- **Der Stopp-Taster ist ein Software-Stopp.** Er wirkt nur über den Teensy. Der sichere
  Halt ist der Not-Aus.
- **Das Programm kann die Maschine starten.** Sobald Ruhe- und Vorstellung eingelernt sind,
  starten der Start-Taster, `v` und `x` die Maschine. Hände weg vom Nadelbereich.
- **Keine Netzspannung im Eigenbau.** Das Netzteil ist ein fertiges Tischnetzteil, verdrahtet
  wird nur Kleinspannung (24 V, 6 V, 5 V, 3,3 V). Den Steuerkasten der Maschine nicht öffnen.
- **Druckluft:** Vor Arbeiten am Zylinder Luft an der Wartungseinheit absperren und den
  Restdruck ablassen. Bei den ersten Hüben eine Schutzbrille tragen.
- **Kopf umlegen** nur bei gezogenem Netzstecker. Vorher die Wellenkupplung lösen (Abb. S5).

---

## 2. Aufmaß an der eigenen Maschine

Die Zeichnungen hängen von zehn Maßen ab. Messen, in `prototyp/stufe1/aufmass.json` eintragen,
`"gemessen": true` setzen und

```
node tools/stufe1-zeichnungen.mjs
```

ausführen. Bis dahin tragen alle Blätter den roten Vermerk „VORLÄUFIG“. Gibt das Programm
Warnungen aus, stehen sie auch in `kennwerte.json`. Jede Warnung nennt die nötige Änderung,
zum Beispiel einen längeren Zylinder.

| Nr. | Maß | wie messen | Vorgabe | wirkt auf |
|---|---|---|---|---|
| A1 | Typenschild | Typ, Seriennummer, Nadelsystem abschreiben | – | Nadelkauf |
| A2 | Außendurchmesser Handrad | Messschieber über den Rand | 80 mm | Zentrierlehre Z3b |
| A3 | Durchmesser der ebenen Fläche in der Handradmitte | Stahlmaßstab anlegen; Schrauben oder Wölbung ausnehmen | 40 mm | Flansch Z3 (≤ 40) |
| A4 | Höhe der Handradachse über der Tischplatte | Winkel auf den Tisch, Mitte der Handradschraube | 190 mm | Geberplatte Z4b |
| A5 | Weg der Kniehebelplatte für 8 mm Fußhub | Kniehebel von Hand drücken, bis ein Bohrerschaft Ø 8 gerade unter den Fuß passt; Weg an der Platte mit dem Stahlmaßstab | 25 mm | Zylinderhub (≤ 28 mm) |
| A6 | Kraft am Kniehebel für 8 mm Fußhub | Kofferwaage an der Platte ziehen, Wert ablesen | 60 N | Luftdruck |
| A7 | Höhe des Druckpunkts unter der Tischunterseite | Mitte der Kniehebelplatte bis Tischunterseite | 60 mm | Langloch in Z1 |
| A8 | Sollwertgeber: Weg am Anlenkpunkt der Pedalstange von Ruhe bis Vollgas, Weg zurück, Federkraft | Pedalstange aushängen, Hebel von Hand bewegen, Wege messen; Kraft mit der Kofferwaage | 15 / 8 mm, 15 N | Servowinkel Z6 |
| A9 | Dicke der Tischplatte | Messschieber | 40 mm | Schraubenlänge |
| A10 | tatsächliche Stichlänge | 20 Stiche nähen, Länge messen, durch 20 teilen | 2,5 mm | Abnahme |

Außerdem notieren: Wo sitzen Steuerkasten und Kniehebel unter dem Tisch? Wohin führt das
Kabel des Sollwertgebers? Hat das Bedienfeld ein **Festnaht-Programm** (Naht mit fester
Stichzahl)? Wenn ja, ist es eine Rückfallebene für die Abnahme.

---

## 3. Teileliste Stufe 1

Auszug aus der [Einkaufsliste](prototyp-einkaufsliste.md), Spalte „ab Stufe“ = 1. Die Tabelle
wird von `node tools/einkaufsliste.mjs` geschrieben.

<!-- teileliste-stufe1:start -->
| Pos. | Teil | Spezifikation | Menge | Stückpreis | Zweck |
|---|---|---|---|---|---|
| A1 | Nähfuß mit PTFE-Sohle (Teflonfuß) | Standard-Steppstichfuß für Industrie-Flachbett, Schaftbefestigung, z. B. Typ T35/MT-18 | 1 | 5–12 € | bremst die obere Lage weniger; ab Stufe 3 Zehen vor der Nadel auf 12 mm kürzen (Platz für die Dosierrolle) |
| A2 | Maschinennadeln Kugelspitze | System DB×1 / 16×231 / 1738, SUK, Nm 70, 10 Stück | 1 | 4–8 € | Maschenware; Nadelsystem am Typenschild prüfen |
| A3 | Maschinennadeln Kugelspitze | wie oben, Nm 75, 10 Stück | 1 | 4–8 € | Ausweichstärke |
| A4 | Nähgarn | Polyester-Umspinnzwirn Nm 120 (Tex 25), Kone 5 000 m, Farbe kontrastierend | 2 | 6–14 € | Ober- und Unterfaden; Kontrastfarbe erleichtert das Messen |
| A5 | Spulen | passend zum Greifer der A6000 (Standard-Steppstichspule Alu) | 5 | 0,50–1,50 € |  |
| A6 | Single Jersey | 95 % CO / 5 % EL, ≈ 180 g/m², 150 cm breit | 3 | 9–15 € | Meterware; reicht für rund 25 Körper und Ärmel |
| B1 | Pneumatikzylinder Fußlüftung | doppeltwirkend, ISO 6432, Ø 25 mm, Hub 30 mm, Kolbenstange M10×1,25, Befestigungsgewinde M22×1,5 mit Mutter, Anschlüsse G1/8 | 1 | 18–40 € | drückt auf die Kniehebelplatte; Befestigung im Halterwinkel Z1 |
| B2 | 5/2-Wegeventil | 24 V DC, G1/8, monostabil mit Federrückstellung, mit Leitungsdose und LED | 1 | 12–25 € | Fußlüftung |
| B5 | Drosselrückschlagventil | G1/8 auf Schlauch 6 mm, Abluftdrosselung | 2 | 3–6 € | Fußlüftung: beide Zylinderanschlüsse |
| B7 | Schalldämpfer | Sinterbronze G1/8 | 2 | 1,50–4 € | Entlüftungen 3 und 5 des Ventils Fußlüftung |
| B8 | Stellantrieb für das Pedal (Stufe 1) | Modellbau-Servo ≥ 35 kg·cm, Metallgetriebe (z. B. DS3235), mit Servohebel aus Alu | 1 | 18–30 € | bewegt das Originalpedal; kein Eingriff in die Elektrik |
| B9 | Gestänge Pedal | Gewindestange M4 Edelstahl 200 mm, 2 Kugelgelenkköpfe M4 (Winkelgelenk DIN 71802), 2 Muttern M4 | 1 | 6–12 € | Koppelstange Servo ↔ Sollwertgeber |
| B10 | Drehgeber inkremental | 600 Impulse/U mit Nullimpuls (A, B, Z), NPN-Ausgang offener Kollektor, 5–24 V, Welle Ø 6 mm, Gehäuse Ø 40 mm (Bauart E6B2-CWZ6C), Kabel 2 m | 1 | 20–95 € | koaxial am Handrad; unempfindlich gegen das Magnetfeld des Direktantriebs |
| B11 | Wellenkupplung | flexibel (Balg oder Klauen), 6 × 6 mm | 1 | 4–10 € | Handrad-Adapter ↔ Drehgeber |
| B12 | Halbzeuge Anbauteile Stufe 1 | Alu-Winkel 100 × 60 × 6 (100 mm), Alu-Winkel 60 × 60 × 5 (150 mm), Alu-Flach 60 × 6 (250 mm), Kantholz 40 × 40 (500 mm) | 1 | 20–40 € | für die Zeichnungen Z1, Z4a, Z4b, Z5 |
| B13 | Kleinteile Anbauteile Stufe 1 | Zylinderstift Ø 6 m6 × 30; 2 Muttern M10×1,25 (SW 17); 2 Muttern M22×1,5; 3M VHB 4910 (Rolle 19 mm oder Pad); 2K-Epoxidkleber; Gummiplatte 2 mm | 1 | 18–35 € | Handrad-Adapter Z3, Druckstück Z2, Zylinderbefestigung Z1 |
| B14 | Schraubensortiment | Holzschrauben 6 × 30, 5 × 30, 3 × 12 (je 20); Zylinderschrauben M3 × 10, M4 × 16, M5 × 20 mit Scheiben und Stoppmuttern; Abstandshalter 5 mm; Kabelbinder, Klebesockel | 1 | 15–30 € |  |
| B15 | Magnetischer Winkelsensor *(optional)* | AS5600-Modul mit diametralem Magnet 6 × 2,5 mm | 1 | 3–8 € | billige Alternative zum Drehgeber; erst bei laufendem Motor auf Störungen prüfen |
| F7 | Filament | PETG 1,75 mm, 1 kg | 1 | 18–28 € | Stufe 1: Handrad-Adapter und Zentrierlehre; später Gabel, Lagerbock und Kamerahalter |
| H1 | Mikrocontroller | Teensy 4.1 mit Stiftleisten | 1 | 35–45 € | Echtzeit: Drehgeber, Schritterzeugung, Abläufe |
| H2 | Klemmenplatine | Schraubklemmen-Adapter für Teensy 4.1 | 1 | 10–22 € |  |
| H5 | Bauteile Eingangsbeschaltung | Widerstände 2,2 kΩ (5×), 15 kΩ, 1,5 kΩ und 220 Ω (je 2), Kondensator 100 nF Keramik (5×), Lochrasterplatine 160 × 100, Schraubklemmen RM 5,08 (10×), Stiftleisten | 1 | 6–12 € | R1–R6, C1–C4 laut Schaltplan |
| H6 | USB-Kabel | USB-A auf Micro-USB, 2 m, Datenkabel | 1 | 4–8 € | PC ↔ Teensy |
| H7 | DC/DC-Abwärtswandler | 24 V → 6,0 V einstellbar, ≥ 8 A (Bauart XL4016), mit Anzeige | 1 | 8–16 € | Versorgung des Pedal-Servos |
| H8 | Sicherungshalter mit Feinsicherungen | Hutschienen-Sicherungshalter 5 × 20 (2×), Feinsicherungen T4A und T5A | 1 | 8–15 € | 24-V-Kreis und Servokreis |
| H9 | MOSFET-Schaltplatine | 4 Kanäle, Eingang 3–20 V mit Optokoppler, Last 5–36 V, mit Freilaufdiode | 1 | 6–12 € | Ventil Fußlüftung, Leuchten der Taster |
| H11 | Netzteil 24 V | Tischnetzteil 24 V / 5 A (≈ 120 W) mit Kaltgerätekabel und Hohlstecker 5,5/2,5; Hohlbuchse mit Schraubklemmen | 1 | 20–40 € | keine offenen Netzanschlüsse im Eigenbau |
| H12 | Not-Aus-Vorschaltgerät | Not-Aus-Schalter für Steckdose (Zwischenstecker oder Wandgehäuse) mit Nullspannungsauslösung / Wiederanlaufsperre, 230 V, 16 A | 1 | 30–70 € | Stufe 1: trennt Nähmaschine und Netzteile vom Netz |
| H13 | Steckdosenleiste | 4-fach, ohne Schalter, 1,5 m | 1 | 6–12 € | hinter dem Not-Aus-Vorschaltgerät |
| H17 | Montageplatte Stufe 1 | Multiplexplatte 12 mm 400 × 300, Hutschiene 0,5 m, 20 Reihenklemmen 2,5 mm² mit Brücken, Verdrahtungskanal 1 m | 1 | 20–40 € | Elektronik der Stufe 1 |
| H19 | Leitungen Stufe 1 | Steuerleitung LiYY 8 × 0,25 mm² 3 m (Tastergehäuse); Litze 0,5 mm² rot/blau/schwarz/weiß/grün/orange je 5 m; Litze 1,0 mm² rot/blau je 3 m; Aderendhülsen-Sortiment mit Zange; Schrumpfschlauch | 1 | 30–55 € | Leitungsliste W1–W6 in der Bauanleitung Stufe 1 |
| H21 | Bedientaster | Leuchttaster 22 mm, LED 24 V: grün mit Schließer, rot mit Öffner, gelb mit Schließer | 3 | 3–7 € | Start, Stopp, Quittieren |
| H22 | Tastergehäuse | Leergehäuse für 3 Befehlsgeräte 22 mm, Kabelverschraubung M20 | 1 | 8–15 € |  |
| I1 | Wartungseinheit | Filter-Druckregler G1/4 mit Manometer | 1 | 18–35 € |  |
| I2 | Schlauch und Verschraubungen | PU-Schlauch 6 mm 10 m; Steckverschraubungen G1/8 und T-Stücke, Sortiment | 1 | 18–30 € |  |
| I3 | Kompressor *(optional)* | ölfrei, leise, 24 l, ≥ 6 bar | 1 | 110–220 € | nur falls keine Druckluft vorhanden; Verbrauch ist gering |
| J1 | Messuhr mit Magnetstativ | Ablesung 0,01 mm, Messweg 10 mm | 1 | 25–45 € | Vorschubverlauf, Spiel und Wiederholgenauigkeit der Achsen |
| J2 | Fühlerlehre und Stahlmaßstab | Fühlerlehre 0,05–1 mm; Stahlmaßstab 300 mm; Messschieber | 1 | 15–40 € | falls nicht vorhanden |
| J3 | Multimeter *(optional)* | mit Durchgangsprüfer, Gleichspannung 200 mV–600 V | 1 | 20–40 € | falls nicht vorhanden |
| J4 | Kofferwaage | digital, bis 40 kg | 1 | 8–15 € | Kraft am Kniehebel und am Sollwertgeber messen |
| J5 | Handreibahle und Stufenbohrer | Handreibahle Ø 6 H7; Stufenbohrer HSS 4–32 mm | 1 | 20–40 € | Bohrung im Handrad-Adapter; Langlöcher in Z1 |

**Summe Stufe 1:** 38 Pflichtpositionen 517–1.062 €; optional (Magnetischer Winkelsensor, Kompressor, Multimeter) 133–268 €.

<!-- teileliste-stufe1:ende -->

**Nicht in der Liste:** Rechner mit USB, 3D-Drucker, Ständerbohrmaschine oder Akkubohrer,
Metallsäge, Feilen, Stichsäge mit Metallblatt, Körner, Gewindeschneider M4, Lötkolben,
Abisolierzange, Schraubendreher.

---

## 4. Anbauplan

![Abb. S1: Anbauplan Stufe 1](bilder/stufe1/s1-anbauplan.svg)

| Teil | Zeichnung | Herstellung | Befestigung |
|---|---|---|---|
| Halterwinkel Fußlüftung | Z1 | Alu-Winkel 100 × 60 × 6, sägen, bohren | 2 Holzschrauben 6 × 30 unter dem Tisch |
| Druckstück | Z2 | 3D-Druck PETG, Mutter M10×1,25 eingepresst | auf der Kolbenstange, gekontert |
| Handrad-Adapter + Stift | Z3 | 3D-Druck PETG, Bohrung aufgerieben, Stift eingeklebt | 3M VHB auf der Handradstirn |
| Zentrierlehre | Z3b | 3D-Druck PETG | nur zum Aufkleben des Adapters |
| Halterwinkel Drehgeber | Z4a | Alu-Winkel 60 × 60 × 5 | 2 Holzschrauben 5 × 30 auf dem Tisch |
| Geberplatte | Z4b | Alu-Flach 60 × 6 | 2 × M5 × 20 an Z4a, Geber mit 3 × M3 × 10 |
| Servohalter | Z5 | Alu-Winkel 60 × 60 × 5, Fenster für den Servo | 2 Holzschrauben 6 × 30 unter dem Tisch oder an einer Leiste |
| Koppelstange | Z6 | Gewindestange M4, 2 Kugelköpfe | Servohebel ↔ Hebel des Sollwertgebers |

---

## 5. Werkstattzeichnungen

Alle Blätter sind A4 quer. Zum Drucken in den Druckeinstellungen „Tatsächliche Größe“ bzw.
„100 %“ wählen und das **Kontrollmaß oben links nachmessen: 100,0 mm**. Dann lassen sich die
Blätter Z1, Z4a, Z4b und Z5 aufkleben und als Bohrschablone ankörnen. Z2 und Z3 sind im
Maßstab 2:1 gezeichnet. Allgemeintoleranz ISO 2768-m, Kanten gebrochen.

Die Maße unten gelten für die Vorgabewerte des Aufmaßes. Nach dem eigenen Aufmaß das
Programm neu ausführen und die neuen Blätter drucken.

### Z1 Halterwinkel Fußlüftung

![Z1 Halterwinkel Fußlüftung](../prototyp/stufe1/Z1_halterwinkel_fusslueftung.svg)

Das Langloch im senkrechten Schenkel nimmt das Befestigungsgewinde M22×1,5 des Zylinders
auf. Seine Mitte liegt auf der Höhe des Druckpunkts A7 ± 15 mm. Die Langlöcher im
waagerechten Schenkel erlauben 15 mm Verschiebung in Zylinderrichtung: Damit wird der Fußhub
auf genau 8 mm gestellt (M7).

### Z2 Druckstück

![Z2 Druckstück](../prototyp/stufe1/Z2_druckstueck.svg)

### Z3 Handrad-Adapter und Z3b Zentrierlehre

![Z3 Handrad-Adapter und Zentrierlehre](../prototyp/stufe1/Z3_handrad_adapter.svg)

![Abb. S5: Drehgeber-Anbau im Schnitt](bilder/stufe1/s5-drehgeber.svg)

### Z4a Halterwinkel Drehgeber

![Z4a Halterwinkel Drehgeber](../prototyp/stufe1/Z4a_halterwinkel_drehgeber.svg)

### Z4b Geberplatte

![Z4b Geberplatte](../prototyp/stufe1/Z4b_geberplatte.svg)

> **Lochbild des Drehgebers prüfen.** Gezeichnet sind ein Zentrierbund Ø 20 und drei
> Gewinde M3 auf Lochkreis Ø 30. Nachbauten derselben Bauart weichen davon ab. Vor dem Bohren
> am gelieferten Geber nachmessen und die Bohrungen anpassen.

### Z5 Servohalter

![Z5 Servohalter](../prototyp/stufe1/Z5_servohalter.svg)

### Z6 Anordnung Pedal-Servo

![Z6 Anordnung Pedal-Servo](../prototyp/stufe1/Z6_anordnung_pedal_servo.svg)

Die Koppelstange ersetzt im Automatikbetrieb die Pedalstange. Für Handbetrieb wird sie am
Sollwertgeber ausgehängt und die Pedalstange wieder eingehängt.

---

## 6. Pneumatik

![Abb. S3: Pneumatikplan Fußlüftung](bilder/stufe1/s3-pneumatik.svg)

| Anschluss | geht an | Bauteil |
|---|---|---|
| Wartungseinheit Ausgang | Ventil Y1, Anschluss 1 | Schlauch 6 mm |
| Ventil 2 | Drossel-Rückschlagventil 1V3 → Zylinder **Stangenseite** | in Ruhe unter Druck: Fuß unten |
| Ventil 4 | Drossel-Rückschlagventil 1V2 → Zylinder **Kolbenseite** | bestromt: Zylinder fährt aus, Fuß hebt |
| Ventil 3 und 5 | Schalldämpfer | |

- Die Drossel-Rückschlagventile sitzen direkt in den Zylinderanschlüssen. Der Pfeil auf dem
  Gehäuse zeigt **zum Zylinder**: Die Zuluft strömt frei, die Abluft wird gedrosselt.
- Den Druck an der Wartungseinheit nach `kennwerte.json` einstellen (`fusslueftung.druck_bar`).
  Mit den Vorgabewerten sind das 2 bar. Der Zylinder drückt dann mit 98 N, gebraucht werden
  60 N.
- Fallen Strom oder Druckluft aus, schaltet die Feder das Ventil in Ruhe. Der Fuß senkt sich
  durch seine eigene Feder.

---

## 7. Elektrik

### 7.1 Versorgungskonzept

- **230 V:** Wandsteckdose → Not-Aus-Vorschaltgerät S0 → Steckdosenleiste → Nähmaschine und
  Netzteil G1. Der Rechner steckt an einer **anderen** Steckdose.
- **24 V:** G1 → Hohlbuchse X0 → Sicherung F1 T4A → Klemmen X1:1–4. Daran hängen Ventil,
  Leuchten, MOSFET-Platine, Spannungsteiler und DC/DC-Wandler.
- **6 V:** DC/DC-Wandler A3 → Sicherung F2 T5A → Servo M1.
- **5 V und 3,3 V:** Der Teensy wird über USB vom Rechner versorgt. Sein Pin VIN (5 V aus USB)
  speist den Drehgeber. Sein Pin 3V3 speist die Pull-up-Widerstände.
- **Masse:** ein gemeinsamer Punkt X1:5–8 für 24 V, 6 V, Teensy und Drehgeber.

Folge: Beim Not-Aus fallen Maschine, 24 V und 6 V weg. Der Teensy bleibt an, meldet
„24 V weggefallen“ und schaltet nichts mehr, weil seine Lasten stromlos sind.

### 7.2 Schaltplan

![Abb. S2: Schaltplan Stufe 1](bilder/stufe1/s2-schaltplan.svg)

### 7.3 Pinbelegung Teensy 4.1

| Pin | Signal | Richtung | Beschaltung | geht an |
|---|---|---|---|---|
| 2 | ENC_A | Eingang | R1 2,2 kΩ nach 3,3 V | Drehgeber schwarz |
| 3 | ENC_B | Eingang | R2 2,2 kΩ nach 3,3 V | Drehgeber weiß |
| 4 | ENC_Z | Eingang, Interrupt fallende Flanke | R3 2,2 kΩ nach 3,3 V | Drehgeber orange |
| 9 | SERVO | Ausgang PWM 50 Hz | R4 220 Ω in Reihe | Servo Signal (gelb/orange) |
| 10 | VENTIL | Ausgang | – | MOSFET-Platine IN1 |
| 11 | LAMPE GRÜN | Ausgang | – | MOSFET-Platine IN2 |
| 12 | LAMPE ROT | Ausgang | – | MOSFET-Platine IN3 |
| 14 | START | Eingang mit internem Pull-up | C1 100 nF nach GND | S1 Schließer gegen GND |
| 15 | STOPP | Eingang mit internem Pull-up | C2 100 nF nach GND | S2 **Öffner** gegen GND: offen oder Drahtbruch = Stopp |
| 16 | QUITT | Eingang mit internem Pull-up | C3 100 nF nach GND | S3 Schließer gegen GND |
| 17 (A3) | U24 | Analogeingang | R5 15 kΩ von +24 V, R6 1,5 kΩ nach GND, C4 100 nF | 24 V ergeben 2,18 V am Pin |
| VIN | 5 V aus USB | Ausgang | – | Drehgeber braun |
| 3V3 | 3,3 V | Ausgang | – | R1–R3 |
| GND | Masse | – | – | X1:5 |

**Wichtig:** Der Teensy 4.1 verträgt an keinem Pin mehr als 3,3 V. Der Drehgeber hat
NPN-Ausgänge mit offenem Kollektor: Er zieht nur nach Masse, die Pull-ups liegen an 3,3 V.
Deshalb ist er direkt anschließbar. Auf die Leitungen A, B und Z **keine Kondensatoren**
setzen: Sie würden die Flanken bei 400 Stichen/min verschleifen.

### 7.4 Klemmenplan

| Klemme | Potenzial | Anschlüsse |
|---|---|---|
| X0+ / X0− | 24 V vom Netzteil | Hohlbuchse; X0+ → F1, X0− → X1:5 |
| F1 | T4A | zwischen X0+ und X1:1 |
| X1:1–4 | +24 V (gebrückt) | 1: von F1 · 2: Ventil Y1 + und LED-Sammelleitung · 3: DC/DC IN+ · 4: R5 (Spannungsteiler), MOSFET-Platine V+ |
| X1:5–8 | 0 V (gebrückt) | 5: von X0− · 6: DC/DC IN− und OUT− · 7: Servo braun, MOSFET-Platine V− · 8: Teensy GND, Drehgeber blau und Schirm, Taster-GND |
| F2 | T5A | zwischen DC/DC OUT+ und X2:4 |
| X2:1–3 | geschaltete Minusleitungen | 1: Ventil Y1 − (OUT1−) · 2: LED grün − (OUT2−) · 3: LED rot − (OUT3−) |
| X2:4–5 | Servo M1 | 4: +6 V von F2 · 5: Signal von R4 |
| X2:6–8 | Taster | 6: Start (Pin 14) · 7: Stopp (Pin 15) · 8: Quittieren (Pin 16) |

Das sind 17 Reihenklemmen (X0+, X1, X2) und zwei Sicherungshalter. X0− wird direkt an der
Hohlbuchse angeschlossen.

### 7.5 Leitungsliste

| Leitung | von → nach | Typ | Adern |
|---|---|---|---|
| W1 | Drehgeber → Lochrasterplatine | Geberkabel 2 m, geschirmt | braun VIN · blau GND · schwarz Pin 2 · weiß Pin 3 · orange Pin 4 · Schirm X1:8 |
| W2 | Tastergehäuse → Klemmen | LiYY 8 × 0,25 | 1 X2:6 · 2 X2:7 · 3 X2:8 · 4 X1:8 (GND) · 5 X1:2 (+24 V, LED +) · 6 LED grün − an X2:2 · 7 LED rot − an X2:3 · 8 Reserve. LED gelb − im Gehäuse an Ader 4 |
| W3 | Ventil Y1 | Litze 2 × 0,5 | + an X1:2 · − an X2:1 |
| W4 | Servo M1 | 3 × Litze 0,5, verdrillt, ≤ 1 m | rot X2:4 · braun X1:7 · gelb/orange X2:5 |
| W5 | X0 → F1 → X1 | Litze 1,0 rot/blau | |
| W6 | X1 → DC/DC → F2 | Litze 1,0 rot/blau, 6-V-Ausgang orange | |

Die Leitungen W1 und W4 nicht neben dem Motorkabel der Maschine führen. Jede Ader mit
Aderendhülse versehen und mit der Klemmennummer beschriften.

### 7.6 Montageplatte

![Abb. S4: Montageplatte](bilder/stufe1/s4-montageplatte.svg)

---

## 8. Prüfprogramm

`firmware/stufe1_pruefprogramm/stufe1_pruefprogramm.ino`

1. Arduino IDE 2 installieren, dann Teensyduino (Boardverwalter-URL von pjrc.com).
2. Sketch öffnen. Board „Teensy 4.1“, USB Type „Serial“ wählen, hochladen.
3. Seriellen Monitor öffnen: 115200 Baud, Zeilenende „Neue Zeile“. `h` zeigt die Befehle.

| Befehl | Wirkung |
|---|---|
| `h`, `p` | Hilfe; Parameter und Zustand |
| `e` | Zählerstand, Winkel, Zahl der Nullimpulse |
| `w` | Winkel laufend anzeigen (Kalibrieren von Hand), Ende mit Enter |
| `z` | Nullimpuls-Prüfung: Schritte je Umdrehung (Soll 2 400) und Stiche/min |
| `n` | aktuelle Stellung = 0° (Nadel oben) |
| `set u` | aktuelle Stellung = Nadel unten (Stopp) |
| `s <µs>` | Servo auf Stellung, 700 … 2300 µs |
| `set r`, `set v`, `set b` | aktuelle Servostellung als Ruhe / Vor / Zurück speichern |
| `r`, `v`, `b` | Pedal Ruhe; 2 s vor (Maschine läuft); 1 s zurück |
| `f 1`, `f 0`, `fz <n>` | Fuß hoch / ab; n Hübe Dauertest |
| `l g 1`, `l r 1` | Leuchte grün / rot für 3 s |
| `t`, `u` | Tastertest; 24-V-Messung |
| `k <grad>` | Vorhalt: wie viele Grad vor dem letzten Stich das Pedal losgelassen wird |
| `x [n]` | Automatiknaht mit n Stichen (ohne n: zuletzt gewählte Zahl, anfangs 83) |
| `q` | Fehler quittieren |

**Taster:** Start = Automatiknaht, Stopp = Abbruch (Pedal in Ruhe, Fuß bleibt unten), Quittieren
= Fehler löschen. **Leuchten:** grün = bereit, grün blinkend = Naht läuft, rot = Fehler.

**Ablauf der Automatiknaht:** Prüfung (24 V, Stopp frei, Referenz, Stellungen eingelernt) → Fuß
ab → 300 ms warten → Pedal vor → bei *n* · 360° − Vorhalt Pedal in Ruhe → die Steuerung der
Maschine bremst und positioniert auf Nadel unten → Stillstand (300 ms ohne Zählschritt) →
Bericht → Fuß hoch. Abbruch bei: Stopp, 24 V weg, Maschine läuft nicht an, Maschine steht
während der Naht, Drehrichtung falsch, Zeitüberschreitung.

Die Parameter (Servostellungen, Vorhalt, Nullpunkt, Stichzahl) bleiben im EEPROM erhalten.
Ohne eingelernte Ruhestellung bekommt der Servo keine Impulse und bleibt kraftlos.

**Stand der Prüfung:** Das Programm wurde auf dem Rechner gegen eine nachgebildete Maschine
getestet (`hosttest/run.sh`): Automatiknaht mit 83 und 20 Stichen, zu kleiner Vorhalt,
Stopp-Taster, Not-Aus, verlorene Zählschritte und vertauschte Spuren. An einer echten Maschine
ist es noch nicht gelaufen. Deshalb folgt die Inbetriebnahme den Schritten M4–M8 mit
ausgehängter Koppelstange und niedriger Drehzahl.

---

## 9. Montagefolge mit Prüfungen

Jeder Schritt endet mit einer Prüfung. Erst wenn sie bestanden ist, kommt der nächste
Schritt. Die Messwerte gehören ins Prüfprotokoll (Abschnitt 10).

### M0 Vorbereiten

1. Aufmaß A1–A10 nehmen (Abschnitt 2), Zeichnungen erzeugen, Warnungen abarbeiten.
2. Blätter Z1–Z6 drucken.
3. Teile nach Abschnitt 3 bestellen, Wareneingang gegen die Liste abhaken.
4. Am Drehgeber Lochbild, Gewindetiefe (≥ 4 mm), Wellendurchmesser und Wellenlänge messen, Z4b
   gegebenenfalls anpassen. Vor der 6-mm-Platte müssen mindestens 9 mm Welle frei stehen (7 mm
   für die Kupplung, 2 mm Luft). Ist die Welle kürzer, die Platte um die Bohrung herum auf 4 mm
   abfeilen oder aus 4-mm-Alu fertigen.

| Prüfung | Soll |
|---|---|
| Kontrollmaß auf jedem gedruckten Blatt | 100,0 ± 0,5 mm |
| `kennwerte.json` → `warnungen` | leer oder jede Warnung erledigt |

### M1 Maschine einstellen

1. Nadel Nm 70 SUK einsetzen, Teflonfuß montieren.
2. Stichlänge 2,5 mm einstellen.
3. Fußdruck an der Stellschraube so weit verringern, bis zwei Lagen Jersey gerade noch ohne
   Schlupf laufen. Umdrehungen der Schraube notieren.
4. Bedienfeld: Höchstdrehzahl 200 Stiche/min, Nadelstopp **unten**, Anfangs- und Endriegel
   aus, Fadenabschneider aus, Sanftanlauf auf den kleinsten Wert.
5. Probenähte auf zwei Lagen Jersey, Fadenspannung einstellen.

| Prüfung | Soll |
|---|---|
| Länge von 20 Stichen | 20 × A10 ± 1 mm (Vorgabe 50 ± 1 mm) |
| Länge der Fußzehen vor der Nadel | ≤ 16 mm |
| Stichbild | beidseitig gleich, keine Schlaufen, Stoff kräuselt nicht |

### M2 Not-Aus und Netzverteilung

1. Not-Aus-Vorschaltgerät in die Wandsteckdose stecken, die Steckdosenleiste dahinter.
2. Nähmaschine und Netzteil G1 an die Leiste, den Rechner an eine andere Steckdose.

| Prüfung | Soll |
|---|---|
| Not-Aus drücken, während die Maschine läuft | Maschine und Netzteil-LED sofort aus |
| Not-Aus entriegeln | alles bleibt aus, bis der Einschalttaster des Vorschaltgeräts gedrückt wird (Wiederanlaufsperre) |

### M3 Montageplatte und Lochrasterplatine

1. Lochrasterplatine bestücken: Teensy auf dem Klemmenadapter, R1–R6, C1–C4, Schraubklemmen.
   R1–R3 liegen zwischen 3V3 und den Pins 2, 3, 4. R5/R6 bilden den Teiler an Pin 17.
2. Hutschiene, Klemmen, Sicherungen, DC/DC-Wandler, MOSFET-Platine und Hohlbuchse nach
   Abb. S4 auf die Multiplexplatte schrauben.
3. Nach Klemmenplan (7.4) verdrahten. Servo, Drehgeber, Ventil und Taster noch **nicht**
   anschließen. Teensy noch nicht einstecken.

| Prüfung (Multimeter) | Soll |
|---|---|
| Widerstand X1:1 ↔ X1:5, Netzteil abgezogen | kein Kurzschluss (> 1 kΩ; der Wert steigt anfangs, weil Kondensatoren laden) |
| Widerstand 3V3 ↔ GND auf der Platine | kein Kurzschluss |
| Widerstand 3V3 ↔ Pin 2, 3, 4 | je 2,2 kΩ |
| Netzteil an: Spannung X1:1 ↔ X1:5 | 24,0 ± 0,5 V |
| DC/DC ohne Last mit dem Poti einstellen | 6,0 ± 0,1 V, + am Servostecker rot |
| Spannung an Pin 17 (Teensy noch nicht gesteckt) | 2,2 ± 0,1 V |

### M4 Prüfprogramm laden, Ein- und Ausgänge prüfen

1. Teensy einstecken, per USB an den Rechner, Programm hochladen (Abschnitt 8).
2. Tastergehäuse (W2) und Ventil (W3) anschließen. Druckluft noch nicht anschließen.

| Prüfung | Soll |
|---|---|
| `u` | 24 V ± 0,5 V; bei gedrücktem Not-Aus < 1 V |
| `t`, jeden Taster drücken | Start und Quittieren „GEDRÜCKT“; Stopp unbetätigt „geschlossen“, gedrückt „AKTIV“ |
| Ader 2 von W2 an Klemme X2:7 lösen | Stopp „AKTIV“ (Drahtbruch wird erkannt) |
| `l g 1`, `l r 1` | grüne bzw. rote Leuchte an |
| `f 1`, `f 0` | Ventil klickt, LED an der Leitungsdose an bzw. aus |
| gelbe Leuchte | leuchtet, solange 24 V anliegen |

### M5 Drehgeber anbauen

1. Z3 und Z3b drucken. Bohrung von Hand mit der Reibahle Ø 6 H7 aufreiben. Stift mit
   2K-Epoxid einkleben, so dass er 15 mm übersteht. 24 h aushärten lassen.
2. Handradstirn mit Isopropanol entfetten. Zentrierlehre auf das Handrad setzen, VHB auf den
   Flansch kleben, Adapter durch die Bohrung der Lehre andrücken: 30 s mit etwa 10 kg.
   Lehre abziehen. 24 h warten.
3. Drehgeber mit 3 × M3 × 10 und Scheiben an die Geberplatte Z4b, Z4b mit 2 × M5 × 20 lose an
   Z4a. Die Schrauben müssen 3–4 mm in den Geber greifen und dürfen nicht aufsitzen.
4. Kupplung 10 mm auf den Stift und mindestens 7 mm auf die Geberwelle stecken. Zwischen
   Kupplung und Geberplatte bleiben mindestens 2 mm Luft (Abb. S5). Den Geber mit Platte und
   Winkel frei hängen lassen, so dass die Kupplung gerade steht. Lage von Z4a auf dem Tisch
   anzeichnen. Vorbohren Ø 3, mit 2 Holzschrauben 5 × 30 festschrauben. Dann die M5-Schrauben
   anziehen und die Madenschrauben der Kupplung.
5. W1 anschließen: braun VIN, blau GND, schwarz Pin 2, weiß Pin 3, orange Pin 4, Schirm X1:8.

| Prüfung | Soll |
|---|---|
| Rundlauf am Stift: Messuhr am Stiftende, Handrad langsam drehen | ≤ 0,2 mm |
| Luft zwischen Kupplung und Geberplatte, Handrad einmal drehen | ≥ 2 mm, nichts streift |
| Kupplung spannungsfrei: M5-Schrauben lösen | Platte springt nicht sichtbar weg |
| Handrad einmal ganz drehen, dann `e` | „Nullimpulse 1“ oder mehr |
| Klebeband-Marke am Handrad, 10 volle Umdrehungen von Hand, `e` vorher/nachher | Differenz 24 000 ± 2 Zählschritte |
| Drehrichtung: Handrad in Nährichtung | Zähler steigt. Sonst schwarz und weiß tauschen |
| `z`, 20 Umdrehungen von Hand | jede Umdrehung 2 400 ZS „ok“ |
| `z`, Maschine mit dem Pedal: 1 min bei 200, dann 1 min bei 400 Stichen/min (Bedienfeld kurz auf 400) | 0 Umdrehungen mit Abweichung |
| Maschine an, Motor steht, 1 min warten, `e` zweimal | Zähler unverändert (keine Störimpulse vom Motor) |

### M6 Nadelphase kalibrieren

1. Handrad einmal ganz drehen (Referenz). Nadel genau in den oberen Totpunkt stellen, `n`.
2. `w` starten. Handrad langsam in Nährichtung drehen und die Winkel in die Tabelle unten
   schreiben.
3. Vorschubverlauf: Zwei Lagen Jersey unter den Fuß legen, Fuß ab. Eine Büroklammer an das
   hintere Stoffende klemmen, die Messuhr waagrecht dagegen. Handrad in 15°-Schritten drehen
   und den Weg ablesen: 24 Werte über eine Umdrehung.

| Ereignis | Winkel (Beispiel, messen!) |
|---|---|
| Nadel oben (OT) | 0° |
| Nadelspitze taucht in die Stichplatte ein | ≈ 100° |
| Nadel unten (UT) | ≈ 180° |
| Nadelspitze taucht aus der Stichplatte aus | ≈ 260° |
| Transporteur taucht über die Stichplatte auf | messen |
| Transporteur taucht unter die Stichplatte ab | messen |
| Fadenhebel oben | messen |

| Prüfung | Soll |
|---|---|
| Wiederholung: zweimal messen | Winkel gleich ± 2° |
| Summe des Vorschubverlaufs über eine Umdrehung | Stichlänge A10 ± 0,1 mm |
| Vorschub, solange die Nadel im Stoff ist | nahezu 0 (sonst Transporteur-Höhe prüfen) |

Die Tabellen sind die Grundlage für das elektronische Getriebe in Stufe 3: Die Zuführung
darf nur bewegen, solange die Nadel aus dem Stoff ist.

### M7 Fußlüftung anbauen

1. Z1 aus Alu fertigen, Z2 drucken. Mutter M10×1,25 warm in die Sechskanttasche drücken,
   Gummischeibe aufkleben.
2. Zylinder mit zwei Muttern M22×1,5 in das Langloch von Z1 klemmen, Höhe = A7. Druckstück auf
   die Kolbenstange schrauben, kontern.
3. Drossel-Rückschlagventile in die Zylinderanschlüsse, Schläuche nach Abschnitt 6.
   Beide Drosseln erst ganz zu, dann je eine Umdrehung auf.
4. Z1 lose unter den Tisch schrauben, so dass das Druckstück mittig auf die Kniehebelplatte
   zeigt. Druck nach `kennwerte.json` einstellen.
5. `f 1`: Der Zylinder fährt ganz aus. Z1 in den Langlöchern verschieben, bis der Fuß genau
   8 mm hebt (Bohrerschaft Ø 8 passt gerade unter den Fuß). Festschrauben. `f 0`.

| Prüfung | Soll |
|---|---|
| Fußhub bei `f 1` (Messuhr auf der Stoffdrückerstange oder Bohrerschaft) | 8,0 ± 0,5 mm |
| Spalt Druckstück ↔ Kniehebelplatte bei `f 0` | ≥ 2 mm (Fuß liegt mit vollem Druck auf) |
| Absenken: Drosseln nachstellen | weich ohne Aufschlag, 0,2–0,4 s |
| `fz 50` | 50 Zyklen ohne Hängen, Schrauben und Muttern danach fest |
| Kniehebel von Hand | weiter bedienbar, Druckstück nicht im Weg |
| Luft an der Wartungseinheit absperren, während `f 1` | Fuß senkt sich langsam ab |

### M8 Pedal-Servo anbauen und einlernen

1. Z5 fertigen, Servo mit 4 × M4 × 16 einschrauben. Kugelkopf am Servohebel bei r = 20 mm
   befestigen (Loch auf Ø 4,2 aufbohren, Mutter, Sicherungslack).
2. W4 anschließen. `s 1500`: Den Servohebel so aufstecken, dass er senkrecht zur geplanten
   Koppelstange steht.
3. Pedalstange am Sollwertgeber aushängen. Z5 so unter den Tisch oder an eine Holzleiste
   schrauben, dass die Koppelstange parallel zur alten Pedalstange läuft (Z6).
4. Koppelstange einhängen, Länge so einstellen, dass der Hebel des Sollwertgebers bei 1500 µs
   in seiner Ruhestellung steht, ohne gedrückt oder gezogen zu werden. `set r`.
5. Maschine einschalten, Höchstdrehzahl am Bedienfeld 200. Mit `s` in Schritten von 20 µs
   Richtung „vor“ fahren (Startwert in `kennwerte.json`, `us_vor_schaetzung`), bis die
   Maschine mit voller Drehzahl läuft. Die Stellung muss 1–2 mm vor dem Anschlag des
   Sollwertgebers liegen. In dieser Stellung `set v`, danach `r`.
6. „Zurück“ (`set b`) wird in Stufe 1 nicht gebraucht und kann leer bleiben.
7. `v`: Die Maschine läuft 2 s und stoppt. Danach `set u` (Nadel unten).

| Prüfung | Soll |
|---|---|
| Ruhe (`r`), 1 min, `e` zweimal | Maschine steht, Zähler unverändert |
| `v` | läuft 2 s mit 200 ± 10 Stichen/min (Anzeige), stoppt mit Nadel unten |
| Stopp-Taster während `v` | Servo sofort in Ruhe, Maschine stoppt |
| Not-Aus während `v` | Maschine stromlos, Programm meldet 24 V fehlt; nach dem Entriegeln läuft nichts von selbst an |
| Endwinkel nach `v` mit `e` | gleich dem Winkel „Nadel unten“ aus M6 ± 20° |
| Servo nach 10 min in Ruhe | höchstens handwarm (blockiert nicht) |
| Maschine aus, `s` auf „vor“, dann F2 ziehen | notieren: Federt der Sollwertgeber in Ruhe zurück? Wenn nicht, bleibt bei einem 6-V-Ausfall das Pedal stehen, dann hilft nur der Not-Aus |

**Falls der Servo zittert oder nicht reagiert:** Manche Servos erkennen 3,3-V-Impulse nicht
sicher. Dann einen Pegelwandler 3,3 → 5 V (74HCT125) zwischen Pin 9 und R4 setzen.

### M9 Abnahme

1. Probestreifen: zwei Lagen Jersey 40 × 10 cm, rechts auf rechts.
2. Stoff unter den Fuß, Start-Taster oder `x 83`.
3. Zehnmal wiederholen, jedes Mal mit neuem Streifen.

| Prüfung | Soll |
|---|---|
| Bericht des Programms | 10 × „ERGEBNIS: OK“ hintereinander |
| Stiche am Stoff nachgezählt (jeden 10. Stich mit Kreide markieren) | jedes Mal 83 |
| Stopp | jedes Mal Nadel unten |
| nach der Naht | Fuß hebt, Streifen lässt sich herausziehen |
| Nahtlänge | 83 × A10 ± 2 % (Vorgabe 207,5 ± 4 mm) |
| Stopp-Taster bei Stich 40 | Abbruch, rote Leuchte, Nadel unten; Quittieren → grün |

**Bei Abweichungen:** Ein Stich zu viel → Vorhalt erhöhen (`k 360` ist zu viel, Schritte von
30–90°). Ein Stich zu wenig → Vorhalt verringern. Danach optional bei 400 Stichen/min
wiederholen: Der Nachlauf wird größer, der Vorhalt muss mitwachsen.

---

## 10. Prüfprotokoll Stufe 1

| Schritt | Messgröße | Soll | Ist | Datum / Name |
|---|---|---|---|---|
| M0 | Kontrollmaß der Ausdrucke | 100,0 ± 0,5 mm | | |
| M1 | 20 Stiche | 50 ± 1 mm | | |
| M1 | Fußdruck-Schraube | Umdrehungen notieren | | |
| M2 | Not-Aus mit Wiederanlaufsperre | ja | | |
| M3 | 24 V / 6 V / Pin 17 | 24,0 / 6,0 / 2,2 V | | |
| M4 | Taster, Leuchten, Ventil, Drahtbruch Stopp | alle i. O. | | |
| M5 | Rundlauf Stift | ≤ 0,2 mm | | |
| M5 | 10 Umdrehungen | 24 000 ± 2 ZS | | |
| M5 | Abweichungen bei 200 / 400 Stichen/min | 0 / 0 | | |
| M6 | Winkel Nadel ein / unten / aus | messen | | |
| M6 | Summe Vorschubverlauf | A10 ± 0,1 mm | | |
| M7 | Fußhub | 8,0 ± 0,5 mm | | |
| M7 | Luftdruck | nach Kennwerten | | |
| M7 | 50 Zyklen | i. O. | | |
| M8 | Servo Ruhe / Vor | µs notieren | | |
| M8 | Drehzahl bei `v` | 200 ± 10 /min | | |
| M8 | Rückfedern ohne Servostrom | ja / nein | | |
| M9 | 10 Nähte à 83 Stiche, Nadel unten | 10 / 10 | | |
| M9 | Vorhalt bei 200 (400) Stichen/min | Grad notieren | | |

---

## 11. Was Stufe 1 offen lässt

- **Lochbild des Drehgebers:** vor dem Bohren am gelieferten Teil messen (M0).
- **Servoausführung:** DS3235 gibt es mit 180° und 270° Stellweg. Die Startwerte in Z6 gelten
  für 180°. Bei 270° sind es 7,4 statt 11,1 µs je Grad. Eingelernt wird ohnehin an der
  Maschine.
- **Pegel des Servosignals:** siehe M8.
- **Rückfedern ohne Servostrom:** in M8 prüfen. Stufe 2 ersetzt den Servo durch einen
  elektrischen Sollwert mit Relais auf „Ruhe“ beim Not-Aus.
- **Prüfprogramm:** an der echten Maschine noch nicht gelaufen (Abschnitt 8).
