# NWBU EP.01 — stage s68_1: S06 "NOTHING LEFT" (96.60–120.60 s, Muted Grey) + S08 "ONE MORE CHANCE" (142.60–164.60 s, Soft Warm)

Shot plan approved by the user on 2026-11-27 (questions 1–8 all answered "ก"). Cuts sit in the middle of silences (checked against `cue_table_nwbu_ep01_v1.md`), push-in 6.5 % per shot, 0.3 s dissolve (engine `cutHalf7`, unchanged). No music, SFX or on-screen text. Same method as stage s34_1: the copy `no_way_but_up/engine/stranded_export_template.html` is patched in memory; `episode_config.json` is not touched.

## Files (all new)
| file | what |
|---|---|
| `build_s68_stage1.py` | Same anchors as `build_s34_stage1.py`; differs in SHOTS (black 0–96.6, S06 8 shots, black 120.6–142.6, S08 7 shots, black 164.6–end), LOOKS (Muted Grey for S06, Soft Warm for S08, switch on the black gap), module list (Natee only). `BUILT_SCENES` is left at the engine value. Refuses to overwrite. |
| `src/s06_s08.js` | Scene code: rented room background (cached, modes `rain` / `morning`, reusable for S09), rain streaks on the window, door, cabinet, bed, desk set, staging, expressions, mouths, camera per shot. |
| `nwbu_ep01_s68_stage1.html` | Stage page (6.3 MB, narration embedded for the mouth envelope only). |
| `qa/render_s68.js` | `frames` / `bench` / `video` / `zoom` (copy of `render_s34.js`; pass t0 t1). `Q=farkb=x,y` = test override for report item 4 only. |
| `qa/qa_s68_mouth.js` + `qa/qa_s68_stage1_report.json` | Mouth-vs-cue numbers, every frame of S06 and S08. |
| `qa/joint_sheets_s68.py` | 3x joint crops (Natee only). |
| `qa/s68_stage1_bench_S06_rs1.json`, `..._S08_rs1.json` | ms per frame at 720x1280. |
| `frames/s68_stage1/*.png` | Stills (720x1280). |
| `frames/s68_stage1_joints/` | 3x joint sheets: 98.60 walkBox, 100.30 box down, 107.80 phone at chest, 110.20 phone at ear, 143.50 seated, 147.50 typing, 157.50 mouse. `farkb_test/` = item 4 test (far hand on the keys), not used in the previews. |
| `preview/nwbu_ep01_s68_stage1_S06_silent.mp4`, `..._S08_silent.mp4` | 24.0 s / 22.0 s, 1080x1920, 30 fps, no sound (time 0 = 96.6 / 142.6 s of the episode). |
| `preview/nwbu_ep01_s68_stage1_S06_voice.mp4`, `..._S08_voice.mp4` | Same picture + the matching range of the existing `nwbu_ep01_narration_v1.mp3` (ffmpeg mux only). |

Untouched: AudioContext clock, captions drawing, export, `renderShots`/dissolve, grade code. Character is the locked NATEE6B (v6b) with NATEE_PROPS6B (box, phone, chair, desk, laptop, mouse), drawn as-is.

## Shots (as approved)
S06: 1 96.60–99.20 · 2 99.20–101.80 · 3 101.80–104.40 · 4 104.40–106.80 · 5 106.80–109.20 · 6 109.20–111.60 · 7 111.60–115.07 · 8 115.07–120.60.
S08: 1 142.60–145.20 · 2 145.20–148.00 · 3 148.00–150.40 · 4 150.40–155.48 · 5 155.48–159.95 · 6 159.95–162.20 · 7 162.20–164.60.
SFX points are in the SHOTS names of the stage page: SFX-15 box down 100.60, SFX-18 notification 107.40, SFX-16 ring ~109.8, SFX-17 hang up 110.95, SFX-23 lid 145.75, SFX-24 typing 146.8–152.4, SFX-25 click 160.85–161.05, SFX-26 check mark 162.50.

## Numbers
- **Mouths** (qa_s68_mouth.js, 1380 frames): mouth open outside Natee's own cues = **0 frames**. Keys used inside cues: ah 152, oh 33, ou 36; `ee` is never used.
- **ms/frame at 720x1280 (rs 1), once per scene** (renderAt + 1 px getImageData, headless Chromium, cloud CPU, includes the grade):
  - S06 (720 frames): avg 31.1, p95 44.1, max 84.0, 119/720 over 33 ms.
  - S08 (660 frames): avg 29.4, p95 40.4, max 80.4, 116/660 over 33 ms.
  - Per-shot figures are in the two JSON files (max values are the first frame of each scene, when the background cache is built).

## Room (new location, reusable for S09)
Back wall: door far left (x 24–128), shoe cabinet beside it (top at hand height), single bed, window with the desk under it (right). World is wider than one frame (x −120…1000); S06 shot 1 frames the door side, S08 shot 1 frames the desk side. `buildBG('rain' | 'morning')` caches one mode at a time; rain streaks are drawn per frame inside the window only. The desk, chair and laptop are the module props at seat x 610 (S06: drawn on their own, laptop closed; S08: drawn as Natee's props, as in S01). The box stays on the cabinet in S08.

## Staging choices (not in the approved shot text)
- S06: Natee comes in from the door side (cut by the door frame like S03), walks with the module walkBox pose, stops at x 205, puts the box on the cabinet (100.60), walks to the middle (looks round), walks to the window, stands facing right (3/4) for the rest of the scene. The door stays ajar.
- S06 shot 5: the phone is drawn **over** the hand (props `top`) so its screen faces the viewer; with the module order (phone under the grip hand) the screen was covered. Notification = card with a house icon + two blank bars, slides in at 107.40.
- S08: seated at the desk from the first frame. Typing = the S01 set-up (laptop 38 units forward, near wrist [70,−150], far hand on the lap). Lid: near hand goes to the lid edge 145.35–145.75 and lifts it to 146.15; the lid finishes opening on its own (to 146.55) while the hand goes to the keys.
- Screen content (S08 shots 2–7): blank page bars + a green blank button; after the click a green circle with a white check mark (no text).
- Faces: S06 exhausted → sadStill → hesitate (phone) → sadStill → exhausted (N12) → sadStill (N13). S08 hesitate → neutral → doubt (N16) → hesitate → resolute (N17).

## Stills and zooms checked (what I saw, no fixes made)
Stills: `frames/s68_stage1/` at 97.8, 99.4, 100.3, 100.9, 102.6, 103.9, 105.2, 106.3, 107.3, 107.8, 110.2, 111.3, 113.0, 116.5, 119.5, 143.5, 145.6, 146.2, 147.5, 149.0, 152.0, 154.5, 156.5, 158.0, 160.95, 163.5.
Joint sheets (3x): no seam lines seen at shoulder, elbow, wrist, hip, knee or ankle in 98.60, 100.30, 110.20, 147.50, 157.50. Ankles are outside the frame in 110.20 (black crops).

Findings (reported, not fixed):
1. **Seated far hand (S08, every seated frame)**: a small skin-coloured fingertip shows under the near thigh, beside the near shin (seen at 143.50, 147.50, 157.50 in `full_N_*.png`). The far hand target is the module's sitChair far wrist, unchanged.
2. **Item 4 — far hand on the keyboard** (`farkb_test/`, far wrist target [88,−150] at 147.50): the far hand gets to the front edge of the keyboard, but it stands upright (fingers pointing up, palm toward the camera) in front of the laptop, under the near hand; it does not lie flat on the keys, and the far forearm comes up from below the desk edge. So: position reachable, hand shape not on the keys. Previews keep the one-hand typing.
3. **Module mouse pose reach**: the pose asks for the near wrist at [96,−154]; the rig stops at [64.6,−157.7]. With the prop at its module place (centre 96) the hand would not touch it, so the mouse is drawn at centre 72.6 (under the hand). It overlaps the laptop's front-left corner; under the hand it is mostly hidden (157.50 sheet).
4. **Box down (100.30–100.60)**: the near arm's reach sets the cabinet top (box bottom at the near wrist, 166.5 units up). The far wrist ends 14 units lower than the near one, so at the release the far hand sits below the box bottom, over the cabinet top line.
5. **Phone at the ear (110.20)**: with the module phone pose the phone is mostly hidden behind the hand at the jaw.
6. **Lid opening**: the near hand cannot follow the lid edge up (reach); it lets go at 146.15 and the lid finishes alone.
7. **S08 shot 6 (mouse insert)**: Natee's face is cut by the top edge of the frame (left half visible).

## Not done
No music/SFX, no on-screen text, S07 and S09 not built (black in this page), no end card. Walk speed, foot contact, the lid motion, and the look of the inserts are not judged here; they are for the user's preview.
