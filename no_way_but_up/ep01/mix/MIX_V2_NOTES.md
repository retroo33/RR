# EP01 mix v2 + final mux — notes (numbers only; no listening judgement)

Run (from `no_way_but_up/`):
```
python3 ep01/mix/mix_ep01.py --config ep01/mix/mix_config_ep01_v2.json
cd ep01/build/final && python3 mux_final.py ../mix/nwbu_ep01_mix_v2.wav        # LOUDNORM on by default (--loudnorm off / LOUDNORM=off)
```
- SFX moved with `git mv` from `ep01/audio/` to `ep01/audio/sfx/` (27 files, md5 identical before/after). `tools/analyze_audio.py` lists `os.listdir(d)` of the folder it is given (non-recursive), so `sfx/` is not read by it; `build_audio.py` reads `S<scene>_*.mp3` only.
- v2 changes in `mix_ep01.py` (enabled by config keys `sfx_trim_head_dbfs=-50`, `sfx_hit_fade_s=0.04`; v1 config unchanged): leading silence below -50 dBFS trimmed, onset placed on the table time; HIT cut to its window and/or ending mid-sound gets a 40 ms fade-out; BED looped/trimmed with 0.15 s fades.
- SFX-05 time 40.0 = `src/s03_s04.js` `doorLeaf()` leaf starts moving (`ss(40.0,40.4)`); the leaf is already 0.55 open at 40.0, so this is the start of that motion, not a closed door.
- SFX-10 77.00 == M-04 cut_at 77.00 (checked in the script: `sfx10_matches_m04_cut`).
- Reports: `build/mix/nwbu_ep01_mix_v2_report.json`, `..._placement.md/json`.
