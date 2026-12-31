# Arcelest Release Summary (`v1.4.0` – `v3.1.0`)

Ringkasan singkat dan komprehensif dari riwayat rilis **Arcelest (`moe.cel.arc`)**. Untuk detail lengkap per patch, chart, dan offset biner, lihat [RELEASE_CHANGELOG.md](file:///home/luhung/Documents/project/Celestl/RELEASE_CHANGELOG.md) (`1,231` baris, `138` entri).

> **Catatan**: Riwayat rilis `v1.0.0` – `v1.3.x` tidak tercatat di `RELEASE_CHANGELOG.md` sehingga ringkasan ini dimulai dari `v1.4.0` (2026-11-17).

---

## Ringkasan per Era / Versi Besar

| Versi | Tanggal | Base Client | Highlight Utama |
| :--- | :--- | :---: | :--- |
| **`v1.4.0`** | 2026-11-17 | `7.1.0c` | Side-by-side package ID `moe.cel.arc`, nama launcher `Arcelest`, dan dukungan awal extended lanes. |
| **`v1.5.x`** | 2026-11-18 – 19 | `7.1.0c` | Audio loudness mastering (29 lagu), peningkatan HD jacket, serta penyetelan chart/metadata (`deicide`, `songlist`, `chart` DB). |
| **`v1.6.0`** | 2026-11-19 | `7.1.0c` | **Batch 6**: +11 lagu baru, 1 merged ETR, dan pack `Emanant Glass`. |
| **`v1.7.x`** | 2026-11-20 – 26 | `7.1.0c` | Fitur **Anomaly native**, integrasi resmi `deinosphainein` (`Inscribed`), pack `Divine Oblivion` (`konzetsu`), fix crash Aegleseeker/Lagrange, restorasi extreme BPM (70 lagu), dan rebalance constant. |
| **`v1.8.x`** | 2026-11-27 | `7.1.0c` | **Batch 7** (`407` lagu / `1,363` chart), overhaul HD jacket AI super-resolution (`swin2SR`, 34 lagu), `synthesis_ext` FTR+BYD (`audioOverride`), dan sinkronisasi constant Wiki resmi. |
| **`v1.9.x`** | 2026-11-27 – 28 | `7.1.0c` | **Batch 8** (`466` lagu / `1,567` chart), April Fools official specials, **Patch 43** (CC parser), **Patch 44** (`arctap(t, width)`), **Patch 45** (`anglex`/`angley` + `0ms color=3` trace), aturan `ratingPlus` Lv. 12+ baru, pack kolaborasi (`sdvx`, `orzmic`, `vstasis`), dan hotfix OTA `somniomancer`. |
| **`v1.10.x`** | 2026-11-28 – 12-03 | `7.1.0c` | **Batch 9** (`500` lagu / `25` pack, `milthm`, `rizline`, `paraboot`), **Tokonagi (`▓`) Anomaly** (BGA 4:3, 4 shader, chapter world map, HUD wipe — **Patch 47**), **Patch 46** (global Designant redarc/rednote), serta **Patch 48** (custom difficulty **`Dream`** + palet UI penuh). |
| **`v2.1.x`** | 2026-12-04 | `7.1.0c` | **Batch 10** + bundle awal **Practice Mod client**, **Patch 40b** (nama custom partner & framing Sheila), dan perbaikan permission download `paraboot`. |
| **`v2.2.x`** | 2026-12-04 | `7.1.0c` | **Batch 11**, side story `In Falsus` (dengan dual banner toggle), re-enable `Vicious Labyrinth`, serta fix toggle `infalsus`. |
| **`v2.3.x`** | 2026-12-05 – 07 | `7.1.0c` | **Practice Mod M4** (global popup Song Select, stabilitas Autoplay, indikator `AUTOPLAY` ResultScene), **Patch 41b** (auto-trigger preview `tokonagi`), **Patch 50** (native ETR `4.ogg`), dan **Patch 51** (admin leaderboard cap). |
| **`v2.4.x`** | 2026-12-07 – 13 | `7.1.0c` | **Batch 12** (`Factorder`, `MARENYX`, `DESTRUCTION 3,2,1`, `Galaxy Collapse`), **Patch 52** (Customize full unlock), **Patch 53** (Unlimited Stamina), **Patch 54** (custom difficulty **`Galaxy`**), Cloud Sync RapidJSON fix, World Map `Galaxy Collapse`, serta penyempurnaan BGA/shader `tokonagi` 60fps. |
| **`v2.25.x`** | 2026-12-13 | `7.1.0c` | **Patch 55**: **Konzetsu Challenge Mode (`Path I–VI`)**, modal 2-tab `"C"`, UI SFX, checkpoint `Path IV`, dan framing ulang partner Sheila (`ID 105`). |
| **`v2.6.x`** | 2026-12-14 | `7.1.0c` | **Batch 13** (58 arsip, pack `hololive`), polish UI **`Dream`** & **`Stella`** (aurora/bokeh/glitter), custom partner `Illot` (`106`) & `Suisei` (`107`), dan fix `rotaeno` download loop. |
| **`v2.7.x`** | 2026-12-14 – 22 | `7.1.0c` | **Batch 14–16** + pack `Irradiant Afterglow` (`665`+ lagu), custom partner `Luweiya` (`108`), migrasi domain HTTPS **`api.celest.my.id`** + CI/CD ganda, **Patch 57** (custom opening shutters), ikon launcher `deinosphainein`, serta **Patch 58** awal (sealed-skill anomaly shader `Asmodeus` & `Devil's Whispering`). |
| **`v2.8.x`** | 2026-12-22 – 25 | `7.1.0c` | **Patch 58 v2** (multi-layer shader timeline `Asmodeus`, `Devil's Whispering`, `tokonagi`), **Patch 59** (custom HUD cards `cutoff_dia_2`, gauge tema & label `"∞"`), 18 custom opening shutters baru, smooth human-like Autoplay arc/hold tracking, dan adjustment constant `v2.8.17`. |
| **`v3.0.0`** | 2026-12-30 | **`7.3.11`** | **Migrasi penuh ke Arcaea `7.3.11`** (`build_v73_apk.py`): seluruh engine scenecontrol kustom **`SC 8..41`** (`gimmicks`, `lanesplit`, `bgfx` 58/64 slot & 60/60 aset, `errfx`, `postfx`, `uifx`, `difffx` 106 string, `trackskin`, `infofx` 96 string, `groupscale`, `combofx`, `shaderfx`, `speedsync`), optimasi performa **`perf_v73` Steps B–E**, offline compiler **`compile_sc_json.py`** (`113` chart / `+14,454` event), porting `ordirehv/2.aff` L4, `message/2,3` lolos, dan custom partner `102→109`, `103→110`, `111` (Ling Spine L2D). |
| **`v3.1.0`** | 2026-12-31 | **`7.3.11`** | **Player EXP System + Lobby `v7` + `NOW PLAYING`**: backend [`core/exp.py`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/core/exp.py) (`LV. 1`, formula `500 + 50n + floor(0.6n²)`, base full `OVER`, gacha `0.95–1.10x`, bonus stamina World Mode, login streak `+1..+10`, reward inbox tanpa Ether Drop), **M1** [`exp_v73.py`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/exp_v73.py) (strip `+EXP` & popup `LEVEL UP` reuse `Dialog.csb`), **M2** [`lobby_v73.py`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/lobby_v73.py) (split chevron kristal `celest_lobby_*.png` `~101 KB`, profil kiri atas + tap → `CharacterSelect`), dan **M3** [`nowplay_v73.py`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/nowplay_v73.py) (`NOW PLAYING` live + pause/resume BGM via FMOD bridge). *(20/20 unit test lulus; uji visual Waydroid menyusul.)* |

---

## Catatan Penomoran Versi
- Pada `2026-12-13`, urutan versi sempat meloncat ke `v2.25.1`–`v2.25.8` lalu berlanjut ke `v2.6.1` (mengikuti urutan tanggal di `RELEASE_CHANGELOG.md`).
- Jalur legacy **`7.1.0c`** berhenti di `v2.8.17` ([patch_arcaea.py](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/patch_arcaea.py) tetap disimpan utuh); jalur aktif **`7.3.11`** dimulai dari `v3.0.0` ([build_v73_apk.py](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/tools/build_v73_apk.py)).
