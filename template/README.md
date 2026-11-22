# template/ — แม่แบบทำเรื่องใหม่จากไปป์ไลน์ EP10 (Stranded "THE LOWER GATE")

สร้างโดยการ**คัดลอก** จาก `ep10/` `tools/` เท่านั้น — ไม่มีไฟล์ใน `ep10/ engine/ reference/ test/ bible/ tools/` ถูกแก้/ลบ/ย้าย (ตรวจด้วย `git diff --stat origin/main`)

## 1. โครงโฟลเดอร์ (ของเรื่องใหม่ — ตัวอย่างชื่อ `mystory/ep01/`)
```
engine/                      เอนจินกลาง (อ่านอย่างเดียว; ไฟล์ HTML 1.25 MB อ่านด้วย grep -n / sed -n เท่านั้น; อ่าน MODULES.md ก่อน)
reference/                   ตอนต้นฉบับที่ใช้เป็นแบบ (อ่านอย่างเดียว)
<story>/<ep>/
  audio/voice/               เสียงรายบรรทัด S<ฉาก>_<ผู้พูด>_<n>.mp3   (+ ไฟล์ปฏิกิริยา เช่น หอบ/ร้อง ไม่มีซับ)
  audio/sfx/                 SFX .opus (สังเคราะห์ด้วย template/scripts/synth_sfx.py)
  audio/narration/           ไฟล์เสียงรวมจาก build_audio.py
  captions/                  captions_<slug>_v1.json · captions_emb_<slug>_v1.js · placement_<slug>_v1.json · cue_table_<slug>_v1.md
  art/                       ภาพอ้างอิงที่อนุมัติแล้ว (เช่น ภาพบนจอ)
  docs/                      VOICE_PACK.md (บทพูดรายไฟล์), บทภาพรวม
  build/
    build_stageN.py          1 สเตจ = 1 ไฟล์ (ห้ามเขียนทับ)
    src/sceneN.js            โค้ดวาดฉาก (ถูกแทรกเข้า html)
    qa/qa_stageN.js (+ _report.json)   QA ตัวเลข
    STAGEN_NOTES.md          รายงานสเตจ
    <slug>_stageN.html       ผลลัพธ์ (ไฟล์ใหม่ทุกสเตจ)
    frames/                  ภาพ PNG สำหรับให้คนดู
RULES_<story>.md             กฎล็อกของเรื่อง (เริ่มจาก template/RULES_STRANDED_EXAMPLE.md เป็นโครง แล้วเขียนค่าใหม่)
```
โครงจริงของ EP10 ดูได้ที่ `ep10/` (audio 68 voice + 15 sfx, captions 4 ไฟล์, build 17 สเตจ).

## 2. ลำดับงานต่อตอน (ตามที่ EP10 ทำจริง)
1. **บท** → อนุมัติ → แตกเป็นไฟล์บรรทัดพูด (`docs/VOICE_PACK.md` ตาราง `| S01_jack_1.mp3 | ... | [tag] ข้อความ |`)
2. **เสียงพูด** (ElevenLabs ฯลฯ) ทีละไฟล์ → `scripts/analyze_audio.py <voice_dir> audio_report.json` (ความยาว, LUFS, peak, ความเงียบหัว/ท้าย)
3. **เสียงรวม + ซับ + placement**: เขียนบล็อก TIMELINE ใน `scripts/build_audio.py` (ลำดับบรรทัด, ช่องว่าง 0.45 วิ, ความเงียบตั้งใจ, จุด SFX) → รัน → ได้ mp3 รวม, captions json/js, placement json → `scripts/qa_audio.py` → `scripts/mk_cue_table.py`
4. **SFX**: ออกแบบ/สังเคราะห์ (`scripts/synth_sfx.py`) วางตามตาราง placement (±50 ms)
5. **สเตจ 1** = patch จาก `engine/stranded_export_template.html` (ฝัง CAPTIONS_EMB, AUDIO_B64, SFX, TOTAL ความยาว, ชื่อฉาก; ฉากที่เหลือเป็น placeholder) — แบบอย่าง `ep10/build/build_stage1.py`
6. **สเตจ 2..N** = ฉากละสเตจ: prompt จาก `PROMPT_SCENE_TEMPLATE.md` → `src/sceneN.js` + `build_stageN.py` (สร้างจาก `scripts/build_stage_template.py`) + `qa_stageN.js` + `STAGEN_NOTES.md`
7. **คนดู/ฟังเอง** (ตามรายการ "ต้องดู/ฟังเอง" ของแต่ละสเตจ) → ถ้าต้องแก้ ให้เป็นสเตจใหม่ `Nb, Nc…` (ห้ามแก้ไฟล์เดิม) รวมคำแก้ของรอบเป็นก้อนเดียว
8. **การ์ดท้ายตอน** (ข้อความจากต้นฉบับที่อนุมัติ) → สเตจสุดท้าย → export

## 3. รูปแบบไฟล์เวลา / ซับ / placement
ตัวอย่างพร้อมใช้อยู่ใน `template/examples/` (มาจากไฟล์จริงใน `ep10/captions/`):
- **captions json** (`captions.example.json`): `audio`, `duration` (วินาทีรวมทั้งการ์ดท้ายตอน), `scene_starts[]` (วินาทีเริ่มแต่ละฉาก), `note`, `cues[]` = `{scene, id, start, end, speaker, color, highlight[], text, file, kind?}` (`kind:"recording"` = เสียงผ่านลำโพง/คลิปเก่า). ไฟล์ `.js` คือ `window.CAPTIONS_EMB=<json>;` และในเพจอ่านเป็น `CAP`. หน่วยทั้งหมดเป็นวินาที ทศนิยม 2 ตำแหน่ง; ซับเริ่ม = เริ่มคลิป + ความเงียบหัวที่วัดได้; จบ = จบคลิป − min(ความเงียบท้าย, 0.3)
- **placement json** (`placement.example.json`): `sfx_marks[]` = `{sfx, t, note}` (เวลาที่เสนอให้วาง SFX) และ `placed[]` = `{f, start, end}` ทุกคลิปในมิกซ์ (รวมเสียงปฏิกิริยา)
- **cue table md**: ผลจาก `mk_cue_table.py` (ฉาก · id · start · end · ผู้พูด · ข้อความ · ไฟล์ + ตำแหน่งเสียงปฏิกิริยา + จุด SFX)
- **config** (`episode.example.json`): slug, ชื่อตอน, ความยาวการ์ดท้าย, รายชื่อผู้พูด/สี, ชื่อฉาก — ตัวแปรที่ต้องเปลี่ยนต่อตอน

## 4. วิธี build / QA / export
```bash
# เสียง
python3 template/scripts/analyze_audio.py <ep>/audio/voice <ep>/audio/audio_report.json
python3 template/scripts/build_audio.py   <ep>/episode_config.json      # หลังกรอก TIMELINE
python3 template/scripts/qa_audio.py      <captions.json> <narration.mp3>
python3 template/scripts/mk_cue_table.py  <captions.json> <placement.json> <cue_table.md> <ep>/episode_config.json
python3 template/scripts/synth_sfx.py     <ep>/audio/sfx
# สเตจ (จาก repo root)
python3 <ep>/build/build_stageN.py                       # ปฏิเสธเขียนทับ
NODE_PATH=$(npm root -g) node <ep>/build/qa/qa_stageN.js # ตัวเลข + PNG ลง frames/
NODE_PATH=$(npm root -g) node template/scripts/shot.js "12.5,40" out_dir 1 <ep>/build/<slug>_stageN.html   # ถ่ายเฟรมเร็ว ๆ
```
- ต้องมี: python3 + numpy, ffmpeg (libopus, libmp3lame), node + playwright (chromium)
- **Export**: เปิดสเตจสุดท้ายในเบราว์เซอร์ → ปุ่ม export ของเอนจิน (`captureStream(30)` + `MediaRecorder`, MP4 ถ้าได้ ไม่งั้น WebM; ชื่อไฟล์จาก `recName`)
- **QA ที่รายงานเป็นตัวเลข** (ดู `scripts/qa_stage_template.js`): เวลาเรนเดอร์ avg/p95/max · push-in ต่อ cue · ซับ ±1 เฟรม · console errors · (ผูกกับตัวละคร ต้องเขียนเอง) ขอบปลอดภัย, ปากนอก cue, popup

## 5. สิ่งที่อยู่ใน template/
| ไฟล์ | คืออะไร | ที่มา (คัดลอกจาก) |
|---|---|---|
| `RULES_GENERIC.md` | กฎทุกเรื่อง | สรุปจากโปรเจกต์ + STAGE*_NOTES |
| `RULES_STRANDED_EXAMPLE.md` | กฎล็อกเฉพาะ Stranded (ตัวอย่าง) | project instructions |
| `PROMPT_SCENE_TEMPLATE.md` | โครง prompt ฉาก + บทเรียน | — |
| `scripts/analyze_audio.py` · `qa_audio.py` · `mk_cue_table.py` · `build_audio.py` | วัดเสียง · QA ซับ/เสียง · ตาราง cue · มิกซ์+ซับ+placement | `tools/analyze_audio.py` `qa_ep10.py` `mk_table.py` `build_ep10.py` |
| `scripts/synth_sfx.py` | สังเคราะห์ SFX (whoosh/impact/groan) | `ep10/build/synth_tail_sfx.py` `synth_tree_sfx.py` |
| `scripts/build_stage_template.py` | โครงสเตจแบบ patch-chain | `build_stage1/2/9c.py` |
| `scripts/qa_stage_template.js` · `shot.js` | QA ตัวเลข + ถ่ายเฟรม | `qa/qa_stage9b.js` `qa/shot.js` |
| `examples/*.json` | ตัวอย่างรูปแบบไฟล์ | `ep10/captions/*` |

## 6. สิ่งที่ผูกกับ Stranded และต้องเขียนใหม่ (สรุป)
- **ตัวละคร**: `drawJack/drawDan/drawNiran/drawCrewUpgraded/drawStranger` ใน engine; ผู้พูด/สี/เสียง; ท่าเดิน; ตาราง `JACK_E90`-style (สีหน้าต่อ cue) และ popup tables (`POP90`) ในแต่ละ `scene*.js`
- **โลก/ศิลป์**: `buildEp9Art/buildEp10Art/buildEp20Art` (ทางเดิน ประตูกักกัน ป่า), `LOOKS` เกรดสี, ชื่อ `RNS9`/`N9`/`SS10` ในเอนจิน (ตั้งชื่อตาม EP9/EP10)
- **สิ่งมีชีวิต**: `src/sleeper.js` + เสียง/ท่า Sleeper, ฉากโดนชน/ต้นไม้ (`scene8*.js`), splinter
- **เสียง**: เส้นเวลาใน `build_ep10.py` (S01–S09), ตัวกรองลำโพงเก่าของนักวิจัย (`TAPE`), regex ตาราง voice pack รูปแบบ EP10
- **ข้อความ**: การ์ดท้ายตอน (END TEXT/ซับไทย/ชวนคอมเมนต์/ประกาศ AI) และชื่อฉากภาษาไทย
- **anchor ข้อความในเอนจิน** ที่ `build_stage1.py` แพตช์ (title "EP.9 — The First Movement", `TOTAL = 261.66`, `BUILT_SCENES`, `N9.scene`, `MP3_MD5_ATTACHED`): เป็นข้อความของ EP9 ที่ค้างในเทมเพลต เรื่องใหม่ต้อง `grep -n` หาก่อนแล้วปรับ anchor
- สคริปต์เดิมใน `tools/` ฮาร์ดโค้ด `/home/claude/...`; ฉบับใน template รับ path จาก argv/config แล้ว

## 7. ข้อจำกัดที่ยังไม่ได้ทดสอบ
แม่แบบนี้ผ่านการตรวจแค่ py_compile / node --check และ JSON parse (ไม่ได้รัน end-to-end กับเรื่องใหม่; `build_audio.py` หยุดจนกว่าจะกรอก TIMELINE โดยตั้งใจ). `qa_stage_template.js` ใช้ตัวแปรของเอนจิน (`CAP`, `SHOTS`, `activeCue`, `camera`) ตามที่ `qa_stage9b.js` ใช้ แต่ยังไม่ได้รันกับสเตจจริงในรอบนี้.
