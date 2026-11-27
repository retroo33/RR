# Reusable modules in `stranded_export_template.html`

Line numbers refer to this template file. No code is copied here.

## Rig and legs
- `gaitFoot` (516): forward coordinate of the ankle for one leg, from its gait phase offset.
- `legIK` (524): two-bone leg IK returning thigh/shin angles; the knee bends forward only.
- `legsAt` (531): both legs at a given distance and time, foot-locked walking.
- `rig` (666): the single shared body rig used by every character.

## Hands
- `hand` (567): palm, four fingers and thumb with curl and wiggle.

## Expressions
- `exprMix` (566): blends two expression presets by a factor.
- `exprAtT` (2392): picks and blends the expression from a keyframe list at time t.

## Camera
- `cameraAt2` (2380): per-shot camera position and zoom at time t.
- `punchAt2` (2378): small zoom punch on caption cues.
- `dofParams2` (2379): rack-focus background blur amount.
- `shakeAmp2` (2372): camera shake amplitude, boosted around flashes.

## Light, fog, particles
- `lightPatch` (215): soft light patch or ground pool.
- `fog` (232): drifting fog layer computed from time.
- `saltMotes` (222): fixed-count floating particles computed from time.

## Characters
- `drawJack` (965), `drawDan` (1146), `drawNiran` (1580), `drawCrewUpgraded` (2079), `drawStranger` (2320).

## Data and audio
- `CAPTIONS_EMB` (87 placeholder, reader at 9247 as `CAP`): captions/cues data embedded as a global.
- Embedded audio globals (88-91): `RNS9_B64`, `FS9_B64`, `AMB9_B64`, `AUDIO_B64`. Decoded at roughly 8998, 9484, 9500, 9644.
- Export (9667-9678): `captureStream(30)` plus `MediaRecorder`, MP4 if supported, otherwise WebM.

## Rendering
- `render(t)` (9311), exposed as `window.renderAt` (9317): draws one frame at time t.
- Note: there is no function named `drawScene` in this file. Scene drawing happens inside `render`.

## Placeholders
Lines 87-91 are empty placeholders. `CAP.cues` is therefore undefined until a real `CAPTIONS_EMB` is put in, so the page throws at load until captions are supplied.
