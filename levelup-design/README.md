# LEVELup! – Logo und Design-Elemente

Logo und Gestaltungselemente für **LEVELup!**, die Ausbildungsmesse der Wedemark
(Veranstalter: #zusammenwedemark, Do, 4. März 2027, Schulzentrum Mellendorf).

- `index.html` – Markenblatt mit allen Varianten, Farben, Schriften und Regeln
- `svg/` – alle Motive als Vektordatei (Schrift in Pfade umgewandelt, keine Schrift nötig)
- `png/` – dieselben Motive als PNG, transparent wo kein Hintergrund vorgesehen ist
- `build/` – Skripte, die alles erzeugen (`alt.js` für die alternativen Logo-Konzepte, `edel.js` für die reduzierten Logos Gaming/Arbeit, `insta.js` für den Instagram-Post zur Logo-Abstimmung, `neu.js` für deren frühere Comic-Fassung, `pixel.js` für die Pixel-/Game-Elemente)
- `export/` – Word-Datei für Pages/Word, Vektor-PDFs und das komplette ZIP-Paket

## Idee

Das Signet nimmt Ring und grünes „Play“-Dreieck aus dem #zusammenwedemark-Logo und dreht das
Dreieck nach oben; zwei Rang-Chevrons darunter zeigen den Aufstieg. Im Schriftzug steht
„up!“ eine Stufe höher als „LEVEL“: Die Schrift steigt selbst ein Level auf.

## Farben (aus dem Stylesheet von zusammenwedemark.de)

| Name | Hex | Variable | Einsatz |
|---|---|---|---|
| Logo-Grün | `#71B40F` | `--color-zw-green-logo` | Ring, „up!“ |
| Grün | `#449911` | `--color-zw-green` | Flächen |
| Dunkelgrün | `#2E6B0C` | `--color-zw-green-dark` | Unterzeile |
| Waldgrün tief | `#122707` | `--color-zw-forest-deep` | „LEVEL“, dunkle Flächen |
| Leuchtgrün | `#80EA3E` | `--color-zw-green-tint` | Akzent auf dunkel |
| Hellgrün | `#C8E8A3` | `--color-zw-green-30` | Text auf dunkel |
| Pastellgrün | `#EEF6E2` | `--color-zw-green-pastel` | helle Flächen |
| Rot / Blau / Gold / Türkis | `#CC3300` `#3300DD` `#FFCC00` `#44CCDD` | | Farbstreifen |

Schriften: **Open Sans** (800/700/400) und **Caveat** (Handschrift), beide frei bei Google Fonts.

## Neu erzeugen

```bash
cd levelup-design/build && npm install && npm run build
```

`build.js` schreibt die SVGs, `render.js` rendert sie mit Playwright/Chromium als PNG.
Texte, Datum und Farben stehen oben bzw. direkt in `build.js` und `lib.js`.
