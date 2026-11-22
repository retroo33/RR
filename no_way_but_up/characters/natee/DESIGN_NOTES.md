# NATEE (นที) — design notes (NO WAY BUT UP EP.01)

Standalone module (ไม่พึ่งเอนจิน Stranded; ไม่คัดลอกหน้าตา/สี/กฎของ Stranded). Interface อ่านจากรูปแบบ `drawXxx(ctx, x, y, scale, state)` ของเอนจินเท่านั้น
เพื่อให้เสียบเข้า `drawScene()` ของสำเนาเอนจินใน `no_way_but_up/` ได้ภายหลัง.

## ไฟล์
- `natee.js` — โมดูล: `NATEE.draw(ctx,x,y,sc,state)`, `NATEE.rig(state)`, `NATEE.EXPR`, `NATEE.POSE`, `NATEE.exprMix`
- `props.js` — พร็อปทดสอบ (แก้ว เอกสาร โทรศัพท์ กระเป๋าสตางค์ กล่อง เก้าอี้ โต๊ะ) ไม่ใช่งานศิลป์ฉากจริง
- `natee_test.html` + `render_natee.js` — หน้าทดสอบ + สคริปต์ headless (Playwright): `node render_natee.js png`
- `png/natee_A_poses.png` (ทุกท่า), `png/natee_B_expressions.png` (สีหน้า), `png/natee_C_joints_zoom3x.png` (ซูม 3 เท่าที่ข้อต่อ)

## รูปลักษณ์
อายุ 27, ผมสั้นดำเรียบ, สูงกลาง ผอมนุ่ม, ตากลมนุ่ม คิ้วโค้ง หน้าเปิด, เชิ้ตฟ้าอ่อนพับแขน (ข้อพับสีครีม), กางเกงสีเข้ม, ชุดเดียวทั้งตอน.
โทนประจำตัว ฟ้า-ครีม. สีซับ `NATEE.SUB_COLOR = #9FD3F5` (**ชั่วคราว รออนุมัติ**). สีทั้งหมดอยู่ใน `NATEE.COL`.

## วิธีทำข้อต่อ (ไร้รอยต่อ แต่โค้ดรู้โครง)
1. **โครง (rig)** — `rig(state)` คืนตำแหน่งทุกข้อต่อ: ข้างใกล้ `N` / ไกล `F` → `shN elN wrN` (ไหล่→ศอก→ข้อมือ), `hpN knN anN` (สะโพก→เข่า→ข้อเท้า), รวม `hip neck head`.
   ลำดับ: ลำตัว (hip→neck→head) → แขน (shoulder→elbow→wrist→hand) / ขา (hip→knee→ankle→shoe). ท่าส่งเป็น "เป้าหมาย" (ข้อมือ/ข้อเท้า) แล้ว **two-bone IK** หาศอก/เข่า (เข่างอไปข้างหน้า, ศอกงอลง) — ท่าเดิน/นั่ง/ถือของใช้กลไกเดียวกัน.
2. **การวาด** — แต่ละแขน/ขาเป็นลิสต์ของ capsule แบบเรียว (วงกลมสองปลาย + เส้นสัมผัส) ที่ทับกัน ไม่ใช่ชิ้นแยกต่อกัน:
   - *outline pass*: ระบายสีเส้นขอบ (หนา O=2.6) ให้ทุกส่วนของแขน/ขา/ลำตัว/คอ/หัวก่อน → *fill pass* ระบายสีเนื้อทับ ⇒ ไม่มีเส้นตัดภายในที่ศอก ข้อมือ เข่า ข้อเท้า และคอ-ไหล่
   - ผิวหนังต่อเนื่อง ศอก→ข้อมือ→มือ เป็นสีเดียว (ข้อมือไม่มีรอย); แขนเสื้อคลุมไหล่→ศอก→ ~40% ของปลายแขน แล้วมีแถบครีมขวางเป็นข้อพับผ้า (อยู่กลางปลายแขน ไม่ใช่ที่ข้อต่อ)
   - ขาเป็นกางเกงเส้นต่อเนื่องสะโพก→เข่า→ข้อเท้า; รองเท้าวาดก่อนแล้วกางเกงทับปลาย (เปลี่ยนสี ไม่มีเส้น)
   - **ไหล่/สะโพกข้างใกล้**: หลังวาดแขน/ขา มีแพตช์สีเดียวกับเสื้อ/กางเกง (clip เฉพาะในลำตัว/เชิงกราน) ลบส่วนโค้งเส้นขอบของต้นแขน/ต้นขาที่ทับลำตัว ⇒ ไหล่/สะโพกต่อเนื่อง
   - ลำดับชั้น: ขา+แขนไกล → เชิงกราน/ลำตัว/คอ/หัว → พร็อปกลาง → ขา+แขนใกล้ → พร็อปบน (`state.props = {F,mid,N,top}` เป็นฟังก์ชัน `(ctx, s)`)
3. **มือ**: capsule ผิวสีเดียวกับปลายแขน (relax, grip, fist, flat, point, type, pinch, open) รูปแบบการ์ตูนง่าย นิ้วรวมกัน.

## State ที่ใช้
`fw`(+1/-1 ทิศหน้า), `dir`, `t`, `hipH`, `lean`, `headTilt`, `walk/ph/stride` (เดินตามเฟส), `fN fF` (เป้าข้อเท้า), `hN hF` (เป้าข้อมือสัมบูรณ์) หรือ `hNr hFr` (สัมพัทธ์ไหล่), `E` (ชื่อสีหน้าหรืออ็อบเจกต์จาก `exprMix`), `handN/handF`, `props`.

## ท่า (`NATEE.POSE`) ที่ทดสอบ
stand, walkPass (กลางก้าว), walkContact, walkBox (เดินถือกล่อง), sitChair, sitFloor, armRaise (ยกแขน/งอศอก), coffee (แก้วกาแฟ), typing, mouse (คลิกเมาส์), doc (เอกสาร), phone, wallet.

## สีหน้า (`NATEE.EXPR`)
neutral + happy (ยิ้มดีใจ), doubt (สงสัย/ขมวดคิ้ว), shock (ช็อก), painHold (เจ็บแต่ข่ม), sadStill (นิ่งเศร้า), exhausted (หมดแรง), tiredPolite (เหนื่อยแต่สุภาพ), hesitate (ลังเล), resolute (ตัดสินใจ/มุ่งมั่น).
ปากเป็นเส้นเดียว (ไม่มีฟัน/ลิ้น); ช็อกเป็นวงรีปิดสนิทสีเข้มไม่มีฟัน. ยิ้มมีเฉพาะ happy; tiredPolite โค้งน้อยมากโดยตั้งใจ ส่วนอื่นเรียบหรือโค้งลง.

## ข้อจำกัดที่ยังแก้ไม่ได้ / ควรรู้
- มุมมองเดียว: 3/4 ด้านข้างหันซ้าย/ขวาด้วย `fw` ยังไม่มีหน้าตรงเต็ม/หันหลัง/โปรไฟล์ล้วน; ปลายเท้า/มือตรวจเฉพาะท่าที่ทดสอบ
- IK เลือกศอก/เข่าด้วยฮิวริสติก (ศอกลง เข่าหน้า); ถ้าเป้าหมายไกลเกินแขนยาว มือจะหยุดสุดแขน (ไม่ถึงเป้า) — ต้องตรวจเฟรมจริงทุกฉาก
- แพตช์ไหล่/สะโพกทำเฉพาะข้างใกล้ ส่วนข้างไกลอยู่หลังลำตัว ถ้าท่าใหม่ทำให้แขน/ขาไกลมาอยู่หน้าลำตัวจะเห็นเส้นขอบที่ต้นแขน
- มือไม่ห่อวัตถุจริง: แก้ว/โทรศัพท์วาดหลังมือ/หน้ามือแบบพร็อป; ท่ายกแขนใกล้หัวต้องตรวจไม่ให้ทับหน้า (ท่า armRaise ปัจจุบันไม่ทับ)
- ท่านั่งพื้น (sitFloor) ยังหยาบ; ผ้าไม่มีฟิสิกส์ ผมไม่ขยับ; เงา/แสงแบน (ฉากจะเป็นคนใส่ LOOKS)
- ไม่มีลิปซิงก์ (ยังไม่ได้ทำ), ไม่มีเลือด/บาดแผล, ชุดเดียว (ตามสั่ง)
- เส้นขอบเป็นสีเข้มเดียว (ยังไม่ผ่านการเทียบกับ LOOKS หลายชุด); `renderAt`/แคชชั้นตัวละครยังไม่ผูกกับเอนจิน (ยังไม่ได้ทำสเตจ)

---

# v2 — high-detail pass (ไฟล์ใหม่ทั้งหมด; v1 ไม่ถูกแตะ)

ไฟล์ใหม่: `natee_v2.js`, `props_v2.js`, `natee_v2_test.html`, `render_natee_v2.js`, `bench.js`, `png_v2/*` (รันซ้ำ: `node render_natee_v2.js png_v2`; วัดเวลา: `node bench.js natee_v2.js`).
Interface เดิม: `NATEE.draw(ctx,x,y,sc,state)`, `NATEE.rig(state)` (+ pose `walkMid`, `footCycle`, `handGeom/armGeom/legGeom`). โมดูลที่ 2 ตัวละครใช้พร้อมกันได้ (ไม่มี state ร่วมนอก cache gradient/Path2D).
**แสงหลักเดียว: บนซ้าย (world space) ทุกท่า** — เงา 2 โทนทำด้วยการเลื่อนสีสว่างไปทางแสงแล้ว clip (ค่า `LT`).

## สิ่งที่เปลี่ยน
**หน้า** — น้ำหนักเส้น: ขอบนอก 2.6 > เปลือกตาบน 2.0 > คิ้ว/ปาก ~1.9 > จมูก/ใบหู/รอยพับเปลือกตา/ขอบตาล่าง 0.9–1.2 (สีน้ำตาลเข้ม ไม่ใช่สีขอบนอก). ตา: เปลือกตาบน+รอยพับ, ไอริสไล่เฉด (radial) + ไฮไลต์ 2 จุด, ขอบตาล่างบาง, ถุงใต้ตาเฉพาะ `exhausted/tiredPolite/sadStill(เบา)`. โครงหน้า: head path มีกราม/คาง (ตามการหัน), จมูกมีมวล + เงาด้านตรงข้ามแสง + ไฮไลต์ปลายจมูก, ใบหูมีเส้นใน+เงาติ่ง. ผิว 2 โทน + เงาใต้ผม ใต้คาง ข้างคอ. ผม: ปลายผมหน้าเป็น 5 ปอย, เส้นแบ่งปอย, ไรผม, ไฮไลต์สะท้อน (ยังสั้นเรียบ ไม่เซ็ต).
สีหน้า: `tiredPolite` ปรับให้เหนื่อยแต่สุภาพ (คิ้วโค้งอ่อน, ยกมุมปากน้อยมาก **สมมาตร**), `doubt/hesitate` ปากเป็นเส้นสั้นเกือบตรง ปลายลงเล็กน้อยและ**เลื่อนทั้งเส้นไปด้านข้าง** (ไม่มีมุมปากข้างเดียวยก) ดูที่ `natee_v2_E3_expressions_realsize.png` (พิกเซลจริง 1:1 ที่สเกลครึ่งตัว 5.5 ในเฟรม 1080x1920).

**ชุด** — เสื้อ: ปกมีปีกสองข้าง (ปีกนำ/ปีกไกลสั้นกว่า) + ขอบปก (piping ครีม) + ช่องคอ, แถวกระดุม 5 เม็ด (2 รู), ขอบแผ่นกระดุม, กระเป๋าอก 1 ใบ, ไหล่มีมวล/อกกว้างกว่าเอว/ชายเสื้อบาน, ชายเสื้อใส่ในกางเกงครึ่งหนึ่ง (อีกครึ่งห้อยทับเข็มขัด), เงาพับใต้รักแร้/ชายเสื้อ, แขนพับ 2 ชั้น + ขอบข้อมือ. รอยพับที่ศอก = **เงาฟุ้ง (radial)** ด้านในของมุมงอ ความเข้มตามมุมงอ (ศอกตรง = ไม่มีเงา) ไม่ใช่เส้น. กางเกง: เงา 2 โทน, รอยกลางขา (ไฮไลต์จาง **หยุดก่อนถึงเข่า** ไม่ข้ามข้อต่อ), เข่า = เงาฟุ้งด้านในมุมงอ + ไฮไลต์หัวเข่า (เฉพาะเมื่องอ), กระเป๋าข้าง, ห่วงเข็มขัด 3 ห่วง + เข็มขัดพร้อมหัวเข็มขัด, ปลายขา 2 ชั้นซ้อนที่เหนือข้อเท้า.
**รองเท้า** (Path2D สร้างครั้งเดียว) — หัวรองเท้า (toe cap) + ตะเข็บ, เชือก+รูร้อย, ลิ้น, ส้น (heel counter), ปากรองเท้าแบบบุนวม, พื้นหนา + เส้นกลางพื้น (midsole), ถุงเท้าโผล่ระหว่างปลายขากับปากรองเท้า. **วงจรเท้าเดิน** `footCycle`: ส้นกระแทก (ปลายเท้าเชิด) → ราบ → ส้นยก/ปลายเท้างอ (pivot ที่ปลายเท้า ไม่จมพื้น) → ลอย (ปลายเท้าห้อย) — ข้อเท้าถูกคำนวณจาก pivot จึงสอดคล้องกับ IK.
**มือ** — ฝ่ามือ + 4 นิ้ว (2 ข้อ, ความโค้งต่อนิ้ว) + นิ้วโป้งแยก + เส้นแยกนิ้วบาง; ผิวต่อเนื่องจากปลายแขน (ข้อมือไม่มีรอย). ท่า: relax, grip, flat, type, mouse(คลิก), point, pinch, open. ท่ายืน: แขนห้อยไปด้านหลังต้นขาเล็กน้อย; มือไกลซ่อนหลังขา.
**ท่าเดิน** — `walkContact` (ส้นกระแทกหน้า / ส้นยกหลัง), `walkMid` (แขนแกว่งชัด เท้าลอย), `walkPass` (ท่าผ่าน เข่ายก). แขนแกว่งตามเฟสเท้าตรงข้าม (ตัวแปร `armSwing`, `armPh`).
**โน้ตบุ๊ก** (`props_v2.js`) — วาดมุม 3/4: ฝาจอเปิดเอนหลัง มีจอฟ้า+กรอบ, ตัวเครื่อง/แป้นพิมพ์เป็นแผ่นสี่เหลี่ยมด้านขนานพร้อมแถวปุ่ม, ด้านข้างเครื่อง; ท่าคลิกมีเมาส์แยก.

## วิธีข้อต่อใน v2 (กฎเดิมยังบังคับ)
ยังใช้ capsule เรียวซ้อน + outline pass ก่อน fill เหมือน v1. เพิ่ม: เงาพับเป็น radial blob จางๆ ด้านในมุมงอ (ศอก/เข่า) ไม่มีเส้นข้ามข้อต่อ; รอยกลางขาหยุดก่อนเข่า; แถบข้อพับแขนอยู่กลางปลายแขน; ส่วนบนของขาที่ห้อยลงถูก clip ที่ชายเสื้อ (ไม่ให้วงสะโพกทับเสื้อ) และแพตช์สีกางเกงลบเส้นขอบวงต้นขาในเชิงกราน; แพตช์ไหล่ (ข้างใกล้).
ตรวจแล้วด้วยภาพซูม 3 เท่า `png_v2/natee_v2_C_joints_zoom3x.png` (ไหล่ ศอก ข้อมือ สะโพก เข่า ข้อเท้า × ยืน/เดินผ่าน/ถือแก้ว/นั่ง): ไม่เห็นเส้นตัดที่ข้อต่อทั้ง 6 จุด **ยกเว้นข้อเท้า**: ปากรองเท้า (collar) คือขอบของเสื้อผ้า/รองเท้าที่ตั้งใจให้มี (ถุงเท้าต่อเนื่องเข้าไปในรองเท้า) ไม่ใช่รอยต่อของชิ้นร่างกาย.

## ผลวัดเวลา (ms ต่อการวาดนที 1 ตัว; headless Chromium software raster บน sandbox, canvas 1080x1920, รวม getImageData ต่อเฟรม; ตัวเลขสัมพัทธ์สำคัญกว่าค่าสัมบูรณ์)
| สถานการณ์ | v1 | v2 |
|---|---|---|
| ยืน สเกล 2.6 | ~1.6–2.0 | ~6.3–6.7 |
| เดินผ่าน สเกล 2.6 | ~1.6–1.8 | ~6.3–7.3 |
| ยืน สเกล 3.2 (เต็มตัวในเฟรม 1080x1920) | ~1.9–2.0 | ~6.5–6.7 |
| ยืนไกล สเกล 1.2 | ~0.9 | ~3.5–3.8 |
v2 ≈ 3.5–4 เท่าของ v1. งบรวม 33 ms/ฉาก (2 ตัวละคร + ฉากหลัง): นที 2 ตัวแบบ v2 ≈ 13 ms (~40% ของงบ) — **ยังไม่ได้ลดรายละเอียดใดๆ** ตัวเลขนี้เป็นค่าวัดที่สร้างภาพบน CPU; export ด้วย renderAt ทีละเฟรมไม่ผูกกับ 30 FPS เรียลไทม์ แต่ยังเป็นงบที่โปรเจกต์ตั้งไว้.
**ข้อเสนอลดต้นทุน (รอคุณตัดสินใจ ยังไม่ทำ):** (1) แคชภาพตัวละครเป็น sprite ต่อ (ท่า, สีหน้า, ทิศ) เมื่อท่าไม่ขยับ (ช็อตนิ่ง/พูด) และขยับเฉพาะหัว/แขน; (2) ตัวละครที่อยู่ไกล/เล็ก ใช้ระดับรายละเอียดต่ำ (ข้ามเส้นนิ้ว, ลูกกระดุม, รูร้อย, soft shade) ที่สเกล < ~1.5; (3) สร้าง Path2D ล่วงหน้าสำหรับหัว/ผม/ลำตัวเมื่อ `dir` ไม่เปลี่ยน; (4) ลด clip ซ้อน (shade 2 โทน) ด้วยการวาดเงาเป็นรูปสำเร็จแทนวิธี clip+shift; (5) ตัด gradient ไอริสเป็น sprite ล่วงหน้า. จากการทดลอง ต้นทุนส่วนใหญ่อยู่ที่ลำตัว/หัว (stroke เส้นขอบใหญ่ + clip) ไม่ใช่มือ/รองเท้า.

## ข้อจำกัดที่ยังมี (v2)
- มุมมองยัง 3/4 ด้านข้างเท่านั้น (ไม่มีหน้าตรงเต็ม/หลัง); ท่ายืนปัจจุบันยังดูค่อนข้างห่อไหล่ เพราะแขนใกล้ห้อยทับด้านหน้าต้นขาในมุม 3/4 (มือใกล้ซ่อนหัวเข็มขัดในบางมุม)
- มือแบบกลุ่มนิ้วการ์ตูน: ท่า grip (ถือแก้ว) เป็นกำปั้นก้อน นิ้วไม่ห่อวัตถุจริง; เส้นแยกนิ้วเป็นเส้นบางเท่านั้น
- ท่านั่งพื้นยังหยาบ; โน้ตบุ๊กจอเป็นภาพตกแต่งเท่านั้น; เก้าอี้/โต๊ะเป็นพร็อปทดสอบ
- แสงบนซ้ายคงที่ ยังไม่ผูกกับ LOOKS ต่อฉาก (ฉากที่แสงมาจากทิศอื่นต้องแก้ `LT` + สีเงา)
- ปากเป็นเส้น/วงรีทึบเท่านั้น (ไม่มีลิปซิงก์); ถุงใต้ตา/รอยข้างปากเป็นเงาจาง
- ยังไม่ได้ตรวจผ่านฉากจริง/กล้อง/ซับ (ไม่ใช่ขอบเขตงานนี้)

---

# v3 — drawing style matched to the reference (style only)

Files (all new; v1/v2 untouched): `natee_v3.js`, `props_v3.js`, `natee_v3_test.html`, `render_natee_v3.js`, `natee_compare_v2_v3.html`, `render_compare_v2_v3.js`, `png_v3/`.
Render: `node render_natee_v3.js png_v3` and `node render_compare_v2_v3.js png_v3/natee_v3_F_compare_v2_v3.png`. Bench: `node bench.js natee_v3.js`.

## What changed vs v2
- Outline: thin brown-gray `#43352f` (not black), ~3 px at ~1040 px tall; weight varies slightly via a static wobble hash (constant per pose, no per-frame jitter).
- Colour: flat muted pastel; only a few light shade spots (elbow/knee wedges gated by bend, one torso sliver). One light direction. No 2-tone shading, no highlights.
- Grain: per-colour pre-baked CanvasPatterns built once in `setTexture`/`bakePatterns` (grain only, no blotches).
- Face: big white circle + big black dot, no highlights; line brows; small-line mouth; cheeks only on smiling expressions; `lookX`/`lookY` move the pupil; `blink`/`autoBlink`. Eyelid shapes kept on exhausted, sadStill, painHold, tiredPolite. Mouth-side and eye-bag lines removed. tiredPolite mouth is flat/slightly down; doubt and hesitate flat or shifted, no smirk.
- Proportions: head ~1/5 of height, slim body, long legs, slender arms, simple hands with a clear thumb.
- Hair: one flat mass + 5 darker strand lines.
- Outfit: two-wing collar, one button row, chest pocket, cuff edge, small elbow/hem shapes.
- Fixes: upright relaxed stand (arms hang, hands off thighs); upright walk, arms opposite to legs, stride 24; near arm no longer oversized and no wedge over the torso in the half-body shot.
- Joints: same v2 rig and union-of-capsules method (outline pass, then fill pass), so no seam lines; checked at 3x in `natee_v3_C_joints_zoom3x.png` (stand, walkPass, coffee, sitChair).

## Performance (ms per draw incl. getImageData, headless software canvas, 3 runs; relative only)
| case | v2 | v3 |
|---|---|---|
| stand @2.6 | 6.0 / 6.1 / 6.2 | 3.0 / 3.8 / 3.0 |
| walkPass @2.6 | 6.0 / 6.5 / 6.1 | 3.3 / 3.3 / 3.2 |
| stand-far @1.2 | 3.4 / 3.2 / 3.4 | 1.7 / 1.7 / 1.8 |
| stand @3.2 | 6.5 / 6.5 / 6.2 | 3.8 / 4.2 / 3.8 |
v3 is about 45% cheaper. Two characters ≈ 7 ms of the 33 ms budget in this environment.

## Limitations
- Grain is per-colour patterns, not one overlay layer on the whole character; very close zoom may show tile repetition.
- Wobble is static per pose; a pose change changes the wobble, which can read as a small shimmer.
- Small step at the waist/pelvis on the near side in the half-body shot; stand legs still read slightly bent at the knee.
- Labels in PNGs are English (no Thai font in the render machine).
- Subtitle colour `#9FD3F5` is still provisional.

# Natee - LOCKED = v6b (final, approved)

Module: `natee_v6b.js` (global `NATEE6B`) + `props_v6b.js`. Earlier versions (v1 ... v6) are kept untouched for history. v6b is v5h's design plus the v6 poses/expressions and the v6b patch.

## Locked decisions
- Design = v5h (hair A 3-tone, no belt, no collar, shallow V neck), carried through v6 and v6b.
- Walk cycle arms = v6 style: default `armSwing` 15, `armLift` 7 (module defaults changed in v6b; pixel diff 0 vs the approved stand-still and 8 walk frames). The v5h arm swing (32 / 24) was REJECTED; it can still be requested explicitly via `armSwing`/`armLift`.
- Shirt hem is untucked, hanging over the trousers. Locked.
- Sit pose: far hand target `[14, 92]`, pocket slit clipped to the trousers (no black tick under the near hand). Neck: soft under-chin gradient shade, no hard strip.

## Known limits (accepted, deferred)
- Side turn reaches about 3/4 only (`dir` 1.0). A full profile turn is postponed.
- Look up / look down are done by shifting eyes, brows, nose and mouth, not by rotating the head.
- Breathing is subtle (shoulders ~5 units peak-to-peak, ~17 px at scale 3.2). An optional pose `standBreath60` (breath 3.84, about +60%) exists but is NOT used until approved.
- Walk knee swing (lifted leg, perpendicular distance from the hip-ankle line): 51.5 / 42.4 / 51.0 units at frames 3/8, 4/8, 7/8 with `lift` 28. Optional `lift` 14 gives 42.5 / 33.7 / 41.9. Not applied by default.

## Usage
- Poses: `POSE.standStill`, `standBreath`, `standBreath60` (option), `sitChair`, `coffee`, `sipCup`, `sideTurn`, `lookUp`, `lookDown`, `handsEmpty`; walk via `{walk:1, ph:k/8, ...}`.
- Expressions: neutral, tiredPolite, painHold, resolute, shock, betrayed, heldAnger, teary, forcedSmile; speech mouths mm/ah/ee/oh/ou (`mouth`), `blink` 0..1.
- Verify: `node render_natee_v6b.js png_v6b`; bench `node bench.js` (16.7-22.9 ms per full-frame draw incl. getImageData, under the 33 ms budget).
