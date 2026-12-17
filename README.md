# 🖼️ WebXR Gallery

A virtual art gallery you can walk around in a VR headset or in your desktop browser, built with **Three.js** and **WebXR**.

**🔗 Live demo:** https://qaqa7566.github.io/webxr-gallery/

![Desktop view of the gallery](docs/screenshot.png)

## Features

- 🏛️ A 10 × 12 m gallery room with framed artworks and title plaques
- 🥽 **VR mode** (Meta Quest and other WebXR headsets)
  - Point the laser at the floor and press the trigger to **teleport**
  - Flick the thumbstick left/right to **snap turn** 45°
  - Point at an object on a pedestal and hold the trigger to **grab** it
- 🖱️ **Desktop mode**: WASD to move, mouse to look around
- No image files needed: the textures are drawn in code with `<canvas>`

## Tech stack

- [Three.js](https://threejs.org/) for 3D rendering
- [WebXR Device API](https://immersiveweb.dev/) for VR
- [Vite](https://vite.dev/) for the dev server and build
- GitHub Actions + GitHub Pages for deployment

## Run it locally

```bash
npm install
npm run dev
```

Open the `https://localhost:5173/webxr-gallery/` link it prints. Your browser will warn about the certificate; that's expected for local HTTPS, so click through.

**Testing VR without a headset:** install the [Immersive Web Emulator](https://chromewebstore.google.com/search/Immersive%20Web%20Emulator) Chrome extension.

**Testing on a Quest:** connect it to the same Wi-Fi as your computer and open the `Network:` URL that `npm run dev` prints.

## Benchmark

Add `?benchmark` to the URL (for example `https://qaqa7566.github.io/webxr-gallery/?benchmark`). The camera flies one fixed lap around the room for 10 seconds (after a 1 s warm-up), so every run renders the same frames. Results appear on screen, in the browser console (`BENCHMARK_RESULT {...}`), and in `window.__benchmark`. Add `&seconds=20` for a longer run.

**What it measures**

| Metric | Meaning |
|---|---|
| Load time | Page start → first frame drawn |
| Display FPS | Real frames per second (capped by the screen's refresh rate) |
| Frame cost (median / p95 / p99) | Time to draw one full frame, including waiting for the GPU. Not capped by refresh rate, so it shows headroom |
| Max FPS (est.) | 1000 ÷ median frame cost |
| Frames within 72 Hz / 90 Hz budget | Share of frames that finish in ≤ 13.9 ms / ≤ 11.1 ms (what a Quest needs to stay smooth) |
| Draw calls, triangles, textures | Scene complexity per frame |

**Scene and build size** (same on every device)

| | Value |
|---|---|
| Draw calls per frame | 23 |
| Triangles per frame | 3,416 |
| Textures | 7 (all drawn in code, 0 image downloads) |
| JS bundle | 646 kB (164 kB gzipped) |

**Results**

| Device | GPU | Resolution | Load time | Display FPS | Frame cost median / p95 | Max FPS (est.) | ≤ 13.9 ms |
|---|---|---|---|---|---|---|---|
| Cloud VM, software rendering (worst case, no GPU) | llvmpipe (CPU) | 1280×720 | 257–626 ms | 14.1 | 65.0 / 77.9 ms | 15 | 0% |
| MacBook Pro, Chrome-based browser | Apple M5 Pro (Metal) | 2048×1536 | 125–133 ms (1,395 ms first visit) | 35–41* | **3.6 / 4.5 ms** | **278** | **100%** |
| Meta Quest | _to measure_ | | | | | | |

Each row is the average of 3 runs. The software-rendering row is a floor, not a real-world number: it runs with no GPU at all on 2 CPU cores.

\*The Mac run happened in a background browser window, which throttles how often frames are shown, so display FPS there doesn't mean much. Frame cost is the useful number: at 3.6 ms per frame (4.5 ms p95), the scene uses about a third of a Quest's 13.9 ms budget on a laptop GPU.

## Project structure

```
src/
  main.js      – renderer, camera, VR controllers, teleport, grabbing, desktop controls
  room.js      – floor, walls, lights
  exhibits.js  – artworks and pedestal objects (edit ARTWORKS to make it yours!)
  benchmark.js – ?benchmark mode: fixed camera path + performance numbers
```

## Roadmap

- [x] Phase 1 – Build the room
- [x] Phase 2 – VR mode, teleport, snap turn
- [x] Phase 3 – Grab objects (basic)
- [ ] Phase 3 – Info panels when pointing at an artwork
- [ ] Phase 3 – Hand tracking
- [ ] Phase 4 – Real artworks / 3D models, sound, loading screen
- [x] Phase 4 – Benchmark mode (`?benchmark`)
- [ ] Phase 4 – Performance check on Quest (aim for 72+ FPS)

## What I learned

<!-- Write 3–5 honest points here as you build: problems you hit and how you solved them. -->

## Credits

<!-- List every 3D model, image and sound you add, with its author and license. -->
