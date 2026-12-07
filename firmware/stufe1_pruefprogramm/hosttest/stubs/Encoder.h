#pragma once
#include <stdint.h>
long simEncoderRead();
class Encoder { public: Encoder(int, int) {} long read() { return simEncoderRead(); } void write(long) {} };
