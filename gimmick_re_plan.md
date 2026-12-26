# Draft R&D Plan: Native ArcCreate Gimmick Porting via `AffParser` (`Arcaea 7.1.0c`)

## 1. Can the Current Model Handle This?
**Yes — incrementally**, especially when paired with the existing disassembly + Unicorn ARM64 + Waydroid loop.
What Bilibili/CN modders ship for "native ArcCreate gimmicks in Arcaea" generally falls into **3 architectural patterns** (in ascending effort):

1. **AffParser Extension + Lightweight SceneControl Dispatcher** (camera shake, overlay images/text, shaders, post-processing, track tint/alpha).
2. **Per-`TimingGroup` Transform Injection** (`movegroup`, `notemove`, `groupalpha`, dynamic scale/skew without touching touch hitboxes for `noinput` groups).
3. **Full Lane-Split / Fake-Track Renderer** (`lanesplit`, `laneshift_addkey` — replacing the monolithic track mesh with 4 independent scrolling quads + synchronized note & hitbox X-offsets).

A stronger/longer-reasoning model mainly helps during **Phase 3 (multi-function 3D mesh/projection math)** to reduce trial-and-error, not because the current model cannot reverse-engineer the binary. With small, verifiable milestones and Unicorn tests per hook, **Phases 0–2 are well within current capability**.

---

## 2. Local `.lua` & `bgchange` Reference Corpus & Priority Data
All references are deduplicated cleanly under `ArcaeaServerFork/docs/re_scenecontrol_refs/`:
- **Deduplicated flat `.lua` scripts (SHA-256)**: `lua/` — **`190` unique `.lua` files** *(from `256` total, `569.8 KB`)*. **Committed to the private `Celest-server` repo** (`193` files after Batch 17 added `3`). They are third-party charter scripts with no license: keep them out of any public repo or release. The tracked index is [`lua_manifest.json`](lua_manifest.json) (hash, original name, commands defined, source song); regenerate with `python tools/build_lua_manifest.py --source /media/luhung/DATA/Chart` to record full source paths.
- **Full `Scenecontrol/` image+lua assets (`bgchange` songs only)**: [`bgchange_assets/`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets) — **`16` songs / `213` files** (`56.22 MB`).
- Full inventory & grouped command table: [CUSTOM_GIMMICK_CHARTS.md](file:///home/luhung/Documents/project/Celestl/CUSTOM_GIMMICK_CHARTS.md)

Top ROI custom commands found across the library (**`78` unique commands**):
1. **`groupalpha`** — **97 charts / 5,483 calls** *(built-in ArcCreate; highest single payoff!)*
2. **BG / Overlay Pack** (`bgcreate` ×18, `bgsetlayer` ×14, `bgshow` ×13, `bgalpha` ×4, `black` ×3, `changetrackskin` ×7)
3. **Post-FX / Shader Pack** (`vignette` ×8, `bloom` ×7, `chroma` ×2, `chromaticaberration` ×1, `lensdistortion` ×1, `glitch` ×2, `fxhit` ×4) — *reuses existing `Patch 58` shaders!*
4. **UI / HUD / Info Pack** (`setdiff` ×9, `changeinfo` ×9, `disableui` ×7, `enableui` ×7, `comboalpha` ×6, `combochange` ×6, `pausealpha` ×4, `rainbowdiff` ×4, `hudalpha` ×3, `lyrics` ×3, `jacket` ×3)
5. **High-Complexity Mesh/Transform** (`movegroup`, `shaky`, `lanesplit`, `laneshift_addkey`, `angle`)

---

## 3. Known Native Anchors (`libcocos2dcpp.so` `7.1.0c`)

**The `7.3.11` addresses are in [`docs/v73_lib_map`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/v73_lib_map/README.md).** The enum values, the dispatcher logic and the event parameter offsets are unchanged there.

**What can be done before the port (updated 26 Dec 2026).** Finding addresses and designing hooks: yes, on `7.3.11` directly.
Writing the patches: only after port stage 5 (`V73_PORT_PLAN.md`), because they need the new cave segment and a client that
already loads our charts.

| Phase | Mapped on `7.3.11` | Still missing |
| :--- | :--- | :--- |
| 0 Custom command channel | enum, loader gates, `init`, dispatcher | nothing known |
| 1 Camera and overlay effects | camera update, dispatcher call site, TriggerFactory (`0x00E01370`) | overlay/text helpers of Patch 58 |
| 2 `groupalpha` | the four note renderers and their opacity logic | the base opacity of hold and arc; reset on restart and seek |
| 2 Group move / rotate | event group index, group list (`LogicChart +0x50`) | where `anglex`/`angley` and note positions are applied |
| 3 Lane split | touch lane range, `TrackLayer` class | track mesh, divide lines, note X position |

**`groupalpha` design.** The event object already holds everything: time `+0x18`, group `+0x50`, duration in `p3` (`+0x68`),
alpha in `p4` (`+0x6C`). So it needs neither `.sc.json` nor a new parser: add one enum value, let the dispatcher store
`(start, target, t0, duration)` per group in `.bss`, and multiply in the four renderers. At 20 bytes per group, 512 groups take
10 KB; `V73_CAVE_PLAN.md` reserves 88 KB for new state and 48 KB for gimmick code. `celest-audit --fix` must then stop stripping `groupalpha`.

| Subsystem | Verified Address / Hook | Notes |
| :--- | :--- | :--- |
| SceneControl name → enum | `0x0184B9B4` (`0x0184BA20..0x0184BB5C`) | Currently maps `redline`..`enwidenlanes` (`1..6`). |
| SceneControl loader gate | `0x00862170`, `0x00862620`, `0x00862924`, `0x00862A28` | Non-AF charts allow `hidegroup` (4), `enwidencamera` (5), `enwidenlanes` (6). |
| SceneControl struct (`0x70B`) | `SceneControl::init` @ `0x00A18164` | `+0x64` type, `+0x68` float `p3`, `+0x6c` int `p4`; vtable `0x01B28700`. |
| SceneControl runtime dispatcher | `0x00E124A4` (`0x00E124D8..0x00E12554`) | Called from `0x00A46020` when `now > event.t`. |
| `enwidencamera` / `enwidenlanes` | `0x00D5CCB4`, `0x008A1C0C..0x008A1D48` | Fully independent fields (`+0x54..0x64` vs `+0x68..0x74`). |
| `camera(...)` unlock (Patch 36) | `0x00861E98`, `0x00B40EF8`, `0x010FBF00`, `0x01A56428` | Already active on charts with `camera(...)` events. |
| Camera update | `0x00B40EC0` | Reads `camera_events`, does **not** read `cam_scale` (`+0x60`). |
| Touch hitbox lane mapping | `0x01A56428..0x01A56640` | Gates lanes `0`/`5` on `cam_scale > 1.0 && lane_prog > 0.0`. |
| Post-processing & overlay cave | `Patch 58` @ `0x01C05000+` | Already supports shaders, vignette, glitch, bloom, `ui::Text` overlays. |

---

## 4. Staged Prototyping Roadmap

### Phase 0 — Parser Grammar & Safe Custom Command Channel *(Low Risk)*
**Goal**: Allow custom `scenecontrol(...)` commands inside `.aff` without crashing `AffParser` or tripping `ChartLoadError`.
- Hook `0x0184B9B4` to recognize a small allowlist of new enum IDs (`>= 7`), **or** overload a namespaced `scenecontrol(t, <cmd>, p3, p4)` format with strict numeric arguments so existing `parseSceneControl` needs zero heap/string-vector layout changes.
- Verify:
  - Unknown commands still fail cleanly or no-op safely in `celest-audit`.
  - Unicorn ARM64 test for enum mapping (`1..6` vanilla preserved + `7+` custom).
  - Existing official & fanmade charts load unchanged.

### Phase 1 — Global Visual / Camera Gimmicks via `AffParser` *(Low–Medium Risk)*
**Goal**: Reproduce `shaky`, `bg_darken`, `error1..4`, `freezescreen`, `endkill`, `spinworld`, `rotateramp`.
- Wire enum `7+` inside `0x00E124D8` to a lightweight state table in BSS (active timer, duration, intensity, mode) consumed inside `Patch 58`'s per-frame shader/overlay tick.
- `shaky` / `rotateramp`: add transient offset to camera transform after `0x00B40EC0` without corrupting persistent `camera(...)` state.
- `bg_darken` / `error` / `endkill`: reuse the verified `Sprite` + `setGlobalZOrder` overlay pattern from `dw_text_create()`.
- **Exit gate**: `villainvirus` `intro`, `err`, `shaky`, and `endkiller` moments playable end-to-end with zero Scudo OOM / NaN / `Autoplay` regressions.

### Phase 2 — Per-`TimingGroup` Transform & Alpha (`movegroup`, `notemove`, `groupalpha`) *(Medium Risk)*
**Goal**: Move or fade individual `TimingGroup`s from `.aff` events.
- Reverse-engineer the `TimingGroup` struct in `LogicChart` (offset for `noinput`, `fadingholds`, `anglex`, `angley`) and where `anglex`/`angley` matrices are applied to notes/holds/arcs.
- Start strictly with **`noinput` groups** first (zero hitbox impact!), storing `(dx, dy, dz, alpha)` per group ID in a small BSS array.
- Extend to playable groups **only after** visual offsets match projected touch coordinates on Waydroid.
- **Exit gate**: Test chart with 2 groups moving independently + stable 60 FPS + accurate `Autoplay` and manual touch.

### Phase 3 — True `lanesplit` / `laneshift_addkey` Prototype *(High Risk — Separate Branch)*
**Goal**: Evaluate feasibility of `666.lua`-style 4-lane splitting natively.
1. Locate the track mesh renderer & UV scroll state (`0x008A1E60..0x008A1F14` neighborhood) and `criticalLine1..4` / `divideLine12/23` child nodes.
2. Prototype a **4-channel offset table** (`lane_dx[0..5]`, `lane_alpha[0..5]`) driven by simple linear/cubic keyframe events (`laneshift`).
3. Hide the monolithic vanilla track quad **only when** `any(abs(lane_dx[i]) > 0.001)`, rendering 4 cloned track strips with matching texture UVs.
4. Inject `lane_dx[lane]` into:
   - Tap / Hold / Arc / Flick vertex X-position,
   - Critical line / divide line X-position,
   - Touch hitbox lane lookup (`0x01A56428..0x01A565B0`).
5. **Kill-switch rule**: Keep Phase 3 on a **separate git branch** so `main` stays clean and easy to migrate to Arcaea `v7.2` (where UI/track layout offsets will change).

---

## 5. Recommended Testing Protocol Before Any Feature Lands
- **Unicorn ARM64 unit tests**: boundary cases (`dur == 0`, negative timestamps, enum `0..6` vanilla invariance, `lane_dx == 0` fast path).
- **Automated chart audit (`celest-audit`)**: add explicit feature flags in `tests/context.py` so custom commands pass only on opted-in charts.
- **Waydroid playtest matrix**: vanilla chart, `enwiden` + `camera` chart (`villainvirus`), `Autoplay` on/off, pause/resume/restart/seek safety (reset BSS state on every `TriggerFactory` entry `0x00A85640`).

## 6. Immediate Next Step (Low-Effort Win)
We are already on the separate branch **`feat/custom-sc-re`** in `ArcaeaServerFork`. Highest-ROI vertical slice to prototype first:
1. **Option A (Widest Impact — 97 charts)**: `groupalpha` inside Phase 0 + Phase 2 (starting with `noinput` groups).
2. **Option B (Fastest Visual Win — 18 charts)**: `bgcreate`/`bgsetlayer`/`bgshow` + `vignette`/`bloom`/`chroma`/`glitch` reusing `Patch 58` shaders & sprite overlay pattern from `dw_text_create()`.
3. Inspect the deduplicated reference scripts inside [`lua/`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/lua) and multi-BG assets in [`bgchange_assets/`](file:///home/luhung/Documents/project/Celestl/ArcaeaServerFork/docs/re_scenecontrol_refs/bgchange_assets) before designing each command's exact argument schema.

---

## 7. Batch 17 Gimmick Inventory (`v2.9.0`, imported 26 Dec 2026)
Batch 17 (both waves, `74` new songs + merges) brought more ArcCreate-only effects. On import, three things were lost: every `.sc.json` (ArcCreate's serialized scenecontrol graph, never copied to the song folder), Lua-defined `scenecontrol` commands, and `groupalpha` (both stripped by `celest-audit --fix`). Native commands (`hidegroup`, `trackdisplay`, `redline`, `enwidencamera`, `camera`, `noinput`/`angley` groups, negative BPM) were kept. The source archives stay in the local batch folder (`G:\Chart\1batch17`); the `3` new unique Batch 17 `.lua` files were added to `docs/re_scenecontrol_refs/lua/` (`init_41.lua` Revelation, `init_42.lua` The Chariot, `init_43.lua` 粛清マーチ; its `charter.lua` was already there as `charter_2.lua`). The `.sc.json` files are described in § 7D.

Counts are taken from the original archives, before `--fix`.

### A. Lost on import, by roadmap phase

| Song (slot) | Pack | Lost on import | Kept natively | Phase |
| :--- | :--- | :--- | :--- | :--- |
| `dre4m1n9` (FTR) | single | `groupalpha` ×37; `2.sc.json` 4 group controllers | 1 `noinput` group | 0 + 2 (Option A) |
| `dynamism` (FTR) | single | `groupalpha` ×24; `timinggroup` `name=`/`arcresolution` | — | 0 + 2 (Option A) |
| `bubbleattack` (FTR) | single | `groupalpha` ×13; `2.sc.json` 2 group controllers | 1 `noinput` group | 0 + 2 (Option A) |
| `tattoo` (FTR) | single | `groupalpha` ×6; `2.sc.json` 3 group controllers | 2 `noinput` groups | 0 + 2 (Option A) |
| `sugarlessgirl` (FTR) | single | `groupalpha` ×4; `2.sc.json` 1 group controller | — | 0 + 2 (Option A) |
| `superbia` (FTR) | single | `groupalpha` ×2; `arcresolution` | 1 `noinput` group | 0 + 2 (Option A) |
| `dyscontrolledgalaxy` (BYD) | single | `3.sc.json` 9 keyed group controllers | `hidegroup` ×36, 2 `noinput` groups | 2 |
| `lotuseater` (FTR) | virtualsingers | `.sc.json` 3 group controllers | `hidegroup` ×24, 1 `noinput` group | 2 |
| `heavyweight` (FTR) | single | `2.sc.json` 2 group controllers | `hidegroup` ×2, 2 `noinput` groups | 2 |
| `xlo` (BYD) | single | `3.sc.json` 1 group controller | `hidegroup` ×2 | 2 |
| `rgb` (FTR, official chart) | extend_2 | `2.sc.json` 1 group controller; `noconnection` group property | 1 `noinput` group | 2 |
| `thechariot` (FTR) | jl | Lua `init.lua`: `rotateZ` ×70, `easeX` ×6, `easeY` ×2 (one group); same graph in `2.sc.json` | `hidegroup` ×4 | 2 (group rotation) |
| `jumpsyrufit` (BYD) | single | `3.sc.json` `camera` + `skyinputline` controllers (uses `is16by9`) | `enwidencamera` ×85 | 1 |
| `revelation` (FTR) | jl | Lua `init.lua`: `singleLine` ×83 (`singlelinel`/`singleliner` controllers) | — | 3 (track / divide lines) |
| `ordirehv` (BYD) | kurumi | `2.sc.json` `track` + `extraL` controllers (20 product, 7 sum, 3 negate channels) | 10 BPM stops | 3 |
| `wavingwings` (BYD) | single | `3.sc.json` 5 group controllers + `track`/`extraL`/`extraR` | `trackdisplay` ×8, `hidegroup` ×19, 24 negative BPM | 2 + 3 |
| `whydunit` (BYD) | single | `3.sc.json` `track`/`extraL`/`extraR`/`edgeextraL` + 1 group controller | `redline` ×160, `hidegroup` ×30, `trackdisplay` ×1, 12 negative BPM | 3 |
| `cosmogyral` (FTR) | single | `2.sc.json` `screencanvas` + spritesheet sprite + `Saira` text overlay + `pause` | — | Option B (overlay) |
| `migihidari` (FTR) | virtualsingers | same overlay graph as `cosmogyral` (files of 6315 / 6314 B) | — | Option B (overlay) |
| `shukuseimarch` (FTR) | single | same overlay graph + 1 group controller; `charter.lua`/`init.lua` (no `addScenecontrol`) | `hidegroup` ×1, 1 `noinput` group | Option B (overlay) |

No visual effect lost: `wabisabilullaby` (`timinggroup` `name=` only) and `mejirushi` (`arcresolution` only).

### B. Native only (already works, no RE needed)
- `desultorysignals` ETR: `hidegroup` ×76, `trackdisplay` ×4, `angley` groups. Kept verbatim (`VERBATIM_ANOMALY_DIFFS`).
- `grabinschriftdergotter` BYD: `hidegroup` ×324, `109` `noinput` groups.
- `rgb` BYD: `hidegroup` ×163. `rushhour`: `hidegroup` ×12, 39 negative BPM. `fractureray` BYD: `hidegroup` ×8. `solitarydream` BYD: `hidegroup` ×6.
- `subwaysurfers`: `camera(...)` ×16. `ladymadestar` ETR: one `camera(...)` at `-3700 ms` moved to `t = 0` (same end state).

### D. `.sc.json` format (ArcCreate scenecontrol graph)
*Rewritten 26 Dec 2026 from ArcCreate's own serializer (commit `a00f94c`, GPL-3.0: use it as documentation, do not copy its code) and from every `.sc.json` in the chart library.*

ArcCreate saves a chart's scenecontrol state as `<diff>.sc.json` (sometimes `remote.sc.json`, or named after the song) next to the `.aff`. The game client never reads it and the importer does not copy it.

**It is the compiled result, so Lua never has to be run.** ArcCreate executes the built-in `.aff` commands and the chart's Lua, then stores the resulting controllers and channels. Checked on the library: all `48` packages that ship `.lua` also ship a `.sc.json`; `groupalpha` key times in the graph match the `.aff` in `90` of `90` charts, `hidegroup` in `155` of `156` (exception: `deicide` BYD).

Structure:
- A flat array of nodes `{"Type", "Properties"}`. Integers in controller and math-channel properties are indexes of other nodes; `null` means "not set".
- `tg.<N>` is timing group `N`, in `.aff` order (`0` = outside any `timinggroup`). Slots:

  | Slots | Content |
  | :--- | :--- |
  | `0`, `1` | parent, **active** (shown when `>= 0.5`; `hidegroup` ends up here) |
  | `2`, `3..11` | flag, then translation xyz, rotation xyz, scale xyz of the whole group |
  | `12`, `13..19` | flag, then colour R, G, B, **alpha (slot `16`, `0..255`)**, H, S, V |
  | `20`, `21..28` | flag, then `anglex`, `angley`, per-note rotation xyz, per-note scale xyz |
  | `29..33` | judgement size xy and offset xyz (files with 34+ slots) |
  | `34`, `35` | flag, then drop rate (files with 36 slots) |

  A module only applies when its flag is `true`. Older files stop at `29` slots.
- Channels: `channel.const [v]`; `channel.key ["t,value,easing", ...]` (holds the first/last value outside its range; `t = -999999` is the initial value; the easing belongs to the key that starts the segment; `s`/`l` = linear, `cnsti` = step); `channel.product`, `channel.sum`, `channel.negate`; `channel.inverse` (`1 / x`); `channel.sine`, `channel.saw`; and `channel.random`, `channel.noise`, `channel.context.*`, which cannot be precomputed exactly.
- `groupalpha(t, duration, alpha)` adds two linear keys: the current value at `t`, and `alpha / 255` at `t + duration`. That channel is multiplied into slot `16`.
- `versioning`: feature flags of the file.
- `bloom`, `vignette`, `chromaticAberration`, `colorGrading`, `lensDistortion`, `grain` and `motionBlur` nodes are **skipped by current ArcCreate** when it loads a graph, so those effects no longer show there either. Low priority for Option B.

What the library needs (`python tools/survey_sc_json.py /path/to/Chart`, `294` files, `266` unique):

| Highest need of the graph | Graphs |
| :--- | ---: |
| Nothing animated | 14 |
| Group show/hide only (native `hidegroup` covers it) | 75 |
| \+ group alpha | **46** |
| \+ other group channels (move, rotate, scale, colour) | 1 |
| \+ track, line or camera controllers | 69 |
| \+ overlay, HUD or background | 61 |

Alpha is animated in `96` graphs in total. Group moves and rotations are rare (at most `8` graphs per channel) and almost always come with track or overlay controllers. Only `4` graphs use random, noise or live context in a group channel.

For a native port, convert the graph offline into a small table of `(group, channel, keyframes)` at import time instead of parsing JSON in the client.

### C. Effect on priorities
- **`groupalpha`**: `+6` charts / `+86` calls (`dre4m1n9`, `dynamism`, `bubbleattack`, `tattoo`, `sugarlessgirl`, `superbia`), all from the same two charter groups (The Quill of Hydrargyrum, Narkissa). Strengthens Option A.
- **Per-group transforms from `.sc.json`**: `9` charts, plus the `6` `groupalpha` charts whose `.sc.json` carries the same controllers. In Batch 17, most `.sc.json` files hold keyed group controllers (`tg.N` + `channel.key`/`channel.product`) rather than Lua, so a Phase 2 implementation should read this graph format, not only `.aff` scenecontrol lines.
- **Track controllers** (`track`, `extraL/R`, `edgeextraL`, `singleLine`): `4` charts, all Phase 3.
- **Overlay template** (`screencanvas` + sprite + text): `3` charts, cheapest through Option B.

## 8. Batch 18 Gimmick Inventory (imported 26 Dec 2026)
Batch 18 (`56` new songs + `9` merges, archives in `G:\Chart\1batch18`) loses effects the same way as Batch 17: no `.sc.json` is copied, Lua-defined commands and `groupalpha` are stripped by `celest-audit --fix`, and ArcCreate-only `timinggroup` properties (`name=`, `arcresolution=`, `noclip`, `noshadow`, `noarccap`, `noheightindicator`, `nohead`, `madobe`, `light`/`conflict`) are dropped. Arcs with ArcCreate colour `4` became grey (`3`): every chart of `popopopolyrhythm`, `nyancat` (×294), `hatatagami` (×38), `ultimateforce` BYD (×64). `5` new unique `.lua` files were added to `docs/re_scenecontrol_refs/lua/`: `init_44.lua` (konkokon), `init_45.lua` + `distort.lua` (xhronoxapsule ETR), `init_46.lua` + `charter_3.lua` (霹靂神ソフトウェア); the other `14` were already in the corpus. Counts below are from the `--fix` report and the imported charts.

### A. Lost on import, by roadmap phase

| Song (slot) | Pack | Lost on import | Kept natively | Phase |
| :--- | :--- | :--- | :--- | :--- |
| `hatatagami` (BYD) | single | Lua (12 files): `charterswitch` ×14, `fxhit` ×14, `setdiff` ×10, `changetrackskin` ×7, `bg` ×6, `intro` ×6, `changeinfo` ×3, `groupalpha` ×11, `dodiamond`, `fxrepeat`, `rainbowdiff`; `3.sc.json` (2143 nodes): 31 sprites, `colorGrading`/`bloom`/`chromaticAberration`/`vignette`, title/composer/diff/info overlays, 6 track copies | `hidegroup` ×22, `redline` ×29, `camera` ×23, `enwidencamera`/`enwidenlanes` ×4, `trackdisplay` ×1, 4 `noinput` groups, 67 negative BPM | Option B + 3 |
| `konkokon` (FTR) | single | Lua (`bgcontrol`/`combochange`/`trackcontrol`): `changetrackskin` ×53, `bgalpha` ×36, `combochange` ×36, `bgcreate`; `.sc.json` `videobg`/`bg`/`combo`, 2 `$track` copies with their lines, `screencanvas` + sprite, 6 group controllers | `hidegroup` ×149, `camera` ×6, 3 `noinput` groups | Option B + 3 |
| `xhronoxapsule` (ETR) | sdvx | Lua (`distort`, `triteleia_bg_sc`): `bgcreate`, `bgshow` ×2; `.sc.json` `videobg`, `chromaticAberration`, `lensDistortion`, `screencanvas` + sprite, track controllers | `trackdisplay` ×2 | Option B + 3 |
| `hanatoyukito` (BYD) | single | `groupalpha` ×18; `3.sc.json` 13 group controllers + track/lines/`camera`/`skyinputline`/`beatlines`; group props `noclip` ×7, `noheightindicator` ×6, `noarccap` ×5, `madobe` ×3, `nohead` ×2 | `enwidenlanes` ×110, `enwidencamera` ×37, `hidegroup` ×7, 10 `noinput` groups, 51 negative BPM | 1 + 2 + 3 |
| `elysian` (ETR) | single | `groupalpha` ×67, `comboalpha` ×2; `4.sc.json` 22 group controllers; `noclip` ×10 | `hidegroup` ×37, 11 `noinput` groups, 792 negative BPM | 0 + 2 (Option A) |
| `cogitoergosum` (PRS/FTR/ETR) | thereforeiam | `groupalpha` ×5 (FTR), ×30 (ETR); `1/2/4.sc.json` `track`/`extraL/R`/`edgeextraL/R`/`darken` (+6 / +5 group controllers) | `hidegroup` ×173 (FTR), `trackdisplay` ×2 each, 278 negative BPM | 2 + 3 |
| `genesisdazuko` (FTR) | thereforeiam | `groupalpha` ×32; `2.sc.json` 7 group controllers + track controllers | `trackdisplay` ×9 | 2 + 3 |
| `hiatusreality` (PST/PRS/FTR) | thereforeiam | `groupalpha` ×9 (FTR); `0/1/2.sc.json` track controllers (+2 group controllers on FTR) | `trackdisplay` ×1 each | 2 + 3 |
| `nexilion` (PST/PRS/FTR) | thereforeiam | `0/1/2.sc.json` track controllers (one identical file) | `trackdisplay` ×2 each, 22 negative BPM | 3 |
| `rainygate` (FTR) | thereforeiam | `groupalpha` ×44; `2.sc.json` 1 group controller | — | 0 + 2 (Option A) |
| `oboro` (FTR) | single | `.sc.json` track controllers; `arcresolution` ×3 | `trackdisplay` ×2 | 3 |
| `duplicityshade` (BYD) | single | `3.sc.json` (446 nodes): track, lines, `camera`, `skyinputline`, `beatlines`, crit/div lines, `context`; `noclip`, `noshadow` | `trackdisplay` ×4, `enwidencamera`/`enwidenlanes` ×2 | 1 + 3 |
| `kaijuninaritai` (FTR) | proseka | `2.sc.json` `camera`/`skyinputline`/track/lines/`beatlines` + 2 group controllers | `hidegroup` ×4, `enwidencamera`/`enwidenlanes` ×1, 2 `noinput` groups | 1 + 3 |
| `megiddo` (ETR) | single | `4.sc.json` 2 group controllers + `camera`/`skyinputline`/`singlelinel/r` | `hidegroup` ×19, `enwidencamera` ×1 | 1 + 2 + 3 |
| `kawaikutegomen` (FTR) | single | `groupalpha` ×11; `.sc.json` 7 group controllers | `hidegroup` ×17 | 0 + 2 (Option A) |
| `rabbithole` (FTR) | virtualsingers | `groupalpha` ×7; `.sc.json` 7 group controllers | `hidegroup` ×26 | 0 + 2 (Option A) |
| `kaibutsu` (FTR) | single | `groupalpha` ×2; `.sc.json` 1 group controller | — | 0 + 2 (Option A) |
| TAR1412 charts with keyed group controllers only | single / kurumi / proseka | `.sc.json` group controllers: `qzkagorequiem` 12, `raikiri` 8, `fft` BYD 8, `pandoraparadoxxx` 7, `theemperror` 6, `etabetaeta` 3, `jouezavecmoi` 2, `yorugao` 2, `massacre` BYD 1, `megatonblast` 1, `nonbreathoblige` FTR 1 | `hidegroup` (`qzkagorequiem` ×437, `fft` ×73, `pandoraparadoxxx` ×69, `theemperror` ×51, `raikiri` ×40, …), negative BPM in 5 of them | 2 |
| Other small keyed group controllers | various | `.sc.json` 1–8 group controllers: `kokuryu` 8, `kaijuninaritai` BYD 5, `cosmicblaster` 4, `younithm` BYD 3, `x7124` FTR 2, `anohi` 2, `deepblue` 2, `reign` ETR 2, `rhuzerv` ETR 2, `revelationxc` BYD 2, 1 each in `gustavbattle`, `crushthedystopia`, `kaminari`, `tsukuri`, `jackptboss`, `yusui`, `ultimateforce` BYD, `selfdissociation` PST | `kokuryu`: 706 negative BPM, 241 BPM stops; `cosmicblaster`: `hidegroup` ×29, 71 negative BPM | 2 |

No visual effect lost: `popopopolyrhythm` (`name=` groups only, apart from the arc colour), `maggod`, `x7124`, `rhuzerv` (`name=`/`arcresolution` only). `nyancat` keeps its `camera(...)` ×262.

### B. Effect on priorities
- **`groupalpha`**: `+10` songs (`11` charts) / `+236` calls. With Batch 17 that is `17` charts, still the cheapest broad win (Option A).
- **Keyed group controllers from `.sc.json`**: about `40` charts in Batch 18 alone, mostly TAR1412 and NA.* packages. Confirms § 7C: a Phase 2 port should read the `.sc.json` graph (converted offline at import), not only `.aff` scenecontrol lines.
- **Track controllers** (`track`, `extraL/R`, `edgeextraL/R`, `darken`, plus line/camera nodes): `12` charts, among them `4` of the `7` Therefore I am songs. Phase 3.
- **Overlay / post-processing** (`screencanvas`, sprites, `videobg`, `bloom`, `chromaticAberration`, `lensDistortion`, `colorGrading`): `3` charts (`hatatagami`, `konkokon`, `xhronoxapsule`). Option B only.
