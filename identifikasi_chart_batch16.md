# Identifikasi & Audit Teknis Chart Batch 16 (`/home/luhung/Documents/Chart/1batch16`) — Rencana Impor `v2.7.1`

> **Status Dokumen:** **TERIMPOR & TERVERIFIKASI (`v2.7.1`)** *(seluruh `9` arsip / `8` target lagu + partner `Luweiya` `ID 108` diimpor via [`execute_import_batch16.py`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/execute_import_batch16.py); banner `milthm` lama dipertahankan; `songlist` `646` lagu).*
> **Ringkasan Temuan Utama:**
> - **Total Isi Direktori:** **`9` entri lagu** (`22` chart playable dari `milthm曲包最终版.zip` + `3` chart standalone `.arcpkg`), **`1` partner baru (`Luweiya` / `露薇娅`)**, dan **`1` banner `pack_milthm/milthm.png`**.
> - **`2` Kolisi / Pasangan Merge Penting:**
>   1. **`milthm :: hypermemories`** (`PST 7.5`, `PRS 9.5`, `FTR 10.9`, `158.53s` game cut) vs server **`hypermemories`** (`pack: milthm`, `E1ego` **`ETR 11.3`**, `277.01s` extended cut): **PCM full-length `corr = 0.4014 @ -15461.2 ms`** (lagu yang sama, beda cut/durasi!). Cocok di-merge ke `hypermemories` (`0/1/2.aff` + `{0,1,2}.ogg` `audioOverride: true`, atau swap `base.ogg` ke `158.5s` dan pindah `E1ego` `4.aff` ke `4.ogg` `audioOverride: true`).
>   2. **`Repeatpump.Dead_Angel.arcpkg`** (*`Dead Angel`*, **`FTR 10+` [`10.7`]**, `1314` notes) vs **`Tefrish.DeadAngel.arcpkg`** (*`Dead Angel`*, **`FTR 11` [`11.2`]**, `1183` notes): **PCM `corr = 0.9586 @ +46.5 ms`** (lagu yang sama persis, `2` charter berbeda!). Cocok digabung menjadi `1` entri `deadangel` (mis. `Repeatpump` `10.7` di **`2.aff` FTR** + `Tefrish` `11.2` di **`4.aff` ETR** atau `3.aff` BYD, share `base.ogg` dengan geser offset `+47ms`).
> - **Chart Rating $\ge 11.0$ Tanpa Custom BG / Memerlukan Konfirmasi User (`AGENTS.md` Check 2):**
>   1. **`Tefrish.DeadAngel.arcpkg`** (`FTR 11.2`): BG bawaan hanya `arccreate_touhou_conflict.jpg` (vanilla `touhou_conflict`, bukan custom BG).
>   2. **`Tefrish.Saintelmo.arcpkg`** (`FTR 11.4`): BG bawaan hanya `arccreate_single2_conflict.jpg` (vanilla `single2_conflict`, bukan custom BG).
>   3. **`milthm :: Regnaissance`** (`BYD 11.1`): Sudah punya custom BG `2880×2160` (`985D2A1F...jpg`), namun **`skin: None` (`side` kosong!)** $\to$ perlu konfirmasi `side` (`0` Light / `1` Conflict / `2` Colorless).
> - **Partner Baru di Bundel Milthm — `Luweiya` (`露薇娅`):**
>   - `luweiya/luweiya.png` (`858×1332` RGBA full portrait) + `luweiya/icon.png` (`453×452` RGBA **persegi** — perlu di-mask diamond agar seragam dengan partner Arcaea lain).
>   - ID berikutnya yang tersedia: **`ID 108`** (setelah `106` `Illot` & `107` `Suisei`; membutuhkan perluasan `Patch 40` limit `0x6c -> 0x6d` dan pengecekan ukuran cave `Patch 40b` $\le$ `0x100`B).
> - **Catatan Teknis `milthm曲包最终版.zip`:**
>   - Seluruh audio berformat **raw `.wav`** (`8.5–30.4 MB` per lagu) $\to$ akan dikonversi ke Vorbis `base.ogg` (`-q:a 6`).
>   - Jacket `Contrasty Angeles` (`1.jpg`), `Regnaissance` (`3.jpg`), `brokenconviction` (`folder.jpg`), dan `hypermemories` (`2.jpg`) sebenarnya **PNG RGBA `640×640` berekstensi `.jpg`** $\to$ wajib dikonversi ke JPEG RGB (`512/256/768/384`).
>   - `Contrasty Angeles/2.aff` memiliki **`30× zero_arc_at`**, `3.aff` **`5× zero_arc_at` + `groupalpha`**, `Regnaissance` `1/2/3.aff` **`1/2/2× zero_arc_at`**, `hypermemories` `1/2.aff` **`1/2× zero_arc_at` + `name="瞄准"` + `groupalpha`**, `brokenconviction/3.aff` `groupalpha` (semua ditangani `sanitize_aff_b12` + `fix_charts`).
>   - `Contrasty Angeles/0.aff` & `3.aff` serta `hypermemories/2.aff` memiliki `1× zero_bpm_0` (`t <= 0`) $\to$ otomatis diganti `base_bpm`.

---

## 1. Inventaris Lengkap Batch 16 (`1batch16`)

### A. Bundel `milthm曲包最终版.zip` (`6` Lagu + `1` Partner + `1` Banner Pack)

| # | Folder Arsip | ID Target / Merge | Judul & Artist | Diff & CC Awal | `side` Awal $\to$ Usulan | BG Awal $\to$ Target Usulan | Audio (`.wav` $\to$ `.ogg`) | Charter / Ill | Saran Pack | Status & Temuan Teknis Kunci |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | `Ameonna` | `ameonna` | **雨女** *(In the rain)* — `TsukiP` | PST `3.0`, PRS `5.0`, FTR `9+` (`9.7`) | `None` $\to$ `0` *(Light)* | `800px-Background_mirai_light.jpg` $\to$ **Vanilla:** `mirai_light` / `mirai_conflict` | `2:29` (`149.4s`, `-9.4 LUFS`, `+1.1 dBFS`) | `Nineteen` *(Ill: `Momo丶233`)* | `milthm` | `0/1/2.aff` bersih (`289/526/891` notes); jacket **`3240×3240`** JPG; preview **`13.6s` (`<15s`)** $\to$ extend ke `43200–61200` (`18s`) |
| 2 | `Contrasty Angeles` | `contrastyangeles` | **Contrasty Angeles** — `HLxQ.v.M` | PST `7+` (`7.8`), PRS `9+` (`9.7`), FTR `10` (`10.6`), **BYD `11` (`11.3`)** | `conflict` $\to$ `1` *(+ `track: tempestissimo`)* | **Custom (`2880×2160`):** `45C0F9DA...jpg` (`[0..2]`) & `E839B43F...jpg` (`[3]` BYD) $\to$ downscale `1920×1440` | `2:29` (`148.7s`, `-13.0 LUFS`, `-0.3 dBFS`, **boost `+2..+3 dB`**) | `a4_19` *(Ill: `Ether-0`)* | `milthm` | Jacket `1.jpg` **PNG RGBA `640×640`**; **`1+30+5× zero_arc_at`**, **`2× zero_bpm_0`**, `groupalpha`, hapus `*.sc.json`; preview **`9.1s` (`<15s`)** $\to$ extend `48000–68000` (`20s`) |
| 3 | `Regnaissance` | `regnaissance` | **Regnaissance** — `AiSS vs. Abit` | PST `7.0`, PRS `9.1`, FTR `10.4`, **BYD `11.1`** | **`None`** *(WAJIB tanya user!)* | **Custom (`2880×2160`):** `985D2A1F...jpg` $\to$ `regnaissance.jpg` (`1920×1440`) | `2:47` (`167.4s`, `-9.8 LUFS`, `+0.3 dBFS`) | `Nineteen` *(Ill: `nanakaria`)* | `milthm` | Jacket `3.jpg` **PNG RGBA `640×640`**; **`1+2+2× zero_arc_at`**; preview `87499–102656` (`15.2s`); `BYD 11.1` tanpa `unlocks` |
| 4 | `brokenconviction` | `brokenconviction` | **Broken Conviction** — `Cansol` | PST `5.0`, PRS `8.6`, FTR `10+` (`10.7`), **BYD `10+` (`10.9`)** | `0` (`[0..2]`) / `1` (`[3]`) | `800px-Background_mirai_light/conflict` $\to$ **Vanilla:** `mirai_light` / `mirai_conflict` *(BYD `mirai_conflict`)* | `2:23` (`142.8s`, `-7.9 LUFS`, `+2.0 dBFS`) | `Nineteen` *(Ill: `QIER`)* | `milthm` | Jacket `folder.jpg` **PNG RGBA `640×640`**; `3.aff` strip `groupalpha` & `3.sc.json`, `noinput` tg; preview `None..18334` (`18.3s`) |
| 5 | `hypermemories` | **MERGE $\to$ `hypermemories`** | **HYPER MEMORIES** — `Wooden, Salty Salt` | PST `7.5`, PRS `9.5`, **FTR `10+` (`10.9`)** *(+ eksisting `ETR 11.3`)* | *(eksisting `1`)* | **Custom (`1920×1440` PNG):** `3.png` (`[0..1]`), `4.png` (`[2]`) *(atau keep `byd_2_conflict`/`light`)* | `2:39` (`158.5s`, `-11.2 LUFS`) vs **server `4:37` (`277.0s`)** | `Nineteen` + `E1ego` *(ETR)* | **`milthm`** | **KOLISI / MERGE (`corr 0.4014 @ -15.46s`, beda cut!)**: `{0,1,2}.aff` (`1+2× zero_arc_at`, `1× zero_bpm_0`, `name="瞄准"`, `groupalpha`) butuh **`audioOverride: true`** (`{0,1,2}.ogg` + `{0,1,2}_preview.ogg`) atau swap `base.ogg` |
| 6 | `rain_city` | `raincity` | **雨之城** *(Rain City)* — `CsLrisEto` | PST `1.5`, PRS `4.5`, FTR `7+` (`7.8`) | `light` $\to$ `0` | `800px-Background_mirai_light.jpg` $\to$ **Vanilla:** `mirai_light` / `mirai_conflict` | `1:37` (`96.6s`, **`-14.8 LUFS`, boost `+3.5 dB`**) | `Nineteen` *(Ill: `CsLrisEto`)* | `milthm` | `0/1/2.aff` bersih (`81/219/290` notes); jacket `640×640`; preview `25.9s` $\to$ potong `51764–71764` (`20s`) |

*(Aset tambahan di zip: **`luweiya/`** partner `露薇娅` [`858×1332` portrait, `453×452` square icon] $\to$ kandidat **`ID 108`**, dan **`pack_milthm/milthm.png`** [`314×756` RGBA].)*

### B. Arsip Standalone `.arcpkg` (`3` Arsip)

| # | Nama File Arsip | ID Target / Merge | Judul & Artist | Diff & CC Awal | `side` Awal $\to$ Usulan | BG Awal $\to$ Target Usulan | Length / Audio (`LUFS` / `Peak`) | Charter / Ill | Saran Pack | Status & Temuan Teknis Kunci |
|---:|---|---|---|---|---|---|---|---|---|---|
| 7 | `Repeatpump.Dead_Angel.arcpkg` | **MERGE `deadangel`** (+ `#8`) | **Dead Angel** — `D_AAN` | **FTR `10+` (`10.7`)** | `conflict` $\to$ `1` *(+ `track: conflictvs`)* | `arccreate_vs_conflict.jpg` $\to$ **Vanilla:** `vs_conflict` *(tanpa `bg_inverse` jika pakai `track`, atau + `vs_light`)* | `2:32` (`152.2s`, `-6.1 LUFS`, `+3.8 dBFS`) | `Repeatpump` *(Ill: `87度空气`)* | `single` | **SAMA DENGAN `#8` (`corr 0.9586 @ +46.5ms`)**! `1314` notes bersih (`offset 60`); jacket `542×542`; preview `110917–132631` (`21.7s`) |
| 8 | `Tefrish.DeadAngel.arcpkg` | **MERGE `deadangel`** (+ `#7`) | **Dead Angel** — `D_AAN` | **FTR `11` (`11.2`)** *(saran pindah ke **`4.aff` ETR** / **`3.aff` BYD**)* | `conflict` $\to$ `1` | `arccreate_touhou_conflict.jpg` $\to$ **Vanilla:** `touhou_conflict` *(**WAJIB konfirmasi BG untuk `>= 11.0`**)* | `2:32` (`152.0s`, `-5.8 LUFS`, `+4.0 dBFS`) | `Tefrish` *(Ill: `87度空气`)* | `single` | **SAMA DENGAN `#7`**! `1183` notes (`9× neg_bpm`), buang duplikat `base_256.jpg` `720×720`; preview `14.9s` (`<15s`) |
| 9 | `Tefrish.Saintelmo.arcpkg` | `saintelmo` | **Saintelmo** — `Aoi` | **FTR `11` (`11.4`)** | `conflict` $\to$ `1` | `arccreate_single2_conflict.jpg` $\to$ **Vanilla:** `single2_conflict` *(**WAJIB konfirmasi BG untuk `>= 11.0`**)* | `2:14` (`134.0s`, `-2.9 LUFS`, `+4.7 dBFS`) | `Tefrish` *(Ill: `MARI失忆了`)* | `single` | `1160` notes bersih (`offset -525`), buang duplikat `base_256.jpg` `1080×1080`; preview `30.3s` (`>25s`) $\to$ potong `84000–104000` (`20s`) |

---

## 2. Poin Konfirmasi User Sebelum Eksekusi Impor Batch 16

1. **Partner Baru `Luweiya` (`露薇娅`, `ID 108`) & Banner `milthm.png`:**
   - Mau sekalian ditambahkan sebagai custom partner **`ID 108`** (stat random + normal skill, atau skill tertentu)? Dan `icon.png` persegi di-crop bentuk diamond?
   - Banner pack **`milthm`** saat ini sudah ada — mau tetap pakai yang lama atau ganti dengan `pack_milthm/milthm.png` (`314×756` RGBA)?
2. **Merge `milthm :: hypermemories` ke `hypermemories` Eksisting:**
   - Di-merge mengisi **`0.aff` (`7.5`), `1.aff` (`9.5`), dan `2.aff` (`10.9`)** dengan `audioOverride: true` (karena audio `158.5s` berbeda cut dari `4.aff` `E1ego` `277s`), dan BG tetap `byd_2_conflict`/`byd_2_light` atau pakai custom `3.png`/`4.png`?
3. **Penggabungan `Dead Angel` (`Repeatpump` `10.7` + `Tefrish` `11.2`):**
   - Digabung ke `1` lagu **`deadangel`**: `Repeatpump` (`10.7`) di **`2.aff` (FTR)** dan `Tefrish` (`11.2`) di **`4.aff` (ETR)** atau **`3.aff` (BYD)**? Mau pakai BG apa (`vs_conflict`/`vs_light`, `touhou_conflict`/`touhou_light`, atau BG/track lain)?
4. **Konfirmasi `side` & BG untuk Chart $\ge 11.0$:**
   - **`Regnaissance`** (`BYD 11.1`, custom `985D2A1F...jpg`): `skin: None` $\to$ pakai **`side`** berapa (`0` Light / `1` Conflict / `2` Colorless / `3` Lephon)?
   - **`Saintelmo`** (`FTR 11.4`, `side: 1`): tetap vanilla `single2_conflict`/`single2_light` atau ganti BG/track?
   - **`Contrasty Angeles`** (`BYD 11.3`, `side: 1`, `track: tempestissimo`, custom `2880×2160` BG untuk `[0..2]` & `[3]`): tetap ikuti `.arcproj`?
   - **`Ameonna`** (`side: None`): default **`side: 0` (`mirai_light`/`mirai_conflict`)**?
