import { Road, arrivals, MIXES, STEP, CYCLE, GREEN } from './road.js';
import { fit, spot, scene } from './paint.js';
import { RESULTS } from './results.js';

const $ = (id) => document.getElementById(id), form = $('desk'), cvs = [$('r0'), $('r1')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, FAST = 3, AHEAD = 5;
let roads, next, coming, fits = [null, null], on = !calm, raf = 0, last = 0, debt = 0, due = 0, away = false, cowAt = null, seed = 5;
function deal() { const mix = MIXES[form.elements.mix.value], flow = +form.elements.flow.value; next = ((a) => () => a(mix, flow))(arrivals(seed)); coming = next(); roads = [new Road(true), new Road(false)]; if (cowAt) for (const r of roads) r.sit(...cowAt); for (let t = 0; t < 45; t += STEP) tick(); tell(true); paint(); }
function tick() { const r = roads[0]; while (coming.at <= r.time + AHEAD) { roads.forEach((x) => x.add(coming)); coming = next(); } for (const x of roads) x.step(); }
function size() { const k = Math.min(devicePixelRatio || 1, 2); cvs.forEach((c, i) => { const r = c.getBoundingClientRect(); if (!r.width || !r.height) return; const W = Math.round(r.width * k), H = Math.round(r.height * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } fits[i] = fit(W, H); }); paint(); }
function paint() { cvs.forEach((c, i) => fits[i] && scene(c, fits[i], roads[i], on ? debt / STEP : 1, i === 1)); }
const wait = (r) => (r.through ? r.delay / r.through : 0), clock = (s) => (s < 60 ? `${Math.round(s)} seconds` : `${Math.floor(s / 60)} minute${s < 120 ? '' : 's'}`);
function tell(say) {
  roads.forEach((r, i) => { $(`n${i}`).textContent = r.through; $(`w${i}`).textContent = Math.round(wait(r)); const q = r.wait.filter((a) => a.at <= r.time).length; $(`q${i}`).textContent = q ? `${q} more stuck behind` : ''; });
  const [a, b] = roads, d = b.through - a.through, t = clock(a.time), s = Math.abs(d) <= Math.max(3, a.through * 0.03) ? `Same traffic, same signal. After ${t}, no real difference.` : `Same traffic, same signal. After ${t}, ${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} got through by adjusting.`; $('lead').textContent = s; if (say) $('heard').textContent = `Lanes: ${a.through} through, ${Math.round(wait(a))} seconds average wait. Adjusting: ${b.through} through, ${Math.round(wait(b))} seconds. ${s}`;
}
function frame(t) { raf = 0; if (!on || away) return; debt += last ? Math.min(0.1, (t - last) / 1000) * FAST : 0; last = t; while (debt >= STEP) { debt -= STEP; tick(); } paint(); if (t > due) { due = t + 300; tell(); honk(); } raf = requestAnimationFrame(frame); }
function go(v) { on = v; $('run').textContent = v ? 'Pause' : calm && roads[0].time < 46 ? 'Start' : 'Go on'; last = 0; if (v && !raf) raf = requestAnimationFrame(frame); if (!v) { paint(); tell(true); } }

$('run').onclick = () => go(!on); $('again').onclick = () => { seed++; deal(); };
form.addEventListener('submit', (e) => e.preventDefault()); form.elements.flow.oninput = busy; function busy() { form.elements.flow.setAttribute('aria-valuetext', `${form.elements.flow.value} vehicles an hour`); }
form.addEventListener('change', deal);
/** The cow sits in the same place on both roads, if nobody is standing there. */
function herd(x, y) { cowAt = x === null ? null : [x, y]; const ok = roads.map((r) => r.sit(x, y)); if (ok.includes(false)) { roads.forEach((r) => r.sit(null)); cowAt = null; } $('cow').setAttribute('aria-pressed', !!cowAt); paint(); return !!cowAt; }
$('cow').onclick = () => { if (cowAt) { herd(null); return; } for (let i = 0; i < 60; i++) { const f = fits[0], reach = Math.min(40, f ? f.long - f.ahead - 6 : 20); if (herd(-8 - Math.random() * (reach - 8), 1.5 + Math.random() * 7.5)) return; } $('heard').textContent = 'No room for a cow just now.'; };
cvs.forEach((c, i) => { c.onclick = (e) => { const r = c.getBoundingClientRect(), k = c.width / r.width, [x, y] = spot(fits[i], (e.clientX - r.left) * k, (e.clientY - r.top) * k); if (cowAt && Math.abs(x - cowAt[0]) < 2.5 && Math.abs(y - cowAt[1]) < 1.5) herd(null); else if (x < -3 && y > 0.6 && y < 9.9 && !herd(x, y)) $('heard').textContent = 'Somebody is standing there.'; }; });

// horns: whoever is stuck while the light is green
let ctx = null; function honk() { if (!ctx || ctx.state !== 'running') return; roads.forEach((r, i) => { if (!r.green) return; const stuck = r.cars.filter((c) => c.v < 1 && c.x < -2 && c.x > -60); if (!stuck.length || Math.random() > 0.12 + stuck.length * 0.015) return; const c = stuck[Math.floor(Math.random() * stuck.length)], [f, s] = { bike: [520, 0.12], auto: [410, 0.2], car: [350, 0.26], bus: [215, 0.5] }[c.kind], t = ctx.currentTime + Math.random() * 0.2, g = ctx.createGain(), p = ctx.createStereoPanner(), low = ctx.createBiquadFilter(); low.frequency.value = 1700; p.pan.value = i ? 0.5 : -0.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.015); g.gain.setValueAtTime(0.045, t + s); g.gain.linearRampToValueAtTime(0, t + s + 0.05); for (const m of [1, 1.26]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * m * (0.95 + c.place * 0.1); o.connect(low); o.start(t); o.stop(t + s + 0.1); } low.connect(g).connect(p).connect(ctx.destination); }); }
$('horn').onclick = async () => { if (ctx) { ctx.close().catch(() => {}); ctx = null; } else { const A = window.AudioContext || window.webkitAudioContext; if (A) { ctx = new A(); await ctx.resume().catch(() => {}); } } $('horn').setAttribute('aria-pressed', !!ctx); };

$('table').innerHTML = RESULTS.map(([n, a, b, c, d]) => `<tr><td>${n}</td><td>${a.toLocaleString('en-IN')}</td><td>${b} s</td><td>${c.toLocaleString('en-IN')}</td><td>${d} s</td></tr>`).join('');
busy(); deal(); size(); new ResizeObserver(size).observe(cvs[0]); new IntersectionObserver(([e]) => { away = !e.isIntersecting; last = 0; if (!away && on && !raf) raf = requestAnimationFrame(frame); }).observe(document.querySelector('.roads')); document.addEventListener('visibilitychange', () => { last = 0; if (ctx && !document.hidden) ctx.resume().catch(() => {}); }); document.fonts.ready.then(paint); go(on);
