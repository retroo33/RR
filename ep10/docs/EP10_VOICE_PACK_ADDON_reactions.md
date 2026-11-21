# EP10 — ADD-ON: เสียงปฏิกิริยา (ร้อง สะดุ้ง หอบ ไอ เจ็บ) | ใช้คู่กับ EP10_VOICE_PACK.md
ใช้ voice เดิมของแต่ละตัวละคร | ไฟล์สั้น 0.5–3 วินาที | ★ = ลอง 2-3 take | ตัวอักษรในคอลัมน์ line คือคำร้องที่วางใน ElevenLabs (ปรับสะกดตามที่ได้เสียงเข้าหูที่สุด)
ถ้า voice เดิมทำเสียงร้อง/หอบไม่เป็นธรรมชาติ ให้ใช้วิธีสำรอง: สร้างด้วย Sound Effects ด้วย prompt `[same character] male grunt/gasp, [mood], [duration] seconds. No music, no words.`

## jack — เสียง Mart (12 ไฟล์)
| file | ตำแหน่งในฉาก | line / แท็ก |
|---|---|---|
| S01_jack_3.mp3 | S1 หินถล่มปิดทางกลับ (ก่อน jack_2) | [startled yelp] เฮ้ย! |
| S01_jack_4.mp3 | S1 ฝุ่นลอยหลังหินถล่ม | [coughing] แค่ก ๆ |
| S02_jack_4.mp3 | S2 เดินกะเผลกตามไฟ (ลูป 3 วินาที) | [pained breathing, limping] ซี้ด... อึก... ซี้ด... |
| S05_jack_2.mp3 | S5 ตาเขียวซีดปรากฏ | [sharp inhale, frozen] เฮือก— |
| S06_jack_2.mp3 | S6 ตอนเห็นตัวเต็ม หลัง jack_1 | [gulp, shaky exhale] อึก... ฮ่า... |
| S07_jack_2.mp3 | S7 Sleeper ถอยหลัง | [nervous gulp] อึก |
| S08_jack_2.mp3 ★ | S8 Sleeper พุ่งมาทางเขา | [terrified scream, short] ว้ากกก! |
| S08_jack_3.mp3 ★ | S8 ตอนโดนปัดปลิวกลางอากาศ | [flung through the air, scream trailing] ว๊าาาาา— |
| S08_jack_4.mp3 ★ | S8 ตัวกระแทกต้นไม้ (ตัดสั้น ซ้อนเสียง SFX_tree_hit_1) | [impact grunt, cut short] อั่ก! |
| S08_jack_5.mp3 | S8 วิ่งก่อนโดนชน (ลูป 3 วินาที) | [panting, limping run] ฮึก... ฮึก... ซี้ด... |
| S09_jack_3.mp3 ★ | S9 นอนติดโคนต้นไม้ | [pained groan, dazed] อื้อออ... โอ๊ย... |
| S09_jack_4.mp3 | S9 ลุกขึ้นนั่ง | [coughing, wheeze] แค่ก ๆ... เฮ้อ... |

## dan — เสียง Ake (5 ไฟล์)
| file | ตำแหน่ง | line / แท็ก |
|---|---|---|
| S01_dan_3.mp3 | S1 ฝุ่นหลังหินถล่ม | [short cough] แค่ก |
| S07_dan_4.mp3 | S7 หลัง dan_3 | [slow heavy exhale] ฮ่า... |
| S08_dan_2.mp3 | S8 ไฟดับ ตกใจ | [startled inhale] เฮือก |
| S08_dan_3.mp3 | S8 วิ่งหนี (ลูป 3 วินาที) | [running breath] ฮึบ... ฮึบ... |
| S09_dan_3.mp3 | S9 ช่วยพยุงแจ็ค | [effort, panting] ฮึบ! ฮ่า... ฮ่า... |

## niran — เสียง Tonce (4 ไฟล์)
| file | ตำแหน่ง | line / แท็ก |
|---|---|---|
| S01_niran_3.mp3 | S1 ฝุ่นหลังหินถล่ม | [short cough] แค่ก |
| S08_niran_3.mp3 | S8 เห็นแจ็คโดนปัด | [sharp gasp] เฮือก! |
| S08_niran_4.mp3 | S8 วิ่งหนี (ลูป 3 วินาที) | [running breath] ฮึบ... ฮึบ... |
| S09_niran_2.mp3 | S9 หลังชน | [panting, low exhale] ฮ่า... ฮึ่ม... |

## leader — เสียง sato (1 ไฟล์) และ team — เสียง mind (1 ไฟล์)
| file | ตำแหน่ง | line / แท็ก |
|---|---|---|
| S03_leader_4.mp3 | S3 ตอนเห็นรูปถ่ายเก่า | [short controlled exhale] ฮึ |
| S03_team_4.mp3 | S3 สัญญาณใหม่ขึ้นจอ | [sharp inhale] เฮือก |

รวมเสียงปฏิกิริยา 23 ไฟล์

## SFX เพิ่มเติม (เสียงตัว Sleeper — ไม่คำราม เพราะกลัว ไม่ใช่ดุร้าย)
```
SFX_sleeper_groan_1: very large animal low strained groan, hesitant and frightened, not a roar, stone chamber, 3 seconds. No music, no voices.
SFX_sleeper_panic_1: huge animal panicked heavy snorting and rapid breathing with deep rumbling, fearful, not aggressive, 4 seconds. No music, no voices.
```
ใช้: groan_1 ที่ S7 ตอนมันลังเล / panic_1 ที่ S8 ตอนมันตื่นตระหนกพุ่งออก

## ลำดับเสียงตอน "โดนชน" (S8 → S9) เพื่อให้ Claude Code วางตามนี้
1. S08_jack_5 วิ่งเผลก → 2. S08_niran_3 เฮือก → 3. S08_jack_2 ว้ากกก → 4. SFX_sleeper_run_1 ใกล้เข้ามา
5. S08_jack_3 ร้องตอนลอย → 6. S08_jack_4 อั่ก! + SFX_tree_hit_1 (พร้อมกัน ตัดเสียงร้องกลางคัน)
7. เงียบ 0.5 วินาที เหลือแต่ฝุ่นและเสียงฝีเท้า Sleeper ไกลออกไป → 8. S09_jack_3 อื้อออ
