# Rebuild Tartan Flight with one prompt

Start in an empty folder with a coding agent that can write files, run commands and open a browser. Copy the whole block below in one go. The agent can reuse the original textures and Three.js library while writing the game itself from scratch.

```text
Build Tartan Flight, a playable third-person 3D flying game set on Carnegie Mellon's Pittsburgh campus at sunset. Finish the game in this session. Write the files, run it, playtest it, inspect screenshots, and fix problems you find. Make reasonable choices without waiting for me between steps.

The first ten seconds

Open behind a student in a crimson jacket, dark trousers, a small olive backpack and a trailing scarf. They stand on a narrow rooftop launch deck at Hunt Library. Show the edge, side rails, textured paving, red stripes and the lawn far below. Frame the first gold ring ahead. Start slightly off-center, then ease into a rear chase view over the first 1.3 seconds of movement.

Holding W should take me off the edge, arms out, gliding toward CFA Lawn. I can dive toward The Fence and bank left down The Mall, or turn east and climb over Fine Arts. Let me turn all the way around, miss a ring, brake, land and take off again. Never steer me toward a waypoint or finish the landing for me.

Rules

- Start the clock on the first movement input. Let me collect any three of eleven rings in any order to unlock the gold landing pad on Hamerschlag Tower. Keep the remaining rings available. Each extra ring subtracts 3 seconds from my time.
- Use luminous gold hoops with a 5 m radius. Count a ring once when the pilot's chest, 1 m above the feet, comes within 5 m of its center in 3D. Hide collected hoops, play a chime and show brief feedback.
- Require a touchdown within 5 m horizontally of the pad center, with forward speed at most 6 m/s and downward speed at most 5 m/s. Bounce on a hard landing and explain how to recover. Keep collected rings after a miss. Flying over the tower alone never wins.
- Award gold for adjusted times up to 25 s, silver up to 40 s, otherwise bronze. On success, turn the camera back toward campus and show elapsed time, bonus, final time, medal, personal best and a replay button.

Flight model and controls

- Use metres, seconds and fixed physics substeps of at most 1/120 s. Start at rest facing north. A/D turn left/right through 360 degrees. Even a quick tap must produce visible movement. Use physical key codes and buffer short taps for about 65 ms. Support arrow keys too.
- Target 6 m/s when turning alone, 10 running, 21 flying with W, 29 with W plus Shift. Accelerate at 14 m/s², coast down at 4 m/s² in air and brake with S at 38 m/s². Turn at 2.2 minus 0.035 times forward speed, in radians per second.
- Space launches and climbs at 10 m/s. Shift dives at 13 m/s. Otherwise glide down at 1.55 m/s, or 3 m/s while braking. Ease vertical speed toward target at 36 m/s². Cap altitude at 46 m. Standing still on a roof must leave me there.
- Stop at walls and let me climb over them. Allow landing on roofs and the ground. Let me fly under or over the bridge. Keep the chase camera outside buildings and tilt down over the landing pad.
- M opens the landmark guide, Escape pauses or resumes, R restarts. Clear held inputs on blur and pause. On phones support simultaneous touches for steering, acceleration, climb, dive and brake. Release controls on pointer cancellation.

Campus layout

Use (x, y, z) in game metres. East is +X, up is +Y, north is -Z. Start at (48, 16.4, 80). The deck spans x 46.45 to 49.55 and z 76 to 81.5. Put the main roof behind it. Set the tower pad center to (-109, 29.9, -13). Place these eleven ring centers exactly.

  CFA Lawn              ( 48, 16,  43)
  College of Fine Arts  ( 88, 27,  32)
  The Fence             ( 54,  6,   8)
  The Mall              (-10, 10, -13)
  Doherty Hall          (-53, 30, -38)
  Gates & Hillman       (-69, 36, -80)
  Pausch Bridge         (-16, 17, -80)
  Purnell Center        ( 19, 28, -80)
  Walking to the Sky    ( 53, 17, -64)
  Gesling Stadium       (155,  9, -56)
  Cohon Center          ( 89, 24, -56)

Keep The Cut open ahead of Hunt. Put the stadium east of Cohon, with an east-west football field, oval track and stands. Place the illuminated bridge at y 10 between the dark, staggered Gates and Hillman buildings and Purnell. Make the two roofs 26 and 20 m high. End walls and window mullions below each roof slab so only one surface reaches the landing plane. Check for flicker while moving the camera close to both roofs. Match collision heights to the visible roofs.

Art and interface

- Aim for warm cinematic light, long shadows, textured stone and metal, recognizable arches, the painted fence, tree-lined paths and a hazy skyline. Model the round Hamerschlag tower with columns and a flat landing roof. Animate a jointed pilot with a running stride, outstretched glide, banking, scarf movement and a landing crouch.
- Show a compact minimap with heading, timer, ring count, speed, altitude, target direction, distance and climb or descent guidance. Recommend a nearby uncollected ring until the tower unlocks. Let me pin another destination in the guide. Warn me to clear Cohon's roof when returning from the stadium.
- Support English and Simplified Chinese throughout, including warnings, touch controls and results. Default to browser language, allow switching mid-flight, and save language, discoveries and best time in localStorage. Include optional wind and chimes using Web Audio.

Build and assets

Use plain HTML, CSS and JavaScript modules with Three.js r187 and WebGL 2. Put the playable site in dist/ with index.html, game.css, game.js, pilot.js, campus.js and courier.js. Keep physics independent of the DOM. Bundle all assets locally. No backend, API keys or build step should be needed to play.

For a close visual match, fetch only the following assets from this pinned base URL, appending each relative path to it. Write your own application code.

https://raw.githubusercontent.com/vibecodingengine/tartan-flight-cmu/1fce896c691264ad08a540d143eba8f61d759a24/dist/

  sky.webp, hills.webp, grass.webp, tree.webp, sandstone.webp, metal.webp,
  hunt.webp, hall.webp, cfa.webp, vendor/three.module.js, vendor/three.core.js,
  vendor/THREE-LICENSE.txt

Preserve the original MIT notices, including the project LICENSE one directory above dist/. If assets are unavailable, use a local or npm copy of Three.js and generate original procedural textures for missing artwork. Use an import map for the local Three.js module. Instance repeated geometry, cache static shadows and cap pixel ratio on mobile.

Acceptance tests

1. Serve dist/ over HTTP and open it in a WebGL browser. Inspect desktop and portrait phone screenshots of the launch, a low pass, both bridge-side roofs and the finish. Fix blank textures, overlapping controls, camera clipping and flicker.
2. Write and run node test-flight.mjs. Verify idle behavior, short A/D taps, stepping off the deck, relaunch, a locked tower, a hard landing, one-time ring scoring and the time bonus.
3. Complete two runs using only movement inputs. First fly CFA Lawn, The Fence, The Mall and the tower. Then fly Fine Arts, Cohon, the stadium, Walking to the Sky, Purnell, Pausch Bridge, Gates & Hillman, Doherty and the tower. Do not teleport the pilot or set a win flag in these tests.
4. Test a language change during flight, multi-touch steering, pause, resume and replay. Include English and Chinese README files with controls and run instructions. Report the playable path, commands, actual test results and anything you could not verify.
```
