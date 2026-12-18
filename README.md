# AnimeInk · หมึก

เว็บฐานข้อมูลอนิเมะ + วิกิตัวละคร + เกมควิซ สไตล์ neo-brutalist
พอร์ตจากดีไซน์ `AnimeInk.dc.html` มาเป็น **React + Vite + TypeScript** โดยคงดีไซน์เดิมไว้ทั้งหมด

## รันโปรเจกต์

```bash
npm install          # ติดตั้ง dependencies (ทำครั้งเดียว)
npm run dev          # เปิด dev server ที่ http://localhost:5173
npm run build        # build production (typecheck + bundle ลงโฟลเดอร์ dist/)
npm run preview      # ดูผล build จริง
npm run build:catalog  # สร้าง public/catalog.json จาก Jikan (รันตอน Jikan ออนไลน์ — รูปขึ้นถาวร + อัปเดตเรื่องใหม่)
```

## 🖼️ รูปขึ้นตลอด (Static Catalog)
แอปโหลดข้อมูลตามลำดับนี้ เพื่อให้**รูปขึ้นเสมอแม้ Jikan ล่ม** และยัง**รับเรื่องใหม่ที่อัปเดตมา**:
1. **`public/catalog.json`** (ไฟล์สำเร็จรูป) — โหลดทันที มีรูปครบ ไม่พึ่ง API
2. **Jikan สด** (เบื้องหลัง) — ดึงเรื่องใหม่ล่าสุดมาอัปเดต ถ้า Jikan ออนไลน์
3. **ข้อมูลไทย** (fallback) — เฉพาะตอนไม่มีทั้ง catalog.json และ Jikan

> อยากให้รูปขึ้นถาวร: รัน `npm run build:catalog` ครั้งนึง (ตอน Jikan ออนไลน์) → ได้ไฟล์ `public/catalog.json` · อยากอัปเดตเรื่องใหม่: รันซ้ำเป็นระยะ

## ข้อมูล (Data)

ดึงสดจาก **Jikan API** (REST ฟรีของ MyAnimeList) — อนิเมะยอดนิยม + **ซีซั่นปัจจุบันจริง** + ตัวละคร + รูปจริง
- รวมเรื่องยอดนิยม (`/top/anime`) + ซีซั่นนี้ (`/seasons/now`) + รายการที่ pin ไว้ (`CURATED_IDS` — มี **Katekyō Hitman Reborn!** + Naruto/Bleach/One Piece/JJK/MHA)
- แคชไว้ใน localStorage 24 ชม. (กัน rate limit เวลารีโหลด)
- ถ้าเชื่อม Jikan ไม่ได้ (offline / โดน rate limit) จะ **fallback** ไปใช้ชุดข้อมูลไทยที่เขียนไว้เองโดยอัตโนมัติ
- ประวัติตัวละคร (วิกิ) โหลดแบบ on-demand ตอนเปิดหน้าตัวละคร

### การ์ดโปรไฟล์ตัวละคร (เพศ/อายุ/พลัง/อาวุธ/สังกัด)
Jikan **ไม่มี**ฟิลด์พวกนี้แบบโครงสร้าง จึงใช้ลำดับความสำคัญ:
1. **Curated overrides** — `src/characterProfiles.ts` (คีย์ด้วย MAL character id) seed ไว้ให้ KHR แล้ว เพิ่มตัวละครอื่นได้เลย
2. **แกะจากชีวประวัติ** — บาง bio บน MAL เขียนเป็น `Gender:`/`Weapon:` ระบบจะ parse ให้อัตโนมัติ
3. **ฟิลด์พื้นฐานจาก Jikan** — บทบาท, ความนิยม, ฉายา, ชื่อญี่ปุ่น, จากเรื่อง

### การจัดกลุ่มตัวละคร (กลุ่ม/สังกัด)
Jikan ให้แค่ Main/Supporting — การจัดกลุ่มแบบวิกิเป็นข้อมูล curate เอง ใน **`src/characterGroups.ts`**:
- กำหนดกลุ่มต่อเรื่อง (`SERIES_GROUPS`) ได้ทั้งด้วย **MAL id** (แม่นยำ — KHR) หรือ **ชื่อตัวละคร** (`names`, scale ง่าย)
- curate ไว้แล้ว (verify ชื่อกับคลังจริง): **KHR, Naruto, Bleach, One Piece, Jujutsu Kaisen, My Hero Academia, FMA Brotherhood, Hunter x Hunter, Frieren, Attack on Titan, Dr. Stone, Gintama** — มีกลุ่มย่อยละเอียด เช่น One Piece (หมวกฟาง/ชิจิบุไค/ยอนโก/หนวดขาว/ตระกูลชาร์ลอตต์/กองทัพเรือ/กองทัพปฏิวัติ/CP9/ดาวรุ่ง)
- เรื่องอื่นๆ → จัดกลุ่มอัตโนมัติเป็น **ตัวละครหลัก / สมทบ**
- ช่อง **"สังกัด" ในการ์ดโปรไฟล์เติมอัตโนมัติจากกลุ่ม** (เช่น Itachi → Akatsuki) ผ่าน `affiliationOf()`
- กลุ่มที่มีตัวละครเกิน 18 ตัว (รวม OTHERS) **ยุบไว้ก่อน กด "ดูทั้งหมด" เพื่อขยาย**

> ปรับจำนวนที่ดึงได้ในไฟล์ `src/api/jikan.ts` (`TOP_LIMIT`, `SEASON_LIMIT`, `CHARS_PER_ANIME`, `CURATED_IDS`)
> รูปภาพเป็นลิขสิทธิ์ของเจ้าของผลงาน — ใช้แบบแฟนไซต์/ส่วนตัว

## ฟีเจอร์

- **หน้าแรก** — เรื่องเด่น (featured), กำลังฮิต (trending), ประจำซีซั่น, การ์ดเข้าควิซ
- **คลังอนิเมะ** — กรองตามหมวดหมู่ + เรียงตามอันดับ/คะแนน/ปี
- **My List** — เพิ่มอนิเมะเป็น "อยากดู / กำลังดู / ดูจบ" และให้คะแนนดาว (เก็บใน localStorage)
- **รายละเอียดอนิเมะ** — เรื่องย่อ, สถิติ, รายชื่อตัวละคร
- **ตัวละคร** — 3 ระดับ: หน้ารวม (ยอดนิยม + เลือกเรื่อง) → **หน้าเรื่อง** (จัดกลุ่มแบบวิกิ) → หน้าวิกิตัวละคร
  - เลือกเรื่องแล้ว **เปิดเป็นหน้าใหม่** จัดตัวละครเป็น**กลุ่ม/สังกัด** (เช่น KHR: Arcobaleno, Vongola Decimo/Primo Guardians, Varia, CEDEF, Kokuyo)
  - รวม**ตัวละครจากทั้งอนิเมะและมังงะ** (11 เรื่องดังตั้ง manga id ใน `CURATED_MANGA` เช่น KHR, Naruto, One Piece, Bleach, JJK, MHA, FMA, HxH, Frieren, AoT, Dr.Stone)
  - การ์ดโปรไฟล์: เพศ/อายุ/น้ำหนัก/ส่วนสูง/พลัง/อาวุธ/สังกัด
  - cap: เรื่องทั่วไป 50 ตัว, เรื่องที่ merge มังงะ 150 ตัว (`CHARS_PER_ANIME`, `CURATED_CHARS` ใน `jikan.ts`)
- **เกมควิซ** — 3 โหมด (ทายตัวละคร / ทายภาพ / ทายเพลงเปิด), จับเวลาต่อข้อ, ปรับความยาก, **จำนวนข้อ 5–20**, **เลือกหัวข้อรายเรื่อง** (โหมดทายตัวละคร), เฉลยทันที, กระดานผู้นำ — เพลงเปิดสร้างด้วย Web Audio API
- **ธีมสว่าง/มืด** สลับได้ (เก็บใน localStorage)
- **Responsive** รองรับจอเล็ก

## โครงสร้าง

```
src/
├── main.tsx            entry point
├── App.tsx             โหลดข้อมูล + loading screen + layout + สลับหน้า
├── useAnimeData.ts     hook ดึง catalog (Jikan → fallback)
├── api/jikan.ts        เรียก Jikan API, map ข้อมูล, แคช, bio on-demand
├── store.ts            state ทั้งหมด (useStore hook) + timer + ควิซ
├── data.ts             ชุดข้อมูลสำรอง (ไทย) + tone() + coverBg()
├── characterProfiles.ts  curated lore (พลัง/อาวุธ/สังกัด) + parse bio → การ์ดโปรไฟล์
├── characterGroups.ts    curated กลุ่ม/สังกัดต่อเรื่อง (KHR) + auto Main/Supporting
├── quiz.ts             สร้างคำถามควิซ + ตัวกรองหัวข้อรายเรื่อง
├── audio.ts            สังเคราะห์เพลงเปิด (Web Audio)
├── persist.ts          อ่าน/เขียน localStorage
├── types.ts            TypeScript types
├── styles.css          global CSS + theme vars + responsive + hover
└── components/         TopBar, Home, Browse, MyList, Detail, Character, Quiz
```

> รูป fallback (ตอน offline) เป็น gradient ตาม hue เหมือนดีไซน์ต้นฉบับ
> ฟอนต์ Anton / Bangers / IBM Plex Sans Thai / Zen Kaku Gothic New โหลดจาก Google Fonts
