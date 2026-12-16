---
name: Rob Royson
description: Developer portfolio built around one scene. A four-layer stack under a real product screenshot, taken apart layer by layer as you scroll, then put back together as the first project.
colors:
  ground: "#0b0f2b"
  ink: "#ffffff"
  soft: "#d3d7ec"
  mute: "#a3aacb"
  web: "#ff8a57 on #4a1a0a"
  ai: "#b9a6ff on #21105c"
  backend: "#a9c8ff on #052263"
  cicd: "#9cebd0 on #033a2b"
typography:
  family: Mona Sans, one variable family
  headings: expanded width (118%), 650 to 700, tight tracking
  body: normal width
---

# Design

Tokens live in `src/app/globals.css`. Scene drawing lives in `src/components/stackScene.ts`; scroll wiring in `src/components/Stack.tsx`.

## The scene

- Six camera stops, one per `[data-stop]` element: hero, the four skill groups, the first project. Text scrolls normally; only the canvas is pinned. No scroll-jacking.
- Canvas 2D, orthographic projection, no libraries. It stops drawing when off screen.
- Plates follow the order of `skillGroups`, but their blocks are laid out by hand. Adding or renaming a skill means editing both `src/data/skills.ts` and `plates` in `stackScene.ts`.
- The top plate is the first project's capture. Its raised regions are pixel crops of `naba.jpg`, so a new capture needs new `crop(...)` values.
- The canvas is `aria-hidden`. Everything on it is also in the page text.
- Reduced motion: no load sequence, signals, or pointer tilt; the scene cuts between stops.

## Rules

- The scene is the one bold thing. Everything after it stays flat and quiet.
- Color means layer. `--ground` and `--hue` follow the layer in view; small stack marks on projects use the same hues.
- Square corners everywhere, like the plates. No cards, shadows, eyebrows or tag pills.
- Below 64rem the scene holds the top half of the screen and text passes beneath it. Tap targets are at least 44px.
