#pragma once
#include <string.h>
#include <stdint.h>
extern uint8_t simEeprom[4096];
struct SimEEPROM {
  template <class T> void get(int a, T& v) { memcpy(&v, simEeprom + a, sizeof(T)); }
  template <class T> void put(int a, const T& v) { memcpy(simEeprom + a, &v, sizeof(T)); }
};
static SimEEPROM EEPROM;
