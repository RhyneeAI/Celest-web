# Inventaris Chart dengan Gimmick Custom & Event Kamera/Enwiden

Dokumen ini dibuat otomatis dari pemindaian silang seluruh chart server (`ArcaeaServerFork/database/songs/`) dan file sumber asli di `/media/luhung/DATA/Chart` (mengabaikan `.project_backup` dan `Autosave`).
Tujuannya agar pengecekan chart bermasalah, eksperimen RE, maupun perbaikan gimmick bisa langsung difokuskan ke file chart aslinya.

### Ringkasan Cepat
- **Tabel 1 — `scenecontrol(...)` Custom / Non-Native (dari sumber asli)**: **113 file `.aff`**
- **Tabel 2 — Chart Server dengan `camera(...)` / `enwiden*` / Keduanya**:
  - `camera(...)` saja: **24 chart**
  - `enwiden*` saja: **61 chart**
  - **Keduanya (`camera(...)` + `enwiden*`)**: **14 chart**

> **Aturan Normalisasi Warna Arc (`> 3`)**: Pada Arcaea native, `0` = blue, `1` = red, `2` = green, `3` = grey/black. Nilai `> 3` **wajib dipetakan ke `3` (grey)** — bukan `2` (green). *(Bug lama di `tools/fix_charts.py:662` sebelumnya memetakan `> 3` ke `2` dan sudah diperbaiki ke `3`.)*

---

## Tabel 1: Chart Sumber dengan `scenecontrol(...)` Custom / Non-Native

| # | File Chart Sumber (`/media/luhung/DATA/Chart/...`) | Command Non-Native & Jumlah |
| :---: | :--- | :--- |
| 1 | `1batch1/77 Chemist.LostRequiem/LostRequiem.arcpkg/3.aff` | `charterswitch` ×17, `groupalpha` ×7, `anglemoving` ×4, `intro` ×3, `setdiff` ×2, `changeinfo` ×2, `setangle` ×2 |
| 2 | `1batch1/aegleseekerpurview/2.aff` | `groupalpha` ×58 |
| 3 | `1batch1/akasha/akasha/4.aff` | `groupalpha` ×13 |
| 4 | `1batch1/artemiguration/2.aff` | `groupalpha` ×8 |
| 5 | `1batch1/artemiguration/3.aff` | `groupalpha` ×4 |
| 6 | `1batch1/flay/3.aff` | `groupalpha` ×4 |
| 7 | `1batch1/lostrequiem/lostrequiem/2.aff` | `groupalpha` ×50 |
| 8 | `1batch1/mayhem/mayhem/2.aff` | `bgcreate` ×5, `bgsetlayer` ×5, `bgshow` ×5 |
| 9 | `1batch1/memoria/Memoria/2.aff` | `groupalpha` ×3, `bgshow` ×2, `changetrackskin` ×2, `bgcreate` ×1, `bgsetlayer` ×1, `disableui` ×1, `enableui` ×1 |
| 10 | `1batch1/mixxion/mixxion/3.aff` | `groupalpha` ×5 |
| 11 | `1batch1/pasyattocheese/2.aff` | `groupalpha` ×64 |
| 12 | `1batch1/petrichor/0.aff` | `groupalpha` ×2 |
| 13 | `1batch1/petrichor/3.aff` | `groupalpha` ×10 |
| 14 | `1batch1/recollectlines/recollectlines/2.aff` | `groupalpha` ×2 |
| 15 | `1batch1/somioncernullset/SomniomancerNullSet/3.aff` | `bgshow` ×7, `bgcreate` ×4, `bgsetlayer` ×3, `hudalpha` ×2 |
| 16 | `1batch1/veil/3.aff` | `groupalpha` ×14 |
| 17 | `1batch1/walpurugisnachT/4.aff` | `groupalpha` ×1 |
| 18 | `1batch1/walpurugisnachT/Syarmony.WalpurgisnachT/WalpurgisnachT/4.aff` | `groupalpha` ×1 |
| 19 | `1batch1/xhronoxapsule/xhronoxapsule/nostalgia.aff` | `bgshow` ×22, `bgcreate` ×12, `bgsetlayer` ×12, `char_enable` ×6, `char_create` ×5, `char_setting` ×5, `groupalpha` ×3, `char_disable` ×3 *(+2 lainnya)* |
| 20 | `1batch1/xhronoxapsule/xhronoxapsule/time.aff` | `bgshow` ×21, `bgcreate` ×11, `bgsetlayer` ×11, `char_enable` ×6, `char_create` ×5, `char_setting` ×5, `char_disable` ×3, `disableui` ×1 *(+1 lainnya)* |
| 21 | `1batch10/Kiitsusha.ViyellasMalice/ViyellasMalice/4.aff` | `groupalpha` ×1 |
| 22 | `1batch10/LightPlay.MARENOL/MARENOL/2.aff` | `groupalpha` ×141 |
| 23 | `1batch10/RainyuU.Immaculate/Immaculate/2.aff` | `groupalpha` ×16, `bgshow` ×13, `bgcreate` ×9, `bloom` ×8, `trackskindisplay` ×8, `bgsetlayer` ×4, `disableui` ×3, `setdiff` ×3 *(+7 lainnya)* |
| 24 | `1batch10/cats.immaculate/immaculate/3.aff` | `groupalpha` ×17 |
| 25 | `1batch10/n1d.christmasnante/christmasnante/2.aff` | `groupalpha` ×6 |
| 26 | `1batch11/RainyuU.LatentDuality/LatentDuality/3.aff` | `groupalpha` ×1 |
| 27 | `1batch11/RainyuU.MysticLightQuest/MysticLightQuest/2.aff` | `groupalpha` ×18, `chromatic` ×12, `bloom` ×4, `colorgrade` ×4 |
| 28 | `1batch12/Galaxy Collapse/galaxycollapse/3.aff` | `setdiff` ×70, `chromaticaberration` ×29, `intro` ×11, `changeinfo` ×2, `bg` ×2, `fxhit` ×1, `lensdistortion` ×1 |
| 29 | `1batch12/Jotar069.memoire/memoire/2.aff` | `fxhit` ×9, `intro` ×2 |
| 30 | `1batch12/Nbatam4.Cold_Sea/Cold_Sea/3.aff` | `groupalpha` ×1 |
| 31 | `1batch12/mitsunemuko.greycity/greycity/2.aff` | `bgshow` ×5, `bghide` ×4, `bgcreate` ×2, `bgsetlayer` ×2 |
| 32 | `1batch12/mope.destruction_321/destruction 3,2,1/3.aff` | `groupalpha` ×121 |
| 33 | `1batch12/mope.destruction_321/destruction 3,2,1/狂.aff` | `groupalpha` ×121 |
| 34 | `1batch12/mope.destruction_321/destruction 3,2,1/蔵.aff` | `groupalpha` ×121 |
| 35 | `1batch12/noitacretla.supernova/supernova/2.aff` | `groupalpha` ×9 |
| 36 | `1batch12/noitacretla.supernova/supernova/3.aff` | `groupalpha` ×8 |
| 37 | `1batch14/ACC6.AssthetikTone/AssthetikTone/2.aff` | `groupalpha` ×86 |
| 38 | `1batch14/ArcFridge.MiLie_ExtraLite/MiLie_ExtraLite/ultimatekani.aff` | `groupalpha` ×32, `group` ×4, `translategroup` ×2, `realresizegroup` ×1 |
| 39 | `1batch14/RayClust.Androgynos/Androgynos/2.aff` | `bgshow` ×30, `bgcreate` ×4, `bgsetlayer` ×4 |
| 40 | `1batch14/RedlixHD.snooze/snooze/2.aff` | `groupalpha` ×12, `posteffect` ×2, `changetrackskin` ×2 |
| 41 | `1batch14/rayclustyuvx.rocketlantern/rocketlantern/2.aff` | `groupalpha` ×38, `diffbgcolor` ×5, `difftext` ×1 |
| 42 | `1batch15/Artemis.SeiyaSanka/SeiyaSanka/4.aff` | `groupalpha` ×10 |
| 43 | `1batch15/Zenth.WHITENIGHT/WHITENIGHT/4.aff` | `groupalpha` ×25 |
| 44 | `1batch15/ZydeKun.villainvirus/villainvirus/4.aff` | `angle` ×75, `laneshift_addkey` ×48, `intro` ×8, `groupalpha` ×5, `shaky` ×4, `error` ×3, `lanesplit` ×3, `movegroup` ×3 *(+10 lainnya)* |
| 45 | `1batch16/Afterglow.IrradiantAfterglow/DevilsWhispering/2.aff` | `groupalpha` ×3 |
| 46 | `1batch16/Afterglow.IrradiantAfterglow/Tsukuyomi/2.aff` | `groupalpha` ×6 |
| 47 | `1batch16/milthm曲包最终版/Contrasty Angeles/3.aff` | `groupalpha` ×2 |
| 48 | `1batch16/milthm曲包最终版/brokenconviction/3.aff` | `groupalpha` ×1 |
| 49 | `1batch16/milthm曲包最终版/hypermemories/2.aff` | `groupalpha` ×18 |
| 50 | `1batch2/BlueberryTrain[Ftr9.8].Syarmony/Syarmony/2.aff` | `groupalpha` ×1 |
| 51 | `1batch2/Harsyamony.Unravelling/Unravelling/2.aff` | `setsonginfo` ×66, `bloom` ×6, `hideui` ×5, `vignette` ×2 |
| 52 | `1batch2/James.unwelcomeMRM/unwelcomeMRM/2.aff` | `bloom` ×3, `vignette` ×2, `lpm` ×1 |
| 53 | `1batch2/James.unwelcomeMRM/unwelcomeMRM/2lpm.aff` | `bloom` ×3, `vignette` ×2, `lpm` ×1 |
| 54 | `1batch2/Ray.Syarmony/Syarmony/4.aff` | `groupalpha` ×6 |
| 55 | `1batch2/TefrishSan.merikuriaf/merikuriaf/3.aff` | `pausealpha` ×4, `vignette` ×2, `setdiff` ×2, `changetrackskin` ×2, `bgcreate` ×1, `combochange` ×1, `bgalpha` ×1, `singlechange` ×1 *(+2 lainnya)* |
| 56 | `1batch2/mope.mopemope/mopemope/2.aff` | `groupalpha` ×38, `setdiff` ×18, `changeinfo` ×18, `changetrackskin` ×16, `bgshow` ×16, `bgcreate` ×1, `bgsetlayer` ×1 |
| 57 | `1batch2/mope.technopolis2085/technopolis2085/3.aff` | `groupalpha` ×50 |
| 58 | `1batch2/n1d.amara/amara/2.aff` | `groupalpha` ×37, `difficultycolor` ×5 |
| 59 | `1batch2/redalt.merikurilostinthesnowstorm/merikurilostinthesnowstorm/2.aff` | `groupalpha` ×1 |
| 60 | `1batch3/Aki.VengeanceOfTheV/3.aff` | `groupalpha` ×10 |
| 61 | `1batch3/Element10.AimlessDrifting11HD/0.aff` | `bgalpha` ×56, `lyrics` ×7, `bgcreate` ×5, `bgsetlayer` ×5, `combochange` ×1, `pausealpha` ×1, `comboalpha` ×1, `star` ×1 |
| 62 | `1batch3/Element10.AimlessDrifting11HD/1.aff` | `bgalpha` ×56, `lyrics` ×7, `bgcreate` ×5, `bgsetlayer` ×5, `combochange` ×1, `pausealpha` ×1, `comboalpha` ×1, `star` ×1 |
| 63 | `1batch3/Element10.AimlessDrifting11HD/2.aff` | `bgalpha` ×56, `lyrics` ×7, `bgcreate` ×5, `bgsetlayer` ×5, `star` ×3, `comboalpha` ×2, `groupalpha` ×1, `combochange` ×1 *(+1 lainnya)* |
| 64 | `1batch3/RainyuU.VengeanceOfTheV/VengeanceOfTheV/3.aff` | `groupalpha` ×10 |
| 65 | `1batch3/YOUNITHM/2.aff` | `groupalpha` ×106 |
| 66 | `1batch4/ZydeKun.heavensrain/2.aff` | `groupalpha` ×1 |
| 67 | `1batch4/james.kurukuru/kurukuru/kuruing.aff` | `groupalpha` ×2 |
| 68 | `1batch4/wACCT.WACCA ULTRA DREAM MEGAMIX/2.aff` | `groupalpha` ×37 |
| 69 | `1batch5/Quill.Marigold/Marigold/2.aff` | `groupalpha` ×2 |
| 70 | `1batch5/dc.eltaw2/eltaw2/2.aff` | `groupalpha` ×8 |
| 71 | `1batch5/imrich.solarorbitNERFED/4.aff` | `groupalpha` ×25 |
| 72 | `1batch6/notofu.tsunagite/tsunagite/2.aff` | `groupalpha` ×3 |
| 73 | `1batch6/notordtofu.chuten(nerfed)/chutenerfdasfas/2.aff` | `groupalpha` ×12 |
| 74 | `1batch6/notordtofu.dddeathmatch/dddeathmatch/3.aff` | `groupalpha` ×1 |
| 75 | `1batch6/notordtofu.hiasobi/hiasobi/3.aff` | `groupalpha` ×25 |
| 76 | `1batch6/notordtofu.hiasobi/hiasobi/33.aff` | `groupalpha` ×25 |
| 77 | `1batch6/notordtofu.kakuriyo/Kakuriyo/2.aff` | `groupalpha` ×1 |
| 78 | `1batch7/KikoSpes.ArcCreateXCHUNITHM/AyunaKiko.Makear/2.aff` | `groupalpha` ×3 |
| 79 | `1batch7/KikoSpes.ArcCreateXCHUNITHM/AyunaKiko.Makear/4.aff` | `groupalpha` ×3 |
| 80 | `1batch7/LoneWolf.Message/2.aff` | `red` ×22, `vignette` ×6, `CG` ×4, `black` ×3, `bloom` ×2, `shaky` ×1, `groupalpha` ×1 |
| 81 | `1batch7/LoneWolf.Message/3.aff` | `Chromatic` ×29, `red` ×17, `vignette` ×15, `bloom` ×4, `vig` ×4, `CG` ×4, `black` ×4, `Grain` ×3 *(+1 lainnya)* |
| 82 | `1batch7/LoneWolf.ハテ/3.aff` | `groupalpha` ×7, `black` ×3 |
| 83 | `1batch7/Quill.ShukuseiShinpan/2.aff` | `groupalpha` ×8 |
| 84 | `1batch7/kajen.dreamland11th/2.aff` | `groupalpha` ×45, `disableui` ×2, `enableui` ×2 |
| 85 | `1batch7/kajen.dreamland11th/endofarcae.aff` | `groupalpha` ×11 |
| 86 | `1batch7/narkissa.apocalypseray/3.aff` | `groupalpha` ×1 |
| 87 | `1batch7/narkissa.rebellion/2.aff` | `groupalpha` ×13 |
| 88 | `1batch7/trisit2.ultimatefate/2.aff` | `groupalpha` ×6 |
| 89 | `1batch8/Amorta.MaleficentKismet/Amorta.Avenoir/3.aff` | `changeinfo` ×8, `trackskindisplay` ×8, `setdiff` ×6, `plink` ×5, `comboalpha` ×4, `bgshow` ×4, `scoreglitch` ×3, `glitchline` ×3 *(+8 lainnya)* |
| 90 | `1batch8/Amorta.MaleficentKismet/Amorta.GATEWAYIV/2.aff` | `groupalpha` ×37 |
| 91 | `1batch8/Amorta.MaleficentKismet/Amorta.MirrorParticleDispersion/3.aff` | `comboalpha` ×6, `fx` ×5, `disableui` ×2, `enableui` ×2, `combochange` ×2, `bgcreate` ×1 |
| 92 | `1batch8/Amorta.MaleficentKismet/Amorta.ScatterShatter/2.aff` | `groupalpha` ×5 |
| 93 | `1batch8/Amorta.MaleficentKismet/Amorta.prey/3.aff` | `groupalpha` ×21 |
| 94 | `1batch8/Arcthesia.SplatteredVirtue/cutter/2.aff` | `bgshow` ×2, `changetrackskin` ×2, `trackskindisplay` ×1, `bgcreate` ×1, `bgsetlayer` ×1 |
| 95 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/0.aff` | `groupalpha` ×2 |
| 96 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/1.aff` | `groupalpha` ×2 |
| 97 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/2.aff` | `groupalpha` ×2 |
| 98 | `1batch8/Counter Clockwise/FINAL PHASE (DELAY EDIT)/3.aff` | `groupalpha` ×2 |
| 99 | `1batch8/Counter Clockwise/HEIR/0.aff` | `groupalpha` ×630 |
| 100 | `1batch8/Counter Clockwise/HEIR/1.aff` | `groupalpha` ×634 |
| 101 | `1batch8/Counter Clockwise/HEIR/2.aff` | `groupalpha` ×634 |
| 102 | `1batch8/Counter Clockwise/HEIR/3.aff` | `groupalpha` ×634 |
| 103 | `1batch8/KikoSpes.ArcCreatexLiminality/AyunaKiko.nightparadeofonehundreddemons/2.aff` | `groupalpha` ×9 |
| 104 | `1batch8/KikoSpes.ArcCreatexLiminality/AyunaKiko.nightparadeofonehundreddemons/3.aff` | `groupalpha` ×9 |
| 105 | `1batch8/KikoSpes.Kiko's1YearAnniversary/KikoSpes.WaveandConquer/4.aff` | `groupalpha` ×26 |
| 106 | `1batch8/KikoSpes.Kiko's1YearAnniversary/KikoSpes.azureiris/2.aff` | `groupalpha` ×33 |
| 107 | `1batch8/KikoSpes.Kiko's1YearAnniversary/KikoSpes.azureiris/4.aff` | `groupalpha` ×33 |
| 108 | `1chart9/Arcanahikari.Rei/Rei/3ori.aff` | `chroma` ×37, `glitch` ×10, `hudalpha` ×9, `star_create` ×5, `bgshow` ×5, `bgcreate` ×3, `changeinfo` ×2, `jacket` ×2 *(+4 lainnya)* |
| 109 | `1chart9/Arcanahikari.sakutorei/sakutorei/3.aff` | `chroma` ×101, `glitch` ×13, `hudalpha` ×9, `star_create` ×5, `bgshow` ×5, `changeinfo` ×4, `vignette` ×4, `bgcreate` ×3 *(+4 lainnya)* |
| 110 | `1chart9/Pluncks.Observatory/Observatory/4.aff` | `groupalpha` ×40 |
| 111 | `1chart9/knight.observatory/observatory/2.aff` | `groupalpha` ×2 |
| 112 | `1chart9/wersovia.heptagramme/heptagramme/2.aff` | `groupalpha` ×36 |
| 113 | `1chart9/wersoviaaltf4.thrinospygmalion/thrinospygmalion/3.aff` | `groupalpha` ×1118, `fxhitlinear` ×56, `fxrepeat` ×15, `fxhit` ×3, `fxhitsidechain` ×1, `fxhitrise` ×1 |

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
