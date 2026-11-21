import json
cap=json.load(open("/home/claude/out/captions_stranded_ep10_v1.json"))
pl=json.load(open("/home/claude/out/placement_ep10_v1.json"))
names=["ประตูกำลังเปิด","รอยจากด้านใน","ทีมกู้ภัย","คลิปบันทึกเก่า","ประตูเปิด","เปิดตัวเต็มตัว","มันไม่ได้มองเรา","มันตื่นกลัว","หลังชน"]
L=["# EP10 THE LOWER GATE — ตาราง cue (v1)",
f"ไฟล์เสียงรวม: `{cap['audio']}` | ความยาวรวม {cap['duration']} วิ ({int(cap['duration']//60)}:{cap['duration']%60:05.2f}) | เสียงพูดจบที่ {pl['placed'][-1]['end']} วิ แล้วตามด้วยการ์ดท้ายตอน 8.5 วิ",
"ค่าที่ใช้: ช่องว่างระหว่างประโยค 0.45 วิ | ฉาก 6 เงียบก่อนประโยคแรก 6.0 วิ | เสียงนักวิจัยผ่านฟิลเตอร์ลำโพงเก่า | สีนิรัญ #F2D16B และสีนักวิจัย #E6A8B8 ยังเป็นค่าชั่วคราว","",
"## จุดเริ่มฉาก (scene_starts)"]
st=cap['scene_starts']
for i,s in enumerate(st): L.append(f"- ฉาก {i+1} {names[i]}: {s:.2f} วิ")
L+=["","## ตาราง cue (บทพูด 45 บรรทัด)","| ฉาก | id | start | end | ผู้พูด | ข้อความ | ไฟล์ |","|---|---|---|---|---|---|---|"]
for c in cap['cues']: L.append(f"| {c['scene']} | {c['id']} | {c['start']:.2f} | {c['end']:.2f} | {c['speaker']} | {c['text']} | {c['file']} |")
L+=["","## ตำแหน่งเสียงปฏิกิริยา (อยู่ในไฟล์เสียงรวมแล้ว ไม่มีซับ)","| ไฟล์ | start | end |","|---|---|---|"]
react=set(); 
import re
for m in re.finditer(r'\b(S\d\d_[a-z]+_\d+\.mp3)',open("/home/claude/EP10_VOICE_PACK_ADDON_reactions.md",encoding="utf-8").read()): react.add(m.group(1))
for p in pl['placed']:
    if p['f'] in react: L.append(f"| {p['f']} | {p['start']:.2f} | {p['end']:.2f} |")
L+=["","## จุดวาง SFX ที่เสนอ (Claude Code วางตามนี้ ปรับได้)","| SFX | t (วิ) | หมายเหตุ |","|---|---|---|"]
for s in sorted(pl['sfx_marks'],key=lambda x:x['t']): L.append(f"| {s['sfx']} | {s['t']:.2f} | {s['note']} |")
open("/home/claude/out/cue_table_ep10_v1.md","w",encoding="utf-8").write("\n".join(L)+"\n")
print(len(L),"lines")
