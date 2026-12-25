# Identifikasi & Audit Teknis Chart Batch 17 (`G:\Chart\1batch17`) — Rencana Impor `v2.9.0`

> **Status Dokumen:** **SUDAH DIIMPOR ke data server lokal (25 Des 2026)**, `celest-audit` lolos `8/8`. Belum di-commit, belum di-upload ke VPS, APK belum dibangun. Tabel § 1 menggambarkan arsip saat pemetaan; keputusan akhir ada di § 3.
> **Gelombang 2** (`50` arsip tambahan) **juga sudah diimpor (26 Des 2026)**: `45` lagu baru, `4` lagu di-merge, pack `jl` dibangkitkan. `celest-audit` lolos `8/8`. Hasil akhir di § 4E.
> **Ringkasan Temuan Utama:**
> - **Isi direktori:** `32` file = **`31` arsip unik** (`danceroftheend (1).zip` identik dengan `danceroftheend.zip`) = **`29` target lagu**, `38` chart.
> - **`5` lagu sudah ada di server** (merge sebagai difficulty baru): `dyscontrolledgalaxy`, `desultorysignals`, `daydream`, `disorder`, `ultimateforce`. Kelimanya chart baru, bukan salinan chart server.
> - **`24` lagu baru**, `1` di antaranya **belum bisa diimpor**: `xenoregallia.zip` chart-nya belum jadi (`17` note, berhenti di `3,3s` dari audio `146s`).
> - **Konten resmi lowiro:** `0/1/2.aff` + audio + jacket resmi untuk `Essence of Twilight`, `Solitary Dream`, `Vindication`. Audio lagu resmi juga dipakai di `Fracture Ray`, `RGB`, `Cosmogyral` (chart fan). **Diputuskan diimpor** (pemakaian pribadi, non-komersial), masuk ke pack aslinya (lihat § 1C).
> - **Banyak chart tidak punya constant desimal** (hanya level bulat, atau tidak ada sama sekali). Lihat Poin Konfirmasi 2.
> - **Metode:** jumlah note dihitung skrip (cocok persis dengan `data/notecount.json` untuk `Solitary Dream` dan `Vindication`, selisih `2` di `Essence of Twilight` FTR). Duplikat dicek lewat audio terhadap `673` lagu server. BG dibandingkan dengan APK vanilla `7.1.0c` di `D:\celest_apk_backup`.

---

## 1. Inventaris Lengkap

Keterangan audio: durasi, loudness (LUFS), peak (dBFS). Preview yang baik `15–25s`.

### A. Merge ke Lagu Eksisting (`5`)

| # | Arsip | ID & Isi Server Sekarang | Chart Baru (note) | Slot Usulan & CC | Audio | Charter / Ill | BG & Jacket | Temuan Kunci |
|---:|---|---|---|---|---|---|---|---|
| 1 | `10ki.DyscontrolledGalaxy.arcpkg` | `dyscontrolledgalaxy` (`single`, FTR `10.9`) | **BYD** (`3097`) | `3.aff` **`11.5`** | `300,0s` / `-6,0` / `+3,4`. **Beda cut** (server `136s`; baru "Apoptosis Long Ver.") $\to$ `audioOverride` `3.ogg` | `10ki` / `NPIXEL` | Custom `Dys3.jpg` `1920×1440`. **Jacket beda** $\to$ `jacketOverride` | `12` timinggroup, **BPM `999999` menimpa `4` hold/arc** (clamp ke `10000` di segmen itu), `6× neg_bpm`, `3.sc.json` hilang. Preview `23,9s` ✔ |
| 2 | `Desultory Signals(ETR 12.8).zip` | `desultorysignals` (`phigros`, FTR `12.4`, `side 2`) | **ETR** (`2314`) | `4.aff` **`12.8`** | `150,8s` / `-7,6` / `+1,7`. Rekaman sama (`corr 0.85`, geser `~440ms`) | `天狼星` / `月光大刺剑` | Pakai BG eksisting (custom). Jacket sama | `105×` arc smoothness, `angley`, `76× hidegroup`. Preview `25,2s` |
| 3 | `daydream.zip` | `daydream` (`single`, FTR `10.4`, `side 0`) | **"FTR 11"** (`1394`) | `4.aff` ETR atau `3.aff` BYD, **CC belum ada** | `148,3s` / `-6,7` / `+1,2`. Rekaman sama (`corr 0.83`, geser `~60ms`) | `狼拳` / `Kei` | Zip: `cytus_conflict`, `side 1`. **Jacket beda** $\to$ `jacketOverride` | `.aff` bersih. Preview `27,4s` $\to$ potong |
| 4 | `disorder.zip` | `disorder` (`single`, FTR `10`, ETR `10.5`) | **"FTR 10"** (`1078`) | `3.aff` BYD, **CC belum ada** | `134,9s` / `-5,2` / `+2,8`. Rekaman sama (`corr 0.97`, geser `~100ms`) | `SP_87` / — | Zip: `nijuusei2_conflict`; server `arcanaeden`. Jacket sama | `.aff` bersih, `offset -580`. Preview `14,9s` $\to$ perpanjang |
| 5 | `赛事Ultimate Force(ETR 10.999).zip` | `ultimateforce` (FTR `11.6`, **BYD `11.4`, ETR `11.8`**) | **ETR** (`1375`) | **Semua slot penuh** (Poin 4) | `149,4s` / `-3,7` / `+4,7`. Kemungkinan rekaman sama (`corr 0.63`, geser `~40ms`), cek dengan telinga | `肆叒伍-狼拳` / `SEGA` | Zip: `chunithmnew_conflict`. Jacket sama | `.aff` bersih. Preview `19,6s` ✔ |

*Kalau audio server dipakai bersama (`#2`–`#5`), `AudioOffset` chart baru harus digeser sebesar selisih di atas, lalu dicek di game.*

### B. Lagu Baru, Bukan Lagu Resmi (`18`)

| # | Arsip | ID Target | Judul & Artist | Diff (note) & CC | `side` $\to$ usulan | BG awal $\to$ target | Audio | Charter / Ill | Temuan Kunci |
|---:|---|---|---|---|---|---|---|---|---|
| 6 | `447926.miraclesugiteyabai.arcpkg` | `miraclesugiteyabai` | **ミラクルすぎてヤバイ** — `ヒゲドライバー (feat. shully)` | FTR `9.5` (`574`) | `light` $\to$ `0` | `arccreate_hime_light` $\to$ vanilla `hime_light` | `107,2s` / `-6,1` / `+1,2` | `447926` / — | Bersih, `offset 893`. Preview `28,1s` $\to$ potong |
| 7 | `447926.rthreevive.arcpkg` | `r3vive` | **R3Vive** — `RyouRyou` | FTR `8.5` (`895`) | kosong $\to$ `0` | `arccreate_rei` $\to$ vanilla `rei` | `126,3s` / `-6,5` / `+0,8` | `447926` / — | Bersih. Jacket `500×500`. Preview `12s` $\to$ perpanjang |
| 8 | `DreamSolo.Reminiscene.arcpkg` | `reminiscence` | **《Re:miniscence》** — `かねこちはる` | **BYD `11.6`** (`1383`) | `conflict` $\to$ `1` | Custom `Reminiscene4.png` `2290×1720` $\to$ `1920×1440` | `130,1s` / `-11,6` / `-1,2`, **boost** | `DreamSolo v.s ArcH` / — | `35` timinggroup. Perlu dummy `0/1/2`. Preview `17,1s` ✔ |
| 9 | `Wolgallon.zip` | `wolgallon` | **ウルガレオン** — `bermei.inazawa` | FTR "10" (`1182`) | `1` | `touhou_conflict` (vanilla) | `135,1s` / **`-19,9`** / `-7,0`, **boost besar `~+10dB`** | `α/canis%mojoris/A` / `SEGA` | Bersih. Jacket PNG RGBA `642×642`. Preview placeholder |
| 10 | `aurouskinn.wavingwings.arcpkg` | `wavingwings` | **飄える翼追い掛けて -Last Plaudits-** — `かめりあ` | **BYD `11.7`** (`2370`) | `conflict` $\to$ `1` | `arccreate_vs_conflict` $\to$ vanilla `vs_conflict` (Poin 3) | `279,6s` / `-3,8` / `+3,8` | `AuRousKiNN` / — | `24× neg_bpm`, `10×` stop `0 BPM`, `3.sc.json` hilang. Jacket `1280×1263` (tidak persegi). Perlu dummy `0/1/2`. Preview `20,5s` ✔ |
| 11 | `daisuke.zip` | `daisuke` | **Daisuke** — `Y&Co.` | FTR "9+" (`1008`) | kosong | kosong $\to$ perlu dipilih | `127,7s` / `-8,8` / `+0,3`, **`96kHz`** $\to$ resample `44,1kHz` | `SukiPlayer_87` / — | `offset -160`. Jacket PNG RGBA. Folder `Backup` diabaikan. Tanpa preview |
| 12 | `danceroftheend.zip` | `danceroftheend` | **終の舞姫** — `Se-U-Ra` | **BYD "12"** (`1890`) | `1` | `nijuusei2_conflict` (vanilla, Poin 3) | `179,5s` / `-5,2` / `+3,6` | `舞狼` / — | `5× neg_bpm`. Perlu dummy `0/1/2`. Preview placeholder |
| 13 | `fuliautoshooter.zip` | `fuliautoshooter` | **FULi AUTO SHOOTER** — `MYUKKE.` | FTR "9+" (`932`) | `0` | `bg` kosong di metadata $\to$ perlu dipilih | `128,9s` / `-7,4` / `0,0` | `白亜紀と古第三紀の間の大量脑裂` / — | `30×` stop `0 BPM` (native). Preview `24,6s` ✔ |
| 14 | `grabinschriftdergotter.zip` | `grabinschriftdergotter` | **Grabinschrift der Götter** — `ikaruga_nex vs. 影虎。` | **BYD "12+"** (`3905`) | kosong (Poin 3) | kosong (Poin 3) | `310,9s` / `-8,0` / `+0,8` | `Wolfabyss-Fairylex` / `ダイエクスト` | Jacket `1600×1600`. `ChartFault` Arcade mencatat arc `0ms` & arc lintas timing. Perlu dummy `0/1/2`. Tanpa preview |
| 15 | `invisibledragon.zip` | `invisibledragon` | **Invisible Dragon** *(dari nama folder)* — artist **belum pasti** (dugaan `iTIC`, satu sumber lemah) | FTR ? (`1419`) | kosong | kosong | `149,0s` / `-5,5` / `+2,4` | — | **Tidak ada metadata.** `.aff` bersih. Jacket PNG RGBA |
| 16 | `luminousentitieslostheart.zip` | `luminousentitieslostheart` | **Luminous Entities Lost Heart** — `NormalM feat. Usagi Denki` | FTR "10" (`1654`) | `2` | `vs_light` (vanilla) | `191,3s` / `-4,9` / `+2,4` | `Finding Your Heart._` / `GTS` | `offset 80`. Jacket PNG RGBA. Preview `27,6s` $\to$ potong |
| 17 | `occhocorestless.zip` | `occhocorestless` | **OCCHOCO-REST-LESS** — `MYUKKE.` | FTR "9+" (`883`) | `0` | `single2_light` (vanilla) | `127,1s` / `-5,0` / `+0,3` | `手好痒，要长眼睛了。` / `MYUKKE.` | Bersih. Preview `14s` $\to$ perpanjang |
| 18 | `reimei.zip` | `reimei` | **黎明 (Reimei)** — `影虎。 (Kagetora)` *(dari tulisan di jacket)* | FTR ? (`1083`) | kosong | kosong | `148,7s` / `-7,3` / `+0,5` | — | **Tidak ada metadata.** `offset 160`. Jacket `500×500` |
| 19 | `rushhour.zip` | `rushhour` | **Rush-Hour** — `litmus*` | FTR "10" (`1243`) | `1` | `nijuusei2_conflict` (vanilla) | `125,4s` / `-6,9` / `+4,2` | `Rush-A` / `litmus*` | **`39× neg_bpm`**, BPM `900000` (tidak menimpa hold/arc), `8×` stop. Preview `17,1s` ✔ |
| 20 | `sparklenewlife.zip` | `sparklenewlife` | **Sparkle New Life** — `rider` | FTR "9" (`907`) | `0` | `single2_light` (vanilla) | `137,6s` / `-8,6` / `+0,3` | `S8kle New Life` / `1B` | Bersih. Preview `42,5s` $\to$ potong |
| 21 | `xitrynejames.thepurgemarch.arcpkg` | `shukuseimarch` *(beda dari `shukuseishinpan` eksisting)* | **粛清マーチ** — `DECO*27 feat. アマネ` | FTR `9.7` (`937`) | `light` $\to$ `0` | `arccreate_base2_light` `1920×1440`: **tidak ada padanan vanilla** $\to$ pakai sebagai custom BG | `156,1s` / `-8,4` / `+0,3` | `Xitryne vs James` / — | `4× neg_bpm`. `2.sc.json` + overlay Lua hilang. Preview `14,3s` $\to$ perpanjang |
| 22 | `赛事X7124(ETR 10.999).zip` | `x7124` | **X7124** — `Silentroom` | **ETR `<11`** (`1369`), usul `10.9` | `0` | `aethercrest` (vanilla) | `157,4s` / `-7,3` / `+2,7` | `IX7124` / `SEGA` | Bersih, `offset 105`. Perlu dummy `0/1/2`. Preview `25,3s` |
| 23 | `xenoregallia.zip` | *(tunda)* | **Xeno Regalia** — `ADA vs. CS4W` *(namu.moe; BPM `287` & durasi `2:26` cocok)* | — | — | — | `146,0s` / `-6,6` / `+1,1` | — / ill `Saclia` | **❌ Chart belum jadi** (hanya intro `0–3,3s`). Minta versi lengkap |

### C. Lagu Resmi Arcaea (belum ada di server, `6`)

CC resmi dari `data/chartconstant.json` (data komunitas, perlu persetujuan sebelum dipakai).

| # | Arsip | ID Target | Isi Arsip (note) | CC | `side` & BG | Audio | Charter / Ill (chart fan) | Temuan Kunci |
|---:|---|---|---|---|---|---|---|---|
| 24 | `Essence of Twilight.zip` + `lowiro.essenceoftwilight.arcpkg` | `essenceoftwilight` | `0/1/2` resmi (`556/767/1202`) + **BYD fan** (`1577`) | `4.5/7/9.1`; BYD "10" tanpa desimal | `1`, `base_conflict`/`base_light`. BYD: metadata `vs_conflict`, tetapi arsip membawa `finale_conflict` (keduanya vanilla) | `151,4s` / `-5,9` / `+1,8` | `ln` / `Iowiro (Designed by 泽贰柒)` | Audio kedua arsip identik. Jacket BYD PNG RGBA $\to$ `jacketOverride`. `offset 932` |
| 25 | `solitarydream.zip` + `lowiro.solitarydream.arcpkg` | `solitarydream` | `0/1/2` resmi (`712/854/972`) + **BYD fan** (`1683`) | `4/7/8.8`; BYD "11" tanpa desimal | `0`, `solitarydream` (vanilla). BYD custom `maerdyratilos.png` `1281×960` $\to$ upscale | `174,0s` / `-6,7` / `+1,7` | `Buriondân Bulêimûn` / `シエラ (Broken by SP_87)` | `0/1.aff` identik; `2.aff` beda `1` arctap (`5150` vs `5185`, pakai versi arcpkg). BYD: `575×` arctap width (perlu Patch 44). Jacket BYD `4096×4096` PNG |
| 26 | `vindication.zip` | `vindication` | `0/1/2` resmi (`721/899/1075`) + **BYD fan** (`1361`) | `4/6.5/9.6`; BYD "10+" tanpa desimal | `0`, `prelude_light`/`prelude_conflict` | `149,7s` / `-3,7` / `+2,3` | `狼拳-Judgement` / `EB十 (Broken by SP_87)` | `offset -1379`. Jacket BYD `4096×4096` PNG. Preview `0–0` (rusak), pakai nilai resmi |
| 27 | `FractureRay.zip` | `fractureray` | **BYD fan** saja (`1814`) | **tidak ada** | usul `0`; custom `ultra_fracture.jpg` `1920×1440` | `153,7s` / `-5,5` / `+1,4` | **tidak ada metadata** | Jacket PNG RGBA `4096×4096` (`19MB`). Butuh `0/1/2` (resmi atau dummy) |
| 28 | `rgb.zip` | `rgb` | **BYD fan** saja (`1208`) | "10" tanpa desimal | metadata `1` + `observer_light` (resmi: `side 0`) | `160,8s` / `-8,6` / `+0,7` | `Sp³雑化` / — | `163× hidegroup`, `22×` stop, `2× neg_bpm`. Jacket PNG. Butuh `0/1/2`. Preview `27,4s` $\to$ potong |
| 29 | `ExionyZenth.Cosmogyral.arcpkg` | `cosmogyral` | **FTR fan** saja (`1159`) | `10.0` (resmi FTR `8.6`, ETR `9.8`) | `light` $\to$ `0`; `arccreate_ongeki_light` $\to$ vanilla `ongeki_light` (gambarnya agak beda) | `145,3s` / `-9,4` / `+0,1` | `Exiony & Zenth` / `57` | **`2× zero_arc_at`**, `2.sc.json` hilang. Butuh `0/1` (dummy) |

**Penempatan pack** (menurut `data/packlist.json` & `data/songlist.json`). Chart fan digabung ke entri lagu resminya.

| Pack (ID) | Lagu | Isi entri | Harga di DB server |
|---|---|---|---:|
| Eternal Core (`core`) | `essenceoftwilight`, `solitarydream` | `0/1/2` resmi + BYD fan | `500` |
| Luminous Sky (`rei`) | `fractureray` | `0/1/2` belum ada + BYD fan | `500` |
| Adverse Prelude (`prelude`) | `vindication` | `0/1/2` resmi + BYD fan | `400` |
| World Extend 2 (`extend_2`) | `rgb` | `0/1/2` belum ada + BYD fan | `700` |
| World Extend 4 (`extend_4`) | `cosmogyral` | `0/1` belum ada + FTR fan | `700` |

Di data resmi terbaru `extend_2` bernama "Extend Archive 2". Nama "World Extend 2" mengikuti penamaan server (`extend` = "World Extend 1").

---

## 2. Yang Harus Dikerjakan Saat Impor

1. **Jacket:** semua ke JPEG RGB `512/256/768/384`. Berekstensi `.jpg` tetapi isinya PNG RGBA: `#9`, `#11`, `#15`, `#16`, `#24` (BYD), `#25` (BYD), `#26` (BYD), `#27`, `#28`, `daydream`. Tidak persegi: `#10`, `#5`, `1080_base` di `lowiro.solitarydream` (`768×758`).
2. **Audio:** boost `#8` dan terutama `#9`; batasi peak pada yang di atas `0 dBFS`; resample `#11`.
3. **Preview:** buat ulang untuk yang kosong/placeholder/rusak (`#9`, `#11`, `#12`, `#14`, `#15`, `#18`, `#25`–`#27`) dan sesuaikan yang di luar `15–25s`.
4. **`.aff`:** `zero_arc_at` di `#29`; clamp BPM ekstrem di `#1`. Sisanya lolos pemeriksaan (tanpa scenecontrol non-native, tanpa parameter timinggroup terlarang, tanpa `.wav` custom).
5. **Scenecontrol ArcCreate (`.sc.json` / Lua)** di `#1`, `#10`, `#21`, `#29` tidak bisa dijalankan client native; efek visualnya hilang.
6. **Dummy base difficulty** `0/1/2` untuk lagu yang hanya punya BYD/ETR/FTR.
7. **Lagu resmi:**
   - Tambah `core`, `rei`, `prelude`, `extend_2`, `extend_4` ke `database/songs/packlist`. Entri lagu memakai `set` & `purchase` = ID pack, `remote_dl: true`. Item dan harga kelimanya sudah ada di DB server, jadi pemain membelinya dengan memories (tidak otomatis dimiliki).
   - `0/1/2.aff` resmi disalin apa adanya dan didaftarkan di `OFFICIAL_CHART_DIFFS` **sebelum** `--fix`, supaya gimmick-nya tidak diubah.
   - Banner lima pack ini ada di APK vanilla, tetapi skrip build APK saat ini tidak menyertakannya (`tools/patch_arcaea.py:6981`). Bagian APK dikerjakan pemilik.
8. **Setelah impor:** `celest-audit --fix`, lalu naikkan versi ke `v2.9.0` sesuai aturan rilis.

---

## 3. Keputusan & Hasil Impor

Skrip: `ArcaeaServerFork/tools/execute_import_batch17.py`; baris database: `ArcaeaServerFork/tools/apply_batch17_db.py`.

### Slot lagu yang di-merge

| Lagu | Hasil |
|---|---|
| `disorder` | FTR `10` (tetap), BYD `10.5` (ETR lama), ETR `10.3` (chart baru) |
| `ultimateforce` | FTR `10.9` (chart baru), BYD `11.8` (ETR lama), ETR `11.6` (FTR lama). **BYD lama `11.4` (Potato) digantikan**, masih ada di riwayat git |
| `daydream` | ETR `11.4` |
| `dyscontrolledgalaxy` | BYD `11.5` |
| `desultorysignals` | ETR `13.0`, chart apa adanya (ditandai `VERBATIM_ANOMALY_DIFFS`, tidak disentuh `--fix`) |

### Constant

- Lagu resmi: `0/1/2` dari `data/chartconstant.json`. BYD: `essenceoftwilight` `10.5`, `solitarydream` `11.4`, `fractureray` `12.1`, `vindication` `10.8`, `rgb` `10.4`.
- Penyesuaian lagu lama: `vvelcome` BYD `12.7` -> `12.6`, `apocalypserebellion` FTR `12.2` -> `12.3`.
- `danceroftheend` BYD: awalnya unrated, constant `12.0` diisi di gelombang 2.

### Perubahan pada chart

- `solitarydream` BYD: argumen tambahan (anotasi editor) pada tap/hold/arc/arctap dibuang; `1683` note tetap.
- Note bertumpuk (baris kembar) dibuang `--fix`: `danceroftheend` `1890` -> `1885`, `fuliautoshooter` `932` -> `930`, `rushhour` `1243` -> `1242`, `rgb` `1208` -> `1206`.
- BPM `999999` di `dyscontrolledgalaxy` tidak di-clamp: tumpang tindih dengan note panjang hanya `1–2 ms`.

### BG

- `grabinschriftdergotter`: `chunithmthird_conflict` / `chunithmthird_light`. Sempat tanpa `bg_inverse` karena `chunithmthird_light` dikira tidak ada; ternyata file custom di root `database/songs/`, diperbaiki di gelombang 2.
- `essenceoftwilight`: `base_conflict` / `base_light`.
- `fractureray` BYD: BG sendiri `fractureray_byd`, sudah dikompres.

### Belum selesai

1. **Stardust:Ray**: diselesaikan di gelombang 2 (§ 4E).
2. `cosmogyral` `0/1` dan `xenoregallia` ETR masih dummy. `xenoregallia` FTR baru `17` note.
3. **Ukuran APK:** perkiraan tambahan `~29 MB` terhadap `2.8.16`, sehingga melewati `2 GiB` sekitar `15 MB`.
4. **VPS:** upload `database/songs`, lalu `python tools/apply_batch17_db.py --move-scores` dan `python tools/recalculate_ratings.py`. `--move-scores` memindahkan skor mengikuti slot baru dan **menghapus skor `ultimateforce` BYD lama**.
5. Arsip yang masuk ke folder setelah impor dipetakan dan diimpor di § 4.

---

## 4. Gelombang 2: Pemetaan & Peletakan Pack (sudah diimpor)

§ 4A–4C adalah pemetaan **sebelum** keputusan (kolom pack, BG, dan constant di sana masih usulan). Yang benar-benar diterapkan ada di § 4E.

`50` arsip baru, `49` terbaca: **`45` lagu baru** (`44` fan + `1` resmi), **`3` difficulty tambahan** untuk lagu yang sudah ada, `1` sudah ada di server. **Chart Stardust:RAY tidak ditemukan** (§ 4D).

### 4A. Peletakan pack

Urutan aturan yang dipakai, mengikuti pola server sekarang:
1. Lagu resmi Arcaea masuk ke pack aslinya.
2. Lagu dari game atau brand tertentu ikut pack-nya (collab, `hololive`, `virtualsingers`).
3. Pack charter dipakai kalau banner-nya sudah ada (`kurumi`, `jl`).
4. Sisanya `single`. Difficulty tambahan ikut pack lagu yang sudah ada.

| Pack (ID) | Status di server | Dari gelombang 2 | Yang perlu disiapkan |
|---|---|---|---|
| **`jl`** (Jettisoned Love Collection) | **baru** | `414 per speed`, `Revelation`, `The Chariot` (`3` lagu) | Entri `packlist`, baris `item` + `purchase` di DB (usul harga `300`), banner `G:\Chart\select_jl.png` |
| `djmax` | belum ada di `packlist`; item & harga `500` sudah ada di DB | `Ladymade Star` | Entri `packlist`; banner sudah ada di APK vanilla, tetapi skrip APK perlu menyertakannya |
| `hololive` | ada (`14` lagu) | `Tokyo Wabi-Sabi Lullaby`, `Drenched In Air` | tidak ada |
| `virtualsingers` | ada (`14` lagu) | `左右 -みぎひだり-`, `ロータスイーター` | tidak ada |
| `kurumi` | ada | BYD untuk `Ordirehv` | tidak ada |
| `sdvx` | ada | BYD untuk `Achromatic City` | tidak ada |
| `single` | | `37` lagu baru + FTR untuk `Memory at angels landing` | Baris item per lagu |

**Opsional untuk `jl`:** `rip` dan `thatband` (sekarang `single`, chart Jettisoned Love) bisa dipindah sehingga isinya `5` lagu (harga `500`). Konsekuensinya, pemain yang sudah membeli keduanya satuan bisa kehilangan akses sampai memiliki pack-nya.

**Calon pack charter lain** (belum ada banner, jadi tetap `single`): The Quill of Hydrargyrum (`7` chart baru, ditambah yang sudah ada di server), huutinh582 (`7`), G-MTL (`4`).

### 4B. Merge ke lagu yang sudah ada, dan yang tidak diimpor

| # | Arsip | Lagu di server | Chart baru (note) | Pack | Catatan teknis |
|---:|---|---|---|---|---|
| 75 | `Nikro.Ordirehv.arcpkg` | `ordirehv` (FTR `10.3`, Kurumi087) | **BYD `10.9`** (`2156`), Nikro | `kurumi` | Chart berbeda. Audio sama (geser `~180 ms`); paling aman `audioOverride` `3.ogg`. `10×` stop BPM, efek `2.sc.json` tidak didukung |
| 76 | `c2ph.achrocity.arcpkg` | `achromaticcity` (FTR `10.9`, MitsuneMuko) | **BYD `11.2`** (`1273`), c2ph | `sdvx` | Judul arsip `色を喪った街`. Potongan audio beda `~1,4 s` $\to$ `audioOverride`. BG custom `achrocity_bg`, jacket sendiri `350×350` |
| 77 | `Ph4ntom.memory_angles123.arcpkg` | `memoryatangelslanding` (BYD `10.6`) | **FTR `9.6`** (`1081`), Ph4ntom | `single` | Slot FTR masih dummy. Memakai audio server $\to$ geser `AudioOffset` sekitar `-2000 ms`, cek di game. `3.aff` tidak terdaftar di `.arcproj` (tampak draft), diabaikan |

Tidak diimpor:
- `Ph4ntom.Fireflys_Resentment.arcpkg`: FTR-nya `100%` sama dengan `fireflysresentment` di server. `1.aff` dan `3.aff` tidak terdaftar di `.arcproj`, tampak seperti draft.
- `c2ph.drama.arcpkg`: **rusak** (`15 KB`, zip tidak lengkap). Perlu diunduh ulang.

### 4C. Lagu baru (`45`)

| # | Pack | ID usulan | Judul — Artist | Diff & CC (note) | `side` | BG usulan | Charter / Ill | Catatan |
|---:|---|---|---|---|---|---|---|---|
| 30 | `jl` | `414perspeed` | **414 per speed** — Sound Souler | FTR `10.7` (1544) | `0` | zettai_light | Jettisoned Love / - | preview dibuat ulang |
| 31 | `jl` | `revelation` | **Revelation** — tn-shi | FTR `10.3` (1563) | `1` | default side | Jettisoned Love / - | level ditulis "?"; Lua `singleLine` hilang; `48 kHz`; preview dibuat ulang |
| 32 | `jl` | `thechariot` | **The Chariot ~REVIIVAL~** — Attoclef | FTR `9.7` (1177) | `1` | single2_conflict | Jettisoned Love / 翠冷兮 | efek Lua `easeX/easeY/rotateZ` hilang; preview dibuat ulang |
| 33 | `djmax` | `ladymadestar` | **Ladymade Star** — ESTi | PST `2.5` (197), PRS `7.5` (580), FTR `9.4` (734), ETR `9.8` (740) | `0` | djmax_light | PROGUY / Tiv | lagu resmi; semua chart fan; `4.aff` = chart lelucon terbalik (audio dibalik, `audioOverride`) |
| 34 | `hololive` | `wabisabilullaby` | **Tokyo Wabi-Sabi Lullaby** — Gawr Gura | FTR `8.3` (959) | `1` | custom `backgroung.jpg` | milka x beane / totorika | `zero_arc_at` ×4 |
| 35 | `hololive` | `drenchedinair` | **Drenched In Air** — Camellia X Ninomae Ina'nis | FTR `10.8` (2441) | `0` | custom `violet.jpg` | Jettisoned Love / 江川あきら | chart Jettisoned Love (alternatif: pack `jl`); preview dibuat ulang |
| 36 | `virtualsingers` | `migihidari` | **左右 -みぎひだり-** — 卑屈P | FTR `9.4` (800) | `0` | custom `singlecreate_light` | Annae -VS- huutinh582 / 霧。 | ada `spritesheet.png` + `2.sc.json` (efek hilang) |
| 37 | `virtualsingers` | `lotuseater` | **ロータスイーター** — 青栗鼠 | FTR `9.7` (1095) | `1` | single_conflict | aaadsewe1 / まに | jacket hanya `190×190`; preview dibuat ulang |
| 38 | `single` | `mejirushi` | **MEJIRUSHI** — Zekk | FTR `10.0` (1031) | `1` | default side | NARKISSA / yusi | `zero_arc_at` ×25 |
| 39 | `single` | `artificialidentity` | **Artificial Identity** — Kaki | BYD `10.7` (1289), FTR `10.5` (1353) | `0` | custom (dari arsip) | G-MTL / edit | urutan file: `3.aff` "Future 10" jadi FTR, `2.aff` "Re.Future 10+" jadi BYD (usulan); `zero_arc_at` ×38 |
| 40 | `single` | `staranthem` | **Star Anthem** — Volant, Stessie | FTR `9.8` (1071) | `0` | custom (dari arsip) | G-MTL / - |  |
| 41 | `single` | `strongheart` | **Strong Heart** — Yooh | FTR `9.5` (1065) | `1` | default side | G-MTL / - | jacket `474×475`; preview dibuat ulang |
| 42 | `single` | `digitaleternity` | **Digital Eternity** — Yuuni/Aekae | FTR `10.4` (1107) | `1` | default side | G-MTL / - | jacket `300×300`; BPM ekstrem |
| 43 | `single` | `randomaccessemotions` | **Random Access Emotions** — aran | FTR `9.5` (1153) | `1` | default side | Metheno / - |  |
| 44 | `single` | `mouserunsforcheese` | **Mouse Runs for Cheese** — sky_delta | FTR `10.5` (1230) | `0` | shiawase | MitakeCocoa / - |  |
| 45 | `single` | `deadeye` | **deadeye** — Acotto | FTR `10.5` (1174) | `0` | chunithmnew_light | ArcCreate / oneko | boost audio (`-13.9`) |
| 46 | `single` | `hestia` | **Hestia** — Street | FTR `10.4` (1116) | `0` | default side | 普通的音G玩家 aka. NRGP / - | constant tertulis `10.3999996`; preview dibuat ulang |
| 47 | `single` | `hymn` | **НУМЛ** — Zutt | FTR `10+` (tanpa CC) (1160) | `0` | prelude_light | Neo / pop'n team | **tanpa constant** |
| 48 | `single` | `amnehilesie` | **Amnéhilesie** — MisomyL | FTR `10.2` (1230), BYD `11.7` (1720) | `1` | alice_conflict | Nikro / 悠 |  |
| 49 | `single` | `qed` | **Q.E.** — Frums | FTR `9.7` (1271) | `0` | tonesphere-solarsphere | Nikro / Sta |  |
| 50 | `single` | `fireengine73` | **Fire Engine73** — AJURIKA | FTR `9.8` (1165) | `1` | custom `implexrough` | The Quill of Hydrargyrum / ainezu |  |
| 51 | `single` | `sugarlessgirl` | **Sugarless GiRL** — capsule | FTR `9.5` (792) | `1` | single2_conflict | The Quill of Hydrargyrum / 198X | strip `groupalpha`; boost audio (`-13.2`) |
| 52 | `single` | `tattoo` | **Tattoo** — みきとP feat. victream | FTR `9.4` (929) | `0` | chunithmnew_light | The Quill of Hydrargyrum / ホン・トク | strip `groupalpha`; jacket `300×300` |
| 53 | `single` | `wheeltotheright` | **The wheel to the right** — Sampling Masters MEGA | FTR `10.3` (1132) | `1` | chunithmthird_conflict | The Quill of Hydrargyrum / RARE ENGINE |  |
| 54 | `single` | `bubbleattack` | **bubble attack** — HALFBY | FTR `8.8` (813) | `0` | chunithmnew_light | The Quill of Hydrargyrum / 金村 連 | strip `groupalpha`; jacket `300×300` |
| 55 | `single` | `coldplanet` | **cold planet** — knot | FTR `9.7` (826) | `1` | finale_conflict | The Quill of Hydrargyrum / - | boost audio (`-13.6`) |
| 56 | `single` | `dre4m1n9` | **DRE4M1N9** — Lamanya | FTR `9.5` (722) | `1` | eden_append_conflict | The Quill of Hydrargyrum, NotOrdinaryTofu / しがらき旭 | strip `groupalpha`; boost audio (`-14.1`) |
| 57 | `single` | `routing` | **Routing** — かめりあ | FTR `9.5` (799) | `0` | default side | さろ / - | audio `.wav` perlu dikonversi; jacket hanya `193×194`; `zero_arc_at` ×1 |
| 58 | `single` | `whydunit` | **Whydunit** — xi | BYD `9.3` (665) | `1` | custom `whydunit` | AuRousKiNN / - | perlu dummy `0/1/2`; `12×` BPM negatif; boost audio (`-15.1`) |
| 59 | `single` | `minplus` | **-+** — daisan | FTR `10.3` (936) | `1` | custom `arcana-eden-simple` | beane / - | `zero_arc_at` ×1 |
| 60 | `single` | `butterflyeffect` | **Butterfly Effect** — sky_delta | FTR `8.5` (871) | `0` | rei | huutinh582 / はみ |  |
| 61 | `single` | `paradiseii` | **Paradise II** — Sound Souler | BYD `9.3` (716) | `2` | musedash_light | huutinh582 / - |  |
| 62 | `single` | `heavensgateway` | **Heaven's Gateway [feat. Persian Groovies]** — Kobaryo | FTR `9.6` (1340) | `1` | yugamu | huutinh582 & Dikea / ﾒﾄ |  |
| 63 | `single` | `xlo` | **Xlø** — sasakure.UK | BYD `11.3` (1348) | `2` | perlu dipilih (CC ≥ 11) | huutinh582 -VS- floofer++ / - | `2.aff` kosong diabaikan; BPM ekstrem perlu diperiksa |
| 64 | `single` | `limbo` | **LIMBO** — Mori† | FTR `11.5` (1768) | `1` | perlu dipilih (CC ≥ 11) | huutinh582 vs 3chu / Truncate & PT & HC Artworks |  |
| 65 | `single` | `dynamism` | **Dynamism** — Error Signal | PRS `8.5` (1041), FTR `10.5` (1337) | `2` | default side | narkissa + aktayl / usi | strip `groupalpha`; jacket `2145×2145`; `zero_arc_at` ×25 |
| 66 | `single` | `superbia` | **Superbia** — Team Grimoire | FTR `11.2` (1815) | `1` | custom `bg.jpg` | Narkissa / おぐち | strip `groupalpha`; `zero_arc_at` ×30 |
| 67 | `single` | `heavyweight` | **Heavy Weight** — Lindsey Stirling | FTR `9.9` (1283) | `1` | observer_conflict | new5 / - | durasi `4:18` |
| 68 | `single` | `glacierspoetry` | **glacier's poetry** — VeetaCrush & ProjectG | FTR `9.4` (1200) | `0` | nijuusei2_light | nihilego / linglvz |  |
| 69 | `single` | `stardustexplorer` | **Stardust Explorer** — Kooridori | FTR `10.7` (1148) | `0` | default side | pro banana / Arishima_ | bukan Stardust:RAY; `zero_arc_at` ×1 |
| 70 | `single` | `subwaysurfers` | **Subway Surfers** — SYBO/Rafael Dragneel | FTR `7.0` (149) | `0` | default side | pro banana / - | chart lelucon, `26 s`, audio dari game lain; opsional; boost audio (`-18.6`); preview dibuat ulang |
| 71 | `single` | `aiforteescape` | **A.I.** — Forte Escape | PST `1.5` (165), PRS `6.5` (677), FTR `10.2` (1038) | `0` | custom `wacca_light_simple` (sudah ada di server) | PROGUY / Kinys | `zero_arc_at` ×6 |
| 72 | `single` | `hanakagerou` | **華陽炎-Hana Kagerou-** — 源屋 feat.Kuroa* | PST `4.0` (473), PRS `8.0` (662), FTR `10.0` (877) | `0` | default side | PROGUY / upfordead |  |
| 73 | `single` | `jumpsyrufit` | **Jump!** — Syrufit feat.綾倉盟 / 市松椿 | PST `4.0` (366), PRS `7.0` (536), FTR `9.1` (703), BYD `10.9` (972) | `0` | default side | PROGUY / Duca / SoU (Otographic Music) | id `jump` sudah dipakai lagu lain (Rasmus Faber) |
| 74 | `single` | `mammon` | **MaMMoN** — ゆゆうた | FTR `10.7` (1000) | `0` | mirai_light | zeronl & huutinh582 / - | preview dibuat ulang |

- `default side`: arsip tidak membawa BG, dipakai BG bawaan sesuai `side`.
- Nama BG tanpa kata `custom` berarti bawaan APK. BG `custom` disalin ke folder lagu.
- Lagu yang tidak punya PST/PRS diberi dummy tanpa rating.
- Skenario Lua / `.sc.json` ArcCreate tidak didukung client, jadi efek visualnya hilang.

### 4D. Pertanyaan saat pemetaan (sudah dijawab, lihat § 4E)

1. **Stardust:RAY.** Sudah dicari lewat nama, metadata, dan audio di `85` arsip: tidak ada. Yang namanya mirip hanya `Stardust Explorer` (Kooridori), lagu lain. Di server sekarang: FTR `10.3` dan ETR `10.9` (recharge & Archtoz).
2. **Constant** `НУМЛ` (`Neo.hymn`, level `10+`). `danceroftheend` BYD dari gelombang 1 juga masih menunggu.
3. **Artificial Identity:** usulan FTR `10.5` dan BYD `10.7`. Cocok?
4. **Ladymade Star:** arsip hanya berisi chart fan, dengan constant yang beda dari resmi (PRS `7.5` vs `6.5`, FTR `9.4` vs `8.4`). Chart resmi `0/1/2` dan ETR tidak disertakan. Masuk `djmax` dengan chart fan, atau tunggu chart resminya?
5. **Pack `jl`:** `rip` dan `thatband` ikut dipindah?
6. **BG** `LIMBO` (`11.5`, side conflict) dan `Xlø` (`11.3`, side colorless): arsipnya tidak membawa BG.
7. **Subway Surfers:** chart lelucon `26` detik. Diimpor atau dilewati?

### 4E. Keputusan & hasil impor gelombang 2

Skrip: `ArcaeaServerFork/tools/execute_import_batch17_wave2.py`; baris database: `ArcaeaServerFork/tools/apply_batch17_db.py` (kedua gelombang).

**Pack**

- `jl` (Jettisoned Love) **dibangkitkan**: harga `500` memories, posisi setelah `kurumi`, banner `database/songs/select_jl.png`. Isi `5` lagu: `414perspeed`, `revelation`, `thechariot`, ditambah `rip` dan `thatband` yang dipindah dari `single`. Baris `purchase` satuan `rip`/`thatband` dihapus.
- `djmax` **tidak** dibangkitkan: `ladymadestar` masuk `single`.
- `hololive` dan `virtualsingers` sekarang masing-masing `16` lagu, harga tetap `1400`.

**Merge**

| Lagu | Hasil |
|---|---|
| `stardustray` | FTR `10.3` (tetap), BYD `10.9` (ETR lama dipindah), **ETR `10.9`** (chart baru 狼拳, audio `4.ogg`) |
| `ordirehv` | BYD `10.9` (Nikro), audio `3.ogg`, jacket BYD sendiri |
| `achromaticcity` | BYD `11.2` (c2ph), audio `3.ogg`; BG lagu diganti ke custom `achrocity_bg` (tanpa `bg_inverse`) |
| `memoryatangelslanding` | FTR `9.6` (Ph4ntom) memakai audio dari arsip sebagai `base.ogg`; audio server lama jadi `3.ogg` untuk BYD `10.6` (FTR tidak bisa diberi `audioOverride`) |

**Constant & slot yang berbeda dari usulan § 4C**

- `artificialidentity`: FTR `10.5`, **ETR** `10.7` (bukan BYD).
- `hymn` FTR `10.8`; `subwaysurfers` FTR `7.4`; `danceroftheend` BYD `12.0`.

**BG**

- `virtualsingers`: `virtualsingers_light` / `virtualsingers_conflict` sesuai `side`.
- `xlo`: `eden_boss` (BG `Abstruse Dilemma`). `limbo` dan `heavyweight`: `observer_conflict` / `observer_light`.
- Lagu tanpa BG: dipilih deterministik (hash id) dari `nijuusei2`, `single`, `single2`, `mirai` sesuai `side`; `side 2` memakai `arccreate_base_colorless`. BG yang punya pasangan `_light`/`_conflict` selalu diisi sebagai `bg` + `bg_inverse`.
- Hasil: `revelation`, `strongheart`, `randomaccessemotions`, `routing`, `glacierspoetry`, `stardustexplorer`, `subwaysurfers`, `jumpsyrufit` → `nijuusei2`; `mejirushi`, `hestia` → `single`; `digitaleternity` → `mirai`; `dynamism` → `arccreate_base_colorless`.
- `ladymadestar` memakai `wacca_light_simple` (bawaan arsip), jacket dasar diambil dari APK (`dl_ladymadestar`).

**Perubahan pada chart**

- `--fix` per lagu membuang scenecontrol ArcCreate (`singleLine`, `easeX/easeY/rotateZ`, `groupalpha`), menormalkan header `timinggroup`, memperpanjang arc `0 ms` jadi `1 ms`, dan membuang arctap kembar: `achromaticcity` BYD `1273` -> `1272`, `jumpsyrufit` BYD `972` -> `963`, `ladymadestar` ETR `740` -> `739`.
- `jumpsyrufit` PST: `enwidencamera` dengan durasi kosong diisi `1.00` (durasi `0` berisiko 0/0).
- `ladymadestar` ETR: `camera(-3700,…,3000)` (zoom yang selesai sebelum chart mulai) diganti `camera(0,…,1)` dengan posisi akhir yang sama.
- Dua perbaikan manual itu tercatat di `CHART_FIXES` di skrip impor, jadi ikut terulang kalau impor dijalankan ulang.
- BPM `16000000` di `xlo` hanya segmen `1 ms` di antara arc, tidak tumpang tindih dengan note panjang: tidak di-clamp.
- Charter `deadeye` ditulis `MitakeCocoa` (metadata arsip hanya "ArcCreate").

**Tidak diimpor:** `Ph4ntom.Fireflys_Resentment` (sama dengan chart server), `c2ph.drama` (arsip rusak).

**Belum selesai**

1. `patch_arcaea.py` perlu menyertakan `select_jl.png` di daftar banner pack; bump versi ke `v2.9.0` dan build APK.
2. Ukuran APK makin jauh di atas `2 GiB` (jacket, preview, dan BG custom baru).
3. Pemain yang dulu membeli `rip`/`thatband` satuan kehilangan akses sampai memiliki pack `jl` (`6` kepemilikan di DB lokal).
4. **VPS:** upload `database/songs` (termasuk `select_jl.png`), lalu `python tools/apply_batch17_db.py --move-scores` (sekarang juga memindahkan skor `stardustray` ETR -> BYD) dan `python tools/recalculate_ratings.py`.
