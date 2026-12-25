// Ärmelzuführung: segmentierte Vakuumplatte auf einer Servo-Dreh-Schiebeeinheit.
//
// Die Platte hält den noch nicht genähten Teil der oberen Lage (Ärmel) von oben. Sie wird
// synchron zum Untertransport so geführt, dass der Punkt der Kugelnaht, der gerade genäht
// wird, unter der Nadel liegt und die Kugelnaht dort in Transportrichtung zeigt. Der
// Ärmel läuft dabei um die Mehrweite schneller (gleiches Verhältnis wie der Obertransport).
// Segmente in der Nähe der Nadel schalten ab: der genähte Teil ist frei und darf sich
// aufstellen und falten (er hängt über die Naht am Körper).

import { rotY } from './cloth.js';
import { locateTriangle, movePoint, projParam } from './sewing.js';

const compose = (A, B) => { const [rx, rz] = rotY(B.tx, B.tz, A.theta); return { theta: A.theta + B.theta, tx: rx + A.tx, tz: rz + A.tz }; };
const invert = (A) => { const [rx, rz] = rotY(A.tx, A.tz, -A.theta); return { theta: -A.theta, tx: -rx, tz: -rz }; };
const apply = (A, u, v) => { const [x, z] = rotY(u, v, A.theta); return [x + A.tx, z + A.tz]; };

// normalverteilte Zufallszahl mit festem Startwert (reproduzierbar)
function gauss(C) {
  let s = 0;
  for (let k = 0; k < 6; k++) { C.seed = ((C.seed ?? 11) * 1664525 + 1013904223) >>> 0; s += C.seed / 4294967296; }
  return (s - 3) / Math.sqrt(0.5);
}

export class SleeveFeeder {
  constructor({ cloth, path, pathAt, needle, slot = 0, release = 0.018, holdY = null, parkY = null, cell = 0, fingerW = 0, fingerDepth = 0.018, wheel = null, blade = 0 }) {
    // wheel: Dosierrolle vor dem Nähfuß. Sie drückt die obere Lage auf der Nahtlinie gegen das
    // Trennblech und fördert sie schrittgenau (Weg je Stich = Stichlänge · Mehrweitenverhältnis).
    // Gelenkt wird sie wie ein Vorderrad: Ein Kantensensor misst die Schnittkante vor der Rolle,
    // der Lenkwinkel holt sie auf die Sollage. {d: Abstand Rolle–Nadel, half: halbe Breite, patch: Länge der Kontaktfläche,
    // N: Andruck, mu: Reibwert, sensor: Abstand Sensor–Nadel, steer: Lenkverstärkung rad/m, max: rad}
    this.wheel = wheel ? { d: 0.021, half: 0.003, patch: 0.006, N: 2, mu: 1.0, sensor: 0.027, steer: 120, max: 0.44, allowance: 0.01, ...wheel } : null;
    this.blade = blade;
    this.slip = 0;             // Störgröße: Schlupf zwischen Platte/Rolle und Stoff
    this.offset = null;        // Störgröße: Ärmel liegt um {u, v} versetzt auf der Platte [m]
    this.control = null;       // Mehrweitenregelung {kp, ki, max, lead, noise}: siehe controlRatio()
    // cell > 0: Platte aus Saugkammern im Raster cell [m]; eine Kammer gibt als Ganzes frei, sobald
    // ihr Mittelpunkt die Freigabelinie erreicht (Hardware-Nachbildung statt ideal feiner Freigabe)
    this.cell = cell;
    // fingerW > 0: der Streifen bis fingerDepth neben der Naht wird von Klappfingern der Breite
    // fingerW (entlang der Naht) gehalten. Ein Finger klappt als Ganzes hoch, sobald sein vorderes
    // Ende die Freigabelinie erreicht – sein hinterer Teil gibt also bis zu fingerW früher frei.
    this.fingerW = fingerW; this.fingerDepth = fingerDepth;
    this.parkY = parkY;        // Bereitstellhöhe (Bündchen: Faltapparat hält den Anfang über der Nadel)
    this.parked = false;
    this.curY = holdY;
    this.cloth = cloth; this.path = path; this.pathAt = pathAt; this.needle = needle;
    this.slot = slot;          // Abstand der Plattenkante zur Naht [m] (0: Platte deckt die Naht vor der Nadel ab)
    this.release = release;    // Segmente geben frei, wenn ihr Nahtabschnitt näher als dies an der Nadel ist [m]
    this.on = false;
    this.holdY = holdY;        // Höhe der angesaugten Lage (Platte drückt auf das Trennblech)
    this.s = 0;                // genähte Bogenlänge auf der Kugelnaht [m]
    this.att = [];             // {v, u, w (Materialkoordinaten), param}
    this.compliance = 1e-4;
    this.yaw = null;
    // Nahtparameter jedes Knotens (nächster Punkt der Kugelnaht)
    const P = path.points, cum = path.cum;
    this.param = new Float64Array(cloth.n);
    this.dist = new Float64Array(cloth.n);
    for (let v = 0; v < cloth.n; v++) {
      const u = cloth.rest[2 * v], w = cloth.rest[2 * v + 1];
      let bd = Infinity, bs = 0;
      for (let k = 0; k < P.length - 1; k++) {
        const dx = P[k + 1][0] - P[k][0], dz = P[k + 1][1] - P[k][1], L2 = dx * dx + dz * dz;
        const t = L2 > 0 ? Math.max(0, Math.min(1, ((u - P[k][0]) * dx + (w - P[k][1]) * dz) / L2)) : 0;
        const d = Math.hypot(u - P[k][0] - t * dx, w - P[k][1] - t * dz);
        if (d < bd) { bd = d; bs = cum[k] + t * (cum[k + 1] - cum[k]); }
      }
      this.param[v] = bs; this.dist[v] = bd;
    }
  }

  // Sollage des Ärmels (Material → Welt), wenn Bahnpunkt s unter der Nadel liegt
  analytic(s) {
    const { p, t } = this.pathAt(this.path, s);
    let yaw = -Math.atan2(t[0], t[1]); // Nahttangente (noch zu nähende Richtung) zeigt nach +z
    if (this.yaw !== null) { while (yaw - this.yaw > Math.PI) yaw -= 2 * Math.PI; while (yaw - this.yaw < -Math.PI) yaw += 2 * Math.PI; }
    this.yaw = yaw;
    const [rx, rz] = rotY(p[0], p[1], yaw);
    // lead: Vorhalt in Transportrichtung (Teil liegt um lead vor der Sollage, beim Einschieben)
    return { theta: yaw, tx: this.needle[0] - rx, tz: this.needle[2] - rz + (this.lead || 0) };
  }

  // Bereitstellen: ganzes Teil in Soll-Lage für den Nahtanfang, angehoben über der Nadel
  park(lead = 0.03) {
    const c = this.cloth;
    this.yaw = null;
    this.lead = lead;           // Anfang liegt vor dem Nähfuß und wird nach dem Absenken eingeschoben
    this.frame = this.analytic(0);
    this.att = [];
    for (let v = 0; v < c.n; v++) { this.att.push(v); c.attached[v] = 99; }
    this.parked = true; this.curY = this.parkY;
  }

  // Platte setzt auf: tatsächliche Lage einmessen (Procrustes), dann programmiert weiterführen
  engage() {
    const c = this.cloth;
    if (this.parked) {
      // aus der Bereitstellung: Lage ist bekannt. Absenken vor den Fuß, dann flach unter den
      // angehobenen Fuß einschieben; erst danach gibt die Platte den Anfang frei.
      this.parked = false;
      this.measured = this.frame; this.blend = 1; this.lowering = 0; this.inserting = true;
      return true;
    }
    this.att = [];
    let cu = 0, cw = 0, cx = 0, cz = 0, n = 0;
    for (let v = 0; v < c.n; v++) {
      if ((this.slot > 0 && this.dist[v] < this.slot) || c.pos[3 * v + 2] < this.needle[2] + this.release) continue;
      this.att.push(v);
      cu += c.rest[2 * v]; cw += c.rest[2 * v + 1]; cx += c.pos[3 * v]; cz += c.pos[3 * v + 2]; n++;
    }
    if (n < 5) return false;
    cu /= n; cw /= n; cx /= n; cz /= n;
    let A = 0, B = 0;
    for (const v of this.att) {
      const u = c.rest[2 * v] - cu, w = c.rest[2 * v + 1] - cw, x = c.pos[3 * v] - cx, z = c.pos[3 * v + 2] - cz;
      A += x * u + z * w; B += x * w - z * u;
    }
    const theta = Math.atan2(B, A), [rx, rz] = rotY(cu, cw, theta);
    const measured = { theta, tx: cx - rx, tz: cz - rz };
    this.yaw = null;
    // Kamera-Lagekorrektur: die Platte greift den Ärmel dort, wo er liegt (gemessen), und
    // schiebt ihn in 0,4 s in die Soll-Lage (Nahtanfang unter der Nadel, Tangente in Transportrichtung)
    this.measured = measured;
    this.blend = 0;
    this.correction = { dx: 0, dz: 0, dtheta: 0 };
    const S = this.analytic(this.s);
    this.correction = { dx: S.tx - measured.tx, dz: S.tz - measured.tz, dtheta: S.theta - measured.theta };
    this.frame = measured;
    for (const v of this.att) c.attached[v] = 99;
    return true;
  }

  disengage() {
    for (const v of this.att) if (this.cloth.attached[v] === 99) this.cloth.attached[v] = -1;
    this.att = [];
    this.frame = null;
  }

  // Bahnfortschritt (aus dem Untertransport) und Segmentfreigabe
  advance(ds, dt = 0) {
    if (!this.on || !this.frame) return;
    // Bereitstellung → Arbeitslage: absenken (0,3 s, 1,5 mm über der Arbeitshöhe), einschieben (0,4 s)
    if (this.inserting) {
      if (this.lowering < 1) {
        this.lowering = Math.min(1, this.lowering + dt / 0.3);
        const k = 0.5 - 0.5 * Math.cos(Math.PI * this.lowering);
        this.curY = this.parkY + (this.holdY + 0.0015 - this.parkY) * k;
      } else {
        this.lead = Math.max(0, this.lead - dt * 0.075);
        if (this.lead === 0) { this.inserting = false; this.curY = this.holdY; }
      }
      this.frame = this.analytic(this.s);
      if (this.inserting) return;
    } else this.curY = this.holdY;
    ds *= 1 - this.slip;
    this.lastDs = ds;
    this.s = Math.min(this.path.length, this.s + ds);
    const A = this.analytic(this.s);
    if (this.blend < 1) {
      // Korrekturbewegung (glatt, Cosinus-Rampe) von der gegriffenen in die Soll-Lage
      this.blend = Math.min(1, this.blend + dt / 0.4);
      const k = 0.5 - 0.5 * Math.cos(Math.PI * this.blend), M = this.measured;
      let dth = A.theta - M.theta;
      while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
      // Drehung um den Nahtpunkt unter der Nadel interpolieren
      const th = M.theta + dth * k;
      const { p } = this.pathAt(this.path, this.s);
      const [mx, mz] = apply(M, p[0], p[1]);
      const nx = mx + (this.needle[0] - mx) * k, nz = mz + (this.needle[2] - mz) * k;
      const [rx, rz] = rotY(p[0], p[1], th);
      this.frame = { theta: th, tx: nx - rx, tz: nz - rz };
    } else this.frame = this.wheel ? this.trimmed(A, ds, dt) : A;
    // Plattenvorderkante: Linie quer zur Transportrichtung, release vor der Nadel.
    // Stoff, der diese Linie passiert hat (oder im Nahtschlitz liegt), wird freigegeben.
    const keep = [], p = this.cloth.pos, zLine = this.needle[2] + this.release;
    if (this.fingerW > 0) {
      const c = this.cloth, W = this.fingerW;
      for (const v of this.att) {
        const finger = this.dist[v] < this.fingerDepth;
        // Finger j hält die Naht von j·W bis (j+1)·W; klappt hoch, wenn j·W die Freigabelinie erreicht
        const off = finger ? this.s > Math.floor(this.param[v] / W) * W - this.release : p[3 * v + 2] < zLine;
        if (off) c.attached[v] = -1; else keep.push(v);
      }
      this.att = keep;
      return;
    }
    if (this.cell > 0) {
      const c = this.cloth, h = this.cell;
      if (!this.cellOrigin) { let mu = Infinity, mw = Infinity; for (let v = 0; v < c.n; v++) { mu = Math.min(mu, c.rest[2 * v]); mw = Math.min(mw, c.rest[2 * v + 1]); } this.cellOrigin = [mu, mw]; this.cellOff = new Set(); }
      const [ou, ow] = this.cellOrigin;
      for (const v of this.att) {
        const iu = Math.floor((c.rest[2 * v] - ou) / h), iw = Math.floor((c.rest[2 * v + 1] - ow) / h), key = iu * 1000 + iw;
        if (!this.cellOff.has(key)) {
          const [, cz] = apply(this.frame, ou + (iu + 0.5) * h, ow + (iw + 0.5) * h);
          if (cz < zLine) this.cellOff.add(key);
        }
        if (this.cellOff.has(key)) c.attached[v] = -1; else keep.push(v);
      }
      this.att = keep;
      return;
    }
    for (const v of this.att) {
      if (p[3 * v + 2] < zLine) this.cloth.attached[v] = -1;
      else keep.push(v);
    }
    this.att = keep;
  }

  // Mehrweitenregelung. Eine kleine Kamera vor der Rolle sieht die Schnittkante (für die Lenkung)
  // und die Teilstriche darauf. Daraus folgt, welcher Punkt des Ärmels gerade die Messlinie
  // passiert. Soll: Er liegt um den Abstand Messlinie–Nadel vor dem Punkt, der nach dem
  // Mehrweitenprofil jetzt vernäht wird. Der Fehler verstellt Rolle und Platte (PI, begrenzt).
  // Gemessen wird dort, wo gestellt wird – ohne Totzeit durch den Nähfuß.
  // lead: Vorhalt [m] gegen die Stauchung des freien Streifens zwischen Rolle und Nadel,
  // einmal am ersten Teil bestimmt. noise: Messunsicherheit [m].
  controlRatio(ds0) {
    const C = this.control;
    if (!C) return 1;
    const sensor = C.sensor ?? this.wheel?.sensor ?? 0.027;
    this.sb = (this.sb || 0) + ds0;
    if (ds0 <= 0) return 1 + (C.out || 0);
    const bild = Math.floor(this.sb / 1.25e-3);                   // zwei Bilder je Stich
    if (bild !== C.k) {
      C.k = bild; C.out = C.next ?? 0;                             // wirksam wird das vorige Bild (Latenz)
      const N = this.needle, z = N[2] + sensor;
      const hit = locateTriangle(this.cloth, N[0], z);
      if (!hit) { C.next = 0; return 1 + C.out; }                  // Ärmelende durchgelaufen
      const q = this.cloth.restPoint(hit.tri, hit.b0, hit.b1, hit.b2);
      const s = projParam(this.path, q[0], q[1]) + (C.noise ?? 0.3e-3) * gauss(C);
      if (s > this.path.length - 0.002) { C.next = 0; return 1 + C.out; }
      const err = this.target(this.sb) + (C.lead || 0) + sensor - s; // > 0: Ärmel liegt zurück
      C.integ = Math.max(-0.05, Math.min(0.05, (C.integ || 0) + (C.ki ?? 1) * err));
      const max = C.max ?? 0.1;
      C.next = Math.max(-max, Math.min(max, (C.kp ?? 40) * err + C.integ));
      C.err = err;
    }
    return 1 + (C.out || 0);
  }

  // Soll-Bogenlänge des Ärmels zur Bogenlänge sb des Armlochs (Mehrweitenprofil, integriert)
  target(sb) {
    if (!this.profile) return sb;
    const P = this.profile, x = Math.max(0, Math.min(1, sb / P.L)) * (P.s.length - 1), i = Math.min(P.s.length - 2, Math.floor(x));
    return P.s[i] + (x - i) * (P.s[i + 1] - P.s[i]);
  }

  // Grob-Fein-Führung mit Dosierrolle: Vor dem ersten Stich (Rolle noch oben) richtet die Platte den
  // Ärmel nach dem Kamerabild quer und längs aus. Beim Nähen führt die Rolle fein; die Platte folgt
  // langsam dem mittleren Lenkwinkel, bis die Rolle fast geradeaus läuft und der Streifen spannungsarm ist.
  trimmed(A, ds, dt) {
    const T = this.trim ||= { x: 0, z: 0 }, W = this.wheel, N = this.needle, lim = 0.006;
    const cl = (x) => Math.max(-lim, Math.min(lim, x));
    if (this.s === 0 && this.control) {
      const ahead = this.pathAt(this.path, W.sensor), a = this.pathAt(this.path, 0);
      const want = N[0] + W.allowance + W.side * ((ahead.p[0] - a.p[0]) * a.t[1] - (ahead.p[1] - a.p[1]) * a.t[0]);
      const xe = this.edgeAt(N[2] + W.sensor, want), hit = locateTriangle(this.cloth, N[0], N[2] + W.sensor);
      if (xe !== null) T.x = cl(T.x - (xe - want) * 8 * dt);
      if (hit) {
        const q = this.cloth.restPoint(hit.tri, hit.b0, hit.b1, hit.b2);
        T.z = cl(T.z - (W.sensor - projParam(this.path, q[0], q[1])) * 8 * dt);
      }
      return { theta: A.theta, tx: A.tx + T.x, tz: A.tz + T.z };
    }
    // Der Auflegefehler gehört zum Ärmel: Die gemessene Korrektur dreht sich mit ihm weiter
    if (!T.part) { T.part = rotY(T.x, T.z, -A.theta); T.x = 0; }
    if (ds > 0) T.x = cl(T.x + ds * Math.tan(W.alpha || 0) * (W.follow ?? 0.3));
    const [px, pz] = rotY(T.part[0], T.part[1], A.theta);
    return { theta: A.theta, tx: A.tx + px + T.x, tz: A.tz + pz };
  }

  // x der Schnittkante auf der Linie z (Schnitt mit dem Kantenzug der Kugel), nahe xe
  edgeAt(z, xe) {
    const c = this.cloth, p = c.pos, L = this.edgeChain;
    let best = null;
    for (let k = 0; k < L.length - 1; k++) {
      const a = 3 * L[k], b = 3 * L[k + 1], za = p[a + 2] - z, zb = p[b + 2] - z;
      if (za * zb > 0 || za === zb) continue;
      const x = p[a] + (za / (za - zb)) * (p[b] - p[a]);
      if (Math.abs(x - xe) < 0.03 && (best === null || Math.abs(x - xe) < Math.abs(best - xe))) best = x;
    }
    return best;
  }

  // Umriss der Deckplatte (x quer, z vor der Nadel): linker Rand = am weitesten rechts liegende
  // Kante der Ärmelplatte über alle Nahtstellungen + 3 mm Luft
  coverEdge() {
    const P = this.path, z0 = 0.014, z1 = this.wheel.cover ?? 0.15, cell = 0.005, n = Math.ceil((z1 - z0) / cell);
    const max = new Array(n + 1).fill(-Infinity), side = this.wheel.side;
    for (let s = 0; s <= P.length; s += 0.004) {
      const a = this.pathAt(P, s);
      for (let q = s; q <= P.length; q += 0.002) {
        const b = this.pathAt(P, q), dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1];
        const across = side * (dx * a.t[1] - dy * a.t[0]), along = dx * a.t[0] + dy * a.t[1];
        const ct = b.t[0] * a.t[0] + b.t[1] * a.t[1], st = side * (b.t[0] * a.t[1] - b.t[1] * a.t[0]);
        const x = across - this.slot * ct, z = along + this.slot * st, k = Math.round((z - z0) / cell);
        if (k >= 0 && k <= n && x > max[k]) max[k] = x;
      }
    }
    for (let k = n - 1; k >= 0; k--) if (max[k] === -Infinity) max[k] = max[k + 1];
    for (let k = 1; k <= n; k++) if (max[k] === -Infinity) max[k] = max[k - 1];
    const left = (z) => { const u = Math.max(0, Math.min(n - 1e-6, (z - z0) / cell)), k = Math.floor(u); return Math.max(max[k], max[k + 1]) + 0.003; };
    return { z0, z1, x1: 0.035, left, points: max.map((x, k) => [x + 0.003, z0 + k * cell]) };
  }

  // Dosierrolle: fördert den Stoffpunkt unter der Rolle um ds in Transportrichtung, Lenkung quer dazu
  driveWheel(ds, dt) {
    const W = this.wheel, c = this.cloth, N = this.needle;
    const z = N[2] + W.d;
    // Lage der Nahtlinie vor der Nadel aus der bekannten Krümmung (Vorsteuerung)
    const ahead = (d) => { const a = this.pathAt(this.path, this.s), b = this.pathAt(this.path, this.s + d); const dx = b.p[0] - a.p[0], dz = b.p[1] - a.p[1]; return dx * a.t[1] - dz * a.t[0]; };
    // Lenkwinkel im Bildtakt der Kamera (zwei Bilder je Stich, ein Bild Latenz)
    const bild = Math.floor(this.s / 1.25e-3);
    if (bild !== W.k) {
      W.k = bild; W.alpha = W.next ?? 0;
      const want = N[0] + W.allowance + W.side * ahead(W.sensor), xe = this.edgeAt(N[2] + W.sensor, want);
      W.err = xe === null ? null : xe - want;
      // Plausibilität: Die Kante kann von Bild zu Bild nicht springen; Ausreißer verwerfen
      if (W.err !== null && W.last !== undefined && Math.abs(W.err - W.last) > 0.003 && (W.miss = (W.miss || 0) + 1) < 6) W.err = null;
      if (W.err !== null) { W.last = W.err; W.miss = 0; if (W.noise) W.err += W.noise * gauss(W); }
      W.next = W.err === null ? 0 : Math.max(-W.max, Math.min(W.max, -W.steer * W.err));
    }
    const alpha = W.alpha || 0;
    // Grundrichtung der Kante am Rollenort (die Nahtlinie läuft dort schon etwas schräg)
    const t0 = this.pathAt(this.path, this.s), t1 = this.pathAt(this.path, this.s + W.d);
    const rel = Math.asin(Math.max(-1, Math.min(1, t1.t[0] * t0.t[1] - t1.t[1] * t0.t[0]))) * W.side;
    const vx = ds * (Math.tan(alpha) - Math.tan(rel)), vz = -ds;
    const xs = N[0] + W.side * (W.fest ?? ahead(W.d)), h = W.patch / 2;   // fest: Rolle steht ortsfest [m neben der Nadel]
    // Haftpunkte: Die Rolle greift einen Stoffpunkt am Einlauf der Kontaktfläche, führt ihn haftend
    // bis zum Auslauf und greift dann den nächsten. Über der Reibgrenze μ·N rutscht er durch.
    W.grips ||= [-W.half, W.half].map((o) => ({ o, hit: null }));
    W.force = 0;
    for (const g of W.grips) {
      if (g.hit && g.z + vz < z - h) g.hit = null;
      if (!g.hit) {
        const x0 = xs + g.o, z0 = g.fresh ? z + h : z;
        g.hit = locateTriangle(c, x0, z0);
        if (!g.hit) continue;
        g.x = x0; g.z = z0; g.fresh = true;
      }
      g.x += vx; g.z += vz;
      const T = c.tri, id = [T[3 * g.hit.tri], T[3 * g.hit.tri + 1], T[3 * g.hit.tri + 2]], b = [g.hit.b0, g.hit.b1, g.hit.b2];
      let px = 0, pz = 0, w = 0;
      for (let k = 0; k < 3; k++) { px += b[k] * c.pos[3 * id[k]]; pz += b[k] * c.pos[3 * id[k] + 2]; w += c.w[id[k]] * b[k] * b[k]; }
      const limit = 0.5 * W.mu * W.N * dt * dt * w, d = Math.hypot(g.x - px, g.z - pz);
      W.force += w ? Math.min(d, limit) / (dt * dt * w) : 0;
      W.forceMax = Math.max(W.forceMax || 0, W.force);
      if (d > limit) { g.x = px + ((g.x - px) * limit) / d; g.z = pz + ((g.z - pz) * limit) / d; }
      movePoint(c, g.hit, g.x, g.z);
      for (const v of id) if (c.pos[3 * v + 1] > this.holdY) c.pos[3 * v + 1] = this.holdY;
    }
  }

  // Knoten in der Ebene an die Platte binden (Höhe bleibt frei, die Platte liegt auf)
  solve(dt) {
    if (!(this.on || this.parked) || !this.frame) return;
    const c = this.cloth, p = c.pos, at = this.compliance / (dt * dt);
    const ou = this.offset?.u || 0, ow = this.offset?.v || 0;
    // Rolle setzt mit dem ersten Vorschub auf und läuft bis zur Schnittkante am Ärmelende
    if (this.wheel && this.s > 0 && this.s < this.path.length - this.wheel.d + 0.003) this.driveWheel(this.lastDs || 0, dt);
    // Trennblech als feste Auflage: Der Ärmel liegt vor der Blechkante auf dem Blech und kann weder
    // neben noch unter den Körper geraten (blade: Abstand der Blechkante zur Nadel).
    if (this.blade && !this.parked && this.blend >= 1) {
      const [nx, , nz] = this.needle;
      for (let v = 0; v < c.n; v++) {
        const i = 3 * v, dx = p[i] - nx, dz = p[i + 2] - nz;
        if (p[i + 1] < this.holdY && dz > this.blade && dz < 0.25 && dx > -0.2 && dx < 0.035 && c.w[v]) p[i + 1] = c.prev[i + 1] = this.holdY;   // unelastisch
      }
    }
    // Deckplatte: ortsfeste, glatte Platte 1 mm über dem Trennblech, vom Nähfuß bis cover.z1 vor die
    // Nadel. Der Streifen und die freie Ärmelecke laufen darunter und können sich weder aufstellen
    // noch einrollen. Links endet sie dort, wo die wandernde Ärmelplatte nie hinkommt.
    if (this.wheel && !this.parked && this.blend >= 1) {
      const [nx, , nz] = this.needle, yMax = this.holdY + 1e-3, K = this.cover ||= this.coverEdge();
      for (let v = 0; v < c.n; v++) {
        const i = 3 * v;
        if (p[i + 1] <= yMax) continue;
        const dx = p[i] - nx, dz = p[i + 2] - nz;
        if (dz > K.z0 && dz < K.z1 && dx < K.x1 && dx > K.left(dz)) p[i + 1] = c.prev[i + 1] = yMax;
      }
    }
    for (const v of this.att) {
      const w = c.w[v];
      if (!w) continue;
      const [tx, tz] = apply(this.frame, c.rest[2 * v] + ou, c.rest[2 * v + 1] + ow);
      const k = w / (w + at);
      p[3 * v] += (tx - p[3 * v]) * k;
      p[3 * v + 2] += (tz - p[3 * v + 2]) * k;
      const hy = this.curY ?? this.holdY;
      if (hy !== null) p[3 * v + 1] += (hy - p[3 * v + 1]) * k;
    }
  }
}
