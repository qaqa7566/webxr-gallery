# 🖼️ WebXR Gallery

A virtual art gallery you can walk around in a VR headset or in your desktop browser, built with **Three.js** and **WebXR**.

**🔗 Live demo:** https://qaqa7566.github.io/webxr-gallery/

<!-- Add a GIF or screenshot here once you have one, e.g. ![demo](docs/demo.gif) -->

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

## Project structure

```
src/
  main.js      – renderer, camera, VR controllers, teleport, grabbing, desktop controls
  room.js      – floor, walls, lights
  exhibits.js  – artworks and pedestal objects (edit ARTWORKS to make it yours!)
```

## Roadmap

- [x] Phase 1 – Build the room
- [x] Phase 2 – VR mode, teleport, snap turn
- [x] Phase 3 – Grab objects (basic)
- [ ] Phase 3 – Info panels when pointing at an artwork
- [ ] Phase 3 – Hand tracking
- [ ] Phase 4 – Real artworks / 3D models, sound, loading screen
- [ ] Phase 4 – Performance check on Quest (aim for 72+ FPS)

## What I learned

<!-- Write 3–5 honest points here as you build: problems you hit and how you solved them. -->

## Credits

<!-- List every 3D model, image and sound you add, with its author and license. -->
