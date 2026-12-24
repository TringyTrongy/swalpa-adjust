/** One road, one signal. Metres and seconds. x runs along the road, the stop line is at 0, y runs across from 0 to WIDTH. */
export const WIDTH = 10.5, LANE = 3.5, START = -130, END = 45, GREEN = 25, CYCLE = 60, STEP = 0.1;
export const KINDS = { bike: { l: 1.9, w: 0.7, v: 12, a: 2.4, side: 1.5, people: 1 }, auto: { l: 2.7, w: 1.35, v: 10.5, a: 1.5, side: 1.1, people: 2 }, car: { l: 4.1, w: 1.7, v: 13, a: 1.9, side: 1.0, people: 2 }, bus: { l: 10.5, w: 2.5, v: 10.5, a: 1.0, side: 0.6, people: 40 } };
const BRAKE = 3, REACT = 0.7;
export const chance = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
/** The queue of arrivals that both roads share. */
export function arrivals(seed = 5) { const r = chance(seed); let at = 0, id = 0; return (mix, flow) => { at += -Math.log(1 - r() * 0.999) * 3600 / flow; const names = Object.keys(KINDS), sum = names.reduce((s, k) => s + mix[k], 0); let u = r() * sum, kind = names[0]; for (const k of names) { if (mix[k] > 0) kind = k; if ((u -= mix[k]) < 0) break; } return { id: id++, at, kind, place: r(), keen: 0.9 + r() * 0.2, hue: r() }; }; }
/** Fastest speed from which you can still stop behind something at this gap that brakes too. */
const safe = (gap, lead) => (gap <= 0 ? 0 : Math.max(0, -BRAKE * REACT + Math.sqrt((BRAKE * REACT) ** 2 + lead * lead + 2 * BRAKE * gap)));

export class Road {
  constructor(lanes) { this.lanes = lanes; this.cars = []; this.wait = []; this.time = 0; this.through = 0; this.people = 0; this.delay = 0; this.cow = null; this.by = {}; }
  /** Is there room for a cow at x, y, and time for whoever is coming to stop? */
  free(x, y) { return !this.cars.some((o) => o.x > x - 2.6 - o.v * o.v / 8 && o.x - o.l < x + 1.6 && Math.min(Math.abs(o.y - y), Math.abs(o.goal - y)) < (o.w + 1.1) / 2 + 0.6); }
  /** Sit a cow at x, y. It stays until it is moved, or taken away with null. Returns false if somebody is standing there. */
  sit(x, y) { if (x === null) { this.cow = null; return true; } if (!this.free(x, y)) return false; this.cow = { x: x + 1.1, y, l: 2.2, w: 1.1, v: 0, cow: true }; return true; }
  /** Everybody who has arrived and is still behind the line, on the road or in the queue to get on it. */
  get behind() { return this.cars.filter((c) => c.x < 0).length + this.wait.filter((a) => a.at <= this.time).length; }
  get green() { return this.time % CYCLE < GREEN; }
  add(a) { this.wait.push(a); }
  /** Room needed at the side: less when slow. */
  room(v) { return 0.15 + 0.035 * v; }
  /** Speed allowed if this vehicle held to y. */
  allowed(c, y, list) {
    let v = c.v0; const near = this.room(c.v), h = c.w / 2; if (!this.green && c.x < 0) v = safe(-c.x - 0.4, 0);
    for (const o of list) { if (o === c || o.x - o.l <= c.x - 0.01 || o.x - o.l - c.x > 60) continue; if (Math.abs(o.y - y) < h + o.w / 2 + near) v = Math.min(v, safe(o.x - o.l - c.x - 0.5, o.v)); } return v;
  }
  /** May it slide from here to y without touching or cutting anybody up? */
  clear(c, y, list) { const lo = Math.min(c.y, y) - c.w / 2 - 0.12, hi = Math.max(c.y, y) + c.w / 2 + 0.12; for (const o of list) { if (o === c) continue; if (o.y + o.w / 2 <= lo || o.y - o.w / 2 >= hi) continue; const m = Math.abs(o.y - c.y) < (o.w + c.w) / 2 ? 0.03 : 0.3; if (o.x > c.x - c.l - m && o.x - o.l < c.x + m) return false; if (o.x <= c.x - c.l - 0.3 && Math.abs(o.y - c.y) >= (o.w + c.w) / 2 && o.v > safe(c.x - c.l - o.x - 1, c.v) + 0.1) return false; } return true; }
  spots(c) { if (this.lanes) { const n = Math.max(0, Math.min(2, Math.floor(c.goal / LANE))); return [n - 1, n, n + 1].filter((k) => k >= 0 && k < 3).map((k) => (k + 0.5) * LANE); } const out = [c.goal]; for (const d of [0.35, 0.7, 1.2, 2, 3]) for (const s of [-1, 1]) { const y = c.goal + s * d; if (y > c.w / 2 + 0.2 && y < WIDTH - c.w / 2 - 0.2) out.push(y); } return out; }
  enter() {
    while (this.wait.length && this.wait[0].at <= this.time) {
      const a = this.wait[0], k = KINDS[a.kind], c = { ...a, ...k, x: START + k.l, v0: k.v * a.keen, v: 0, think: 0 }, list = this.all(), h = k.w / 2 + 0.2, spots = this.lanes ? [0, 1, 2].map((n) => (n + 0.5) * LANE) : Array.from({ length: 22 }, (_, i) => h + (WIDTH - 2 * h) * i / 21);
      let best = null, top = 1.5; for (const y of spots) { let ok = true; c.y = y; for (const o of list) if (Math.abs(o.y - y) < (o.w + k.w) / 2 + 0.3 && o.x - o.l < c.x + 1.2) ok = false; if (!ok) continue; const v = this.allowed({ ...c, v: 8 }, y, list) - Math.abs(y - (0.15 + 0.7 * a.place) * WIDTH) * 0.25; if (v > top) { top = v; best = y; } }
      if (best === null) return; c.y = c.goal = best; c.v = Math.min(c.v0, this.allowed({ ...c, v: 8 }, best, list)); this.cars.push(c); this.wait.shift();
    }
  }
  all() { return this.cow ? [...this.cars, this.cow] : this.cars; }
  step(dt = STEP) {
    this.enter(); const list = this.all().sort((a, b) => b.x - a.x);
    for (const c of list) { if (c === this.cow) continue;
      c.think -= dt; let here = this.allowed(c, c.goal, list);
      if (c.think <= 0 && here < c.v0 * 0.9) { c.think = 0.4 + 0.3 * c.place; let best = c.goal, top = here + 0.35; for (const y of this.spots(c)) { if (y === c.goal || !this.clear(c, y, list)) continue; const v = this.allowed(c, y, list) - Math.abs(y - c.y) * 0.12; if (v > top) { top = v; best = y; } } c.goal = best; here = this.allowed(c, best, list); }
      const v = Math.min(here, this.allowed(c, c.y, list), c.v0); c.v = Math.max(0, Math.min(v, c.v + c.a * dt), c.v - 8 * dt > v ? c.v - 8 * dt : 0);
      c.px = c.x; c.py = c.y; const was = c.x; c.x += c.v * dt; const go = Math.min(c.side, 0.12 + c.v * 0.35) * dt, d = Math.max(-go, Math.min(go, c.goal - c.y)); const open = d && this.clear(c, this.lanes ? c.goal : c.y + d, list), slow = d && this.allowed(c, c.y + d, list) + 0.4 < c.v, y0 = c.y; if (open && !slow) c.y += d; else if (d && !open) c.goal = this.lanes ? (Math.min(2, Math.floor(c.y / LANE)) + 0.5) * LANE : c.y; c.turn = (c.y - y0) / dt;
      if (was <= 0 && c.x > 0) { this.through++; this.people += c.people; const late = this.time - c.at - (-START - c.l) / c.v0, b = (this.by[c.kind] ??= { n: 0, late: 0 }); this.delay += late; b.n++; b.late += late; }
    }
    this.cars = this.cars.filter((c) => c.x - c.l < END); this.time += dt;
  }
  /** Overlaps, for tests. */
  crashes() { let n = 0; const l = this.all(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (Math.abs(a.y - b.y) < (a.w + b.w) / 2 - 0.02 && a.x > b.x - b.l + 0.02 && b.x > a.x - a.l + 0.02) n++; } return n; }
}
export const MIXES = { bikes: { bike: 60, auto: 15, car: 22, bus: 3 }, cars: { bike: 10, auto: 8, car: 78, bus: 4 }, buses: { bike: 20, auto: 15, car: 35, bus: 30 } };
