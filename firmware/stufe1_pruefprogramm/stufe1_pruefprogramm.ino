// Prüfprogramm Stufe 1 – Prototyp „Ärmel einsetzen“ an der Zoje A6000
//
// Teensy 4.1, Arduino IDE 2 mit Teensyduino. Die Bibliotheken Encoder, Servo und EEPROM
// sind in Teensyduino enthalten. Serieller Monitor: 115200 Baud, Zeilenende „Neue Zeile“.
//
// Funktionen: Drehgeber auswerten (Winkel, Nullimpuls, verlorene Schritte), Pedal-Servo
// einlernen und fahren, Fußlüftung, Leuchten, Taster, 24-V-Überwachung und eine
// Automatiknaht mit vorgegebener Stichzahl (Abnahme der Stufe 1: 83 Stiche, Stopp Nadel unten).
//
// Stand: auf dem Rechner gegen eine simulierte Maschine geprüft (hosttest/), an der echten
// Maschine noch NICHT erprobt. Erste Inbetriebnahme mit ausgehängter Koppelstange (Schritt M4).
//
// Pinbelegung und Schaltplan: docs/stufe1-bauanleitung.md, Abschnitt 7.

#include <Arduino.h>
#include <Encoder.h>
#include <Servo.h>
#include <EEPROM.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

// ---------------------------------------------------------------- Pinbelegung
const uint8_t PIN_ENC_A = 2;        // Drehgeber Spur A (schwarz), Pull-up 2,2 kΩ an 3,3 V
const uint8_t PIN_ENC_B = 3;        // Drehgeber Spur B (weiß),   Pull-up 2,2 kΩ an 3,3 V
const uint8_t PIN_ENC_Z = 4;        // Drehgeber Nullimpuls Z (orange), Pull-up 2,2 kΩ an 3,3 V
const uint8_t PIN_SERVO = 9;        // Pedal-Servo, Signal über 220 Ω
const uint8_t PIN_VENTIL = 10;      // MOSFET-Platine IN1 → Ventil Y1 (an = Fuß hoch)
const uint8_t PIN_LAMPE_GRUEN = 11; // MOSFET-Platine IN2 → Leuchte im Start-Taster
const uint8_t PIN_LAMPE_ROT = 12;   // MOSFET-Platine IN3 → Leuchte im Stopp-Taster
const uint8_t PIN_START = 14;       // Taster Start, Schließer gegen GND
const uint8_t PIN_STOPP = 15;       // Taster Stopp, Öffner gegen GND (offen oder Drahtbruch = Stopp)
const uint8_t PIN_QUITT = 16;       // Taster Quittieren, Schließer gegen GND
const uint8_t PIN_U24 = A3;         // Pin 17: 24 V über Teiler 15 kΩ / 1,5 kΩ

// ---------------------------------------------------------------- Kennwerte
const long ZPU = 2400;                                       // Zählschritte je Umdrehung (600 × 4)
const float U24_FAKTOR = 3.3f / 1023.0f * (15.0f + 1.5f) / 1.5f;
const float U24_MIN = 21.0f;                                 // darunter: 24 V gilt als fehlend
const int SERVO_MIN_US = 700, SERVO_MAX_US = 2300;           // harte Grenzen für den Servo
const uint32_t STILLSTAND_MS = 300;                          // so lange ohne Zählschritt = Stillstand
const uint32_t ANLAUF_MS = 1500;                             // so lange darf der Anlauf dauern
const uint32_t TIPP_MS = 2000;                               // Dauer von „v“ (Pedal kurz vor)

// ---------------------------------------------------------------- Parameter im EEPROM
struct Param {
  uint32_t magic;
  int16_t usRuhe, usVor, usZurueck;   // Servostellungen in µs, -1 = nicht eingelernt
  int16_t vorhalt;                    // Grad vor dem Zielstich, an dem das Pedal losgelassen wird
  int16_t nullVersatz;                // Zählschritte vom Nullimpuls bis Nadel oben (0°)
  int16_t winkelUnten;                // Winkel „Nadel unten, Stopp“ in Grad, -1 = unbekannt
  int16_t stiche;                     // Stichzahl der Automatiknaht
};
const uint32_t MAGIC = 0x53315032;
Param P;

Encoder geber(PIN_ENC_A, PIN_ENC_B);
Servo pedal;
int servoUs = -1;                     // zuletzt geschriebene Stellung
bool fehler = false;
char fehlerText[64] = "";

// ---------------------------------------------------------------- Nullimpuls
volatile long zPos = 0;               // Zählerstand beim letzten gültigen Nullimpuls
volatile long zDelta = 0;             // Zählschritte zwischen den letzten beiden Nullimpulsen
volatile uint32_t zZahl = 0, zZeit = 0, zPeriode = 0;

void isrZ() {
  long p = geber.read();
  uint32_t t = micros();
  // Prellen beim langsamen Drehen von Hand ausblenden: nur ein Impuls je halber Umdrehung
  if (zZahl > 0 && labs(p - zPos) < ZPU / 2) return;
  if (zZahl > 0) { zDelta = p - zPos; zPeriode = t - zZeit; }
  zPos = p; zZeit = t; zZahl++;
}

bool referenz() { return zZahl > 0; }

long modZ(long v) { v %= ZPU; return v < 0 ? v + ZPU : v; }

// Winkel der Hauptwelle in Zählschritten, 0 = Nadel oben (nach „n“)
long winkelZS() { return modZ(geber.read() - zPos - P.nullVersatz); }
float winkelGrad() { return winkelZS() * 360.0f / ZPU; }

float drehzahl() {                    // Stiche/min aus der letzten Nullimpuls-Periode
  uint32_t per = zPeriode, alter = micros() - zZeit;
  if (per == 0 || alter > 2000000UL) return 0;
  return 60.0e6f / (float)per;
}

// ---------------------------------------------------------------- Ein- und Ausgänge
float u24() {
  long s = 0;
  for (int i = 0; i < 8; i++) s += analogRead(PIN_U24);
  return s / 8.0f * U24_FAKTOR;
}
bool stoppAktiv() { return digitalRead(PIN_STOPP) == HIGH; }
bool startGedrueckt() { return digitalRead(PIN_START) == LOW; }
bool quittGedrueckt() { return digitalRead(PIN_QUITT) == LOW; }

void ventil(bool an) { digitalWrite(PIN_VENTIL, an ? HIGH : LOW); }
void lampen(bool gruen, bool rot) { digitalWrite(PIN_LAMPE_GRUEN, gruen ? HIGH : LOW); digitalWrite(PIN_LAMPE_ROT, rot ? HIGH : LOW); }

void servoFahren(int us) {
  if (us < SERVO_MIN_US) us = SERVO_MIN_US;
  if (us > SERVO_MAX_US) us = SERVO_MAX_US;
  if (!pedal.attached()) pedal.attach(PIN_SERVO);
  pedal.writeMicroseconds(us);
  servoUs = us;
}
void pedalRuhe() { if (P.usRuhe > 0) servoFahren(P.usRuhe); }

// Sicherer Zustand: Pedal Ruhe, Ventil aus (Fuß ab, hält das Material), rote Leuchte
void abbruch(const char* grund) {
  pedalRuhe();
  ventil(false);
  fehler = true;
  strncpy(fehlerText, grund, sizeof(fehlerText) - 1);
  fehlerText[sizeof(fehlerText) - 1] = 0;
  lampen(false, true);
  Serial.printf("ABBRUCH: %s  (Quittieren mit Taster oder „q“)\n", grund);
}

// ---------------------------------------------------------------- Serielle Eingabe
char zeile[64];
int zeileLen = 0;

bool zeileLesen() {
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\r') continue;
    if (c == '\n') { zeile[zeileLen] = 0; zeileLen = 0; return true; }
    if (zeileLen < (int)sizeof(zeile) - 1) zeile[zeileLen++] = c;
  }
  return false;
}
bool tasteAbbruch() {                 // beliebige Eingabe beendet Dauerausgaben
  if (!Serial.available()) return false;
  while (Serial.available()) Serial.read();
  return true;
}

void speichern() { EEPROM.put(0, P); Serial.println("gespeichert"); }

void standard() {
  P.magic = MAGIC; P.usRuhe = -1; P.usVor = -1; P.usZurueck = -1;
  P.vorhalt = 270; P.nullVersatz = 0; P.winkelUnten = -1; P.stiche = 83;
}

// ---------------------------------------------------------------- Befehle
void hilfe() {
  Serial.println(
    "\nPrüfprogramm Stufe 1 – Befehle (Enter schließt ab)\n"
    "  h            diese Hilfe\n"
    "  p            Parameter und Zustand\n"
    "  e            Drehgeber: Zählerstand, Winkel, Nullimpulse\n"
    "  w            Winkel laufend anzeigen (Handrad von Hand drehen), Ende mit Enter\n"
    "  z            Nullimpuls-Prüfung: Schritte je Umdrehung und Drehzahl, Ende mit Enter\n"
    "  n            aktuelle Stellung = 0° (Nadel oben) speichern\n"
    "  set u        aktuelle Stellung = Nadel unten (Stopp) speichern\n"
    "  s <µs>       Servo auf Stellung fahren (700 … 2300)\n"
    "  set r|v|b    aktuelle Servostellung als Ruhe / Vor / Zurück speichern\n"
    "  r            Pedal Ruhe\n"
    "  v            Pedal 2 s vor (Maschine läuft!), Ende auch mit Enter oder Stopp\n"
    "  b            Pedal 1 s zurück\n"
    "  f 1|0        Fußlüftung an (Fuß hoch) / aus\n"
    "  fz <n>       Fußlüftung n-mal heben und senken (Dauertest), Ende auch mit Enter\n"
    "  l g|r 1|0    Leuchte grün / rot für 3 s schalten\n"
    "  t            Tastertest, Ende mit Enter\n"
    "  u            24-V-Versorgung messen\n"
    "  k <grad>     Vorhalt beim Loslassen des Pedals (0 … 359)\n"
    "  x [n]        Automatiknaht mit n Stichen (ohne n: gespeicherte Zahl)\n"
    "  q            Fehler quittieren\n"
    "Taster: Start = Automatiknaht, Stopp = Abbruch, Quittieren = Fehler löschen.");
}

void zustand() {
  Serial.printf("Servo: Ruhe %d µs, Vor %d µs, Zurück %d µs, aktuell %d µs\n", P.usRuhe, P.usVor, P.usZurueck, servoUs);
  Serial.printf("Vorhalt %d°, Stichzahl %d, Nullversatz %d ZS, Nadel unten %d°\n", P.vorhalt, P.stiche, P.nullVersatz, P.winkelUnten);
  Serial.printf("24 V: %.1f V, Stopp %s, Start %s, Quittieren %s\n", u24(), stoppAktiv() ? "AKTIV" : "frei", startGedrueckt() ? "gedrückt" : "-", quittGedrueckt() ? "gedrückt" : "-");
  Serial.printf("Referenz %s, Fehler %s %s\n", referenz() ? "ja" : "nein (Handrad einmal ganz drehen)", fehler ? "JA:" : "nein", fehler ? fehlerText : "");
}

void geberAnzeigen() {
  long p = geber.read();
  Serial.printf("Zähler %ld (= %.3f U), Nullimpulse %lu, letzter Abstand %ld ZS", p, p / (float)ZPU, (unsigned long)zZahl, zDelta);
  if (referenz()) Serial.printf(", Winkel %.1f°", winkelGrad());
  Serial.println();
}

void winkelLogger() {
  if (!referenz()) Serial.println("Noch kein Nullimpuls: Winkel relativ zum Start, nach einer Umdrehung absolut.");
  long letzte = -100000;
  while (!tasteAbbruch()) {
    long p = geber.read();
    if (labs(p - letzte) >= 7) {      // ≥ 1° (7 × 0,15°)
      letzte = p;
      if (referenz()) Serial.printf("%.1f°\n", winkelGrad());
      else Serial.printf("%.1f° (relativ)\n", p * 360.0f / ZPU);
    }
  }
}

void nullPruefung() {
  Serial.println("Nullimpuls-Prüfung: Maschine von Hand oder mit dem Pedal drehen. Ende mit Enter.");
  uint32_t letzteZahl = zZahl, fehlerZahl = 0, gesamt = 0;
  while (!tasteAbbruch()) {
    if (zZahl != letzteZahl && zZahl > 1) {
      letzteZahl = zZahl;
      long d = zDelta;
      bool ok = labs(labs(d) - ZPU) <= 2;
      gesamt++;
      if (!ok) fehlerZahl++;
      Serial.printf("Z %lu: %ld ZS %s, %.0f Stiche/min\n", (unsigned long)zZahl, d, ok ? "ok" : "ABWEICHUNG", drehzahl());
    }
  }
  Serial.printf("Ergebnis: %lu Umdrehungen, %lu mit Abweichung > 2 ZS\n", (unsigned long)gesamt, (unsigned long)fehlerZahl);
}

void tasterTest() {
  int alt = -1;
  while (!tasteAbbruch()) {
    int z = (startGedrueckt() ? 1 : 0) | (stoppAktiv() ? 2 : 0) | (quittGedrueckt() ? 4 : 0);
    if (z != alt) {
      alt = z;
      Serial.printf("Start %s | Stopp %s | Quittieren %s\n", (z & 1) ? "GEDRÜCKT" : "-", (z & 2) ? "AKTIV (offen)" : "geschlossen", (z & 4) ? "GEDRÜCKT" : "-");
    }
    delay(20);
  }
}

bool pedalBereit() {
  if (P.usRuhe < 0 || P.usVor < 0) { Serial.println("Erst Ruhe und Vor einlernen (s, set r, set v)."); return false; }
  return true;
}

// Pedal für eine feste Zeit in eine Stellung, dann zurück in Ruhe. Stopp und Enter brechen ab.
void pedalTippen(int us, uint32_t ms) {
  if (!pedalBereit()) return;
  if (stoppAktiv()) { Serial.println("Stopp ist aktiv."); return; }
  if (u24() < U24_MIN) { Serial.println("24 V fehlt (Not-Aus?)."); return; }
  servoFahren(us);
  uint32_t t0 = millis();
  while (millis() - t0 < ms) {
    if (stoppAktiv() || tasteAbbruch()) break;
  }
  pedalRuhe();
  Serial.printf("Pedal wieder Ruhe. Letzte Drehzahl %.0f Stiche/min\n", drehzahl());
}

// ---------------------------------------------------------------- Automatiknaht
bool bereit(bool melden) {
  const char* grund = 0;
  if (fehler) grund = "Fehler nicht quittiert";
  else if (P.usRuhe < 0 || P.usVor < 0) grund = "Pedalstellungen nicht eingelernt";
  else if (!referenz()) grund = "keine Referenz: Handrad einmal ganz drehen";
  else if (stoppAktiv()) grund = "Stopp aktiv";
  else if (u24() < U24_MIN) grund = "24 V fehlt";
  if (grund && melden) Serial.printf("Nicht bereit: %s\n", grund);
  return grund == 0;
}

// Warten mit Überwachung; false = abgebrochen
bool warten(uint32_t ms) {
  uint32_t t0 = millis();
  while (millis() - t0 < ms) {
    if (stoppAktiv()) { abbruch("Stopp gedrückt"); return false; }
  }
  return true;
}

bool naht(int n) {
  if (n < 1 || n > 2000) { Serial.println("Stichzahl 1 … 2000"); return false; }
  if (!bereit(true)) return false;
  Serial.printf("Automatiknaht %d Stiche, Vorhalt %d°\n", n, P.vorhalt);
  ventil(false);                                   // Fuß ab
  if (!warten(300)) return false;

  const long start = geber.read();
  const long ziel = (long)n * ZPU - (long)P.vorhalt * ZPU / 360;
  const uint32_t limit = 2000UL + (uint32_t)n * 600UL;  // reicht bis herab zu 100 Stichen/min
  uint32_t t0 = millis(), tSchritt = t0, tPruef = 0, tLos = 0;
  long pAlt = start, pLos = 0;
  bool losgelassen = false;
  float nMax = 0;

  servoFahren(P.usVor);
  lampen(true, false);
  for (;;) {
    long p = geber.read();
    uint32_t t = millis();
    if (p != pAlt) { pAlt = p; tSchritt = t; }
    if (!losgelassen && p - start >= ziel) {
      pedalRuhe(); losgelassen = true; pLos = p; tLos = t;
    }
    if (stoppAktiv()) { abbruch("Stopp gedrückt"); return false; }
    if (t - tPruef >= 20) {
      tPruef = t;
      if (u24() < U24_MIN) { abbruch("24 V weggefallen (Not-Aus?)"); return false; }
      float d = drehzahl(); if (d > nMax) nMax = d;
      digitalWrite(PIN_LAMPE_GRUEN, ((t / 250) & 1) ? HIGH : LOW);   // blinkt während der Naht
    }
    if (p - start < -ZPU / 4) { abbruch("Maschine dreht rückwärts: Spuren A/B tauschen"); return false; }
    if (!losgelassen && p == start && t - t0 > ANLAUF_MS) { abbruch("Maschine läuft nicht an"); return false; }
    if (!losgelassen && t - tSchritt > ANLAUF_MS && p != start) { abbruch("Maschine steht während der Naht"); return false; }
    if (losgelassen && t - tSchritt > STILLSTAND_MS) break;
    if (t - t0 > limit) { abbruch("Zeitüberschreitung"); return false; }
  }

  const long ende = geber.read();
  const long gesamt = ende - start;
  const long stiche = lround((double)gesamt / ZPU);
  const float rest = (gesamt - stiche * ZPU) * 360.0f / ZPU;
  const float nachlauf = (ende - pLos) * 360.0f / ZPU;
  const float wEnde = winkelGrad();
  ventil(true);                                    // Fuß hoch: Teil kann entnommen werden
  Serial.printf("Stiche %ld von %d, Rest %.1f°, Nachlauf nach Loslassen %.0f° in %lu ms, Höchstdrehzahl %.0f/min\n",
                stiche, n, rest, nachlauf, (unsigned long)(millis() - tLos), nMax);
  bool ok = (stiche == n) && fabsf(rest) < 30.0f;
  if (P.winkelUnten >= 0) {
    float d = fabsf(wEnde - P.winkelUnten); if (d > 180) d = 360 - d;
    Serial.printf("Endwinkel %.1f° (Nadel unten eingelernt: %d°, Abweichung %.1f°)\n", wEnde, P.winkelUnten, d);
    ok = ok && d < 20.0f;
  } else Serial.printf("Endwinkel %.1f° (Nadel unten noch nicht eingelernt: „set u“)\n", wEnde);
  if (stiche > n) Serial.println("Hinweis: ein Stich zu viel → Vorhalt erhöhen (k), z. B. um 90°");
  if (stiche < n) Serial.println("Hinweis: zu wenig Stiche → Vorhalt verringern (k), z. B. um 90°");
  Serial.println(ok ? "ERGEBNIS: OK" : "ERGEBNIS: NICHT OK");
  lampen(bereit(false), false);
  return ok;
}

// ---------------------------------------------------------------- Befehlsauswertung
void befehl(char* z) {
  char* cmd = strtok(z, " ");
  if (!cmd) return;
  char* a1 = strtok(0, " ");
  char* a2 = strtok(0, " ");
  if (!strcmp(cmd, "h")) hilfe();
  else if (!strcmp(cmd, "p")) zustand();
  else if (!strcmp(cmd, "e")) geberAnzeigen();
  else if (!strcmp(cmd, "w")) winkelLogger();
  else if (!strcmp(cmd, "z")) nullPruefung();
  else if (!strcmp(cmd, "n")) {
    if (!referenz()) { Serial.println("Erst Handrad einmal ganz drehen (Nullimpuls)."); return; }
    P.nullVersatz = (int16_t)modZ(geber.read() - zPos); speichern();
    Serial.printf("0° = Nadel oben, Versatz zum Nullimpuls %d ZS (%.1f°)\n", P.nullVersatz, P.nullVersatz * 360.0f / ZPU);
  }
  else if (!strcmp(cmd, "s") && a1) { servoFahren(atoi(a1)); Serial.printf("Servo %d µs\n", servoUs); }
  else if (!strcmp(cmd, "set") && a1) {
    if (!strcmp(a1, "u")) {
      if (!referenz()) { Serial.println("Keine Referenz."); return; }
      P.winkelUnten = (int16_t)lroundf(winkelGrad()); speichern(); return;
    }
    if (servoUs < 0) { Serial.println("Servo erst mit s <µs> stellen."); return; }
    if (!strcmp(a1, "r")) P.usRuhe = servoUs;
    else if (!strcmp(a1, "v")) P.usVor = servoUs;
    else if (!strcmp(a1, "b")) P.usZurueck = servoUs;
    else { Serial.println("set r|v|b|u"); return; }
    speichern();
  }
  else if (!strcmp(cmd, "r")) { if (pedalBereit()) { pedalRuhe(); Serial.println("Pedal Ruhe"); } }
  else if (!strcmp(cmd, "v")) pedalTippen(P.usVor, TIPP_MS);
  else if (!strcmp(cmd, "b")) { if (P.usZurueck < 0) Serial.println("Zurück nicht eingelernt."); else pedalTippen(P.usZurueck, 1000); }
  else if (!strcmp(cmd, "fz") && a1) {
    int n = atoi(a1), i = 0;
    for (; i < n; i++) {
      ventil(true);  uint32_t t0 = millis(); while (millis() - t0 < 700) {}
      ventil(false); t0 = millis();         while (millis() - t0 < 700) {}
      if (stoppAktiv() || tasteAbbruch()) break;
    }
    Serial.printf("%d Zyklen\n", i);
  }
  else if (!strcmp(cmd, "f") && a1) { ventil(atoi(a1) != 0); Serial.println(atoi(a1) ? "Fuß hoch" : "Fuß ab"); }
  else if (!strcmp(cmd, "l") && a1 && a2) {
    // Leuchte 3 s schalten (danach übernimmt wieder die Zustandsanzeige), Enter beendet früher
    uint8_t pin = (a1[0] == 'g') ? PIN_LAMPE_GRUEN : PIN_LAMPE_ROT;
    digitalWrite(pin, atoi(a2) ? HIGH : LOW);
    uint32_t t0 = millis();
    while (millis() - t0 < 3000 && !tasteAbbruch()) {}
  }
  else if (!strcmp(cmd, "t")) tasterTest();
  else if (!strcmp(cmd, "u")) Serial.printf("24 V: %.2f V\n", u24());
  else if (!strcmp(cmd, "k") && a1) {
    int k = atoi(a1);
    if (k < 0 || k > 359) { Serial.println("Vorhalt 0 … 359°"); return; }
    P.vorhalt = (int16_t)k; speichern();
  }
  else if (!strcmp(cmd, "x")) {
    if (a1) { int n = atoi(a1); if (n >= 1 && n <= 2000 && n != P.stiche) { P.stiche = (int16_t)n; speichern(); } }
    naht(P.stiche);
  }
  else if (!strcmp(cmd, "q")) { fehler = false; fehlerText[0] = 0; lampen(bereit(false), false); Serial.println("quittiert"); }
  else Serial.println("? – h für Hilfe");
}

// ---------------------------------------------------------------- Start
void setup() {
  pinMode(PIN_VENTIL, OUTPUT); pinMode(PIN_LAMPE_GRUEN, OUTPUT); pinMode(PIN_LAMPE_ROT, OUTPUT);
  ventil(false); lampen(false, false);
  pinMode(PIN_START, INPUT_PULLUP); pinMode(PIN_STOPP, INPUT_PULLUP); pinMode(PIN_QUITT, INPUT_PULLUP);
  pinMode(PIN_ENC_Z, INPUT);         // Pull-up außen (2,2 kΩ)
  attachInterrupt(digitalPinToInterrupt(PIN_ENC_Z), isrZ, FALLING);
  Serial.begin(115200);
  EEPROM.get(0, P);
  if (P.magic != MAGIC) standard();
  // Der Servo bekommt erst Impulse, wenn eine Ruhestellung eingelernt ist (vorher bleibt er kraftlos).
  pedalRuhe();
  uint32_t t0 = millis();
  while (!Serial && millis() - t0 < 2000) {}
  Serial.println("\nPrüfprogramm Stufe 1 bereit. h = Hilfe. Handrad einmal ganz drehen (Referenz).");
}

void loop() {
  static uint32_t tStart = 0, tQuitt = 0, tLampe = 0;
  static bool startFertig = false, quittFertig = false;   // erst nach dem Loslassen wieder auslösen
  if (zeileLesen()) befehl(zeile);

  // Taster mit 50 ms Entprellung, je Betätigung genau einmal
  uint32_t t = millis();
  if (startGedrueckt()) { if (tStart == 0) tStart = t; } else { tStart = 0; startFertig = false; }
  if (tStart && !startFertig && t - tStart > 50) { startFertig = true; naht(P.stiche); }
  if (quittGedrueckt()) { if (tQuitt == 0) tQuitt = t; } else { tQuitt = 0; quittFertig = false; }
  if (tQuitt && !quittFertig && t - tQuitt > 50) { quittFertig = true; fehler = false; fehlerText[0] = 0; Serial.println("quittiert"); }

  // Stopp im Stillstand: Pedal sicher in Ruhe halten
  if (stoppAktiv() && servoUs != P.usRuhe) pedalRuhe();

  if (t - tLampe > 200) {             // Leuchten: grün = bereit, rot = Fehler
    tLampe = t;
    lampen(bereit(false), fehler);
  }
}
