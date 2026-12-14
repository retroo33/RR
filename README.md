# Manhwa Shorts Engine — Base v0.1

Native HTML5 Canvas 2D / ES modules, 1080×1920 (9:16), target 60 fps. No npm or build step.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in Chrome or Edge. Do not open index.html via file:// because ES modules and fetch require HTTP. Press Play / Replay or Export WebM. Keep the tab visible while recording.

## GitHub Pages

Extract the ZIP and copy its contents into the repository root. Commit all eight files (including the hidden .gitkeep), push to main, then Settings → Pages → Deploy from a branch → main → / (root). All module and audio paths are relative, compatible with project Pages URLs.

## Files

- `index.html`: canvas, master audio-clock playback, controls, MediaRecorder export.
- `engine/camera.js`: directional trauma, decay, zoom, Dutch angle.
- `engine/vfx.js`: deterministic speed lines, glowing eye, aura, three-frame monochrome impact.
- `engine/audio.js`: Web Audio decoding, gain mix, synced playback, recording audio bus.
- `cast/characters.js`: provisional original NOX/VEX polygon rigs and frozen palettes; retain geometry and colors across future episodes unless explicitly changed.
- `episodes/ep01/script.js`: test timeline, 300 logical frames.
- `episodes/ep01/audio/.gitkeep`: keeps the initially empty audio directory tracked.

## Test timeline

| Time | Action |
| --- | --- |
| 0–1.5s | Mid-action clash pose, directional shake, tilted camera and speed lines |
| 1.5–3s | Tight eye close-up, aura and Thai subtitle |
| 3–3.5s | Dash, attack pose and translucent smear |
| 3.5s | Frames 210–212: white/black/white impact and three-frame hitstop |
| 3.55–4.75s | Recoil and trauma decay |
| 4.75–5s | Fade to black |

## Audio and export

Place `bgm.mp3`, `vo.mp3`, `sfx.mp3` inside `episodes/ep01/audio/`. Export each track from the same zero-time origin (include leading silence as needed). Missing tracks are nonfatal; the base is silent without MP3s. Master clock is AudioContext.currentTime. MediaRecorder combines the canvas stream (requested 60fps) with the mixed audio stream, producing WebM VP9/Opus or VP8/Opus when supported. This is real-time recording, not offline frame-exact encoding: slower devices or background tabs may drop frames, including impact frames. Thai subtitles use available system fonts. This is a technical rig test rather than finished anime artwork. No assets or MP3s included. Avoid repeated viewing if sensitive to high-contrast flashes.
