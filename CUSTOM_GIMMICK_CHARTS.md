# Inventaris Chart dengan Gimmick Custom & Event Kamera/Enwiden

Dokumen ini dibuat otomatis dari pemindaian silang seluruh chart server (`ArcaeaServerFork/database/songs/`) dan file sumber asli di `/media/luhung/DATA/Chart` (mengabaikan `.project_backup` dan `Autosave`).
Tujuannya agar pengecekan chart bermasalah, eksperimen RE, maupun perbaikan gimmick bisa langsung difokuskan ke file chart aslinya.

### Ringkasan Cepat *(diperbarui 30 Des 2026 — `speedsync_v73`, `groupscale_v73`, `infofx_v73`, `combofx_v73`, `shaderfx_v73`, dan `compile_sc_json.py` aktif)*
- **Tabel 1 — `scenecontrol(...)` Custom / Non-Native (dari sumber asli)**: **113 file `.aff`**
  - **✅ Selesai / Lolos (`groupalpha`)**: **78 chart** (`75` `groupalpha`-only + `3` `groupalpha` dengan typo `enwidenlane` pada `destruction 3,2,1`) — *ditandai lolos penuh atas konfirmasi user*
  - **🔎 Perlu Cek Terpisah (non-`groupalpha`)**: **35 chart**
    - **✅/🟡 Live Diverifikasi (`v7.3.11`)**: **5 chart Kat-A** (`villainvirus`, `somioncernullset`, `mayhem`, `androgynos`, `hate`) + **`aimlessdrifting`** (Kat-B ✅ **Lolos**) + **seluruh Kategori C** (`rocketlanterns`, `thrinospygmalion`, `unravelling`, `unwelcomeschoolmrmremix`, `mysticlightquest`, `nyarlathotepsdreamland`, **`milie_extralite`** ✅ **Lolos**)
    - **⏭️ Kategori A — Di-skip (tanpa aset `Scenecontrol/` di sumber; `scenecontrol` BG sudah bersih di server)**: **1 chart** (`achromaticcity`/`greycity`)
    - **🟡 Kategori B (`20` chart)**: Core BG/UI/Diff/Info (`mopemope`, `merikuri`, `memoria`, `cutter`, `message/2,3`, `aimlessdrifting`, `xhronoxapsule/2,3` BG/UI, `immaculate/2,3`, `galaxycollapse/3`, `avenoir/3`, `lostrequiem/3`, `rei/3`) + **`speedsync_v73`** (`camera`, `trackdisplay`/`trackshow`/`trackhide`, `redline`, `arcahvdebris` sinkron `0.25x–2.0x`) · *`char_create`/`char_enable`/`char_disable`/`char_setting` di-skip atas konfirmasi user*
    - **✅ Optimasi `TimingGroup`, `0ms` Trace & Bucket Scan (`perf_v73` Steps B+C+D+E + `deicide/3.aff` 370-TG + `milie_extralite/2.aff`)**: **Selesai & Live OK** *(lossless visibility early-out + `0ms` trace cull + active-pool eviction/skip-add + RB-tree `lower_bound`/`rb_next` bucket range scan @ `0x01390A48`/`0x01390A4C`; `milie_extralite` `PURE MEMORY 10'001'869`, `Native Heap ~241 MB`, 0 Scudo OOM)*
    - **✅ Kategori C — 100% Selesai (`7` Covered + `2` Skip / `0` Tersisa)**: `rocketlanterns`, `thrinospygmalion`, `unravelling`, `unwelcomeschoolmrmremix`, `mysticlightquest`, `nyarlathotepsdreamland`, **`milie_extralite`** (`groupalpha` ×32 + `notemove`/`movegroupy` + **`groupscale` SC 33** + `hudalpha`), plus 2 skip (`amara` `tg` mismatch, `2lpm.aff` varian LPM)
- **Ringkasan Engine `v7.3.11` (Sudah vs Belum)**:
  - **✅ Sudah (Live OK / Teruji)**: Phase 0 (enum `8..41`, loader, dispatcher, reset), `groupalpha` (SC 8, **Lolos**), `notemove` (SC 12), `movegroupy` (SC 13), `laneshift` (SC 15, rail-only `666.lua`), `bgsetlayer` (SC 19), `bgshow` (SC 17, smoothstep + prewarm 1/frame + state cache), `black` (SC 16), `intro` (overlay), `errstorm` (SC 21), `freezescreen` (overlay), `shaky` (SC 9), **`changetrackskin` (SC 20, `trackskin_v73`)**, `vignette` (SC 22), `bloom` (SC 23), `fxhit` (SC 24), `hudalpha`/`pausealpha` (SC 25), `hideui` (SC 26), `disableui` (SC 27), `enableui` (SC 28), **`diffbgcolor` (SC 29), `difftext`/`setdiff` (SC 30, `106` preset string incl. `lostrequiem/3` `charterswitch` BPM `"100 bpm".."240 bpm"`)**, **`endkill` (`villainvirus/4` `vv_endkill.jpg` Slot `11` + `disableui(263077)`)**, **`rainbowdiff` (SC 31), `setsonginfo`/`changeinfo` (SC 32, 96 string)**, **`groupscale`/`realresizegroup` (SC 33)**, **`comboalpha`/`combochange`/`jacketalpha`/`jacket` (SC `34..37`, `combofx_v73` — `combochange` + `pausealpha` Live OK di `aimlessdrifting`, `54/64` slot incl. `lyrics`)**, **`shaderfx_v73` (`chroma`/`chromatic`/`chromaticaberration`=38, `glitch`/`glitchline`/`scoreglitch`=39, `lensdistortion`=40, `grain`=41; `788B RX, 0B .bss`, `bgfx_v73` `58/64` slot, `60/60` aset, Unicorn OK + Waydroid `pid 587310` stabil)**, **`compile_sc_json.py --all-batches --include-l4l5` (`113` chart / `+14,454` event: `15` Batch 17–18 + `44` Batch 1–16 & 1chart9 + **`54` L4/L5 / `+13,326` event** incl. `groupalpha`, `notemove`, `movegroupy`, `hudalpha`, `comboalpha`, `pausealpha`, `black`; idempoten `71/71` skip, `8/8` unit test)**, **Opsi A live OK (`destruction321/3` `BYD 13` `AUTO 1.00x` combo `1634`, `lostrequiem/3` `BYD 12+` load bersih; `PID 1685` stabil, `logcat: CLEAN`)**, **L4 terakhir selesai (`ordirehv/2.aff`: `40` event — `trackdisplay` ×18 + `enwidenlanes` ×4 + `black` ×18; `utf8bil/4.sc.json` = `0` keyframe / tint statis `RGB ≈ 165` → **100% `.sc.json` `L1–L4` actionable selesai**)**, **low-ROI zero-rebuild (`mirrorparticledispersion/3` `fx`→`vignette`, `avenoir/3` `plink`→`fxhit`, `lostrequiem/3` `setangle`→`rotateramp`, `happyend/3` `groupalpha`+UI strobe+`vignette`)**, dan **`speedsync_v73`** (`camera` + `trackdisplay`/`trackshow`/`trackhide` + `redline` + `arcahvdebris`).
  - **🟡 Engine Ada / Menunggu Uji Live di Device**: `bgalpha` (SC 18), `bgdarken` (SC 11), `lanesplit` (SC 14), `rotateramp` (SC 10), `comboalpha`/`jacketalpha`/`jacket` (SC `34, 36, 37`), `shaderfx_v73` (SC `38..41`), `ordirehv/2.aff` (`40` event L4, 0 rebuild APK), serta sebagian chart hasil `compile_sc_json.py` & `4` chart low-ROI.
  - **⏭️ Di-Skip**: `char_create`, `char_enable`, `char_disable`, `char_setting`, `singlechange`, `lpm`, `star`/`star_create`, `blackcol`, `faketrack`, `rz` per-timinggroup, `utf8bil/4.sc.json` *(0 keyframe, tint statis `RGB ≈ 165`)*, serta `amara/2`, `miu3/2`, `abyssgazer/3`, `nonbreathoblige/2`, `artemiguration/0` *(TG mismatch)*.
  - **⚪ Belum Di-Port (Phase 3 `L5` Overlay `.sc.json`)**: `sprite`/`text`/`videobg` generik *(seluruh `.sc.json` `L1–L4` yang actionable sudah 100% selesai)*; **`1batch19` (`21` arsip / `26` lagu)** sudah didokumentasikan di [identifikasi_chart_batch19.md](file:///home/luhung/Documents/project/Celestl/identifikasi_chart_batch19.md) (belum di-import).
- **Tabel 2 — Chart Server dengan `camera(...)` / `enwiden*` / Keduanya**:
  - `camera(...)` saja: **24 chart**
  - `enwiden*` saja: **61 chart**
  - **Keduanya (`camera(...)` + `enwiden*`)**: **14 chart**

> **Aturan Normalisasi Warna Arc (`> 3`)**: Pada Arcaea native, `0` = blue, `1` = red, `2` = green, `3` = grey/black. Nilai `> 3` **wajib dipetakan ke `3` (grey)** — bukan `2` (green). *(Bug lama di `tools/fix_charts.py:662` sebelumnya memetakan `> 3` ke `2` dan sudah diperbaiki ke `3`.)*

---

## Status Verifikasi Custom `scenecontrol` (`v7.3.11`)

### Status per Engine / Command (`CUSTOM_SCENECONTROLS_V73` & Alias Sumber)

| Status | Command (`v7.3.11`) | Alias Sumber (`.aff` asli) | Aktif di Server Saat Ini | Catatan |
| :---: | :--- | :--- | :--- | :--- |
| ✅ **Live OK** | `groupalpha` (SC 8) | `groupalpha` | **4 chart / 148 call** (`dre4m1n9/2.aff`, `dynamism/2.aff`, `elysian/4.aff`, `exoplanetarymirage/3.aff`) | Dipastikan aman dijalankan; `78/113` chart Tabel 1 adalah `groupalpha`-only (+3 typo `enwidenlane`) |
| ✅ **Live OK** | `laneshift` (SC 15) | `laneshift_addkey` | **1 chart / 26 call** (`villainvirus/4.aff`) | Mode rail-only `666.lua` + `enwidenlanes` terverifikasi di Waydroid |
| ✅ **Live OK** | `bgsetlayer` (SC 19) | `bgcreate` (setup slot) | **10 chart / 31 call** (`somioncernullset`, `villainvirus`, `mayhem`, `androgynos`, `memoria`, `mopemope`, `cutter`, `merikurilostinthesnowstorm`, `galaxycollapse`, `immaculate`) | **`32/32` slot penuh** (`NUM_SLOTS = 32`); Kat-A + `mopemope/3` + `merikuri/3` + `memoria/2` + `cutter/2` **Live OK**; `galaxycollapse/3` & `immaculate/2` di-wire di `feat/cat-b-completion` |
| ✅ **Live OK** | `bgshow` (SC 17) | `bgshow`, `bghide`, `bg` | **10 chart / 107 call** (`somioncernullset`, `villainvirus`, `mayhem`, `androgynos`, `memoria`, `mopemope`, `cutter`, `merikurilostinthesnowstorm`, `galaxycollapse`, `immaculate`) | Kat-A + `mopemope/3` (24) + `merikuri/3` (26) + `memoria/2` (23) + `cutter/2` (25) **Live OK**; `galaxycollapse/3` (12,27,28) & `immaculate/2` (29..31) di-wire |
| ✅ **Live OK** | `intro` *(overlay slot)* | `intro` | *(dipasang via slot overlay `bgfx_v73`)* | Spotlight radial vignette terverifikasi di `villainvirus`; `galaxycollapse/3` memakai slot `12` (`vv_vignette.png`) |
| ✅ **Live OK** | `black` (SC 16) | `black` | **5 chart / 21 call** (`villainvirus/4.aff`, `hate/3.aff`, `message/2.aff`, `message/3.aff`, `immaculate/2.aff`) | Kat-A + **`message/2.aff` & `3.aff` Live OK**; `immaculate/2.aff` (`bg_darken`+`black`) di-wire |
| ✅ **Live OK** | `errstorm` (SC 21) | `error`, `error_cut` | **1 chart / 5 call** (`villainvirus/4.aff`) | 24-clone jittering cascade terverifikasi live (zero crash) |
| ✅ **Live OK** | `freezescreen` *(overlay slot)* | `freezescreen` | *(dipasang via slot overlay `vv_freeze.png`)* | White wash + dialog `Arcade.exe` terverifikasi live di ending `villainvirus` |
| ✅ **Live OK** | `shaky` (SC 9) | `shaky` | **2 chart / 2 call** (`villainvirus/4.aff`, `message/2.aff`) | Terverifikasi live di `villainvirus` & `message/2.aff` (`15273 ms`, `12 px`) |
| ✅ **Live OK** | `vignette` (SC 22) | `vignette` | **4 chart** (`unravelling/2`, `unwelcomeschoolmrmremix/2`, `mysticlightquest/2`, `devilswhispering/2`) | `postfx_v73.py`: drives `bgfx_v73` Slot `12` (`vv_vignette.png`, `zmode=1`); terverifikasi live |
| ✅ **Live OK** | `bloom` (SC 23) | `bloom` | **3 chart / 13 call** (`mysticlightquest/2.aff`, `unravelling/2.aff`, `unwelcomeschoolmrmremix/2.aff`) | `postfx_v73.py`: drives `bgfx_v73` Slot `29` (`im_white.png`, `zmode=1`); terverifikasi live |
| ✅ **Live OK** | `fxhit` (SC 24) | `fxhit`, `fxhitlinear`, `fxhitsidechain`, `fxrepeat`, `fxhitrise`, `chromatic` | **2 chart** (`thrinospygmalion/3.aff` ×126, `mysticlightquest/2.aff` ×6) | `postfx_v73.py`: camera shake (`gimmicks_v73`) + decaying white glow pulse Slot `29`; terverifikasi live |
| ✅ **Live OK** | `hudalpha` (SC 25) | `hudalpha`, `pausealpha` | **6 chart** (`somioncernullset/3.aff`, `rei/3.aff`, `aimlessdrifting/0..2`, `merikuriaf/3`) | `uifx_v73.py` (`hudalpha`) + `infofx_v73.py` (`pausealpha` → SC 25) |
| ✅ **Live OK** | `hideui` (SC 26) | `hideui` | **1 chart** (`unravelling/2.aff`) | `uifx_v73.py`: logika interpolasi alpha linear sama (`0`/`255`); terverifikasi live |
| ✅ **Live OK** | `disableui` (SC 27) | `disableui` | **4 chart** (`nyarlathotepsdreamland/2`, `memoria/2`, `immaculate/2`, `xhronoxapsule/2,3`) | `uifx_v73.py`: fade ke `0` pada 4 child `IngameHud`; `PauseLayer` tetap tampil |
| ✅ **Live OK** | `enableui` (SC 28) | `enableui` | **4 chart** (`nyarlathotepsdreamland/2`, `memoria/2`, `immaculate/2`, `xhronoxapsule/2,3`) | `uifx_v73.py`: fade ke `255` pada 4 child `IngameHud`; terverifikasi live |
| 🟡 **Abu-abu** | `bgalpha` (SC 18) | `bgalpha` | 0 call | Engine ada; belum di-wire & diuji live (`merikuriaf`, `AimlessDrifting11HD`) |
| 🟡 **Abu-abu** | `bgdarken` (SC 11) | *(custom)* | 0 call | Engine ada; belum diverifikasi ulang |
| ✅ **Live OK** | `changetrackskin` (SC 20) | `changetrackskin` | **7 chart** (`memoria/2`, `immaculate/2,3`, `snooze/2`, `merikuriaf/3`, `mopemope/3`, `avenoir/3`, `cutter/2`) | `trackskin_v73.py`: hook `Sprite::setTexture` per-note/track texture (`mopemope/3` Live OK); `immaculate/3` di-wire (+70 ms dari `2.aff`) |
| ✅ **Live OK** | `diffbgcolor` (SC 29) | `diffbgcolor` | **1 chart** (`rocketlanterns/2.aff`) | `difffx_v73.py`: interpolasi RGB badge `cutoff_dia` (`vtable +0x4A0`), lolos uji user |
| ✅ **Live OK** | `difftext` / `setdiff` (SC 30) | `difftext`, `setdiff` | **10 chart** (`rocketlanterns/2`, `galaxycollapse/3`, `immaculate/2,3`, `merikuriaf/3`, `mopemope/3`, `avenoir/3`, `rei/3`, `lostrequiem/3`, `villainvirus/4`) | `difffx_v73.py`: `93` preset string (ditambah `"???????"`, `"Beyond 12+"`, `"Eternity 12+"`, `"???????? ??"`) |
| 🧪 **Unicorn OK** | `comboalpha` (SC 34) | `comboalpha` | **6 chart** (`immaculate/2,3`, `avenoir/3`, `mirrorparticledispersion/3`, `aimlessdrifting/0..2`) | `combofx_v73.py`: fade opacity + visibility pada `[IngameHud+0x360]` & `[IngameHud+0x348]` |
| ✅ **Live OK** | `combochange` (SC 35) | `combochange` | **7 chart** (`immaculate/2,3`, `merikurilostinthesnowstorm/3`, `mirrorparticledispersion/3`, `aimlessdrifting/0..2`) | `combofx_v73.py`: lerp RGB `setTextColor` (`+0x570`) + `enableOutline` (`+0x580`); terverifikasi live di `aimlessdrifting/2.aff` (`wd_ad1..ad3.png`, ungu conflict `17`/`734`/`1264`) |
| 🧪 **Unicorn OK** | `jacketalpha` (SC 36) | `jacketalpha` | **1 chart** (`avenoir/3.aff`) | `combofx_v73.py`: fade opacity pada `jacketImage` (`0x00D3D810`) *(menunggu push `.aff` ke VPS untuk cek visual)* |
| 🧪 **Unicorn OK** | `jacket` (SC 37) | `jacket` | **2 chart** (`rei/3.aff`, `villainvirus/4.aff`) | `combofx_v73.py`: mode `0`=hide, `1`=show, `2`=load `img/bg_fx/vv_jacket.jpg` + show *(menunggu push `.aff` ke VPS untuk cek visual)* |
| 🧪 **Unicorn OK** | `chroma` (SC 38) | `chroma`, `chromatic`, `chromaticaberration` | **3 chart** (`galaxycollapse/3`, `message/3`, `rei/3`) | `shaderfx_v73.py`: drives `bgfx_v73` Slot `54` (`fx_chroma.png`, `788B RX, 0B .bss`, lokal menunggu push `.aff` ke VPS) |
| 🧪 **Unicorn OK** | `glitch` (SC 39) | `glitch`, `glitchline`, `scoreglitch` | **2 chart** (`rei/3`, `avenoir/3`) | `shaderfx_v73.py`: drives `bgfx_v73` Slot `55` (`fx_glitch.png`) + `gimmicks_v73` shake (lokal menunggu push `.aff` ke VPS) |
| 🧪 **Unicorn OK** | `lensdistortion` (SC 40) | `lensdistortion` | **1 chart** (`galaxycollapse/3`) | `shaderfx_v73.py`: drives `bgfx_v73` Slot `56` (`fx_lens.png`, lokal menunggu push `.aff` ke VPS) |
| 🧪 **Unicorn OK** | `grain` (SC 41) | `grain`, `Grain` | **1 chart** (`message/3`) | `shaderfx_v73.py`: drives `bgfx_v73` Slot `57` (`fx_grain.png`, lokal menunggu push `.aff` ke VPS) |
| ✅ **Live OK** | `rainbowdiff` (SC 31) | `rainbowdiff` | **3 chart** (`merikurilostinthesnowstorm/3`, `rei/3`, `villainvirus/4`) | `infofx_v73.py`: cycle HSV hue 6-sektor pada badge `cutoff_dia` (+0x4A0 `setColor`); **Lolos** |
| ✅ **Live OK** | `setsonginfo` / `changeinfo` (SC 32) | `setsonginfo`, `changeinfo` | **9 chart** (`unravelling/2` ×66, `galaxycollapse/3`, `immaculate/2`, `lostrequiem/3`, `merikuriaf/3`, `mopemope/3`, `avenoir/3`, `rei/3`, `villainvirus/4`) | `infofx_v73.py`: swap `titleLabel-fullnolocalize` & `artistLabel-fullnolocalize` via `ui::Text::setString` (`0x00A0393C`, 96 string unik); **Lolos** |
| ✅ **Live OK** | `groupscale` / `realresizegroup` (SC 33) | `realresizegroup` | **1 chart** (`milie_extralite/2.aff` `tg.1`) | `groupscale_v73.py`: scale `RenderArcNote` (`Node::setScale` `0x012AC700` + `start_x * scale` sebelum `notemove`/`movegroupy`); **Lolos** (`PURE MEMORY 10'001'869`, `Native Heap ~241 MB`, 0 Scudo OOM) |
| 🟡 **Abu-abu** | `lanesplit` (SC 14) | `lanesplit` | 0 call | Mode spread simetris lama; `villainvirus` memakai `laneshift` rail-only |
| 🧪 **Unicorn OK** | `movegroupy` (SC 13) | `movegroup`, `translategroup` | **1 chart** (`milie_extralite/2.aff` `tg.1`) | `gimmicks_v73.py`: di-wire pada `milie_extralite/2.aff` |
| 🧪 **Unicorn OK** | `notemove` (SC 12) | `translategroup` | **1 chart** (`milie_extralite/2.aff` `tg.1`) | `gimmicks_v73.py`: di-wire pada `milie_extralite/2.aff` |
| 🟡 **Abu-abu** | `rotateramp` (SC 10) | `angle` | 0 call | Engine ada; belum diuji live |

---

### Daftar Terpisah: 35 Chart Sumber dengan Custom SC Selain `groupalpha`

#### A0. Sudah Diverifikasi Live (5 chart — zero crash di Waydroid `v7.3.11`)

| # Tabel 1 | Server ID | File Chart Sumber | Tercakup `v7.3.11` | Belum Di-Port / Catatan |
| :---: | :--- | :--- | :--- | :--- |
| 8 | `mayhem` | `1batch1/mayhem/mayhem/2.aff` | `bgcreate`, `bgsetlayer`, `bgshow` | ✅ **Live OK** — default `mayhem_1` → `mh_2` (14) → `mh_0` (15) → `mh_2a` (16) → `mh_3` (17) → `mh_4` (18), `AUTO 1.90x` |
| 15 | `somioncernullset` | `1batch1/somioncernullset/SomniomancerNullSet/3.aff` | `bgcreate`, `bgsetlayer`, `bgshow` | ✅ **Live OK** — `1,471` `,designant` arc terverifikasi di Waydroid (`PURE MEMORY 10'001'666`, zero crash); spotlight `151320..156800 ms` terlewat frame capture; `hudalpha` belum di-port |
| 39 | `androgynos` | `1batch14/RayClust.Androgynos/Androgynos/2.aff` | `bgcreate`, `bgsetlayer`, `bgshow` | ✅ **Live OK** — cyan `androgynos` (19) → amber `B` (22) → mono `C` (20) + `D` pulse (21), `AUTO 1.90x` |
| 44 | `villainvirus` | `1batch15/ZydeKun.villainvirus/villainvirus/4.aff` | `angle`, `bg`, `error`, `error_cut`, `freezescreen`, `intro`, `laneshift_addkey`, `lanesplit`, `movegroup`, `shaky` | `blackcol`, `changeinfo`, `endkill`, `faketrack`, `jacket`, `rainbowdiff`, `setdiff` *(core gimmick + ending camera live OK)* |
| 82 | `hate` | `1batch7/LoneWolf.ハテ/3.aff` | `black` | ✅ **Live OK** — `black` overlay (slot 0) dimmer @ `134966..165443 ms`, `PM 1917` `AUTO 1.75x` |

#### A1. Kategori A — Di-skip / Bersih (1 chart)

| # Tabel 1 | Server ID | File Chart Sumber | Command Sumber | Status / Catatan |
| :---: | :--- | :--- | :--- | :--- |
| 31 | `achromaticcity` *(alias `greycity`)* | `1batch12/mitsunemuko.greycity/greycity/2.aff` | `bgcreate`, `bghide`, `bgsetlayer`, `bgshow` | ⏭️ **Skip (Done)** — tidak ada folder `Scenecontrol/` / gambar `1`/`2` di sumber; **`achromaticcity/2.aff` di server sudah 0 `scenecontrol(...)`** |

#### B. Kategori B — Abu-abu / Campuran: Sebagian `v7.3.11`, Sebagian Belum Di-Port (20 chart)

| # Tabel 1 | Server ID | File Chart Sumber | Sudah Tercakup `v7.3.11` | Belum Di-Port (Shader / UI / Misc) |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `lostrequiem` | `1batch1/77 Chemist.LostRequiem/LostRequiem.arcpkg/3.aff` | `intro`, `changeinfo` | `anglemoving`, `charterswitch`, `setangle`, `setdiff` |
| 9 | `memoria` | `1batch1/memoria/Memoria/2.aff` | `bgcreate`, `bgsetlayer`, `bgshow`, `changetrackskin` *(✅ slot `23` `mm_light.jpg` **Live OK**)* | `disableui`, `enableui` |
| 19 | `xhronoxapsule` | `1batch1/xhronoxapsule/xhronoxapsule/nostalgia.aff` | `bgcreate`, `bgsetlayer`, `bgshow` | `disableui`, `enableui` *(`char_create`/`disable`/`enable`/`setting` ⏭️ di-skip)* |
| 20 | `xhronoxapsule` | `1batch1/xhronoxapsule/xhronoxapsule/time.aff` | `bgcreate`, `bgsetlayer`, `bgshow` *(🟡 `xhronoxapsule.jpg` → `hexadiver_light.jpg` + prewarm slot `35..45` di `t=12..33 ms`)* | `disableui`, `enableui` *(`char_create`/`disable`/`enable`/`setting` ⏭️ di-skip)* |
| 23 | `immaculate` | `1batch10/RainyuU.Immaculate/Immaculate/2.aff` *(+ `3.aff`)* | `bgcreate`, `bgsetlayer`, `bgshow`, `black`, `disableui`, `enableui`, `changetrackskin`, `changeinfo`, `setdiff` *(`2.aff`: `"Dream ?"`→`"Dream 10+"`; `3.aff` di-copy +70 ms: `"Inscribed ?"`→`"Inscribed 12"`, slot `0,29..31`)* | `bloom`, `colorgrade`, `comboalpha`, `combochange`, `fxhit`, `trackskindisplay` |
| 28 | `galaxycollapse` | `1batch12/Galaxy Collapse/galaxycollapse/3.aff` | `bg`, `intro`, `changeinfo`, `setdiff` *(slot `12` soft vignette `96..120`, `27` `gc_boss.jpg`, `28` `gc_conf.jpg`, camera `reset` sebelum `enwiden` @ `332920`/`344919`/`356920`/`356966`/`404735`)* | `chromaticaberration`, `fxhit`, `lensdistortion` |
| 29 | `memoire` | `1batch12/Jotar069.memoire/memoire/2.aff` | `intro` | `fxhit` |
| 40 | `snooze` | `1batch14/RedlixHD.snooze/snooze/2.aff` | `changetrackskin` | `posteffect` |
| 55 | `merikurilostinthesnowstorm` | `1batch2/TefrishSan.merikuriaf/merikuriaf/3.aff` | `bgalpha`, `bgcreate`, `changetrackskin`, `changeinfo`, `pausealpha`, `rainbowdiff`, `setdiff` *(✅ slot `26` `mk_obs.jpg` **Live OK**)* | `combochange`, `singlechange`, `vignette` |
| 56 | `mopemope` | `1batch2/mope.mopemope/mopemope/2.aff` | `bgcreate`, `bgsetlayer`, `bgshow`, `changetrackskin`, `changeinfo`, `setdiff` *(✅ `mopemope/3.aff` slot `24` `mp_conf.jpg` ×16 **Live OK**)* | — |
| 61 | `aimlessdrifting` | `1batch3/Element10.AimlessDrifting11HD/0.aff` | ✅ **Live OK** + `pausealpha` — `bgalpha`, `bgcreate`, `bgsetlayer`, `pausealpha` (`59` event slot `0,12,32,33`; soft vignette `96`/`120`) | `comboalpha`, `combochange`, `lyrics`, `star` |
| 62 | `aimlessdrifting` | `1batch3/Element10.AimlessDrifting11HD/1.aff` | ✅ **Live OK** + `pausealpha` — `bgalpha`, `bgcreate`, `bgsetlayer`, `pausealpha` (`59` event slot `0,12,32,33`; soft vignette `96`/`120`) | `comboalpha`, `combochange`, `lyrics`, `star` |
| 63 | `aimlessdrifting` | `1batch3/Element10.AimlessDrifting11HD/2.aff` | ✅ **Live OK** + `pausealpha` — `bgalpha`, `bgcreate`, `bgsetlayer`, `pausealpha` (`59` event slot `0,12,32,33`; soft vignette `96`/`120`) | `comboalpha`, `combochange`, `lyrics`, `star` |
| 80 | `message` | `1batch7/LoneWolf.Message/2.aff` | `black`, `shaky` *(✅ slot `0` `black` ×3 + `shaky` ×1 **Live OK**; `11` trace arc `tg.8`/`tg.9` → `,designant`)* | `CG`, `bloom`, `red`, `vignette` *(animasi `red.lua` scaling/alpha diganti `,designant`)* |
| 81 | `message` | `1batch7/LoneWolf.Message/3.aff` | `black` *(✅ slot `0` `black` ×4 **Live OK**; **lokal**: `886` trace arc `tg.11`/`tg.14`/`tg.16` → `,designant`)* | `CG`, `Chromatic`, `Grain`, `bloom`, `red`, `vig`, `vignette` *(animasi `red.lua` scaling/alpha diganti `,designant`)* |
| 89 | `avenoir` | `1batch8/Amorta.MaleficentKismet/Amorta.Avenoir/3.aff` | `changeinfo`, `setdiff`, `changetrackskin` *(⏭️ event BG di-skip: `base_avenoir.png`/`diamond.png` tidak ada; `Scenecontrol/Backgrounds/` hanya untuk `Entry.lua`/`SCVNE.lua`)* | `comboalpha`, `disableui`, `enableui`, `glitchline`, `jacketalpha`, `jacketcreate`, `plink`, `plink2`, `scoreglitch`, `trackskindisplay` |
| 91 | `mirrorparticledispersion` | `1batch8/Amorta.MaleficentKismet/Amorta.MirrorParticleDispersion/3.aff` | *(⏭️ event BG di-skip: 3.aff hanya `bgcreate("ca.png")` 0 `bgshow`; `Scenecontrol/Backgrounds/` hanya untuk `Entry.lua`/`SCVNE.lua`)* | `comboalpha`, `combochange`, `disableui`, `enableui`, `fx` |
| 94 | `cutter` | `1batch8/Arcthesia.SplatteredVirtue/cutter/2.aff` | `bgcreate`, `bgsetlayer`, `bgshow`, `changetrackskin` *(✅ slot `25` `ct_conf.jpg` **Live OK**)* | `trackskindisplay` |
| 108 | `rei` | `1chart9/Arcanahikari.Rei/Rei/3ori.aff` | `bgcreate`, `bgshow`, `hudalpha`, `setdiff`, `changeinfo`, `rainbowdiff` *(🟡 `rei/3.aff` slot `12,34`, `infofx_v73`, audit 8/8)* | `chroma`, `glitch`, `jacket`, `star_create`, `vignette` |
| 109 | *(belum di server)* | `1chart9/Arcanahikari.sakutorei/sakutorei/3.aff` | `bgcreate`, `bgshow` | `changeinfo`, `chroma`, `glitch`, `hudalpha`, `jacket`, `rainbowdiff`, `setdiff`, `star_create`, `vignette` |

#### C. Kategori C — Sebagian Sudah Di-Wire (`postfx_v73` + `groupalpha` = `1,328` event, branch `feat/cat-b-completion`) (9 chart)

| # Tabel 1 | Server ID | File Chart Sumber | Sudah Di-Wire (`feat/cat-b-completion`) | Belum Di-Port / Catatan |
| :---: | :--- | :--- | :--- | :--- |
| 27 | `mysticlightquest` | `1batch11/RainyuU.MysticLightQuest/MysticLightQuest/2.aff` | ✅ **100% Covered** — `groupalpha` ×18 + `bloom` pulse + `chromatic`→6 `fxhit` + `colorgrade`→4 `vignette` | — |
| 38 | `milie_extralite` | `1batch14/ArcFridge.MiLie_ExtraLite/MiLie_ExtraLite/ultimatekani.aff` | ✅ **Live OK (Lolos)** — `groupalpha` ×32 + `notemove` ×1 + `movegroupy` ×2 + `groupscale` ×2 (`groupscale_v73`) + `hudalpha` ×4 (`uifx_v73`) + `perf_v73` Step E (`PURE MEMORY 10'001'869`, `Native Heap ~241 MB`, 0 Scudo OOM) | *(group tint end arcs minor)* |
| 41 | `rocketlanterns` | `1batch14/rayclustyuvx.rocketlantern/rocketlantern/2.aff` | ✅ **100% Covered** — `groupalpha` ×38 + `diffbgcolor` ×5 + `difftext` ×1 (`Festive 9+` **Live OK**) | — |
| 51 | `unravelling` | `1batch2/Harsyamony.Unravelling/Unravelling/2.aff` | ✅ **100% Covered** — `bloom` pulse + `vignette` ×2 + `hideui` ×5 (`uifx_v73`) + `setsonginfo` ×66 (`infofx_v73`) | — |
| 52 | `unwelcomeschoolmrmremix` | `1batch2/James.unwelcomeMRM/unwelcomeMRM/2.aff` | ✅ **100% Covered** — `vignette` ×2 + `bloom` pulse *(Live OK)* | *(skip `lpm="off"`)* |
| 53 | `unwelcomeschoolmrmremix` | `1batch2/James.unwelcomeMRM/unwelcomeMRM/2lpm.aff` | ⏭️ **Skip** — hanya varian LPM (`lpm="on"`) dari `2.aff` | — |
| 58 | `amara` | `1batch2/n1d.amara/amara/2.aff` | ⏭️ **Skip** — `tg` mismatch (`8` server vs `15` sumber) | `difficultycolor` |
| 84 | `nyarlathotepsdreamland` | `1batch7/kajen.dreamland11th/2.aff` | ✅ **100% Covered** — `groupalpha` ×45 + `disableui`/`enableui` ×4 (`uifx_v73`) | — |
| 113 | `thrinospygmalion` | `1chart9/wersoviaaltf4.thrinospygmalion/thrinospygmalion/3.aff` | ✅ **100% Covered** — `groupalpha` ×1,118 + `fxhit` ×126 *(incl. +66 `fxrepeat`/`fxhitrise`)* | — |

### Prioritas Langkah Selanjutnya (Kategori B → C)

1. **Quick Wins (muat di sisa `5` slot `bgfx_v73` `27..31` / 0 slot baru)**:
   - **`avenoir/3.aff`** & **`mirrorparticledispersion/3.aff`**: hanya memakai `black.png` (**0 slot baru**, reuse slot `0`).
   - **`galaxycollapse/3.aff`**: `bg` (`touhou_boss`/`touhou_conflict` + `black` slot `0`, butuh `2` slot) + `intro`.
   - **`immaculate/2.aff`**: `bgcreate`/`bgsetlayer`/`bgshow` (`gildedether_*`, butuh `2–3` slot + `black` slot `0`).
2. **Aktifkan `changetrackskin` (SC 20) — engine sudah ada, 0 call**:
   - Bisa langsung di-wire ke `mopemope`, `merikurilostinthesnowstorm`, `memoria`, `immaculate`, `snooze`, `avenoir`, `cutter`.
3. **Uji live 3 chart Kat-B terkunci** (total `298` Frag di akun `Beef`) + push lokal saat siap:
   - `message/2.aff` (`black` ×3, `shaky` ×1, `11` `,designant` lokal), `memoria/2.aff` (slot `23`), `cutter/2.aff` (slot `25`), dan `message/3.aff` (`886` `,designant` lokal).
4. **Perluas `bgfx_v73` `MAX_SLOTS > 32` sebelum wiring chart BG-besar**:
   - `aimlessdrifting/0,1,2.aff` (`8` gambar, `bgalpha` ×56), `rei/3ori.aff` (`6` gambar), `xhronoxapsule` (`20` gambar + `char_*`), `sakutorei` *(belum di server)*.
5. **Engine Baru (Shader / UI / Misc + `.sc.json` Offline Compiler)**:
   - Post-FX/shader: `vignette`, `bloom`, `chroma*`, `lensdistortion`, `glitch`, `colorgrade`, `Grain`, `fxhit*`/`fxrepeat`.
   - UI/HUD/text: `setdiff`, `changeinfo`, `disableui`/`enableui`, `hideui`, `hudalpha`, `combo*`, `pausealpha`, `lyrics`, `jacket*`, `rainbowdiff`.
   - Misc Kat-C & Batch 17–18: `char_*`, `anglemoving`/`setangle`, `star*`, `plink*`, `endkill`, `faketrack`, `group`/`realresizegroup`/`translategroup`, compiler offline `.sc.json`.

---

## Tabel 1: Chart Sumber dengan `scenecontrol(...)` Custom / Non-Native

| # | File Chart Sumber (`/media/luhung/DATA/Chart/...`) | Command Non-Native & Jumlah | Status |
| :---: | :--- | :--- | :--- |
| 1 | `1batch1/77 Chemist.LostRequiem/LostRequiem.arcpkg/3.aff` | `charterswitch` ×17, `groupalpha` ×7, `anglemoving` ×4, `intro` ×3, `setdiff` ×2, `changeinfo` ×2, `setangle` ×2 | ⚪ Abu-abu (B) |
| 2 | `1batch1/aegleseekerpurview/2.aff` | `groupalpha` ×58 | ✅ Aman (`groupalpha`) |
| 3 | `1batch1/akasha/akasha/4.aff` | `groupalpha` ×13 | ✅ Aman (`groupalpha`) |
| 4 | `1batch1/artemiguration/2.aff` | `groupalpha` ×8 | ✅ Aman (`groupalpha`) |
| 5 | `1batch1/artemiguration/3.aff` | `groupalpha` ×4 | ✅ Aman (`groupalpha`) |
| 6 | `1batch1/flay/3.aff` | `groupalpha` ×4 | ✅ Aman (`groupalpha`) |
| 7 | `1batch1/lostrequiem/lostrequiem/2.aff` | `groupalpha` ×50 | ✅ Aman (`groupalpha`) |
| 8 | `1batch1/mayhem/mayhem/2.aff` | `bgcreate` ×5, `bgsetlayer` ×5, `bgshow` ×5 | ✅ Live OK (`v7.3.11`) |
| 9 | `1batch1/memoria/Memoria/2.aff` | `groupalpha` ×3, `bgshow` ×2, `changetrackskin` ×2, `bgcreate` ×1, `bgsetlayer` ×1, `disableui` ×1, `enableui` ×1 | 🔒 Di-wire (B, terkunci 104 Frag) |
| 10 | `1batch1/mixxion/mixxion/3.aff` | `groupalpha` ×5 | ✅ Aman (`groupalpha`) |
| 11 | `1batch1/pasyattocheese/2.aff` | `groupalpha` ×64 | ✅ Aman (`groupalpha`) |
| 12 | `1batch1/petrichor/0.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 13 | `1batch1/petrichor/3.aff` | `groupalpha` ×10 | ✅ Aman (`groupalpha`) |
| 14 | `1batch1/recollectlines/recollectlines/2.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 15 | `1batch1/somioncernullset/SomniomancerNullSet/3.aff` | `bgshow` ×7, `bgcreate` ×4, `bgsetlayer` ×3, `hudalpha` ×2 | ✅/🟡 Live (`designant`+spotlight di-push; `hudalpha` belum) |
| 16 | `1batch1/veil/3.aff` | `groupalpha` ×14 | ✅ Aman (`groupalpha`) |
| 17 | `1batch1/walpurugisnachT/4.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 18 | `1batch1/walpurugisnachT/Syarmony.WalpurgisnachT/WalpurgisnachT/4.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 19 | `1batch1/xhronoxapsule/xhronoxapsule/nostalgia.aff` | `bgshow` ×22, `bgcreate` ×12, `bgsetlayer` ×12, `char_enable` ×6, `char_create` ×5, `char_setting` ×5, `groupalpha` ×3, `char_disable` ×3 *(+2 lainnya)* | ⚪ Abu-abu (B) |
| 20 | `1batch1/xhronoxapsule/xhronoxapsule/time.aff` | `bgshow` ×21, `bgcreate` ×11, `bgsetlayer` ×11, `char_enable` ×6, `char_create` ×5, `char_setting` ×5, `char_disable` ×3, `disableui` ×1 *(+1 lainnya)* | ⚪ Abu-abu (B) |
| 21 | `1batch10/Kiitsusha.ViyellasMalice/ViyellasMalice/4.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 22 | `1batch10/LightPlay.MARENOL/MARENOL/2.aff` | `groupalpha` ×141 | ✅ Aman (`groupalpha`) |
| 23 | `1batch10/RainyuU.Immaculate/Immaculate/2.aff` | `groupalpha` ×16, `bgshow` ×13, `bgcreate` ×9, `bloom` ×8, `trackskindisplay` ×8, `bgsetlayer` ×4, `disableui` ×3, `setdiff` ×3 *(+7 lainnya)* | ⚪ Abu-abu (B) |
| 24 | `1batch10/cats.immaculate/immaculate/3.aff` | `groupalpha` ×17 | ✅ Aman (`groupalpha`) |
| 25 | `1batch10/n1d.christmasnante/christmasnante/2.aff` | `groupalpha` ×6 | ✅ Aman (`groupalpha`) |
| 26 | `1batch11/RainyuU.LatentDuality/LatentDuality/3.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 27 | `1batch11/RainyuU.MysticLightQuest/MysticLightQuest/2.aff` | `groupalpha` ×18, `chromatic` ×12, `bloom` ×4, `colorgrade` ×4 | ⚪ Belum Port (C) |
| 28 | `1batch12/Galaxy Collapse/galaxycollapse/3.aff` | `setdiff` ×70, `chromaticaberration` ×29, `intro` ×11, `changeinfo` ×2, `bg` ×2, `fxhit` ×1, `lensdistortion` ×1 | ⚪ Abu-abu (B) |
| 29 | `1batch12/Jotar069.memoire/memoire/2.aff` | `fxhit` ×9, `intro` ×2 | ⚪ Abu-abu (B) |
| 30 | `1batch12/Nbatam4.Cold_Sea/Cold_Sea/3.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 31 | `1batch12/mitsunemuko.greycity/greycity/2.aff` | `bgshow` ×5, `bghide` ×4, `bgcreate` ×2, `bgsetlayer` ×2 | ⏭️ Skip (0 SC di server) |
| 32 | `1batch12/mope.destruction_321/destruction 3,2,1/3.aff` | `groupalpha` ×121 | ✅ Aman (`groupalpha` + typo `enwidenlane`) |
| 33 | `1batch12/mope.destruction_321/destruction 3,2,1/狂.aff` | `groupalpha` ×121 | ✅ Aman (`groupalpha` + typo `enwidenlane`) |
| 34 | `1batch12/mope.destruction_321/destruction 3,2,1/蔵.aff` | `groupalpha` ×121 | ✅ Aman (`groupalpha` + typo `enwidenlane`) |
| 35 | `1batch12/noitacretla.supernova/supernova/2.aff` | `groupalpha` ×9 | ✅ Aman (`groupalpha`) |
| 36 | `1batch12/noitacretla.supernova/supernova/3.aff` | `groupalpha` ×8 | ✅ Aman (`groupalpha`) |
| 37 | `1batch14/ACC6.AssthetikTone/AssthetikTone/2.aff` | `groupalpha` ×86 | ✅ Aman (`groupalpha`) |
| 38 | `1batch14/ArcFridge.MiLie_ExtraLite/MiLie_ExtraLite/ultimatekani.aff` | `groupalpha` ×32, `group` ×4, `translategroup` ×2, `realresizegroup` ×1 | ⚪ Belum Port (C) |
| 39 | `1batch14/RayClust.Androgynos/Androgynos/2.aff` | `bgshow` ×30, `bgcreate` ×4, `bgsetlayer` ×4 | ✅ Live OK (`v7.3.11`) |
| 40 | `1batch14/RedlixHD.snooze/snooze/2.aff` | `groupalpha` ×12, `posteffect` ×2, `changetrackskin` ×2 | ⚪ Abu-abu (B) |
| 41 | `1batch14/rayclustyuvx.rocketlantern/rocketlantern/2.aff` | `groupalpha` ×38, `diffbgcolor` ×5, `difftext` ×1 | ⚪ Belum Port (C) |
| 42 | `1batch15/Artemis.SeiyaSanka/SeiyaSanka/4.aff` | `groupalpha` ×10 | ✅ Aman (`groupalpha`) |
| 43 | `1batch15/Zenth.WHITENIGHT/WHITENIGHT/4.aff` | `groupalpha` ×25 | ✅ Aman (`groupalpha`) |
| 44 | `1batch15/ZydeKun.villainvirus/villainvirus/4.aff` | `angle` ×75, `laneshift_addkey` ×48, `intro` ×8, `groupalpha` ×5, `shaky` ×4, `error` ×3, `lanesplit` ×3, `movegroup` ×3 *(+10 lainnya)* | ✅/🟡 Live (sisa unported) |
| 45 | `1batch16/Afterglow.IrradiantAfterglow/DevilsWhispering/2.aff` | `groupalpha` ×3 | ✅ Aman (`groupalpha`) |
| 46 | `1batch16/Afterglow.IrradiantAfterglow/Tsukuyomi/2.aff` | `groupalpha` ×6 | ✅ Aman (`groupalpha`) |
| 47 | `1batch16/milthm曲包最终版/Contrasty Angeles/3.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 48 | `1batch16/milthm曲包最终版/brokenconviction/3.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 49 | `1batch16/milthm曲包最终版/hypermemories/2.aff` | `groupalpha` ×18 | ✅ Aman (`groupalpha`) |
| 50 | `1batch2/BlueberryTrain[Ftr9.8].Syarmony/Syarmony/2.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 51 | `1batch2/Harsyamony.Unravelling/Unravelling/2.aff` | `setsonginfo` ×66, `bloom` ×6, `hideui` ×5, `vignette` ×2 | ⚪ Belum Port (C) |
| 52 | `1batch2/James.unwelcomeMRM/unwelcomeMRM/2.aff` | `bloom` ×3, `vignette` ×2, `lpm` ×1 | ⚪ Belum Port (C) |
| 53 | `1batch2/James.unwelcomeMRM/unwelcomeMRM/2lpm.aff` | `bloom` ×3, `vignette` ×2, `lpm` ×1 | ⚪ Belum Port (C) |
| 54 | `1batch2/Ray.Syarmony/Syarmony/4.aff` | `groupalpha` ×6 | ✅ Aman (`groupalpha`) |
| 55 | `1batch2/TefrishSan.merikuriaf/merikuriaf/3.aff` | `pausealpha` ×4, `vignette` ×2, `setdiff` ×2, `changetrackskin` ×2, `bgcreate` ×1, `combochange` ×1, `bgalpha` ×1, `singlechange` ×1 *(+2 lainnya)* | ✅/🟡 `bgshow` Live OK (sisa B) |
| 56 | `1batch2/mope.mopemope/mopemope/2.aff` | `groupalpha` ×38, `setdiff` ×18, `changeinfo` ×18, `changetrackskin` ×16, `bgshow` ×16, `bgcreate` ×1, `bgsetlayer` ×1 | ✅/🟡 `bgshow` Live OK (sisa B) |
| 57 | `1batch2/mope.technopolis2085/technopolis2085/3.aff` | `groupalpha` ×50 | ✅ Aman (`groupalpha`) |
| 58 | `1batch2/n1d.amara/amara/2.aff` | `groupalpha` ×37, `difficultycolor` ×5 | ⚪ Belum Port (C) |
| 59 | `1batch2/redalt.merikurilostinthesnowstorm/merikurilostinthesnowstorm/2.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 60 | `1batch3/Aki.VengeanceOfTheV/3.aff` | `groupalpha` ×10 | ✅ Aman (`groupalpha`) |
| 61 | `1batch3/Element10.AimlessDrifting11HD/0.aff` | `bgalpha` ×56, `lyrics` ×7, `bgcreate` ×5, `bgsetlayer` ×5, `combochange` ×1, `pausealpha` ×1, `comboalpha` ×1, `star` ×1 | ⚪ Abu-abu (B) |
| 62 | `1batch3/Element10.AimlessDrifting11HD/1.aff` | `bgalpha` ×56, `lyrics` ×7, `bgcreate` ×5, `bgsetlayer` ×5, `combochange` ×1, `pausealpha` ×1, `comboalpha` ×1, `star` ×1 | ⚪ Abu-abu (B) |
| 63 | `1batch3/Element10.AimlessDrifting11HD/2.aff` | `bgalpha` ×56, `lyrics` ×7, `bgcreate` ×5, `bgsetlayer` ×5, `star` ×3, `comboalpha` ×2, `groupalpha` ×1, `combochange` ×1 *(+1 lainnya)* | ⚪ Abu-abu (B) |
| 64 | `1batch3/RainyuU.VengeanceOfTheV/VengeanceOfTheV/3.aff` | `groupalpha` ×10 | ✅ Aman (`groupalpha`) |
| 65 | `1batch3/YOUNITHM/2.aff` | `groupalpha` ×106 | ✅ Aman (`groupalpha`) |
| 66 | `1batch4/ZydeKun.heavensrain/2.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 67 | `1batch4/james.kurukuru/kurukuru/kuruing.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 68 | `1batch4/wACCT.WACCA ULTRA DREAM MEGAMIX/2.aff` | `groupalpha` ×37 | ✅ Aman (`groupalpha`) |
| 69 | `1batch5/Quill.Marigold/Marigold/2.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 70 | `1batch5/dc.eltaw2/eltaw2/2.aff` | `groupalpha` ×8 | ✅ Aman (`groupalpha`) |
| 71 | `1batch5/imrich.solarorbitNERFED/4.aff` | `groupalpha` ×25 | ✅ Aman (`groupalpha`) |
| 72 | `1batch6/notofu.tsunagite/tsunagite/2.aff` | `groupalpha` ×3 | ✅ Aman (`groupalpha`) |
| 73 | `1batch6/notordtofu.chuten(nerfed)/chutenerfdasfas/2.aff` | `groupalpha` ×12 | ✅ Aman (`groupalpha`) |
| 74 | `1batch6/notordtofu.dddeathmatch/dddeathmatch/3.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 75 | `1batch6/notordtofu.hiasobi/hiasobi/3.aff` | `groupalpha` ×25 | ✅ Aman (`groupalpha`) |
| 76 | `1batch6/notordtofu.hiasobi/hiasobi/33.aff` | `groupalpha` ×25 | ✅ Aman (`groupalpha`) |
| 77 | `1batch6/notordtofu.kakuriyo/Kakuriyo/2.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 78 | `1batch7/KikoSpes.ArcCreateXCHUNITHM/AyunaKiko.Makear/2.aff` | `groupalpha` ×3 | ✅ Aman (`groupalpha`) |
| 79 | `1batch7/KikoSpes.ArcCreateXCHUNITHM/AyunaKiko.Makear/4.aff` | `groupalpha` ×3 | ✅ Aman (`groupalpha`) |
| 80 | `1batch7/LoneWolf.Message/2.aff` | `red` ×22, `vignette` ×6, `CG` ×4, `black` ×3, `bloom` ×2, `shaky` ×1, `groupalpha` ×1 | 🔒 Di-wire (B, terkunci 96 Frag; +11 `designant` lokal) |
| 81 | `1batch7/LoneWolf.Message/3.aff` | `Chromatic` ×29, `red` ×17, `vignette` ×15, `bloom` ×4, `vig` ×4, `CG` ×4, `black` ×4, `Grain` ×3 *(+1 lainnya)* | ✅/🟡 `black` Live OK (+886 `designant` lokal, sisa B) |
| 82 | `1batch7/LoneWolf.ハテ/3.aff` | `groupalpha` ×7, `black` ×3 | ✅ Live OK (`v7.3.11`) |
| 83 | `1batch7/Quill.ShukuseiShinpan/2.aff` | `groupalpha` ×8 | ✅ Aman (`groupalpha`) |
| 84 | `1batch7/kajen.dreamland11th/2.aff` | `groupalpha` ×45, `disableui` ×2, `enableui` ×2 | ⚪ Belum Port (C) |
| 85 | `1batch7/kajen.dreamland11th/endofarcae.aff` | `groupalpha` ×11 | ✅ Aman (`groupalpha`) |
| 86 | `1batch7/narkissa.apocalypseray/3.aff` | `groupalpha` ×1 | ✅ Aman (`groupalpha`) |
| 87 | `1batch7/narkissa.rebellion/2.aff` | `groupalpha` ×13 | ✅ Aman (`groupalpha`) |
| 88 | `1batch7/trisit2.ultimatefate/2.aff` | `groupalpha` ×6 | ✅ Aman (`groupalpha`) |
| 89 | `1batch8/Amorta.MaleficentKismet/Amorta.Avenoir/3.aff` | `changeinfo` ×8, `trackskindisplay` ×8, `setdiff` ×6, `plink` ×5, `comboalpha` ×4, `bgshow` ×4, `scoreglitch` ×3, `glitchline` ×3 *(+8 lainnya)* | ⚪ Abu-abu (B) |
| 90 | `1batch8/Amorta.MaleficentKismet/Amorta.GATEWAYIV/2.aff` | `groupalpha` ×37 | ✅ Aman (`groupalpha`) |
| 91 | `1batch8/Amorta.MaleficentKismet/Amorta.MirrorParticleDispersion/3.aff` | `comboalpha` ×6, `fx` ×5, `disableui` ×2, `enableui` ×2, `combochange` ×2, `bgcreate` ×1 | ⚪ Abu-abu (B) |
| 92 | `1batch8/Amorta.MaleficentKismet/Amorta.ScatterShatter/2.aff` | `groupalpha` ×5 | ✅ Aman (`groupalpha`) |
| 93 | `1batch8/Amorta.MaleficentKismet/Amorta.prey/3.aff` | `groupalpha` ×21 | ✅ Aman (`groupalpha`) |
| 94 | `1batch8/Arcthesia.SplatteredVirtue/cutter/2.aff` | `bgshow` ×2, `changetrackskin` ×2, `trackskindisplay` ×1, `bgcreate` ×1, `bgsetlayer` ×1 | 🔒 Di-wire (B, terkunci 98 Frag) |
| 95 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/0.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 96 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/1.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 97 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/2.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 98 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/3.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 99 | `1batch8/Counter Clockwise/HEIR/0.aff` | `groupalpha` ×630 | ✅ Aman (`groupalpha`) |
| 100 | `1batch8/Counter Clockwise/HEIR/1.aff` | `groupalpha` ×634 | ✅ Aman (`groupalpha`) |
| 101 | `1batch8/Counter Clockwise/HEIR/2.aff` | `groupalpha` ×634 | ✅ Aman (`groupalpha`) |
| 102 | `1batch8/Counter Clockwise/HEIR/3.aff` | `groupalpha` ×634 | ✅ Aman (`groupalpha`) |
| 103 | `1batch8/KikoSpes.ArcCreatexLiminality/AyunaKiko.nightparadeofonehundreddemons/2.aff` | `groupalpha` ×9 | ✅ Aman (`groupalpha`) |
| 104 | `1batch8/KikoSpes.ArcCreatexLiminality/AyunaKiko.nightparadeofonehundreddemons/3.aff` | `groupalpha` ×9 | ✅ Aman (`groupalpha`) |
| 105 | `1batch8/KikoSpes.Kiko's1YearAnniversary/KikoSpes.WaveandConquer/4.aff` | `groupalpha` ×26 | ✅ Aman (`groupalpha`) |
| 106 | `1batch8/KikoSpes.Kiko's1YearAnniversary/KikoSpes.azureiris/2.aff` | `groupalpha` ×33 | ✅ Aman (`groupalpha`) |
| 107 | `1batch8/KikoSpes.Kiko's1YearAnniversary/KikoSpes.azureiris/4.aff` | `groupalpha` ×33 | ✅ Aman (`groupalpha`) |
| 108 | `1chart9/Arcanahikari.Rei/Rei/3ori.aff` | `chroma` ×37, `glitch` ×10, `hudalpha` ×9, `star_create` ×5, `bgshow` ×5, `bgcreate` ×3, `changeinfo` ×2, `jacket` ×2 *(+4 lainnya)* | ⚪ Abu-abu (B) |
| 109 | `1chart9/Arcanahikari.sakutorei/sakutorei/3.aff` | `chroma` ×101, `glitch` ×13, `hudalpha` ×9, `star_create` ×5, `bgshow` ×5, `changeinfo` ×4, `vignette` ×4, `bgcreate` ×3 *(+4 lainnya)* | ⚪ Abu-abu (B) |
| 110 | `1chart9/Pluncks.Observatory/Observatory/4.aff` | `groupalpha` ×40 | ✅ Aman (`groupalpha`) |
| 111 | `1chart9/knight.observatory/observatory/2.aff` | `groupalpha` ×2 | ✅ Aman (`groupalpha`) |
| 112 | `1chart9/wersovia.heptagramme/heptagramme/2.aff` | `groupalpha` ×36 | ✅ Aman (`groupalpha`) |
| 113 | `1chart9/wersoviaaltf4.thrinospygmalion/thrinospygmalion/3.aff` | `groupalpha` ×1118, `fxhitlinear` ×56, `fxrepeat` ×15, `fxhit` ×3, `fxhitsidechain` ×1, `fxhitrise` ×1 | ⚪ Belum Port (C) |

---

## Tabel 2: Chart Server dengan `camera(...)`, `enwiden*`, dan Keduanya

### 2A. Memiliki Keduanya (`camera(...)` + `enwiden*`)

| # | Chart Server | `camera` | `enwidencamera` | `enwidenlanes` |
| :---: | :--- | :---: | :---: | :---: |
| 1 | `arcaeamashup/2.aff` | 9 | 3 | 5 |
| 2 | `arcaeamashup/3.aff` | 9 | 3 | 5 |
| 3 | `artemiguration/2.aff` | 4 | 2 | 6 |
| 4 | `cirnomede/2.aff` | 37 | 4 | 20 |
| 5 | `destruction321/3.aff` | 5 | 8 | 8 |
| 6 | `galaxycollapse/3.aff` | 807 | 3 | 4 |
| 7 | `hiasobi/3.aff` | 184 | 2 | 4 |
| 8 | `hivemindrmx/2.aff` | 430 | 2 | 2 |
| 9 | `ifirmx/2.aff` | 207 | 5 | 1 |
| 10 | `lfdyrmx/2.aff` | 274 | 2 | 0 |
| 11 | `lostrequiem/3.aff` | 2 | 3 | 33 |
| 12 | `merikurilostinthesnowstorm/3.aff` | 584 | 2 | 20 |
| 13 | `unknownrmx/2.aff` | 949 | 0 | 2 |
| 14 | `villainvirus/4.aff` | 94 | 9 | 33 |

### 2B. Hanya `camera(...)`

| # | Chart Server | Jumlah `camera(...)` |
| :---: | :--- | :---: |
| 1 | `bayonex/3.aff` | 1 |
| 2 | `finalphasedelayedit/0.aff` | 2201 |
| 3 | `finalphasedelayedit/1.aff` | 2201 |
| 4 | `finalphasedelayedit/2.aff` | 2201 |
| 5 | `finalphasedelayedit/3.aff` | 2201 |
| 6 | `happyend/3.aff` | 10 |
| 7 | `hate/3.aff` | 2 |
| 8 | `ignotusafterburn/2.aff` | 510 |
| 9 | `jedagjedugepilepsy/3.aff` | 12 |
| 10 | `lagtrain/2.aff` | 4 |
| 11 | `lagtrain/3.aff` | 4 |
| 12 | `message/2.aff` | 2 |
| 13 | `message/3.aff` | 1 |
| 14 | `milie_extralite/2.aff` | 4 |
| 15 | `mismal/2.aff` | 596 |
| 16 | `mopemope/3.aff` | 1590 |
| 17 | `overdead/2.aff` | 38 |
| 18 | `redandblueandgreen/2.aff` | 96 |
| 19 | `rtx20000/3.aff` | 1 |
| 20 | `singularityvvvip/2.aff` | 69 |
| 21 | `supernova/3.aff` | 2 |
| 22 | `symphonyop1chaos/3.aff` | 7 |
| 23 | `walpurugisnachT/2.aff` | 6 |
| 24 | `walpurugisnachT/3.aff` | 18 |

### 2C. Hanya `enwiden*`

| # | Chart Server | `enwidencamera` | `enwidenlanes` |
| :---: | :--- | :---: | :---: |
| 1 | `alive/2.aff` | 0 | 2 |
| 2 | `alterstrife/2.aff` | 4 | 4 |
| 3 | `amara/2.aff` | 4 | 0 |
| 4 | `angledust/2.aff` | 2 | 2 |
| 5 | `ascensiontoheaven/2.aff` | 2 | 2 |
| 6 | `coldsea/0.aff` | 2 | 2 |
| 7 | `coldsea/1.aff` | 2 | 2 |
| 8 | `coldsea/2.aff` | 2 | 2 |
| 9 | `coldsea/3.aff` | 2 | 2 |
| 10 | `conwayschild/3.aff` | 9 | 7 |
| 11 | `crackpotevangelist/2.aff` | 2 | 2 |
| 12 | `deicide/2.aff` | 6 | 7 |
| 13 | `deicide/3.aff` | 8 | 8 |
| 14 | `deinosphainein/0.aff` | 1 | 1 |
| 15 | `deinosphainein/1.aff` | 1 | 1 |
| 16 | `deinosphainein/2.aff` | 1 | 1 |
| 17 | `deinosphainein/3.aff` | 1 | 1 |
| 18 | `destruction321/2.aff` | 6 | 4 |
| 19 | `eventhorizon/3.aff` | 14 | 12 |
| 20 | `fallensymphony/3.aff` | 4 | 4 |
| 21 | `genesis/2.aff` | 2 | 2 |
| 22 | `grievouslady/3.aff` | 4 | 4 |
| 23 | `heavensrain/4.aff` | 8 | 8 |
| 24 | `heir/0.aff` | 65 | 0 |
| 25 | `heir/1.aff` | 65 | 0 |
| 26 | `heir/2.aff` | 65 | 0 |
| 27 | `heir/3.aff` | 65 | 0 |
| 28 | `hiasobi/2.aff` | 2 | 4 |
| 29 | `hypermemories/2.aff` | 3 | 4 |
| 30 | `hypermemories/4.aff` | 1 | 0 |
| 31 | `immaculate/3.aff` | 4 | 4 |
| 32 | `ka/2.aff` | 2 | 2 |
| 33 | `lamentation/2.aff` | 3 | 15 |
| 34 | `marenyx/3.aff` | 2 | 2 |
| 35 | `melodiniq/2.aff` | 2 | 2 |
| 36 | `melodiniq/3.aff` | 2 | 2 |
| 37 | `millionpp/3.aff` | 12 | 6 |
| 38 | `nyarlathotepsdreamland/2.aff` | 1 | 0 |
| 39 | `openworld/3.aff` | 4 | 4 |
| 40 | `petrichor/2.aff` | 4 | 4 |
| 41 | `petrichor/3.aff` | 4 | 4 |
| 42 | `recollectlines/0.aff` | 0 | 1 |
| 43 | `recollectlines/1.aff` | 0 | 1 |
| 44 | `recollectlines/2.aff` | 0 | 1 |
| 45 | `recollectlines/3.aff` | 0 | 1 |
| 46 | `rinka/3.aff` | 4 | 4 |
| 47 | `seimeiseisyndrome/3.aff` | 2 | 2 |
| 48 | `skibiditoilettakeover/2.aff` | 40 | 0 |
| 49 | `snooze/2.aff` | 2 | 0 |
| 50 | `somioncernullset/2.aff` | 2 | 2 |
| 51 | `somioncernullset/3.aff` | 2 | 2 |
| 52 | `surtrswish/3.aff` | 2 | 2 |
| 53 | `theplatinumtrophy/2.aff` | 4 | 4 |
| 54 | `tokonagi/2.aff` | 6 | 6 |
| 55 | `tokonagi/3.aff` | 2 | 4 |
| 56 | `whitenight/2.aff` | 0 | 50 |
| 57 | `worldsendloneliness/3.aff` | 4 | 5 |
| 58 | `xaleidoscopix/1.aff` | 4 | 4 |
| 59 | `xaleidoscopix/2.aff` | 4 | 4 |
| 60 | `xaleidoscopix/3.aff` | 4 | 4 |
| 61 | `younithm/0.aff` | 2 | 2 |

---

## Lampiran: Chart Sumber dengan Arc Color `> 3` (Terdampak Bug Lama `>3 -> 2`)

| # | File Chart Sumber | Distribusi Color `> 3` |
| :---: | :--- | :--- |
| 1 | `1batch1/aegleseekerpurview/2.aff` | `4` ×3, `5` ×4, `6` ×4, `7` ×4, `8` ×4 |
| 2 | `1batch1/akasha/akasha/4.aff` | `4` ×7, `5` ×8 |
| 3 | `1batch1/walpurugisnachT/4.aff` | `4` ×6 |
| 4 | `1batch1/walpurugisnachT/Syarmony.WalpurgisnachT/WalpurgisnachT/4.aff` | `4` ×6 |
| 5 | `1batch14/ArcFridge.MiLie_ExtraLite/MiLie_ExtraLite/ultimatekani.aff` | `4` ×1 |
| 6 | `1batch14/rayclustyuvx.rocketlantern/rocketlantern/2.aff` | `4` ×29, `5` ×20 |
| 7 | `1batch15/ZydeKun.villainvirus/villainvirus/4.aff` | `4` ×3, `5` ×127, `6` ×129, `7` ×123, `8` ×127 |
| 8 | `1batch3/XaleidScopiX/3.aff` | `4` ×2, `5` ×2, `6` ×2, `7` ×1, `8` ×1 |
| 9 | `1batch5/wazzuo.zirnitra/zirnitra/2.aff` | `7` ×842 |
| 10 | `1batch5/wazzuo.zirnitra/zirnitra/remote.aff` | `7` ×125 |
| 11 | `1batch7/UltraDark.OMG/2.aff` | `4` ×12, `5` ×2 |
| 12 | `1batch7/kajen.dreamland11th/2.aff` | `5` ×1, `7` ×1 |
| 13 | `1batch7/kajen.dreamland11th/endofarcae.aff` | `4` ×16, `5` ×29, `7` ×16 |
| 14 | `1batch7/n1d.tobecontinued/2.aff` | `4` ×363 |
| 15 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/0.aff` | `4` ×2, `5` ×2 |
| 16 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/1.aff` | `4` ×20, `5` ×9 |
| 17 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/2.aff` | `4` ×17, `5` ×38 |
| 18 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/3.aff` | `4` ×28, `5` ×28 |

---

## Summary Pengelompokan Custom `scenecontrol` & Referensi `.lua`

Referensi lokal telah dirapikan tanpa duplikasi di bawah `ArcaeaServerFork/docs/re_scenecontrol_refs/`:
- **Folder flat `.lua` (deduplikasi SHA-256)**: [`lua/`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua) — **`190` file `.lua` unik** *(dari `256` file, `569.8 KB`)*.
- **Aset folder `Scenecontrol/` khusus lagu `bgchange` (`bg`/`bgcreate`/`bgshow`/`bgsetlayer`/`bgalpha`)**: [`bgchange_assets/`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets) — **`16` lagu / `213` file** (`56.22 MB`).
- Total ditemukan **`78` command `scenecontrol` non-native unik** di `/media/luhung/DATA/Chart`.

### Folder Lagu `bgchange_assets/`

| Lagu (folder) | File (`Scenecontrol/`) |
| :--- | :---: |
| [`1batch1_mayhem_mayhem`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch1_mayhem_mayhem) | 7 |
| [`1batch1_memoria_Memoria`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch1_memoria_Memoria) | 6 |
| [`1batch1_somioncernullset_SomniomancerNullSet`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch1_somioncernullset_SomniomancerNullSet) | 7 |
| [`1batch1_xhronoxapsule_xhronoxapsule`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch1_xhronoxapsule_xhronoxapsule) | 24 |
| [`1batch10_RainyuU_Immaculate_Immaculate`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch10_RainyuU_Immaculate_Immaculate) | 18 |
| [`1batch12_Galaxy_Collapse_galaxycollapse`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch12_Galaxy_Collapse_galaxycollapse) | 16 |
| [`1batch14_RayClust_Androgynos_Androgynos`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch14_RayClust_Androgynos_Androgynos) | 6 |
| [`1batch15_ZydeKun_villainvirus_villainvirus`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch15_ZydeKun_villainvirus_villainvirus) | 42 |
| [`1batch2_TefrishSan_merikuriaf_merikuriaf`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch2_TefrishSan_merikuriaf_merikuriaf) | 13 |
| [`1batch2_mope_mopemope_mopemope`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch2_mope_mopemope_mopemope) | 6 |
| [`1batch3_Element10_AimlessDrifting11HD`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch3_Element10_AimlessDrifting11HD) | 20 |
| [`1batch8_Amorta_MaleficentKismet_Amorta_Avenoir`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch8_Amorta_MaleficentKismet_Amorta_Avenoir) | 8 |
| [`1batch8_Amorta_MaleficentKismet_Amorta_MirrorParticleDispersion`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch8_Amorta_MaleficentKismet_Amorta_MirrorParticleDispersion) | 7 |
| [`1batch8_Arcthesia_SplatteredVirtue_cutter`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1batch8_Arcthesia_SplatteredVirtue_cutter) | 5 |
| [`1chart9_Arcanahikari_Rei_Rei`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1chart9_Arcanahikari_Rei_Rei) | 14 |
| [`1chart9_Arcanahikari_sakutorei_sakutorei`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets/1chart9_Arcanahikari_sakutorei_sakutorei) | 14 |

### TimingGroup Alpha (Built-in ArcCreate) (1 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `groupalpha` | 97 | 5483 | *(built-in / tanpa `addScenecontrol`)* |

### Shader / Post-FX / Shake (17 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `vignette` | 8 | 35 | [`3sc.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/3sc.lua), [`init_24.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/init_24.lua) *(+6)* |
| `bloom` | 7 | 30 | [`bloom.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bloom.lua), [`bloom_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bloom_2.lua) *(+4)* |
| `fxhit` | 4 | 14 | [`chroma.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma.lua), [`chroma_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma_2.lua) *(+3)* |
| `chroma` | 2 | 138 | [`3sc.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/3sc.lua) |
| `glitch` | 2 | 23 | [`3sc.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/3sc.lua) |
| `colorgrade` | 2 | 6 | [`init_24.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/init_24.lua), [`postProcessingFX.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/postProcessingFX.lua) *(+2)* |
| `shaky` | 2 | 5 | [`shaky.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/shaky.lua) |
| `fxhitlinear` | 1 | 56 | [`chroma_4.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma_4.lua) |
| `Chromatic` | 1 | 29 | [`Chromatic.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/Chromatic.lua) |
| `chromaticaberration` | 1 | 29 | [`postprocessing.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/postprocessing.lua) |
| `chromatic` | 1 | 12 | [`post_effects.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/post_effects.lua) |
| `difficultycolor` | 1 | 5 | [`changedifficultycolor.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changedifficultycolor.lua) |
| `glitchline` | 1 | 3 | *(built-in / tanpa `addScenecontrol`)* |
| `scoreglitch` | 1 | 3 | *(built-in / tanpa `addScenecontrol`)* |
| `fxhitrise` | 1 | 1 | [`chroma_4.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma_4.lua) |
| `fxhitsidechain` | 1 | 1 | [`chroma_4.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma_4.lua) |
| `lensdistortion` | 1 | 1 | [`postprocess.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/postprocess.lua), [`postprocessing.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/postprocessing.lua) |

### Background / Overlay / Sprite (23 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `bgcreate` | 18 | 75 | [`bgChange_3.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgChange_3.lua), [`bgchange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgchange.lua) *(+5)* |
| `bgsetlayer` | 14 | 60 | [`bgchange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgchange.lua), [`bgchange_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgchange_2.lua) *(+4)* |
| `bgshow` | 13 | 137 | [`bgChange_3.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgChange_3.lua), [`bgchange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgchange.lua) *(+4)* |
| `bgalpha` | 4 | 169 | [`bgcontrol.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bgcontrol.lua) |
| `black` | 3 | 10 | [`black.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/black.lua) |
| `star` | 3 | 5 | [`star.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/star.lua) |
| `jacket` | 3 | 4 | [`jacket.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/jacket.lua), [`jacket_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/jacket_2.lua) *(+2)* |
| `red` | 2 | 39 | *(built-in / tanpa `addScenecontrol`)* |
| `char_enable` | 2 | 12 | [`multi_char.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/multi_char.lua) |
| `char_create` | 2 | 10 | [`multi_char.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/multi_char.lua) |
| `char_setting` | 2 | 10 | [`multi_char.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/multi_char.lua) |
| `star_create` | 2 | 10 | [`3sc.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/3sc.lua) |
| `char_disable` | 2 | 6 | [`multi_char.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/multi_char.lua) |
| `bg` | 2 | 3 | [`bg.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/bg.lua) |
| `diffbgcolor` | 1 | 5 | [`init_19.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/init_19.lua) |
| `bghide` | 1 | 4 | *(built-in / tanpa `addScenecontrol`)* |
| `error` | 1 | 3 | [`err.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/err.lua) |
| `error_cut` | 1 | 2 | [`err.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/err.lua) |
| `freezescreen` | 1 | 2 | [`err.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/err.lua) |
| `jacketalpha` | 1 | 2 | *(built-in / tanpa `addScenecontrol`)* |
| `blackcol` | 1 | 1 | [`ngcol.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/ngcol.lua) |
| `endkill` | 1 | 1 | [`endkiller.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/endkiller.lua) |
| `jacketcreate` | 1 | 1 | *(built-in / tanpa `addScenecontrol`)* |

### UI / HUD / Text (14 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `setdiff` | 9 | 107 | [`changeinfo.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changeinfo.lua), [`changeinfo_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changeinfo_2.lua) *(+4)* |
| `changeinfo` | 9 | 40 | [`changeinfo.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changeinfo.lua), [`changeinfo_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changeinfo_2.lua) *(+4)* |
| `disableui` | 7 | 12 | [`UIenable.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/UIenable.lua), [`triteleia_ui_enable_disable.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/triteleia_ui_enable_disable.lua) *(+1)* |
| `enableui` | 7 | 10 | [`UIenable.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/UIenable.lua), [`triteleia_ui_enable_disable.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/triteleia_ui_enable_disable.lua) *(+1)* |
| `comboalpha` | 6 | 16 | [`combochange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/combochange.lua), [`combochange_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/combochange_2.lua) *(+2)* |
| `combochange` | 6 | 7 | [`combochange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/combochange.lua), [`combochange_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/combochange_2.lua) *(+1)* |
| `intro` | 4 | 24 | [`intro.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/intro.lua), [`intro_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/intro_2.lua) *(+1)* |
| `pausealpha` | 4 | 7 | [`pausealpha.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/pausealpha.lua) |
| `rainbowdiff` | 4 | 6 | [`changeinfo.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changeinfo.lua), [`changeinfo_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/changeinfo_2.lua) *(+3)* |
| `lyrics` | 3 | 21 | [`lyrics.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/lyrics.lua) |
| `hudalpha` | 3 | 20 | [`hudcontroller.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/hudcontroller.lua) |
| `setsonginfo` | 1 | 66 | [`infoChange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/infoChange.lua) |
| `hideui` | 1 | 5 | [`init_22.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/init_22.lua), [`init_24.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/init_24.lua) |
| `difftext` | 1 | 1 | *(built-in / tanpa `addScenecontrol`)* |

### Track / LaneSplit / Skin (5 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `changetrackskin` | 7 | 26 | [`trackcontrol.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/trackcontrol.lua), [`triteleia_track_skin.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/triteleia_track_skin.lua) *(+2)* |
| `trackskindisplay` | 3 | 17 | [`triteleia_track_skin_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/triteleia_track_skin_2.lua), [`triteleia_track_skin_display.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/triteleia_track_skin_display.lua) |
| `laneshift_addkey` | 1 | 48 | [`666.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/666.lua) |
| `lanesplit` | 1 | 3 | [`666.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/666.lua) |
| `faketrack` | 1 | 1 | [`faketrack.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/faketrack.lua) |

### TimingGroup / Transform (4 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `angle` | 1 | 75 | [`rotate.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/rotate.lua) |
| `anglemoving` | 1 | 4 | [`angles.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/angles.lua) |
| `movegroup` | 1 | 3 | [`movegroup.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/movegroup.lua) |
| `setangle` | 1 | 2 | [`angles.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/angles.lua) |

### Lainnya / Chart-Specific (14 command)

| Command | Chart | Total Call | Referensi `.lua` Lokal |
| :--- | :---: | :---: | :--- |
| `CG` | 2 | 8 | *(built-in / tanpa `addScenecontrol`)* |
| `lpm` | 2 | 2 | [`postprocess_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/postprocess_2.lua) |
| `charterswitch` | 1 | 17 | [`charter.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/charter.lua) |
| `fxrepeat` | 1 | 15 | [`chroma.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma.lua), [`chroma_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/chroma_2.lua) *(+3)* |
| `fx` | 1 | 5 | [`testifyfx.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/testifyfx.lua) |
| `plink` | 1 | 5 | *(built-in / tanpa `addScenecontrol`)* |
| `group` | 1 | 4 | *(built-in / tanpa `addScenecontrol`)* |
| `vig` | 1 | 4 | *(built-in / tanpa `addScenecontrol`)* |
| `Grain` | 1 | 3 | [`grain.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/grain.lua) |
| `posteffect` | 1 | 2 | [`effects.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/effects.lua) |
| `translategroup` | 1 | 2 | [`peroro.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/peroro.lua) |
| `plink2` | 1 | 1 | *(built-in / tanpa `addScenecontrol`)* |
| `realresizegroup` | 1 | 1 | [`peroro.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/peroro.lua) |
| `singlechange` | 1 | 1 | [`combochange.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/combochange.lua), [`combochange_2.lua`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua/combochange_2.lua) *(+1)* |
