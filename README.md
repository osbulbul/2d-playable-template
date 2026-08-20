# Playable Ad Template

> Responsive PixiJS template for building small size (sub 1MB) 2D playable ads with resize-safe animations, audio, and network-ready lifecycle hooks.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PixiJS](https://img.shields.io/badge/PixiJS-8-E91E63)](https://pixijs.com/)

## Overview
Playable Ad Template is a reusable template for creating interactive 2D playable ads with PixiJS, TypeScript, and Vite. It provides the basics commonly required by playable experiences—including responsive portrait and landscape layouts, scene management, asset loading, audio, animation cleanup, CTA handling, and network lifecycle hooks—without forcing for a specific structure.

The template is designed around live viewport changes. Animations use layout-aware progress values, so moving objects remain correctly positioned when the viewport is resized or rotated. Production builds are bundled into a single self-contained HTML file suitable for integration with common playable-ad networks.

## Features
- Responsive portrait and landscape layouts
- Live resize and orientation-change support
- Resize-safe animations based on current layout geometry
- High-quality rendering with device pixel ratio capped at `2`
- Layered PixiJS display structure for gameplay, effects, UI, tutorials, and overlays
- Scene lifecycle with predictable setup, resizing, and cleanup
- Scoped GSAP animation management
- Bundle-based asset loading with progress reporting
- Howler-based audio with mobile unlocking and mute controls
- Configurable CTA and vendor-neutral playable network bridge
- Automatic pause and resume when browser visibility changes
- Self-contained production build with embedded JavaScript, CSS, and imported assets
- Lightweight Vite and TypeScript development workflow

## Tech Stack
- [PixiJS](https://pixijs.com/) — 2D rendering, display objects, and pointer interaction
- [GSAP](https://gsap.com/) — timelines and resize-safe tween animation
- [Howler.js](https://howlerjs.com/) — cross-browser audio playback and mute control
- [TypeScript](https://www.typescriptlang.org/) — static typing and maintainable application structure
- [Vite](https://vite.dev/) — fast local development and optimized production builds
- [vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) — single-file HTML output for playable-ad delivery

## Quick Start
Install a recent LTS version of [Node.js](https://nodejs.org/). Node.js includes `npm`, which is used to install dependencies and run the project.

### Install the Project

Clone the repository, open its folder in a terminal, and install the dependencies:

```bash
npm install
```

### Start Development

Run the local development server:

```bash
npm run dev
```

Open the address shown in the terminal. Vite automatically refreshes the page when you save a file.

Resize the browser or use its mobile device emulator to test portrait and landscape layouts while developing.

### Understand the Basic Flow

The application starts in `src/main.ts`, which creates `PlayableApp`.

`PlayableApp` is responsible for:

- Starting PixiJS
- Loading assets
- Managing the viewport and layout
- Changing scenes
- Controlling audio
- Handling pause and resume
- Connecting CTA and network lifecycle events

Playable content lives in scenes under `src/scenes/`. Start by editing `GameScene.ts` to replace the example with your own gameplay.

### Add Image Assets

Place images under:

```text
src/assets/images/
```

Import each asset in `src/core/assets/AssetManifest.ts`:

```ts
import logoUrl from "../../assets/images/logo.webp";
```

Add it to the game asset bundle:

```ts
export const gameAssetBundle: AssetBundle = {
  id: "game",
  assets: [
    {
      alias: "logo",
      src: logoUrl,
    },
  ],
};
```

After loading, retrieve the texture through its PixiJS alias:

```ts
import { Assets, Sprite } from "pixi.js";

const logo = new Sprite(Assets.get("logo"));
```

Do not load assets using public paths such as `/assets/logo.webp`. Imported assets can be embedded into the final HTML build, while runtime file paths remain external.

### Add Audio Assets

Place audio files under:

```text
src/assets/audio/
```

Import them in `src/core/audio/AudioManifest.ts`:

```ts
import clickUrl from "../../assets/audio/click.mp3";
```

Add the sound definition:

```ts
export const audioManifest: readonly SoundDefinition[] = [
  {
    id: "click",
    src: clickUrl,
    volume: 0.8,
  },
];
```

Play sounds through `AudioManager` instead of creating Howler instances inside scenes. Browsers may delay audio until the first user interaction.

### Build Responsive Scenes

Every scene receives a `LayoutSnapshot` through its `resize()` method:

```ts
resize(layout: LayoutSnapshot): void {
  this.sprite.position.set(
    layout.viewportCenter.x,
    layout.viewportCenter.y,
  );

  this.sprite.scale.set(layout.contentScale);
}
```

Use `safeBounds` when positioning gameplay and UI that should remain visible:

```ts
const x =
  layout.safeBounds.x +
  layout.safeBounds.width * 0.5;

const y =
  layout.safeBounds.y +
  layout.safeBounds.height * 0.8;
```

Avoid storing fixed pixel destinations for animated objects. Store animation progress and calculate the current position from the latest layout:

```ts
const x =
  startX +
  (endX - startX) * progress;
```

This keeps animations correct when the viewport changes during a tween.

### Manage Animations

Create an `AnimationScope` when a scene starts:

```ts
this.animations = new AnimationScope();

this.animations.to(this.motion, {
  progress: 1,
  duration: 1,
  onUpdate: this.applyGeometry,
});
```

Destroy it when the scene exits:

```ts
this.animations?.destroy();
this.animations = null;
```

This prevents animations from continuing after their display objects have been removed.

### Configure the CTA

Set the destination URL in `src/app/AppConfig.ts`:

```ts
export const appConfig: AppConfig = {
  storeUrls: {
    ios: "https://apps.apple.com/app/your-app",
    android: "https://play.google.com/store/apps/details?id=your.app",
    fallback: "https://example.com/your-app",
  },
};
```

Replace the example with the real App Store or Google Play URL before delivery.

CTA clicks are routed through `NetworkBridge`. Avoid calling `window.open()` directly from scene code because ad networks often require their own redirect APIs.

### Create a Production Build

Run:

```bash
npm run build
```

The production output should contain:

```text
dist/
  index.html
```

JavaScript, CSS, and imported assets are embedded into this file.

Open `dist/index.html` directly and confirm that the playable works without the development server. Before delivery, test resizing, rotation, interactions, audio, CTA behavior, and the final file size.

The `dist` directory is generated output. Make source changes under `src/`, then build again instead of editing `dist/index.html` manually.

## License
This project is licensed under the [MIT License](LICENSE).
