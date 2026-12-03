# Grundschnitt Jacke – Größe L, slim (Trucker-Form)

Zwei Varianten, Rumpf identisch:

| Variante | Teile |
|---|---|
| **dreiteilig** – vordere und hintere Ärmelnaht, Ärmel biegt leicht nach vorn | Rücken (1× im Stoffbruch), vordere Passe (2×), Vorderteil (2×), Vorderärmel (2×), Oberärmel (2×), Hinterärmel (2×), Taschenbeutel (2×), Kragensteg + Kragen (je 2× im Stoffbruch), Ellbogen-Patch (2×) |
| **einteilig** – ohne Ärmelnähte vorne/hinten | Rücken (1× im Stoffbruch), vordere Passe (2×), Vorderteil (2×), Ärmel (2×), Taschenbeutel (2×), Kragensteg + Kragen (je 2× im Stoffbruch), Ellbogen-Patch (2×) |

Weitere Details (Bund, Manschetten) folgen im nächsten Schritt.

| Datei (je Variante `dreiteilig` / `einteilig`) | Zweck |
|---|---|
| `grundschnitt_<variante>_A4.pdf` | A4 mit **möglichst wenig Kleben** (29 bzw. 27 Seiten): Seite 1 Anleitung, Klebeplan und Kontrollmaße; kleine Teile ganz auf einem Blatt; große Teile einzeln in ihrer günstigsten Lage gekachelt (dreiteilig: Rücken 6, Passe 2, Vorderteil 6, Vorderärmel 3, Oberärmel 4, Hinterärmel 3 Blätter). Jede Kachel hat rechts/unten eine 1,5 cm breite graue **Klebefläche** für den Klebestift, auf der die Linien weiterlaufen |
| `grundschnitt_<variante>_A0.pdf` | eine große Seite 1:1 für Copyshop / Plotter |
| `grundschnitt_<variante>_A1.pdf`, `_A2.pdf` | Großformat für den Copyshop, **jedes Teil am Stück** auf einem Bogen (gedreht oder schräg gelegt). A1: 3 Bögen, nichts kleben. A2: dreiteilig 8 Bögen, nur Rücken und Oberärmel (zu lang für A2) aus je 2 Bögen kleben; einteilig 6 Bögen, Rücken und Ärmel kleben |
| `grundschnitt_<variante>_1zu1.svg` | dasselbe als SVG 1:1 |
| `ellbogen_patch_A4.pdf` | nur der Ellbogen-Patch auf einer A4-Seite |
| `masse_<variante>.json` | alle verwendeten Maße und Kontrollmaße |
| `grundschnitt.py` | Konstruktion; nach Maßänderung `python3 grundschnitt.py` neu ausführen |

**Maße auf dem Schnitt (rot):** alle auf der Nahtlinie, ohne Zugaben, in cm – Längen (Rücken, Vorderteil, Ärmel,
Kugelhöhe), Weiten auf Brust-, Taillen-, Oberarm- und Ellbogenlinie und am Saum (Rumpf als halbe Weiten),
Nahtlängen (Halsloch, Schulter, Armloch, Seitennaht, Kugel vorne/hinten, Unterarmnaht, vordere und hintere Ärmelnaht).

**Drucken:** 100 % / „Tatsächliche Größe“. Kontrollquadrat (10 × 10 cm) nachmessen.
**A4 kleben:** Nachbarblatt am Rahmen links bzw. oben abschneiden, auf die graue Klebefläche legen, bis die Linien sich decken, mit Klebestift kleben; erst die Reihen, dann die Reihen untereinander.
Nahtzugabe 1,5 cm und Saumzugabe 3 cm sind enthalten. Durchgezogene Linie = Schnittkante, gestrichelt = Nahtlinie.

## Vordere Passe und Brusttasche

Waagerechte Passennaht vorne, 8,1 cm unter der vorderen Mitte am Halsloch, von der vorderen Mitte bis ins Armloch
(Passennaht 20,7 cm). Die Passe wird 2× (gegengleich) zugeschnitten, das Vorderteil darunter ebenfalls.

Brusttasche nur auf dem **linken Vorderteil** (getragen links), 4,5 cm neben der vorderen Mitte:

- Eingriff 12,5 cm **in der Passennaht** (zwischen den beiden Knipsen an Passe und Vorderteil),
- Taschenbeutel 14 × 14 cm (fertig), 2× zuschneiden, am besten aus dem Jackenstoff, da er am Eingriff sichtbar wird.

Nähen: Beutel 1 rechts auf rechts an die Eingriffkante des Vorderteils nähen, nach innen wenden, Kante absteppen.
Beutel 2 an die Nahtzugabe der Passe im Eingriffbereich nähen. Passennaht links und rechts vom Eingriff schließen,
Beutelteile ringsum zusammennähen, dann den Beutel von außen auf der markierten Linie (14 × 14 cm) absteppen.

## Knopfleiste vorne

Überlappende Knopfleiste, **4 cm** breit, mittig auf der vorderen Mitte (Übertritt 2 cm vor der Mitte). Beide
Vorderteile (Passe und Vorderteil) haben einen **angeschnittenen Beleg** von 4,5 cm + 1 cm Einschlag:

| Linie (von außen nach innen) | Lage |
|---|---|
| Belegkante (Schnittkante = Nahtlinie + 1 cm Einschlag) | 6,5 cm vor der vorderen Mitte |
| Vorderkante: hier den Beleg nach innen umbrechen | 2 cm vor der vorderen Mitte |
| vordere Mitte, Knöpfe | 0 |
| Steppnaht der Leiste: fasst den Beleg 0,5 cm mit | 2 cm hinter der vorderen Mitte |

Liegen beide Vorderteile geschlossen übereinander, überlappen sie sich um die vollen 4 cm. Der Beleg ist oben an der
Vorderkante gespiegelt (Halsloch) und läuft durch die Passennaht bis in den Saum. Der Kragen endet an der vorderen Mitte,
die 2 cm Übertritt am Halsloch werden mit dem Beleg versäubert.

Knöpfe (Vorschlag): 6 Stück auf der vorderen Mitte, der erste 1,5 cm unter dem Halsloch, der letzte 4 cm über dem Saum,
Abstand 10,7 cm. Knopflöcher bei Herrenjacken im linken Vorderteil (getragen links), Knöpfe rechts.
Mit dem Bund ändert sich die Lage des untersten Knopfs noch.

## Ellbogen-Patches

**Oval, 11,5 × 15 cm fertig** (lange Seite längs am Arm), Zuschnitt 13,5 × 17 cm (1 cm Einschlag; aus
Leder/Wildleder ohne Zugabe auf der Nahtlinie zuschneiden). Einzeln zum Ausdrucken: `ellbogen_patch_A4.pdf`
(eine A4-Seite mit 5-cm-Kontrollquadrat); außerdem in allen Gesamt-PDFs enthalten.

Mitte auf der Ellbogenlinie, halbwegs zwischen Ärmelmitte und hinterer Unterarmnaht (9,1 cm hinter der
Ärmelmitte). Die Lage ist gestrichelt mit Mittelkreuz auf den Ärmeln eingezeichnet; beim dreiteiligen Ärmel liegt
sie über der hinteren Ärmelnaht (anteilig auf Ober- und Hinterärmel): erst die hintere Naht schließen und bügeln,
dann den Patch aufsteppen, dann die Unterarmnaht. Größe und Lage: `patch_breite`, `patch_hoehe`, `patch_lage`.

## Kragen (Steg + Fall)

Konstruiert nach der Konstruktionszeichnung „Kragen mit abgetrenntem Steg“, alle Höhenmaße auf **70 %** verkleinert
(`kragen_massstab`), damit die Spitze 7 cm lang ist. Die Ansatzlänge bleibt an das Halsloch gebunden.
Zwei Teile, beide mit der hinteren Mitte im Stoffbruch und je 2× zuzuschneiden (Ober- und Unterseite):
**Kragensteg** und **Kragen (Fall)**.

| | Zeichnung | verwendet (× 0,7) |
|---|---|---|
| Grundlinie bis Ansatz (h. M.) | 3,5 | 2,45 |
| Steg (h. M.) | 4 | 2,8 |
| Stegnaht bis Umbruchlinie (h. M.) | 0,5 | 0,35 |
| Umbruchlinie bis Außenkante (h. M.) | 5,5 | 3,85 |
| Kragen gesamt (h. M.) | 10 | 7 |
| vorderes Ansatzende über Grundlinie | 0,7 | 0,49 |
| Spitze (Vorderkante) / Vorstand | 10 / 3,5 | 7 / 2,45 |
| Stegnaht beginnt hinter dem vorderen Ansatzende | 3 | 2,1 |

- Waagerechte = halbes (erweitertes) Halsloch ./. 0,5 cm, so nachgeführt, dass die Ansatzkante genau dem halben
  Halsloch entspricht (21,3 cm = Steg 19,2 + Fall 2,1).
- An den drei Schnittlinien sind Steg und Fall an der Stegnaht je **0,2 cm** zusammengeschoben (Drehpunkt Steg: Ansatz,
  Fall: Außenkante): Der Steg legt sich an den Hals, der Fall bekommt an der Außenkante Weite. Die Zeichnung nennt
  keinen Betrag; `kragen_einschub` in `grundschnitt.py` ändert ihn (0 = ungeformt).
- Stegnaht an Steg und Fall gleich lang (19,3 cm), Passmarken an den Schnittstellen, Schulterknips am Ansatz.
- Nahtzugabe: Ansatz 1,5 cm, alle übrigen Kanten 1 cm.

## Maße

| Maß | Wert | Quelle |
|---|---|---|
| Vorderlänge, Halsloch vordere Mitte bis Saum | 59 cm | deine Vorgabe |
| Schulterbreite Jacke | 50 cm | deine Vorgabe (49–51) |
| Körperumfang auf Saumhöhe (dort endet die Jacke) | 96 cm | deine Vorgabe |
| Brustumfang Körper | 106 cm | **Annahme Gr. L** |
| Halsumfang | 41 cm | **Annahme Gr. L** |
| Oberarmumfang | 34 cm | **Annahme Gr. L** |
| Ärmellänge ab Schulterpunkt | 64 cm | **Annahme Gr. L** |

## Fertigmaße der Jacke (Mehrweite gegenüber Körper)

| | Jacke | Mehrweite |
|---|---|---|
| Brust | 114 cm | + 8 cm |
| in Taillenlinie (Orientierung) | 109 cm | – |
| Saum | 105 cm (Rücken ½ 26,5 · vorne ½ 26) | + 9 cm |
| Oberarm | 42 cm | + 8 cm |
| Ärmelsaum | 27 cm | – |
| Rückenlänge hintere Mitte | 64,4 cm | – |

Armloch 55,0 cm, Armkugel 56,2 cm (1,2 cm Mehrweite, wenig wegen Denim), Kugelhöhe 17,5 cm.
Schulternaht hinten 0,5 cm länger (einhalten). Halsloch gesamt 42,6 cm (Grundlage für den Kragen).

### Variante dreiteilig: Ärmel mit vorderer und hinterer Naht und Vorschub

Der Ärmel hat neben der Unterarmnaht zwei Längsnähte, die am Arm parallel laufen:

- **hintere Ärmelnaht**: vom hinteren Armloch (14 cm Bogen über der Unterarmnaht) zum Saum, 6,1 cm hinter der Ärmelmitte;
- **vordere Ärmelnaht**: spiegelgleich vom vorderen Armloch (14 cm über der Unterarmnaht) zum Saum, 6,1 cm vor der Mitte.

Teile: Vorderärmel, Oberärmel, Hinterärmel. Der Ärmel ist unterhalb der Ellbogenlinie um die vordere Unterarmnaht
nach vorn gedreht (Vorder- und Oberärmel gemeinsam), die vordere Naht ist an beiden Teilen identisch (55,4 cm,
keine Mehrweite, Passknipse am Ellbogen). Dadurch:

- ist die hintere Naht am Oberärmel 1,0 cm länger als am Hinterärmel (56,7 / 55,7 cm). Diese Mehrweite zwischen
  den beiden Knipsen am Ellbogen einhalten, dann biegt sich der Ärmel leicht nach vorn;
- sitzt der Ärmelsaum 1,1 cm weiter vorn, die vordere Unterarmnaht ist am Ellbogen leicht hohl;
- misst der Oberärmel in der Mitte 64,7 cm (64 cm + Ellbogenweite), der Hinterärmel bleibt bei 64 cm;
- bleibt die Unterarmnaht an Vorder- und Hinterärmel gleich lang (47,1 cm);
- teilt sich die Saumweite 27 cm in 7,4 + 12,1 + 7,4 cm, die Armkugel 56,2 cm in 14 + 28,3 + 14 cm.

Mehr Biegung: `ellbogen_mehrweite` in `grundschnitt.py` erhöhen (bei Denim höchstens etwa 1,5 cm).

## Probeteil

1. Aus Nessel oder einem alten, festen Baumwollstoff zuschneiden. Knipse übertragen (vorne 1 Knips, hinten 2 Knipse im Armloch, Schulterknips oben auf der Kugel, Ellbogenknipse).
2. Dreiteilig: Vorderärmel an den Oberärmel nähen (vordere Naht), dann Hinterärmel an den Oberärmel (hintere Naht, Mehrweite am Ellbogen einhalten); danach wie einen einteiligen Ärmel behandeln.
3. Schulter- und Seitennähte schließen, Ärmel einsetzen. Vordere Mitten zur Anprobe aufeinander stecken.
4. Prüfen: Brust und Rücken beim Armeheben, Schulterpunkt auf der Schulterkante, Saumhöhe, Ärmellänge, Biegung des Ärmels, Halsloch (liegt es am Hals an?).
