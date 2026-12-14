# Identifikasi & Audit Teknis Chart Batch 14 (`/home/luhung/Documents/Chart/1batch14`) — Rencana Impor `v2.7.0`

> **Status Dokumen:** **TERIMPOR LOKAL & TERVERIFIKASI (`v2.7.0` prep)** *(seluruh `21` arsip diimpor via [`execute_import_batch14.py`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/execute_import_batch14.py); `check_chart_integrity.py --fix` `[PASSED]`; sinkronisasi VPS & build final APK **`arcelest_2.7.0_release.apk`** sedang ditahan menunggu VPS Biznet pulih).*
> **Ringkasan Temuan Utama:**
> - **Total Isi Direktori:** **`21` arsip `.arcpkg`** (`22` chart playable: `20` single-diff + `1` dual-diff `Conway's Child` [FTR + BYD]).
> - **Deteksi Kolisi Server Eksisting (`604` lagu):**
>   1. **`RedlixHD.snooze.arcpkg`** (*`snooze `* — `wotaku feat. SHIKI`) $\to$ **KOLISI ID `snooze`** dengan `snooze` eksisting di pack `proseka` (`wotaku feat. MORE MORE JUMP!`, BYD `10.6`). Uji PCM menunjukkan **`corr = 0.1505` @ `+1568.0 ms`** (audio berbeda: vokal SHIKI vs MORE MORE JUMP!). Disarankan ID baru **`snooze_shiki`** (atau opsi merge ke `4.aff` ETR dengan `audioOverride: true` jika diinginkan).
>   2. **`nightofnights.arcpkg`** (*`ナイト・オブ・ナイツ`* — `ビートまりお`) $\to$ **BUKAN kolisi audio** terhadap `chounightofknights` eksisting (`超ナイト・オブ・ナイツ`, **`corr = 0.0125`**, lagu berbeda). Memakai ID baru **`nightofnights`**.
> - **Chart Rating $\ge 11.0$ Tanpa BG / Memerlukan Konfirmasi User (`AGENTS.md` Check 2):**
>   - **`nightofnights.arcpkg`** (`ナイト・オブ・ナイツ`, FTR **`11.3`**, `1068` notes): **`bg: None`** (`side: conflict` / `1`) dan audio **sangat pelan (`-18.8 dB`, peak `-4.4 dB`)** $\to$ **WAJIB konfirmasi user** untuk BG target sebelum diberi default (`single_conflict` / `rei` / BG kustom?).
> - **Aturan `ratingPlus` `11.7` $\to$ `11` (`AGENTS.md` Check 1):**
>   - **`ACC6.AssthetikTone.arcpkg`** (`11.7`) dan **`conwayschild.arcpkg` BYD** (`11.7`) di `.arcproj` tertulis `11+`, namun sesuai aturan `AGENTS.md` (untuk Lv. 11, `11+` hanya jika $\ge 11.8$), keduanya otomatis terbaca **`11` (`rating: 11, ratingPlus: false`)** kecuali dinaikkan ke `11.8`.
> - **Kandidat Difficulty Kustom (`"Stella"` / `"Dream"`):**
>   - **`ArcFridge.MiLie_ExtraLite.arcpkg`** di `.arcproj` bertipe **`Starlight 10` (`cc 10.5`, `#FFCD4CFF`)** dengan filename **`ultimatekani.aff`** (`1741` notes) dan `side: None` — sangat cocok dipetakan ke **`Stella`** (`legacyftr: "stella"`) atau tetap **FTR `10`** (`10.5`).

---

## 1. Inventaris Lengkap 21 Paket Arsip (`1batch14`)

> *Catatan:* Seluruh arsip berisi 1–2 chart pada slot FTR (`2.aff`) atau BYD (`3.aff`). Slot dasar `0.aff` & `1.aff` placeholder akan digenerate otomatis saat impor agar memenuhi `AGENTS.md` Check 1.

| # | Nama File Arsip | ID Target Usulan | Judul & Artist | Diff & CC Awal | `side` Awal $\to$ Target | BG Awal $\to$ Target Usulan | Length | Charter / Ill | Saran Pack | Status & Temuan Teknis Kunci |
|---:|---|---|---|---|---|---|---:|---|---|---|
| 1 | `ACC6.AssthetikTone.arcpkg` | `assthetiktonartificiel` *(atau `assthetiktone`)* | **Ästhetik Tonartificiel** — `Raimukun` | FTR **`11` (`11.7`)** *(11.7 $\to$ 11 per rule; atau bump `11.8`?)* | `conflict` $\to$ `1` | **Custom:** `asstetik.jpg` (`1441×1080` RGB, `418 KB`) | `2:39` (`159.1s`) | `RayClust` *(Ill: `> credit_denied`)* | `single` | `1426` notes; **`28× zero_arc_at`** (`+1ms`), `36× neg_bpm`, **`14` `tg_eq`/`tg_comma`** (`name="..."`), **`groupalpha`**, `2.sc.json`; jacket `500×500` $\to$ Swin2SR 4×; preview `13043–33587` (`20.5s`) |
| 2 | `ArcFridge.MiLie_ExtraLite.arcpkg` | `milie_extralite` *(atau `milie`)* | **To The Shining MiLie** — `Mischievous☆Straight` | **`Starlight 10` (`10.5`)** *(kandidat **`Stella`** / FTR)* | `None` $\to$ `0` *(tanya user)* | **Custom:** `MiLie.jpg` (`1281×960` $\to$ `1920×1440`) | `4:09` (`248.9s`) | `ArcFridge_ExtraLite` *(Ill: `-`)* | `single` | Rename `ultimatekani.aff` $\to$ `2.aff` (`1741` notes); `8× neg_bpm`, `4× camera`, strip `group tint`, `groupalpha`, `realresizegroup`, `translategroup`, `ultimatekani.sc.json`, `Scenecontrol/*.lua`; jacket `600×600`; preview `66397–90124` (`23.7s`) |
| 3 | `Froot.meiro.arcpkg` | `meiro` | **冥路** — `x0o0x_ ft. sui` | FTR `9` (`9.5`) | `conflict` $\to$ `1` | **Vanilla\*:** `hime_conflict` / `hime_light` *(dari `arccreate_hime_conflict`)* | `3:04` (`184.4s`) | `ZydeKun and Froot` *(Ill: `-`)* | `single` | `1074` notes (`offset 153`); `4× neg_bpm`; audio keras (`-8.6 dB`); jacket `500×500` $\to$ Swin2SR 4×; preview **`13.1s` (`<15s`)** $\to$ perlu extend `32496–50496` (`18s`) |
| 4 | `James.onlymyrailgun.arcpkg` | `onlymyrailgun` | **only my railgun** — `fripSide` | FTR `8+` (`8.7`) | `None` $\to$ `0` | **Vanilla\*:** `single_light` / `single_conflict` *(dari `arccreate_base2_light`, reserve `base_*`)* | `1:42` (`102.4s`) | `Exiony` *(Ill: `-`)* | `single` / `variety` | `599` notes, `2.aff` bersih; hapus `2.sc.json`; jacket `1200×1200` JPG; preview `12390–31955` (`19.6s`) |
| 5 | `MCR4.ULTIMATUM.arcpkg` | `ultimatum` | **ULTIMATUM** — `Cosmograph` | FTR **`11` (`11.0`)** | `conflict` $\to$ `1` | **Custom:** `ultimatum.jpg` (`1280×960` $\to$ `1920×1440`) | `2:32` (`152.1s`) | `RayClust & SilentWuffer` *(Ill: `Tofa Kim`)* | `single` | `1377` notes, `2.aff` bersih; hapus `2.sc.json` & `Scenecontrol/`; jacket `512×512` $\to$ Swin2SR 4×; preview `106175–127858` (`21.7s`); BPM `'90 ~ 202'` |
| 6 | `MCR5.LowFrequency.arcpkg` | `lowfrequency` | **Low Frequency** — `Virtual Cat` | FTR `8+` (`8.8`) | `conflict` $\to$ `1` | **Vanilla\*:** `observer_conflict` / `observer_light` *(dari `arccreate-blender_observer_conflict`)* | `2:20` (`139.7s`) | `red newdlorW & RayClust` *(Ill: `TOHRU MiTSUHASHi`)* | `single` | `475` notes, `6× neg_bpm`; hapus `2.sc.json` & `Scenecontrol/`; audio **`-12.3 dB`** (normalisasi ringan `+1.5..+2 dB`); jacket `640×640`; preview `65548–81986` (`16.4s`) |
| 7 | `MCR5.VirusT.arcpkg` | `virust` | **Virus T+** — `t+pazolite` | FTR `9+` (`9.7`) | `conflict` $\to$ `1` | **Custom:** `upala.jpg` (`1280×960` $\to$ `1920×1440`) | `2:43` (`162.5s`) | `RayClust & JavaChip` *(Ill: `-`)* | `single` | `901` notes, `2.aff` bersih; hapus `2.sc.json` & `Scenecontrol/`; jacket `640×640`; preview `11250–30469` (`19.2s`) |
| 8 | `RayClust.Androgynos.arcpkg` | `androgynos` | **Androgynos** — `WAiKURO` | FTR **`11` (`11.0`)** | `colorless` $\to$ `2` *(tanpa `bg_inverse`)* | **Custom:** `A.jpg` $\to$ rename `androgynos.jpg` (`1281×960` $\to$ `1920×1440`) | `5:01` (`300.7s`) | `RayClust` *(Ill: `-`)* | `single` | **`2243` notes** (durasi `5 menit`); `9× neg_bpm`; strip `bgcreate`, `bgsetlayer`, `bgshow`, `2.sc.json`, `Scenecontrol/`; jacket `500×500` $\to$ Swin2SR 4×; preview `230000–251250` (`21.3s`) |
| 9 | `RayClust.IAVAVI.arcpkg` | `iavavi` | **IΛVΛVI** — `Blacklolita` | FTR `10+` (`10.8`) | `colorless` $\to$ `2` *(tanpa `bg_inverse`)* | **Server\*:** `arccreate_base_colorless` *(ada di `collapse`)* | `2:33` (`153.0s`) | `RayClust` *(Ill: `-`)* | `single` | `1049` notes, `2.aff` bersih; `arccreate_base_colorless.jpg` `1280×960` $\to$ `1920×1440` (atau pakai BG server `collapse` / `rei`?); jacket `700×700`; preview **`27.0s` (`>25s`)** $\to$ potong ke `14250–34250` (`20s`) |
| 10 | `RayClust.InfinitiMofulity.arcpkg` | `infinitimofulity` | **Infiniti Mofulity** — `かめりあ feat. ななひら` | FTR `9` (`9.5`) | `light` $\to$ `0` | **Custom:** `mofumofu.jpg` (`1281×960` $\to$ `1920×1440`) | `3:11` (`190.7s`) | `RayClust` *(Ill: `p19`)* | `single` | `1069` notes, `24× neg_bpm`; jacket `800×800`; preview **`25.4s` (`>25s`)** $\to$ potong ke `68071–88071` (`20s`) |
| 11 | `RayClust.Melancholy.arcpkg` | `melancholy` | **Melancholy** — `D_AAN` | FTR `10` (`10.6`) | `light` $\to$ `0` | **`None`** $\to$ **Vanilla:** `single_light` / `single_conflict` *(atau `single2_light`)* | `2:05` (`125.3s`) | `RayClust` *(Ill: `-`)* | `single` | `975` notes (`offset -360`), `2.aff` bersih; jacket `572×572`; preview `41045–60995` (`20.0s`) |
| 12 | `RayClust.MoonHalo.arcpkg` | `moonhalo` | **Moon Halo** — `M2U` | FTR `8` (`8.6`) | `light` $\to$ `0` | **Vanilla\*:** `alice_light` / `alice_conflict` *(dari `arccreate_alice_light`)* | `1:49` (`108.8s`) | `RayClust` *(Ill: `sandygast`)* | `single` | `517` notes, `2.aff` bersih; audio `-11.9 dB`; jacket `1400×1400` JPG; preview **`31.7s` (`>25s`)** $\to$ potong ke `17667–37667` (`20s`) |
| 13 | `RayClust.PAPAYAPABASS.arcpkg` | `papayapabass` | **PAPAYAPA BASS** — `かめりあ feat. ななひら` | FTR `9` (`9.3`) | `light` $\to$ `0` | **`None`** $\to$ **Vanilla:** `single2_light` / `single2_conflict` | `2:08` (`127.9s`) | `RayClust` *(Ill: `-`)* | `single` | `803` notes (`offset 50`), `2.aff` bersih; jacket `800×800`; preview **`13.9s` (`<15s`)** $\to$ extend ke `14083–32083` (`18s`) |
| 14 | `RayClust.ValkyrjaReginleifr.arcpkg` | `valkyrjareginleifr` | **Valkyrja -Reginleifr-** — `溝口ゆうま & 大瀬良あい & かなたん` | FTR `10+` (`10.8`) | `light` $\to$ `0` | **Custom:** `valkyrja.jpg` (`1281×960` $\to$ `1920×1440`) | `2:48` (`167.7s`) | `RayClust` *(Ill: `おにねこ`)* | `single` | `1330` notes, `2.aff` bersih; jacket **`1465×1479` non-square (`14px`)** $\to$ center-crop/resize 1:1; preview `60787–82261` (`21.5s`) |
| 15 | `RayClust.crystallized.arcpkg` | `crystallized` | **crystallized** — `かめりあ` | FTR `9` (`9.5`) | `light` $\to$ `0` | **Custom:** `crystallized.jpg` (`1281×960` $\to$ `1920×1440`) | `3:15` (`195.3s`) | `RayClust` *(Ill: `Ryo Asakura`)* | `single` | `1188` notes (`offset 90`), `2.aff` bersih; jacket `1200×1200`; preview `45762–69038` (`23.3s`) |
| 16 | `RayClust.heracles.arcpkg` | `heracles` | **Heracles** — `Yooh` | FTR `10+` (`10.8`) | `conflict` $\to$ `1` | **Custom:** `heracles.jpg` (`1281×960` $\to$ `1920×1440`) | `2:11` (`131.1s`) | `RayClust` *(Ill: `もの久保`)* | `single` | `984` notes (`offset 50`), `2.aff` bersih; jacket `1000×1000`; preview `61760–84143` (`22.4s`) |
| 17 | `RayClust.owaritohajimari.arcpkg` | `owaritohajimari` | **Owari to Hajimari no Oto** — `梅干茶漬け` | FTR `10` (`10.4`) | `None` $\to$ `0` *(atau `1`?)* | **Custom:** `owari bg.jpg` $\to$ rename `owaritohajimari.jpg` (`1280×960` $\to$ `1920×1440`) | `2:26` (`145.9s`) | `RayClust` *(Ill: `-`)* | `single` | Rename hapus spasi BG; `1099` notes (`offset 21`), `2.aff` bersih; jacket `1080×1080`; preview `60618–81066` (`20.4s`) |
| 18 | `RedlixHD.snooze.arcpkg` | **`snooze_shiki`** *(KOLISI ID `snooze`!)* | **snooze** — `wotaku feat. SHIKI` | FTR `10` (`10.0`) *(label `.arcproj`: `9+`, `cc 10.0`)* | `conflict` $\to$ `1` | **Server/Custom:** `GrotesqueSolfege_light.jpg` (`5000×3750` $\to$ `1920×1440`, sudah ada di `exoplanetarymirage`) | `2:19` (`139.4s`) | `RedlixHD` *(Ill: `Wisp345`)* | `single` *(atau `proseka`)* | **KOLISI ID `snooze`** (`proseka`, `MORE MORE JUMP!`, **`corr 0.1505`** = audio beda); `1106` notes; **`10` `tg_eq`/`tg_comma`**, strip `changetrackskin`, `groupalpha`, `posteffect`, hapus `2.sc.json` & `Scenecontrol/`; jacket `500×500` $\to$ Swin2SR 4×; preview **`27.1s` (`>25s`)** $\to$ potong ke `92564–112564` |
| 19 | `conwayschild.arcpkg` | `conwayschild` | **Conway's Child** — `Sta` | **FTR `10` (`10.6`)** + **BYD `11` (`11.7`)** *(11.7 $\to$ 11 per rule; atau bump `11.8`?)* | `colorless` $\to$ `2` *(tanpa `bg_inverse`)* | **Custom:** `Conway's Child.png` $\to$ rename `conwayschild.jpg` (`1281×960` PNG $\to$ `1920×1440` JPG) | `2:46` (`165.6s`) | `天兔爭仙 -Turing Complete-` (FTR) / `The Hollow Explorer` (BYD) | `single` | **Dual-Diff:** `2.aff` (`1137` notes, bersih); `3.aff` (`1300` notes, `offset -50`, **6K lanes `0..5`!** — **WAJIB perbaiki typo `enwidenlane` $\to$ `enwidenlanes` (`8×`) & clamp `trackdisplay` `1000` $\to$ `255`**), hapus `3.sc.json`, tanpa `unlocks` untuk `3`; preview **`10.9s` (`<15s`)** $\to$ extend `12582–30582` |
| 20 | `nightofnights.arcpkg` | `nightofnights` *(bukan `chounightofknights`)* | **ナイト・オブ・ナイツ** — `ビートまりお` | FTR **`11` (`11.3`)** | `conflict` $\to$ `1` | **`None` — WAJIB TANYA USER!** *(`rating >= 11.0` tanpa BG kustom)* | `1:57` (`117.0s`) | `Team "天兔" stream practice` *(Ill: `???`)* | `single` | Audio **sangat pelan `-18.8 dB` (peak `-4.4 dB`, perlu boost `+7.0 dB` + limiter)**; jacket `576×576` **PNG RGB** $\to$ JPG RGB; `1068` notes bersih; preview `21333–42667` (`21.3s`) |
| 21 | `rayclustyuvx.rocketlantern.arcpkg` | `rocketlanterns` | **Rocket Lanterns** — `Farhan` | FTR `9+` (`9.8`) | `conflict` $\to$ `1` | **Custom:** `omatsuri_light_snow.jpg` (`1280×960` $\to$ `1920×1440`) | `2:13` (`133.1s`) | `RayClust feat. YuVX` *(Ill: `HAT`)* | `single` | `900` notes (`offset -10`); **`boom.wav`** direferensikan `4×` di `arc(...,boom.wav,true)` (verifikasi konvensi `_wav` di `test_03`); **`6` `tg_eq`/`tg_comma`**, strip `diffbgcolor`, `difftext`, `groupalpha`, `2.sc.json`; jacket `500×500` $\to$ Swin2SR 4×; preview `56250–71250` (`15.0s`) |

---

## 2. Detail Audit Teknis `.aff`, Audio & Aset Gambar (`1batch14`)

### A. Perbaikan Wajib Chart `.aff` (`AffParser` Compatibility)
1. **`conwayschild.arcpkg` (`3.aff` — 6K Gimmick):**
   - Memakai `scenecontrol(...,enwidenlane,...)` (`8×`, varian ArcCreate) untuk mengaktifkan jalur 6-lane (`0` & `5`, total `68` note pada lane `0`/`5`). Native `libcocos2dcpp.so` **hanya mengenali `enwidenlanes`**. Skrip impor **wajib me-replace `enwidenlane` $\to$ `enwidenlanes`** agar 6K berjalan normal dan tidak `ChartLoadError`.
   - Terdapat `scenecontrol(...,trackdisplay,...,1000)` $\to$ clamp parameter ke `255`.
2. **`ACC6.AssthetikTone.arcpkg` (`2.aff`):**
   - `28×` `zero_arc_at` ($0\text{ ms}$ arc berisi `arctap`) $\to$ perpanjang `+1ms` mencegah `NaN`.
   - `14` grup `timinggroup(name="...",...)` $\to$ strip `name="..."` dan `noshadow`/`noclip`, sisakan parameter native (`noinput` saja, pisah dengan `_`).
   - Strip `groupalpha`, hapus `2.sc.json`.
3. **`ArcFridge.MiLie_ExtraLite.arcpkg` (`ultimatekani.aff` $\to$ `2.aff`):**
   - Rename filename chart menjadi `2.aff`.
   - `4` event `camera(...)` valid (native didukung); strip `group tint`, `groupalpha`, `realresizegroup`, `translategroup`, serta folder `Scenecontrol/*.lua` & `.png` (`cover.jpg`, `glowingarc.png`, `perorocloud.png`).
4. **`RayClust.Androgynos.arcpkg` (`2.aff`):**
   - Chart berdurasi panjang (`5:01`, `2243` notes). Strip `bgcreate`, `bgsetlayer`, `bgshow` dan folder `Scenecontrol/` (`androgynos.jpg`, `B.jpg`, `C.jpg`, `D.jpg`, `*.lua`).
5. **`RedlixHD.snooze.arcpkg` (`2.aff`):**
   - `10` varian `timinggroup` ArcCreate (`name="..."`, `noclip`, `noshadow`) $\to$ normalkan (`noinput` / hapus tag kustom).
   - Strip `changetrackskin`, `groupalpha`, `posteffect`, hapus `2.sc.json` & `Scenecontrol/`.
6. **`rayclustyuvx.rocketlantern.arcpkg` (`2.aff`):**
   - `6` `timinggroup` dengan `name="..."`, `noclip`, `noheightindicator`, `noshadow`, `noarccap` $\to$ normalkan hanya menyisakan `noinput`.
   - Strip `diffbgcolor`, `difftext`, `groupalpha`, hapus `2.sc.json` & `Scenecontrol/`.
   - Menyertakan **`boom.wav`** (`arc(...,boom.wav,true)`) $\to$ pastikan `boom.wav` disalin ke folder lagu dan format tag hitsound sesuai `AffParser` / `test_03_aff_syntax.py`.

### B. Audio Loudness & `preview.ogg`
- **Wajib Boost Keras + Limiter:** **`nightofnights.arcpkg`** (`-18.8 dB`, peak `-4.4 dB` $\to$ boost `+7.0 dB` agar seimbang dengan chart Lv. 11).
- **Normalisasi Ringan:** `MCR5.LowFrequency` (`-12.3 dB`), `RayClust.MoonHalo` (`-11.9 dB`).
- **Perbaikan Panjang `preview.ogg` (Standar `15–25s`):**
  - Terlalu pendek (`< 15s`): **`conwayschild`** (`10.9s` $\to$ `18–20s`), **`Froot.meiro`** (`13.1s` $\to$ `18–20s`), **`RayClust.PAPAYAPABASS`** (`13.9s` $\to$ `18s`).
  - Terlalu panjang (`> 25s`): **`RayClust.MoonHalo`** (`31.7s` $\to$ `20s`), **`RedlixHD.snooze`** (`27.1s` $\to$ `20s`), **`RayClust.IAVAVI`** (`27.0s` $\to$ `20s`), **`RayClust.InfinitiMofulity`** (`25.4s` $\to$ `20s`).

### C. Jacket (`base*.jpg`) & Background (`1920×1440` RGB JPG)
- **Konversi Format Jacket (Non-JPEG / Non-Square):**
  - `ACC6.AssthetikTone`: `cover.jpg` $\to$ rename `base.jpg` (`500×500`).
  - `nightofnights.arcpkg`: `base.jpg` aslinya **PNG RGB (`576×576`)** $\to$ konversi JPEG RGB.
  - `RayClust.ValkyrjaReginleifr`: **`1465×1479` (`14px` non-square)** $\to$ center-crop/resize `1:1`.
- **Swin2SR 4× Jacket Resolusi Kecil ($\le 640\text{px}$):**
  - `500×500`: `ACC6.AssthetikTone`, `Froot.meiro`, `RayClust.Androgynos`, `RedlixHD.snooze`, `rayclustyuvx.rocketlantern`.
  - `512×512`: `MCR4.ULTIMATUM`.
  - `572×572` / `576×576`: `RayClust.Melancholy`, `nightofnights`.
  - `600×600` / `640×640`: `ArcFridge.MiLie_ExtraLite`, `MCR5.LowFrequency`, `MCR5.VirusT`.
- **Konversi & Upscale Background ($\to 1920×1440$ RGB JPG):**
  - Substitusi Vanilla (`arccreate_*`): `Froot.meiro` (`hime_conflict`), `James.onlymyrailgun` (`single_light` — hindari `base2_light`), `MCR5.LowFrequency` (`observer_conflict`), `RayClust.MoonHalo` (`alice_light`).
  - Custom BG PNG $\to$ JPG + `1920×1440`: `conwayschild` (`Conway's Child.png` $\to$ `conwayschild.jpg`).
  - Rename hapus spasi / simbol singkat: `Androgynos` (`A.jpg` $\to$ `androgynos.jpg`), `Owari to Hajimari` (`owari bg.jpg` $\to$ `owaritohajimari.jpg`).
  - Upscale `1280/1281×960` $\to$ `1920×1440` + bersihkan `1441×1080`: `AssthetikTone`, `MiLie`, `ULTIMATUM`, `VirusT`, `Androgynos`, `IAVAVI` *(atau pakai `base_colorless` `collapse`)*, `InfinitiMofulity`, `Valkyrja`, `crystallized`, `heracles`, `owaritohajimari`, `conwayschild`, `rocketlantern`.
  - Downscale `5000×3750` $\to$ `1920×1440` (atau reuse dari `exoplanetarymirage`!): `RedlixHD.snooze` (`GrotesqueSolfege_light`).

---

## 3. Poin Konfirmasi User Sebelum Eksekusi Impor Batch 14

Mohon konfirmasi untuk poin-poin berikut sebelum skrip impor Batch 14 dijalankan:
1. **`nightofnights.arcpkg` (Rating `11.3`, `bg: None` — Aturan Wajib `>= 11.0`):** Mau dipasangkan BG apa dan `side` mana? *(Contoh: `rei` / `single_conflict` / BG kustom `touhou_conflict` / generate BG baru?)*.
2. **Aturan `11+` (`11.7` vs `11.8`):**
   - `Ästhetik Tonartificiel` (`11.7`) & `Conway's Child` BYD (`11.7`): di arsip tertulis `11+`. Mau dibiarkan `11` (`11.7` sesuai `AGENTS.md`) atau dinaikkan ke **`11.8` (`11+`)**?
3. **Kolisi `RedlixHD.snooze.arcpkg` (`wotaku feat. SHIKI` vs server `snooze` `wotaku feat. MORE MORE JUMP!`):**
   - Diimpor sebagai lagu terpisah (`snooze_shiki` di `single` / `proseka`), atau di-merge ke `snooze` eksisting slot `4.aff` ETR (`audioOverride: true`)?
4. **Difficulty `To The Shining MiLie` (`Starlight 10`, `10.5`) & Side Kosong:**
   - Dijadikan difficulty kustom **`Stella`** (`legacyftr: "stella"`) atau **`Future 10`** (`10.5`)? Serta konfirmasi `side` untuk **`MiLie`** (`light` `0`?) dan **`Owari to Hajimari no Oto`** (`light` `0` atau `conflict` `1`?).
5. **Pack Assignment:** Apakah seluruh lagu baru (`21` lagu, kecuali jika `snooze` di-merge) dimasukkan ke `single` (*Memory Archive*), atau ada yang ingin dimasukkan ke `variety` / pack lain?
