#!/usr/bin/env python3
"""NWBU EP.01 — mux the final audio mix onto the picture master (NOT run yet; picture_v1.mp4 is never modified).
  python3 mux_final.py <mix.wav|mix.mp3>                 -> nwbu_ep01_final_v1.mp4  (film grade B-soft (no grain) + fade-out to black at 183.3, video x264 crf 18 veryfast yuv420p, AAC 192k)
  python3 mux_final.py <mix> --grade off                 -> same but the picture is stream-copied (no grade, no fade, no re-encode)
  GRAIN=on python3 mux_final.py <mix>  (or --grain on)   -> adds noise=alls=5:allf=t after the grade (large files)
  GRADE=off python3 mux_final.py <mix>                   -> same as --grade off
Length: audio is padded/trimmed to the picture duration (ffprobe), so the output length equals the picture length (185.2 s).
Options: --picture PATH  --out PATH
"""
import argparse, os, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
# ---- film grade B-soft (lighter than the first grade B; values live here; edit this one line to tune) ----
GRADE_VF = "colorbalance=rs=-0.03:gs=0.01:bs=0.06:rh=0.06:gh=0.01:bh=-0.045,eq=contrast=1.04:saturation=0.97:brightness=0.015,vignette=PI/6"
GRAIN_VF = "noise=alls=5:allf=t"                 # film grain, OFF by default (it pushes crf 17 to ~1.3 GB); GRAIN=on or --grain on enables it
FADE_VF = "fade=t=out:st=183.3:d=1.0:color=black"  # last filter: true black from 184.3 to the end
GRADE = os.environ.get('GRADE', 'on')            # 'on' | 'off'
GRAIN = os.environ.get('GRAIN', 'off')           # 'on' | 'off'
CRF, PRESET, PIX_FMT, AUDIO_BITRATE = '18', 'veryfast', 'yuv420p', '192k'
PICTURE = HERE / 'nwbu_ep01_picture_v1.mp4'
OUT = HERE / 'nwbu_ep01_final_v1.mp4'

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode().strip())

ap = argparse.ArgumentParser(); ap.add_argument('audio'); ap.add_argument('--grade', choices=['on', 'off']); ap.add_argument('--grain', choices=['on', 'off']); ap.add_argument('--picture', default=str(PICTURE)); ap.add_argument('--out', default=str(OUT))
a = ap.parse_args(); grade = a.grade or GRADE; grain = a.grain or GRAIN
VF = ','.join([GRADE_VF] + ([GRAIN_VF] if grain == 'on' else []) + [FADE_VF])
pic, aud, out = Path(a.picture), Path(a.audio), Path(a.out)
if not pic.exists() or not aud.exists(): sys.exit('missing input: %s / %s' % (pic, aud))
if out.resolve() == pic.resolve(): sys.exit('refusing to write over the picture master')
if out.exists(): sys.exit('refusing to overwrite ' + str(out))
D = dur(pic); da = dur(aud)
print('picture %.3f s · audio %.3f s%s' % (D, da, '  (audio will be padded/trimmed to the picture)' if abs(D - da) > 0.02 else ''))
cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(pic), '-i', str(aud), '-map', '0:v:0', '-map', '1:a:0']
cmd += ['-vf', VF, '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', PIX_FMT] if grade == 'on' else ['-c:v', 'copy']
cmd += ['-af', 'apad=whole_dur=%.3f' % D, '-c:a', 'aac', '-b:a', AUDIO_BITRATE, '-t', '%.3f' % D, '-movflags', '+faststart', str(out)]
print(' '.join(cmd)); subprocess.check_call(cmd); print('wrote', out, '%.3f s' % dur(out))
