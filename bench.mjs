/** Twenty minutes of traffic, ten different streams, both roads. Through: in the twenty minutes. Wait: everybody who arrived in them, however long it took. Prints the table in the README and writes src/results.js. */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { Road, arrivals, MIXES, STEP } from './src/road.js';
const ROWS = [['Mostly bikes, 3,000 an hour', 'bikes', 3000], ['Mostly bikes, 6,000 an hour', 'bikes', 6000], ['Mostly cars, 6,000 an hour', 'cars', 6000], ['Many buses, 6,000 an hour', 'buses', 6000], ['Mostly bikes, 4,500 an hour, one cow', 'bikes', 4500, true]];
function one([, name, flow, cow], lanes) {
  let n = 0, late = 0, bad = 0, all = 0; const by = {}, each = [];
  for (let s = 1; s <= 10; s++) { const next = arrivals(s * 7), r = new Road(lanes); if (cow) r.sit(-45, 5.25); let a = next(MIXES[name], flow); for (let i = 0; i < 1200 / STEP; i++) { while (a.at <= r.time + 5) { r.add(a); a = next(MIXES[name], flow); } r.step(); if (i % 20 === 0) bad += r.crashes(); } n += r.through; each.push(r.through); for (let i = 0; i < 9000 / STEP && r.behind; i++) r.step(); late += r.delay; all += r.through; for (const k in r.by) { (by[k] ??= [0, 0])[0] += r.by[k].n; by[k][1] += r.by[k].late; } }
  return { n: Math.round(n / 10), wait: Math.round(late / all), bad, each, by: Object.fromEntries(Object.entries(by).map(([k, [c, l]]) => [k, Math.round(l / c)])) };
}
if (process.send) process.once('message', ([i, lanes]) => process.send(one(ROWS[i], lanes), () => process.exit()));
else {
  const job = (i, lanes) => new Promise((ok) => { const c = fork(new URL(import.meta.url)); c.once('message', ok); c.send([i, lanes]); });
  const out = await Promise.all(ROWS.map((_, i) => Promise.all([job(i, true), job(i, false)])));
  out.forEach(([a, b], i) => { console.log(`\n${ROWS[i][0]}`); for (const [t, r] of [['lanes ', a], ['adjust', b]]) console.log(`  ${t} through ${r.n} (${Math.min(...r.each)} to ${Math.max(...r.each)}), wait ${r.wait} s, touching ${r.bad}, by kind ${JSON.stringify(r.by)}`); });
  writeFileSync(new URL('./src/results.js', import.meta.url), `/** Written by bench.mjs: name, lanes through, lanes wait, adjusting through, adjusting wait. */\nexport const RESULTS = ${JSON.stringify(out.map(([a, b], i) => [ROWS[i][0], a.n, a.wait, b.n, b.wait]), null, 1)};\n`);
}
