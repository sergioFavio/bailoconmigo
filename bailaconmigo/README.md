# DanzaHolo — Aprende a Bailar con IA

An interactive dance-teaching web application that uses MediaPipe pose detection and a holographic avatar to guide users through salsa, merengue, cumbia, and disco choreographies in real time.

## What it does

- **Dance style selection**: Choose from four Latin and retro dance genres
- **Holographic avatar**: An animated stick-figure hologram shows the choreography step by step
- **Live pose detection**: MediaPipe Pose runs in the browser to detect your body landmarks via webcam
- **Real-time scoring**: Your pose is compared to the avatar's current position and scored 0–100
- **Synthesized audio**: Web Audio API generates copyright-free rhythmic drum patterns for each style (no external music files required)

## Key technologies

| Technology | Purpose |
|---|---|
| TanStack Start + React 19 | Framework and routing |
| `@mediapipe/tasks-vision` | In-browser pose landmark detection (lite model via CDN) |
| Web Audio API | Synthesized drum machine for rhythm accompaniment |
| HTML5 Canvas | Avatar hologram rendering + video + skeleton overlay |
| Tailwind CSS 4 | Utility styles |
| Netlify | Hosting and build pipeline |

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Grant camera permission when prompted.

> **Note**: MediaPipe downloads the pose model (~3MB) from Google's CDN on first use. Ensure you have an internet connection.

## Browser requirements

- Camera/microphone API support (Chrome, Firefox, Edge, Safari 15+)
- WebGL for GPU-accelerated pose inference
- Web Audio API for the drum machine
