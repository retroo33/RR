#!/usr/bin/env python3
"""NWBU EP.01 — mux the final audio mix onto the picture master (NOT run yet; picture_v1.mp4 is never modified).
  python3 mux_final.py <mix.wav|mix.mp3>                 -> nwbu_ep01_final_v1.mp4  (film grade B-soft (no grain) + fade-out to black at 183.3, video x264 crf 18 veryfast yuv420p, AAC 192k)
  python3 mux_final.py <mix> --grade off                 -> same but the picture is stream-copied (no grade, no fade, no re-encode)
  GRAIN=on python3 mux_final.py <mix>  (or --grain on)   -> adds noise=alls=5:allf=t after the grade (large files)
  GRADE=off python3 mux_final.py <mix>                   -> same as --grade off
Length: audio is padded/trimmed to the picture duration (ffprobe), so the output length equals the picture length (185.2 s).
Options: --picture PATH  --out PATH  --loudnorm on|off (or env LOUDNORM; default on: two-pass EBU R128 loudnorm, I=-16 LUFS, TP<=-1.5 dBTP, LRA 11; before/after LUFS + true peak are printed)
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
# ---- film grade B-soft (lighter than the first grade B; values live here; edit this one line to tune) ----
GRADE_VF = "colorbalance=rs=-0.03:gs=0.01:bs=0.06:rh=0.06:gh=0.01:bh=-0.045,eq=contrast=1.04:saturation=0.97:brightness=0.015,vignette=PI/6"
GRAIN_VF = "noise=alls=5:allf=t"                 # film grain, OFF by default (it pushes crf 17 to ~1.3 GB); GRAIN=on or --grain on enables it
FADE_VF = "fade=t=out:st=183.3:d=1.0:color=black"  # last filter: true black from 184.3 to the end
GRADE = os.environ.get('GRADE', 'on')            # 'on' | 'off'
GRAIN = os.environ.get('GRAIN', 'off')           # 'on' | 'off'
LOUDNORM = os.environ.get('LOUDNORM', 'on')      # 'on' | 'off'
LN_I, LN_TP, LN_LRA = -16.0, -1.5, 11.0
CRF, PRESET, PIX_FMT, AUDIO_BITRATE = '18', 'veryfast', 'yuv420p', '192k'
PICTURE = HERE / 'nwbu_ep01_picture_v1.mp4'
OUT = HERE / 'nwbu_ep01_final_v1.mp4'

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode().strip())

ap = argparse.ArgumentParser(); ap.add_argument('audio'); ap.add_argument('--grade', choices=['on', 'off']); ap.add_argument('--grain', choices=['on', 'off']); ap.add_argument('--loudnorm', choices=['on', 'off']); ap.add_argument('--picture', default=str(PICTURE)); ap.add_argument('--out', default=str(OUT))
a = ap.parse_args(); grade = a.grade or GRADE; grain = a.grain or GRAIN; ln = a.loudnorm or LOUDNORM
VF = ','.join([GRADE_VF] + ([GRAIN_VF] if grain == 'on' else []) + [FADE_VF])
pic, aud, out = Path(a.picture), Path(a.audio), Path(a.out)
if not pic.exists() or not aud.exists(): sys.exit('missing input: %s / %s' % (pic, aud))
if out.resolve() == pic.resolve(): sys.exit('refusing to write over the picture master')
if out.exists(): sys.exit('refusing to overwrite ' + str(out))
D = dur(pic); da = dur(aud)
print('picture %.3f s · audio %.3f s%s' % (D, da, '  (audio will be padded/trimmed to the picture)' if abs(D - da) > 0.02 else ''))
def meas(path, af=None):
    p = subprocess.run(['ffmpeg', '-nostats', '-i', str(path)] + (['-af', af] if af else ['-af', 'ebur128=peak=true']) + ['-f', 'null', '-'], capture_output=True, text=True).stderr
    return p
def lufs_tp(path):
    t = meas(path); t = t[t.rfind('Summary:'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', t).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', t).group(1))
AFN = ''
if ln == 'on':
    j = meas(aud, 'loudnorm=I=%s:TP=%s:LRA=%s:print_format=json' % (LN_I, LN_TP, LN_LRA)); m = json.loads(j[j.rfind('{'):j.rfind('}') + 1])
    print('loudnorm pass1 (input): I %s LUFS, TP %s dBTP, LRA %s, thresh %s' % (m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh']))
    AFN = 'loudnorm=I=%s:TP=%s:LRA=%s:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true:print_format=summary,aresample=44100,' % (LN_I, LN_TP, LN_LRA, m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh'], m['target_offset'])
before = lufs_tp(aud)
cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(pic), '-i', str(aud), '-map', '0:v:0', '-map', '1:a:0']
cmd += ['-vf', VF, '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', PIX_FMT] if grade == 'on' else ['-c:v', 'copy']
cmd += ['-af', AFN + 'apad=whole_dur=%.3f' % D, '-c:a', 'aac', '-b:a', AUDIO_BITRATE, '-t', '%.3f' % D, '-movflags', '+faststart', str(out)]
print(' '.join(cmd)); subprocess.check_call(cmd); print('wrote', out, '%.3f s' % dur(out))
after = lufs_tp(out)
print('audio before: %.1f LUFS-I, sample peak %.1f dBFS | after (decoded from the mp4, loudnorm=%s): %.1f LUFS-I, peak %.1f dBFS' % (before + (ln,) + after))
