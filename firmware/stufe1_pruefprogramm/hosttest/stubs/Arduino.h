// Minimale Nachbildung der Arduino-/Teensy-Umgebung für den Rechnertest (nur was das Prüfprogramm nutzt).
#pragma once
#include <stdint.h>
#include <stdio.h>
#include <stdarg.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <string>
#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define FALLING 2
#define A3 17
void pinMode(uint8_t, uint8_t);
void digitalWrite(uint8_t, uint8_t);
int digitalRead(uint8_t);
int analogRead(uint8_t);
uint32_t millis();
uint32_t micros();
void delay(uint32_t);
void attachInterrupt(uint8_t, void (*)(), int);
inline uint8_t digitalPinToInterrupt(uint8_t p) { return p; }
struct SimSerial {
  void begin(long) {}
  explicit operator bool() const { return true; }
  int available();
  int read();
  void print(const char* s) { fputs(s, stdout); }
  void println(const char* s = "") { puts(s); }
  int printf(const char* f, ...) __attribute__((format(printf, 2, 3))) { va_list a; va_start(a, f); int n = vprintf(f, a); va_end(a); return n; }
};
extern SimSerial Serial;
