# Identifikasi & Audit Teknis Chart Batch 16 Wave 2 (`/home/luhung/Documents/Chart/1batch16`) — Rencana Impor `v2.7.2`

> **Status Dokumen:** **SELESAI DIIMPOR (`v2.7.2`, `2026-12-22`)** *(19 chart baru diimpor ke `songlist` = **`665` lagu**; `nightseeker.arcpkg` di-skip; `arcelest_2.7.2_release.apk` **`2017.27 MB`** + sync VPS non-destruktif selesai. Domain target: **`api.celest.my.id`** — migrasi host ditahan sampai DNS/SSL aktif.)*
> **Catatan Ekstensi:** `7` file tidak berekstensi `.arcpkg` (`Heart_of_Nature_.ImaginaryArca`, `Memory_at_angels_landing`, `PureStarrySky.RePurificatio`, `StaringSky`, `StaringSky.AOHARU`, `StaringSky.Lumina`, `StaringSky.Shades_of_Gra`), namun seluruhnya valid **ZIP/`.arcpkg`**.
> **Peringatan Ukuran APK (`ZIP32` `2048 MB`):** Rilis `arcelest_2.7.1_release.apk` saat ini **`1993.48 MB`** (sisa ~**`54 MB`** sebelum batas `2048 MB`). Disarankan maksimal memakai BG vanilla `arccreate_*`, dan berbagi BG duplikat (`natural_light` / `natural_conflict`) agar ukuran APK tetap aman!

---

## Ringkasan Temuan Utama

- **`1` Duplikat Eksisting (SKIP):**
  - **`nightseeker.arcpkg`** (`nightDAYE`, `FTR 9`, `corr = 0.9993 @ +0.0 ms`): **SUDAH ADA DI SERVER** sejak `v1.8` (`nightseeker`, `FTR 9.3`). $\to$ **Skip.**
- **`1` Chart Rating $\ge 12.0$ Tanpa BG di Zip (`AGENTS.md` Check 2 — WAJIB KONFIRMASI):**
  - **`S2erp5ent.OpenWorld.arcpkg`** (`FTR 10.9` + **`BYD 12+` `12.9`**, `side: 2` Colorless): BG **`arccreate_base_colorless (1).jpg` hilang di zip**; `3.aff` memiliki **`2× enwidenlane`** (typo 6K $\to$ wajib diperbaiki ke `enwidenlanes`!).
- **`2` Chart Tanpa `chartConstant` (`cc: None` di `.arcproj`):**
  - **`Heart_of_Nature_.ImaginaryArca`** (`Future 9+`, usulan `9.8`)
  - **`ragon.lostpetalswander10plus.arcpkg`** (`Future 10+`, `bg: None`, usulan `10.8` + BG `nijuusei2_conflict`/`light` atau lain)
- **`2` Pasangan BG Custom Identik (bisa dishare untuk hemat size):**
  - `01~04.jpg` (`Imaginary Arcadia`) == `Natural light.jpg` (`Memory at angels landing`) (`562,652 B`, `1283×965`) $\to$ share **`natural_light_b16`** *(atau rename unik `natural_light`)*.
  - `Natural conflict.jpg` (`Re:Purification`) == `Natural conflict.jpg` (`Lumina`) (`507,378 B`, `1283×961`) $\to$ share **`natural_conflict_b16`**.
- **Catatan `packlist` / Collab:** Tidak ada kolisi lagu baru selain `nightseeker` (`Lumina` bukan duplikat `Secret Illumination` `corr 0.0418` maupun `Luminaire` `corr 0.0303`).

---

## 1. Inventaris Lengkap 20 Arsip Batch 16 Wave 2

| # | Nama File | ID Target Usulan | Judul & Artist | Diff & CC Awal | `side` Awal $\to$ Usulan | BG Awal $\to$ Target Usulan | Length / Audio (`LUFS` / `Peak`) | Charter | Saran Pack | Temuan Teknis Kunci |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | `Heart_of_Nature_.ImaginaryArca` | `imaginaryarcadia` | **Imaginary Arcadia** — `ARForest feat. nayuta` | FTR `9+` (`cc: None` $\to$ usul `9.8`) | `light` $\to$ `0` | `01~04.jpg` (`1283×965`, `562 KB`) | `4:25` (`264.7s`, `-7.1 LUFS`, `+5.0 dBFS`) | `Heart of Nature` | `single` | `1466` notes bersih (`noinput`); buang `Arcade/`; preview `[None, 5000]` $\to$ `18–20s` |
| 2 | `Memory_at_angels_landing` | `memoryatangelslanding` | **Memory at angels landing** — `Skymuted & Evin a'k` | **BYD `10` (`10.6`)** (`3.aff`) | `light` $\to$ `0` | `Natural light.jpg` *(identik dgn #1!)* | `2:29` (`149.1s`, `-7.4 LUFS`, `+1.6 dBFS`) | `破晓の新夜` | `single` | `944` notes bersih; jacket `623×622`; dummy `0/1/2.aff`, tanpa `unlocks` untuk `3`; preview `[None, 5000]` $\to$ `18–20s` |
| 3 | `PureStarrySky.RePurificatio` | `repurification` | **Re:Purification** — `ADA & L.Mity` | FTR `10` (`10.2`) | `conflict` $\to$ `1` | `Natural conflict.jpg` (`1283×961`, `507 KB`) | `3:05` (`184.7s`, `-9.1 LUFS`, `+1.9 dBFS`) | `PureStarrySky` | `single` | `1027` notes bersih; jacket `444×444` $\to$ Swin2SR 4×; buang `Arcade/`; preview `[None, 5000]` $\to$ `18–20s` |
| 4 | `S2erp5ent.DyscontrolledGalaxy.arcpkg` | `dyscontrolledgalaxy` | **Dyscontrolled Galaxy** — `かめりあ` | FTR `10+` (`10.9`) | `conflict` $\to$ `1` | **Vanilla:** `observer_conflict` / `observer_light` | `2:16` (`136.5s`, `-9.4 LUFS`, `-1.5 dBFS`) | `S2erp5ent` | `single` | `1130` notes (`4× neg_bpm`); jacket `676×676`; preview `81987–99875` (`17.9s`) |
| 5 | `S2erp5ent.OpenWorld.arcpkg` | `openworld` | **Open World** — `Roughsketch` | FTR `10+` (`10.9`) + **BYD `12+` (`12.9`)** | `colorless` $\to$ `2` | **`MISSING_IN_ZIP` (`arccreate_base_colorless.jpg`) — WAJIB tanya user!** | `2:33` (`153.1s`, `-6.4 LUFS`, `+2.2 dBFS`) | `S2erp5ent` | `single` | `2.aff` `1025` notes; `3.aff` `1340` notes + **`2× enwidenlane`** ($\to$ `enwidenlanes`); hapus `*.sc.json`; preview `2594–23351` (`20.8s`) |
| 6 | `StaringSky` | `issokonomamade` | **いっそこのままで** — `ミフメイ feat. 相沢` | FTR `10` (`10.2`) | `light` $\to$ `0` | `rain.jpg` (`1281×960` $\to$ `1920×1440`) | `2:06` (`125.9s`, `-11.1 LUFS`) | `某太鼓粉絲` | `single` | `855` notes bersih; jacket `777×765` (crop `12px`); buang `Arcade/`; preview `[None, 5000]` $\to$ `18–20s` |
| 7 | `StaringSky.AOHARU` | `aoharu` | **#AOHARU** — `HiKAЯ*` | FTR `9+` (`9.9`) | `light` $\to$ `0` | `Day22.jpg` (`1285×965` $\to$ `1920×1440`) | `2:10` (`130.4s`, `-6.9 LUFS`, `+1.8 dBFS`) | `Staringsky` | `single` | `884` notes bersih; jacket `518×517` (Swin2SR 4×); buang `Arcade/`; preview `[None, 5000]` $\to$ `18–20s` |
| 8 | `StaringSky.Lumina` | `lumina` | **Lumina** — `Wisp X & Xomu` | **BYD `9+` (`9.8`)** (`3.aff`) | `conflict` $\to$ `1` | `Natural conflict.jpg` *(identik dgn #3!)* | `2:38` (`157.7s`, `-7.3 LUFS`, `+3.7 dBFS`) | `After Aggregation` | `single` | Bukan duplikat `Secret Illumination`/`Luminaire`; `971` notes bersih; dummy `0/1/2.aff`; buang `Arcade/`; preview `[None, 5000]` |
| 9 | `StaringSky.Shades_of_Gra` | `shadesofgradienttree` | **Shades of Gradient Tree** — `Lorph` | FTR `9` (`9.3`) | `conflict` $\to$ `1` | `night b.jpg` (`1281×971` $\to$ rename `shadesofgradienttree.jpg`) | `1:59` (`119.0s`, `-10.2 LUFS`) | `StaringSky` | `single` | `583` notes bersih; jacket `643×645`; buang `Arcade/`; preview `[None, 5000]` |
| 10 | `StarrySky.EOS.arcpkg` | `eos` | **EOS** — `ginkiha` | FTR `9+` (`9.9`) | `conflict` $\to$ `1` | `EOS.png` (`1281×961` PNG RGBA $\to$ `1920×1440` JPG) | `2:33` (`153.3s`, `-5.4 LUFS`, `+2.9 dBFS`) | `星空下的約定` | `single` | `1083` notes bersih; jacket `500×500` $\to$ Swin2SR 4×; buang `Arcade/`; preview `33942–56571` (`22.6s`) |
| 11 | `StarrySky.Eastward.arcpkg` | `eastward` | **Eastward** — `ginkiha` | FTR `10` (`10.6`) | `conflict` $\to$ `1` | `4326362A.jpg` (`1280×960` $\to$ rename `eastward.jpg`) | `2:09` (`129.1s`, `-5.9 LUFS`, `+2.1 dBFS`) | `StarrySky` | `single` | `1117` notes bersih; jacket `768×768`; buang `Arcade/`; preview `58386–81611` (`23.2s`) |
| 12 | `StarrySky.Isysmonahy.arcpkg` | `isysmonahy` | **Isysmonahy** — `Raimukun` | PRS `8+` (`8.9`) + FTR `10+` (`10.9`) | `conflict` $\to$ `1` | `night final.jpg` (`1281×962` $\to$ rename `isysmonahy.jpg`) | `2:53` (`173.0s`, `-6.8 LUFS`, `+2.7 dBFS`) | `夜的最終站` | `single` | `1037/1538` notes bersih; jacket `771×771`; buang `Arcade/`; preview `42061–66804` (`24.7s` clamp `24s`) |
| 13 | `StarrySky.Vespera.arcpkg` | `vespera` | **Vespera** — `Zekk` | PRS `9` (`9.3`) + **FTR `11` (`11.3`)** | `conflict` $\to$ `1` | `vespera.jpg` (`1280×971` $\to$ `1920×1440`) | `2:35` (`155.1s`, **`-14.0 LUFS`, boost `+4.5 dB`**) | `StarrySky` / `异象夜空` | `single` | `899/1355` notes bersih; jacket `1099×1096`; buang `Arcade/`; preview `108972–129728` (`20.8s`) |
| 14 | `StarrySky.W1nter_Trance.arcpkg` | `w1ntertrance` | **W1nter Trance** — `RyuiY feat. 花隈千冬` | FTR `9+` (`9.9`) | `None` $\to$ `0` *(Light)* | `winter 2023.jpg` (`1281×962` $\to$ rename `w1ntertrance.jpg`) | `4:38` (`277.9s`, `-8.1 LUFS`, `+3.5 dBFS`) | `StarryWinter` | `single` | `1316` notes bersih; jacket `499×499` $\to$ Swin2SR 4×; buang `Arcade/`; preview `77215–97215` (`20s`) |
| 15 | `nightseeker.arcpkg` | **DUPLIKAT `nightseeker` (SKIP)** | **nightseeker** — `わかどり` | FTR `9` (`cc: None`) | *(eksisting `1`)* | *(eksisting `nijuusei2_conflict`/`light`)* | `2:12` (`132.1s`, `-9.2 LUFS`) | `nightDAYE` | `single` | **SUDAH ADA DI SERVER (`v1.8`, `corr = 0.9993 @ +0.0 ms`, `FTR 9.3`)** $\to$ skip! |
| 16 | `ragon.bpm1.arcpkg` | `bpm1` | **BPM = BPM + 1** — `Trina Lydia` | FTR `10` (`10.6`) | `None` $\to$ `0` *(Light)* | **Vanilla:** `single2_light` / `single2_conflict` | `2:18` (`137.9s`, **`-14.4 LUFS`, boost `+3.2 dB`**) | `ragon` | `single` | `856` notes (`1× zero_bpm_gt0`); jacket `720×720` **PNG RGBA**; hapus `.DS_Store`; preview **`10.2s` (`<15s`)** $\to$ `73252–91252` (`18s`) |
| 17 | `ragon.lostpetalswander10plus.arcpkg` | `lostpetalswander` | **Lost Petal's Wander** — `RB.H × lixound × 薛南` | FTR `10+` (`cc: None` $\to$ usul `10.8`) | `conflict` $\to$ `1` | **`None`** $\to$ usul `nijuusei2_conflict` / `light` *(atau tanya)* | `2:19` (`138.6s`, `-6.8 LUFS`, `+2.7 dBFS`) | `Dikea x Ragon` | `single` | `1147` notes (`1× zero_bpm_gt0`); jacket `500×500` $\to$ Swin2SR 4×; hapus `.DS_Store`, `remote.sc.json`; preview `16200–35000` (`18.8s`) |
| 18 | `xeeroqs.badliar.arcpkg` | `badliar` | **Bad Liar** — `Imagine Dragons` | FTR `8+` (`8.9`) | `conflict` $\to$ `1` | **Vanilla:** `yugamu` | `4:22` (`261.9s`, `-8.0 LUFS`, `+2.4 dBFS`) | `Xeeroqs` | `single` | `970` notes bersih; jacket **`300×300`** $\to$ Swin2SR 4×; preview `79296–103060` (`23.8s`) |
| 19 | `xeeroqs.options.arcpkg` | `options` | **Options** — `Frums` | FTR `8+` (`8.9`) | `light` $\to$ `0` | `options.jpg` (`1280×960`, **`85 KB`** $\to$ `1920×1440`) | `2:12` (`132.2s`, **`-14.7 LUFS`, boost `+3.5 dB`**) | `Xeeroqs` | `single` | `734` notes bersih; jacket `500×500` **Grayscale `L`** $\to$ RGB + Swin2SR 4×; preview `22069–44138` (`22.1s`) |
| 20 | `zizunxin.thewholerest.arcpkg` | `thewholerest` | **The Whole Rest (Opening Ver.)** — `KIVΛ` | FTR `9` (`9.5`) | `conflict` $\to$ `1` | **Vanilla:** `cytus_conflict` / `cytus_light` *(ganti `arccreate_cytusII_conflict`)* | `1:59` (`118.9s`, `-6.1 LUFS`, `+2.9 dBFS`) | `Zizunxin, Katharos, SGR` | **`cytusii`** *(atau `single`)* | `934` notes bersih (`noinput`); jacket `738×738`; preview `71655–93438` (`21.8s`) |

---

## 2. Poin Konfirmasi User Sebelum Eksekusi Impor Wave 2 (`v2.7.2`)

1. **`S2erp5ent.OpenWorld.arcpkg` (`FTR 10.9` + `BYD 12+` `12.9`, `side: 2`):**
   - File BG di zip hilang (`arccreate_base_colorless.jpg`). Mau pakai BG **`arccreate_base_colorless`** (sudah ada di server `collapse`/`iavavi`) atau BG vanilla lain (mis. `rei`/`yugamu`/`vulcanus`) + perlu `"track"` tertentu?
2. **Chart Tanpa `chartConstant` (`cc: None`) & BG Kosong:**
   - **`Imaginary Arcadia`** (`Future 9+`): konfirmasi CC **`9.8`** (atau nilai lain)?
   - **`Lost Petal's Wander`** (`Future 10+`, `bg: None`): konfirmasi CC **`10.8`** dan BG (`nijuusei2_conflict`/`light`, atau `single2_conflict`/`light`, atau `track: nijuusei` tanpa `bg_inverse`)?
3. **Konfirmasi `nightseeker.arcpkg`:** Sudah ada di server (`FTR 9.3`, `corr 0.9993`) — **skip**?
4. **Pack Assignment & `track` Tambahan:**
   - **`The Whole Rest (Opening Ver.)`** (`KIVΛ`, Cytus II): masuk pack **`cytusii`** atau **`single`**?
   - **`W1nter Trance`** (`side: None`): default **`side: 0` (Light)**?
   - **`BPM = BPM + 1`** (`skin: None`): default **`side: 0` (`single2_light`/`single2_conflict`)**?
   - **BG Custom Kembar** (`Natural light` di #1/#2, `Natural conflict` di #3/#8): boleh dishare untuk hemat ukuran APK (mengingat `v2.7.1` sudah **`1993.48 MB` / `2048 MB`**)?
   - Ada lagu lain yang mau diubah ke **`Dream`**, **`Stella`**, atau diberi **`track`** khusus (`pentiment`, `tempestissimo`, `rei`, `dark_vs`, dll.)?
