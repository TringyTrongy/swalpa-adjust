import { Road, arrivals, MIXES, STEP, CYCLE, GREEN } from './road.js';
import { fit, spot, scene } from './paint.js';
import { RESULTS } from './results.js';

const $ = (id) => document.getElementById(id), form = $('desk'), cvs = [$('r0'), $('r1')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, FAST = 3, AHEAD = 5;
let roads, next, coming, fits = [null, null], on = !calm, raf = 0, last = 0, debt = 0, due = 0, away = false, cowAt = null, want = null, seed = 5, told = 0;
/** Both roads start two signals in, just as the light turns red. */
function deal() { const mix = MIXES[form.elements.mix.value], flow = +form.elements.flow.value; next = ((a) => () => a(mix, flow))(arrivals(seed)); coming = next(); roads = [new Road(true), new Road(false)]; if (cowAt) for (const r of roads) r.sit(...cowAt); told = 0; debt = 0; skip(2 * CYCLE + GREEN + 3); }
function skip(secs) { for (let t = 0; t < secs; t += STEP) tick(); tell(); $('heard').textContent = said(); paint(); }
function tick() { const r = roads[0]; while (coming.at <= r.time + AHEAD) { roads.forEach((x) => x.add(coming)); coming = next(); } for (const x of roads) x.step(); if (want) seat(); const n = Math.floor((r.time - GREEN - 3) / CYCLE) + 1; if (n > told) { told = n; verdict(); } }
function size() { const k = Math.min(devicePixelRatio || 1, 2); cvs.forEach((c, i) => { const r = c.getBoundingClientRect(); if (!r.width || !r.height) return; const W = Math.round(r.width * k), H = Math.round(r.height * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } fits[i] = fit(W, H); }); paint(); }
function paint() { cvs.forEach((c, i) => fits[i] && scene(c, fits[i], roads[i], debt / STEP, i === 1)); }
const wait = (r) => (r.through ? r.delay / r.through : 0); let gap = 0;
/** The comparison only changes when a green light has just ended, so it does not swing with the signal. */
function verdict() { const [a, b] = roads, d = b.through - a.through, same = Math.abs(d) <= Math.max(3, a.through * 0.03), lights = `${told} green light${told === 1 ? '' : 's'}`; gap = same ? 0 : d; $('big').textContent = same ? 'No real difference' : `${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'}`; $('rest').textContent = same ? ` after ${lights}.` : ` got through by adjusting, after ${lights}.`; if (told % 3 === 0) $('heard').textContent = said(); }
const said = () => `${$('big').textContent}${$('rest').textContent} Keeping lanes: ${roads[0].through} through, ${roads[0].behind} still behind the line. Adjusting: ${roads[1].through} through, ${roads[1].behind} still behind.`;
function tell() { roads.forEach((r, i) => { $(`n${i}`).textContent = r.through; $(`w${i}`).textContent = Math.round(wait(r)); $(`q${i}`).textContent = r.behind; }); }
function frame(t) { raf = 0; if (!on || away) return; debt += last ? Math.min(0.1, (t - last) / 1000) * FAST : 0; last = t; while (debt >= STEP) { debt -= STEP; tick(); } paint(); if (t > due) { due = t + 300; tell(); honk(); } raf = requestAnimationFrame(frame); }
function go(v) { on = v; $('run').textContent = v ? 'Pause' : 'Go on'; last = 0; if (v && !raf) raf = requestAnimationFrame(frame); if (!v) { paint(); tell(); $('heard').textContent = said(); } }

$('run').onclick = () => go(!on); $('again').onclick = () => { seed++; deal(); };
form.addEventListener('submit', (e) => e.preventDefault()); form.elements.flow.oninput = busy; function busy() { form.elements.flow.setAttribute('aria-valuetext', `${form.elements.flow.value} vehicles an hour`); $('rate').textContent = `${(+form.elements.flow.value).toLocaleString('en-IN')} an hour`; }
form.addEventListener('change', deal);
/** The cow wants a place that is free on both roads. If there is none near by, it waits for one. */
function seat() { for (const [dx, dy] of [[0, 0], [0, 0.8], [0, -0.8], [-1.5, 0], [1.5, 0], [-3, 0.6], [3, -0.6], [0, 1.6], [0, -1.6], [-3, -1.4], [3, 1.4]]) { const x = Math.min(-5, want[0] + dx), y = Math.max(1, Math.min(9.5, want[1] + dy)); if (roads.every((r) => r.free(x, y))) { roads.forEach((r) => r.sit(x, y)); cowAt = [x, y]; want = null; cowSays(); paint(); return; } } }
function herd(x, y) { if (x === null) { cowAt = want = null; roads.forEach((r) => r.sit(null)); } else { want = [x, y]; seat(); } cowSays(); paint(); }
function cowSays() { $('cow').setAttribute('aria-pressed', !!(cowAt || want)); const s = want ? 'Cow…' : 'Cow'; if ($('cow').textContent !== s) $('cow').textContent = s; $('heard').textContent = want ? 'The cow is waiting for a gap.' : cowAt ? 'A cow has sat down on both roads.' : 'The cow has left.'; }
$('cow').onclick = () => { if (cowAt || want) herd(null); else { const f = fits[0], reach = Math.min(34, f ? f.long - f.ahead - 5 : 20); herd(-7 - Math.random() * (reach - 7), 2 + Math.random() * 6.5); } };
$('skip').onclick = () => skip(CYCLE);
cvs.forEach((c, i) => { c.onclick = (e) => { const r = c.getBoundingClientRect(), k = c.width / r.width, [x, y] = spot(fits[i], (e.clientX - r.left) * k, (e.clientY - r.top) * k); if (cowAt && Math.abs(x - cowAt[0]) < 2.5 && Math.abs(y - cowAt[1]) < 1.5) herd(null); else herd(x, y); }; });

// horns: whoever is stuck while the light is green
let ctx = null;
function toot(kind, place, side) { const [f, s] = { bike: [520, 0.12], auto: [410, 0.2], car: [350, 0.26], bus: [215, 0.5] }[kind], t = ctx.currentTime + Math.random() * 0.2, g = ctx.createGain(), p = ctx.createStereoPanner(), low = ctx.createBiquadFilter(); low.frequency.value = 1700; p.pan.value = side; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.015); g.gain.setValueAtTime(0.045, t + s); g.gain.linearRampToValueAtTime(0, t + s + 0.05); for (const m of [1, 1.26]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * m * (0.95 + place * 0.1); o.connect(low); o.start(t); o.stop(t + s + 0.1); } low.connect(g).connect(p).connect(ctx.destination); }
function honk() { if (!ctx || ctx.state !== 'running') return; roads.forEach((r, i) => { if (!r.green) return; const stuck = r.cars.filter((c) => c.v < 1 && c.x < -2 && c.x > -60); if (!stuck.length || Math.random() > 0.12 + stuck.length * 0.015) return; const c = stuck[Math.floor(Math.random() * stuck.length)]; toot(c.kind, c.place, i ? 0.5 : -0.5); }); }
$('horn').onclick = async () => { if (ctx) { ctx.close().catch(() => {}); ctx = null; } else { const A = window.AudioContext || window.webkitAudioContext; if (A) { ctx = new A(); await ctx.resume().catch(() => {}); toot('auto', 0.5, 0); } } $('horn').setAttribute('aria-pressed', ctx?.state === 'running'); };

$('table').innerHTML = RESULTS.map(([n, a, b, c, d]) => `<tr><th scope="row">${n}</th><td>${a.toLocaleString('en-IN')}</td><td>${b} s</td><td>${c.toLocaleString('en-IN')}</td><td>${d} s</td></tr>`).join('');
busy(); deal(); size(); const eye = new ResizeObserver(size); cvs.forEach((c) => eye.observe(c)); new IntersectionObserver(([e]) => { away = !e.isIntersecting; last = 0; if (!away && on && !raf) raf = requestAnimationFrame(frame); }).observe(document.querySelector('.roads')); document.addEventListener('visibilitychange', () => { last = 0; if (ctx && !document.hidden) ctx.resume().catch(() => {}); }); document.fonts.ready.then(paint); go(on);
