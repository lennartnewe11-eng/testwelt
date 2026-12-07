#!/bin/sh
# Rechnertest: kompiliert das Prüfprogramm gegen die Nachbildungen in stubs/ und lässt es gegen die simulierte Maschine laufen.
set -e
cd "$(dirname "$0")"
g++ -std=gnu++17 -O1 -Wall -Wextra -Wno-unused-parameter -Istubs -o /tmp/stufe1_hosttest sim.cpp
/tmp/stufe1_hosttest > ausgabe.txt
cat ausgabe.txt
n_ok=$(grep -c "ERGEBNIS: OK" ausgabe.txt || true)
echo "---"
echo "Nähte OK: $n_ok"
