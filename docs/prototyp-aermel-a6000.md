# Prototyp „Ärmel einsetzen“ an der Zoje A6000: Bauanleitung

Diese Anleitung beschreibt den Bau eines ersten Prototyps für das automatische Einsetzen eines
separaten Ärmels: Kinder-T-Shirt Gr. 86, Single Jersey, linkes Armloch. Das Prinzip ist
dasselbe wie im Szenario „T-Shirt, Ärmel einsetzen“ der Simulation:

- Ein Portal führt den Körper auf einem Werkstückträger um die Nadel.
- Eine Zuführung führt den Ärmel gegenläufig.
- Eine gelenkte Dosierrolle vor dem Nähfuß bringt die Mehrweite ein, eine Kamera misst sie nach.
- Ein Trennblech entkoppelt die beiden Lagen vor dem Nähfuß.

Diese Fassung ist nach einem Vergleich mit bestehenden Ärmelautomaten überarbeitet. Was
geändert wurde und warum, steht in [vergleich-aermelautomaten.md](vergleich-aermelautomaten.md).

Alle Maße, Bahnen und Schaltzeitpunkte stammen aus dem Modell. Sie werden von vier Skripten
erzeugt:

| Skript | Ergebnis |
|---|---|
| `node tools/prototyp-export.mjs` | Zeichnungen 1:1, Bahntabelle und Kennwerte in [`prototyp/`](../prototyp), Abbildungen 1–4 |
| `node tools/prototyp-skizzen.mjs` | Prinzipskizzen und Diagramm (Abbildungen 5–10) |
| `node tools/aermel-varianten.mjs` | Simulationsvergleich der Ärmelführungen mit Störungen |
| `node tools/einkaufsliste.mjs` | [Einkaufsliste](prototyp-einkaufsliste.md) und `prototyp/einkaufsliste.csv` |

**Inhalt**

0. [Ergebnis vorweg: Geht es mit der A6000?](#0-ergebnis-vorweg-geht-es-mit-der-a6000)
1. [Was gebaut wird](#1-was-gebaut-wird)
2. [Funktionsprinzip](#2-funktionsprinzip)
3. [Kritische Punkte](#3-kritische-punkte)
4. [Stufenplan](#4-stufenplan)
5. [Fertigungsunterlagen](#5-fertigungsunterlagen)
6. [Nähmaschine vorbereiten](#6-nähmaschine-vorbereiten)
7. [Gleitfläche und Gestell](#7-gleitfläche-und-gestell)
8. [Werkstückträger](#8-werkstückträger)
9. [Körperportal](#9-körperportal-x-y-c-z)
10. [Ärmelzuführung](#10-ärmelzuführung-mit-dosierrolle-und-kamera)
11. [Trennblech, Deckplatte, Ladeschublade](#11-trennblech-deckplatte-und-ladeschublade)
12. [Steuerung und Elektrik](#12-steuerung-und-elektrik)
13. [Einkauf](#13-einkauf)
14. [Inbetriebnahme](#14-inbetriebnahme-schritt-für-schritt)
15. [Messprotokoll](#15-messprotokoll-je-teil)
16. [Sicherheit](#16-sicherheit)

---

## 0. Ergebnis vorweg: Geht es mit der A6000?

**Ja, als Basis für den Prototyp.** Die A6000 ist eine Einnadel-Steppstichmaschine (Flachbett)
mit Direktantrieb, Untertransport, Nadelpositionierung und je nach Variante Fadenabschneider.
Was ihr fehlt, lässt sich von außen ergänzen:

| Anforderung aus der Simulation | A6000 | Lösung im Prototyp |
|---|---|---|
| Untertransport für den Körper | ja (Transporteur) | – |
| Obertransport mit Mehrweite für den Ärmel | **nein** | nicht nötig: Die Dosierrolle bringt die Mehrweite 21 mm vor der Nadel ein, die Kamera regelt sie nach |
| gleichmäßige niedrige Drehzahl (400 Stiche/min) | ja, Direktantrieb, Höchstdrehzahl am Bedienfeld einstellbar | – |
| Nadelstopp oben/unten | ja (Bedienfeld) | – |
| automatische Fußlüftung | meist nein (Handhebel 5,5 mm, Kniehebel bis 13 mm) | Pneumatikzylinder am Kniehebelgestänge |
| Start, Stopp und Drehzahl vom Rechner | keine Schnittstelle | Pedal-Sollwert nachbilden (erst mechanisch, später elektrisch) |
| Stichsynchronisation (Nadelphase) | kein Signal nach außen | eigener Drehgeber am Handrad |
| Freiraum rechts der Nadel | ≈ 26 cm bis zum Ständer | reicht: Der Körper liegt links der Nadel und ragt nur 19 cm nach rechts |

**Zum fehlenden Obertransport** hat die Simulation den bisherigen Plan (elf Klappfinger, reine
Steuerung) und den neuen (Dosierrolle mit Regelung) unter Störungen verglichen. Beide sind ohne
Obertransport gerechnet:

| Fall | bisheriger Plan: Mehrweite / Mehrweitenfehler | neuer Plan: Mehrweite / Mehrweitenfehler |
|---|---|---|
| ohne Störung | 1,9 % / 1,4 mm | 2,7 % / 0,6 mm |
| Zuführung schlupft 3 % | 0,7 % / 3,8 mm | 3,0 % / 0,8 mm |
| alle Störungen zusammen | −0,3 % / 6,8 mm | 4,5 % / 1,0 mm |
| zwölf Zufallsfälle | 0,5–3,1 % / 1,7–4,7 mm | 1,8–4,2 % / 0,4–1,1 mm |

Soll sind 2,9 %. Der Mehrweitenfehler ist der Effektivwert über alle 83 Stiche: Wie weit liegt
der Ärmel längs der Naht neben seinem Sollpunkt? Alle Fälle nähen 83 von 83 Stichen durch beide
Lagen. Einzelheiten: [Abschnitt 10.1](#101-warum-eine-gelenkte-rolle).

**Wann auf eine andere Maschine wechseln?** Nur wenn Stufe 3 trotz PTFE-Fuß, reduziertem
Fußdruck und angepasstem Zuführverhältnis die Mehrweite nicht einhält (Abweichung > 1 %) oder
der Ärmel unter dem Fuß zurückbleibt. Dann braucht es eine Maschine mit **getrennt
einstellbarem Ober- und Untertransport**, zum Beispiel eine Steppstichmaschine mit
Differential-Obertransport wie die Juki DLU-5494N-7 oder einen Ärmeleinnähautomaten. Genaue
Typen vor dem Kauf nach Datenblatt prüfen. Der Rest des Prototyps bleibt gleich.

> **Vorher prüfen:** das vollständige Typenschild der Maschine (z. B. A6000-D-G/01,
> A6000-D-HG …). Davon hängen Stichlänge (5 oder 7 mm), Fadenabschneider und Nadelsystem ab.

---

## 1. Was gebaut wird

![Draufsicht der Anordnung](bilder/prototyp/abb1-draufsicht.svg)

*Abbildung 1: Draufsicht, maßstäblich aus der Bahntabelle. Durchgezogen = Lage bei Stich 0,
gestrichelt = Lage bei Stich 83. Der Körper liegt links der Nadel und schwenkt 47 cm vor und
hinter die Nadel.*

| Baugruppe | Aufgabe |
|---|---|
| A6000 mit Fußlüftung, Pedal-Ansteuerung und Drehgeber | näht; liefert die Nadelphase |
| Werkstückträger (Platte mit Sprühkleber, Schlitz am Armloch, Lasche) | hält den Körper, bleibt beim Nähen unter ihm |
| Körperportal X-Y-C-Z | führt den Träger so, dass das Armloch an der Nadel immer in Transportrichtung liegt |
| Ärmelzuführung X-Y-θ-Z mit Ärmelplatte | führt den Ärmel gegenläufig, nur noch grob |
| Dosierkopf: angetriebene, gelenkte Rolle | schiebt den Ärmel stichgenau mit Mehrweite vor und lenkt seine Kante |
| Kamera mit Streifenlicht | misst Schnittkante und Teilstriche 27 mm vor der Nadel, schreibt das Nahtprotokoll |
| Trennblech auf Ladeschublade | verhindert, dass der Körper den Ärmel mitnimmt; Auflegen außerhalb der Nadel |
| Deckplatte | hält Schnittkante und freie Ecke des Ärmels flach |
| Steuerung (Teensy 4.1 + PC) | koppelt alle Achsen an die Nadelphase („elektronisches Getriebe“) |

![Ansicht von vorn](bilder/prototyp/abb7-ansicht.svg)

*Abbildung 7: Ansicht von der Bedienerseite. Das Portal steht auf einem eigenen Gestell und
greift den Träger hinter dem Maschinenarm. Die Ärmelzuführung kommt mit einem Ausleger von
links.*

---

## 2. Funktionsprinzip

![Bewegungsfolge](bilder/prototyp/abb2-bewegung.svg)

*Abbildung 2: Vier Zeitpunkte der Naht. Der Körper dreht sich um −51°, der Ärmel um +56°. An
der Nadel liegen beide Nähte in jedem Augenblick übereinander und zeigen in Transportrichtung.*

Körper und Ärmel haben gegensinnig gekrümmte Kanten. Liegen sie rechts auf rechts, decken sich
ihre Nahtlinien nur an einem Punkt: an der Nadel. Deshalb werden sie getrennt geführt.

![Schnitte durch die Nahtstelle](bilder/prototyp/abb5-schnitt.svg)

*Abbildung 5: Schnitte durch die Nahtstelle. A: quer zur Naht, 30 mm vor der Nadel. B: längs
in der Nahtbahn.*

So wirken die Teile zusammen:

1. **Körper:** Er klebt auf dem Träger. Im Schlitz (16 mm ab Naht) liegt er frei auf der
   Stichplatte, damit Transporteur und Nähfuß arbeiten können.
2. **Trennblech:** Es liegt vor dem Fuß lose auf dem Körper und endet 16 mm vor der Nadel.
3. **Ärmel, grob:** Er liegt auf dem Trennblech. Die Ärmelplatte endet 25 mm neben der Naht und
   dreht ihn mit. Ihr Moosgummibelag haftet, das polierte Blech gleitet.
4. **Ärmel, genau:** 21 mm vor der Nadel drückt die Dosierrolle den Ärmel auf das Blech. Ihr
   Drehweg bestimmt, wie viel Ärmel je Stich in die Naht läuft. Ihr Lenkwinkel bestimmt, wo die
   Schnittkante liegt.
5. **Flach halten:** Über dem Blech liegt mit 1 mm Luft die klare Deckplatte. Kante und Ecke
   können sich nicht aufstellen oder einrollen.
6. **Freigabe:** Hinter der Blechkante, 16 mm vor der Nadel, fällt der Ärmel auf den Körper und
   wird vernäht.
7. **Mehrweite:** Die Rolle schiebt den Ärmel um bis zu 7 % schneller nach als der Körper läuft.
   Im Mittel sind es 2,9 %, verteilt auf den mittleren Kugelbereich. Die Kamera liest Teilstriche
   in der Nahtzugabe und korrigiert den Drehweg, wenn der Ärmel vor- oder nacheilt.

---

## 3. Kritische Punkte

Dieser Abschnitt fasst zusammen, was die Umsetzung gefährden kann. Für jeden Punkt steht, was
belegt ist, wie man ihn früh prüft und was man tut, wenn er eintritt.

### 3.1 Was sich gegenüber den früheren Fassungen geändert hat

Die erste Prüfung hat fünf Fehler aufgedeckt, der Vergleich mit bestehenden Automaten weitere
Schwächen. Alle sind in dieser Fassung behoben:

| Fehler oder Schwäche | Befund | Lösung jetzt |
|---|---|---|
| Portalachse und Trennblech | Die Senkrechtachse des Portals wäre bei 49 von 84 Stichen durch das Trennblech gelaufen | Trennblech nur so groß wie die vom Ärmel überstrichene Fläche; Griffpunkt hinter dem Maschinenarm |
| Griffpunkt unter dem Stoff | Der berechnete Griffpunkt lag mitten auf dem Vorderteil und war nicht zugänglich | Griffpunkt auf einer Lasche des Trägers, 40 mm außerhalb der Stoffkontur |
| Saugplatte mit „abhebenden Kammern“ | Plattenteile an der Naht laufen in Nähfuß und Fußstange; 5 mm abheben reicht nicht | Ärmelplatte, die 25 mm neben der Naht endet und am Fuß vorbeiläuft |
| Tischgröße 90 × 70 cm | Der Träger überstreicht 50 × 94 cm, davon 47 cm hinter der Nadel | Gleitfläche mindestens 75 × 100 cm |
| Klettband als Nadelleiste | 1,5–2 mm dick, passt nicht unter das Trennblech (2 mm) | wieder ablösbarer Sprühkleber |
| Mehrweite nur gesteuert | Schlupft die Zuführung um 3 %, fällt die Mehrweite in der Simulation von 1,9 % auf 0,7 %. Niemand würde es während der Naht merken | Kamera misst an Teilstrichen, Rolle regelt nach |
| elf Klappfinger mit elf Servos | viele bewegte Teile direkt am Fuß; Auflegefehler laufen ungebremst in die Naht (Ärmelnaht Ø 2,0 mm daneben) | eine gelenkte Rolle statt elf Fingern |
| Rollkanten nur mit Sprühstärke | Die Schnittkante läuft 15 cm weit frei auf dem Blech und kann sich einrollen | Deckplatte hält sie flach |
| normales Nähgarn | Steppstich mit normalem Garn dehnt sich kaum; die Armlochnaht eines Jersey-Shirts wird beim Anziehen gedehnt | dehnbarer Faden oben und unten, Dehnprobe in Stufe 3 |
| Auflegen unter der Nadel | Hände im Gefahrenbereich, Maschine steht so lange | Trennblech als Ladeschublade |

### 3.2 Risiken nach Gewicht

| Nr. | Risiko | Einschätzung | Beleg | Früher Test | Rückfallebene |
|---|---|---|---|---|---|
| K1 | **Reibschluss der Dosierrolle.** Rutscht der Ärmel unter der Rolle oder bleibt er am Blech hängen, stimmt der Vorschub nicht | **hoch** | Simulation: nötig sind höchstens 0,4 N Schub, die Rolle überträgt bei 1–1,5 N Andruck rund 1 N. Real ungemessen | Stufe 3a: Rolle am Handrad mitdrehen, gegebenen und tatsächlichen Weg über 200 mm vergleichen (Ziel ± 2 %) | weicherer Belag, mehr Andruck (≤ 2 N); zweite, mitlaufende Rolle; sonst Maschine mit Obertransport |
| K2 | **Fuß bremst den Ärmel.** Die A6000 hat keinen Obertransport | mittel | Simulation: Hält der Fuß den Ärmel um 3 % zurück, bleibt der Mehrweitenfehler bei 0,7 mm. Einen dauernd klemmenden Fuß kann die Rolle nicht ausgleichen | Stufe 3: Passzeichen-Versatz nach der Naht messen | PTFE-Fuß, Fußdruck senken, Verhältnis +0,5–1 %; sonst Maschinenwechsel |
| K3 | **Gleichlauf Portal ↔ Transporteur.** Schiebt der Transporteur 2,4 statt 2,5 mm je Stich, zerren Portal und Transporteur am Stoff | mittel | Simulation mit 4 % zu wenig Vorschub: 83/83 Stiche, Mehrweitenfehler 0,8 mm. Der Körper liegt dabei im Mittel 0,4 mm, höchstens 2,6 mm neben der Sollinie | Stufe 2: Stichlänge über 80 Stiche mit Träger und Stoff messen, Wert in die Steuerung übernehmen | nachgiebige Kupplung ± 1,5 mm in Y mit Wegsensor, die den Gleichlauf nachregelt |
| K4 | **Winkelgenauigkeit der C-Achse.** Der Griffpunkt liegt bis 304 mm von der Nadel entfernt; 0,1° Fehler ergibt dort 0,5 mm | mittel | Geometrie | vor dem Einbau: Messuhr 300 mm vom Drehpunkt, Umkehrspiel ≤ 0,1 mm | Drehtisch mit kleinerem Spiel (Harmonic-Getriebe) |
| K5 | **Rollkanten.** Single Jersey rollt sich an Schnittkanten ein | mittel | Das Einrollen ist nicht simuliert | Stufe 3a: Kante unter der Deckplatte beobachten | Deckplatte hält die Kante flach; Sprühstärke nur auf 15 mm an der Schnittkante; Kante bügeln |
| K6 | **Reibschluss der Ärmelplatte.** Die Simulation bindet den Ärmel starr an die Platte | gering | Die Platte führt nur noch grob: Eine Plattenkante 20–40 mm neben der Naht ergibt dieselbe Naht | Stufe 3a: Platte von Hand verschieben, Ärmel muss folgen | mehr Andruck; feines Schleifpapier (P400) statt Moosgummi |
| K7 | **Kollisionen hinter der Maschine.** Das Portal arbeitet 11–25 cm hinter der Nadel | mittel | Abstände berechnet: ≥ 51 mm zu Kopf, Arm, Trennblech und Zuführung. Die Maße von Kopf und Arm sind Annahmen | vor dem Bau: Kopf und Arm ausmessen, im Skript eintragen, neu rechnen | Garnständer versetzen, Kopfstütze abnehmen |
| K8 | **Gleitfläche.** Fugen, Scharniere und die Kante des Maschinenbetts können den Träger aufhalten | mittel | – | Stufe 2: Träger von Hand über die ganze Fläche schieben | PTFE-Band über alle Fugen; dünne durchgehende Auflage |
| K9 | **Pedal-Schnittstelle unbekannt.** Signalart und Stecker des Steuerkastens sind nicht dokumentiert | gering | – | Stufe 1 arbeitet mechanisch am Pedal und braucht die Schnittstelle nicht | bei Stufe 1 bleiben |
| K10 | **Drehgeber am Handrad.** Ein magnetischer Sensor kann vom Direktantrieb gestört werden | gering | – | – | optischer Drehgeber ist Standard in dieser Anleitung |
| K11 | **Nahtanfang.** Beim automatischen Start können die Fadenenden einziehen | gering | – | Stufe 1 | Fadenenden mit einer Federklammer halten; Sanftanlauf |
| K12 | **Auflegen von Hand.** In Stufe 3 legt man den Ärmel von Hand auf | gering | Simulation: Die Kamera gleicht vor dem ersten Stich bis 5 mm quer und 3 mm längs aus | Stufe 3: Ärmel absichtlich 3 mm verlegen | Sollkontur auf dem Trennblech anzeichnen, Linienlaser |
| K13 | **Aufwand der Software.** Acht Achsen, ein Servo, Bildauswertung und der Gleichlauf zur Nadel | mittel | – | Stufe 1 und 2 bauen die Software schrittweise auf | ohne Kamera läuft die Rolle rein gesteuert; LinuxCNC mit Mesa-Karte statt eigener Firmware |
| K14 | **Lesbarkeit der Teilstriche.** Striche auf Jersey verlaufen, dunkler Stoff verschluckt sie | mittel | Simulation nimmt 0,2 mm Messrauschen an | Stufe 3b: 100 Bilder bei Handbetrieb, ≥ 95 % der Striche erkannt | heller bzw. dunkler Stift je Stoff; feinere Stifte; nur die Kante regeln und die Mehrweite steuern |
| K15 | **Bauraum unter dem Nähkopf.** Der Dosierkopf sitzt 14–28 mm vor der Nadel unter dem Kopf | mittel | nicht gemessen | vor dem Bau: Höhe der Kopfunterkante über dem Bett messen, 15–35 mm vor der Nadel | Motor nach vorn versetzen, Riemen verlängern |

### 3.3 Was die Simulation nicht abdeckt

- Reibung: Alle Reibwerte sind Annahmen. Die Rolle überträgt im Modell höchstens die Kraft
  aus Andruck mal Reibwert, die Ärmelplatte bindet dagegen starr.
- Die Kamera ist als Messung mit 0,2 mm Rauschen und einem Bild Verzögerung gerechnet, nicht
  als echte Bildauswertung.
- Der Transporteur ist vereinfacht: Er schiebt gleichmäßig, bis auf den eingestellten Fehler.
- Der Stoff ist beim Nähen auf 0,5 m/s begrenzt, weil freigegebene Kanten im Netz sonst
  unnatürlich zurückschnellen. Mit halber und doppelter Grenze bleibt das Ergebnis gleich.
- Rollkanten, Fadenspannung beim Anlauf und Schwingungen des Portals fehlen.
- Die Netzweite beträgt 1,5 cm. Millimeterwerte sind in der Fläche interpoliert. Mit 1,25 cm ergibt
  sich dasselbe Bild: Mehrweitenfehler 0,7 bzw. 1,0 mm im neuen und 1,3 bzw. 6,6 mm im bisherigen
  Plan (ohne bzw. mit allen Störungen).

Die Simulation zeigt also, dass das Prinzip aufgeht und welche Auslegungen sicher nicht
funktionieren. Ob die Mechanik es erreicht, zeigt erst der Prototyp.

---

## 4. Stufenplan

Jede Stufe hat ein messbares Ziel. Erst wenn es erreicht ist, geht es weiter.

**Stufe 1 ist vollständig ausgearbeitet:** [stufe1-bauanleitung.md](stufe1-bauanleitung.md) mit
Aufmaß, Teileliste, Werkstattzeichnungen Z1–Z6, Schaltplan mit Pinbelegung, Pneumatikplan,
Prüfprogramm für den Teensy und Montagefolge M0–M9 mit Prüfungen.

| Stufe | Inhalt | Ziel / Abnahme | Aufwand (grob) | Kosten bis hier |
|---|---|---|---|---|
| **1** | Maschine vom Rechner starten, stoppen, Drehzahl vorgeben; Drehgeber; Fußlüftung | 83 Stiche gerade auf Probestreifen, Stichzahl exakt, Stopp Nadel unten | 2 Wochenenden | 520–1 060 € |
| **2** | Gleitfläche, Träger, Körperportal; Armlochnaht **ohne Ärmel** | Naht auf der Sollinie: Ø ≤ 0,5 mm, max. ≤ 1,5 mm | 4–6 Wochenenden | 1 540–3 280 € |
| **3a** | Ladeschublade, Trennblech, Deckplatte, Dosierkopf; Ablauf **von Hand am Handrad** | Rolle liefert über 200 mm den vorgegebenen Weg ± 2 %, Ärmelkante bleibt flach | 2–3 Wochenenden | wie Stufe 3 |
| **3b** | Kamera, Teilstriche, Regelung; weiter **am Handrad** | ≥ 95 % der Striche erkannt; Kante ± 0,5 mm, Mehrweitenfehler ≤ 1 mm | 2–3 Wochenenden | wie Stufe 3 |
| **3** | Ärmelzuführung angetrieben; Ärmel von Hand aufgelegt | 83/83 Stiche durch beide Lagen, Passzeichen ≤ 3 mm, Ärmelnaht max. ≤ 2 mm (ohne die letzten 10 mm), Dehnprobe bestanden | 3–5 Wochenenden | 2 140–4 710 € |
| **4** | Lernen von Teil zu Teil, Nahtprotokoll mit Gut/Prüfen-Meldung, zweites Trennblech | Mehrweitenfehler sinkt über 10 Teile; jedes schlechte Teil wird gemeldet | 2 Wochenenden | + 25–55 € (optional) |
| **5** | Versuchsreihe 20 Stück, Protokoll, Vergleich mit der Simulation | Streuung der Kennwerte; Liste der Abweichungen | 1–2 Wochenenden | – |

Die Stufen 3a und 3b prüfen die größten Risiken (K1, K14, K15) mit wenig Aufwand, bevor die
Antriebe der Zuführung gekauft werden. Die Kamera kommt damit in Stufe 3 statt in Stufe 4: Sie
kostet wenig und ist der Teil, der die Mehrweite überhaupt erst messbar macht.

---

## 5. Fertigungsunterlagen

Ordner [`prototyp/`](../prototyp):

| Datei | Inhalt | Verwendung |
|---|---|---|
| `schnittteile.svg` | Körper und linker Ärmel, Nähte gestrichelt, Passzeichen alle 50 mm | 1:1 drucken, Zuschnitt; Sollinie und Passzeichen übertragen |
| `traeger.svg` | Werkstückträger mit Schlitz am Armloch, Lasche und Griffpunkt | Zuschnitt in Polycarbonat 1,5 mm |
| `kalibrierplatte.svg` | Trägerkontur mit drei Nadellöchern auf der Naht | Einmessen des Portals |
| `trennblech.svg` | Trennblech in Maschinenkoordinaten, Lage zum Nähfuß | Zuschnitt in Federstahl 0,3 mm |
| `aermelplatte.svg` | Ärmelplatte mit Anlenkpunkt, endet 25 mm neben der Naht | Konstruktion der Platte |
| `deckplatte.svg` | Deckplatte mit Rollenfenster und Messlinie der Kamera | Zuschnitt in Polycarbonat 1 mm |
| `teilstriche.svg` | Strichschablone für die Kugelkante, 43 Striche alle 5 mm | Markieren der Ärmel |
| `bahn_aermel.csv` | je Stich: Körperpose, Ärmelpose, Griffpunkt, Anlenkpunkt, Verhältnis, Schritte und Lenkwinkel der Dosierrolle | Sollwerte der Steuerung |
| `kennwerte.json` | Nahtlängen, Mehrweite, Wege, Abstände, Daten der Dosierrolle | Parameter |
| `aermel-varianten.json` | Ergebnisse des Simulationsvergleichs | Grundlage für Abbildung 10 |
| `einkaufsliste.csv` | alle Kaufteile | Bestellung |
| `stufe1/` | Aufmaß, Werkstattzeichnungen Z1–Z6, STL-Dateien und Kennwerte der Stufe 1 | [stufe1-bauanleitung.md](stufe1-bauanleitung.md) |

**Koordinaten** (Draufsicht, Ursprung = Einstichpunkt):
- X nach rechts (zum Ständer), Y nach hinten (Transportrichtung).
- θ gegen den Uhrzeigersinn von oben, Werte in mm bzw. °.
- Eine Pose ist die Lage des Schnittteil-Ursprungs (rotes Fadenkreuz in den Zeichnungen).
- Die Zeichnungen der Teile sind Draufsichten bei θ = 0, oben = hinten.

**Vor dem Bau:**
1. Kopf und Arm der eigenen A6000 in der Draufsicht ab Nadel ausmessen, einschließlich
   Fadenhebel, Fußstange und Kopfdeckel.
2. Die Werte oben in `tools/prototyp-export.mjs` eintragen (`HEAD`, `ARM`, `COLUMN_X`) und das
   Skript neu ausführen. Es wählt Griffpunkt und Anlenkpunkt dann neu.
3. Ausdrucke prüfen: Jede Zeichnung enthält eine 100-mm-Strecke.

**Kennwerte:**

| Größe | Wert |
|---|---|
| Armlochnaht / Kugelnaht | 208,0 / 214,0 mm (1 cm Zugabe) |
| Mehrweite | 2,88 %, Verhältnis im Kugelbereich bis 1,072 |
| Stiche bei 2,5 mm | 83 |
| Drehung Körper / Ärmel | −50,7° / +55,6° |
| Griffpunkt auf dem Träger | −170 / +200 mm vom Ursprung, auf einer 40-mm-Lasche |
| Weg des Griffpunkts | X +3 … +174 mm, Y +111 … +249 mm (hinter dem Arm) |
| größter Hebelarm Nadel ↔ Griffpunkt | 304 mm |
| kleinster Abstand der Portalachse zu Kopf, Arm, Trennblech, Zuführung | 51 mm |
| Dosierrolle | Ø 14 × 6 mm, 21 mm vor und 1 mm links der Nadel |
| Vorschub der Rolle | 182 Mikroschritte je 2,5 mm, 0,014 mm je Schritt |
| Lenkwinkel der Rolle | Vorsteuerung 0 … −8°, Regelung ± 25°, Servo ± 35° |
| Anlenkpunkt der Ärmelplatte | 0 / +110 mm, auf einer Lasche hinter der Saumkante |
| Weg des Anlenkpunkts | X −139 … −132 mm, Y −42 … +41 mm |
| Träger überstreicht | X −311 … +187 mm, Y −469 … +467 mm |
| höchste Geschwindigkeiten bei 400 Stichen/min | Portal 24 mm/s, 6,4 °/s; Zuführung 17 mm/s, 9,4 °/s |

---

## 6. Nähmaschine vorbereiten

### 6.1 Einstellungen
- **Nadel:** System DB×1 (16×231), Nm 70–75, **Kugelspitze SUK** für Maschenware.
- **Garn:** Stufe 1 und 2 mit Polyester-Umspinnzwirn Nm 120 in Kontrastfarbe. Für die Ärmelnaht
  ab Stufe 3 **dehnbarer Faden in Nadel und Spule**, Etikett-Nr. 120, zum Beispiel Coats Eloflex.
  Der Hersteller nennt 40–80 % Fadendehnung und Nadelstärken 75–90. Die Industrie näht diese Naht
  meist mit der Überwendlichmaschine, weil deren Naht von sich aus dehnt.
- **Stichlänge:** 2,5 mm am Stellrad. Über 20 Stiche nachmessen (Soll 50 mm).
- **Fadenspannung:** so niedrig, dass der Verschlingungspunkt mittig im Zweilagen-Jersey liegt
  und nichts kräuselt.
- **Fußdruck:** an der Stellschraube oben am Kopf reduzieren, bis der Jersey gerade noch ohne
  Schlupf transportiert wird. Umdrehungen notieren.
- **Nähfuß:** Steppstichfuß mit PTFE-Sohle. Für Stufe 3 die Zehen vor der Nadel auf **12 mm**
  kürzen, Kante brechen und polieren: Die Dosierrolle beginnt 14 mm vor der Nadel.
- **Bedienfeld:**
  - Höchstdrehzahl 200 Stiche/min für die ersten Versuche, später 400.
  - Nadelstopp **unten**.
  - Anfangs- und Endriegel aus.
  - Sanftanlauf auf den kleinsten Wert.
  - Fadenabschneider in Stufe 1–3 aus.

### 6.2 Fußlüftung
- Unter dem Tisch sitzt das Kniehebelgestänge (Hub bis 13 mm am Fuß).
- Ein **Pneumatikzylinder Ø 25 mm, Hub 30 mm** drückt über ein Druckstück auf die
  Kniehebelplatte. Ansteuerung über ein 5/2-Wegeventil 24 V, beide Anschlüsse mit Abluftdrossel.
- Der volle Zylinderhub entspricht **8 mm** Fußhub: Der Halter wird in seinen Langlöchern so
  verschoben, dass das ausgefahrene Druckstück den Fuß genau 8 mm hebt.
- Vorher mit einer Kofferwaage messen, welche Kraft der Kniehebel braucht. Der Zylinder liefert
  bei 2 bar 98 N, bei 4 bar 196 N. Einzelheiten: [Stufe 1, Schritt M7](stufe1-bauanleitung.md).

### 6.3 Start, Stopp, Drehzahl vom Rechner
Das Pedal ist ein Sollwertgeber: Ruhe, vor = nähen, zurück = Fuß heben bzw. Faden abschneiden.

- **Stufe 1, ohne Eingriff in die Elektrik:** Ein kräftiges Modellbau-Servo bewegt das
  Originalpedal über eine Schubstange. Drei Stellungen einlernen: Ruhe, Nähen bei der am
  Bedienfeld eingestellten Höchstdrehzahl, Stopp. Die Drehzahl begrenzt das Bedienfeld.
  Ausgeführt: Servo am Hebel des Sollwertgebers über eine Koppelstange, Zeichnungen Z5 und Z6
  in der [Bauanleitung Stufe 1](stufe1-bauanleitung.md).
- **Stufe 2, Sollwert elektrisch nachbilden** (nur Kleinspannungsseite):
  1. Steckverbindung Pedal ↔ Steuerkasten finden.
  2. Mit dem Multimeter Versorgung, Masse und Signal bestimmen.
  3. Signalspannung in Ruhe, bei leichtem und vollem Treten und beim Zurücktreten notieren.
  4. Teensy → DAC MCP4725 → Spannungsfolger → Signalleitung.
  5. Umschalter „Pedal / Rechner“ vorsehen.
  6. Der Not-Aus legt den Sollwert über einen Relaiskontakt hart auf „Ruhe“.

  **Den Steuerkasten nicht öffnen.** Er führt Netzspannung und den Motorumrichter. Der Eingriff
  kann die Gewährleistung berühren.
- **Prüfen, ob das Bedienfeld ein Festnaht-Programm hat** (Naht mit vorgegebener Stichzahl).
  Wenn ja, zählt die Maschine die 83 Stiche selbst und stoppt genau.

### 6.4 Drehgeber
- **Inkrementaler Drehgeber, 600 Impulse/U mit Nullimpuls**, koaxial am Handrad:
  3D-gedruckter Adapter auf der Handradmitte, flexible Wellenkupplung 6 × 6 mm, Halter am
  Maschinengehäuse oder am Tisch.
- Auswertung in Vierfachzählung: 2 400 Schritte je Umdrehung, also 0,15°.
- Kalibrieren durch langsames Drehen von Hand, jeweils den Winkel notieren:
  - Nadelspitze taucht in den Stoff ein / taucht aus,
  - Transporteur beginnt / beendet den Vorschub.
- Den **Vorschubverlauf** f(φ) messen: Messuhr an einem Probestreifen, alle 15° ablesen.

![Nadelphase](bilder/prototyp/abb4-nadelphase.svg)

*Abbildung 4: Eine Umdrehung des Handrads mit den Werten des Modells. Die Achsen dürfen sich
nur im grünen Fenster bewegen. Die tatsächlichen Winkel der A6000 liefert die Kalibrierung.*

---

## 7. Gleitfläche und Gestell

- **Fläche:** Der Träger überstreicht 50 × 94 cm. Nötig ist eine durchgehende Gleitfläche von
  **mindestens 75 × 100 cm**: 34 cm links, 41 cm rechts, je 50 cm vor und hinter der Nadel.
  Ein üblicher Nähtisch (105 × 55 cm) ist dafür zu flach.
- **Erweiterungen:** beschichtete Platten vorn, hinten und links, bündig mit Tischplatte und
  Maschinenbett. Fugen und die Kante zum Bett mit PTFE-Glasgewebeband überkleben.
- **Hinter der Maschine prüfen:** Scharniere des Maschinenkopfs, Kopfstütze und Garnständer
  dürfen nicht über die Gleitfläche ragen. Kopfstütze abnehmen, Garnständer nach rechts
  hinten versetzen.
- **Gestell:** Portal und Zuführung stehen auf einem **eigenen Gestell** aus Aluprofil 40 × 40,
  das den Tisch überspannt. Die Tischplatte federt und die Maschine vibriert.
- **Höhe:** Unterkante der Brücke mindestens 450 mm über dem Tisch. Der Nähkopf ist rund
  200 mm hoch, darüber liegen Drehtisch und Hubzylinder.

---

## 8. Werkstückträger

- **Material:** Polycarbonat 1,5 mm, klar. Kontur nach `traeger.svg`, mit Lasche.
- **Oberseite:** wieder ablösbarer Textil-Sprühkleber. Dünn aufsprühen, 2 Minuten ablüften
  lassen. Er hält den Jersey flach und trägt nicht auf. Nach etwa 10 Teilen erneuern.
- **Unterseite:** PTFE-Folie, vollflächig.
- **Schlitz:** 16 mm ab Naht, nicht verkleinern. Sonst drückt der Nähfuß auf den Träger; das
  hat die Simulation beim Halsbündchen gezeigt.
- **Lasche und Kupplung:** Der Griffpunkt liegt 40 mm außerhalb der Stoffkontur.
  - Zentrierbohrung Ø 6 mm und Verdrehsicherung Ø 4 mm im Abstand 30 mm, beide mit Bohrbuchse.
  - Stahlscheibe Ø 25 mm für den Haftmagneten der Portalkupplung.
  - Der Träger liegt mit seinem Gewicht auf dem Tisch. Das Portal führt ihn nur in der Ebene.
- **Körper auflegen:** Sollinie und Passzeichen mit dem Trickmarker übertragen. Körper an zwei
  aufgezeichneten Marken ausrichten und von der Mitte nach außen glatt streichen.

---

## 9. Körperportal (X-Y-C-Z)

| Achse | Weg beim Nähen | Hub gesamt | Ausführung |
|---|---|---|---|
| X | 171 mm | 400 mm | Linearmodul mit Kugelgewindetrieb, Steigung 5 mm, Closed-Loop-Schrittmotor NEMA 23 |
| Y | 138 mm | 400 mm | wie X; die Brücke läuft auf der Gegenseite auf einer Profilschiene MGN15 |
| C | 51° | ± 180° | Hohlwellen-Drehtisch 10:1, Umkehrspiel ≤ 3 Winkelminuten |
| Z | – | 40 mm | pneumatischer Führungszylinder, hebt die Kupplung vom Träger |

- **Lage:** Der Griffpunkt arbeitet 11–25 cm **hinter** der Nadel, also hinter dem
  Maschinenarm. Die Bedienerseite bleibt frei.
- **Auflösung:** Kugelgewinde 5 mm, Geber 1 000 Striche: 1,25 µm je Schritt. Drehtisch 10:1:
  0,009° je Schritt.
- **Genauigkeit:** X und Y ≤ 0,05 mm, C ≤ 0,05° Umkehrspiel. Bei 304 mm Hebelarm entsprechen
  0,05° einem Fehler von 0,27 mm an der Nadel.
- **Schrittbetrieb:** Die Achsen fahren je Stich 2,5 mm in etwa 70 ms und stehen dann. Bei
  400 Stichen/min sind das 6,7 Bewegungen je Sekunde mit rund 2 m/s² Beschleunigung. Mit
  200 Stichen/min beginnen.
- **Z-Säule:** Durchmesser samt Kupplung höchstens 60 mm. Die Kollisionsrechnung nimmt diesen
  Wert an.

### 9.1 Einmessen mit der Kalibrierplatte
1. Kalibrierplatte statt des Trägers ankuppeln.
2. Portal fährt die Sollpose für Stich 0. Handrad von Hand drehen: Die Nadel muss in das Loch
   K1 eintauchen. Wenn nicht, X und Y nachstellen und den Versatz speichern.
3. Sollpose für Stich 83: Die Nadel muss in K3 eintauchen. Ein Fehler hier ist ein
   Winkelfehler der C-Achse. Nullpunkt der C-Achse korrigieren.
4. Sollpose für Stich 42: Kontrolle an K2. Abweichung ≤ 0,3 mm.

---

## 10. Ärmelzuführung mit Dosierrolle und Kamera

![Ärmelplatte](bilder/prototyp/abb3-aermelplatte.svg)

*Abbildung 3: Ärmelplatte von oben, maßstäblich. Sie endet 25 mm neben der Kugelnaht. Rot: die
Teilstriche, die die Kamera liest.*

### 10.1 Warum eine gelenkte Rolle

Der bisherige Plan führte den Streifen an der Naht mit elf Klappfingern und gab die Mehrweite
nur vor. Der Vergleich mit den Automaten am Markt zeigt dieselbe Schwäche: Auch dort wird die
Mehrweite programmiert, aber nicht gemessen. Die Simulation bestätigt das.

![Vergleich der beiden Pläne](bilder/prototyp/abb10-vergleich.svg)

*Abbildung 10: Bisheriger und neuer Plan unter sechs Bedingungen, simuliert.*

| Bauart | ohne Störung | Zuführung schlupft 3 % | Ärmel 2 mm verlegt | alles zusammen |
|---|---|---|---|---|
| 11 Klappfinger, gesteuert (bisher) | 1,4 / 0,4 | 3,8 / 0,5 | 3,1 / 2,0 | 6,8 / 1,5 |
| 11 Klappfinger, Mehrweite geregelt | 0,8 / 0,5 | 1,0 / 0,5 | 1,3 / 1,3 | 2,8 / 2,1 (nur 80 Stiche) |
| Dosierrolle, gesteuert | 0,9 / 0,4 | 3,0 / 0,4 | 3,1 / 0,7 | 5,4 / 0,8 |
| **Dosierrolle, geregelt (neuer Plan)** | **0,6 / 0,4** | **0,8 / 0,4** | **0,6 / 0,4** | **1,0 / 0,5** |

Erster Wert: Mehrweitenfehler (Effektivwert, mm). Zweiter Wert: mittlerer Abstand der Naht von
der Ärmellinie (mm). Wenn nichts anderes dabeisteht: 83 von 83 Stichen durch beide Lagen.

Folgerungen:
- **Beides zusammen ist nötig.** Die Rolle führt die Kante, die Kamera hält die Mehrweite. Eine
  Hälfte allein reicht nicht.
- **Die Auslegung ist gutmütig.** Rolle 18, 24 oder 28 mm vor der Nadel und Plattenkante 20 bis
  40 mm neben der Naht ergeben jeweils 83 Stiche und höchstens 1,0 mm Mehrweitenfehler.
- **Die letzten 10 mm bleiben die schwächste Stelle.** Dort läuft das Ärmelende von der Rolle.
  Größte Abweichung über 18 Fälle: 1,7 mm quer auf der Strecke, 4,4 mm am Ende. Das Ende liegt in
  der Zugabe der späteren Seitennaht.

### 10.2 Aufbau

![Dosierkopf](bilder/prototyp/abb6-dosierkopf.svg)

*Abbildung 6: Dosierkopf mit Kamera. A: von links gesehen. B: Draufsicht auf den Nahtstreifen.*

- **Ärmelplatte:** Aluminium 5 mm oder PETG 6 mm, Kontur nach `aermelplatte.svg`. Unterseite mit
  Moosgummi 1 mm beklebt. Hinter der Saumkante trägt eine Lasche den Anlenkpunkt. Andruck 3–5 N
  über den Z-Zylinder (0,5–1 bar) oder eine Druckfeder. Kein Vakuum.
- **Dosierrolle:** Nabe Ø 10 mm mit Silikonschlauch, zusammen Ø 14 × 6 mm. Aufstandspunkt 21 mm
  vor und 1 mm links der Nadel. Dieser Ort bleibt fest, nur der Winkel ändert sich.
- **Antrieb:** NEMA 8 oder 11 mit TMC2209 auf der Gabel, Zahnriemen 1:1. Ein Stich sind
  182 Schritte (1/16), ein Schritt 0,014 mm.
- **Lenkung:** senkrechte Achse genau über dem Aufstandspunkt, Digitalservo ± 35°. Die Bahntabelle
  gibt 0 bis −8° vor, die Kamera regelt bis ± 25° dazu.
- **Andruck:** Zugfeder am Schwenkarm, 1–1,5 N an der Rolle, mit der Kofferwaage einstellen. In
  der Simulation reichen 0,5–2 N.
- **Heben:** Ein Hubmagnet hebt Rolle und Deckplatte gemeinsam 15 mm zum Auflegen. Ohne Strom
  drückt die Feder sie nach unten.
- **Lage:** Der Schwenkarm kommt von vorn rechts vom Gestell. Er bleibt mindestens 10 mm über
  dem Tisch, weil der Träger darunter durchschwenkt.
- **Bauhöhe:** unter dem Nähkopf höchstens so hoch wie der gemessene Freiraum minus 5 mm (K15).
  Geplant sind rund 50 mm.
- **Kamera:** USB-Kamera mit Global Shutter, mindestens 100 Bilder/s. Sie blickt von rechts durch
  die klare Deckplatte auf den Streifen X +4 … +16 mm, Y −40 … −20 mm. Das Streifenlicht liegt
  flach daneben. So wirft die Kante einen Schatten, auch bei gleicher Stofffarbe.

Der Dosierkopf ist hier so weit festgelegt, dass Teile bestellt und die Versuche der Stufe 3a
gemacht werden können. Werkstattzeichnungen wie in Stufe 1 fehlen noch: Sie hängen vom
gemessenen Freiraum unter dem Nähkopf ab.

### 10.3 Achsen

| Achse | Weg beim Nähen | Hub gesamt | Ausführung |
|---|---|---|---|
| X | 7 mm | 150 mm | Linearmodul mit Kugelgewindetrieb, Closed-Loop-Schrittmotor |
| Y | 83 mm | 250 mm | wie X |
| θ | 56° | ± 90° | kleiner Hohlwellen-Drehtisch 10:1 am Ende des Auslegers |
| Z | – | 30 mm | Führungszylinder, hebt Platte und Drehtisch |

- Die X-Y-Einheit steht links neben der Gleitfläche auf dem Gestell. Ein Ausleger aus
  Alu-Rechteckrohr reicht über den Körper zum Anlenkpunkt.
- Der Anlenkpunkt bleibt mindestens 72 mm vom Nähkopf entfernt.

### 10.4 Ärmel vorbereiten und auflegen (Stufe 3)
1. Schablone `teilstriche.svg` auf die linke Stoffseite legen und die 43 Teilstriche in der
   Nahtzugabe mit dem feinen auswaschbaren Stift ziehen. Sie verschwinden in der Naht.
2. Nur die 15 mm an der Schnittkante mit Sprühstärke einsprühen und trocken bügeln.
3. Ladeschublade nach vorn ziehen, Deckplatte und Rolle sind angehoben.
4. Ärmel auf das Trennblech legen, rechte Seite nach unten, auf die angezeichnete Kontur.
5. Schublade einschieben, bis der Magnet hält und der Mikroschalter schließt.
6. Platte, Deckplatte und Rolle senken ab. Die Kamera misst die Lage und die Zuführung rückt den
   Ärmel zurecht. Das dauert etwa 0,6 s und gleicht in der Simulation bis 5 mm quer und 3 mm
   längs aus.

---

## 11. Trennblech, Deckplatte und Ladeschublade

**Trennblech**
- **Material:** Federstahl 1.4310, 0,3 mm, blank. Oberseite polieren.
- **Kontur:** nach `trennblech.svg`. Sie entspricht der Fläche, die der Ärmel vor dem Fuß
  überstreicht, plus 8 mm Rand: etwa 22 × 20 cm, links vor der Nadel.
- **Hinterkante:** gerade, 16 mm vor der Nadel, 30° angefast und poliert.
- **Unterseite:** PTFE-Folie, damit der Körper darunter gleitet.
- **Lage:** Das Blech liegt lose auf dem Körper und kann sich 1–2 mm heben.

**Ladeschublade**
- Das Blech hängt vorn an einem Schlitten auf zwei Miniaturschienen MGN9 und fährt mindestens
  250 mm nach vorn. Aufgelegt wird also vor der Maschine, nicht unter der Nadel.
- Endlage mit Feingewindeschraube auf 16 ± 0,2 mm vor der Nadel einstellen.
- **Der Mikroschalter gibt das Nähen frei.** Ohne eingeschobenes Blech läuft die Maschine nicht.
- Ab Stufe 4 lohnt ein zweites Blech: auflegen, während die Maschine näht.

**Deckplatte**
- **Material:** Polycarbonat klar, 1 mm, Kontur nach `deckplatte.svg`. Die Vorderkante 5 mm um
  30° nach oben biegen, damit der Ärmel einläuft.
- **Lage:** 1 mm über dem Trennblech, vom Fuß bis 150 mm vor die Nadel. Sie hängt am Schwenkarm
  des Dosierkopfs. Neben der wandernden Ärmelplatte bleiben 3 mm Luft.
- **Zweck:** Sie soll das Einrollen der Schnittkante verhindern. Das bildet die Simulation nicht ab,
  Stufe 3a muss es zeigen. Im Modell nähen Platten bis 75 mm und bis 150 mm gleich gut; ganz ohne
  Deckplatte verliert 1 von 12 Fällen zwei Stiche. Die lange Form liegt schon vor dem ersten Stich
  auf fast der ganzen Kante.

**Anzeichnen:** die Kontur des Ärmels bei Stich 0 mit einem feinen Stift auf das Blech
übertragen (Maße aus `bahn_aermel.csv`, erste Zeile).

---

## 12. Steuerung und Elektrik

![Blockschaltbild](bilder/prototyp/abb8-elektrik.svg)

*Abbildung 8: Blockschaltbild.*

### 12.1 Elektronisches Getriebe zur Nadel
Die Achsen fahren nicht nach Zeit, sondern nach **Transportweg**. Genau so führt die Simulation
den Roboter.

```
jede Millisekunde:
  φ, n  ← Drehgeber                         # Winkel und Umdrehungen seit Nahtbeginn
  s     ← (n + f(φ)) · Stichlänge            # f(φ): kalibrierter Vorschubverlauf 0…1 je Stich
  k     ← s / Stichlänge                     # Zeile der Bahntabelle (gebrochen)
  Soll  ← lineare Interpolation in bahn_aermel.csv bei k
            (greif_x, greif_y, koerper_theta, zufuehr_x, zufuehr_y, aermel_theta,
             rolle_schritte, rolle_lenk)
  Achsen ← Soll                              # Schritte erzeugen
  Rolle  ← rolle_schritte · (1 + e)          # e: Korrektur aus der Bildauswertung
  Servo  ← rolle_lenk + a                    # a: Lenkkorrektur aus der Bildauswertung

je Bild (zwei je Stich, vom Drehgeber ausgelöst):
  Kante  ← Abstand der Schnittkante auf der Messlinie
  s_ist  ← Nummer und Lage des letzten Teilstrichs   # wie viel Ärmel ist durch?
  a      ← K_L · (Kante − 10 mm),            begrenzt auf ± 25°
  e      ← PI-Regler (s_soll(k) − s_ist),    begrenzt auf ± 10 %
  Protokoll ← k, s_soll, s_ist, Kante, a, e
  Kante nicht gefunden oder Strich fehlt:  a und e halten, Teil auf „prüfen“
```

![Regelkreise](bilder/prototyp/abb9-regelung.svg)

*Abbildung 9: Zwei Regelkreise mit einer Kamera.*

- **Startwerte der Regler** aus der Simulation: Lenkung 7° je Millimeter Kantenfehler, Mehrweite
  4 % je Millimeter Rückstand.
- **Bildverarbeitung:** läuft auf dem PC. Ein Bild Verzögerung (75 ms bei 400 Stichen/min) ist
  eingerechnet.
- **Stichlänge:** Es zählt die **gemessene** Stichlänge mit Träger und Stoff, nicht der Wert
  am Stellrad (Risiko K3). Sie wird in Stufe 2 über 80 Stiche bestimmt.
- **Vorschub:** f(φ) ist außerhalb des Transportfensters konstant. Die Achsen bewegen sich
  nur, während der Transporteur schiebt.
- **Pegel:** Der Teensy arbeitet mit 3,3 V und verträgt keine 5 V an den Eingängen. Ausgänge
  zu den Treibern über Pegelwandler, Eingänge über Optokoppler.
- **Überwachung:**
  - Lageabweichung einer Achse über 0,3 mm: Sollwert auf „Ruhe“, Nadel unten.
  - Fehlende Drehgeber-Impulse bei Sollwert „Nähen“: Stopp.
  - Trennblech nicht eingeschoben (Mikroschalter offen): kein Start.
  - Fuß angehoben: Dosierrolle auf 0° stellen, damit sie am Fuß vorbeikommt.
- **Nahtprotokoll:** Zu jedem Teil entsteht eine Zeile je Stich mit Soll, Ist und Korrektur. Liegt
  der Mehrweitenfehler über 2 mm oder die Kante mehr als 1,5 mm daneben, wird das Teil gemeldet.
- **Lernen (Stufe 4):** Der Mittelwert der Korrekturen über die letzten fünf Teile wandert in die
  Bahntabelle. So muss die Regelung beim nächsten Teil weniger eingreifen.

### 12.2 Ablauf eines Zyklus
1. Träger mit Körper von Hand an die Kupplung legen; Z senkt ab, der Magnet hält.
2. Portal fährt den Nahtanfang 40 mm vor die Nadel und schiebt ihn unter den angehobenen Fuß.
3. Ladeschublade einschieben. Platte, Deckplatte und Rolle senken ab, Kamera richtet den Ärmel
   aus (0,6 s).
4. Fuß ab, 0,2 s warten.
5. Sollwert „Nähen“. Das elektronische Getriebe läuft bis 83 Stiche, dann Sollwert „Ruhe“.
6. Nadel hoch, Fuß hoch, Rolle, Deckplatte und Platte heben ab, die Zuführung fährt zurück.
7. Portal fährt den Träger nach hinten heraus.

### 12.3 Alternative zur eigenen Firmware
LinuxCNC mit einer Mesa-Karte kann Achsen an einen Drehgeber koppeln und Schritte in Echtzeit
erzeugen. Die Bahntabelle wird dort als Kurventabelle hinterlegt. Das spart die Arbeit an der
Schritterzeugung, braucht aber Einarbeitung in die Konfiguration.

---

## 13. Einkauf

Die vollständige Liste mit 107 Positionen, Spezifikationen und Richtpreisen steht in
[prototyp-einkaufsliste.md](prototyp-einkaufsliste.md), als Tabelle in
`prototyp/einkaufsliste.csv`.

| Gruppe | Pflichtteile |
|---|---|
| A – Nähmaschine: Zubehör und Verbrauch | 74–155 € |
| B – Maschinenanbau: Fußlüftung, Pedal, Drehgeber | 188–431 € |
| C – Gleitfläche und Gestell | 237–438 € |
| D – Werkstückträger und Kalibrierplatte | 74–141 € |
| E – Körperportal | 491–1 126 € |
| F – Ärmelzuführung mit Dosierkopf | 476–1 137 € |
| G – Trennblech, Ladeschublade, Deckplatte | 49–109 € |
| H – Steuerung und Elektrik | 383–820 € |
| I – Pneumatik-Versorgung | 36–65 € |
| J – Messen, Einrichten, Kamera | 133–288 € |
| **Gesamt** | **2 141–4 709 €** |

Der neue Plan kostet damit rund 65–145 € mehr als der bisherige. Die elf Finger mit Servos
fallen weg; Dosierkopf, Ladeschublade, Deckplatte und dehnbarer Faden kommen hinzu.

Optionale Teile (Kompressor, Multimeter, Laserzuschnitte, Zustimmtaster, zweites Trennblech)
kommen mit 263–568 € hinzu. Die Preise sind Schätzungen. Die untere Grenze gilt für Importware
vom Marktplatz, die obere für Markenware vom Fachhandel.

**Reihenfolge der Bestellung:** Die Spalte „ab Stufe“ erlaubt, schrittweise zu kaufen. Für
Stufe 1 genügen 517–1 062 €; die Teileliste steht in der
[Bauanleitung Stufe 1](stufe1-bauanleitung.md). Aus Gruppe F zuerst nur den
Dosierkopf bestellen (Rolle, Schrittmotor NEMA 8, Lenkservo, Schwenkarm). Die großen Antriebe
der Zuführung erst nach Stufe 3b.

---

## 14. Inbetriebnahme Schritt für Schritt

**Stufe 1** – ausführlich mit Prüfwerten in der [Bauanleitung Stufe 1](stufe1-bauanleitung.md),
Schritte M0–M9:
1. Maschine nach 6.1 einstellen, Probenähte auf zwei Lagen Jersey. Stichlänge über 20 Stiche
   messen.
2. Fußlüftung anbauen, Fußhub auf 8 mm einstellen.
3. Drehgeber anbauen, Nadel- und Transportwinkel kalibrieren, Vorschubverlauf messen.
4. Pedal-Stellantrieb anbauen. 83 Stiche nach Zählung des Drehgebers, Stopp Nadel unten.
   Zehnmal wiederholen: Die Stichzahl muss jedes Mal stimmen.

**Stufe 2**

5. Gleitfläche bauen. Träger von Hand über die ganze Fläche schieben: nichts darf haken.
6. Portal aufbauen. Mit der Messuhr Umkehrspiel und Wiederholgenauigkeit je Achse messen.
   C-Achse: Messuhr 300 mm vom Drehpunkt, Ziel ≤ 0,1 mm.
7. Mit der Kalibrierplatte einmessen (9.1).
8. Bahn mit stehender Maschine abfahren, Handrad von Hand drehen. Der Nähfuß bleibt immer im
   Schlitz, die Z-Säule berührt nichts.
9. Körper auf den Träger, Naht bei 200 Stichen/min. Stichlänge über 80 Stiche messen und in
   die Steuerung übernehmen. Dann Abweichung von der Sollinie an 10 Stellen messen.

**Stufe 3a – am Handrad, ohne Kamera**

10. Ladeschublade und Trennblech einbauen, Endlage einstellen. Träger mit Körper von Hand
    darunter durchschieben.
11. Dosierkopf und Deckplatte einbauen, Andruck 1–1,5 N einstellen.
12. **Streifenversuch:** Jerseystreifen 30 × 3 cm mit Strichen alle 10 mm auf das Blech legen.
    Rolle 200 mm fahren lassen, tatsächlichen Weg messen. Zehnmal. Ziel: 200 ± 4 mm, Streuung
    ≤ 2 mm. Ergebnis als Rollenumfang in die Steuerung übernehmen.
13. Rolle um 10° lenken und 100 mm fahren: Der Streifen muss sich um etwa 17 mm seitlich
    versetzen, ohne Falten.
14. Maschine am Handrad drehen, Ärmel mit Rolle zuführen. Kante und Ecke bleiben unter der
    Deckplatte flach.

**Stufe 3b – am Handrad, mit Kamera**

15. Kamera und Streifenlicht einbauen, Maßstab mit einem Stück Millimeterpapier bestimmen.
16. 100 Bilder beim Drehen von Hand aufnehmen. Mindestens 95 % der Striche und jede Kante müssen
    erkannt werden. Mit hellem und dunklem Stoff prüfen.
17. Regler einschalten. Ärmel absichtlich 2 mm verlegen: Die Kante muss nach etwa 10 mm Naht
    wieder innerhalb ± 0,5 mm liegen.

**Stufe 3**

18. Zuführung aufbauen, Bahn trocken abfahren.
19. Ärmel mit Passzeichen annähen, erst ohne, dann mit Regelung. Messen:
    - Stiche durch beide Lagen (von der Rückseite zählen),
    - Versatz der Passzeichen (zeigt die Verteilung der Mehrweite),
    - Abstand Ärmelnaht ↔ Kugelnaht-Linie,
    - Übereinstimmung mit dem Nahtprotokoll der Kamera.
20. **Dehnprobe:** 10 cm der fertigen Naht fünfmal auf 14 cm ziehen. Kein Faden darf reißen. Reißt
    er, Fadenspannung senken, Stichlänge verkürzen oder auf eine Überwendlichmaschine wechseln.

---

## 15. Messprotokoll (je Teil)

| Größe | Soll (Simulation, Dosierrolle geregelt) | Messung |
|---|---|---|
| Stiche durch beide Lagen | 83 / 83 | |
| Abweichung Körper Ø / max. | ≤ 0,5 / ≤ 3,5 mm | |
| Abweichung Ärmel Ø / max. (ohne die letzten 10 mm) | ≤ 0,55 / ≤ 1,7 mm | |
| Mehrweite gesamt | 1,8–4,5 % (Soll 2,9 %) | |
| Versatz der Passzeichen | ≤ 3 mm | |
| gemessener Weg der Kamera gegen Passzeichen | ≤ 1 mm Unterschied | |
| Dehnprobe 10 → 14 cm, fünfmal | kein Fadenriss | |
| Falten in der Naht | keine | |
| gemessene Stichlänge | 2,5 mm | |
| Zykluszeit Nähen | ≈ 12,5 s bei 400 Stichen/min | |

Abweichungen von der Simulation sind die eigentlichen Ergebnisse des Prototyps. Mit ihnen kann
das Modell nachgeschärft werden: Reibwerte, Fußbremse, Biegesteifigkeit des Jerseys.

---

## 16. Sicherheit

- Nähmaschine und Achsen nur mit **Not-Aus in Griffweite** betreiben. Der Not-Aus schaltet den
  Pedal-Sollwert auf Ruhe und die Achstreiber stromlos.
- Beim Einrichten alle Achsen auf ≤ 20 mm/s begrenzen.
- Hände nie im Bereich von Nadel und Fuß, solange die Steuerung aktiv ist. Ein Zustimmtaster
  hilft bei den Testläufen.
- Aufgelegt wird nur bei herausgezogener Ladeschublade. Der Mikroschalter ersetzt keine
  Schutzeinrichtung, er verhindert nur den versehentlichen Start.
- Pneumatik mit dem Druckregler auf das Nötige begrenzen (Fußlüftung nach Kennwerten, meist 2–3 bar).
- Für einen Prototyp im Eigengebrauch reicht diese Grundabsicherung. Wird die Anlage von
  Dritten bedient oder weitergegeben, gelten Maschinenrichtlinie bzw. Maschinenverordnung mit
  Risikobeurteilung und Schutzeinrichtungen.

---

*Zugehörige Simulation:* Szenario „T-Shirt, Ärmel einsetzen“ ([aermel-einsetzen.md](aermel-einsetzen.md)).
Die Varianten der Ärmelführung lassen sich mit `node tools/aermel-varianten.mjs` und über die
Optionen `feederWheel`, `easeControl`, `feederBlade`, `feederSlot`, `feederFingerW`, `topFeed` und
`stoer` der Simulation nachrechnen.
