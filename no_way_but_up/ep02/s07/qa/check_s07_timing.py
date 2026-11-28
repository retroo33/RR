#!/usr/bin/env python3
"""EP.02 S07 timing check. Reads cue_table + episode_config (read-only); prints the shot table and asserts:
 sum == 52.00, every dissolve window (cut +-0.15) and every hard-cut margin lies in a silent gap, shot 8 == 3.00 s silent."""
import re, json, sys
from decimal import Decimal as D, ROUND_HALF_UP
base = sys.argv[1] if len(sys.argv) > 1 else 'no_way_but_up/ep02'
txt = open(f'{base}/build/cue_table_nwbu_ep02_v1.md', encoding='utf-8').read()
cues = [(m.group(1), D(m.group(2)), D(m.group(3))) for m in re.finditer(r'^\| 7 \| (\w+) \| ([\d.]+) \| ([\d.]+) \|', txt, re.M)]
sc = {int(m.group(1)): D(m.group(2)) for m in re.finditer(r'- ฉาก (\d) [A-Z ]+: ([\d.]+) วิ', txt)}
S0, S1 = sc[7], sc[8]
cfg = json.load(open(f'{base}/episode_config.json', encoding='utf-8'))
q = lambda x: x.quantize(D('0.01'), ROUND_HALF_UP)
c = {k: (a, b) for k, a, b in cues}
mid = lambda a, b: q((c[a][1] + c[b][0]) / 2)
# (cut after shot, kind, point)  kind: D = dissolve 0.3 at midpoint of gap, H = hard cut at the given point
cuts = [('D', mid('B27', 'B28')), ('D', mid('B28', 'I8')), ('D', mid('I8', 'O3')),
        ('H', q(c['O3'][1] + D('0.20'))),            # 4->5 : 0.20 after O3 ends
        ('H', q(c['B29'][0] - D('0.20'))),           # 5->6 : 0.20 before B29 starts
        ('D', mid('B29', 'B30')),
        ('H', q((c['B30'][1] + c['T4'][0]) / 2 - D('1.5'))),   # 7->8 : shot 8 is exactly 3.00 s, centred in the B30->T4 gap
        ('H', q((c['B30'][1] + c['T4'][0]) / 2 + D('1.5'))),   # 8->9
        ('D', mid('N7', 'B31'))]
pts = [S0] + [p for _, p in cuts] + [S1]
shots = [(i + 1, pts[i], pts[i + 1]) for i in range(10)]
cue_in = lambda a, b: [k for k, s, e in cues if s < b and e > a]
ok = True
def chk(cond, msg):
    global ok
    print(('OK   ' if cond else 'FAIL ') + msg); ok &= cond
print('scene', S0, '->', S1, 'len', S1 - S0, '| budget', cfg['scene_budgets'][6])
chk(S1 - S0 == D('52.00') == D(cfg['scene_budgets'][6]), 'scene length 52.00 == scene_budgets[6]')
print('\n| shot | start | end | dur | cues inside |'); 
for n, a, b in shots: print(f'| S07-{n} | {a} | {b} | {b - a} | {", ".join(cue_in(a, b)) or "-"} |')
chk(sum(b - a for _, a, b in shots) == D('52.00'), 'sum of shot durations == 52.00')
# every cut point (and its dissolve window) must not overlap a cue
for i, (kind, p) in enumerate(cuts):
    lo, hi = (p - D('0.15'), p + D('0.15')) if kind == 'D' else (p, p)
    hit = cue_in(lo, hi) if kind == 'D' else [k for k, s, e in cues if s <= p <= e]
    gap = max([e for k, s, e in cues if e <= p] + [S0 - 99]); nxt = min([s for k, s, e in cues if s >= p] + [S1 + 99])
    print(f'  cut {i + 1}->{i + 2} {kind} @ {p}  window {lo}..{hi}  silent gap {gap}..{nxt}  margin before {p - gap} after {nxt - p}')
    chk(not hit and lo > gap - D('0.0001') and hi < nxt + D('0.0001'), f'cut {i + 1}->{i + 2} inside a silent gap')
for lo, hi, nm in [(S0 - D('0.15'), S0 + D('0.15'), 'scene-in dissolve'), (S1 - D('0.15'), S1 + D('0.15'), 'scene-out dissolve')]:
    chk(not cue_in(lo, hi), f'{nm} {lo}..{hi} touches no cue')
chk(shots[7][2] - shots[7][1] == D('3.00') and not cue_in(shots[7][1], shots[7][2]), 'shot 8 = 3.00 s with no cue (config silences S07 shot 8 = 3.0)')
chk(D(str(cfg['silences']['S07']['sec'])) == D('3.0'), 'episode_config silences.S07.sec == 3.0')
# config line_start (relative to scene start) vs cue starts: file start = line_start + leading silence
names = ['B27', 'B28', 'I8', 'O3', 'B29', 'B30', 'T4', 'N7', 'B31']
for i, v in enumerate(cfg['line_start']['7']):
    if v: print(f'  line_start[{i}] ({names[i]}) = {S0 + D(str(v["sec"]))} abs vs cue start {c[names[i]][0]} (lead-in {c[names[i]][0] - S0 - D(str(v["sec"]))})')
print('\nALL OK' if ok else '\nFAILED'); sys.exit(0 if ok else 1)
