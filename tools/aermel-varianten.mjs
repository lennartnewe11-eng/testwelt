// Vergleich der Ärmelführungen in der Simulation, mit und ohne Störgrößen.
//
//   node tools/aermel-varianten.mjs                 alle Varianten × alle Störungen
//   node tools/aermel-varianten.mjs v=A,D st=0,2    nur ausgewählte
//   node tools/aermel-varianten.mjs json=datei      Ergebnisse zusätzlich als JSON
//
// Jede Rechnung läuft in einem eigenen Prozess-Thread (Zahl der Threads: j=4).

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { World, defaultConfig, applyScenario, SLEEVE_PROGRAM } from '../src/physics/world.js';

// Kamera-Ausrichtung vor dem ersten Stich braucht 0,6 s mehr
const PROG = SLEEVE_PROGRAM.replace('WAIT 0.5', 'WAIT 1.1');
const ROLLE = { d: 0.021, noise: 0.2e-3, fest: 0.001 };   // Rolle ortsfest, 1 mm links der Nadelbahn
export const VARIANTEN = {
  A: { name: 'Klappfinger + Transporteur (bisheriger Plan)', set: { topFeed: false, feederFingerW: 0.02 } },
  B: { name: 'Klappfinger + Rahmentransport', set: { frameFeed: true, feederFingerW: 0.02 } },
  B2: { name: 'Klappfinger + Transporteur + Regelung (ohne Rolle)', set: { topFeed: false, feederFingerW: 0.02, easeControl: true } },
  C: { name: 'Dosierrolle + Transporteur', set: { topFeed: false, feederSlot: 0.025, feederWheel: ROLLE } },
  D: { name: 'Dosierrolle + Rahmentransport', set: { frameFeed: true, feederSlot: 0.025, feederWheel: ROLLE } },
  E: { name: 'Dosierrolle + Transporteur + Regelung', set: { topFeed: false, feederSlot: 0.025, feederWheel: ROLLE, easeControl: true, program: PROG } },
};
export const STOERUNGEN = {
  0: { name: 'ohne Störung', stoer: {} },
  1: { name: 'Transporteur schiebt 4 % zu wenig', stoer: { stich: -0.04 } },
  2: { name: 'Fuß hält den Ärmel um 3 % zurück', stoer: { fuss: 0.03 } },
  3: { name: 'Zuführung schlupft 3 %', stoer: { schlupf: 0.03 } },
  4: { name: 'Ärmel 2 mm quer / 1 mm längs verlegt', stoer: { versatz: { u: 0.002, v: 0.001 } } },
  5: { name: 'alle zusammen', stoer: { stich: -0.04, fuss: 0.03, schlupf: 0.03, versatz: { u: 0.002, v: 0.001 } } },
};

export function rechne(set, stoer, opt = {}) {
  const cfg = defaultConfig();
  applyScenario(cfg, 'aermel');
  Object.assign(cfg, { spacing: 0.015, substeps: 16, feederBlade: 0.016, sewSpeedCap: 0.5 }, set, { stoer }, opt);
  const w = new World(cfg);
  w.robot.start();
  let spruenge = 0;
  while (w.t < 60 && (w.robot.running || w.machine.busy || w.t < 1) && !(w.machine.stitches >= w.machine.sewTarget && w.machine.sewTarget > 1)) {
    // numerische Sprünge mitzählen: ein Knoten bewegt sich in 1/60 s um mehr als 80 mm (> 4,8 m/s)
    const c = w.sleeveCloth, alt = Float64Array.from(c.pos), naeht = w.machine.sewing;
    w.step(1 / 60);
    if (naeht) for (let k = 0; k < c.n; k++) if (Math.hypot(c.pos[3 * k] - alt[3 * k], c.pos[3 * k + 1] - alt[3 * k + 1], c.pos[3 * k + 2] - alt[3 * k + 2]) > 0.08) { spruenge++; break; }
  }
  const M = w.machine, T = M.easeTrack || [], F = w.feeder;
  const soll = M.sewTarget, beide = T.length;
  const r = { soll, beide, spruenge };
  if (beide < 5) return r;
  const a = T[0], b = T[beide - 1];
  r.mehrweite = ((b.ps - a.ps) / (b.pb - a.pb) - 1) * 100;
  const marken = T.map((e) => (e.ps - F.target(e.pb)) * 1000);
  r.markeMax = Math.max(...marken.map(Math.abs)); r.markeEnde = marken[beide - 1];
  r.markeRms = Math.sqrt(marken.reduce((s, x) => s + x * x, 0) / beide);
  const st = (x) => { const g = x.filter(Number.isFinite).map((y) => y * 1000); return { mittel: g.reduce((s, y) => s + y, 0) / g.length, max: Math.max(...g) }; };
  r.koerper = st(M.deviations); r.aermel = st(M.devSleeve);
  r.aermelMitte = st(M.devSleeve.slice(0, -4)); r.markeMitte = Math.max(...marken.slice(0, -4).map(Math.abs));   // ohne die letzten 10 mm (liegen in der Zugabe der Seitennaht)
  if (F.wheel) r.kraft = F.wheel.forceMax;
  r.marken = marken.map((x) => +x.toFixed(2));
  return r;
}

export function zeile(r) {
  const f = (x, n = 1) => (Number.isFinite(x) ? x.toFixed(n).replace('.', ',') : '–');
  if (r.beide < 5) return `${r.beide}/${r.soll}`;
  return `${String(r.beide).padStart(2)}/${r.soll}  Mehrweite ${f(r.mehrweite).padStart(5)} %  Passzeichen max ${f(r.markeMax)} rms ${f(r.markeRms)} Ende ${f(r.markeEnde)} mm  Körper Ø${f(r.koerper.mittel, 2)} max ${f(r.koerper.max)}  Ärmel Ø${f(r.aermel.mittel, 2)} max ${f(r.aermel.max)} (ohne Ende ${f(r.aermelMitte.max)}) mm${r.spruenge ? `  Sprünge ${r.spruenge}` : ''}`;
}

export async function matrix(jobs, threads) {
  const out = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, () => new Promise((res, rej) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { jobs } });
    const push = () => (next < jobs.length ? w.postMessage(next++) : (w.postMessage(-1), res()));
    w.on('message', ({ i, r }) => { out[i] = r; jobs[i].fertig?.(r); console.log(`${jobs[i].titel.padEnd(8)} ${zeile(r)}`); push(); });
    w.on('error', rej);
    push();
  })));
  return out;
}

if (!isMainThread) {
  parentPort.on('message', (i) => {
    if (i < 0) return parentPort.close();
    const { set, stoer, opt } = workerData.jobs[i];
    let r;
    try { r = rechne(set, stoer, opt); } catch (e) { r = { soll: 0, beide: 0, fehler: String(e.stack || e) }; console.log(r.fehler); }
    parentPort.postMessage({ i, r });
  });
} else if (process.argv[1]?.endsWith('aermel-varianten.mjs')) {
  const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
  const V = (args.v || Object.keys(VARIANTEN).join()).split(','), S = (args.st || Object.keys(STOERUNGEN).join()).split(',');
  const jobs = [], opt = args.opt ? JSON.parse(args.opt) : {};
  // mc=n: n zufällige Kombinationen aller Störungen (gleiche Ziehungen für jede Variante)
  if (args.mc) {
    let z = +(args.seed || 5);
    const u = () => { z = (z * 1664525 + 1013904223) >>> 0; return 2 * (z / 4294967296) - 1; };
    const zug = Array.from({ length: +args.mc }, () => ({ stich: 0.04 * u(), fuss: 0.015 * (1 + u()), schlupf: 0.02 * (1 + u()), versatz: { u: 0.002 * u(), v: 0.002 * u() } }));
    for (const v of V) zug.forEach((stoer, i) => jobs.push({ titel: `${v}/z${i + 1}`, v, s: `z${i + 1}`, set: { ...VARIANTEN[v].set, ...opt }, stoer }));
  } else for (const v of V) for (const s of S) jobs.push({ titel: `${v}/${s}`, v, s, set: { ...VARIANTEN[v].set, ...opt }, stoer: STOERUNGEN[s].stoer });
  for (const v of V) console.log(`${v} = ${VARIANTEN[v].name}`);
  for (const s of S) console.log(`${s} = ${STOERUNGEN[s].name}`);
  const out = await matrix(jobs, +(args.j || availableParallelism()));
  if (args.json) writeFileSync(args.json, JSON.stringify(jobs.map((j, i) => ({ variante: j.v, stoerung: j.s, ...out[i] })), null, 1));
}
