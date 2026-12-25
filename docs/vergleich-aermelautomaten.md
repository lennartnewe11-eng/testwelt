# Ärmel automatisch einnähen: Was es gibt, was fehlt, was dieser Plan besser macht

Vergleich der bestehenden Lösungen mit dem [Prototyp an der A6000](prototyp-aermel-a6000.md).
Recherchestand: Dezember 2026.

## Kurzfassung

- **Eine Maschine, die Ärmel vollautomatisch in ein T-Shirt einnäht, habe ich am Markt nicht
  gefunden.** Es gibt halbautomatische Ärmelmaschinen, bei denen ein Mensch führt, Patente und
  Forschungsaufbauten.
- **Die gemeinsame Schwäche:** Die Mehrweite wird programmiert, aber während der Naht nicht
  gemessen. Schlupft der Stoff, merkt es die Maschine nicht.
- **Der bisherige Plan hatte dieselbe Schwäche.** In der Simulation genügten 3 % Schlupf, und
  aus 1,9 % Mehrweite wurden 0,7 %.
- **Die Lösung:** eine kleine gelenkte Dosierrolle vor der Nadel statt elf Klappfingern und eine
  Kamera, die Schnittkante und Teilstriche liest. Der Mehrweitenfehler sinkt mit allen
  Störungen zusammen von 6,8 auf 1,0 mm.
- **Noch offen:** Das ist gerechnet, nicht gebaut. Reibung der Rolle, Einrollen der Kanten und
  Lesbarkeit der Striche muss Stufe 3a/3b am echten Stoff zeigen.

---

## 1. Was es heute gibt

| Lösung | Was sie kann | Was sie nicht löst |
|---|---|---|
| **Ärmeleinnähplatz Dürkopp Adler 650-10** ([Broschüre](https://partner.duerkopp-adler.com/commons/download/public/650-10/DA_650-10_deen_04-2021.pdf)) | Riementransport mit Schrittmotoren, Mehrweite je Abschnitt programmierbar, Einlernen, Spiegeln, Gradieren; rund 170–250 Sakkos je Schicht | Mensch führt beide Teile; Mehrweite gesteuert, nicht gemessen; für Sakkos gebaut |
| **Pfaff 3834** ([Bericht zur Texprocess 2022](https://texdata.com/news/Texprocess2022/16928.html)) | Rollenandruck dicht an der Nadel, Mehrweite programmierbar | wie oben |
| **Union Special, Zylinderarm mit zwei Kantenführern** ([US 5 676 078](https://patents.google.com/patent/US5676078)) | führt beide Kanten getrennt, Trennblech zwischen den Lagen, T-Shirt-Ärmel mit Überwendlichnaht | Mensch legt auf und richtet die Anfangspunkte aus; keine Mehrweitenregelung; schneidet die Kante ab |
| **Jet Sew / TC², umlaufender Nähkopf** ([US 5 406 900](https://patents.google.com/patent/US5406900)) | Körper auf Form, Nähkopf fährt um das Armloch, Drehtisch mit vier Stationen | Mensch legt auf; Formen je Größe; Mehrweite nicht behandelt |
| **SoftWear Automation** ([US 11 939 714](https://patents.google.com/patent/US11939714B2/en)) | Kantensensoren und Lagenausrichter mit Regelung auf einem Dorn | Mehrweite und gegensinnige Krümmung sind nicht beschrieben |
| **Elbert Engle, zwei Stiftketten** ([US 4 625 665](https://patents.google.com/patent/US4625665A/en)) | zwei biegsame Ketten mit Stiften halten je eine Lage und strecken beide Kurven zu Geraden | Mensch legt auf; Ketten je Größe; Mehrweite nicht behandelt |
| **Draper, programmierter Obertransport** ([US 5 188 045](https://patents.google.com/patent/US5188045A/en)) | Mehrweite über Obertransport und Nachführung der Enden | reine Vorsteuerung, keine gekrümmten Kanten |
| **DLRoSS, Universität Hongkong 2026** ([Aufsatz](https://arxiv.org/html/2607.29464)) | Roboter näht zwei verschieden lange Lagen, mittlerer Fehler unter 3 mm | nur gerade Nähte, etwa 1 Stich je Sekunde |
| **CreateMe, geklebtes T-Shirt** ([Bericht](https://www.textileworld.com/textile-world/knitting-apparel/2026/12/createme-launches-a-digitally-bonded-zero-stitch-t-shirt-made-in-the-usa/)) | umgeht das Nähen ganz | andere Verbindung, keine Naht |

Zum Stand der Branche passen zwei Berichte: [„Can robots sew yet?“](https://ai-in-fashion.com/en/stories/can-robots-sew-yet-factories-are-automating-everything-except-the-seam/)
und [„The return of the Sewbot“](https://knittingindustry.com/the-return-of-the-sewbot/).

**Was die Industrie besser kann als dieser Prototyp:** Sie ist erprobt und deutlich schneller.
T-Shirt-Ärmel näht sie meist mit der Überwendlichmaschine, deren Naht von sich aus dehnt. Der
Prototyp zeigt das Prinzip der Führung, er ersetzt keine Produktionsmaschine.

---

## 2. Schwächen und Lösungen

| Nr. | Was bestehende Maschinen schlecht lösen | War der bisherige Plan besser? | Neue Lösung | Stand |
|---|---|---|---|---|
| 1 | Mehrweite nur programmiert, nicht gemessen | nein | Kamera liest Teilstriche alle 5 mm in der Nahtzugabe, die Dosierrolle regelt den Vorschub zweimal je Stich nach | simuliert |
| 2 | Gegensinnige Kurven führt ein Mensch oder eine Form je Größe | ja, zwei getrennte Bahnen aus dem Schnitt; aber elf Klappfinger dicht am Fuß | eine gelenkte Rolle, 21 mm vor der Nadel; neue Größe = neue Bahntabelle und Zuschnitte der Platten | simuliert |
| 3 | Auflegen muss genau sein | nein, 2 mm Fehler blieben 2 mm Fehler | Kamera richtet den Ärmel vor dem ersten Stich aus: 5 mm quer und 3 mm längs werden ausgeglichen | simuliert |
| 4 | Auflegen an der Nadel, die Maschine wartet | nein | Trennblech als Ladeschublade, 250 mm herausziehbar; später zweites Blech im Wechsel | geplant |
| 5 | Schnittkanten rollen sich ein; viele Maschinen schneiden sie ab | nur Sprühstärke | klare Deckplatte 1 mm über dem Blech, Sprühstärke nur auf 15 mm; nichts wird abgeschnitten | offen, Stufe 3a |
| 6 | Kein Nachweis je Naht | nein | Nahtprotokoll: Soll und Ist je Stich, schlechte Teile werden gemeldet | geplant |
| 7 | Einlernen von Hand für jeden Stoff | nein | Mittlere Korrektur der letzten fünf Teile wandert in die Bahntabelle | geplant |
| 8 | – (Industrie nutzt Überwendlichnaht) | nein, Steppstich mit normalem Garn | dehnbarer Faden in Nadel und Spule ([Coats Eloflex](https://cdn.coats.com/wp-content/uploads/Coats-Eloflex-Product-Information-Sheet-2025.pdf), 40–80 % Dehnung) und Dehnprobe 10 → 14 cm | Herstellerangabe, Probe in Stufe 3 |

Einzelne Bausteine gibt es also schon: Rollen dicht an der Nadel (Pfaff), Kantenregelung
(Union Special, SoftWear), programmierte Mehrweite (Dürkopp Adler, Draper). In den gefundenen
Quellen fehlt die Verbindung: **die Mehrweite an der Naht messen und nachregeln, während zwei
gegensinnig gekrümmte Kanten zusammenlaufen.** Eine Patentrecherche ersetzt das nicht. Vor
einem Verkauf der Technik sollte ein Patentanwalt prüfen.

---

## 3. Nachgerechnet

![Bisheriger und neuer Plan](bilder/prototyp/abb10-vergleich.svg)

| Bauart | Mehrweitenfehler ohne Störung | mit allen Störungen | Naht neben der Ärmellinie, alle Störungen | Stiche |
|---|---|---|---|---|
| 11 Klappfinger, gesteuert (bisheriger Plan) | 1,4 mm | 6,8 mm | 1,5 mm | 83 / 83 |
| 11 Klappfinger, Mehrweite geregelt | 0,8 mm | 2,8 mm | 2,1 mm | 80 / 83 |
| Dosierrolle, gesteuert | 0,9 mm | 5,4 mm | 0,8 mm | 83 / 83 |
| Dosierrolle, Rahmen transportiert statt Transporteur | 1,2 mm | 5,4 mm | 2,0 mm | 82–83 / 83 |
| **Dosierrolle, geregelt (neuer Plan)** | **0,6 mm** | **1,0 mm** | **0,5 mm** | **83 / 83** |

„Alle Störungen“ heißt: Transporteur schiebt 4 % zu wenig, der Fuß hält den Ärmel um 3 %
zurück, die Zuführung schlupft 3 %, der Ärmel liegt 2 mm quer und 1 mm längs falsch.

**Zwölf Zufallsfälle** mit gemischten Störungen:

| | bisheriger Plan | neuer Plan |
|---|---|---|
| Stiche durch beide Lagen | 996 / 996 | 996 / 996 |
| Mehrweite (Soll 2,9 %) | 0,5–3,1 % | 1,8–4,2 % |
| Mehrweitenfehler, Effektivwert | 1,7–4,7 mm | 0,4–1,1 mm |
| größter Mehrweitenfehler | 6,9 mm | 2,9 mm |
| größter Querfehler ohne die letzten 10 mm | 6,0 mm | 1,7 mm |
| größter Querfehler am Nahtende | 6,0 mm | 4,4 mm |

**Verworfen:** Statt des Transporteurs den Träger im Takt der Nadel zu bewegen
(„Rahmentransport“). Der Ärmel liegt dann im Mittel 2 mm daneben, und es gehen Stiche verloren.

Nachrechnen: `node tools/aermel-varianten.mjs`. Alle Werte stehen in
[`prototyp/aermel-varianten.json`](../prototyp/aermel-varianten.json).

---

## 4. Wie belastbar ist das?

- **Der Abstand zwischen beiden Plänen ist stabil.** Mit feinerem Netz (12,5 statt 15 mm) sind es
  6,6 gegen 1,0 mm, mit anderer Geschwindigkeitsgrenze 6,8–6,9 gegen 0,6–0,7 mm.
- **Das Modell wurde dabei korrigiert.** Stoff, der unter Fuß oder Deckplatte geriet, wurde im
  Modell zu heftig weggestoßen. Einzelne Ergebnisse früherer Fassungen, etwa verlorene Stiche am
  Nahtende, gingen darauf zurück. Alle Zahlen hier stammen aus der korrigierten Fassung.
- **Das Nahtende bleibt am schwächsten.** Die letzten 10 mm liegen bis 4,4 mm daneben. Sie liegen
  in der Zugabe der späteren Seitennaht.
- **Nicht simuliert:** Einrollen der Kanten, echte Reibwerte, Bildauswertung auf echtem Stoff,
  Nahtdehnung. Dafür sind die Stufen 3a und 3b da: am Handrad, vor dem Kauf der großen Antriebe.

---

## 5. Was sich im Plan geändert hat

| Bereich | bisher | jetzt |
|---|---|---|
| Führung an der Naht | 11 Klappfinger, 11 Servos | Dosierrolle mit Schrittmotor und Lenkservo |
| Ärmelplatte | endet 20 mm neben der Naht, führt genau | endet 25 mm neben der Naht, führt grob |
| Kamera | Stufe 4, nur Lage | Stufe 3b, Lage, Kante und Mehrweite |
| Kanten | Sprühstärke | Deckplatte und Sprühstärke |
| Auflegen | unter der Nadel | Ladeschublade vor der Maschine |
| Faden | Umspinnzwirn Nm 120 | ab Stufe 3 dehnbarer Faden |
| Stufe 3a | Finger von Hand klappen | Streifenversuch mit der Rolle, danach 3b mit Kamera |
| Kosten (Pflichtteile) | 2 077–4 565 € | 2 141–4 709 € |
