# STRANDED EP10 — THE LOWER GATE | VOICE PACK (v1, บทอนุมัติแล้ว)
ใช้วางใน ElevenLabs / Gemini ทีละตัวละคร

## ตารางเสียง (ใช้เสียงเดียวกับ EP9 ตามสคริปต์ EP9)
| รหัส | ตัวละคร | เสียง ElevenLabs |
|---|---|---|
| J | แจ็ค (jack) | Mart |
| D | แดน (dan) | Ake |
| R | นิรัญ (niran) | Tonce |
| L | หัวหน้าทีมช่วยเหลือ (leader) | sato |
| T | สมาชิกทีมหญิง (team) | mind |
| K | นักวิจัยในคลิปบันทึก (researcher) — ใหม่ | สร้างใหม่จากส่วน A (หรือเลือกเสียงชายอื่นที่ไม่ซ้ำ 5 เสียงข้างบน แล้วบอกชื่อให้ผมใส่) |
| N | ผู้บรรยาย | bankky — ไม่ใช้ใน EP10 (ไม่มีการ์ด RULE) |

## กติกาประหยัดโควตา
- ทำทีละตัวละคร (ใช้ voice เดิม ไม่ต้องสร้างใหม่ ยกเว้น researcher)
- ลอง 2-3 take เฉพาะบรรทัดที่มี ★ ที่เหลือ 1 take
- กระซิบ (W) และตะโกน (S) แยกไฟล์เสมอ ห้ามผสมระดับเสียงในไฟล์เดียว
- ชื่อไฟล์ตามคอลัมน์ file | ใส่แท็กอารมณ์ในวงเล็บเหลี่ยมนำหน้าประโยค ตามที่เขียนไว้
- ทำเสียงนักวิจัยให้ "สะอาด" ก่อน เอฟเฟกต์เทปเก่า/สัญญาณกระตุกให้ Claude Code ใส่ตอนมิกซ์
- เสร็จแล้วอัปโหลดไฟล์ขึ้น GitHub ผ่านเว็บ โฟลเดอร์ `ep10/audio/` แล้วบอก Cowork ให้ตรวจเชิงเทคนิค

---
## A. สร้างเสียงใหม่ (Voice Design) — researcher เท่านั้น
```
Adult male Thai voice, around 45. Dry, flat timbre, slightly nasal and tired. A precise, clinical scientist reading a safety log; no warmth, no drama. Delivery stays even and slow, the last words of each sentence drop in pitch. Central Thai (Bangkok) accent. Calm, controlled, speaks as if recording for an archive.
```
ข้อความตัวอย่างฟังเสียง: `ถ้าสถานีตรวจพบการเคลื่อนไหวใต้ห้องล่าง ห้ามเปิดประตูล่างเด็ดขาด`

---
## B. บทพูดทีละตัวละคร (level: N=ปกติ, W=กระซิบ, S=ตะโกน)

### jack — เสียง Mart (12 ไฟล์)
| file | lv | line |
|---|---|---|
| S01_jack_1.mp3 ★ | N | [alarmed] เดี๋ยวนะครับ... มันเขียนว่าประตูกำลังเปิดใช่ไหม? |
| S01_jack_2.mp3 | S | [panicked] ทางกลับปิดแล้วครับ! |
| S02_jack_1.mp3 | N | [nervous joke] ผมเริ่มไม่ชอบคำว่าใต้ดินแล้วครับ |
| S02_jack_2.mp3 | N | [curious] แต่บอกตามตรง ผมก็อยากรู้นะ ว่าหลังประตูนี้มีอะไร |
| S02_jack_3.mp3 | W | [whisper] รอยข่วนพวกนี้... อยู่ด้านในของประตูครับ |
| S04_jack_1.mp3 | N | [alarmed] เดี๋ยวนะ... แล้วตัวใหญ่ที่เราเห็นมันคืออะไรครับ? |
| S05_jack_1.mp3 ★ | W | [whisper, trembling] โอเค... ผมขอถอนคำพูดครับ ไม่อยากเห็นตัวจริงแล้ว |
| S06_jack_1.mp3 ★ | W | [whisper] นั่น... ตัวเดียวกับในถ้ำใช่ไหมครับ? |
| S07_jack_1.mp3 | W | [whisper] แม้แต่ตัวนั้นยังกลัวอะไรบางอย่างเหรอ? |
| S08_jack_1.mp3 ★ | S | [panting, desperate] ขาผม... ผมวิ่งไม่ทันครับ! |
| S09_jack_1.mp3 | N | [dazed groan] ผม... โอเค... ไม่โอเคครับ |
| S09_jack_2.mp3 ★ | N | [weak, trailing off] ถ้าตัวนั้นไม่ใช่ตัวที่น่ากลัวที่สุด... |

### dan — เสียง Ake (13 ไฟล์)
| file | lv | line |
|---|---|---|
| S01_dan_1.mp3 | N | [tense] ถอยออกมาจากจอ... ตอนนี้เลย |
| S01_dan_2.mp3 | N | [calm] เดินตามไฟ... อย่าแยกกัน |
| S02_dan_1.mp3 | N | [uneasy] ทางเข้าห้องกักกันชั้นล่าง... |
| S04_dan_1.mp3 ★ | N | [quiet] ผมเคยเห็นข้อมูลของมัน... แต่ไม่เคยเห็นตัวจริง |
| S05_dan_1.mp3 | W | [whisper] อย่าขยับ... แล้วอย่าหายใจแรง |
| S06_dan_1.mp3 | W | [low] ใช่ |
| S06_dan_2.mp3 ★ | W | [low] มันใหญ่กว่าที่ข้อมูลเขียนไว้มาก |
| S07_dan_1.mp3 | W | [low] ไม่ใช่พวกเรา... |
| S07_dan_2.mp3 | N | [grim] เราไม่ได้ปลุกมัน... |
| S07_dan_3.mp3 ★ | N | [grim] เราปลุกบางอย่างที่อยู่ลึกกว่ามัน |
| S08_dan_1.mp3 ★ | S | [shout] วิ่ง! |
| S09_dan_1.mp3 | S | [urgent] แจ็ค! ขยับได้ไหม? |
| S09_dan_2.mp3 | N | [calm, gentle] ไหวไหม... ผมพยุงคุณเอง |

### niran — เสียง Tonce (12 ไฟล์)
| file | lv | line |
|---|---|---|
| S01_niran_1.mp3 | N | [dry] ใช่ แล้วไม่มีใครกดมันด้วย |
| S01_niran_2.mp3 | N | [flat] งั้นก็เหลือทางเดียว |
| S02_niran_1.mp3 | N | [dry] เพิ่งเริ่มเหรอ? |
| S02_niran_2.mp3 | N | [sharp] แดน คุณหน้าซีดนะ |
| S04_niran_1.mp3 | N | [focused] เทอร์มินัลนี่ยังมีไฟ... ลองดู |
| S04_niran_2.mp3 ★ | N | [accusing] คุณรู้อยู่แล้วใช่ไหม แดน? |
| S05_niran_1.mp3 | W | [dry, low] ไม่มีใครบังคับให้คุณมองนะ |
| S06_niran_1.mp3 | W | [quiet] คุณบอกว่าเคยเห็นแค่ข้อมูล |
| S07_niran_1.mp3 | W | [tense whisper] มันกำลังมองอะไร? |
| S08_niran_1.mp3 | N | [sharp] บอกผมทีว่านี่ไม่ใช่แผนของคุณ |
| S08_niran_2.mp3 | S | [shout] แจ็ค! |
| S09_niran_1.mp3 ★ | N | [low] มันไม่ได้ไล่เรา... มันแค่หนี |

### leader — เสียง sato (3 ไฟล์)
| file | lv | line |
|---|---|---|
| S03_leader_1.mp3 | N | [flat] ใครสั่งเปิด? |
| S03_leader_2.mp3 | N | [calm] งั้นเราเหลือเวลาไม่มาก |
| S03_leader_3.mp3 | N | [flat] เดินต่อ... เร็วขึ้น |

### team — เสียง mind (3 ไฟล์)
| file | lv | line |
|---|---|---|
| S03_team_1.mp3 | N | [urgent] หัวหน้าคะ ประตูล่างของ Site B กำลังเปิดค่ะ |
| S03_team_2.mp3 | N | [uneasy] ไม่มีคำสั่งเข้าระบบเลยค่ะ มันเปิดเอง |
| S03_team_3.mp3 | N | [uneasy] และสัญญาณที่จัดประเภทไม่ได้ ก็อยู่ใต้ห้องล่างด้วยค่ะ |

### researcher — เสียงใหม่ จากส่วน A (2 ไฟล์)
| file | lv | line |
|---|---|---|
| S04_researcher_1.mp3 ★ | N | [clinical, flat] ถ้าสถานีตรวจพบการเคลื่อนไหวใต้ห้องล่าง ห้ามเปิดประตูล่างเด็ดขาด |
| S04_researcher_2.mp3 ★ | N | [slowing, strained] สิ่งมีชีวิตตัวใหญ่... ไม่ใช่สิ่งที่เรากังวลที่สุด |

รวม 45 ไฟล์ (ลำดับประกอบฉาก S09: jack_1 → dan_1 → niran_1 → dan_2 → jack_2)

---
## C. SFX (ElevenLabs Sound Effects) — ตั้งชื่อ SFX_{ชื่อ}_{ลำดับ}.mp3
```
SFX_ground_rumble_1: deep ground rumble with falling gravel, large stone cave, ominous, 6 seconds. No music, no voices.
SFX_rockfall_1: heavy rockfall sealing a tunnel entrance, dusty, sudden, 3 seconds. No music, no voices.
SFX_old_lights_1: old fluorescent lights flicker on one after another with electric hum, abandoned station, uneasy, 4 seconds. No music, no voices.
SFX_gate_open_1: huge rusted metal gate grinding open slowly, underground chamber, ominous, 8 seconds. No music, no voices.
SFX_breath_big_1: very large animal slow deep breathing in a stone chamber, heavy, no roar, 6 seconds. No music, no voices.
SFX_step_heavy_1: single enormous heavy footstep on stone floor with dust falling, 2 seconds. No music, no voices.
SFX_step_heavy_2: another enormous heavy footstep on stone floor, slightly softer, 2 seconds. No music, no voices.
SFX_terminal_1: old terminal monitor power-on buzz with brief digital glitch, small metal box, uneasy, 2 seconds. No music, no voices.
SFX_alarm_far_1: distant low emergency alarm pulses muffled by thick walls, tense, 5 seconds. No music, no voices.
SFX_deep_pulse_1: deep repeating underground pulse, very low frequency, unsettling, 6 seconds. No music, no voices.
SFX_run_panic_1: panicked footsteps running through dry undergrowth, one person limping, 4 seconds. No music, no voices.
SFX_sleeper_run_1: huge heavy animal charging through jungle, ground thuds and branches snapping, 5 seconds. No music, no voices.
SFX_tree_hit_1: heavy body swoosh then thud against a tree trunk with wood crack, 2 seconds. No music, no voices.
```
(ฟุตสเตปทั่วไป เสียงบรรยากาศป่า/ถ้ำ มีอยู่แล้วจาก EP9 ใช้ซ้ำได้ ไม่ต้องสร้างใหม่)

---
## D. Prompt ให้ Gemini — ภาพนักวิจัย (ทำครั้งเดียว ไม่ต้องสร้างซ้ำ)
```
Flat 2D vector cartoon character sheet, original character. A Thai male researcher around 45: tired narrow face, short black hair with grey streaks, thin wire-frame glasses, stubble, worn white lab coat over a dark shirt, a plain faded rectangular badge with no text or logo. Show two bust portraits side by side facing the camera: (1) neutral calm expression, (2) strained worried expression. Clean dark outline of medium weight, muted desaturated colors, cold blue-grey tones, plain solid background, no props, no text. Same flat vector style as a dark survival-mystery animated series.
```
ภาพนี้ใช้ครั้งเดียวเป็นภาพบนจอเทอร์มินัล Claude Code จะใส่เส้นสแกนและสัญญาณกระตุกให้เอง

---
## E. ลำดับงานต่อ
1. สร้างเสียง researcher (A) → 2. ทำบทพูดทีละตัวละคร (B) → 3. SFX (C) + ภาพ (D)
4. อัปโหลดขึ้น `ep10/audio/` (เว็บ GitHub) → 5. Cowork ตรวจเชิงเทคนิค → 6. Cowork ทำตาราง cue + CAPTIONS_EMB → 7. Claude Code สร้างฉาก (ตั้ง Sonnet 5.5)
