# Design System dan Identitas Visual — Akar

**Berkas:** `03-design-systems.md`  
**Produk:** Akar  
**Versi dokumen:** 1.1  
**Cakupan:** Workspace input, Auto Mode, editor diagram, canvas, diagnostics, tema diagram, ekspor SVG/PNG, dan perluasan halaman dokumentasi

Dokumen ini menetapkan identitas merek Akar, logo mark, tipografi, design tokens, visual diagram, komponen UI, responsivitas, dan aksesibilitas. Tujuannya adalah menghasilkan workspace yang bersih, elevated, presisi, ramah, dan mudah dipahami tanpa membuat diagram yang ambigu terlihat seolah-olah pasti benar. Tagline utama Akar adalah “Dari teks jadi struktur”.

---

## 1. Fondasi Brand dan Kepribadian Visual

### 1.1 Identitas resmi Akar

- **Nama resmi produk:** Akar.
- **Nama workspace:** Akar Studio, hanya digunakan bila konteks membutuhkan penjelasan bahwa pengguna sedang berada di workspace.
- **Deskripsi singkat opsional:** Akar — Text to Diagram.
- **Tagline utama:** **Dari teks jadi struktur**.

Gunakan nama Akar sebagai wordmark utama. Jangan menjadikan nama workspace atau deskripsi kategori sebagai nama produk pengganti.

### 1.2 Metafora inti: sistem akar

Akar adalah sistem yang bekerja di bawah permukaan untuk menggali, menata, dan menghubungkan informasi. Metafora ini mewakili fungsi produk:

- **Menggali:** parser mengekstrak pola dan informasi dari teks.
- **Menata:** struktur hierarki dan konsep menjadi lebih mudah dipahami.
- **Mengalirkan:** proses dan alur sistem ditampilkan secara berurutan.
- **Menghubungkan:** hubungan antarkomponen, perangkat, dan bagian informasi divisualisasikan.
- **Bekerja secara lokal:** pemrosesan berjalan langsung di browser, tanpa mengunggah konten pengguna ke server pemrosesan.

Metafora akar harus abstrak dan geometris, bukan ilustrasi akar realistis, tanah, atau tanaman dekoratif.

### 1.3 Kepribadian visual

Akar harus terasa:

- Modern, bersih, rapi, dan terstruktur.
- Organik secara halus, tetapi bukan kekanak-kanakan.
- Ramah dan tenang, bukan terlalu formal atau terlalu "tech-bro".
- Presisi dan dapat dipercaya tanpa menyiratkan parser selalu benar.
- Elevated, ringan, dan lega; gunakan gradasi lembut, transisi biru yang sangat halus, serta whitespace secukupnya.
- Empty state dan area canvas boleh memiliki kesan lapang seperti berada di atas awan, tetapi jangan memakai ilustrasi awan/gunung yang literal atau dekoratif besar.
- Canvas tetap menjadi fokus utama; dekorasi hanya menjadi lapisan pendukung.

Hindari neon, gradient agresif, glassmorphism berat, bayangan gelap, ilustrasi botani realistis, dekorasi akar yang padat, dan tampilan dashboard generik.

### 1.4 Logo / mark

Konsep mark Akar adalah bentuk geometris abstrak seperti akar yang membelah menjadi **tiga cabang utama**, mewakili keluarga diagram Flow, Hierarchy, dan Network.

Ketentuan:
- Bentuk modern dan ringkas, dengan sedikit gerakan naik/tumbuh.
- Hindari gambar akar realistis atau simbol tanaman/pohon generik.
- Mark harus tetap terbaca pada favicon dan ukuran navbar kecil.
- Versi monokrom hitam/putih harus tetap kuat dan tidak bergantung pada gradasi.
- Siapkan tiga variasi: full color (utama), monochrome, dan simplified (ukuran kecil).
- Gunakan SVG lokal buatan sendiri; jangan mengambil logo atau ikon dari CDN.
- Mark dapat digunakan sebagai watermark ekspor hanya jika pengguna mengaktifkannya; watermark tidak boleh mengganggu diagram atau menutupi node/edge.

### 1.5 Batas inspirasi kontekstual dan larangan identitas pihak lain

Atmosfer visual boleh terasa bersih, ringan, elevated, dan memiliki nuansa biru yang hidup. Filosofi pertumbuhan dapat hadir melalui bahasa dan metafora Akar. Semua inspirasi harus tetap abstrak dan generik.

Jangan menampilkan nama/inisial institusi pendidikan, nama lokasi institusi, logo atau wordmark institusi, slogan institusi, simbol afiliasi, ikon keagamaan/pesantren, atau elemen yang membuat produk terlihat sebagai proyek internal sekolah tertentu. Jangan meniru identitas visual pihak lain secara langsung. Akar harus tampak sebagai produk mandiri yang dapat digunakan siapa pun.

### 1.6 Hirarki prioritas brand

1. **Kejelasan fungsi:** orang langsung memahami Akar sebagai tool text-to-diagram.
2. **Kepercayaan struktur:** diagram dan relasi terasa dapat diperiksa serta tidak menyamarkan inferensi.
3. **Kepribadian Akar:** organik, bertumbuh, mengakar, dan menghubungkan.
4. **Atmosfer visual pendukung:** elevated, bersih, dan lega; tidak boleh mengalahkan tiga prioritas sebelumnya.

## 2. Prinsip Pengalaman Pengguna

1. **Input harus langsung terlihat.** Pengguna harus segera tahu tempat untuk paste atau mengetik teks.
2. **Auto Mode tidak boleh misterius.** Tampilkan jenis diagram yang dipilih dan alasan singkatnya.
3. **Diagram adalah fokus utama.** Canvas harus mendapat ruang yang cukup dan tidak dikalahkan oleh panel kontrol.
4. **Makna lebih penting daripada warna.** Tipe node, relasi, dan status inferensi harus memiliki label atau bentuk yang membantu.
5. **Jangan menyamarkan ketidakpastian.** Relasi inferred dan diagnostic harus dapat dibedakan dari relasi eksplisit.
6. **Setiap aksi memberi feedback.** Pengguna harus tahu apakah parsing, deteksi, rendering, atau ekspor berhasil.
7. **Plain Text harus mudah.** Structured Syntax adalah opsi presisi, bukan hambatan sebelum pengguna dapat mencoba.
8. **Jangan membebani pemula.** Istilah teknis boleh ditampilkan jika disertai penjelasan singkat.
9. **Hindari kepadatan.** Toolbar, editor, diagnostics, dan canvas harus memiliki hirarki yang jelas.
10. **Export harus dapat dipercaya.** Gambar hasil unduhan harus memuat seluruh diagram, bukan hanya bagian yang tampak di viewport.

## 3. Tipografi

Gunakan system font stack. Jangan memuat Google Fonts, font CDN, atau font eksternal pada MVP.

### 3.1 Font UI dan heading

Gunakan token:

```css
--font-ui: Inter, system-ui, -apple-system, BlinkMacSystemFont,
           "Segoe UI", Roboto, sans-serif;
```

`Inter` hanya digunakan jika tersedia secara lokal atau dibundel secara sah bersama aplikasi. Jika tidak tersedia, gunakan fallback sistem.

Gunakan font UI untuk:
- Heading dan judul.
- Label input.
- Deskripsi dan petunjuk.
- Tombol dan menu.
- Badge, status, diagnostics, dan tooltip.

### 3.2 Font kode dan input

Gunakan token:

```css
--font-code: "JetBrains Mono", "IBM Plex Mono", Menlo,
             Monaco, Consolas, "Courier New", monospace;
```

Font ini digunakan untuk:
- Editor Structured Syntax.
- Contoh input.
- Nama node/edge teknis bila memerlukan monospace.
- Metadata IP, VLAN, dan atribut database.
- Error location seperti nomor baris.

Jangan mengunduh font eksternal. Gunakan font lokal yang tersedia dan fallback monospace.

### 3.3 Skala tipografi

```css
:root {
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --heading-lg: 1.5rem;
  --heading-xl: 2rem;
  --heading-display: clamp(2rem, 4vw, 3rem);
}
```

Jaga hierarki ukuran agar nama diagram, label node, heading panel, dan teks bantuan mudah dibedakan. Jangan memakai ukuran display pada toolbar atau node.

## 4. Palet Warna dan Design Tokens

Seluruh warna, spacing, typography, radius, ukuran kontrol, dan layout utama harus didefinisikan sebagai CSS custom properties di file token utama.

### 4.1 Warna merek

```css
:root {
  --color-primary: #356CCB;
  --color-primary-hover: #2D5CB2;
  --color-primary-soft: #EAF1FF;

  --color-accent: #0F817C;
  --color-accent-soft: #E4F5F3;

  --color-bg: #F5F7FC;
  --color-surface: #FFFFFF;
  --color-surface-alt: #EDF2FA;

  --color-text-primary: #19263B;
  --color-text-secondary: #596A82;
  --color-border: #DCE4F0;

  --color-focus: #2F65C8;

  --color-atmosphere-start: #F8FAFE;
  --color-atmosphere-end: #EEF3FB;
}
```

Penggunaan:
- `--color-primary`: CTA utama, selected control, dan aksen identitas Akar.
- `--color-accent`: aksen teal untuk penanda pendukung dan elemen yang membutuhkan rasa hidup. Gunakan varian soft untuk latar; jangan memakai teal terang sebagai teks kecil di atas putih jika kontrasnya tidak memadai.
- `--color-bg`: latar aplikasi.
- `--color-surface`: editor, toolbar, panel, dan node.
- `--color-surface-alt`: canvas atau area pembeda yang lembut.
- `--color-text-primary`: judul dan teks utama.
- `--color-text-secondary`: instruksi dan deskripsi.
- `--color-border`: batas panel, node, dan kontrol.
- `--color-focus`: focus ring.

Warna adalah titik awal. Nilai final harus diperiksa kontrasnya pada komponen aktual.

### 4.2 Warna kategori node

Gunakan warna kategori yang lembut dan konsisten:

```css
:root {
  --node-system: #64748B;
  --node-process: #3B82F6;
  --node-decision: #D69E2E;
  --node-input: #0D9488;
  --node-action: #16A34A;
  --node-page: #6366F1;
  --node-device: #0F766E;
  --node-data: #8B5CF6;
  --node-generic: #64748B;
}
```

Makna:
- System/root: titik awal atau nama sistem.
- Process: langkah/proses.
- Decision: pertanyaan atau kondisi bercabang.
- Input: sensor, masukan, atau event.
- Action/output: aksi atau hasil.
- Page: halaman/route website.
- Device: perangkat atau komponen jaringan.
- Data: entitas atau komponen data ketika fitur terkait tersedia.
- Generic: node yang belum dapat diklasifikasikan.

Jangan menyampaikan tipe node hanya melalui warna. Gunakan label, ikon, atau bentuk node.

### 4.3 Warna edge dan status inferensi

```css
:root {
  --edge-explicit: #64748B;
  --edge-inferred: #94A3B8;
  --edge-warning: #D97706;

  --status-success: #15803D;
  --status-warning: #B7791F;
  --status-error: #B91C1C;
  --status-info: #2563EB;
}
```

Aturan:
- Relasi eksplisit menggunakan garis solid.
- Relasi inferred dapat menggunakan garis putus-putus dan label `Inferred` atau ikon informasi.
- Warning dan error harus disertai teks; jangan hanya mengandalkan warna.
- Jangan gunakan warna edge untuk menyimpulkan makna hubungan jika relation type sudah memiliki label eksplisit.

### 4.4 Kontras warna

- Targetkan kontras teks sesuai WCAG AA.
- Warna node boleh menjadi aksen latar lembut, tetapi teks harus tetap memiliki kontras memadai.
- Gunakan token foreground yang sesuai jika warna node terlalu terang.
- Periksa focus ring pada semua tema.
- Jangan menggunakan warna kategori yang sama dengan warna warning/error tanpa alasan yang jelas.

### 4.5 Spacing

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;
}
```

Gunakan spacing secara konsisten untuk padding editor, gap toolbar, jarak node, dan pemisahan panel. Jarak antar-node ditentukan layout engine; jangan mengatur jarak diagram hanya melalui margin CSS node.

### 4.6 Border radius, shadow, dan layout

```css
:root {
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-pill: 999px;

  --shadow-panel: 0 2px 12px rgba(25, 35, 56, 0.06);
  --shadow-node: 0 2px 8px rgba(25, 35, 56, 0.08);

  --nav-height: 60px;
  --studio-max-width: 1600px;
  --editor-min-width: 280px;
  --canvas-min-height: 520px;
}
```

Hindari shadow gelap berlebihan. Canvas dan node harus terlihat terpisah dari background tanpa efek dekoratif yang berat.

## 5. Isolasi CSS dan Struktur Stylesheet

### 5.1 Prefix class berdasarkan area

Gunakan prefix berikut:

| Prefix | Pemakaian |
|---|---|
| `.site-` | Navbar, footer, kontrol global, dan komponen lintas halaman |
| `.studio-` | Workspace utama, layout editor/canvas, toolbar, dan panel |
| `.editor-` | Textarea, input mode, syntax hint, dan contoh input |
| `.canvas-` | Canvas, zoom controls, fit-to-view, dan viewport |
| `.diagram-` | Node, edge label, node badge, dan diagram-specific styling |
| `.diagnostic-` | Warning, error, info panel, dan parser feedback |
| `.export-` | Tombol, dialog, dan feedback ekspor |
| `.guide-` | Dokumentasi dan panduan bila halaman Guide ditambahkan |
| `.landing-` | Landing page bila halaman tersebut ditambahkan |

Gunakan class konteks pada `<body>`:
- `page--studio` untuk workspace.
- `page--landing` untuk Landing bila digunakan.
- `page--guide` untuk Guide bila digunakan.

### 5.2 Batas selector global

- Selector global hanya untuk reset, design tokens, tipografi dasar, dan elemen fondasi.
- Komponen bersama wajib memakai prefix `.site-`.
- Jangan menggunakan `.card`, `.button`, `.container`, `header`, `main`, atau `section h2` untuk styling khusus satu area.
- Styling React Flow harus di-scope melalui wrapper `.studio-`/`.canvas-` dan selector komponen yang spesifik.
- Jangan mengubah style internal React Flow secara global jika hanya satu jenis node yang memerlukan perubahan.
- Hindari selector bertingkat panjang yang bergantung pada kedalaman DOM.
- Jangan mengandalkan urutan stylesheet untuk mengatasi konflik class.

### 5.3 Pembagian stylesheet

Struktur yang direkomendasikan:

```text
src/styles/
├── tokens.css          # Design tokens Light/Dark
├── global.css          # Reset, tipografi dasar, komponen .site-
├── studio.css          # Layout workspace dan editor
├── canvas.css          # Canvas controls dan viewport
├── diagram-nodes.css   # Custom node dan edge appearance
├── diagnostics.css     # Status parser dan warning
├── export.css          # Aksi dan feedback ekspor
└── guide.css           # Hanya jika Guide dibuat
```

Jangan memecah stylesheet terlalu kecil jika repository aktual lebih sederhana. Pertahankan isolasi dan tanggung jawab yang jelas.

### 5.4 Aturan perubahan CSS

- Jangan membuat style Landing atau Guide mengubah Studio.
- Saat mengubah class node custom, periksa semua node family yang menggunakan style tersebut.
- Jangan mengganti class secara massal tanpa regression check.
- Pastikan perubahan tema memengaruhi seluruh UI dan canvas, bukan hanya halaman luar.
- Uji node dan edge pada setiap tema.

---

## 6. Struktur dan Tata Letak UI

### 6.1 Arah visual workspace

Workspace adalah pusat produk dan harus dapat dicapai langsung saat aplikasi dibuka.

Prioritas visual:
1. Input editor dan canvas.
2. Toolbar serta pilihan diagram.
3. Detection result dan diagnostics.
4. Theme dan export actions.

Jangan membuat dashboard statistik, sidebar navigasi besar, atau hero marketing yang mendorong tool terlalu jauh ke bawah layar.

### 6.2 Kerangka halaman desktop

Susunan yang direkomendasikan:

1. **Navbar ringkas:** mark dan nama produk di kiri; bantuan/Guide dan tema bila tersedia di kanan.
2. **Toolbar Studio:** status Auto Mode, diagram type terdeteksi, orientation/layout, diagram theme, dan export.
3. **Workspace utama:** input editor di kiri dan canvas di kanan.
4. **Diagnostics strip/panel:** tampil jika terdapat info, warning, atau error.
5. **Status/footer ringkas:** indikator pemrosesan lokal atau hint keyboard jika memang berguna.

Editor dan canvas harus dapat di-resize atau disesuaikan lebarnya jika implementasi memungkinkan tanpa mengorbankan stabilitas.

### 6.3 Navbar dan identitas

- Tampilkan mark akar geometris Akar dan wordmark `Akar` di sisi kiri.
- Navbar harus ringkas; jangan menampilkan menu besar atau elemen dekoratif yang mengambil ruang workspace.
- Jangan membuat logo terlalu besar.
- Jangan menampilkan tagline panjang di navbar. Tagline utama dapat tampil di Landing atau konteks pengenalan produk.
- Jangan menggunakan wordmark atau simbol yang menyerupai identitas institusi pendidikan atau pihak lain.
- Jika ada link Guide, pastikan tidak mengalihkan perhatian dari workspace.
- Jangan memakai dekorasi robot/AI karena produk tidak menggunakan AI.

### 6.4 Editor input

Editor harus menyediakan:
- Label `Input`.
- Indikator mode input yang terdeteksi: Plain Text atau Structured Syntax.
- Textarea/editor dengan font monospace untuk syntax.
- Tombol contoh instan.
- Tombol clear/reset.
- Petunjuk singkat sintaks dan link ke Guide.
- Status karakter/baris atau ukuran input bila berguna.

Plain Text adalah jalur awal yang mudah. Structured Syntax dapat ditampilkan sebagai mode atau petunjuk tambahan, tetapi pengguna tidak boleh dipaksa mempelajarinya.

Jangan menambahkan syntax highlighting kompleks jika memperlambat MVP atau membuat paste sulit.

### 6.5 Canvas diagram

- Canvas harus menjadi area visual paling dominan.
- Gunakan background lembut bernuansa biru dingin, dengan rasa elevated dan bersih.
- Grid canvas harus sangat subtle; node dan edge tetap menjadi pusat perhatian.
- Jika memakai gradient, gunakan gradasi halus dengan kontras rendah dan jangan mengganggu pembacaan diagram.
- Node harus memiliki ruang cukup dan label terbaca.
- Edge harus mudah diikuti.
- Sediakan zoom in, zoom out, fit-to-view, dan reset layout.
- Tampilkan diagram family yang sedang aktif.
- Node yang inferred harus memiliki penanda yang dapat dipahami.
- Jika tidak ada graph, tampilkan empty state dengan instruksi paste atau pilih contoh.
- Jangan menampilkan diagram dummy seolah-olah hasil input pengguna.

### 6.6 Toolbar

Toolbar dapat memuat:
- Auto Mode indicator.
- Diagram type selector/override.
- Orientasi layout (TB/LR atau opsi relevan).
- Diagram theme selector.
- Diagnostics indicator.
- Export SVG.
- Export PNG.
- Copy Image jika didukung.

Prioritaskan tombol export tanpa membuat toolbar terlalu padat. Kelompokkan kontrol berdasarkan fungsi.

### 6.7 Diagnostics panel

- Pisahkan Info, Warning, dan Error.
- Tampilkan lokasi baris bila tersedia.
- Jelaskan apa yang diketahui, apa yang disimpulkan, dan apa yang belum diketahui.
- Gunakan bahasa yang dapat dipahami siswa.
- Sediakan link/fokus ke node terkait jika memungkinkan.
- Jangan menampilkan seluruh input sebagai bagian dari error message.
- Jangan menganggap warning sebagai kegagalan total.

Contoh micro-copy:
- `Relasi ini disimpulkan dari indentasi. Periksa apakah koneksinya benar.`
- `Cabang belum memiliki label. Gunakan label eksplisit jika ingin menampilkan Ya/Tidak.`
- `Jenis diagram terdeteksi sebagai Network Topology karena ditemukan pola perangkat jaringan.`
- `Sebagian baris belum dikenali. Input asli tetap dipertahankan.`

### 6.8 Node dan edge styling

Node:
- Memiliki bentuk dan aksen kategori yang konsisten.
- Label utama harus terbaca pada ukuran canvas umum.
- Metadata seperti IP/VLAN ditampilkan sebagai badge kecil.
- Jangan menampilkan metadata yang tidak ada pada input.
- Tipe inferred harus dapat dibedakan dari tipe eksplisit jika relevan.

Edge:
- Gunakan garis solid untuk relasi eksplisit.
- Gunakan garis dashed untuk relasi inferred.
- Tampilkan label branch atau connection bila diberikan.
- Hindari label terlalu panjang menutupi garis.
- Panah menunjukkan arah hanya jika relasi berarah.

### 6.9 Empty, loading, dan error state

**Empty state:**
- Instruksi paste teks.
- Tombol contoh instan.
- Preview kecil atau icon sederhana sebagai petunjuk, bukan diagram dummy.

**Loading state:**
- Hanya tampil bila parsing/layout benar-benar membutuhkan waktu.
- Jangan membuat spinner permanen untuk operasi instan.

**Error state:**
- Pesan menjelaskan jenis kegagalan.
- Input tetap tersedia.
- Berikan tindakan pemulihan seperti perbaiki syntax atau pilih diagram type.

### 6.10 Penggunaan ruang dan dekorasi

- Jangan menggunakan ilustrasi besar yang mengurangi ruang canvas.
- Empty state boleh memakai ilustrasi mark Akar yang minimal: tiga cabang geometris yang mulai tumbuh dari satu pangkal.
- Grid canvas boleh sangat halus dengan atmosfer bersih dan ringan.
- Hindari dekorasi yang terlihat seperti chatbot, akar realistis, atau tanaman dekoratif.
- Hindari dashboard cards yang tidak mendukung alur kerja.
- Whitespace dipakai untuk membedakan editor, canvas, toolbar, dan diagnostics.

### 6.11 Responsivitas komposisi

- **Desktop:** editor kiri, canvas kanan; toolbar horizontal.
- **Tablet:** panel dapat menggunakan rasio lebih seimbang atau tab Editor/Canvas.
- **Mobile:** editor dan canvas menggunakan tab atau susunan bertumpuk; toolbar dipadatkan menjadi kelompok kontrol yang tetap dapat dijangkau.
- Jangan memaksakan canvas terlalu kecil di samping editor pada ponsel.
- Pastikan kontrol zoom, fit, dan export tetap mudah digunakan.
- Hindari horizontal overflow pada seluruh halaman; canvas boleh memiliki viewport internal untuk pan/zoom.

---

## 7. Komponen UI dan Interaction States

### 7.1 Input editor

**Empty state:**
- Background surface.
- Placeholder singkat, bukan paragraf panjang.
- Tampilkan contoh input atau tombol template.

**Typing/paste state:**
- Focus ring terlihat.
- Teks wrapping atau horizontal scroll sesuai kebutuhan.
- Jangan kehilangan cursor position saat preview diperbarui.

**Invalid syntax state:**
- Jangan menghapus atau memodifikasi input.
- Tampilkan diagnostic terpisah dengan line number.
- Jangan mengubah error parser menjadi error runtime.

### 7.2 Input format indicator

- Tampilkan Plain Text atau Structured Syntax yang terdeteksi.
- Jangan membuat pengguna memilih format sebelum mengetik.
- Jika deteksi tidak pasti, gunakan label seperti `Format belum pasti`.
- Hindari persentase confidence yang memberi kesan probabilitas terkalibrasi.

### 7.3 Auto detection control

- Tampilkan Auto sebagai mode aktif secara default.
- Diagram type override harus mudah ditemukan tetapi bukan langkah wajib.
- Jelaskan alasan deteksi dalam satu kalimat.
- Jika override aktif, berikan cara kembali ke Auto.

### 7.4 Example templates

Sediakan tiga tombol:
- `Contoh RPL`.
- `Contoh TKJ`.
- `Contoh IoT`.

Klik template akan mengisi editor dan memicu pipeline yang sama seperti input pengguna. Beri label bahwa kontennya contoh. Jangan mengganti input pengguna tanpa tindakan yang jelas jika editor sudah berisi teks; gunakan konfirmasi atau mekanisme replace yang aman.

### 7.5 Tombol dan kontrol canvas

**Primary actions:**
- Export SVG.
- Export PNG.
- Copy Image jika browser mendukung.

**Secondary actions:**
- Fit to view.
- Reset layout.
- Clear input.
- Theme selector.
- Diagram type override.

Semua kontrol memiliki hover, active, disabled, dan focus states yang jelas.

### 7.6 Status deteksi dan diagnostics

- Gunakan badge dengan teks.
- Info tidak boleh terlihat seperti error.
- Warning harus menarik perhatian secukupnya tanpa menghalangi canvas.
- Error harus menyebut tindakan koreksi yang mungkin.
- Perubahan input harus memperbarui diagnostics yang relevan.

### 7.7 Feedback ekspor

Berikan feedback ketika:
- SVG berhasil dibuat.
- PNG berhasil dibuat.
- Clipboard copy berhasil.
- Clipboard tidak didukung.
- Export gagal.
- Hasil memiliki ukuran yang melebihi batas browser.

Jangan menyatakan berhasil sebelum aksi async selesai.

---

## 8. Tone of Voice dan Micro-copy

### 8.1 Karakter bahasa

Bahasa Akar harus:
- Ramah dan langsung.
- Tenang, tidak hiperbolis, serta tidak terdengar menghakimi.
- Sedikit organik melalui metafora menata, tumbuh, akar, cabang, dan hubungan.
- Mudah dipahami siswa tanpa mengharuskan mereka memahami istilah graph.
- Jujur mengenai apa yang terdeteksi, disimpulkan, dan belum diketahui parser.

Jangan memakai metafora tumbuh pada setiap kalimat. Kejelasan instruksi tetap lebih penting daripada permainan kata.

### 8.2 Micro-copy utama

| Lokasi | Teks yang direkomendasikan |
|---|---|
| Product wordmark | `Akar` |
| Tagline utama | `Dari teks jadi struktur` |
| Deskripsi singkat opsional | `Akar — Text to Diagram` |
| Workspace name | `Akar Studio` |
| Placeholder editor | `Tulis atau paste ide kamu di sini…` |
| Empty state canvas | `Paste ide kamu. Akar akan menumbuhkan strukturnya.` |
| Auto detection | `Akar mendeteksi: System Flow` |
| Alasan deteksi | `Terdeteksi dari pola proses dan percabangan.` |
| Inferred relation | `Relasi ini disimpulkan dari indentasi.` |
| Export berhasil | `Diagram siap dipakai di laporan atau slide.` |
| Privacy note | `Diproses langsung di browser. Tidak ada yang diunggah.` |
| Contoh instan | `Contoh RPL` · `Contoh TKJ` · `Contoh IoT` |

### 8.3 Diagnostics tone

- Gunakan kata seperti `Perlu diperiksa`, `Belum pasti`, `Baris belum dikenali`, dan `Relasi disimpulkan`.
- Jelaskan dampak dan langkah perbaikan, bukan menyalahkan pengguna.
- Bedakan Info, Warning, dan Error secara visual serta tekstual.
- Jangan menampilkan bahasa seolah sistem telah memahami maksud pengguna secara sempurna.

### 8.4 Klaim yang dilarang

Hindari kata-kata absolut atau klaim yang tidak didukung implementasi, termasuk:
- `Pasti benar`.
- `Memahami semua teks`.
- `AI-powered` atau `AI-generated`.
- `100% akurat`.
- `Semua format didukung`.
- `Tidak mungkin salah`.

## 9. Aksesibilitas

- Semua tombol dan kontrol memiliki accessible name.
- Editor memiliki label yang terhubung.
- Toolbar dapat digunakan dengan keyboard.
- Focus indicator harus terlihat.
- Jangan memakai warna sebagai satu-satunya penanda node type atau diagnostic.
- Node type harus memiliki label/ikon/teks yang bermakna.
- Sediakan ringkasan tekstual dari jumlah node, edge, dan diagnostics jika canvas sulit diakses teknologi bantu.
- Pastikan urutan tab logis antara editor, toolbar, diagnostics, dan export.
- Hormati `prefers-reduced-motion`.
- Tooltip tidak boleh menjadi satu-satunya sumber informasi.
- Dialog export atau menu harus dapat ditutup melalui keyboard.
- Kontras teks dan elemen interaktif harus diperiksa pada Light dan Dark Mode.

## 10. Responsivitas

- Desktop: editor dan canvas berdampingan.
- Tablet: editor/canvas dapat menggunakan split view atau tab.
- Mobile: gunakan tab Editor dan Diagram atau susunan bertumpuk.
- Toolbar dapat wrap atau menggunakan menu ringkas dengan label aksesibel.
- Node dalam canvas tidak harus mengikuti ukuran viewport; canvas menggunakan pan/zoom internal.
- Pastikan pengguna tetap dapat mencapai fit-to-view dan export pada ponsel.
- Periksa panjang label, structured syntax, metadata IP/VLAN, dan diagnostics agar tidak meluber.
- Jangan membuat seluruh halaman horizontal-scroll.

## 11. Ikon dan Aset Visual

- Gunakan ikon lokal dari Lucide React yang telah dibundel atau SVG buatan sendiri.
- Logo mark Akar harus berupa SVG geometris lokal dengan tiga cabang utama dan versi full-color, monochrome, serta simplified.
- Jangan memuat ikon dari CDN.
- Ikon perangkat dapat digunakan untuk sensor, router, switch, server, PC, database, dan halaman.
- Ikon bukan pengganti label.
- Hindari ilustrasi AI robot, magic wand, atau sparkle yang menyesatkan seolah produk memakai AI.
- Jangan menggunakan gambar eksternal sebagai bagian wajib rendering diagram.
- Pastikan ikon dapat diekspor ke SVG/PNG dengan benar; uji hasilnya.

---

## 12. Konsistensi Implementasi

- Seluruh token desain utama disimpan sebagai CSS custom properties.
- Gunakan class prefix yang disepakati.
- Komponen dengan fungsi sama memiliki interaction states konsisten.
- Warna node tidak boleh menjadi satu-satunya sumber makna.
- Explicit dan inferred relationship harus berbeda secara visual dan tekstual.
- Perubahan tema tidak boleh mengubah graph semantics.
- Pemindahan node tidak boleh mengubah edge atau relasi.
- Jangan menggunakan hard-coded color atau spacing berulang jika token tersedia.
- Prioritaskan keterbacaan, aksesibilitas, dan kebenaran struktur di atas efek visual.
- Jangan mengklaim export berkualitas tinggi sebelum hasil aktual diuji.

---

## 13. Sistem Navigasi dan Navbar

### 13.1 Aturan global

Untuk MVP satu halaman, navbar dibuat ringkas dan berfokus pada workspace. Komponen yang dapat ditampilkan:

- Mark dan wordmark produk.
- Link Guide atau bantuan jika halaman Guide tersedia.
- Kontrol tema jika sudah masuk scope.
- Status pemrosesan lokal bila berguna.

Jangan menambah menu navigasi yang tidak memiliki halaman atau fungsi nyata.

### 13.2 Posisi navbar

- Navbar dapat menggunakan posisi sticky atau fixed sesuai ruang workspace.
- Jika fixed, konten harus memiliki offset agar toolbar/editor tidak tertutup.
- Navbar tidak boleh menutupi dialog, menu, tooltip, atau focus ring.
- Pada mobile, kontrol tambahan dapat masuk menu ringkas yang aksesibel.

### 13.3 Gaya navbar

- Latar solid dengan border halus.
- Mark/wordmark tidak terlalu dominan.
- Tidak memakai hero banner pada area navbar.
- Konsisten pada Light dan Dark Mode.

## 14. Sistem Bahasa

### 14.1 Bahasa MVP

Bahasa Indonesia menjadi bahasa utama MVP karena sasaran utama adalah siswa yang menggunakan konteks SKL di Indonesia.

Jangan mengimplementasikan bilingual EN/ID kecuali pengguna menyetujuinya atau masuk roadmap yang disepakati.

### 14.2 Perluasan bahasa

Jika bilingual ditambahkan:
- Kamus terjemahan harus lokal.
- Jangan menggunakan API translation.
- Semua label, tooltip, diagnostic, error, aria-label, contoh, dan Guide harus diterjemahkan.
- Structured Syntax keywords tidak boleh diterjemahkan jika grammar mengharuskan token tertentu; label natural-language tetap dapat berubah bahasa.
- Jangan menerjemahkan teks input pengguna.

## 15. Light dan Dark Mode

### 15.1 Prinsip tema

Light Mode menjadi baseline visual MVP. Dark Mode dapat ditambahkan jika waktu dan pengujian memungkinkan.

Dark Mode harus:
- Menggunakan surface gelap yang tidak hitam murni.
- Menjaga keterbacaan node dan edge.
- Mempertahankan kontras diagnostics.
- Tidak mengubah warna kategori menjadi neon.
- Memastikan canvas grid tetap subtle.

### 15.2 Contoh token tema

```css
:root {
  color-scheme: light;
  --color-bg: #F5F7FC;
  --color-surface: #FFFFFF;
  --color-surface-alt: #EDF2FA;
  --color-text-primary: #19263B;
  --color-text-secondary: #596A82;
  --color-border: #DCE4F0;
  --color-primary: #356CCB;
  --color-accent: #0F817C;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --color-bg: #111A2A;
  --color-surface: #19263A;
  --color-surface-alt: #202F45;
  --color-text-primary: #E8EEF8;
  --color-text-secondary: #AAB8CC;
  --color-border: #35445A;
  --color-primary: #8EB5FF;
  --color-accent: #54C9C0;
}
```

Nilai tema di atas adalah token acuan Akar. Tetap uji kontras teks, badge, edge, dan focus ring pada komponen aktual sebelum rilis; jangan mengganti primary atau accent dengan warna yang gagal memenuhi kontras yang dibutuhkan.

### 15.3 Perilaku tema

- Jika kontrol tema tersedia, sediakan Light, Dark, dan/atau System sesuai kompleksitas.
- Jika preferensi belum dipilih, gunakan `prefers-color-scheme`.
- Jika preferensi disimpan, simpan hanya pilihan tema non-sensitif.
- Tangani kegagalan `localStorage` dengan fallback.
- Jangan menyimpan input atau graph bersama preferensi tema.

## 16. Landing Page

Landing Page bukan fokus utama MVP. Jika dibuat:

### 16.1 Arah desain

Landing harus langsung menjelaskan bahwa produk mengubah teks menjadi diagram. Jangan menambahkan klaim AI. Gunakan screenshot aplikasi aktual atau diagram contoh yang berasal dari fixture yang tersedia.

### 16.2 Susunan konten

1. Wordmark `Akar` dan tagline `Dari teks jadi struktur`.
2. Deskripsi singkat yang menjelaskan text-to-diagram tanpa klaim AI.
3. CTA utama menuju Akar Studio.
3. Tiga contoh keluarga diagram inti.
4. Cara kerja singkat.
5. Keterangan no AI API dan pemrosesan lokal.
6. Batasan auto-detection yang disampaikan secara jujur.
7. Kalimat opsional yang netral seperti `Dibuat dengan semangat tumbuh` bila cocok dengan konteks.
8. Link ke Guide jika tersedia.

Jangan membuat landing panjang yang menunda akses ke tool.

## 17. Guide Page

### 17.1 Prinsip layout

Guide bersifat ringkas, terstruktur, dan mudah dipindai. Pada desktop gunakan daftar isi sederhana; pada mobile ubah menjadi menu ringkas.

### 17.2 Hierarki konten

Guide setidaknya menjelaskan:
- Cara memulai dan paste input.
- Perbedaan Plain Text dan Structured Syntax.
- Cara kerja Auto Mode.
- Keluarga diagram yang didukung.
- Cara membaca node dan edge.
- Arti relasi inferred.
- Cara memberi label cabang decision.
- Format Network Topology.
- Diagnostics dan troubleshooting.
- Ekspor SVG/PNG dan Copy Image.
- Privasi serta batasan parser.

Jangan mendokumentasikan diagram type yang belum tersedia seolah-olah sudah berfungsi.

### 17.3 Contoh dokumentasi

- Gunakan input fiktif.
- Gunakan IP dokumentasi/private yang tidak sensitif jika contoh jaringan membutuhkan alamat.
- Jangan memasukkan password, API key, token, atau data pribadi.
- Beri label pada contoh yang hanya ilustratif.

---

## 18. Responsivitas dan Aksesibilitas Lintas Halaman

- Workspace harus tetap menjadi fokus pada desktop.
- Canvas dan editor harus dapat digunakan pada tablet dan mobile.
- Navbar tidak boleh menutupi kontrol utama.
- Guide harus mudah dinavigasi dengan keyboard.
- Tema tidak boleh mengurangi keterbacaan node, edge, atau diagnostics.
- Focus indicator harus terlihat pada seluruh kontrol.
- Perubahan bahasa di masa depan tidak boleh membuat toolbar overflow.
- Jangan menggunakan warna sebagai satu-satunya cara menyampaikan makna.
- Pastikan control labels tetap jelas pada layar sempit.

## 19. Aturan Preferensi Antarmuka dan Privasi

Pada MVP:
- Input, graph, diagnostics, posisi node, dan hasil ekspor tidak disimpan otomatis.
- Tidak ada analytics atau telemetry.
- Tidak ada pengiriman konten diagram ke layanan eksternal.
- Jika theme preference disimpan, batasi ke pilihan tema non-sensitif yang disetujui.
- Jika fitur project save ditambahkan di masa depan, harus berupa tindakan eksplisit pengguna dan menggunakan file lokal.
- Jangan menggunakan browser storage untuk menyimpan input secara diam-diam.

---

**Arah visual akhir:** Akar harus terasa modern, bersih, terstruktur, dan organik secara halus. Metafora akar hadir melalui mark geometris tiga cabang, bahasa pertumbuhan yang seperlunya, serta pengalaman yang menggali, menata, dan menghubungkan informasi. Biru menjadi identitas utama; teal menjadi aksen pendukung. Canvas tetap menjadi fokus. Diagnostics membantu pengguna memahami ketidakpastian; export membawa hasil ke laporan dan presentasi. Visual tidak boleh menutupi batas parser atau mengubah dugaan menjadi fakta.
