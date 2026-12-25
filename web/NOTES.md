# Catatan era `web/` (Laravel + Inertia/React)

Dipindahkan dari `CLAUDE.md` di root pada 2026-12-26. `web/` dorman sejak 2026-10-11; aplikasi web yang aktif
adalah `web_nuxt/`. Catatan ini disimpan karena keputusan pemilik dan pelajarannya masih bisa relevan saat
fitur yang sama dibangun di `web_nuxt/`, tapi nama file, command artisan, dan detail implementasi di bawah
merujuk ke kode Laravel, bukan Nuxt.

Isi: port admin mockup ke Inertia (Task 5.1), halaman publik (Task 1.4), gambar jacket/pack (Task 1.3b,
termasuk `jacketOverride`), gate admin TOTP versi Laravel, kalkulator (Task 2.2), dan akun tanpa password
(Task 4.1).

### Port admin mockup ke Laravel/Inertia/React sungguhan (Task 5.1, sebagian ditarik maju)

`design/admin-dashboard.html` sedang diporting jadi halaman Inertia + React asli di `web/`, bukan lagi mockup
statis. Routing: route Inertia asli per halaman (`routes/admin.php`, prefix `/admin`) berbagi satu
`AdminLayout` (`web/resources/js/layouts/admin-layout.tsx`) — BUKAN port 1:1 dari pola `goto()` satu-halaman
mockup-nya (toggle `hidden` antar section), karena itu bukan pola Inertia yang lazim. Packs & Songs & charts
akan **DB-backed sungguhan** (dari skema + importer Task 1.2/1.3), bukan data statis seperti mockup — ini
permintaan eksplisit pemilik, bukan keputusan sepihak. Users/Game management/Activity log/CSV import/Testing
tools tetap statis/contoh (sistem aslinya — akun, importer CSV, `vision/` — belum ada), diporting belakangan.

Warna & font diekspos lewat Tailwind v4 `@theme` di `resources/css/app.css` sebagai token `--color-*`
(`bg-bg`, `text-pst`, dst) dan `--font-sans`/`--font-brand` (Exo 2 / Poppins, lewat mekanisme Bunny Fonts
starter kit yang sudah ada — gantiin Instrument Sans bawaan, bukan ditambah di sampingnya, karena
`body.font-sans` berlaku ke seluruh app).

**Bug nyata ditemukan & diperbaiki: `text-text` jadi no-op karena `--color-text` tidak pernah didefinisikan**
— semua teks yang warnanya diwariskan dari `text-text` (termasuk wordmark "CELESTL" dan nama user di topbar)
tampil HITAM, bukan putih, karena Tailwind v4 cuma generate utility class untuk token yang benar-benar ada di
`@theme`; token yang hilang bikin class itu senyap tidak digenerate sama sekali (bukan error build). Ketahuan
dari screenshot headless yang di-zoom pixel-per-pixel — pada ukuran penuh kelihatannya putih (ilusi optik dari
font tebal+kecil), baru jelas hitam setelah di-crop 3-4x. **Pelajaran: kalau warna custom Tailwind v4 terasa
"kadang tidak kena", curigai token `@theme` yang belum didefinisikan dulu**, bukan cuma masalah spesifisitas
CSS — dan jangan percaya screenshot ukuran penuh untuk soal warna teks kecil, selalu crop & zoom dulu.

**Gotcha lain:** komentar CSS multi-baris (`/* ... */` dengan baris lanjutan berawalan `*`, atau yang
mengandung apostrof `'`) bikin parser CSS pipeline proyek ini (Tailwind v4 lewat lightningcss) gagal/salah
parse di dalam blok `@theme` — satu kali error fatal ("Unterminated string"), satu kali lolos build tapi
dengan warning aneh. Sekarang dibiasakan: komentar CSS di `app.css` single-line saja, tanpa apostrof.

**Home, Packs, Songs & charts sudah DB-backed sungguhan** (`AdminHomeController`/`AdminPackController`/
`AdminSongController`), diverifikasi lewat database MySQL lokal hasil `celestl:import-arcaea-content` —
termasuk verifikasi end-to-end bahwa 4 chart legacy-INS Divine Oblivion (lihat § Data resmi ditemukan) tampil
biru (INS) yang benar, bukan merah (BYD), di tabel per-difficulty Songs & charts asli. Pack-filter dari Packs
→ Songs & charts (`?pack=<nama>`) juga sudah diverifikasi (klik "Divine Oblivion" → 8 lagu terfilter benar).

**Keputusan sengaja: mode edit TIDAK diporting dari mockup.** Mockup punya toggle mode lihat/edit (field jadi
`<input>`/`<select>` setelah klik pensil) sebagai cara menunjukkan niat desain, karena saat itu belum ada versi
"real" untuk dibandingkan. Sekarang yang "real" sudah ada tapi belum punya endpoint update — menampilkan UI
edit yang Save-nya tidak benar-benar menyimpan dianggap lebih menyesatkan (useless) daripada tidak
menampilkannya sama sekali, beda dari modal "Add song"/"Add pack" yang statusnya "prototipe" memang sudah
jelas dari labelnya sendiri. Edit mode menyusul begitu endpoint update sungguhan dibuat.

**Responsif: sudah dikerjakan** (permintaan pemilik, 3 kelas ukuran — laptop / tablet / smartphone).
Breakpoint yang dipakai: `lg` (1024px) memisahkan laptop dari tablet, `sm` (640px) memisahkan tablet dari HP.

- **Sidebar jadi drawer di bawah `lg`.** Di laptop tetap kolom tetap 224px dalam grid; di bawah itu jadi panel
  `fixed` yang digeser keluar layar (`-translate-x-full`) dengan tombol hamburger di header dan backdrop yang
  bisa diklik. **Wajib menutup dirinya sendiri saat navigasi** (`useEffect` pada `url`) — kalau tidak, drawer
  tetap menutupi halaman yang baru saja dibuka.
- Header: breadcrumb dipendekkan ("Admin ›" hilang di bawah `sm`), kolom pencarian pindah ke baris sendiri di
  HP (kalau dipaksa sebaris dengan breadcrumb, lebarnya tidak cukup untuk mengetik), nama user disembunyikan
  di bawah `md` dan hanya avatar yang tersisa.
- Songs & charts: master-detail `grid-cols-[1.5fr_400px]` jadi satu kolom di bawah `lg`.
- Home: dua panel atas jadi satu kolom di bawah `xl` (bukan `lg` — di 1024px masih terlalu sempit untuk dua).
- Packs: pita label vertikal (30px + gap) **diganti judul horizontal di bawah `sm`**. Itu bukan soal estetika:
  30px itu persis yang membuat baris turun dari 2 kartu jadi 1, dan 63 kartu potret dalam satu kolom adalah
  scroll yang sangat panjang. Kartunya sendiri jadi `w-[calc(50%-7px)]` di HP, bukan lebar tetap.
- Grid key/value 2 kolom (panel detail & modal) jadi 1 kolom di bawah `sm`.
- Tabel lebar (Users, CSV import, tabel difficulty di Songs & charts) sudah dibungkus `overflow-x-auto`
  sebelumnya, jadi tidak perlu diubah.

Diverifikasi lewat screenshot di 360 / 390 / 820 / 1440 px, termasuk kondisi drawer terbuka.

**Jacket/pack art di halaman asli: SUDAH jalan** (lihat § Gambar di aplikasi sungguhan di bawah). Catatan
lama di sini yang bilang "belum ada mekanisme untuk mengisi folder itu" sudah tidak berlaku sejak Task 1.3b —
sekarang ada `celestl:import-arcaea-images`, dan halaman tidak lagi menebak path melainkan menerima URL-nya
dari server.

### Halaman publik (Task 1.4) — `AppLayout`, bukan `AdminLayout`

Halaman pemain punya shell sendiri (`web/resources/js/layouts/app-layout.tsx`): header tipis + nav
Songs/Packs, konten `max-w-5xl`, footer "ver 1.xx". **Tema gelap di semua ukuran layar** (keputusan pemilik),
jadi `html` sendiri diberi `background: var(--color-bg)` + `color-scheme: dark` di `app.css` — supaya
overscroll dan sisa ruang di bawah halaman pendek ikut gelap, bukan putih bawaan browser.

Rute: `/` (daftar lagu, sekaligus landing page — `welcome.tsx` bawaan starter kit dihapus),
`/songs/{slug}`, `/packs`, `/packs/{slug}`. Controller publik (`SongController`, `PackController`) terpisah
dari `Admin\*` dan hanya mengirim field yang dibutuhkan pemain.

- **Seluruh katalog (563 lagu) dikirim sekali** ke browser lalu disaring di client, supaya pencarian instan
  tanpa round-trip per ketikan. Yang mahal bukan datanya tapi jumlah DOM node, jadi `SongGrid` cuma merender
  48 kartu dan menambah lagi lewat `IntersectionObserver` saat di-scroll.
- `Pack::SECTION_ORDER` sekarang satu-satunya sumber urutan section (dulu di-copy-paste di
  `AdminPackController` dan `AdminSongController`). Pack chapter/append tidak punya `section` sendiri — selalu
  ikut `parent->section`, di halaman publik maupun admin.
- **Tabel difficulty di detail lagu sengaja beda sumbu dari Figma.** Figma menggambar difficulty sebagai
  *kolom*, tapi cuma menggambar tiga; enam (PST..INS) tidak muat di layar HP seperti itu, jadi difficulty jadi
  *baris*. Warna sel tetap ikut desain: label `--lav`, data `--violet`. Kolom "Chart design" disembunyikan di
  bawah `sm` dan ikut menumpang di sel difficulty.

**Jangan dipakai sebagai acuan: frame desktop Figma (277:31) belum final** — kata pemilik sendiri. Satu-satunya
acuan desain adalah frame mobile; tata letak layar lebar diturunkan dari situ. Catatan lama di file ini yang
bilang "halaman admin mengikuti frame desktop ini" sudah tidak berlaku.

## Gambar di aplikasi sungguhan (Task 1.3b)

Pemilik bertanya kenapa gambar belum terpakai padahal file-nya sudah ada. Jawabannya: memang belum ada yang
memindahkannya. Sekarang ada.

**Keputusan pemilik: yang masuk database cuma PATH, bukan isi gambarnya.** Ditawari dua opsi (file di disk +
path di DB, vs BLOB 190MB di MySQL) dan memilih yang pertama. Alasannya dicatat di migration-nya: backup DB
tidak ikut berat, gambar dilayani web server (bisa di-cache browser) alih-alih lewat PHP tiap request.

- `celestl:import-arcaea-images` — **command terpisah** dari `celestl:import-arcaea-content`, sengaja: yang
  satu memindahkan ~190MB file, yang satu mengisi baris database. Tidak perlu ikut jalan tiap refresh data.
  Idempoten (lewati file yang sudah ada), `--force` untuk membangun ulang.
- Tujuan: `storage/app/public/{jackets,packs}/` + `thumbs/` di masing-masing. Butuh `php artisan storage:link`
  sekali (command-nya memperingatkan kalau belum).
- **Thumbnail 384px wajib, bukan optimasi belakangan.** Jacket asli 768×768 @300-600KB; satu layar grid lagu
  memuat puluhan sekaligus = ~20MB kalau pakai aslinya. Thumb jadi ~49KB. Aturan: **grid pakai thumb, halaman
  detail/lightbox pakai ukuran penuh.** Ini sempat salah di admin Songs & charts — daftar 563 barisnya
  memuat jacket ukuran penuh semua (~225MB) sebelum diperbaiki jadi thumb + `jacket_full` terpisah.
- Pack art tetap **PNG dengan alpha** (bukan dikonversi ke JPEG): transparansinya dipakai untuk mengukur
  bounding box konten. Di GD, alpha `127` = transparan penuh (7-bit), bukan 255 — dan `imagecreatetruecolor`
  harus diberi `imagealphablending(false)` + `imagesavealpha(true)` atau alpha-nya hilang diam-diam.
- Pack chapter/append (`parent_id`) tidak punya file sendiri di beberapa kasus → otomatis memakai file pack
  induknya, sama seperti cara game menampilkannya.
- `packs.image_trim_width/height` menyimpan ukuran konten non-transparan tiap pack art, dipakai sebagai
  `aspect-ratio` kartu pack — menerapkan keputusan lama pemilik (§ tinggi kartu Pack) ke aplikasi sungguhan,
  karena 57 dari 62 pack art itu potret 1:2 dan ter-crop parah kalau dipaksa ke kotak 168/150. Wadahnya perlu
  `items-start` (grid maupun flex), kalau tidak kartu yang pendek ikut meregang setinggi barisnya.

**Jangan tebak path gambar di React.** Dulu `url(/storage/jackets/<slug>.jpg)` ditulis langsung di komponen,
jadi tiap lagu tanpa file memicu 404. Sekarang controller mengirim URL-nya (atau `null`) lewat
`Song::jacketUrl()` / `Pack::imageUrl()`, dan `artworkBackground(url, seed)` di `lib/jacket.ts` yang memutuskan
mau pakai gambar atau cuma gradien.

**URL-nya relatif (`/storage/...`), bukan absolut.** `Storage::url()` menghasilkan URL absolut dari `APP_URL`;
kalau itu dikirim apa adanya, membuka app dari HP lewat IP LAN akan menunjuk ke `localhost` dan semua gambar
mati. Accessor-nya mengambil komponen path saja lewat `parse_url(..., PHP_URL_PATH)`.

**Hak cipta tetap sama:** `storage/app/public/` dan `public/storage` dua-duanya sudah gitignored, jadi gambar
tidak pernah masuk repo. Test importer membuat gambarnya sendiri lewat GD, tidak memakai aset asli. Clone
baru tanpa folder `data/` tetap jalan — semua kolom path-nya `null` dan UI jatuh ke gradien.

### `jacketOverride` — 57 chart punya jacket art sendiri

Selain `jacketDesigner`, tiap entri `difficulties[]` di `songlist.json` bisa punya `jacketOverride: true` —
artinya difficulty itu memakai **gambar jacket yang berbeda**, bukan cuma kreditnya yang beda. **57 chart di
50 lagu**, dalam tiga pola:

| Pola `ratingClass` | Jumlah lagu | Contoh |
|---|---|---|
| `[3]` (Beyond saja) | 42 | GOODTEK, qualia, Axium Crisis |
| `[0, 1]` (Past + Present) | 7 | Prism, To the Furthest Dream, stager, avril, stasis, ii, protoflicker |
| `[2]` (Future saja) | 1 | lucidtraveler |

Perhatikan pola kedua: yang di-override justru difficulty **rendah**, dan Future memakai jacket utama lagunya.
Jadi jangan berasumsi "override = selalu Beyond".

**Konvensi nama file di wiki (dari `Module:SongData`, baris ~711-718):** jacket utama `File:Songs <id>.jpg`,
override `File:Songs <id> <diffStr>.jpg` dengan `diffStr` ∈ `pst/prs/ftr/byd/etr/ins` (huruf kecil, dari
`diffStrs` di baris 92). Sudah diverifikasi lewat MediaWiki API: `Songs prism pst.jpg`, `Songs prism prs.jpg`,
`Songs goodtek byd.jpg` semuanya ada, 768×768.

**Modul wiki itu juga sudah punya perilaku yang kita tiru** (baris 1244-1258): dia membangun **tab** kalau
jacket-nya lebih dari satu, dan menggabungkan difficulty berurutan yang jacket-nya sama jadi satu tab.

**Sudah diimplementasikan di Celestl:**
- Kolom `charts.jacket_path`/`jacket_thumb_path` (nullable; null = pakai jacket lagunya).
- `celestl:import-arcaea-images` mencari `data/jackets/<slug>_<diff>.jpg` per chart.
- **Dedupe berdasarkan isi file (md5), bukan nama file.** Penting untuk pola `[0, 1]`: wiki menyimpannya
  sebagai dua file terpisah (`prism pst` dan `prism prs`) yang bisa jadi gambarnya sama persis. Kalau sama
  dengan jacket lagunya → chart dibiarkan null; kalau sama dengan override lain di lagu yang sama → pakai file
  yang sudah terbit, tidak menerbitkan salinan kedua. Tanpa ini, UI akan menampilkan tombol switch antara dua
  gambar yang identik.
- Chart diproses **urut difficulty terendah dulu** supaya nama file yang terbit deterministik antar-run.
- Halaman detail lagu menampilkan **tombol switch** (urut ratingClass naik) hanya kalau benar-benar ada lebih
  dari satu gambar — permintaan pemilik. Chart yang file override-nya tidak ada otomatis jatuh ke jacket lagu
  dan ikut tergabung, jadi switch tidak pernah muncul untuk gambar yang sama.

**Status file gambar (dijalankan pemilik sendiri — unduhan dari Claude diblokir sandbox):** 54 dari 57 file
sudah ada dan terpakai, jadi **47 dari 50 lagu** sudah menampilkan switch. Sisa 3 (`heavensdoor_byd`,
`libertas_byd`, `vexaria_byd`) unduhannya gagal; jalankan ulang `python3 -I data/fetch-jacket-overrides.py`
lalu import lagi. Skrip unduhnya ada di `data/fetch-jacket-overrides.py` (gitignored).

**Hasil nyata yang mengoreksi dugaan:** dedupe-isi-file ternyata jarang kena — dari 7 lagu pola `[0, 1]`,
cuma **`protoflicker`** yang PST/PRS-nya identik. Prism dan To the Furthest Dream justru punya **3 jacket
berbeda** (PST, PRS, dan FTR masing-masing sendiri). Jadi dugaan awal "PST+PRS pasti gambar yang sama" salah,
dan dedupe-nya tetap perlu untuk kasus protoflicker.

### Bug nyata: satu file 0-byte menghentikan seluruh import

Unduhan pemilik menghasilkan 3 file `.jpg` berukuran 0 byte (gagal diam-diam). Akibatnya:

- `imagecreatefromjpeg()` pada file kosong memunculkan **warning PHP**, dan Laravel mengubah warning jadi
  `ErrorException` — jadi penjagaan `if ($image === false)` yang sudah ada **tidak pernah terpanggil**, dan
  seluruh command mati di file pertama yang rusak. **Pelajaran umum: di Laravel, memeriksa nilai balik fungsi
  GD/`file_*` tidak cukup; warning-nya sudah jadi exception sebelum nilai balik sempat diperiksa.** Sekarang
  divalidasi lebih dulu lewat `isUsableImage()` (`filesize() > 0` + `@getimagesize()`), bukan ditangkap setelah
  kejadian.
- `publish()` menyalin file ke public disk **sebelum** membuat thumbnail, jadi file 0-byte itu sempat terbit
  ke `storage/app/public/` walau command-nya crash. Sekarang sumber yang tidak terbaca dilewati total: tidak
  disalin, tidak masuk database, dan dilaporkan sebagai error terpisah (`invalid`) di ringkasan.
- Skrip unduhnya juga diperbaiki: tulis ke `.part` dulu, verifikasi magic bytes JPEG (`FF D8 FF`), baru
  `os.replace` ke nama akhir; retry 3×; dan file 0-byte diperlakukan sebagai "belum ada" supaya tidak
  terlewat saat dijalankan ulang.

### Tabel difficulty di detail lagu: scroll horizontal, bukan sembunyikan kolom

Keputusan pemilik: kalau kolom designer tidak muat di layar HP, **tabelnya di-scroll horizontal**, jangan
kolomnya disembunyikan. Jadi semua chart menampilkan field yang sama di semua lebar layar; layar sempit cuma
perlu menggeser. Implementasi: wrapper `-mx-4 px-4 overflow-x-auto` (sengaja menembus padding kartu supaya
tepi terpotongnya kelihatan = sinyal bisa di-scroll) + `min-w-[520px]` di `<table>`.

**Gotcha yang menyertainya:** `<section>` pembungkusnya **wajib** `min-w-0`. Tanpa itu, grid item-nya tumbuh
mengikuti `min-width` tabel dan yang ter-scroll jadi SELURUH halaman, bukan tabelnya — gejalanya persis sama
dengan bug overflow yang lain (jacket dan header ikut terpotong), jadi gampang salah didiagnosis.


## Gate admin: TOTP (Google Authenticator), bukan password & bukan OAuth

Keputusan pemilik. Yang dimaksud "2FA Google" ternyata **kode 6 digit dari app Google Authenticator**
(TOTP, RFC 6238), bukan tombol "Sign in with Google" (OAuth) — dua hal yang beda jauh, jadi ditanyakan dulu.
TOTP dipilih karena tidak perlu daftar OAuth client, tidak perlu internet saat login, dan tidak ada pihak
ketiga yang harus hidup supaya pemilik bisa masuk ke panel admin-nya sendiri. Juga konsisten dengan prinsip
proyek ini yang tanpa password (§ Akun).

### Satu admin, dikunci setelah kode pertama berhasil

Aturan pemilik: **admin cuma satu orang, yaitu dia**, dan begitu email terisi + validasi 2FA berhasil,
enrolment tidak bisa diganti lagi kecuali kolom email-nya dikosongkan manual di database.

Tabel `admin_accounts` (`email` nullable unique, `totp_secret`, `confirmed_at` nullable, `singleton`):

- `isLocked()` = `email` terisi **dan** `confirmed_at` tidak null. Dua-duanya perlu: secret yang belum pernah
  dipakai bisa jadi sisa setup yang batal di tengah jalan.
- `confirmed_at` diisi saat **kode pertama yang valid** masuk, bukan saat QR dibuat. Men-scan QR tidak
  membuktikan apa-apa; kode yang kembali membuktikan pemilik benar-benar punya secret-nya di app.
- Kolom `singleton` (boolean, **unique**) bikin "cuma satu admin" jadi **constraint database**, bukan sekadar
  konvensi kode — baris kedua ditolak MySQL apa pun yang dipercaya kode aplikasi.
- `totp_secret` **dienkripsi at rest** (cast `encrypted`, kunci dari `APP_KEY`), kolomnya `text` karena
  ciphertext-nya ~256 char. Ini tidak melindungi dari orang yang sudah menguasai app yang jalan — TOTP itu
  simetris, server wajib tahu secret-nya untuk memverifikasi kode. Yang ditutup adalah kasus yang realistis:
  salinan database sendirian (dump, backup, `SELECT` dari tool lain) tanpa `APP_KEY` jadi tidak berguna.
- **Email di sini cuma label pencatat, bukan pengaman.** Tidak pernah dikirim ke mana pun, tidak dipakai saat
  login, dan tidak diverifikasi — fungsinya menandai "install ini diklaim siapa" dan memberi nama entri di app
  authenticator. Keamanan seluruhnya ada di secret TOTP-nya.
- **Tidak ada koneksi ke Google sama sekali.** TOTP itu murni lokal: secret + waktu sekarang → HMAC-SHA1 → 6
  digit. "Google Authenticator" cuma nama app yang mengimplementasikan RFC 6238; app itu sendiri tidak
  menghubungi server Google untuk ini, dan Celestl tidak pernah bicara dengan Google. Aegis, Bitwarden,
  1Password, FreeOTP, Microsoft Authenticator sama-sama bisa dipakai.
- Jalan keluarnya sengaja manual: `UPDATE admin_accounts SET email = NULL;` di database. Tidak ada halaman,
  tombol, atau session yang bisa melakukannya.
- **Sengaja terpisah dari tabel `users`.** `users` untuk pemain (Fase 4, bareng `game_identities`) dan
  bentuknya belum final; gate admin tidak boleh menunggu itu, dan baris pemain tidak boleh cuma berjarak satu
  flag dari jadi admin.

### Detail lain

- Enrolment: `php artisan celestl:admin-totp --email=...`. **Secret TIDAK lagi di `.env`** — sempat begitu di
  commit sebelumnya, lalu dipindah ke database atas permintaan pemilik. `config('celestl.admin.*')` sudah
  dihapus; command memperingatkan kalau `ADMIN_TOTP_SECRET` masih tertinggal di `.env`.
- `App\Http\Middleware\EnsureAdmin` menjaga **semua** route `/admin/*` kecuali `/admin/login`. Route
  POST/DELETE ikut dijaga — gate yang cuma menutup GET meninggalkan endpoint yang mengubah data terbuka.
- **Fail shut:** belum ada yang enrol → admin terkunci, bukan terbuka.
- `throttle:5,1` di POST login. Kode TOTP cuma 6 digit dan berlaku dalam window, jadi tebakan tanpa batas
  pada akhirnya akan kena.
- Session di-`regenerate()` saat login, supaya session id yang sempat terlihat sebelum login tidak bisa
  dipakai ulang sebagai session yang sudah terautentikasi.
- Toleransi window `1` (±30 detik) untuk beda jam HP vs server.
- Di test: helper `actingAsAdmin()` di `tests/Pest.php`. Test tentang pack/chart tidak perlu jadi test tentang
  TOTP juga — `AdminGateTest.php` (21 test) dan `AdminEnrolmentTest.php` (6 test) yang menguji gate-nya.

### QR di terminal — dan kenapa bukan link ke generator online

Versi pertama command ini cuma mencetak URI `otpauth://` dan menyuruh pemilik menempelkannya ke generator QR
online. **Itu salah**: URI-nya berisi secret admin, jadi menempelkannya ke situs orang lain = mengirimkan
kredensial admin ke pihak ketiga. Sekarang QR-nya digambar sendiri di terminal (`bacon/bacon-qr-code`).

Dua jebakan nyata saat membuatnya:

- **`$this->output->writeln()` membuang ANSI.** Di Laravel 13 `$this->output` dibungkus style object
  (`Laravel\Pao\...OutputStyle`) yang `isDecorated()`-nya false saat stream bukan TTY, dan escape code-nya
  dihapus — QR jadi satu blok karakter identik yang kelihatan "tergambar" padahal tidak terbaca. `OUTPUT_RAW`
  saja **tidak cukup**; harus menulis ke `$this->output->getOutput()` (output di bawahnya).
- **Warna tidak boleh mengandalkan tema terminal.** QR butuh modul gelap di atas latar terang, dan separuh
  terminal orang temanya terbalik. Jadi fg/bg di-set eksplisit per karakter, memakai half-block `▀` (dua baris
  modul per baris teks) supaya modulnya tetap persegi — sel terminal tingginya ~2× lebarnya, QR yang gepeng
  jauh lebih susah di-scan. Quiet zone 4 modul wajib, tanpa itu scanner tidak menemukan tepinya.

Diverifikasi dengan mem-parse ulang output ANSI-nya jadi matriks dan memeriksa ketiga finder pattern 7×7 di
posisi yang benar plus quiet zone-nya bersih — bukan cuma "kelihatan seperti QR".

**Catatan keamanan untuk sesi mendatang:** jangan pernah menjalankan `celestl:admin-totp` lalu memakai secret
hasilnya sebagai secret sungguhan — begitu tercetak di transcript, secret itu sudah bocor. Secret yang tercetak
saat uji coba di sesi ini **tidak dipakai**; pemilik enrol sendiri.


## Kalkulator (Task 2.2)

Halaman publik `/calculator`: pilih lagu → difficulty → skor → lamp, play rating muncul seketika.

### Riwayat disimpan di browser, bukan di server

Keputusan pemilik, dan ini yang akhirnya menyelesaikan ketegangan dengan "mode guest" di § Akun: selama belum
ada sistem akun (Fase 4), **riwayat perhitungan disimpan di `localStorage`** (`celestl.calculator.history.v1`,
lihat `resources/js/lib/calculator-history.ts`), tidak pernah dikirim ke server.

- Tabel `plays` **sudah dibuat** (`user_id` nullable — pemilik memilih ini dari 3 opsi — `chart_id`, `score`,
  `lamp`, `source`, `played_at`) tapi **belum ada yang menulis ke situ**. Nullable supaya baris yang nanti
  dicatat sebelum akun ada bisa diadopsi lewat `UPDATE`, bukan migration.
- **`user_id` sengaja tanpa foreign key** ke `users`: tabel itu masih bawaan starter kit dan Fase 4 akan
  merombaknya (§ multi-game identity). Memasang constraint sekarang = membekukan keputusan yang belum diambil.
- **Play rating sengaja TIDAK disimpan** di `plays`. Itu fungsi murni dari constant+skor+lamp, dan constant
  bisa direvisi wiki; rating tersimpan akan diam-diam basi terhadap engine. Hitung ulang saja, murah.
- Setiap baca/tulis `localStorage` dibungkus try/catch — di private window aksesnya bisa melempar, dan nilai
  yang rusak/diedit tangan tidak boleh menjatuhkan halaman.

### ADA DUA IMPLEMENTASI RUMUS RATING — keduanya wajib diubah bersamaan

Rating dihitung ulang tiap ketikan, jadi round-trip per karakter tidak mungkin → rumusnya **di-port ke
TypeScript** (`resources/js/lib/arcaea-rating.ts`) di samping `App\Services\ArcaeaRating` yang sudah ada.

Ini duplikasi yang disengaja, dan pengamannya adalah **tabel nilai uji yang sama persis** dipakai di dua
tempat: `tests/Unit/ArcaeaRatingTest.php` (Pest) dan `resources/js/lib/arcaea-rating.test.ts` (Vitest, 33
test). Kalau dua file itu tidak sepakat, salah satunya salah. **Jangan mengubah satu sisi saja.**

Vitest ditambahkan ke proyek untuk ini (`npm test` → `vitest run`). Sebelumnya tidak ada test runner JS.

### Detail lain

- **Chart tanpa constant dikirim sebagai `null`, bukan ditebak.** Ada 3 chart yang wiki belum menilai; angka
  karangan akan menghasilkan rating yang terlihat yakin tapi salah. UI menampilkan peringatan dan menonaktifkan
  tombol simpan untuk kasus itu.
- Potential ditampilkan **3 desimal**, mengikuti cara game mencetaknya di kartu Top 50.
- Skor ditampilkan gaya Arcaea (`09’900’167`, petik lengkung U+2019) lewat `formatScore()`.
- **Diverifikasi end-to-end dengan data asli:** Extradimensional Cosmic Phenomenon ETR (constant 11.3 hasil
  import) + skor 9.900.167 + Normal Clear → halaman menampilkan **13.001**, sama persis dengan yang tercetak
  di game. Ini sekaligus membuktikan rantai import constant → engine → UI benar, bukan cuma unit test yang
  cocok dengan dirinya sendiri.
- **Section "Drop Image" sengaja mati total** (`aria-disabled`, tanpa handler). Sesuai desain Figma (58:24,
  kotak garis putus-putus), tapi logika CV baru ada di Fase 3 — dan keterangannya bilang begitu. Kontrol yang
  kelihatan hidup tapi tidak melakukan apa-apa lebih buruk daripada kontrol yang jujur bilang belum siap.
- Komponen hasil meniru "Result Detail" Figma (104:18): kolom label `--lav`, kolom data `--violet`. Desain
  aslinya menampilkan **rentang** (`09’995’547 → 09’998’593`) — itu Task 2.4 (simulasi skor target); bentuk
  komponennya sudah siap menampung dua nilai.


## Akun (Task 4.1) — tanpa password, identitas game

Dua keputusan pemilik diambil di awal task ini:

1. **`game_identities` dibuat sekarang**, bukan ditunda. Rekomendasi lama di § multi-game identity akhirnya
   dijalankan karena `users` masih kosong — gratis sekarang, berarti migrasi data akun kalau ditunda.
2. **Ship terbuka, tanpa kunci rahasia.** Risikonya nyata dan sudah ditulis pemilik sendiri di mockup: Player
   ID dan nickname dua-duanya tercetak di gambar Best 50 yang biasa dibagikan. Peringatan terus terang di
   halaman register adalah *seluruh* proteksinya, jadi jangan diperhalus. Kalau nanti berubah pikiran, lihat
   opsi "kunci rahasia opsional" yang sempat ditawarkan.

### Skema

- `users` tinggal `id` + timestamps + **`remember_token`**. `name`/`email`/`password` dibuang. `remember_token`
  sengaja dipertahankan: itu bukan mesin password, tapi yang membuat orang tetap masuk melewati session
  lifetime — lebih penting di sini daripada app biasa, karena alternatifnya mengetik ulang 9 digit, bukan
  memanggil password manager.
- `game_identities`: `user_id`, `game_id`, `identifier_type` (`player_id`), `identifier_value`,
  `display_name`, `verified_at` nullable. Unique `(game_id, identifier_type, identifier_value)`.
- **Player ID disimpan sebagai digit polos** (`160500737`). Game mencetaknya berkelompok dan orang menyalinnya
  begitu, jadi menyimpan bentuk tercetak membuat satu ID gagal cocok dengan dirinya sendiri. Dikelompokkan
  lagi hanya saat ditampilkan (`GameIdentity::formattedIdentifier()`).
- **Nickname sengaja TIDAK unique.** Arcaea membolehkan siapa pun menggantinya kapan saja, jadi dua akun
  bernama sama itu data yang sah — bukan error yang bisa dicegah database.

### Login: satu field, dan yang penting adalah penolakannya

Isinya digit semua (berapa pun spasinya) → Player ID; selain itu → nickname. **Kalau satu nickname cocok ke
lebih dari satu akun, login DITOLAK** dan diminta pakai Player ID. Mengambil yang pertama akan memasukkan
orang ke riwayat orang lain cuma karena namanya kebetulan sama — ini bukan edge case teoretis, nickname
Arcaea memang bebas diganti.

Register jalan dalam transaction: akun tanpa identity tidak akan pernah bisa dimasuki lagi, dan menyandera
Player ID-nya.

`RedirectIfAuthenticated::redirectUsing()` di `AppServiceProvider` diarahkan ke `profile` — default Laravel
membuang orang yang sudah login ke `/`, yang bukan jawaban berguna untuk klik "Sign in".

### Shared props cuma nickname

`HandleInertiaRequests` mengirim `auth` berisi **nickname saja**, bukan model `User`. Starter kit aslinya
mengirim `$request->user()` utuh — itu menaruh id akun (dan apa pun yang nanti ditambahkan ke tabel) ke HTML
setiap response.

### Kalkulator: login → server, guest → browser

`plays` akhirnya punya penulis. Sudah login: simpan ke server, riwayat datang dari `plays`, rating
**dihitung ulang saat dibaca** oleh `App\Services\ArcaeaRating` (pemakai pertamanya!). Guest: tetap
`localStorage`, tidak berubah. Controller hanya mengirim prop `history` saat ada akun — **`null` itulah cara
halaman tahu dia sedang di mode mana.**

Riwayat lokal **ditawarkan** untuk diimpor, tidak diambil otomatis. Mengunggah perhitungan seseorang begitu
dia login itu mengagetkan; membuangnya menghilangkan kerjanya. Payload-nya dari `localStorage` yang bisa
diedit siapa saja, jadi tiap baris divalidasi ulang dan chart-nya dicari ulang: baris yang menyebut chart tidak
ada **dilewati** (entri basi jangan menggagalkan sisanya), baris dengan skor mustahil **menggagalkan** seluruh
import. `played_at` ikut dipertahankan — kalau tidak, impor akan terlihat seperti ledakan play di detik login.

### Bug nyata ditemukan saat verifikasi: baris `plays` yatim

Menghapus akun uji di database asli ternyata **meninggalkan 4 baris `plays`**. `plays.user_id` sengaja tanpa
foreign key waktu dibuat, alasannya `users` masih bentuk starter kit dan Fase 4 akan merombaknya — alasan yang
sudah kedaluwarsa begitu Fase 4 jalan. Sekarang ada FK `cascadeOnDelete`.

**Kenapa cascade, bukan `nullOnDelete`** (sempat salah pilih): menull-kan akan menyisakan tumpukan baris tanpa
pemilik yang tidak bisa dijangkau query mana pun, tapi tetap menyimpan hal yang justru diminta dihapus
orangnya. Dan dipasang sebagai **constraint**, bukan model event, supaya berlaku juga untuk `DELETE` mentah.

### Profile menampilkan hanya yang benar-benar kita punya

Rata-rata top 50 (diberi label jumlah yang benar-benar dihitung, mis. "Top 4 average"), jumlah play, jumlah
chart, dan play terbaik. **Satu chart dihitung sekali, lewat hasil terbaiknya** — sepuluh percobaan di satu
lagu tidak boleh menyingkirkan sembilan lagu lain. Chart tanpa constant **tidak ikut peringkat sama sekali**;
constant karangan akan menghasilkan rata-rata yang terlihat yakin tapi salah.

**Rata-rata itu BUKAN Potential dan tidak boleh diberi label begitu** (§ Potential total). Halaman
menjelaskan alasannya, meneruskan teks yang sudah ditulis pemilik di mockup. Breakdown clear dan grafik
antar-upload yang ada di mockup sengaja absen — sumbernya gambar Best 50, baru ada di Fase 3.

**Diverifikasi end-to-end ke server asli:** register → login by nickname → login by Player ID → logout,
lalu profile dengan 4 play sungguhan menampilkan best play Extradimensional **13.001** dan Top 4 average
10.8001. Akun ujinya dihapus setelahnya.
