// Rechnertest des Prüfprogramms gegen eine simulierte A6000 mit Pedal-Servo, Drehgeber und Taster.
//   ./run.sh      (kompiliert mit g++ und prüft die Ausgaben)
#include "Arduino.h"
#include <vector>
#include <deque>
#include <functional>
#include "../stufe1_pruefprogramm.ino"

SimSerial Serial;
uint8_t simEeprom[4096];

// ---------------- Maschine
static double simT = 0;            // s
static double pos = -1700;         // Zählschritte (Hauptwelle), Nadel unten bei 1300 mod 2400
static double v = 0;               // Umdrehungen/s
static int servoUsSim = -1;
static bool positionieren = false;
static double handZiel = NAN;
static const double NADEL_UNTEN = 1300, VMAX = 200.0 / 60, ACC = 20, DEC = 15, VPOS = 0.5;
static int pinStopp = LOW, pinStart = HIGH, pinQuitt = HIGH;   // Stopp-Öffner geschlossen
static double u24sim = 24.0;
static int ventilSim = 0, gruen = 0, rot = 0;
static void (*isr)() = nullptr;
static bool inIsr = false;
static bool rueckwaerts = false;
static long verlust = 0;           // im Drehgeber verlorene Zählschritte (Störung)

long simEncoderRead() { long p = (long)floor(pos) - verlust; return rueckwaerts ? -p : p; }
void simServo(int us) { servoUsSim = us; }

static void physik(double dt) {
  if (inIsr) return;
  double alt = pos;
  int pedal = servoUsSim > 1800 ? 1 : (servoUsSim > 0 && servoUsSim < 1300 ? -1 : 0);
  if (u24sim < 5) pedal = 0;                         // Not-Aus: alles stromlos (Maschine bremst)
  if (!std::isnan(handZiel)) {                         // Handrad von Hand
    pos += 0.5 * 2400 * dt; if (pos >= handZiel) { pos = handZiel; handZiel = NAN; }
  } else if (pedal == 1) {
    positionieren = false; v = std::min(VMAX, v + ACC * dt); pos += v * 2400 * dt;
  } else if (v > 0 || positionieren) {
    if (v > VPOS) v = std::max(VPOS, v - DEC * dt);
    else positionieren = true;
    double neu = pos + v * 2400 * dt;
    if (positionieren) {                               // auf die nächste Nadel-unten-Stellung
      double k = ceil((pos - NADEL_UNTEN) / 2400.0);
      double ziel = NADEL_UNTEN + k * 2400;
      if (neu >= ziel) { neu = ziel + 2; v = 0; positionieren = false; }
    }
    pos = neu;
  }
  // Nullimpuls bei Vielfachen von 2400 (fallende Flanke)
  long a = (long)floor(alt), b = (long)floor(pos);
  if (isr && b != a) {
    long k0 = (long)floor(std::min(a, b) / 2400.0), k1 = (long)floor(std::max(a, b) / 2400.0);
    if (k1 != k0 || std::min(a, b) % 2400 == 0) { inIsr = true; isr(); inIsr = false; }
  }
}
static void faellige();
static void zeit(double dt) { while (dt > 0) { double h = std::min(dt, 2e-5); simT += h; physik(h); dt -= h; } if (!inIsr) faellige(); }

uint32_t micros() { zeit(1e-5); return (uint32_t)(simT * 1e6); }
uint32_t millis() { zeit(1e-5); return (uint32_t)(simT * 1e3); }
void delay(uint32_t ms) { zeit(ms / 1000.0); }
void pinMode(uint8_t, uint8_t) {}
void digitalWrite(uint8_t p, uint8_t v) {
  if (p == PIN_VENTIL && v != ventilSim) { ventilSim = v; printf("    [Ventil %s]\n", v ? "an, Fuß hoch" : "aus, Fuß ab"); }
  if (p == PIN_LAMPE_GRUEN) gruen = v;
  if (p == PIN_LAMPE_ROT) rot = v;
}
int digitalRead(uint8_t p) { zeit(1e-6); return p == PIN_STOPP ? pinStopp : p == PIN_START ? pinStart : p == PIN_QUITT ? pinQuitt : HIGH; }
int analogRead(uint8_t) { zeit(5e-6); return (int)lround(u24sim / U24_FAKTOR); }
void attachInterrupt(uint8_t, void (*f)(), int) { isr = f; }

// ---------------- Eingaben nach Zeitplan
struct Ereignis { double t; std::function<void()> f; };
static std::deque<Ereignis> plan;
static std::string eingabe;
static void cmd(double t, const char* s) { std::string z = std::string(s) + "\n"; plan.push_back({t, [z] { printf(">>> %s", z.c_str()); eingabe += z; }}); }
static void tat(double t, std::function<void()> f) { plan.push_back({t, f}); }
static void faellige() { while (!plan.empty() && plan.front().t <= simT) { auto f = plan.front().f; plan.pop_front(); f(); } }
int SimSerial::available() { zeit(1e-6); return (int)eingabe.size(); }
int SimSerial::read() { if (eingabe.empty()) return -1; int c = (unsigned char)eingabe[0]; eingabe.erase(0, 1); return c; }

int main() {
  double t = 0.5;
  auto nach = [&](double dt) { t += dt; return t; };
  tat(nach(0), [] { printf("    [Handrad von Hand bis Nadel oben, 1 Umdrehung]\n"); handZiel = 100; });
  cmd(nach(4), "e");
  cmd(nach(0.2), "n");
  cmd(nach(0.2), "x 83");                          // ohne eingelernte Stellungen: nicht bereit
  cmd(nach(0.2), "s 1500");
  cmd(nach(0.2), "set r");
  cmd(nach(0.2), "s 1900");
  cmd(nach(0.05), "set v");
  cmd(nach(0.05), "s 1500");
  cmd(nach(0.5), "v");                             // 2 s laufen lassen
  cmd(nach(3), "set u");
  cmd(nach(0.2), "p");
  cmd(nach(0.2), "x 83");                          // erwartet OK
  cmd(nach(30), "x 83");                           // Wiederholung
  cmd(nach(30), "k 30");
  cmd(nach(0.2), "x 83");                          // Vorhalt zu klein: 84 Stiche
  cmd(nach(30), "k 270");
  cmd(nach(0.2), "x 83");
  tat(nach(10), [] { printf("    [Stopp-Taster gedrückt]\n"); pinStopp = HIGH; });
  tat(nach(0.3), [] { printf("    [Stopp-Taster gelöst]\n"); pinStopp = LOW; });
  cmd(nach(3), "x 83");                            // noch Fehler: nicht bereit
  cmd(nach(0.2), "q");
  cmd(nach(0.2), "x 20");
  tat(nach(4), [] { printf("    [Not-Aus: 24 V weg]\n"); u24sim = 0; });
  tat(nach(2), [] { printf("    [Not-Aus entriegelt, Netz wieder an]\n"); u24sim = 24; });
  tat(nach(0.5), [] { pinQuitt = LOW; }); tat(nach(0.2), [] { pinQuitt = HIGH; });
  tat(nach(0.5), [] { printf("    [Start-Taster]\n"); pinStart = LOW; }); tat(nach(0.2), [] { pinStart = HIGH; });
  cmd(nach(15), "u");
  cmd(nach(0.2), "z");
  tat(nach(0.5), [] { printf("    [Pedal von Hand getreten]\n"); servoUsSim = 1900; });
  tat(nach(2), [] { printf("    [3 Zählschritte gehen verloren (Störung)]\n"); verlust += 3; });
  tat(nach(2), [] { printf("    [Pedal losgelassen]\n"); servoUsSim = 1500; });
  cmd(nach(2), "");
  tat(nach(0.5), [] { printf("    [Spuren A/B vertauscht]\n"); rueckwaerts = true; });
  cmd(nach(0.2), "x 5");
  tat(nach(3), [] { rueckwaerts = false; });
  cmd(nach(0.2), "q");
  cmd(nach(0.5), "fz 3");
  cmd(nach(5), "k 400");
  cmd(nach(0.2), "xyz");
  setup();
  while (simT < t + 3) loop();
  printf("ENDE simT=%.1f s\n", simT);
  return 0;
}
