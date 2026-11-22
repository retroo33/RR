# EP01 — สเตจเสียงพูด (v1) บันทึก

คำสั่ง (รันจาก `no_way_but_up/`):
```
python3 tools/analyze_audio.py ep01/audio ep01/build/audio_report.json
python3 tools/build_audio.py ep01/episode_config.json
python3 tools/qa_audio.py ep01/build/captions_nwbu_ep01_v1.json ep01/build/nwbu_ep01_narration_v1.mp3
python3 tools/mk_cue_table.py ep01/build/captions_nwbu_ep01_v1.json ep01/build/placement_nwbu_ep01_v1.json ep01/build/cue_table_nwbu_ep01_v1.md ep01/episode_config.json
```
ค่าเริ่มต้น template: เว้นก่อนบรรทัดแรกของฉาก 0.30 วิ · ช่องว่างระหว่างบรรทัด 0.45 วิ · เงียบท้ายฉาก 1.5 วิ · ซับ start = เริ่มคลิป+ความเงียบหัว, end = จบคลิป − min(ความเงียบท้าย, 0.3)
ค่าที่ต่างจากเริ่มต้น (ชั่วคราว): S04 เงียบท้ายฉาก 3.0 วิ · S09 เงียบหลังเสียงบรรยาย 3.0 วิ (ที่ว่างให้ fade) · end_tail = 0 (ยังไม่มีข้อความการ์ดท้ายตอน)
สีซับเป็นค่าชั่วคราว (รออนุมัติ): นที #6EC1FF · ภาคิน #FF8A7A · มีนา #FFD27A (S09 VO ใช้สีนที)
แก้ในสำเนา: build_audio.py (regex อ่านตาราง VOICE_PACK ไม่ตรงรูปแบบ NWBU + ใส่ TIMELINE อ่านลำดับบรรทัดจากตาราง) · qa_audio.py (ตัดบรรทัด "S6 first cue" ของ EP10 → แสดง cue แรกต่อทุกฉาก)
งบเวลา (ผู้ใช้ตัดสิน): S01 22 | S02 18 | S03 16 | S04 21.6 | S05 19 | S06 24 | S07 22 | S08 22 | S09 18 = 182.6 วิ. S04 ตอนนี้ยาว 21.59 วิ (เสียง+เงียบท้าย 3.0) พอดีงบ ไม่ต้องแก้ไทม์ไลน์/mp3/ซับ. ไทม์ไลน์เสียงยังเรียงต่อกันตามจริง (118.42 วิ) ไม่ได้เว้นตามงบ.
สถานะ: build_audio.py เปลี่ยนเป็นเริ่มฉากตามงบสะสมแล้ว แต่ S09 ชนเงื่อนไขหางเงียบ ≥2 วิ (VO จบเลยจบฉาก 0.57 วิ ที่ 50%) build หยุด ไฟล์ mp3/captions/cue_table ใน build/ ยังเป็นรุ่นเรียงต่อกัน 118.42 วิ (ล้าสมัย) จนกว่าจะตัดสิน S09
