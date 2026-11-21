import os, re, json, subprocess
import numpy as np

SR = 44100
V = "/home/claude/rr/ep10/audio/voice"
OUT = "/home/claude/out"
os.makedirs(OUT, exist_ok=True)
rep = {x['f']: x for x in json.load(open("/home/claude/tools/audio_report.json"))}
GAP_NOTE = "default gap 0.45 s"
END_TAIL = 8.5     # end card: black, END TEXT, Thai subtitle, comment prompt, disclaimer
TAPE = {"S04_researcher_1.mp3", "S04_researcher_2.mp3"}

AUD = {}
def load(fn):
    if fn in AUD: return AUD[fn]
    af = ["-af", "highpass=f=320,lowpass=f=3600"] if fn in TAPE else []
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(V, fn), *af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    AUD[fn] = np.frombuffer(p.stdout, dtype=np.float32).copy()
    return AUD[fn]

ev = []      # placed clips
sfx = []     # suggested SFX marks
def E(fn, start, trim=None):
    a = load(fn)
    n = len(a) if trim is None else min(len(a), int(trim * SR))
    ev.append(dict(f=fn, start=start, n=n, trim=trim))
    return start + n / SR
def X(name, t, note=""):
    sfx.append(dict(sfx=name, t=round(t, 2), note=note))

scene_starts = []
# ---------- S1 ----------
S = 0.0; scene_starts.append(S)
e = E("S01_jack_1.mp3", 0.3)
e = E("S01_niran_1.mp3", e + 0.5)
e = E("S01_dan_1.mp3", e + 0.5)
R = e + 0.9
X("SFX_ground_rumble_1", 0.0, "แผ่นดินสั่นตั้งแต่เฟรมแรก")
X("SFX_rockfall_1", R, "หินถล่มปิดทางกลับ")
E("S01_jack_3.mp3", R + 0.15)
E("S01_jack_4.mp3", R + 1.5)
E("S01_niran_3.mp3", R + 2.1)
E("S01_dan_3.mp3", R + 2.6)
X("SFX_old_lights_1", R + 3.3, "ไฟนำทางติดทีละดวง")
e = E("S01_jack_2.mp3", R + 3.6)
e = E("S01_niran_2.mp3", e + 0.45)
e = E("S01_dan_2.mp3", e + 0.45)
end = e + 1.5
# ---------- S2 ----------
S = end; scene_starts.append(S)
e = E("S02_jack_4.mp3", S + 0.2)
e = E("S02_jack_1.mp3", e + 0.3)
e = E("S02_niran_1.mp3", e + 0.4)
e = E("S02_jack_2.mp3", e + 0.6)
e = E("S02_jack_3.mp3", e + 1.4)
e = E("S02_dan_1.mp3", e + 1.0)
e = E("S02_niran_2.mp3", e + 0.7)
X("SFX_deep_pulse_1", e + 0.3, "แรงสั่นเบา ๆ หน้าประตู")
end = e + 2.0
# ---------- S3 ----------
S = end; scene_starts.append(S)
e = E("S03_team_1.mp3", S + 2.0)
e = E("S03_leader_1.mp3", e + 0.5)
e = E("S03_team_2.mp3", e + 0.45)
e = E("S03_leader_4.mp3", e + 0.7)
e = E("S03_leader_2.mp3", e + 0.5)
e = E("S03_team_4.mp3", e + 1.0)
e = E("S03_team_3.mp3", e + 0.45)
e = E("S03_leader_3.mp3", e + 0.8)
end = e + 1.5
# ---------- S4 ----------
S = end; scene_starts.append(S)
X("SFX_terminal_1", S + 0.5, "เทอร์มินัลติด")
e = E("S04_niran_1.mp3", S + 1.0)
e = E("S04_researcher_1.mp3", e + 1.8)
e = E("S04_researcher_2.mp3", e + 0.7)
e = E("S04_jack_1.mp3", e + 1.5)
e = E("S04_niran_2.mp3", e + 0.7)
e = E("S04_dan_1.mp3", e + 1.3)
end = e + 2.0
# ---------- S5 ----------
S = end; scene_starts.append(S)
X("SFX_gate_open_1", S + 0.0, "ประตูล่างเปิดช้า ๆ (8 วิ)")
X("SFX_breath_big_1", S + 5.5, "เสียงหายใจตอนตาเขียวซีดปรากฏ")
e = E("S05_jack_2.mp3", S + 6.2)
e = E("S05_jack_1.mp3", e + 1.2)
e = E("S05_niran_1.mp3", e + 0.9)
e = E("S05_dan_1.mp3", e + 0.9)
end = e + 3.0
# ---------- S6 ----------
S = end; scene_starts.append(S)
X("SFX_breath_big_1", S + 0.0, "ลดดนตรี เหลือเสียงหายใจ")
X("SFX_step_heavy_1", S + 0.8, "ก้าวหนัก")
X("SFX_step_heavy_2", S + 3.2, "ก้าวหนัก")
e = E("S06_jack_1.mp3", S + 6.0)
e = E("S06_jack_2.mp3", e + 0.8)
e = E("S06_dan_1.mp3", e + 1.0)
e = E("S06_niran_1.mp3", e + 1.3)
e = E("S06_dan_2.mp3", e + 1.0)
end = e + 3.0
# ---------- S7 ----------
S = end; scene_starts.append(S)
e = E("S07_niran_1.mp3", S + 3.0)
e = E("S07_dan_1.mp3", e + 1.2)
X("SFX_sleeper_groan_1", e + 1.0, "Sleeper ลังเล ถอยหลัง (จอ UNKNOWN SIGNAL ขึ้น)")
e = E("S07_jack_2.mp3", e + 3.0)
e = E("S07_jack_1.mp3", e + 0.7)
e = E("S07_dan_2.mp3", e + 1.8)
X("SFX_deep_pulse_1", e + 0.2, "แรงสั่นผ่านพื้น")
e = E("S07_dan_3.mp3", e + 1.6)
e = E("S07_dan_4.mp3", e + 0.9)
end = e + 2.5
# ---------- S8 ----------
S = end; scene_starts.append(S)
X("SFX_alarm_far_1", S + 0.0, "ไฟดับ สัญญาณเตือนไกล ๆ")
X("SFX_deep_pulse_1", S + 0.5, "เสียงลึกจากใต้ห้อง")
E("S08_dan_2.mp3", S + 1.0)
e = E("S08_niran_1.mp3", S + 3.0)
sd1 = e + 2.0
X("SFX_sleeper_panic_1", sd1 - 1.2, "Sleeper ตื่นตระหนก")
e = E("S08_dan_1.mp3", sd1)
T = e + 0.5
X("SFX_sleeper_run_1", T, "Sleeper พุ่งออกอุโมงค์")
X("SFX_run_panic_1", T, "ฝีเท้าวิ่งหนี")
E("S08_dan_3.mp3", T)
E("S08_niran_4.mp3", T + 0.2)
ej5 = E("S08_jack_5.mp3", T + 0.3)
sj1 = ej5 + 0.1
ej1 = E("S08_jack_1.mp3", sj1)
E("S08_niran_3.mp3", sj1 + 0.8)
en2 = E("S08_niran_2.mp3", ej1 + 0.3)
ej2 = E("S08_jack_2.mp3", ej1 + 0.55)
sj3 = max(en2, ej2) + 0.5
E("S08_jack_3.mp3", sj3, trim=1.7)
simp = sj3 + 1.6
X("SFX_tree_hit_1", simp, "กระแทกต้นไม้ ตรงกับ S08_jack_4")
e = E("S08_jack_4.mp3", simp)
end = e + 0.8
# ---------- S9 ----------
S = end; scene_starts.append(S)
e = E("S09_jack_3.mp3", S + 1.2)
e = E("S09_dan_1.mp3", e + 0.7)
e = E("S09_jack_1.mp3", e + 0.5)
sj4 = e + 0.4
e = E("S09_jack_4.mp3", sj4)
E("S09_niran_2.mp3", sj4 + 0.3)
e = E("S09_niran_1.mp3", e + 0.9)
e = E("S09_dan_3.mp3", e + 0.8)
e = E("S09_dan_2.mp3", e + 0.3)
e = E("S09_jack_2.mp3", e + 1.5)
voice_end = e
total = voice_end + END_TAIL

# ---------- mix ----------
buf = np.zeros(int((total + 0.5) * SR), dtype=np.float32)
for it in ev:
    a = load(it['f'])[:it['n']].copy()
    if it['trim'] is not None:
        k = int(0.08 * SR); a[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
    s = int(round(it['start'] * SR)); buf[s:s + len(a)] += a
peak = float(np.max(np.abs(buf)))
scale = 1.0
if peak > 0.89: scale = 0.89 / peak
buf *= scale
buf = buf[:int(total * SR)]
raw = os.path.join(OUT, "mix.f32")
buf.tofile(raw)
mp3 = os.path.join(OUT, "stranded_ep10_narration_v1.mp3")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-c:a", "libmp3lame", "-b:a", "160k", mp3], check=True)
os.remove(raw)

# ---------- captions ----------
pack = open("/home/claude/EP10_VOICE_PACK.md", encoding="utf-8").read()
add = open("/home/claude/EP10_VOICE_PACK_ADDON_reactions.md", encoding="utf-8").read()
REACT = set(re.findall(r'\b(S\d\d_[a-z]+_\d+\.mp3)', add))
TXT = {}
for m in re.finditer(r'\|\s*(S\d\d_[a-z]+_\d+\.mp3)[^|]*\|\s*\w\s*\|\s*\[[^\]]*\]\s*(.+?)\s*\|\s*$', pack, re.M):
    TXT[m.group(1)] = m.group(2)
SPK = {"jack": ("แจ็ค", "#7FD1FF", "J"), "dan": ("แดน", "#C9A7F0", "D"), "niran": ("นิรัญ", "#F2D16B", "R"),
       "leader": ("หัวหน้าทีม", "#FF9E6B", "L"), "team": ("สมาชิกทีม", "#9BD0C9", "T"), "researcher": ("นักวิจัย", "#E6A8B8", "K")}
def scene_of(t):
    k = 0
    for i, s in enumerate(scene_starts):
        if t >= s - 1e-6: k = i
    return k + 1
cues, cnt = [], {}
for it in sorted(ev, key=lambda x: x['start']):
    if it['f'] in REACT: continue
    sp = it['f'].split("_")[1]
    name, color, pre = SPK[sp]
    cnt[pre] = cnt.get(pre, 0) + 1
    r = rep[it['f']]
    st = it['start'] + r['lead']
    en = it['start'] + it['n'] / SR - min(r['trail'], 0.3)
    c = {"scene": scene_of(it['start']), "id": f"{pre}{cnt[pre]}", "start": round(st, 2), "end": round(en, 2),
         "speaker": name, "color": color, "highlight": [], "text": TXT[it['f']], "file": it['f']}
    if sp == "researcher": c["kind"] = "recording"
    cues.append(c)
note = ("EP10 THE LOWER GATE v1 | Niran color #F2D16B and researcher color #E6A8B8 are placeholders (not confirmed). "
        "Timings = mixed narration v1 timeline (" + GAP_NOTE + "; scene 6 opens with 6.0 s of silence). "
        f"Researcher lines band-passed as an old terminal speaker. Voice ends at {voice_end:.2f} s; end card (black, END TEXT, Thai subtitle, comment prompt, disclaimer) fills the last {END_TAIL} s. "
        "Reaction sounds (grunts/gasps/yells) are in the audio but have no caption cues.")
cap = {"audio": "stranded_ep10_narration_v1.mp3", "duration": round(total, 2),
       "scene_starts": [round(x, 2) for x in scene_starts], "note": note, "cues": cues}
json.dump(cap, open(os.path.join(OUT, "captions_stranded_ep10_v1.json"), "w"), ensure_ascii=False, indent=1)
open(os.path.join(OUT, "captions_emb_ep10_v1.js"), "w", encoding="utf-8").write("window.CAPTIONS_EMB=" + json.dumps(cap, ensure_ascii=False) + ";\n")
json.dump(dict(sfx_marks=sfx, placed=[dict(f=i['f'], start=round(i['start'], 2), end=round(i['start'] + i['n'] / SR, 2)) for i in sorted(ev, key=lambda x: x['start'])]),
          open(os.path.join(OUT, "placement_ep10_v1.json"), "w"), ensure_ascii=False, indent=1)
print("clips", len(ev), "speech cues", len(cues), "voice_end", round(voice_end, 2), "total", round(total, 2), "peak_before", round(peak, 3), "scale", round(scale, 3))
print("scene_starts", [round(x, 2) for x in scene_starts])
