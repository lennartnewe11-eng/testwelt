#pragma once
void simServo(int us);
class Servo { bool a = false; public: void attach(int) { a = true; } bool attached() { return a; } void writeMicroseconds(int us) { simServo(us); } void detach() { a = false; } };
