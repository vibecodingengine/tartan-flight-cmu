# Tartan Flight

[Play in your browser](https://tartan-flight-cmu.vercel.app/) · [简体中文](README.zh-CN.md)

A sunset flight through a stylized Carnegie Mellon campus. Launch from Hunt Library, choose three of eleven rings, and land on the roof of Hamerschlag Tower. An extra ring shaves three seconds off your time. Is the detour worth it?

## Rebuild it with one prompt

Open the [one-shot prompt](PROMPT.md), copy the entire code block, and paste it into a coding agent in an empty folder. The prompt includes the course coordinates, flight rules, artwork sources and playtests.

## Fly

| Action | Keyboard |
|---|---|
| Accelerate and turn | W and A / D, or arrow keys |
| Brake | S or ↓ |
| Climb or dive | Space or Shift |
| Pin a destination | M |
| Pause or restart | Escape or R |

On touchscreens, hold **Go** and use the other buttons to steer and change altitude. Switch between English and Chinese during a flight. Your language, best time and discoveries stay in your browser.

For a first run, follow CFA Lawn, The Fence and The Mall. Climb above the tower, center yourself over the gold pad, then hold brake and release climb and dive. Touch down within 5 m of the center with a forward speed of at most 6 m/s and a descent rate of at most 5 m/s. Gold takes 25 seconds or less, silver 40 seconds or less.

## Run and test

Serve the static files over HTTP on a machine with a WebGL 2 browser. Three.js and all textures are included. No package install, API key or build step is required.

```sh
python3 -m http.server 8080 --directory dist
```

Open the server's address on port 8080. To deploy on a static host, publish the contents of `dist/` at the site root.

```sh
node test-flight.mjs
```

Use Node.js 22.18+ for the flight tests. They exercise steering, takeoff, landing limits, the locked tower and two complete routes.

## Change the course

- [pilot.js](dist/pilot.js) defines rings, collision volumes, flight physics and scoring. Coordinates are in game metres. East is +X, up is +Y and south is +Z.
- [campus.js](dist/campus.js) builds the campus. Keep its building footprints in sync with the collision volumes.
- [courier.js](dist/courier.js) builds and animates the pilot.
- [game.js](dist/game.js) handles input, the camera, sound, navigation and bilingual feedback. Static labels and styles live in [index.html](dist/index.html) and [game.css](dist/game.css).

## Credits and license

Original code and project assets are released under the [MIT License](LICENSE). The bundled [Three.js](https://threejs.org/) r187 files retain their [MIT notice](dist/vendor/THREE-LICENSE.txt). The nine WebP textures were generated for this game with OpenAI image generation.

Campus references include the [CMU campus map](https://www.cmu.edu/sites/default/files/cmu-visit-site-files/2025-08/campus-map.pdf), [self-guided tour](https://www.cmu.edu/visit/campus-tours/self-guided-campus-tour) and [Pausch Bridge](https://www.cs.cmu.edu/~PauschBridge/).
