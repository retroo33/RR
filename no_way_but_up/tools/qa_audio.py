#!/usr/bin/env python3
# TEMPLATE copy of tools/qa_ep10.py. Usage: python3 qa_audio.py <captions.json> <narration.mp3>
# CHANGED: paths are argv (original hard-coded /home/claude/out/...). Checks: caption overlaps, tight gaps <0.3 s, low-energy cues, LUFS/peak, first cue vs scene start.
# STRANDED-BOUND: the "S6 first cue" line assumes the 6th scene opens with a long silence (EP10 scene 6) -> change the scene index or delete the line.
import sys
import json, subprocess, numpy as np, re
SR=44100
cap=json.load(open(sys.argv[1]))
p=subprocess.run(["ffmpeg","-v","error","-i",sys.argv[2],"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True)
a=np.frombuffer(p.stdout,dtype=np.float32)
print("decoded dur", round(len(a)/SR,2), "caption duration", cap['duration'], "peak", round(float(np.max(np.abs(a))),3))
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
bad=[]
for c in cap['cues']:
    s,e=int(c['start']*SR),int(c['end']*SR); seg=a[s:e]
    r=rms_db(seg)
    # 0.25s just before start and after end should be quieter than the cue unless overlapping speech
    if r<-45: bad.append((c['id'],'quiet',round(r,1)))
print("cues with low energy in window:", bad)
ov=[]
cs=sorted(cap['cues'],key=lambda c:c['start'])
for x,y in zip(cs,cs[1:]):
    if y['start']<x['end']-0.001: ov.append((x['id'],y['id'],round(x['end']-y['start'],2)))
print("caption overlaps:", ov)
gaps=[(x['id'],y['id'],round(y['start']-x['end'],2)) for x,y in zip(cs,cs[1:]) if 0<=y['start']-x['end']<0.3]
print("tight gaps <0.3s:", gaps)
# loudness of the whole mix
e=subprocess.run(["ffmpeg","-nostats","-i",sys.argv[2],"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr
print("LUFS", re.findall(r"I:\s+(-?[\d.]+) LUFS",e)[-1], "peak", re.findall(r"Peak:\s+(-?[\d.]+) dBFS",e)[-1])
print("first cue per scene vs scene start:", [(i+1, [c['id'] for c in cap['cues'] if c['scene']==i+1][:1], [c['start'] for c in cap['cues'] if c['scene']==i+1][:1], ss) for i,ss in enumerate(cap['scene_starts'])])
print("first cue", cap['cues'][0]['id'], cap['cues'][0]['start'])
print([ (c['scene'],c['id'],c['start'],c['end']) for c in cap['cues'][:6]])
