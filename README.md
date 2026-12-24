# Swalpa adjust

The same bikes, autos, cars and buses reach the same signal on two roads. On one, everybody keeps a lane. On the other, everybody takes any gap they fit in.

**[Watch it](https://tringytrongy.github.io/swalpa-adjust/)**

![Two roads seen from above at a red light. On the left a bike waits in line like a car. On the right bikes fill the gaps between cars.](media/swalpa-adjust.gif)

"Swalpa adjust maadi" is what Bangalore says when there is not enough room: adjust a little, please. I wanted to see what it is worth at a red light.

## What it says

Twenty minutes on each road, ten different streams of traffic, averages:

| Traffic | Lanes: through | wait | Adjusting: through | wait |
|---|---|---|---|---|
| Mostly bikes, 3,000 an hour | 978 | 14 s | 978 | 13 s |
| Mostly bikes, 6,000 an hour | 1,664 | 118 s | 1,941 | 16 s |
| Mostly cars, 6,000 an hour | 1,454 | 219 s | 1,797 | 69 s |
| Many buses, 6,000 an hour | 1,161 | 426 s | 1,292 | 322 s |
| Mostly bikes, 4,500 an hour, one cow | 1,413 | 44 s | 1,445 | 19 s |

"Through" is how many crossed the line in the twenty minutes. "Wait" is the average for everybody who arrived in them, however long it took.

On a quiet road it hardly matters. On a full one, adjusting gets more through, and every kind of vehicle waits less. I expected the buses to pay for it. In this model they do not.

`node bench.mjs` runs it again and prints the spread and the wait by kind of vehicle.

## How it drives

- The road is 10.5 m wide, with a signal that is green for 25 seconds in every 60.
- Every driver goes as fast as they can while still being able to stop behind whatever is ahead. They need more room at the side when they go faster.
- Both roads use the same rules and the same patience. The only difference is where a driver may go.
- When something slows them down they look for a better place. On one road that means the next lane. On the other it means any gap up to 3 metres away.
- Nobody moves sideways if it would touch somebody or cut up somebody coming from behind.

## Limits

- It is a toy. It has not been fitted to any real road, so please do not use it to argue with a policeman.
- Every driver sees everything and leaves room to brake. Real gaps are smaller, and real people get hurt in them. The model says nothing about safety.
- No people crossing, no turns, no potholes, nobody on the wrong side.
- The lane road gives a bike a lane as wide as a bus. A road with a bike lane would be a fairer rival. I have not built it.
- With a cow in the way, some drivers on the lane road get caught between two lanes while they wait to move over.
- Not tested yet on a real phone or with a screen reader.

## Tests

`npm test` runs 11 checks: nobody touches, nobody leaves the road, nobody runs the red light after its first two seconds, both roads get the same traffic, nobody disappears, and a cow can sit down in moving traffic without being hit or jamming the road for good. That one failed at first: drivers who had "stopped" were still doing a millionth of a metre a second, so everybody politely waited for them, for ever.

## Run it

`npm start`, then open http://localhost:4184. No build step and nothing to install.

Lettering: Baloo Tamma 2 (SIL Open Font License, in `fonts/`). Code: MIT. Built with Claude Code.
