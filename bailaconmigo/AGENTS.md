# AGENTS.md — DanzaHolo

A browser-based dance teaching application that uses MediaPipe Pose for real-time body tracking and an animated holographic avatar to guide users through dance choreographies.

## Architecture

```
src/
├── routes/
│   ├── __root.tsx       # Root layout: fonts (Syne + DM Mono), global metadata
│   └── index.tsx        # Single page: landing + DanceSession rendered conditionally
├── components/
│   └── DanceSession.tsx # Main dance experience: camera + avatar + scoring
└── utils/
    ├── choreography.ts  # Dance keyframe data, pose interpolation
    └── audioEngine.ts   # Web Audio API drum machine (no external files)
```

## Key Design Decisions

### Single-route architecture
The app lives entirely on `/`. Selecting a dance style renders `DanceSession` in-place instead of navigating to a new route. This avoids route transitions that would interrupt camera streams and audio context.

### MediaPipe via CDN WASM
`@mediapipe/tasks-vision` is installed as an npm package but its WASM binary and the pose model are loaded from CDN at runtime (Google's GCS + jsDelivr). This keeps the build bundle small. `vite.config.ts` excludes the package from Vite's dep optimizer.

### Avatar is pure Canvas
The holographic avatar is drawn on a `<canvas>` using `requestAnimationFrame`. It's a stick figure with glow effects, scanlines, and a flicker. No 3D library is used. Each dance has `frames: PoseFrame[]` keyframes that are linearly interpolated.

### Copyright-free audio
Music is entirely synthesized via Web Audio API in `audioEngine.ts`. Kick, snare, hi-hat, and clave sounds are generated with oscillators and noise buffers using per-dance rhythm patterns. No external audio files.

### Pose scoring
MediaPipe landmark positions (0–1 normalized, 33 landmarks) are compared against the avatar's current interpolated pose. Only 13 key joints are compared. The camera feed is mirror-flipped (displayed with `scale(-1,1)`), so x coordinates from MediaPipe are also mirrored `(1 - mp.x)` before comparison.

## Choreography data format

Each dance in `choreographies` has:
- `frames: PoseFrame[]` — array of named joint positions normalized 0–1
- `frameDuration: number` — ms per frame (controls animation speed)
- `bpm` — used to set the drum pattern tempo
- `instructions: string[]` — cycling text hints for the user

`interpolatePose(a, b, t)` does linear interpolation between two frames.

## Styling conventions
- No Tailwind utility classes in this project (inline styles throughout)
- Color palette per dance: `choreo.color` (primary) + `choreo.accentColor`
- Fonts: `'Syne'` (display/headings), `'DM Mono'` (labels/mono), both from Google Fonts

## Adding a new dance style
1. Add an entry to `choreographies` in `src/utils/choreography.ts`
2. Add a rhythm pattern to `patterns` in `src/utils/audioEngine.ts`
3. Add icon and tag data to the `icons` and `tags` objects in `src/routes/index.tsx`
