# Identifikasi & Audit Teknis Chart Batch 19 (`/media/luhung/DATA/Chart/1batch19`): Rencana Impor

> **Status Dokumen:** **Dokumentasi identifikasi awal (belum diimpor ke server)** — dibuat 30 Des 2026 dari pemindaian langsung seluruh arsip di `/media/luhung/DATA/Chart/1batch19`.
> **Ringkasan Temuan Utama:**
> - **Isi direktori:** **`21` arsip `.arcpkg`** (`20` arsip lagu tunggal + **`1` arsip pack `Vocaloid.arcpkg`** berisi `6` lagu / `9` chart → total **`26` lagu** / **`31` chart**).
> - **Duplikat / sudah ada di server (`songlist`):** **`3` lagu** (`nonbreathoblige` di `proseka`, `phony` di `virtualsingers`, `mobius` di `kurumi`) — perlu dicek apakah chart baru masuk slot berbeda atau dilewati sebelum impor.
> - **BG non-vanilla `arccreate_*`:** Banyak arsip memakai salinan `arccreate_*` (`arccreate_single2_conflict`, `arccreate_prelude_light/conflict`, `arccreate_ongeki_light`, `arccreate_vs_conflict`, `arccreate_mirai_light`, `arccreate_hime2_light`, `arccreate_shiawase*`, `storageactivated`, `tonesphere-darksphere`, `wacca_conflict`, `lam_ongeki_light`) — saat impor wajib dipetakan ke nama BG vanilla APK bila setara (sesuai `AGENTS.md`).
> - **Peringatan performa ekstrem:** **`JinChunWu`** memiliki **`9,619` timinggroup** (`85,148` baris, `19,220` BPM negatif, `9,618` stop `0 BPM`) — berpotensi memicu `Scudo OOM` / stall parser jika tidak diuji khusus. **`KikaiNoTsubasa`** (`188` TG, `4,910` BPM negatif, `21` Lua) dan **`7thAvenue`** (`186` TG, `397` BPM negatif) juga berat.
> - **Gimmick `.sc.json` / `.lua`:** **`14` arsip** membawa `.sc.json` (`19` file total); `3` arsip membawa `.lua` (`KikaiNoTsubasa` `21`, `Echoism` `5`, `hatsuneconcerto01` `2`). `groupalpha` sudah muncul di `Vocaloid.arcpkg`, `Afterdark`, `Echoism`, `catalinésie`, dan `hatsuneconcerto01`.

---

## 1. Inventaris Lengkap

### A. Lagu yang sudah ada di server (`3` lagu — cek slot / dedup sebelum impor)

| # | Arsip / Subfolder | Lagu di server sekarang | Chart baru | Charter / Ill | Temuan |
|---:|---|---|---|---|---|
| 1 | `Vocaloid.arcpkg` → `vocaloidfeatsekai.nonbreathobligue` | `nonbreathoblige` (`proseka`, PST/PRS dummy, FTR `9.6`, ETR `10.0`) | FTR `9.6`, ETR `10.5` | `TAR1412` / `Eirina Hamono` | `side: conflict`, BPM `148`. FTR `hidegroup` + stop `0 BPM` ×`11`; ETR `groupalpha` + `hidegroup`. Bandingkan dengan FTR/ETR server (kemungkinan versi `25-ji` sama/update). |
| 2 | `Vocaloid.arcpkg` → `vocaloidfeatsekai.phony` | `phony` (`virtualsingers`, PST/PRS dummy, FTR `9.5`, ETR `10.1`) | FTR `9.8` | `TAR1412` / `ウエダツバサ` | `side: conflict`, BPM `170`, `7` TG, `groupalpha` + `hidegroup`. Periksa apakah lebih baru atau duplikat dari chart `virtualsingers`. |
| 3 | `ZydeKun.Mobius.arcpkg` | `mobius` (`kurumi`, PST/PRS dummy, FTR `11.1`) | FTR `12.8` (`12+`) | `ZydeKun` / `マーベラス` | `side: conflict`, BPM `230`, `8` TG, `hidegroup`, `2` BPM negatif, `3` stop `0 BPM`. Beda jauh dari FTR `11.1` server → kandidat kuat slot **BYD `3.aff` (`12+`)**. |

### B. Arsip Pack `Vocaloid.arcpkg` (`4` lagu baru lainnya, `61.77 MB`)

`pack.yml`: `packName: Vocaloid`, `imagePath: pack.png`, `levelIdentifiers` = `6` lagu (`nonbreathobligue` & `phony` di § 1A).

| # | ID usulan | Judul — Artist | Chart & CC | `side`, BPM | Charter / Ill | Temuan |
|---:|---|---|---|---|---|---|
| 4 | `gehenna` | **ジェヘナ (Gehenna)** — wotaku feat. Nightcord at 25:00 × Hatsune Miku | FTR `10.3` (`10`) | `conflict`, `128` | `TAR1412` / — | `6` TG, `groupalpha`, `hidegroup`, `trackdisplay`. Jacket `740×740` JPG. |
| 5 | `goodbyesengen` | **グッバイ宣言** — Chinozo feat. Wonderlands × Showtime | FTR `9.5` (`9`), ETR `9.9` (`9+`) | `light` (ETR), `170` | `Tar1412 x Authomes_Zero` / — | `5`/`6` TG, `groupalpha`, `init_bg` (ETR). Jacket `740×740` PNG → konversi JPG RGB. Preview `33.5s` → potong `15–25s`. |
| 6 | `kyukurarin` | **きゅうくらりん** — いよわ feat. MORE MORE JUMP！ × MEIKO | FTR `10.6` (`10`) | `light`, `220` | `TAR1412 x Authomes_Zero` / `いよわ` | `27` TG, `groupalpha`, `hidegroup`, `2` BPM negatif, `2` stop `0 BPM`. Jacket `400×400` JPG. |
| 7 | `netsuijou` | **熱異常 (Heat Abnormal)** — いよわ feat. Nightcord at 25:00 × KAITO | FTR `10.5` (`10`), ETR `10.7` (`10+`) | `conflict`, `183` | `TAR1412 x Authomes_Zero` / — | `5`/`8` TG, `groupalpha`, `mosaic`, `trackdisplay`. (`mosaic` belum di-port.) |

### C. Lagu baru standalone (`19` arsip)

#### C1. Bersih / tanpa `.lua` berat (prioritas mudah)

| # | Arsip | ID usulan | Judul — Artist | Chart & CC | `side`, BPM | Charter / Ill | Temuan |
|---:|---|---|---|---|---|---|---|
| 8 | `Aragami.excelsia.arcpkg` | `excelsia` | **Excelsia** — ak+q | FTR `10.8` (`10+`) | `conflict`, `188` | `Aragami` / — | `0` TG, `0` SC, `3` stop `0 BPM`. BG `arccreate_single2_conflict` → `single2_conflict`. Jacket `500×500`. |
| 9 | `ZeErQi27.Rebuff.arcpkg` | `rebuff` | **Rebuff** — Laur | FTR `10.3` (`10`) | `conflict`, `160` | `ZeErQi²⁷` / — | `4` TG, `0` SC. BG `arccreate_prelude_conflict` → `prelude_conflict`. Preview `29.4s` → potong. |
| 10 | `ZydeKun.Agazebowithflowers.arcpkg` | `agazebowithflowers` | **A gazebo with flowers** — megalodon.shark | FTR `6.5` (`6`) | —, `70` | `ZydeKun` / `Tewi` | `0` TG, `0` SC. Tanpa BG custom di arsip (tanya/tetapkan BG). Jacket `1280×1280`. |
| 11 | `ZydeKun.ArtificialRose.arcpkg` | `artificialrose` | **Artificial Rose** — Roselina | FTR `10.5` (`10`) | —, `180` | `ZydeKun` / — | `0` TG, `0` SC. BG `arccreate_mirai_light` → `mirai_light`. Preview `43.6s` → potong. |
| 12 | `ZydeKun.aurora.arcpkg` | `aurora` | **Aurora** — Lime | FTR `9.8` (`9+`) | —, `178` | `ZydeKun` / — | `4` TG, `0` SC, `1` `.sc.json`. BG `arccreate_hime2_light`. Preview `32.3s` → potong. |
| 13 | `ZydeKun.finalflashflight.arcpkg` | `finalflashflight` | **Final Flash Flight** — かめりあ | FTR `10.7` (`10+`) | `light`, `180` | `ZydeKun` / — | `1` TG, `0` SC. BG `arccreate_ongeki_light` → `ongeki_light`. Jacket `300×300` PNG RGBA. |
| 14 | `ZydeKun.scheol.arcpkg` | `scheol` | **Scheol** — sakuzyo | PST `3.0`, PRS `6.0`, FTR `9.2` | —, `200` | `ZydeKun` / — | `0`/`1`/`0` TG, `0` SC. BG `arccreate_prelude_light` → `prelude_light`. Jacket `500×500` **RGBA** → konversi JPG RGB. Preview `32.1s` → potong. |
| 15 | `jb.catalinésie.arcpkg` | `catalinesie` | **Catalinésie** — MisomyL | BYD **`?` (tanpa CC)** (`11+`) | `conflict`, `230` | `GB-4` / `asdasdad` | `12` TG, `groupalpha`, `1` stop `0 BPM`. **Wajib tentukan CC desimal** (level `11+` → `11.8` atau `11.9`). **Preview `5s` → buat ulang.** |

#### C2. Dengan gimmick `.sc.json` / `.lua` / TG tinggi

| # | Arsip | ID usulan | Judul — Artist | Chart & CC | `side`, BPM | Charter / Ill | Temuan & Risiko |
|---:|---|---|---|---|---|---|---|
| 16 | `tar1412.hatsuneconcerto01.arcpkg` | `hatsuneconcerto01` | **初音狂奏曲第01番「彗惺」** — よみぃ feat.初音ミク | PST `7.8`, PRS `9.7`, FTR `11.7`, ETR `12.0` | —, `220` | `tar1412 x Authomes_Zero` / `Oda Kogane` | `0`/`5`/`9`/`7` TG, `4` `.sc.json`, `2` `.lua`, `groupalpha` + `hidegroup`. `staticBG.jpg` `1281×960`. |
| 17 | `ZeErQi27.Afterdark.arcpkg` | `afterdark` | **Afterdark** — Sta | FTR `9.7` (`9+`) | `conflict`, `140` | `泽贰七` / `Sta` | `40` TG, `344` BPM negatif, `42` stop `0 BPM`, `groupalpha` + `hidegroup`. BG `tonesphere-darksphere`. |
| 18 | `ZeErQi27.Echoism.arcpkg` | `echoism` | **Echoism** — 塞壬唱片-MSR & Casey Lee Williams | ETR `8.7` (`8+`) | `conflict`, `117` | `泽贰七` / — | `5` TG, `5` `.lua`, `disableui`/`enableui`, `groupalpha`, `hidegroup`, `trackcomponentalpha` (belum di-port). BG custom `echoism.jpg` **`1920×1440`**. |
| 19 | `ZeErQi27.FirstCrevasseontheFrozenLake.arcpkg` | `firstcrevasse` | **First Crevasse on the Frozen Lake** — 塞壬唱片-MSR | FTR `9.8` (`9+`) | `light`, `90-110` (`baseBpm 220`) | `泽贰七` / — | `35` TG, `31` stop `0 BPM`, `hidegroup`, `1` `.wav`. BG custom **`1920×1440`**. |
| 20 | `ZeErQi27.kyouhuuorubakkunubutjijiji.arcpkg` | `kyouhuuallback` | **強風オールバック『網の糸が吹き倒された』** — ゆこぴ feat.歌愛ユキ | FTR `9.7` (`強風`) | —, `135` | `泽贰七` / `小津` | `35` TG, `126` BPM negatif, `13` stop `0 BPM`, `hidegroup`, `1` `.wav`. BG `lam_ongeki_light`. |
| 21 | `ZeErQi27&Maxint.NoVideoBGZiWeiChang.arcpkg` | `ziweichang` | **滋味常** — 塞壬唱片-MSR / 十音 / 黑金雨 / 辻原 | FTR `10.0` (`10`) | `conflict`, `110` | `泽贰七 & Maxint` / — | `4` TG, `15` BPM negatif, `1` stop `0 BPM`, `hidegroup`. BG custom `ziweichang.jpg` **`1920×1440`**. Preview `58.9s` → potong. |
| 22 | `ZeErQi27&San&Ashrend.kupingjing.arcpkg` | `kupingjing` | **枯枰竞** — 塞壬唱片-MSR / Return to Sender | FTR `10.0` (`10`) | —, `144` | `泽贰七 & San & Ashrend` / — | `5` TG, `36` BPM negatif, `23` stop `0 BPM`, `hidegroup`. BG custom `kupingjing.jpg` **`1920×1440`**. Preview `33.3s` → potong. |
| 23 | `ZeErQi27andMaxint.WuMingCe.arcpkg` | `wumingce` | **无名策** — 塞壬唱片-MSR / 拾贰 12 / 黎明鑫（阿火）/ Mi / 骅翎 | ETR `10.5` (`10`) | `conflict`, `156` | `泽贰七 & 伊特麦卡斯` / `-城辉-` | **`155` TG**, `333` BPM negatif, `enwidenlanes`, `hidegroup`. BG custom `WuMingCe.jpg` **`1920×1440`**. |
| 24 | `ZeErQi27.7thAvenue.arcpkg` | `7thavenue` | **7th Avenue** — Sound Souler | FTR `9.9` (`?`) | `conflict`, `128` | `泽贰七` / `Yaesachi` | **`186` TG**, `397` BPM negatif, `121` stop `0 BPM`, `bloom`, `bloomrepeat`, `chromatic` (→ `chroma`), `enwidencamera`/`enwidenlanes`. BG `storageactivated`. Preview `44.7s` → potong. |
| 25 | `KikaiNoRyuu.KikaiNoTsubasa_NoEffects.arcpkg` | `kikainotsubasa` | **Kikai No Tsubasa (feat. 重音テト)** — かめりあ (Camellia) | BYD **`12.3`** (`12`) | `colorless`, `200` | `機械の龍` *(strip HTML `<color>`)* | **⚠️ Sangat berat:** `27,434` baris, **`188` TG**, **`4,910` BPM negatif**, **`934` stop `0 BPM`**, `21` `.lua`, `23` gambar. SC `changetrackskin`/`disableui`/`enableui`/`glitch`/`glitchline`/`posteffect`/`trackdisplayfor`/`collab`. BG custom `KikaiNoTsubasa.jpg` **`1920×1440`**. Preview `86.7s` → potong. |
| 26 | `ZeErQi27Maxint.JinChunWuFrame_animation.arcpkg` | `jinchunwu` | **浸春芜** — 塞壬唱片-MSR / 宋柏 / 十音 / 解伟苓 | FTR `9.8` (`9+`) | —, `130` | `泽贰七 & Maxint` / — | **⚠️ Ekstrem:** **`85,148` baris, `9,619` TG, `19,220` BPM negatif, `9,618` stop `0 BPM`**! Wajib uji beban khusus di Waydroid (`perf_v73` Step B–E + `MAX_GROUPS = 512` batas `.bss`!) sebelum dimasukkan ke rilis publik. BG custom `jinchunwu.jpg` **`1920×1440`**. |

*(Semua lagu tanpa PST/PRS/FTR wajib dibuatkan placeholder `0/1(/2).aff` saat impor sesuai `AGENTS.md`.)*

---

## 2. Catatan Aturan `AGENTS.md` yang Perlu Diputuskan Sebelum Impor

1. **`ratingPlus` & Constant**:
   - `catalinesie` (BYD `11+`): belum ada CC desimal di `.arcproj` → tentukan (`11.8` atau `11.9`).
   - `netsuijou` ETR `10.7` → `10+`; `finalflashflight` FTR `10.7` → `10+`; `excelsia` FTR `10.8` → `10+`; `afterdark` FTR `9.7` → `9+`; `kyouhuuallback` FTR `9.7` → `9+`; `jinchunwu` FTR `9.8` → `9+`; `mobius` BYD `12.8` → `12+`.
   - `kikainotsubasa` BYD `12.3` → `12` (`rating >= 12` hanya `+` bila `>= .6`).
   - `hatsuneconcerto01` FTR `11.7` → **`11`** (bukan `11+`; aturan `rating == 11` `+` mulai `.8`).
2. **Rating `>= 11.0` tanpa BG custom / `side`**:
   - `hatsuneconcerto01` (`11.7`/`12.0`): `side` kosong, BG `staticBG.jpg` (`1281×960`).
   - `catalinesie` (`11+`): `side: conflict`, BG `arccreate_vs_conflict` → konfirmasi BG sebelum impor.
   - `mobius` (`12.8`): `side: conflict`, BG `wacca_conflict` (sudah ada).
   - `kikainotsubasa` (`12.3`): `side: colorless`, BG custom `KikaiNoTsubasa.jpg` (`1920×1440`, lengkap).
3. **Peletakan Pack**:
   - `Vocaloid.arcpkg`: lagu baru (`gehenna`, `goodbyesengen`, `kyukurarin`, `netsuijou`) bisa masuk pack **`virtualsingers`** atau pack **`proseka`** (karena seluruh judul arsip bertanda `feat. Nightcord at 25:00` / `Wonderlands × Showtime` / `MORE MORE JUMP!`).
   - `7` lagu **`塞壬唱片-MSR` (Arknights)** (`ziweichang`, `kupingjing`, `echoism`, `firstcrevasse`, `jinchunwu`, `wumingce`): semuanya punya BG custom `1920×1440` — cocok masuk pack kolaborasi/Arknights baru jika ada banner, atau `single`.
   - Sisanya ke `single`.
4. **HTML Tag pada Metadata**:
   - `composer` di `gehenna`/`nonbreathobligue` memiliki `<size=20>` dan `phony` memiliki `<color=#d59eff>`; `charter` di `kikainotsubasa` memiliki `<color=#...>` → bersihkan tag HTML saat impor ke `songlist`.
5. **Tindak Lanjut `.sc.json` Setelah Impor**:
   - Setelah lagu-lagu di atas masuk `database/songs/`, tambahkan ke `compile_sc_json.py` untuk mengaktifkan `groupalpha` pada `catalinesie/3`, `goodbyesengen/2,4`, `afterdark/2`, `echoism/4`, `gehenna/2`, `kyukurarin/2`, `netsuijou/2,4`, dan `hatsuneconcerto01/1,2,4`.
