# Identifikasi & Audit Teknis Chart Batch 18 (`G:\Chart\1batch18`): Rencana Impor

> **Status Dokumen:** **wave 1 dan wave 2 sudah diimpor (26 Des 2026)** lewat `ArcaeaServerFork/tools/execute_import_batch18.py` (56 lagu baru + 9 merge; songlist 741 → 797), DB lewat `tools/apply_batch18_db.py`, `celest-audit --check` 8/8 lolos. Produksi diperbarui lewat job CI `sync-songs` (rsync `database/songs` + migrasi batch 17/18 + hitung ulang rating). Gimmick yang hilang dicatat di `gimmick_re_plan.md` § 8. Belum: bump versi APK + rebuild (jacket/bg lagu baru ikut APK). Keputusan pemilik ada di § 1–3 dan § 6 (ringkasan di § 5A dan § 6E).
> **Ringkasan Temuan Utama:**
> - **Isi direktori:** `45` file, semuanya arsip ArcCreate yang terbaca (`ARG.selfdissociation` dan `霹靂神ソフトウェア` tanpa ekstensi, tetapi tetap zip). `RADiANT.Rhuzerv (1).arcpkg` versi lebih lama dari `RADiANT.Rhuzerv.arcpkg` (§ 1A), jadi dipakai **`44` arsip**.
> - **`ThereforeIam.ThereforeIam.arcpkg` adalah pack ArcCreate** berisi `7` lagu (`23` chart) lengkap dengan gambar pack. Usul jadi pack baru `thereforeiam` (§ 2).
> - **`7` lagu sudah ada di server** dan mendapat chart baru: `selfdissociation` (`2` arsip), `komplexe`, `x7124`, `younithm`, `rhuzerv`, `fft`, `nonbreathoblige`. Semua chart baru, bukan salinan chart server (kemiripan waktu note `18–51%`; satu-satunya yang tinggi, `70%`, adalah PST `selfdissociation` yang tampak disederhanakan dari FTR server).
> - **`41` lagu baru**: `7` dari pack Therefore I am, `19` chart TAR1412, `10` arsip `NA.*`, dan `5` lainnya. Tidak ada yang duplikat dengan `742` lagu server (cek audio per lagu, termasuk isi pack).
> - **Tidak ada lagu resmi Arcaea.** Banyak lagu asal CHUNITHM / O.N.GEKI / maimai (audio rip game atau YouTube).
> - **`13` chart tidak punya constant desimal** (semua `NA.*` dan `Duplicity Shade`), dan `霹靂神ソフトウェア` menulis constant `14` untuk level `12`. Lihat § 5.
> - **Gimmick berat yang hilang di client:** `霹靂神ソフトウェア` (`13` Lua, `59` gambar scenecontrol), `ELYSIAN` (`groupalpha` ×`67`), `花と、雪と、ドラムンベース。`, seluruh pack Therefore I am (`track`/`darken`). Detail di § 4.
> - **Wave 2 (§ 6):** `28` arsip lagi. `10` dilewati (chart identik dengan server), `3` chart baru untuk lagu yang ada (`ultimateforce` BYD `13`, `xhronoxapsule`, FTR `kaijuninaritai`), `1` lagu resmi (`distortionhuman`: chart resmi dari arsip `lowiro.*` + chart fan), `14` lagu baru (`nyancat` dan `popopopolyrhythm` masuk pack Arcaea sebagai chart "?").
> - **Metode:** sama dengan Batch 17 (jumlah note dihitung skrip; duplikat lewat korelasi onset audio terhadap `base.ogg` + `3/4.ogg` server; BG dibandingkan dengan APK vanilla `7.1.0c`).

---

## 1. Inventaris Lengkap

Keterangan audio: durasi / loudness (LUFS) / peak (dBFS). Preview yang baik `15–25 s`; `0–5 s` berarti placeholder ArcCreate, dibuat ulang saat impor.

### A. Chart baru untuk lagu yang sudah ada (`8` arsip, `7` lagu)

| # | Arsip | Lagu di server sekarang | Chart baru (note) | Slot & CC (keputusan) | Audio vs server | Charter / Ill | Temuan |
|---:|---|---|---|---|---|---|---|
| 1 | `ARG.selfdissociation` | `selfdissociation` (`single`, FTR `9.9` Aximax×Inseki, `0/1` dummy) | FTR `9.4` (`1302`) | **FTR `9.4`**. FTR lama (`9.9` Aximax×Inseki) **pindah ke ETR `4.aff`** (`9+`), pola yang sama dengan `komplexe`/`nonbreathoblige` | sama (`corr 0.85`, geser `0`) | `Kyo → ARG` / — | Chart beda (`51%`). `zero_arc_at` ×`12`. BG arsip `monochrome.jpg` (custom), lagu server memakai `vs_conflict`. Jacket arsip `500×500`, pakai jacket server |
| 2 | `bluekoopa8523.selfdissociation.arcpkg` | idem | PST `4.5` (`717`) | PST `0.aff` (sekarang dummy) | sama (`corr 0.96`) | `Blue_Koopa_Lover` / — | `AudioOffset 2559`. `0.sc.json` (`1` group) hilang. Preview `18 s` ✔ |
| 3 | `Arthas.komplexe.arcpkg` | `komplexe` (`kurumi`, FTR `9.7` Kurumi087) | FTR `9.5` (`874`) | **ditukar:** chart baru FTR `9.5`, FTR lama Kurumi087 `9.7` pindah ke ETR `4.aff` (`9+`) | sama (`corr 0.99`) | `Arthas_0` / — | Chart beda (`48%`). `4×` stop `0 BPM`. Preview `20,7 s` ✔ |
| 4 | `NA.x1724.arcpkg` | `x7124` (`single`, ETR `10.9` IX7124, `0/1/2` dummy) | "Eternal 11" (`1607`), tanpa CC | **FTR `11.2`** di `2.aff` (sekarang dummy) | sama (`corr 0.91`, geser `80 ms`) | `/-\12[ : ]\/[<><\>57&12` / — | Chart beda (`29%`). `hidegroup` ×`8`, `2.sc.json` (`2` group) hilang |
| 5 | `NA.younithm.arcpkg` | `younithm` (`single`, PST `7.5`, ETR `11.8`) | BYD "12" (`2224`), tanpa CC | **BYD `12.1`**. ETR lama (`11.8` Unlucky) pindah ke FTR `2.aff` (`11+`, sekarang dummy), slot ETR jadi kosong. Folder sudah berisi `3.aff` liar (salinan persis `4.aff`, tidak terdaftar di songlist): ditimpa chart baru | rekaman sama, **geser `+1,68 s`**, `32 kHz` $\to$ `audioOverride` `3.ogg` | `Future of "ARCAEA"` / — | `hidegroup` ×`9`, `noshadow`, `3.sc.json` (`3` group) hilang. Jacket `300×300` |
| 6 | `RADiANT.Rhuzerv.arcpkg` | `rhuzerv` (`single`, FTR `10.0` Milka) | ETR `11.0` (`1118`) | ETR `4.aff` (kosong). **Lagu pindah ke pack `deemo`** | sama (`corr 0.78`, geser `0`) | `Artemis` / — | Versi `15:54` (arsip `(1)` versi `01:36` hari yang sama; beda `arcresolution` dan `2` baris). `9×` BPM negatif, BPM `>100000` ×`2`. `init.lua` + `2.sc.json` hilang. Lagu dari Deemo 3.2 |
| 7 | `tar1412.fft.arcpkg` | `fft` (`kurumi`, FTR `9.7` MitakeCocoa, ETR `9.8` Kurumi087) | FTR `10.7` (`1174`) | **BYD `10.7`** di `3.aff` (kosong) | rekaman sama, **geser `-1,34 s`** $\to$ `audioOverride` `3.ogg` | `TAR1412` / From maimai | `hidegroup` ×`73`, `14×` BPM negatif, `8` group di `.sc.json` hilang |
| 8 | `tar1412.nonbreathobligue.arcpkg` | `nonbreathoblige` (`proseka`, FTR `10.0` RainyuU, audio versi 25-ji) | FTR `9.6` (`1020`) | **ditukar:** chart baru FTR `9.6`, FTR lama RainyuU `10.0` pindah ke ETR `4.aff` | **beda versi** (Hatsune Miku): `base.ogg` diganti versi Miku, audio 25-ji lama jadi `4.ogg` + `audioOverride` di ETR (pola `memoryatangelslanding`; FTR tidak bisa memakai override, jadi harus lewat `base.ogg`). Preview ikut versi Miku | `TAR1412` / Eirina Hamono | `hidegroup` ×`10`, `11×` stop `0 BPM` |

### B. Pack "Therefore I am" (`ThereforeIam.ThereforeIam.arcpkg`, `7` lagu)

Semua `side 1`, BG custom per lagu `1800×1350` PNG (`Therefore_Light.png` untuk Rainy Gate, sisanya `_Conflict`/per lagu). Gambar pack `Therefore_Iam.jpg` `314×756`; banner server `252×503`, jadi perlu di-crop/resize.

| # | ID usulan | Judul — Artist | Chart (note) & CC | Charter | Audio | Temuan |
|---:|---|---|---|---|---|---|
| 9 | `rainygate` | **Rainy Gate** — e0ri4 | PST `2.0` (`615`), PRS `6.5` (`866`), FTR `9.9` (`965`) | Annae / Zenth / RainyuU with Annae & Pilcrow | `141,8 s` / `-6,4` / `+2,7` | `side` kosong (BG `Therefore_Light`) $\to$ `0`. FTR `groupalpha` ×`44` |
| 10 | `ruinz` | **ruinz** — Arkplot | PST `3.0` (`456`), PRS `7.5` (`639`), FTR `10.1` (`869`) | Annae / Annae / Amorgz | `128,2 s` / `-7,6` / `+3,4` | Jacket `386×386` |
| 11 | `revelationxc` | **Revelation** — Xeudo Code vs LucaProject vs Neptune XI | PST `5.0` (`824`), PRS `7.4` (`898`), FTR `10.4` (`1434`), ETR `10.9` (`1568`) **+ BYD `10.5` (`1436`) dari `S2erp5ent.Revelation.arcpkg`** | Pluncks / Pluncks / Inksurgence / RainyuU; BYD S2erp5ent (ill poca_p0ca) | `167,1 s` / `-7,1` / `+3,7` | ID `revelation` sudah dipakai lagu lain (tn-shi, `jl`). Arsip S2erp5ent memakai audio yang sama, chart-nya FTR, jadi usul masuk slot BYD |
| 12 | `nexilion` | **Nexilion** — Connexio | PST `4.5` (`979`), PRS `9.4` (`1070`), FTR `11.0` (`1478`) | Annae / Zenth / RainyuU with Zenth | `139,5 s` / `-7,9` / `+2,2` | Arc dengan hitsound `".wav"` (nama kosong) $\to$ jadi `none`. `22×` BPM negatif |
| 13 | `genesisdazuko` | **Genesis** — Dazuko | PST `6.0` (`915`), PRS `8.8` (`1127`), FTR `10.8` (`1484`) | EclipsioN (ill RHYTRON) | `185,4 s` / `-8,2` / `+0,4` | ID `genesis` sudah dipakai (lagu resmi). FTR `groupalpha` ×`32` |
| 14 | `hiatusreality` | **hiAtus:reAlity** — RB.H × 10lulu feat. Hujiko | PST `5.5` (`662`), PRS `9.2` (`904`), FTR `10.7` (`1124`) | (PST tanpa nama) / RainyuU / Archtoz & RainyuU | `152,3 s` / `-6,0` / `+2,5` | Hitsound `".wav"` seperti Nexilion. FTR `groupalpha` ×`9` |
| 15 | `cogitoergosum` | **Corgito Ergosum** *(ejaan arsip)* — Raimukun | PST `5.0` (`662`), PRS `9.4` (`907`), FTR `10.9` (`1042`), ETR `11.3` (`1323`) | Pluncks / Pluncks / LivalinkZ (feat. RainyuU) / RainyuU (feat. LivalinkZ) | `137,7 s` / `-7,4` / `+0,5` | `groupalpha` ×`5` (FTR) dan ×`30` (ETR), `hidegroup` ×`173`, banyak BPM negatif. Jacket `415×415` |

### C. Lagu baru lainnya (`34`)

**C1. Chart TAR1412** (semua charter `TAR1412`, sebagian `x Authomes_Zero`; CC tertulis desimal):

| # | ID usulan | Judul — Artist | Chart (note) & CC | `side`, BG | Audio | Temuan |
|---:|---|---|---|---|---|---|
| 16 | `magnet` | **マグネット** — Minato feat. 初音ミク & 巡音ルカ | FTR `9.6` (`830`) | `1`, custom `bg.jpg` | `125,0 s` / `-6,5` / `+0,5` | `AudioOffset 2225`. Preview `10 s` $\to$ perpanjang |
| 17 | `rabbithole` | **ラビットホール** — DECO*27 feat. 初音ミク | FTR `10.4` (`1308`) | `1`, custom `bg2.jpg` | `162,1 s` / `-9,3` / `+1,3` | `groupalpha` ×`7`, `hidegroup` ×`26` |
| 18 | `desperadowaltz` | **Desperado Waltz** — ぺのれり | FTR `10.5` (`1254`) | `0`, `ongeki_light` | `141,4 s` / `-5,1` / `+4,1` | Bersih. Preview `30 s` $\to$ potong |
| 19 | `etabetaeta` | **エータ・ベータ・イータ** — ルゼ | FTR `10.8` (`1397`) | `1`, `ongeki_conflict` | `158,1 s` / `-5,7` / `+3,5` | `hidegroup` ×`5` |
| 20 | `genesys` | **Genesys** — KIVΛ | FTR `10.5` (`1421`) | `1`, custom `arccreate_cytusII_conflict` (tidak ada di vanilla) | `182,3 s` / `-5,6` / `+2,5` | Bersih |
| 21 | `jouezavecmoi` | **Jouez Avec Moi?** — Retropolitaliens (Ms.+駄々子) | FTR `9.5` (`1042`) | kosong $\to$ `0`, custom `maimai_boss_light` | `138,2 s` / `-5,5` / **`+8,5`** | `7×` stop `0 BPM`. Jacket `400×400` |
| 22 | `kangzhuangdadao` | **康莊大道** — Spiegel vs Yukino | FTR `10.7` (`1303`) | kosong $\to$ `0`, custom `maimai_boss_light` | `142,9 s` / `-8,4` / `+2,8` | Bersih |
| 23 | `kawaikutegomen` | **可愛くてごめん** — HoneyWorks feat. ちゅーたん | FTR `9.3` (`1035`) | kosong $\to$ `0`, `shiawase` (vanilla) | `154,4 s` / **`-2,8`** / `+4,9` | `groupalpha` ×`11`, `hidegroup` ×`17`. Preview `30 s` $\to$ potong. **FTR diberi `"legacyftr": "dream"`** (nama difficulty custom Patch 56, ditulis bersama `"ratingClassAlias": 2` seperti `26` entri lain) |
| 24 | `massacre` | **MassacrE \|\| 3rc4224M** — Spiegel vs Yukino | FTR `10.9` (`1562`), BYD `11.7` (`1615`) | `1`, custom `dnx_conflict` + **`dnx_light` baru** sebagai `bg_inverse` | `137,3 s` / `-5,0` / `+2,8` | `1.aff` tidak terdaftar di `.arcproj` (salinan lama BYD), diabaikan. Jacket `1920×1920`. `dnx_light` dibuat dari `dnx_conflict` (komposisi sama, palet terang seperti pasangan vanilla `vs_light`/`vs_conflict`), `1280×960` |
| 25 | `megatonblast` | **MEGATON BLAST** — BlackY vs. Yooh | FTR `10.8` (`1412`) | `1`, `ongeki_conflict` | `154,8 s` / `-4,5` / `+3,9` | Preview `30 s` $\to$ potong |
| 26 | `kaibutsu` | **怪物** — YOASOBI | FTR `9.2` (`1104`) | `1`, `touhou_conflict` | `174,0 s` / `-7,5` / `+2,1` | `groupalpha` ×`2` |
| 27 | `pandoraparadoxxx` | **PANDORA PARADOXXX** — 削除 | FTR `11.0` (`1274`) | `1`, `maimai_boss` | `146,8 s` / `-9,1` / `+0,2` | **`AudioOffset -3740`**, `hidegroup` ×`69` |
| 28 | `qzkagorequiem` | **QZKago Requiem** — t+pazolite | FTR `10.9` (`1433`) | `1`, `maimai_boss` | `140,1 s` / `-9,3` / `+0,1` | `hidegroup` ×**`437`**, `51×` stop `0 BPM`, `72×` BPM negatif, `AudioOffset -1800`. Hitsound `break.wav` (sunyi) |
| 29 | `raikiri` | **雷切-RAIKIRI-** — kanone | FTR `10.9` (`1303`) | kosong $\to$ `0`, custom `maimai_boss_light` | `140,5 s` / `-8,6` / `+0,3` | `hidegroup` ×`40`. Hitsound `drop.wav` (sunyi) |
| 30 | `sweetheart` | **SWEETHEART** — Synthion | FTR `10.0` (`1232`) | kosong $\to$ `0`, `shiawase2` (vanilla) | `136,0 s` / `-8,3` / `-0,2` | Bersih |
| 31 | `tanaka` | **田中** — 立秋 feat. ちょこ | FTR `10.8` (`1371`) | `0`, `single2_light` | `138,3 s` / `-5,1` / `+5,3` | `8×` stop `0 BPM` |
| 32 | `tatemaetohonshin` | **タテマエと本心の大乱闘** — Kujirai Kokka feat. Aihara Tsubaki | FTR `9.1` (`891`) | `0`, `ongeki_light` | `124,3 s` / `-3,9` / `+6,1` | Bersih. Preview `30 s` $\to$ potong |
| 33 | `theemperror` | **the EmpErroR** — sasakure.UK | FTR `10.9` (`1514`) | kosong $\to$ `0`, custom `maimai_boss_light` | `129,8 s` / `-9,4` / `+1,6` | `hidegroup` ×`51`, `AudioOffset -2250` |
| 34 | `yorugao` | **Yorugao** — An & Ryunosuke Kudo | FTR `10.7` (`1149`) | `1`, `maimai_boss` | `134,0 s` / `-6,7` / **`+8,1`** | Hitsound `touch.wav` (sunyi). `lib.lua` (tanpa command) |

**C2. Arsip `NA.*`** (arsip tanpa CC, **constant dari pemilik**; nama charter berupa julukan/lelucon, sebagian kosong; preview semua placeholder):

| # | ID usulan | Judul — Artist | Chart (note), level → **CC** | `side`, BG | Audio | Charter / Ill | Temuan |
|---:|---|---|---|---|---|---|---|
| 35 | `gustavbattle` | **Gustav Battle** — 伊藤賢治 | BYD "10+" (`1480`) → **`10.8`** | kosong $\to$ `0`, `chunithmnew_light` | `141,2 s` / `-8,1` / `+1,3` | — / 前嶋重機 | `zero_arc_at` ×**`60`**. Jacket PNG `300×300` |
| 36 | `kisses` | **Kisses** — Zekk | BYD "10" (`1531`) → **`10.6`** | kosong $\to$ `0`, `single_light` | `189,0 s` / `-7,3` / `+2,0` | Kiss Yourself / FAMY | `zero_arc_at` ×`36` |
| 37 | `anohi` | **あの日、あの部屋で、あったこと** — wotaku feat. SHIKI | ETR "11" (`1400`) → **`11.5`** | `1`, `touhou_conflict` | `132,4 s` / `-7,6` / `+2,1` | the / Tomatika | Jacket PNG RGBA `300×300` |
| 38 | `cosmicblaster` | **Cosmic Blaster** — Laur | FTR "10" (`1381`) → **`10.5`** | `1`, `observer_conflict` | `180,1 s` / **`-3,2`** / **`+6,4`** $\to$ limit | Intergalatic Cringe / みしゃも | `71×` BPM negatif, `hidegroup` ×`29` |
| 39 | `deepblue` | **Deep Blue** — technoplanet feat. Tamako Kinoshita | ETR "11+" (`2081`) → **`11.8`** | kosong $\to$ `0`, `anima_light` | `170,9 s` / `-4,7` / `+3,6` | Red vs Blue / ヒトマスモドル | `zero_arc_at` ×`36` |
| 40 | `crushthedystopia` | **Crush the Dystopia** — MintJam vs Masahiro "Godspeed" Aoki | ETR "11" (`1727`) → **`11.3`** | `1`, `chunithmthird_conflict` | `155,4 s` / `-7,4` / `+2,6` | crush the balls / 御船麻砥 | Jacket PNG RGBA `362×362` |
| 41 | `kaijuninaritai` | **怪獣になりたい** — Sakuzyo feat. 初音ミク | BYD "12" (`1593`) → **`12.1`**, + FTR `11.9` dari wave 2 (§ 6B) | kosong $\to$ `0`, `finale_light` | `124,7 s` / `-5,9` / `+4,0` | プロジェクト怪獣 / からめる | Lagu Project Sekai Championship 2025. **Jacket `230×230`** |
| 42 | `kaminari` | **神鳴** — Rígr feat. 光吉猛修 | "Eternal 12" di `2.aff` (`2229`) → ETR **`12.0`** | `1`, `chuni-ikazuchi` (vanilla) | `174,5 s` / **`-14,7`** / `-1,7` $\to$ boost | TraNsforM "ARCAEA" / — | File `2.aff` berlabel Eternal: usul slot ETR. Jacket `465×465` (thumbnail YouTube) |
| 43 | `megiddo` | **MegiddØ** — BlackY VS 大国奏音 | ETR "11+" (`2134`) → **`11.8`** | `1`, `chunithmnew_conflict` | `160,1 s` / **`-12,1`** / `-3,9` $\to$ boost | — / ヒトマスモドル | `enwidencamera`, `hidegroup` ×`19`; `.sc.json` berisi `camera`/`skyinputline`/`singleline`. Jacket PNG RGBA `300×300` |
| 44 | `tsukuri` | **創 -汝ら新世界へ歩む者なり-** — BlackY VS Yooh VS siromaru VS xi VS モリモリあつし | ETR "12" (`2494`) → **`12.0`** | kosong $\to$ `0`, `eden_append_light` | `180,0 s` / `-5,2` / `+3,5` | TraNsforM "PARADISE" / えすてぃお | Jacket `736×737` (tidak persegi) |

**C3. Lainnya:**

| # | Arsip | ID usulan | Judul — Artist | Chart (note) & CC | `side`, BG | Audio | Charter / Ill | Temuan |
|---:|---|---|---|---|---|---|---|---|
| 45 | `Artemis.ELYSIAN.arcpkg` | `elysian` | **ELYSIAN** — BlackY feat. Risa Yuzuki | ETR `10.7` (`1423`) | `2`, custom `Elysianbg.png` `1919×1435` | `207,3 s` / `-6,1` / `+2,7` | Artemis / こたろう & レク | **Gimmick berat:** `24` group, `groupalpha` ×`67`, `comboalpha` ×`2`, `792×` BPM negatif, BPM `>100000` ×`131`, `10×` stop `0 BPM`. Preview `21 s` ✔ |
| 46 | `Potato.recolonign.arcpkg` | `reign` | **RE:iGN** — AZKi | PST `3.5` (`700`), PRS `7.5` (`1061`), FTR `9.3` (`1310`), ETR `10.6` (`1490`) | kosong $\to$ `0`, `fof_bg_light` **= `fof_light` yang sudah ada di server** | `192,1 s` / `-8,6` / `+3,2` | 詩子 -至高の存在- / — | BG arsip `5000×3750` `17 MB` tidak perlu disalin. `AudioOffset 342`, arc smoothness. Preview `19,6 s` ✔ |
| 47 | `jbjt069.DS.arcpkg` | `duplicityshade` | **Duplicity Shade** — Hyun feat. Sennzai | BYD "12+" (**`6286`**) → **`12.8`** | `1`, custom `bgchart.png` `2000×1506` | **`416,2 s` (6:56)** / `-7,0` / `+2,4` | Paradoxical Core / pocap0ca & xiemon | `trackdisplay`, `enwidenlanes`, `enwidencamera` (native). Preview `5 s` $\to$ buat ulang |
| 48 | `rech.HanatoYukitoDrumNBass.arcpkg` | `hanatoyukito` | **花と、雪と、ドラムンベース。** — kanone feat. せんざい | BYD `9.8` (`1286`) | `1`, custom `maimai_blender_postprocessed.jpg` | `140,2 s` / **`-11,4`** / `+0,7` $\to$ boost | rech / TOHRU MiTSUHASHi | `25` group, `groupalpha` ×`18`, `enwidenlanes` ×`110`, `enwidencamera` ×`37`, `1` BPM ekstrem, `51×` BPM negatif. Hitsound custom `metalpipe.wav`/`vineboom.wav` (meme). Perlu dummy `0/1/2` |
| 49 | `霹靂神ソフトウェア` | `hatatagami` | **霹靂神ソフトウェア** — Kou! & KASOKUKI:Collective (judul resmi kanji, ditulis apa adanya) | BYD level "12", CC tertulis `14` → **`12.5`** (`5853`) | `1`, custom `.ahyhybg1` | **`447,3 s` (7:27)** / `-3,6` / `+1,9` | GB-4, F, Aju, Ragon, ZN / noyama | **Gimmick terberat batch ini:** `13` Lua (`bg`, `changeinfo`, `setdiff`, `charterswitch`, `intro`, `changetrackskin`, `fxhit`, …), `59` gambar scenecontrol, `.sc.json` `2143` node (`vignette`, `bloom`, `colorGrading`, `chromaticAberration`, `$track` ×`6`). `1` BPM ekstrem, `67×` BPM negatif, `camera` ×`23`. Jacket `3000×3000` |

*Lagu tanpa PST/PRS diberi dummy tanpa rating (aturan `0/1/2` wajib).*

---

## 2. Peletakan Pack

Aturan yang sama dengan Batch 17: chart untuk lagu lama ikut pack lagunya; lagu dari game/brand tertentu ikut pack-nya kalau ada; pack baru hanya kalau ada banner; sisanya `single`.

| Pack (ID) | Status | Dari batch 18 | Yang perlu disiapkan |
|---|---|---|---|
| **`thereforeiam`** (Therefore I am) | **baru, harga `700`** (keputusan) | `7` lagu § 1B (+ BYD S2erp5ent) | Entri `packlist`, baris item DB `700`. **Banner sudah dibuat:** `ArcaeaServerFork/database/songs/select_thereforeiam.png` (`252×503` RGBA, masker sudut dan pita judul sama dengan `select_jl.png`, judul "Therefore I am" + "Collection" dengan font Exo dari APK, gambar dari `Therefore_Iam.jpg`). Masih perlu didaftarkan di `patch_arcaea.py` (sisi pemilik) |
| `deemo` | ada (`5`) | **`rhuzerv` dipindah ke sini** (keputusan) + ETR baru | Pemilik satuan `rhuzerv` tetap memilikinya; pemilik pack `deemo` ikut mendapat lagu ini |
| `hololive` | ada (`16`) | `reign` (AZKi) | — |
| `proseka` | ada (`17`) | `kaijuninaritai`; FTR baru `nonbreathoblige` (ETR = FTR lama) | — |
| `virtualsingers` | ada (`16`) | `magnet`, `rabbithole` (Miku) | — |
| `kurumi` | ada | FTR baru `komplexe`, BYD baru `fft` | — |
| `extend_3` | **dibangkitkan** (keputusan, wave 2) | `distortionhuman` (lagu resmi + chart fan, § 6C) | Banner `select_extend_3` ada di APK vanilla; perlu entri `packlist` seperti `extend_2`/`extend_4` |
| `base` (Arcaea) | ada (`10`, lagu April Fools) | **lagu "?"/troll:** `popopopolyrhythm`, `nyancat` (keputusan) | `rating: 0` + `constant: 0` di semua chart, sama dengan `10` lagu AF yang sudah ada di pack ini (client menampilkannya sebagai "?") |
| `single` | | sisa lagu baru + chart baru `selfdissociation`, `x7124`, `younithm` | Baris item per lagu |

**Lagu CHUNITHM / O.N.GEKI / maimai** (`anohi`, `deepblue`, `crushthedystopia`, `kaminari`, `megiddo`, `tsukuri`; `desperadowaltz`, `etabetaeta`, `megatonblast`, `tatemaetohonshin`; `jouezavecmoi`, `kangzhuangdadao`, `pandoraparadoxxx`, `qzkagorequiem`, `raikiri`, `theemperror`, `yorugao`): **sementara tetap `single`** sampai diputuskan. Catatan teknis untuk keputusan itu (lihat juga jawaban di percakapan):
- **Ukuran pack tidak memperlambat unduhan.** Client mengunduh **per lagu** (`/serve/download/me/song?sid=…`), dan tiap file mendapat token sendiri. Lagu yang sama terunduh sama cepat di pack 5 lagu maupun 80 lagu.
- Yang dibatasi server: token file berlaku **`DOWNLOAD_TIME_GAP_LIMIT = 1000` detik** (~16,7 menit) sejak daftar diminta, dan **`DOWNLOAD_TIMES_LIMIT = 3000` file per hari** per akun (`core/config_manager.py`). Risiko putus hanya muncul saat "download semua" untuk banyak lagu sekaligus di koneksi lambat: file yang baru diambil setelah token kedaluwarsa ditolak dan client harus meminta ulang. Itu terjadi sama saja apakah lagunya ada di satu pack atau tersebar di `single`.
- Kalau memang mau aman, yang efektif adalah menaikkan `DOWNLOAD_TIME_GAP_LIMIT` (mis. `3600`) dan memastikan batas harian cukup (satu lagu ≈ `8–12` file), bukan memecah pack.
- **Append terpisah** berguna untuk **tampilan** (daftar tidak terlalu panjang), bukan untuk unduhan. APK vanilla membawa banner `select_chunithm_append_1..3`, `select_maimai_append_1..2`, `select_ongeki_append_1..2`, tetapi **tidak membawa banner pack dasarnya** (`select_chunithm/maimai/ongeki`), dan append butuh pack induk di `packlist`. Jadi membangkitkannya tetap perlu `3` banner dasar custom (bisa dibuat seperti `select_thereforeiam.png`).

**Pack charter TAR1412** (`19` lagu baru) dan **なーど** (wave 2, `~17` chart): belum ada banner, sementara `single`.

---

## 3. Yang Harus Dikerjakan Saat Impor

1. **Jacket:** semua ke JPEG RGB `512/256/768/384`. Kecil (`< 512`, akan di-upscale): `kaijuninaritai` `230` (pakai jacket wave 2 `866×866`, § 6B), `gustavbattle`/`anohi`/`megiddo` `300`, `crushthedystopia` `362`, `ruinz` `386`, `jouezavecmoi` `400`, `cogitoergosum` `415`, `desperadowaltz` `450`, `kaminari` `465`; wave 2: `xperanza` `400`, `nyancat` `480`, `jackptboss`/`evans`/`konkokon` `500`. PNG/RGBA: `gustavbattle`, `anohi`, `crushthedystopia`, `megiddo`, `deepblue`, `hanatoyukito`, `genesisdazuko`, `komplexe` (arsip), `nyancat`, `yusui`, `genkizenkaidaydayday` (PNG berekstensi `.jpg`). Tidak persegi: `tsukuri`, `genkizenkaidaydayday` (`1412×1400`).
2. **Audio:** boost `kaminari`, `megiddo`, `hanatoyukito`, `kokuryu`, `ugokuugoku`; limit `cosmicblaster`, `jouezavecmoi`, `yorugao`, `tatemaetohonshin`, `tanaka`. `audioOverride`: BYD `younithm` (`3.ogg`, geser `+1,68 s`), BYD `fft` (`3.ogg`, geser `-1,34 s`), ETR `nonbreathoblige` (`4.ogg` = audio 25-ji lama; `base.ogg` diganti versi Miku).
3. **Preview:** buat ulang untuk semua `NA.*`, `duplicityshade`, `hatatagami`, FTR `massacre`, `nyancat`, `popopopolyrhythm` (preview arsip `120 s`), `nonbreathoblige` (versi Miku); potong yang `30 s` (wave 2: `xperanza`, `kokuryu`, `ultimateforce`, `ugokuugoku`); perpanjang `magnet`, `maggod` (`13 s`), `greengreens` (`14,6 s`).
4. **`.aff`:** `zero_arc_at` (terbanyak `gustavbattle` ×`60`, `elysian` ×`51`, `yusui` ×`32`), hitsound `".wav"` di `nexilion`/`hiatusreality` jadi `none`, `none.wav` di `kokuryu`/`ultimateforce` (file sunyi, cukup `none`), BPM ekstrem di `hanatoyukito`/`hatatagami`/`kokuryu`, lalu `celest-audit --fix` per lagu seperti Batch 17 (scenecontrol ArcCreate dan `groupalpha` dibuang, header `timinggroup` dinormalkan). Hitsound `.wav` custom disalin: `metalpipe.wav`, `vineboom.wav`, `break.wav`, `drop.wav`, `touch.wav`.
5. **Pergeseran slot lagu lama** (§ 1A, § 6B): `selfdissociation` `2.aff` → `4.aff`, `ultimateforce` (4 slot, lihat § 6B), `xhronoxapsule` ETR baru + `4.ogg`, `komplexe` `2.aff` → `4.aff`, `younithm` `4.aff` → `2.aff` (dan `3.aff` liar ditimpa BYD baru), `nonbreathoblige` `2.aff` → `4.aff` + audio. Entri `songlist` ikut dipindah (charter, rating, `ratingPlus`), constant di tabel `chart` DB server ikut digeser (`rating_ftr`/`rating_etr`), dan `date` di-bump supaya client mengunduh ulang. Skor pemain yang sudah ada di slot lama **tidak ikut pindah** (tersimpan per `song_id`+`difficulty`); catat di changelog.
6. **BG:** `arccreate_*` yang punya padanan vanilla dipetakan ke nama vanilla (`maimai_light`, `eden_light`, `vs_conflict`, `shiawase`, `shiawase2`, `touhou_conflict`, `single2_*`; wave 2: `musedash_conflict`, `nihil`, `finale_conflict`/`finale_light`, `hime_light`, `vs_light`, `prelude_conflict`, `eden_append_light`/`_conflict` untuk `edenappend_*`, `alice_light`, `chunithmnew_conflict`, `yugamu`, `wacca_conflict`/`wacca_light` untuk `knightrider`). Custom disalin (PNG besar dikonversi ke JPEG `1920×1440`): `Elysianbg`, `bgchart`, `maimai_blender_postprocessed`, `bg`/`bg2` (TAR1412), `dnx_conflict` **+ `dnx_light` (sudah dibuat)**, `arccreate_cytusII_conflict`, `maimai_boss_light`, `.ahyhybg1`, `Therefore_*`; wave 2: `Avenoir` (`maggod`), `edited_bg` (`yusui`), `bemani_oboro`, `arccreate_nijuusei_conflict` (`nyancat`, tidak ada di vanilla). `RE:iGN` memakai `fof_light` yang sudah ada.
7. **Dummy base difficulty** `0/1/2` untuk lagu yang hanya punya FTR/BYD/ETR.
8. **`legacyftr`:** `kawaikutegomen` FTR `"legacyftr": "dream"` + `"ratingClassAlias": 2`.
9. **Setelah impor:** `celest-audit --check` sampai bersih, bump versi rilis, banner `select_thereforeiam` (dan `extend_3` kalau dibangkitkan) di `patch_arcaea.py` (sisi pemilik).
10. **Ukuran APK:** batch ini menambah `~55` jacket set, preview, dan `~20` BG custom; APK sudah di atas `2 GiB`.

---

## 4. Gimmick yang Akan Hilang (untuk `gimmick_re_plan.md`)

Akan dicatat ke `gimmick_re_plan.md` § 7 setelah impor, seperti Batch 17.

| Kelompok | Lagu |
|---|---|
| `groupalpha` | `elysian` ×`67`, `rainygate` ×`44`, `genesisdazuko` ×`32`, `cogitoergosum` ×`35`, `hanatoyukito` ×`18`, `kawaikutegomen` ×`11`, `hatatagami` ×`11`, `hiatusreality` ×`9`, `rabbithole` ×`7`, `kaibutsu` ×`2` |
| Transform per group (`.sc.json` `tg.N`) | hampir semua chart TAR1412 (terbanyak `qzkagorequiem` `12`, `fft`/`raikiri` `8`, `rabbithole`/`kawaikutegomen`/`pandoraparadoxxx` `7`), semua `NA.*`, `elysian` (`22`), `reign`, `rhuzerv`, BYD `revelationxc`; wave 2: `kaijuninaritai` FTR, `kokuryu`, `ultimateforce` BYD, `jackptboss`, `yusui`, `oboro` |
| Track / `darken` / garis | seluruh pack Therefore I am, `duplicityshade`, `hanatoyukito`, `megiddo` (`singleline`, `skyinputline`, `camera`) |
| Overlay, post-FX, skin, info | `hatatagami`: Lua `bg`, `changeinfo`/`setdiff`/`rainbowdiff`, `charterswitch`, `intro`, `jacket`, `changetrackskin`, `fxhit`/`fxrepeat`, `redline` (sprite ×`29`), `vignette`, `bloom`, `colorGrading`, `chromaticAberration`, `6` track palsu (`$track`). Wave 2: `konkokon` (Lua `bgalpha` ×`36`/`bgcreate`, `changetrackskin` ×`53`, `combochange` ×`36`; chart "ketuk pintu / nyalakan lampu"), `xhronoxapsule` (Lua `distort`, BG `triteleia`, `bgshow`) |
| Lua baru untuk korpus | `hatatagami` (`13` file), `rhuzerv` `init.lua`, `yorugao` `lib.lua`; wave 2: `konkokon` (`4` file), `xhronoxapsule` (`3` file) |

---

## 5. Keputusan & Konfirmasi Wave 1

### A. Sudah diputuskan pemilik (26 Des 2026)

| # | Keputusan |
|---:|---|
| 1 | `selfdissociation`: chart ARG masuk **FTR `9.4`** |
| 2 | `komplexe`: **ditukar**, Kurumi087 jadi ETR, Arthas `9.5` di FTR |
| 3 | `thereforeiam`: pack baru harga **`700`**, banner dibuat dulu (sudah, § 2) |
| 4 | `x7124`: FTR **`11.2`** |
| 5 | `younithm`: BYD **`12.1`**; ETR sekarang (`11.8`) pindah ke FTR |
| 6 | `fft`: chart baru ke **BYD** (`10.7`) |
| 7 | `nonbreathoblige`: FTR sekarang pindah ke **ETR**, chart TAR1412 jadi FTR (audio Miku jadi `base.ogg`) |
| 8 | `kawaikutegomen`: FTR `"legacyftr": "dream"` |
| 9 | `massacre`: dibuatkan `dnx_light` untuk `bg_inverse` (sudah) |
| 10 | CC `NA.*`: `gustavbattle` `10.8`, `kisses` `10.6`, `anohi` `11.5`, `cosmicblaster` `10.5`, `deepblue` `11.8`, `crushthedystopia` `11.3`, `kaijuninaritai` `12.1`, `kaminari` `12.0`, `megiddo` `11.8`, `tsukuri` `12.0` |
| 11 | `rhuzerv` pindah ke pack **`deemo`** |

### B. Keputusan tambahan (27 Des 2026)

Semua pertanyaan wave 1 sudah dijawab (§ 5A). Tambahan keputusan 27 Des 2026:

| # | Keputusan |
|---:|---|
| 12 | `selfdissociation` FTR lama pindah ke **ETR** |
| 13 | `duplicityshade` BYD **`12.8`** |
| 14 | Nama charter `NA.*` (lelucon/kosong) **ditulis apa adanya** |
| 15 | Lagu panjang **tetap diimpor**; `hatatagami` BYD **`12.5`**, judul resmi kanji `霹靂神ソフトウェア` |
| 16 | ID `revelationxc`, `genesisdazuko`, `hatatagami` **dipakai** |
| 17 | Pack CHUNITHM / O.N.GEKI / maimai: sementara `single` (belum diputuskan lebih lanjut) |

---

## 6. Wave 2 (`28` arsip baru + `lowiro.distortionhuman`, dipetakan 26–27 Des 2026)

Folder sekarang berisi `73` arsip; `28` yang belum ada di wave 1 dipetakan dengan metode yang sama (cek audio ke `742` lagu server, kemiripan waktu note ke chart server). Sebagian besar chart **なーど** (`n1d`).

### A. Dilewati: chart identik dengan yang sudah ada di server (`10`)

Kemiripan waktu note `100%` terhadap chart server, charter sama:

| Arsip | Lagu server | Catatan |
|---|---|---|
| `n1d.amara` | `amara` ETR `11.7` | audio identik |
| `n1d.chaoticorder` | `chaoticorder` FTR | audio server beda master (`corr 0.40`), chart sama |
| `n1d.christmasnante` | `christmasnante` | audio identik |
| `n1d.docchidocchisong` | `docchidocchisong` | audio identik |
| `n1d.ethersecond` | `ethersecond` | audio sama (`corr 0.82`) |
| `n1d.kurumi087.blanoir` | `blanoir` ETR | audio sama (`corr 0.72`) |
| `n1d.muthree` | `miu3` ETR | audio sama (`corr 0.79`) |
| `n1d.ogyarinizer` | `ogyarinizer` | audio identik |
| `n1d.tobecontinued` | `tobecontinued` | audio identik |
| `n1d.zenithalize` | `zenithalize` | audio sama (`corr 0.91`) |

### B. Chart baru untuk lagu yang sudah ada / sudah dipetakan (`3`)

| Arsip | Lagu | Chart baru (note) & CC | Slot | Temuan |
|---|---|---|---|---|
| `n1d.ultimateforce` | `ultimateforce` (`single`; FTR `10.9` 肆叒伍-狼拳, BYD `11.8` Adr, ETR `11.6` Rended-Ash) | BYD **`13.0`** (`2218`), なーど, "n1d -Fatal Rupture-" | **Diputar (keputusan):** FTR lama `10.9` → **PRS** (`10+`); ETR lama `11.6` Rended-Ash → **FTR** (`11`); BYD lama `11.8` Adr → **ETR** (`11+`); chart baru → **BYD `13.0`** | Chart beda (`30–39%`). `hidegroup` ×`3`, BPM `>100000` ×`5`, `none.wav`. **Audio:** server punya `base.ogg` dan `3.ogg` = `4.ogg` (identik; beda master dari `base.ogg`, selisih `40 ms`); audio arsip bergeser `0,8 s` dari `base.ogg`. Jadi: BYD baru memakai audio arsip sebagai `3.ogg` (preview `3_preview.ogg` dibuat ulang); ETR (Adr) tetap `4.ogg`; FTR (Rended-Ash) **tidak bisa override audio**, jadi memakai `base.ogg` dengan `AudioOffset` dikoreksi `40 ms` (dicek saat impor), dan jacket override-nya (`4.jpg`) pindah jadi `2.jpg` (`jacketOverride` di FTR) |
| `n1d.xhronoxapsule` | `xhronoxapsule` (`sdvx`; FTR `11` MitsuneMuko, BYD `12`) | FTR **`11.3`** (`1314`), なーど | **ETR `11.3`** di `4.aff` (keputusan) | Chart beda (`49%`/`66%`). Audio arsip `122,2 s` vs server `126,0 s`, bergeser `2,6 s` $\to$ dipasang sebagai `4.ogg` + `audioOverride`. Lua `distort`/`triteleia_bg_sc`, `bgcreate`/`bgshow` dibuang, `trackdisplay` native. BG arsip `monochrome.jpg`/`single2_light` |
| `n1d.kaijuuninaritai` | `kaijuninaritai` (wave 1 `NA.kaiju`, BYD `12.1`) | FTR **`11.9`** (`1518`), なーど | **FTR** + BYD wave 1 = satu lagu | Audio sama dengan `NA.kaiju` (`corr 0.68`, geser `0,02 s`). **Audio dan BG ikut wave 1** (keputusan: versi MV `124,7 s`, `finale_light`); chart wave 2 tidak perlu digeser. Jacket wave 2 `866×866` lebih baik daripada `230×230`. `enwidencamera`/`enwidenlanes` native, `hidegroup` ×`4` |

### C. Lagu resmi Arcaea (`1` lagu, `2` arsip)

| Arsip | Lagu | Chart (note) & CC | Temuan |
|---|---|---|---|
| `lowiro.distortionhuman` (ditambahkan pemilik setelah wave 2) | **Distortion Human** (ja ディストーション・ニンゲン) — DJ Myosuke & KAJI, lagu resmi `distortionhuman` (pack `extend_3`) | **Chart resmi:** PST (`544`), PRS (`841`), FTR (`1317`), charter ディストーション・ルクアンス | Chart bersih (tanpa group/scenecontrol). CC arsip `3` / `6` / `9.7`; **dipakai CC data resmi** `data/chartconstant.json`: PST `3.0`, PRS `6.5`, FTR `9.9` (level `3` / `6` / `9+`, sama dengan `songlist` resmi). Audio `149,6 s` **identik byte** dengan arsip なーど. Jacket `768×768` (sama dengan APK), BG `yugamu` (vanilla). Preview arsip placeholder; `preview.ogg` resmi ada di APK (`assets/songs/dl_distortionhuman/`) |
| `n1d.distortionhuman` | idem | **Chart fan** FTR `10.1` (`1794`), なーど | Karena PST/PRS/FTR diisi chart resmi, chart fan masuk **ETR `10.1`** (keputusan). `12×` BPM negatif, `AudioOffset -1200`, `1` BPM `>100000` |

### D. Lagu baru (`14`)

| # | ID usulan | Judul — Artist | Chart (note) & CC | Charter / Ill | `side`, BG | Audio | Temuan |
|---:|---|---|---|---|---|---|---|
| 50 | `jackptboss` | **JACK PT BOSS** — MYUKKE. | FTR `9.9` (`1228`) | RedlixHD, なーど | `1`, `musedash_conflict` | `145,5 s` / `-5,5` / `+1,8` | Bersih. Preview `15 s` ✔ |
| 51 | `knightrider` | **Knight Rider** — USAO | FTR `10.5` (`1200`) | Razpberry & lorem ipsum & Crysta*Rize & なーど | `1`, **`wacca_conflict`**, `bg_inverse` **`wacca_light`** (keputusan, keduanya vanilla) | `130,2 s` / `-6,3` / `+1,5`, `48 kHz` | `AudioOffset 310`, `1` BPM `>100000`, `1` stop `0 BPM`, `zero_arc_at` ×`1`. Jacket `1600×1600` |
| 52 | `maggod` | **MAGGOD** — DJ Myosuke feat.つぐ | PST `5.5` (`821`), PRS `8.6` (`894`), FTR `9.9` (`957`), ETR `10.8` (`1149`) | Aki (ETR Aki, Yama) / 北屋けけ | `1`, custom `Avenoir.png` RGBA | `125,5 s` / `-5,6` / `+1,2` | Lengkap `0/1/2/4`, bersih. Preview `13,4 s` $\to$ perpanjang |
| 53 | `xperanza` | **Xperanza** — aran | FTR `10.1` (`1196`) | えら / なーど | `1`, `nihil` | `124,8 s` / `-5,9` / `+1,9` | Preview `26,4 s` $\to$ potong. Jacket `400×400` |
| 54 | `evans` | **Evans** — DJ YOSHITAKA | FTR `10.0` (`926`) | なーど / RvLxN | `1`, `finale_conflict` | `110,3 s` / `-9,6` / `+1,5` | Bersih |
| 55 | `genkizenkaidaydayday` | **GENKI ZENKAI DAY!DAY!DAY! REMIX** — CYaRon! | FTR "9" → **`9.2`** (keputusan) (`728`) | なーど | kosong $\to$ `0`, `hime_light` | `111,2 s` / `-7,8` / `+0,6` | Jacket PNG `1412×1400`. `1` stop `0 BPM` |
| 56 | `greengreens` | **グリーングリーンズ (ガネメRemix)** — ガネメ | PRS `9.5` dan FTR `9.6` (`628` / `628`) | なーど / ひゃくぱーせんと | `0`, `vs_light` | `87,6 s` / `-6,9` / `+2,8` | **PRS dan FTR sama persis** kecuali warna arc (`0` vs `2`). **Hanya FTR `9.6` yang diimpor** (keputusan), PST/PRS dummy |
| 57 | `kokuryu` | **刻竜 ～Kokuryu～** — あず♪ | FTR `10.7` (`1130`) | なーど | `1`, `prelude_conflict` | `131,2 s` / **`-11,4`** / `+1,0`, `48 kHz` $\to$ boost | **Gimmick BPM berat:** BPM `>100000` ×`481`, `706×` BPM negatif, `241×` stop `0 BPM`, `8` BPM ekstrem, `10` group. Event terakhir di `203,8 s` padahal audio `131,2 s` (cek saat impor). Preview `32,5 s` $\to$ potong |
| 58 | `konkokon` | **コンココンコンココンコンコン** — おだまよ (戸締り: 轟はじめ) | FTR `10.5` (`973`) | なーど | kosong $\to$ `0`, `eden_append_light` (arsip `edenappend_*`) | `130,5 s` / `-9,2` / `+1,7`, `48 kHz` | **Gimmick Lua** (lampu/pintu): `bgalpha` ×`36`, `changetrackskin` ×`53`, `combochange` ×`36`, `hidegroup` ×`149`, `camera` ×`6`. Tanpa Lua chart-nya tetap main, efek "lampu" hilang |
| 59 | `nyancat` | **Nyan Cat** — daniwellP | FTR **"?"** (`rating 0`, pack `base`) (`1047`) | なーど (にゃ～ど) | `1`, custom `nijuusei_conflict` | **`65,9 s`** / `-9,8` / `+0,6` | `camera` ×`262` (native, tetap jalan). Preview arsip `60 s` $\to$ buat ulang. Jacket PNG RGBA `480` |
| 60 | `popopopolyrhythm` | **ポポポポポポポリリズム** — 立秋 feat.ちょこ | PST/PRS/FTR **"?"** (`2021` masing-masing), BYD/ETR **"?"** (`4037`); semua `rating 0`, pack `base` (keputusan) | (kosong) | kosong $\to$ `0`, `alice_light` | `142,5 s` / `-9,5` / `+1,2`, `48 kHz` | PST/PRS/FTR waktu note sama, lajur/warna berbeda (varian poliritme); BYD/ETR menambah `2016` arctap berlebar (Patch 44). Preview arsip `120 s` $\to$ buat ulang |
| 61 | `ugokuugoku` | **動く、動く** — 毛蟹 | FTR `8.4` (`438`) | なーど | kosong $\to$ `0`, `finale_light` | `93,8 s` / **`-11,4`** / `0,0` $\to$ boost | Jacket `3000×3000`. Preview `30,9 s` $\to$ potong |
| 62 | `yusui` | **遊錘** — Mylta feat. 菊植 | ETR `10.4` (`1075`) | ←多才→ / 琉Ryuh | `0`, custom `edited_bg.jpg` | `156,8 s` / `-6,7` / `+0,8`, `48 kHz` | `zero_arc_at` ×`32`, `9×` BPM negatif, `6` stop `0 BPM`. Audio bernama `audio.ogg`. Jacket PNG RGBA `1000`. Perlu dummy `0/1/2` |
| 63 | `oboro` | **朧** — HHH×MM×ST | FTR `9.6` (`838`) | てるふく×なーど | `1`, custom `bemani_oboro.jpg` `1920×1440` | `124,0 s` / `-7,5` / `+1,0` | `trackdisplay` ×`2` (native), `arcresolution` group, `1` BPM `>100000` |

*Audio semua lagu § 6D tidak cocok dengan lagu server mana pun (korelasi tertinggi `0.63`, `knightrider` vs `sigma`, tanpa kesamaan durasi/geser yang konsisten).*

### E. Keputusan wave 2 (27 Des 2026)

| # | Keputusan |
|---:|---|
| 1 | `ultimateforce`: diimpor, slot diputar (FTR → PRS, BYD → ETR, ETR → FTR), chart baru BYD `13.0` (§ 6B) |
| 2 | `xhronoxapsule`: chart なーど ke **ETR** `11.3` |
| 3 | `distortionhuman`: diimpor ke `extend_3`, termasuk chart resmi dari `lowiro.distortionhuman.arcpkg` |
| 4 | `nyancat` dan `popopopolyrhythm`: semua difficulty **"?"** dan masuk pack **`base` (Arcaea)**. Aturan umum mulai sekarang: lagu undefined/troll dan chart yang difficulty-nya "?" masuk pack Arcaea dulu |
| 5 | `greengreens`: **hanya FTR** |
| 6 | `kaijuninaritai`: audio dan BG **wave 1** |
| 7 | `knightrider`: `bg` **`wacca_conflict`**, `bg_inverse` **`wacca_light`** |
| 8 | `genkizenkaidaydayday`: FTR **`9.2`** |
| 9 | Chart fan `distortionhuman` (なーど): **ETR `10.1`** |
| 10 | `traumerei` (`d4dj`): FTR seharusnya **dummy**. File `2.aff` memang sudah dummy (`76` byte); yang salah hanya entri `songlist` FTR (`chartDesigner` "YueTh."). Diperbaiki jadi `"-"` saat impor batch ini |
