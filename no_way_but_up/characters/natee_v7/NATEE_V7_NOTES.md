# NATEE v7 — บันทึกโมดูล (ระดับ 1) · NO WAY BUT UP EP.03

โมดูลใหม่ `natee_v7.js` (global `NATEE7`) + `natee_v7_poses.js` (`NATEE7P`) + props ใน `no_way_but_up/props/`.
**ไม่แก้** `natee_v6b.js` หรือไฟล์ตัวละครเดิมใด ๆ — v7 เริ่มจากสำเนา v6b แล้วเพิ่มความสามารถ ตรวจแล้วว่า state เดิมของ v6b เรนเดอร์ผ่าน v7 **ต่าง 0 พิกเซล** (36 state: `qa/regress_v6b.js`).

## ที่เพิ่มเทียบกับ v6b
| ของใหม่ | วิธีใช้ |
|---|---|
| หมุนทั้งตัวรอบสะโพก (ท่านอน/ล้ม) | `st.rot` (rad, + = ตามเข็ม) · แสงหลักยังมาจากซ้ายบนในโลกจริง (ชดเชยการหมุนให้) |
| เป้าหมายมือ/เท้าแบบแกนหน้าจอ | `hNs/hFs` = มือเทียบ**ไหล่** · `hNw/hFw` = มือเทียบ**สะโพก** · `fNw/fFw` = ข้อเท้าเทียบสะโพก (ไม่ขึ้นกับ rot/lean) |
| เลือกทิศศอก/เข่า | `elbowPrefN/F`, `kneePrefN/F` = เวกเตอร์หน้าจอที่ศอก/เข่าควรชี้ไป |
| ตำแหน่งหัวแบบระบุ | `headW` = หัวเทียบคอ (แกนหน้าจอ) |
| ลำตัวสมมาตรหน้า/หลัง | `front` 0..1 (ไหล่-สะโพกซ้ายขวาเท่ากัน, หูสองข้าง) |
| มุมหลัง | `view:'back'` (+ `front:1, dir:0`): ท้ายทอยผม 3 โทน, ปกเสื้อด้านหลัง/แนวตะเข็บ, รองเท้ามองจากหลัง |
| สีหน้าร้องไห้ | `E:'cry'` (น้ำตาไหลเป็นทาง + ปากเปิดโค้งลง ไม่มีฟัน), `E:'exhaustedTear'` · `shock`/`exhausted` ใช้ของ v6b |
| ตรวจระยะเอื้อม | `rig(st).reachErrN/F` > 0 = มือไม่ถึงเป้า (แขนจำกัด 100 หน่วย) |

พิกัด: ตัวละครสูง ≈325 หน่วย, ใช้หน่วยเดียวกับ props. `NATEE7.draw(ctx, x, y, sc, st)` เหมือน v6b (x,y = จุดพื้นใต้สะโพก, y ขึ้น = ลบ).

## แขน FK (เพิ่มหลัง PR แรก)
ต่อแขน N/F: `shA` (มุมต้นแขน) · `elA` (ศอก 0=ตรง..~150, เครื่องหมาย = ทิศพับ) · `wrA` (ข้อมือ ±70°) — องศา แกนหน้าจอ: 0 = ชี้ลง, +90 = ไปทาง +x, 180 = ขึ้น; ท่อนแขนล่าง = shA+elA, มือ = shA+elA+wrA.
ใส่ `shA`+`elA` ครบ = ใช้ FK แทน IK; ไม่ใส่ = IK เดิม (v6b ต่าง 0 พิกเซล). `wrA` ใส่เดี่ยว ๆ ใช้ร่วมกับ IK/`holdAt` ได้ (มือพับตามท่อนแขนล่างที่ IK แก้).
มือหมุนตามข้อมือ ต่อเนื่องกับท่อนแขนล่างในรูปร่างเดียวกัน (ซูม 3× ใน sheet 5). preset มือ (relax/grip/...) ใช้ร่วมได้.
กฎธรรมชาติ: `NATEE7P.hang('N'|'F')` = แขนห้อย ศอกงอ ~12° ข้อมือตกเล็กน้อย. ท่าที่ใช้ FK แล้ว: stand, standBack, walkBack, slumpBack, armOutBack, grab, kneel, sitChair, hugFace, fall. ท่าอื่นยังเป็น IK.
`blend/seq` lerp shA/elA/wrA ต่อเนื่อง; ถ้าท่าหนึ่ง IK อีกท่า FK จะแปลง IK→FK อัตโนมัติ (`toFK`). `holdBlend(st,x,y,sc,side,wx,wy,w)` = ให้มือจับจุดด้วยน้ำหนัก w โดยคงความรู้สึกศอก/ข้อมือของ FK.

## ท่าล้ม/เป็นลม (`fall`, โปรไฟล์ล้วน)
`NATEE7P.faintAt(p)` (p 0..1; `pose('fall',{k:p})` เหมือนกัน) 8 คีย์: เกาะตู้ → มือไหลลง → เข่าพับทั้งสอง สะโพกหย่อน หลังงอหัวก้ม → สะโพกถึงพื้น ลำตัวเอนไปข้างหลัง → ไหล่ตาม ขาซ้อน → กลิ้งหันเข้าหากล้อง → หัว/แขนลงทีหลัง (lag 0.12 ไม่เด้ง) → จบ `lieSide(side:-1)`. ล้มออกจากทิศที่หันหน้า (หัวไปซ้าย; กลับด้านด้วยการ mirror). แขนห้อยตามแรงโน้มถ่วง (FK) ไม่กางแขน. เวลาเล่น: `p = faintEase(u)` (ช้าตอนต้น เร็วเมื่อใกล้พื้น). ตาปิดตามค่า `blink`.
ข้อจำกัด: ช่วงกลิ้ง (p .6–.85) มุมมองเปลี่ยนจากโปรไฟล์เป็นหน้า (front) ทีละน้อยเพื่อจบที่ lieSide.

## ท่า (`NATEE7P.pose(name, opts)`) — ระดับ 1
| ชื่อ | ท่า | opts |
|---|---|---|
| `stand` · `standBack` | ยืน (3/4) · ยืนมองจากหลัง | |
| `walkBack` | เดินออกจากกล้อง (2 จังหวะ) | `k:0\|1` |
| `slumpBack` · `armOutBack` | หลังค่อม/หัวก้ม · ยกแขนข้างตัว | |
| `grab` | เกาะ/พิงของ (มือจับจุดที่กำหนด) | `k` 0..1 = ย่อตัว/ไหลลง |
| `kneel` | เข่าทรุดสองข้าง ตัวฟุบ | |
| `fall` | ล้มโปรไฟล์ (ดูหัวข้อด้านบน) | `k` 0..1 |
| `lieSide` | นอนตะแคงบนพื้น เข่างอ | `side` +1 = หัวขวา, −1 = หัวซ้าย |
| `lieBed` | นอนหงายบนเตียง | `side`, `recline` 0..1 (ยกหัวเตียง/กึ่งนั่ง) |
| `sitWall` | นั่งพิงผนัง เข่าชัน (ผนังอยู่ซ้าย) | |
| `hugFace` | ซุกหน้าในแขนบนเข่า | |
| `hugRest` | หน้าพักบนแขนไขว้ ตะแคงหน้า ร้องไห้ | |
| `sitWallCry` | เงยหน้าพิงผนัง ร้องไห้ | |
| `sitChair` | นั่งเก้าอี้ออฟฟิศ เอนหน้า | `hipH` = `chair.hipH` |

กลับซ้าย-ขวา: `pose(name,{fw:-1})`. ท่าอื่นในพรอมต์ (เดินช้า/เซ ฯลฯ) = ระดับ 2 ยังไม่ทำ.

### เปลี่ยนท่าต่อเนื่อง (interpolate)
```js
const st = NATEE7P.seq([[0,pose('stand')],[1,pose('grab',{k:0})],[2.6,pose('grab',{k:1})],[3.4,pose('kneel')],[4.4,pose('fall',{k:.7,side:1})],[5.6,pose('lieSide',{side:1})]], t);
NATEE7P.blend(a, b, k)   // ผสมสองท่า (ตัวเลข/เวกเตอร์ lerp, สีหน้าผสมด้วย exprMix, มือสลับที่ k>.5)
```
ตัวอย่างครบอยู่ใน `qa/natee_v7_renderAt.html` (`window.renderAt(t)`, 1080×1920).

## Anchor
- **มือเกาะจุดในโลก**: `NATEE7P.holdAt(st, x, y, sc, 'N', wx, wy)` → ตั้ง `hNs` ให้มือไปที่จุด; คืน `{ok, err}` (`err`>0 = เกินระยะแขน มือหยุดสั้นกว่าเป้า ไม่ยืดเกิน).
- **นั่งเก้าอี้**: `chair = NWBU_PROPS.chairOffice({seatH:74})` → `charX = chairX + chair.anchors.hip[0]*sc`, `charY = chairY`, `st.hipH = chair.hipH`.
- **นอนเตียง**: `bed = NWBU_PROPS.hospitalBed({headAngle: Math.PI/2 - Math.abs(st.rot)})` → `charY = bedY - bed.mattressH*sc`; วาด `bed.draw(...,'back')` → ตัวละคร → `'front'` (ผ้าห่ม) → `'iv'` พร้อม `{ivTo:[wx,wy]}` (สายน้ำเกลือจากถุงลงข้อมือ).
- **ตู้กดน้ำ**: `cooler.along('topEdgeN','sideMid',k, x, y, sc)` = จุดที่มือไหลลงตามขอบตู้ (ใช้คู่ `holdAt`).

## Props (`no_way_but_up/props/`, global `NWBU_PROPS`)
| ไฟล์ | ของ | ตัวเลือก | anchors |
|---|---|---|---|
| `chair_office.js` | เก้าอี้ออฟฟิศ | `fw, seatH, color, variant('padded'\|'mesh'), size, tilt` | seat, hip, backTop, gas, floor |
| `water_cooler.js` | ตู้กดน้ำ+ถังน้ำ+ที่วางแก้ว | `fw, size, body, water, level, cups, spill` | topEdgeN/F, sideMid, lowEdge, panel, tapCold/Hot, cupHolder, trayFront |
| `hospital_bed.js` | เตียงโรงพยาบาล+เสาน้ำเกลือ+ผ้าห่ม | `fw, size, headAngle, blanket, blanketCol, sheet, iv, ivLevel, mattressH` | mattressTop, pillow, headEnd, footEnd, ivBag, ivStand, tray |
เลเยอร์: `draw(c,x,y,sc,'back'|'front'|'iv')` — 'back' วาดก่อนตัวละคร.

## QA
`node qa/render_sheets.js` (sheet 1–4 + `joints`), `node qa/render_renderAt.js` (เวลา + เฟรม 1080×1920 ย่อ), `node qa/regress_v6b.js`.
ผล: เรนเดอร์ฉากเต็ม 1080×1920 ≈ 14 ms/เฟรม (งบ 33 ms) · v6b==v7 0 พิกเซล · ซูมข้อต่อ 3× ใน `qa/frames/v7_joint_zoom_3x.jpg` ไม่เห็นรอยต่อ.

## ข้อจำกัดที่ยังมี (ตรง ๆ)
- **ท่าล้ม**: เฟรมกลาง (p≈.57) ท่อนล่างยังดูแข็งเล็กน้อย; ท่าอื่นนอกรายการ FK ด้านบนยังใช้ IK (ศอก/ข้อมือเป็นแบบเดิม).
- **หน้าตรง** (`front`) ใช้ได้ (แก้มุมให้ตัวนอนตะแคง) แต่รองเท้าในมุมหน้า/หลังยังเป็นแบบโปรไฟล์ (หลังมีแบบเฉพาะแล้ว หน้ายังไม่มี) — ระดับ 2.
- **มุมหลัง** ทำเฉพาะท่าที่สมมาตรหน้า-หลัง (ยืน/เดิน/ก้ม-หัวตก/ยกแขนข้างตัว); ท่าที่เอนตัวไปข้างหน้า ซุกหน้า นั่ง ฯลฯ ยังไม่มีมุมหลัง; เก้าอี้/เตียง/ตู้ ยังมีมุมข้างอย่างเดียว.
- **มุมสูง** (สเกลซ้อนลง) ยังไม่ทำ (ระดับ 2).
- นอนตะแคง: แขนที่ทับพื้นถูกหัว/ลำตัวบังเกือบหมด; ศีรษะกับไหล่ซ้อนกันนิด (อ่านเป็นท่านอนได้ แต่ยังไม่ละเอียด).
- `hugFace`: ปิดหน้ามิดด้วยแขน+ผมเกือบหมด (ตั้งใจ) แต่ตาข้างหนึ่งอาจโผล่ขึ้นกับมุมกล้อง/ขนาด — ตรวจเฟรมจริงเมื่อใช้ในฉาก.
- เตียง: สายน้ำเกลือเป็นเส้นโค้งวาดตามข้อมือ (ไม่ได้จำลองฟิสิกส์); ราวข้างเตียง/โต๊ะข้างเตียงยังไม่มี.
- ตู้กดน้ำ: ภาพด้านหน้าตรง มือไหลลงตามขอบ — "นิ้วหลุดทีละนิ้ว" (ทีละนิ้ว) ยังไม่มีท่ามือรองรับ.
- สีหน้าอื่นในพรอมต์ (ฝืน/สะเทือนใจ/โกรธ=มีใน v6b เป็น forcedSmile/betrayed/heldAnger; ยิ้มทั้งน้ำตา ตะโกนเงียบ หน้าซีด เลือดกำเดา) — ระดับ 2; เลือดกำเดาเว้นไว้เพราะกฎโปรเจกต์ (ห้ามสร้างฉากเลือดจนกว่าผู้ใช้ตัดสินเรื่องแพลตฟอร์ม).
- แสง: ปรับตามการหมุนแล้ว แต่ไฮไลต์ผม/แก้มบางจุดยังคงทิศตามหัวตัวละคร (ไม่ใช่ปัญหาที่เห็นในเฟรมที่ตรวจ).
- ป้ายในภาพ QA เป็นภาษาอังกฤษ (เครื่องเรนเดอร์ไม่มีฟอนต์ไทย).

## True side profile (view 'side')
- Params: `prof` 0..1 (body: shoulders/hips overlap, thin chest-forward torso, far limbs offset slightly behind) and `hprof` 0..1 (head: single eye/ear, side nose/lips/chin/hair; defaults to `prof`). Use `dir: ±1` (or `fw:-1`) for the facing side. Both blend continuously; the head cross-fades (offscreen) between 3/4 and profile, so mid values (~.5) look ghosted: step through quickly.
- Defaults now `prof:1,hprof:1`: fall (keys 0-4, body turns to `prof` 0 by the end), kneel, grab. lieSide keeps the broad on-side torso (`prof:0`) with a profile head.
- Cry/shock/exhausted/tear stream work in the profile head. Sheets 7 (4-angle turnaround + blend row) and 8 (8-frame pure-side fall).
- Limitations: faint dark neck-outline line under the chin in profile; hair rim/detail simpler than 3/4; cross-fade ghosting at prof≈.5; profile torso detail is minimal (collar, buttons); lieSide head profile faces slightly up (not floor).

## Back view / hang fixes (round 5)
- `hang()` now: upper arm tilts inward 8°, forearm ~vertical (elbow bend 7°), wrist 3° toward the thigh (front and back views; hands no longer splay). standBack/walkBack/slumpBack use it; armOutBack unchanged.
- Back view only: hips wider (pelvis r 19.6), waistband + 5 belt loops, centre seam, seat cheeks/under-seat crease, 2 back pockets; no side-pocket slit/knee cap; back-of-knee creases; legs parallel; shoe = heel counter + seam + sole edge (no laces).
- Limitations: back hands reuse the front hand drawing (fingers curled toward thigh, no distinct back-of-hand shape); belt/waistband partly hidden by the shirt hem; sheet 9 = 3x zoom.

## arm3d (prototype, arm + hand only)
- File `arm3d.js` (global `NATEE7ARM3D`, load after natee_v7.js). Enable per state with `arm3d:true`; `yaw` 0..360 (0 front, 90 faces right, 180 back, 270 faces left). Other states render unchanged (regress 0).
- Per arm (N/F): `abdX` spread, `flX` raise forward, `elX` elbow, `twX` elbow plane, `wrX` wrist flex, `wdX` wrist deviation, `rlX` forearm roll (deg). Missing abd/el/wr fall back to shA/elA/wrA. Hand presets handN/handF as before. Left/right are mirrored automatically.
- Depth-sorted capsules, one merged outline, 2-tone fills. The arm that is farther from the camera is drawn behind the body.
- Limits: shoulder anchor is a fixed 3D width (torso/head/legs are still the 2D view, not yaw-driven); no elbow creases/armpit folds; inner finger lines are thin strokes; hand zoom row in sheet 10 is cropped imprecisely.
