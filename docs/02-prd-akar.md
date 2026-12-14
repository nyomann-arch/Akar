# Dokumen Kebutuhan Produk (PRD) — Akar

**Nama Produk:** Akar  
**Deskripsi positioning:** Akar adalah workspace client-side untuk mengubah teks, catatan, dan struktur informasi menjadi diagram visual yang dapat diedit serta diekspor untuk dokumentasi dan presentasi.  
**Tagline:** Dari teks jadi struktur  
**Nama workspace:** Akar Studio (opsional, hanya saat membutuhkan konteks workspace)  
**Deskripsi singkat:** Akar — Text to Diagram  
**Versi dokumen:** 1.1  
**Versi produk:** MVP 0.1 (rencana awal; belum menyatakan implementasi selesai)  
**Status:** Source of truth kebutuhan produk dan roadmap MVP  
**Jenis Produk:** Universal text-to-diagram web utility  
**Arsitektur:** Aplikasi web statis; parsing, klasifikasi, graph generation, layout, rendering, dan ekspor berjalan di browser

---

## 1. Ringkasan Produk

Akar adalah web tool yang membantu siswa dan pengguna umum mengubah input tekstual menjadi representasi visual. Pengguna dapat memasukkan **Plain Text** atau **Structured Syntax**. Sistem secara default menjalankan **Auto Mode** untuk mendeteksi format, memilih jenis diagram yang paling sesuai, membangun graph, menghitung layout, dan merender hasil.

Produk bukan chatbot dan tidak menggunakan AI API. "Kecerdasan" produk berasal dari parser deterministik, aturan klasifikasi, validator graph, algoritma layout, dan renderer visual.

### 1.1 Input yang didukung

1. **Plain Text:** teks bebas, heading, bullet, daftar bernomor, indentasi, tanda panah, dan pola teknis sederhana.
2. **Structured Syntax:** format tekstual ringan dan terdokumentasi untuk mendeklarasikan tipe node, hubungan, label cabang, dan metadata.

Kedua format merupakan pilihan input yang didukung. Auto Mode tetap menjadi perilaku default; pengguna tidak wajib memilih parser terlebih dahulu.

### 1.2 Keluarga diagram inti MVP

1. **Flow & System Flow:** flowchart, user flow, process workflow, dan system flow.
2. **Hierarchy & Concept:** mind map, hierarchy, organization-like tree, dan sitemap sederhana jika informasi halaman tersedia.
3. **Network Topology:** perangkat jaringan dan koneksi eksplisit atau relasi parent-child yang ditandai sebagai inferensi.

Keluarga di atas memungkinkan tiga skenario utama: alur aplikasi RPL, topologi jaringan TKJ, dan bagan sistem/proyek IoT atau proyek umum.

### 1.3 Arah pengembangan berikutnya

Arsitektur harus dapat diperluas ke ERD/database schema, timeline/Gantt, UML class/sequence/component, dan visualisasi lain. Tipe-tipe tersebut bukan bagian dari acceptance baseline MVP sampai grammar, parser, validator, layout, renderer, dan test case masing-masing disetujui.

### 1.4 Prinsip inti

- Tanpa AI API.
- Tanpa backend pemrosesan.
- Input dan graph diproses lokal di browser.
- Auto detection menjadi default, tetapi jenis diagram dapat dikoreksi pengguna.
- Hasil parser harus dapat ditelusuri ke baris sumber.
- Relasi hasil inferensi harus dibedakan dari relasi eksplisit.
- SVG dan PNG merupakan output utama.
- Ketidakpastian harus ditampilkan, bukan disembunyikan.

## 2. Masalah yang Diselesaikan

Siswa sering memiliki ide, catatan, atau hasil brainstorming dalam bentuk teks panjang dan daftar yang belum terstruktur. Teks tersebut sulit langsung digunakan sebagai:

- Diagram alur aplikasi dalam proposal atau README.
- Topologi perangkat dan jaringan.
- Bagan cara kerja sistem IoT.
- Peta konsep untuk laporan dan presentasi.
- Struktur halaman atau organisasi proyek.

Menggambar ulang informasi secara manual di aplikasi diagram dapat memakan waktu. Sementara itu, chatbot umum dapat membantu menyusun gagasan tetapi biasanya memberikan jawaban tekstual; chatbot bukan pengganti editor diagram yang dapat mengubah struktur input menjadi visual yang dapat diperiksa dan diekspor.

Akar menjembatani tahap antara teks dan dokumentasi visual: pengguna memasukkan teks, aplikasi mengubahnya menjadi graph terstruktur, lalu merender diagram yang dapat digunakan dalam dokumen atau presentasi.

## 3. Tujuan Produk

### 3.1 Tujuan utama

- Mengubah teks biasa atau structured syntax menjadi diagram visual.
- Mendukung beberapa keluarga diagram dalam satu workspace.
- Mengurangi pekerjaan menggambar node dan garis secara manual.
- Membantu siswa melihat struktur, cabang, komponen, dan hubungan informasi.
- Menunjukkan bagian yang ambigu, tidak lengkap, atau tidak didukung parser.
- Menyediakan ekspor SVG dan PNG yang dapat digunakan dalam laporan, proposal, README, dan slide.
- Berjalan tanpa AI API dan tanpa backend pemrosesan.
- Mempertahankan arsitektur universal yang dapat ditambah parser baru tanpa merusak parser yang sudah ada.

### 3.2 Bukan tujuan produk

- Bukan chatbot atau generator ide proyek.
- Bukan sistem yang memahami semua bahasa alami secara sempurna.
- Bukan pengganti review teknis oleh mentor atau engineer.
- Bukan alat yang dapat membuktikan topologi jaringan benar secara fisik hanya dari daftar perangkat.
- Bukan alat yang dapat menghasilkan ERD akurat tanpa informasi entitas, atribut, dan relasi.
- Bukan editor diagram profesional dengan seluruh kemampuan manual draw.io/Figma.
- Bukan platform kolaborasi, cloud storage, atau project management.
- Bukan layanan validasi kode, konfigurasi jaringan, keamanan IoT, atau correctness sistem.
- Bukan produk AI dan tidak boleh mengklaim menggunakan AI.

## 4. Pengguna Sasaran

### Pengguna utama

1. **Siswa SMP:** membuat peta konsep, bagan cara kerja proyek, dan diagram presentasi.
2. **Siswa SMK RPL:** membuat user flow, flowchart, process flow, dan sitemap sederhana.
3. **Siswa SMK TKJ:** membuat network topology dan diagram infrastruktur sederhana.
4. **Siswa yang menyusun SKL:** mengubah catatan atau hasil brainstorming menjadi visual untuk proposal, laporan, README, buku karya, dan slide.

### Pengguna sekunder

5. **Mentor/pembimbing:** meninjau struktur proyek yang disampaikan siswa.
6. **Guru:** membuat materi dan diagram penjelasan.
7. **Tim proyek kecil:** menyusun gambaran sistem atau alur kerja.

## 5. Prinsip Produk

### 5.1 Satu workspace, beberapa keluarga diagram

Pengguna tidak perlu membuka aplikasi terpisah untuk flowchart, hierarchy, dan network topology. Semua keluarga diagram inti menggunakan satu alur input, satu model graph internal, satu canvas, dan satu sistem ekspor.

### 5.2 Both: Plain Text dan Structured Syntax

Plain Text memberikan pengalaman yang mudah: pengguna dapat langsung paste teks dari chatbot atau catatan. Structured Syntax memberi kontrol dan presisi lebih tinggi. Keduanya harus menghasilkan Universal Intermediate Representation (IR) yang sama.

### 5.3 Auto sebagai default

Sistem mencoba mendeteksi format dan jenis diagram secara otomatis. Pengguna tidak diwajibkan menentukan jenis diagram sebelum memasukkan teks. Pengguna tetap boleh mengganti jenis diagram jika deteksi kurang tepat.

### 5.4 Transparansi inferensi

Sistem harus membedakan:
- Relasi eksplisit yang ditulis dengan sintaks hubungan.
- Relasi hierarkis yang berasal dari indentasi.
- Tipe node yang terdeteksi melalui aturan.
- Tipe atau relasi yang belum dapat dipastikan.

Relasi inferred harus dapat dikenali di UI dan tidak boleh dipresentasikan sebagai koneksi teknis yang pasti.

### 5.5 Deterministik dan tanpa AI API

Input yang sama dengan versi parser dan aturan yang sama harus menghasilkan output struktur yang konsisten. Tidak ada request ke model AI eksternal.

### 5.6 Output siap pakai

Diagram harus dapat di-fit ke canvas, diperiksa, dan diekspor tanpa terpotong. Kualitas visual penting, tetapi kebenaran struktur lebih penting.

### 5.7 Sederhana dan inklusif

UI harus ramah untuk siswa yang tidak memahami istilah graph. Teks bantuan, contoh, dan error message harus menjelaskan tindakan berikutnya dengan bahasa yang sederhana.


### 5.8 Identitas produk

- Nama resmi: **Akar**.
- Nama workspace yang dapat digunakan bila konteks membutuhkan: **Akar Studio**.
- Deskripsi singkat opsional: **Akar — Text to Diagram**.
- Tagline utama: **Dari teks jadi struktur**.
- Metafora brand adalah sistem akar abstrak yang menggali informasi, membentuk hierarki, mengalirkan proses, dan menghubungkan bagian.
- Identitas visual menggunakan biru sebagai warna utama dan teal sebagai aksen hidup; detail token ditetapkan di `03-design-systems.md`.
- Pengalaman harus terasa bersih, modern, terstruktur, ramah, tenang, dan jujur terhadap batas parser.
- Jangan menampilkan nama/inisial institusi pendidikan, logo atau wordmark institusi, slogan institusi, atau simbol afiliasi. Akar harus berdiri sebagai produk mandiri yang relevan bagi pengguna di luar konteks sekolah mana pun.
- Jangan menyebut Akar sebagai AI-powered atau mengklaim memahami semua teks. Produk menggunakan parsing dan algoritma deterministik tanpa AI API.
- Urutan prioritas: kejelasan fungsi, kepercayaan struktur, kepribadian Akar, lalu atmosfer visual pendukung.

## 6. Ruang Lingkup MVP

### 6.1 Termasuk dalam scope

- Satu workspace diagram berbasis browser.
- Input Plain Text melalui paste atau mengetik.
- Input Structured Syntax dengan dokumentasi format.
- Auto Mode sebagai default.
- Auto format detection.
- Auto diagram family detection berdasarkan pola dan aturan deterministik.
- Pilihan manual diagram type sebagai override/fallback, bukan langkah wajib.
- Text normalization: BOM, line ending, tab/space, bullet, numbered list, variasi arrow.
- Flow & System Flow parser.
- Hierarchy & Concept parser.
- Network Topology parser.
- Universal Intermediate Representation (IR).
- Node types dasar: system/root, process, decision, input/sensor, action/output, page, device, dan generic.
- Edge types dasar: hierarchy/contains, sequence/transition, branch, and network connection.
- Graph validation dan parsing diagnostics.
- Penandaan explicit vs inferred relationship.
- Layout engine untuk layered flow dan hierarchy; network layout yang sesuai dengan batas MVP.
- Canvas dengan zoom, pan, fit-to-view, dan pemindahan posisi node.
- Theme/style switcher yang mengubah tampilan diagram tanpa mengubah semantik.
- Export SVG.
- Export PNG.
- Copy Image jika Clipboard API browser mendukung; sediakan fallback download.
- Contoh input instan untuk skenario RPL, TKJ, dan IoT/proyek umum.
- Pengujian parser dan test fixtures untuk input valid, ambigu, dan tidak didukung.
- Static deployment tanpa backend.

### 6.2 Di luar scope MVP

- AI API, chatbot, atau natural-language understanding berbasis LLM.
- ERD/database schema penuh.
- Timeline/Gantt penuh.
- UML class, sequence, dan component diagrams.
- Import dari draw.io, Visio, Figma, Mermaid, atau format diagram eksternal.
- Export PDF atau PowerPoint.
- Kolaborasi real-time.
- Login dan akun pengguna.
- Cloud save dan sinkronisasi lintas perangkat.
- Sinkronisasi dua arah penuh antara source text dan semua edit pada canvas.
- Undo/redo kompleks.
- Library template yang besar.
- Diagram tak terbatas tanpa batas input.
- Klaim bahwa auto-detection selalu benar.
- Klaim bahwa diagram yang dibuat otomatis telah diverifikasi secara teknis.
- Offline caching/PWA/Service Worker kecuali disetujui sebagai scope terpisah.

### 6.3 Batas ukuran dan beban

MVP harus memiliki batas input dan jumlah node yang diuji. Angka batas final harus ditetapkan setelah benchmark pada perangkat target. Jangan mengklaim kapasitas atau performa tertentu sebelum pengujian. Jika input melampaui batas, tampilkan pesan yang jelas dan jangan membekukan UI tanpa feedback.

## 7. Input dan Alur Pengguna

### 7.1 Area input

Workspace menyediakan satu editor input utama. Pengguna dapat paste atau mengetik teks. Input dapat berupa Plain Text atau Structured Syntax. UI boleh menampilkan label mode yang dideteksi, tetapi pengguna tidak diwajibkan memilih mode secara manual.

### 7.2 Metode input

1. **Paste:** pengguna menempelkan teks dari ChatGPT, Gemini, editor, atau dokumen lain.
2. **Typing:** pengguna menulis atau memperbaiki teks langsung di editor.
3. **Example templates:** pengguna memilih contoh RPL, TKJ, atau IoT/proyek umum untuk memahami format dan hasil.
4. **Structured Syntax:** pengguna mengikuti grammar yang disediakan untuk relasi yang lebih presisi.

### 7.3 Auto Mode dan override

- Auto Mode aktif secara default.
- Sistem mendeteksi pola input dan memilih diagram family paling sesuai.
- UI menampilkan jenis diagram yang dipilih dan alasan singkat, misalnya "terdeteksi sebagai Network Topology karena berisi perangkat jaringan dan relasi koneksi".
- Pengguna dapat mengganti diagram type secara manual jika hasil deteksi tidak sesuai.
- Pengguna tidak boleh dipaksa memilih mode sebelum input.
- Jika beberapa jenis diagram memiliki kecocokan serupa, pilih interpretasi konservatif dan tampilkan alternatif atau diagnostic.
- Skor internal boleh dipakai untuk ranking, tetapi angka confidence tidak boleh disebut probabilitas kebenaran.

### 7.4 Alur utama

1. Pengguna membuka Akar.
2. Pengguna paste atau mengetik teks.
3. Input dinormalisasi tanpa mengubah teks sumber.
4. Auto Detector menilai format dan jenis diagram.
5. Parser yang sesuai menghasilkan IR.
6. Validator memeriksa struktur dan menghasilkan diagnostics.
7. Layout Engine menghitung posisi node dan jalur edge.
8. Renderer menampilkan diagram di canvas.
9. Pengguna meninjau peringatan, mengganti diagram type bila perlu, mengubah tema, zoom/pan, atau merapikan posisi node.
10. Pengguna mengekspor SVG/PNG atau menyalin gambar bila didukung.
11. Pengguna dapat mengosongkan workspace dan memulai input baru.

Preview dapat diperbarui otomatis setelah input berubah dengan debounce yang terukur. Jangan menyatakan bahwa debounce menjamin 60 FPS. Jika input terlalu besar, gunakan status pemrosesan dan batasan yang jelas.

## 8. Aturan Input dan Parsing

Parser harus deterministik, terdokumentasi, dan mendukung subset sintaks yang jelas. Aplikasi tidak mengklaim memahami semua teks bebas atau seluruh format Markdown.

### 8.1 Normalisasi teks

Sebelum parser berjalan:

1. Pertahankan teks sumber asli untuk ditampilkan kembali.
2. Buat salinan normalisasi internal untuk parsing.
3. Hilangkan BOM di awal teks bila ada.
4. Normalisasi line ending `CRLF` dan `CR` menjadi `LF` pada salinan parsing.
5. Kenali tab dan spasi awal sebagai indentasi; gunakan kebijakan indentasi konsisten.
6. Kenali bullet umum (`-`, `*`, `•`) dan nomor daftar (`1.`, `1)`) sebagai marker, bukan bagian label.
7. Normalisasi arrow umum `→`, `➜`, `=>` menjadi token panah internal yang setara dengan `->`.
8. Abaikan baris kosong tanpa menghilangkan nomor baris sumber.
9. Jangan menghapus tanda baca yang bermakna di dalam label.
10. Jika indentasi campur atau tidak konsisten, buat diagnostic dan gunakan interpretasi konservatif.

### 8.2 Aturan Plain Text

Plain Text mendukung beberapa pola:

**A. Indentation hierarchy**

```text
Smart Trash Bin
  Sensor Ultrasonik
    Deteksi jarak tangan?
      Servo Terbuka
      Tetap Tertutup
  Sensor Penuh
    Kirim Notifikasi Telegram
```

Aturan:
- Baris tanpa indentasi dapat menjadi root.
- Baris yang lebih menjorok menjadi child dari parent terdekat yang valid.
- Indentasi menghasilkan relasi hierarchy/contains secara default.
- Jika parser memilih System Flow karena terdapat pola decision/action, relasi tertentu dapat dipetakan ke flow hanya berdasarkan aturan family yang terdokumentasi.
- Multiple roots diperbolehkan.
- Node dengan label sama tetap mendapat ID berbeda kecuali pengguna secara eksplisit menghubungkannya.

**B. Arrow sequence**

```text
Mulai -> Login -> Dashboard -> Selesai
```

Aturan:
- Panah eksplisit menghasilkan edge berarah.
- Rantai panah menghasilkan urutan edge antar-node.
- Panah harus dipisahkan hanya di luar tanda kutip atau delimiter yang didukung.
- Arrow yang tidak memiliki sumber atau tujuan menghasilkan diagnostic.
- Panah tidak secara otomatis berarti koneksi fisik jaringan kecuali konteks/parser Network Topology dipilih.

**C. Decision heuristic**

```text
Akun valid?
  Dashboard
  Pesan error
```

Aturan:
- Label berakhiran `?` dapat menjadi kandidat decision.
- Tanda tanya saja tidak cukup untuk mengubah semua kalimat menjadi decision; konteks dan child/outgoing branch juga diperiksa.
- Anak langsung dari decision dapat menjadi target cabang.
- Jika pengguna tidak menulis label cabang, gunakan label netral `Cabang 1`, `Cabang 2`, dan seterusnya.
- Jangan otomatis mengarang label `Ya` dan `Tidak`.
- Label eksplisit seperti `Ya: Dashboard` atau structured edge `--Ya-->` boleh digunakan sebagai branch label.
- Jika hanya ada satu child, tampilkan diagnostic bahwa cabang belum lengkap bila konteks mengharapkan lebih dari satu hasil.

**D. Tipe node berbasis pola**

- Kata seperti `sensor`, `input`, `deteksi` dapat menjadi petunjuk input.
- Kata seperti `servo`, `kirim`, `tampilkan`, `aktifkan` dapat menjadi petunjuk action/output.
- Teks yang diawali `/` dapat menjadi kandidat page/route.
- Kata `router`, `switch`, `access point`, `server`, `PC`, `VLAN`, `IP` dapat menjadi petunjuk network node/metadata.
- Kata kunci adalah heuristic, bukan bukti semantik. Tipe yang dihasilkan dapat ditandai sebagai inferred.

### 8.3 Structured Syntax

Structured Syntax harus ringan, mudah dibaca, dan lebih eksplisit daripada Plain Text. Grammar MVP minimum:

**Node bertipe dan hierarchy:**

```text
[system] Smart Trash Bin
  [sensor] Sensor Ultrasonik
    [decision] Deteksi jarak tangan?
      [action] Servo Terbuka
      [action] Tetap Tertutup
  [sensor] Sensor Penuh
    [action] Kirim Notifikasi Telegram
```

**Hubungan dengan label eksplisit:**

```text
[decision] Akun valid?
  --Ya--> [page] Dashboard
  --Tidak--> [process] Tampilkan pesan error
```

Aturan untuk edge berlabel:
- Baris `--label--> [type] Target` harus menjadi child dari node sumber yang sudah dideklarasikan.
- Node sumber adalah deklarasi node terdekat pada level indentasi parent.
- Baris tersebut membuat edge dari node sumber ke target sekaligus mendeklarasikan target node.
- Label edge adalah teks di antara `--` dan `-->`.
- Jika tidak ada node sumber yang valid, hasilkan diagnostic.

**Hubungan network eksplisit:**

```text
[device] ISP Modem | ip=192.168.1.1
  --uplink--> [router] Router MikroTik Utama
    --link--> [switch] Switch Lab RPL | vlan=10
      --port--> [pc] PC Siswa
    --link--> [switch] Switch Lab TKJ | vlan=20
      --port--> [server] Server Lokal
    --wireless--> [access-point] Access Point Asrama
```

Setiap edge menghubungkan node parent ke node target yang dideklarasikan pada baris tersebut. Level indentasi target menentukan node induk untuk deklarasi edge berikutnya.

Ketentuan:
- Tipe dalam bracket harus berasal dari daftar node type yang didukung: `system`, `root`, `process`, `decision`, `input`, `sensor`, `action`, `output`, `page`, `device`, `router`, `switch`, `server`, `modem`, `access-point`, `pc`, atau `generic`.
- Metadata menggunakan format key-value yang didefinisikan.
- Parser harus menolak atau memberi warning untuk tipe/metadata yang tidak dikenal.
- Jangan mengeksekusi expression, script, HTML, atau kode apa pun dari input.
- Structured Syntax tidak boleh dianggap sebagai bahasa pemrograman.
- Grammar lengkap dan contoh wajib ditempatkan di Guide.

### 8.4 Network metadata dan relasi

- IPv4-like string dapat dikenali sebagai kandidat metadata IP; jangan menganggapnya valid secara konfigurasi tanpa validator khusus.
- `VLAN 10` dapat dikenali sebagai metadata VLAN.
- Nama perangkat dapat digunakan sebagai petunjuk tipe node.
- Relasi koneksi yang ditulis dengan arrow eksplisit dapat ditampilkan sebagai koneksi.
- Relasi yang hanya berasal dari indentasi harus ditandai inferred/provisional.
- Jangan menebak interface, port, subnet mask, gateway, routing, protocol, atau koneksi fisik yang tidak disebutkan.
- Kesamaan VLAN atau subnet tidak otomatis membuktikan dua perangkat saling terhubung.

### 8.5 Parsing diagnostics

Setiap diagnostic sekurang-kurangnya berisi:
- Severity: `info`, `warning`, atau `error`.
- Kategori: syntax, ambiguity, unsupported feature, graph integrity, atau inference.
- Nomor baris atau rentang sumber jika tersedia.
- Pesan singkat yang menjelaskan masalah.
- Saran koreksi bila dapat ditentukan tanpa mengarang.
- Referensi node/edge yang terdampak bila ada.

Jangan menampilkan seluruh baris input di diagnostic jika tidak dibutuhkan.

### 8.6 Aturan anti-halusinasi parser

Parser tidak boleh:
- Mengubah cabang pertama/kedua menjadi Ya/Tidak tanpa aturan atau label eksplisit.
- Menambahkan waktu, jarak, threshold, IP, VLAN, port, atau konfigurasi yang tidak ada pada input.
- Menyimpulkan koneksi jaringan fisik hanya dari urutan daftar.
- Mengubah daftar komponen menjadi urutan proses jika input hanya menunjukkan hubungan hierarkis.
- Menggabungkan node identik secara otomatis.
- Mengklaim diagram telah tervalidasi secara teknis hanya karena graph dapat dirender.

## 9. Auto Detection dan Parser Registry

### 9.1 Tujuan Auto Detector

Auto Detector menentukan parser dan diagram family yang paling sesuai tanpa meminta pengguna memilih terlebih dahulu.

### 9.2 Aturan pemilihan parser

Urutan prioritas:
1. Structured Syntax yang eksplisit dan valid.
2. Pola relasi eksplisit dan branch label.
3. Arrow sequence dan decision pattern.
4. Indentation hierarchy.
5. Petunjuk domain seperti network device/IP/VLAN.
6. Generic outline sebagai fallback.

Aturan di atas harus diimplementasikan dengan scoring/ranking yang dapat dijelaskan. Skor bukan probabilitas kebenaran.

### 9.3 Kandidat diagram

MVP:
- Flow/System Flow.
- Hierarchy/Concept.
- Network Topology.

Perluasan:
- Sitemap dan Organization Chart sebagai variasi hierarchy.
- ERD.
- Timeline/Gantt.
- UML.

### 9.4 Ambiguitas dan fallback

- Jika ada kandidat yang jelas unggul, pilih otomatis.
- Jika dua atau lebih kandidat sama-sama masuk akal, pilih fallback konservatif yang mempertahankan struktur tanpa menambahkan semantik.
- Tampilkan label "Terdeteksi sebagai ..." dan diagnostic singkat.
- Sediakan diagram type override.
- Jangan menghentikan seluruh proses hanya karena satu node tidak dapat diklasifikasikan; generic node boleh digunakan.
- Jika sintaks tidak dapat diparse, tampilkan diagnostic dan raw input tetap tersedia.

## 10. Universal Intermediate Representation (IR) dan Graph Validation

### 10.1 Tujuan IR

Semua parser harus menghasilkan format data internal yang seragam. Renderer tidak boleh bergantung pada format input masing-masing parser.

### 10.2 Struktur graph minimum

`GraphDocument` setidaknya memuat:
- `schemaVersion`.
- `diagramType`.
- `nodes[]`.
- `edges[]`.
- `diagnostics[]`.
- `sourceInfo` yang tidak menyimpan konten ke storage.
- metadata layout/theme yang tidak mengubah semantik.

Setiap node setidaknya memuat:
- ID unik.
- Label.
- `nodeType`.
- metadata opsional.
- sumber baris/kolom.
- `typeOrigin` atau flag explicit/inferred.
- layout position jika tersedia.

Setiap edge setidaknya memuat:
- ID unik.
- `source`.
- `target`.
- `relationType`.
- label opsional.
- source line jika ada.
- `inferred` flag dan alasan inferensi jika relevan.

### 10.3 Node types MVP

- `system` / `root`.
- `process`.
- `decision`.
- `input` / `sensor`.
- `action` / `output`.
- `page`.
- `device`.
- `router`.
- `switch`.
- `server`.
- `modem`.
- `access-point`.
- `pc`.
- `generic`.

Node type harus dapat diperluas tanpa mengubah format dasar graph.

### 10.4 Edge types MVP

- `contains` / `hierarchy`.
- `sequence` / `transition`.
- `branch`.
- `connection`.
- `association` jika diperlukan untuk concept map.

Jangan menyamakan `contains` dengan `sequence` atau `connection`.

### 10.5 Validasi graph

Validator memeriksa:
- ID node unik.
- Edge source dan target ada.
- Tidak ada edge yang menunjuk ke node yang tidak dikenal.
- Node tanpa koneksi.
- Multiple roots.
- Cycle pada diagram yang diharapkan acyclic.
- Decision tanpa outgoing branch atau branch label.
- Network node tanpa koneksi.
- Relasi inferred yang membutuhkan konfirmasi.
- Diagram kosong atau hanya memiliki satu node.

Validasi harus mempertimbangkan diagram family. Cycle mungkin valid untuk network topology dan tidak boleh dianggap error universal.

### 10.6 Status validasi

- **Error:** struktur tidak dapat dirender atau referensi graph rusak.
- **Warning:** informasi ambigu, relasi inferred, decision branch belum jelas, atau kemungkinan struktur tidak lengkap.
- **Info:** jenis diagram terdeteksi, generic node digunakan, atau terdapat multiple roots yang masih dapat diterima.

Jangan menyatakan graph "benar secara teknis" hanya karena valid secara struktur.

## 11. Hasil Visual dan Interaksi Canvas

### 11.1 Workspace

Pada desktop:
- Editor/input di sisi kiri.
- Diagram canvas di sisi kanan.
- Toolbar di bagian atas canvas.
- Detection result dan diagnostics dekat toolbar atau panel inspector.

Pada layar kecil:
- Editor dan canvas dapat menggunakan tab atau susunan bertumpuk.
- Pengguna harus tetap mudah berpindah antara input dan hasil.
- Jangan memaksakan dua panel sempit yang membuat teks dan diagram sulit dibaca.

### 11.2 Diagram rendering

- Setiap node type memiliki visual yang sesuai.
- Edge menampilkan arah dan label jika ada.
- Relationship inferred harus memiliki gaya visual yang berbeda, misalnya garis putus-putus dan label "inferred".
- Decision memakai bentuk diamond atau bentuk lain yang konsisten.
- Input/sensor, action/output, page, dan network device dapat memiliki node custom.
- Label panjang harus wrapping dan tidak terpotong.
- Fit-to-view harus membingkai semua node dan edge dengan padding.
- Diagram yang besar harus tetap dapat di-zoom dan di-pan.

### 11.3 Interaksi

MVP:
- Zoom in/out.
- Pan.
- Fit to view.
- Drag node untuk merapikan posisi.
- Ganti orientasi layout jika didukung diagram family.
- Ganti diagram type secara manual.
- Ganti tema visual.
- Reset posisi/layout.
- Melihat diagnostics yang relevan.

Pemindahan node hanya mengubah posisi visual; tidak mengubah relasi semantik atau input teks. Editing label, tambah/hapus node, dan sinkronisasi dua arah merupakan pengembangan lanjutan kecuali secara eksplisit masuk milestone MVP.

### 11.4 Contoh instan

Sediakan sedikitnya tiga contoh:
1. Alur aplikasi RPL.
2. Topologi jaringan TKJ.
3. Smart Trash Bin / system flow IoT.

Contoh harus dapat dimuat ke editor dengan satu tindakan. Contoh tidak boleh mengandung kredensial, IP publik sensitif, atau data pribadi.

### 11.5 Tema visual diagram

Sediakan beberapa preset tampilan diagram yang mengubah warna, border, background, dan tipografi tanpa mengubah node, edge, atau semantik. Tema UI aplikasi dan tema diagram adalah dua hal berbeda.

### 11.6 Empty, loading, dan error state

- Empty state menjelaskan bahwa pengguna dapat paste teks atau memilih contoh.
- Loading state hanya muncul jika pemrosesan memang cukup lama untuk dirasakan.
- Error state menjelaskan masalah parser atau renderer tanpa menghilangkan input.
- Jika input ambigu, render hasil konservatif dan tunjukkan warning.
- Jangan menampilkan diagram palsu sebagai hasil input pengguna.

## 12. Export dan Pengelolaan State

### 12.1 Export SVG

- SVG merupakan output vektor utama.
- Seluruh node, edge, label, ikon, dan background yang dipilih harus ikut diekspor.
- Hitung bounding box seluruh diagram, bukan hanya viewport yang terlihat.
- Tambahkan padding yang konsisten.
- Jangan memotong label atau edge di tepi.
- Gunakan font fallback yang dapat dibaca.
- Jangan menyertakan script aktif atau konten HTML mentah dari input.
- Uji hasil SVG di browser dan setidaknya satu aplikasi pembaca SVG.

### 12.2 Export PNG

- PNG dibuat dari keseluruhan bounding box diagram.
- Pengguna dapat memilih background transparan atau warna jika desain mendukung.
- Resolusi diatur berdasarkan pixel dimensions atau scale factor yang jelas.
- Jangan menyebut `pixelRatio: 3` otomatis setara 300 DPI; DPI cetak bergantung pada dimensi piksel dan ukuran fisik saat ditempatkan.
- Uji node custom, edge, font, dan icon pada hasil PNG.
- Jika rasterization gagal, berikan feedback dan tetap sediakan SVG bila tersedia.

### 12.3 Copy Image

- Copy PNG hanya dijalankan jika browser mendukung Clipboard API yang diperlukan dan konteks aman.
- Jika tidak tersedia, tampilkan opsi download PNG.
- Jangan mengklaim copy berhasil sebelum Promise Clipboard API selesai dengan sukses.
- Berikan feedback berhasil/gagal yang jelas.

### 12.4 Pengelolaan state dan privasi

- Input dan graph berada di memori selama sesi aktif.
- Tidak ada auto-save pada MVP.
- Refresh halaman dapat menghapus pekerjaan yang belum diekspor; jelaskan hal ini secara proporsional.
- Fitur penyimpanan project lokal boleh dipertimbangkan kemudian sebagai aksi eksplisit, bukan auto-save diam-diam.
- Jangan menyimpan input atau graph ke browser storage pada MVP.

## 13. Arsitektur Teknis

### 13.1 Stack

| Bagian | Teknologi |
|---|---|
| UI framework | React |
| Bahasa | TypeScript |
| Development/build | Vite |
| Diagram canvas | `@xyflow/react` |
| Layered graph layout | `@dagrejs/dagre` |
| Styling | CSS3 dengan design tokens |
| Ikon | Lucide React lokal atau SVG lokal |
| Parsing | Custom TypeScript modules |
| Graph model | Custom typed Universal IR |
| Export SVG | Native SVG serialization |
| Export PNG | Browser Canvas / SVG rasterization |
| Clipboard | Clipboard API bila didukung |
| Hosting | Vercel, Netlify, atau static hosting |

### 13.2 Arsitektur modul

Struktur tanggung jawab yang disarankan:

```text
akar/
├── docs/
│   ├── 01-agent-rules.md
│   ├── 02-prd-akar.md
│   └── 03-design-systems.md
├── public/
│   └── assets/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── components/
│   │   ├── editor/
│   │   ├── canvas/
│   │   ├── toolbar/
│   │   ├── diagnostics/
│   │   └── export/
│   ├── core/
│   │   ├── input/
│   │   │   ├── normalize.ts
│   │   │   └── detect-format.ts
│   │   ├── detection/
│   │   │   ├── detect-diagram.ts
│   │   │   └── parser-registry.ts
│   │   ├── parsers/
│   │   │   ├── flow-parser.ts
│   │   │   ├── hierarchy-parser.ts
│   │   │   ├── network-parser.ts
│   │   │   └── structured-parser.ts
│   │   ├── graph/
│   │   │   ├── types.ts
│   │   │   ├── build-graph.ts
│   │   │   └── validate-graph.ts
│   │   ├── layout/
│   │   │   ├── dagre-layout.ts
│   │   │   └── tree-layout.ts
│   │   └── export/
│   │       ├── export-svg.ts
│   │       └── export-png.ts
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── global.css
│   │   ├── studio.css
│   │   └── diagram-themes.css
│   └── examples/
│       └── examples.ts
├── tests/
│   ├── fixtures/
│   ├── parsers/
│   ├── detection/
│   ├── graph/
│   └── export/
├── index.html
├── package.json
├── tsconfig.json
└── README.md
```

Struktur ini adalah target konseptual. Agent wajib memeriksa repository aktual dan tidak boleh memindahkan atau membuat file besar-besaran tanpa kebutuhan.

### 13.3 Pemisahan tanggung jawab

- `normalize.ts`: membuat normalized parsing text dan mempertahankan mapping ke source lines.
- `detect-format.ts`: membedakan Plain Text dan Structured Syntax.
- `detect-diagram.ts`: menentukan family diagram berdasarkan feature/rule scoring.
- `parser-registry.ts`: mendaftarkan parser yang tersedia dan memilih parser.
- `parsers/*`: mengubah input menjadi kandidat graph.
- `graph/types.ts`: definisi Universal IR.
- `validate-graph.ts`: memeriksa integrity dan menghasilkan diagnostics.
- `layout/*`: menghitung posisi tanpa mengubah semantik.
- Komponen canvas: mengubah IR menjadi React Flow nodes/edges.
- `export/*`: mengekspor diagram yang telah dirender.
- `examples.ts`: menyediakan input contoh yang diuji dengan parser.

### 13.4 Build dan dependency

- Dependency harus dipasang lokal dan dibundel oleh Vite.
- Jangan mengandalkan CDN runtime.
- Lockfile harus dipertahankan agar versi dependency dapat direproduksi.
- Jangan memperbarui seluruh dependency tanpa alasan.
- Uji compatibility React Flow, Dagre, dan exporter pada versi yang benar-benar digunakan.
- Jika dependency export bermasalah, pertimbangkan native SVG/Canvas sebelum menambah library lain.

### 13.5 Batasan jaringan dan hosting

Aplikasi tidak memerlukan backend. Static hosting hanya menyajikan berkas aplikasi. Tidak boleh ada request runtime yang membawa teks input, graph, atau hasil diagram pengguna.

## 14. Privasi dan Keamanan Produk

- Tidak ada upload input.
- Tidak ada AI API atau API pemrosesan.
- Tidak ada backend, database, atau cloud storage.
- Input dan graph tidak disimpan otomatis ke browser storage.
- Tidak ada analytics, telemetry, atau external error tracking.
- Tidak ada font atau runtime dependency dari CDN.
- Input dirender sebagai teks, bukan HTML.
- Export dibuat lokal melalui browser.
- Klaim privasi harus sesuai implementasi.
- Hosting statis tetap memerlukan koneksi untuk mengunduh aset aplikasi.

## 15. Persyaratan Non-Fungsional

### 15.1 Kinerja

- Parser harus cukup efisien untuk input teks SKL yang wajar.
- Hindari reparsing yang tidak diperlukan.
- Debounce boleh digunakan untuk real-time preview, tetapi tidak dianggap sebagai jaminan FPS.
- Ukuran input dan node maksimal harus ditetapkan melalui benchmark.
- UI harus memberi feedback ketika pemrosesan atau layout memerlukan waktu.
- Canvas harus dapat melakukan fit-to-view dan tidak memotong diagram.

### 15.2 Kemudahan penggunaan

- Pengguna dapat paste input tanpa membaca tutorial panjang.
- Auto Mode bekerja sebagai default.
- Pengguna dapat melihat jenis diagram yang terdeteksi.
- Pengguna dapat mengganti diagram type bila deteksi salah.
- Tiga contoh instan tersedia.
- Structured Syntax didokumentasikan dengan contoh yang mudah diikuti.
- Diagnostics menjelaskan asumsi, bukan sekadar menyatakan "invalid".

### 15.3 Keandalan dan kebenaran

- Input dan versi aturan parser yang sama menghasilkan IR yang sama.
- Source line dapat ditelusuri dari node/edge.
- Explicit dan inferred relationship dibedakan.
- Parser tidak mengarang branch label atau konfigurasi.
- Cycle dan multiple root divalidasi sesuai diagram family.
- Kesalahan satu bagian tidak boleh menghilangkan input atau membuat hasil palsu.
- Hasil diagram tidak diklaim benar secara teknis hanya karena berhasil dirender.

### 15.4 Aksesibilitas dan responsivitas

- Input editor memiliki label dan focus indicator.
- Toolbar dapat digunakan dengan keyboard.
- Canvas memiliki alternatif aksesibel untuk informasi inti atau ringkasan node/edge.
- Jangan mengandalkan warna sebagai satu-satunya pembeda node type.
- Node label dan edge label terbaca.
- Layout dapat digunakan pada desktop, tablet, dan mobile.
- Hormati `prefers-reduced-motion`.
- Export action memiliki feedback yang dapat diketahui teknologi bantu.

## 16. Milestone Pengembangan

Milestone berikut dirancang untuk membangun MVP secara bertahap. Untuk hackathon singkat, prioritaskan alur inti dan deployment lebih awal; jangan menunggu semua ide roadmap selesai sebelum menyiapkan link publik.

### Milestone 1 — Project Foundation dan Studio Shell

**Tujuan:** menyiapkan project React/TypeScript/Vite dan workspace utama.

**Pekerjaan:**
1. Periksa repository dan tiga dokumen source of truth.
2. Siapkan Vite, React, TypeScript, dan dependency inti yang disetujui.
3. Buat struktur folder dasar.
4. Buat editor panel, canvas panel, toolbar, dan empty state.
5. Terapkan design tokens dan layout responsif awal.
6. Pastikan static build berhasil.

**Hasil:** aplikasi dapat dijalankan dan dibuild dengan kerangka Studio yang jelas.

### Milestone 2 — Input Normalization dan Structured Syntax Foundation

**Tujuan:** membangun input pipeline yang mempertahankan teks sumber dan menyiapkan parser.

**Pekerjaan:**
1. Implementasikan normalization untuk BOM, line endings, indentasi, bullets, numbering, dan arrow variants.
2. Pertahankan mapping normalized token/baris ke source line.
3. Deteksi Plain Text dan Structured Syntax.
4. Tetapkan grammar Structured Syntax MVP.
5. Implementasikan syntax diagnostics.
6. Buat fixture test untuk input valid dan tidak valid.

**Hasil:** input dapat dinormalisasi dan grammar dasar dapat diuji tanpa React/DOM.

### Milestone 3 — Universal Graph Model dan Validator

**Tujuan:** membuat format graph internal standar yang digunakan seluruh parser.

**Pekerjaan:**
1. Definisikan `GraphDocument`, node, edge, metadata, provenance, dan diagnostics.
2. Implementasikan ID unik yang stabil dalam satu parse.
3. Bedakan relation type: contains, sequence, branch, connection, association.
4. Simpan explicit/inferred origin dan inference reason.
5. Implementasikan graph integrity validation.
6. Uji multiple roots, duplicate labels, missing endpoint, cycle, orphan node, dan branch validation.

**Hasil:** Universal IR dan validator dapat digunakan secara mandiri.

### Milestone 4 — Flow dan System Flow Parser

**Tujuan:** mendukung skenario user flow RPL dan system flow IoT.

**Pekerjaan:**
1. Implementasikan arrow chain.
2. Implementasikan indentation hierarchy.
3. Implementasikan decision heuristic.
4. Implementasikan branch labels eksplisit.
5. Gunakan neutral branch labels bila pengguna tidak memberi label.
6. Klasifikasikan page, process, decision, input, action, dan generic node.
7. Tambahkan test fixture Rafi dan Smart Trash Bin beserta varian ambigu.

**Hasil:** input flow dan system flow menghasilkan IR yang dapat divalidasi.

### Milestone 5 — Hierarchy/Concept dan Network Topology Parser

**Tujuan:** mendukung peta konsep serta topologi jaringan TKJ.

**Pekerjaan:**
1. Implementasikan hierarchy parser.
2. Implementasikan concept/hierarchy fallback untuk outline.
3. Implementasikan network node classifier untuk router, switch, server, PC, access point, dan modem.
4. Kenali kandidat IP dan VLAN sebagai metadata.
5. Bedakan explicit connection dari inferred parent-child relation.
6. Jangan menyimpulkan port, subnet, gateway, atau koneksi fisik yang tidak dinyatakan.
7. Tambahkan test fixture Dimas dan contoh hierarchy/concept.

**Hasil:** tiga keluarga diagram inti memiliki parser awal yang dapat diuji.

### Milestone 6 — Auto Detection dan Parser Registry

**Tujuan:** membuat Auto Mode memilih parser yang sesuai tanpa langkah manual.

**Pekerjaan:**
1. Implementasikan parser registry.
2. Implementasikan feature-based diagram detection.
3. Gunakan rule priority dan scoring yang terdokumentasi.
4. Tampilkan diagram family yang dipilih beserta alasan singkat.
5. Buat fallback konservatif untuk input ambigu.
6. Sediakan manual override sebagai koreksi.
7. Uji konflik kandidat, input minim informasi, dan format tidak dikenal.

**Hasil:** Auto Mode bekerja dan tidak menyembunyikan ambiguitas.

### Milestone 7 — Layout Engine dan Diagram Renderer

**Tujuan:** mengubah Universal IR menjadi diagram yang terbaca.

**Pekerjaan:**
1. Integrasikan React Flow.
2. Implementasikan custom nodes untuk tipe inti.
3. Integrasikan Dagre untuk layout layered yang sesuai.
4. Implementasikan tree/hierarchy layout sederhana.
5. Tampilkan edge dengan tipe, arah, label, dan gaya explicit/inferred.
6. Implementasikan zoom, pan, fit-to-view, dan node dragging.
7. Uji label panjang, multiple roots, graph bercabang, cycle yang valid, dan diagram besar sesuai batas benchmark.

**Hasil:** ketiga keluarga diagram inti dapat dirender dengan layout yang sesuai.

### Milestone 8 — Studio UX, Themes, dan Example Templates

**Tujuan:** menyelesaikan alur penggunaan dan membuat demo mudah dipahami.

**Pekerjaan:**
1. Integrasikan input editor dan real-time preview dengan debounce terukur.
2. Tampilkan detection result dan diagnostics.
3. Sediakan contoh RPL, TKJ, dan IoT.
4. Sediakan diagram theme switcher.
5. Sediakan diagram type override.
6. Sediakan reset layout dan fit-to-view.
7. Terapkan empty, loading, ambiguous, unsupported, dan error states.
8. Pastikan editor dan canvas responsif.

**Hasil:** pengguna baru dapat mencoba aplikasi tanpa tutorial panjang.

### Milestone 9 — SVG/PNG Export dan Clipboard

**Tujuan:** menghasilkan gambar lengkap yang bisa dipakai dalam dokumen dan presentasi.

**Pekerjaan:**
1. Implementasikan bounding box seluruh graph.
2. Implementasikan SVG export.
3. Implementasikan PNG rasterization.
4. Implementasikan Copy Image bila browser mendukung.
5. Sediakan fallback download.
6. Uji custom nodes, edge labels, icon, theme, background, dan diagram besar.
7. Tangani kegagalan export dengan feedback yang jelas.

**Hasil:** diagram dapat diekspor tanpa terpotong dan dengan kualitas yang dapat diterima.

### Milestone 10 — Integrasi, QA, Dokumentasi, dan Deployment

**Tujuan:** memastikan fitur inti stabil dan dapat diakses publik.

**Pekerjaan:**
1. Jalankan semua parser test fixture.
2. Jalankan regression test Auto Detection.
3. Uji ketiga skenario utama dari input sampai export.
4. Uji kasus ambigu dan error.
5. Uji browser console dan network behavior.
6. Uji desktop, tablet, dan mobile.
7. Uji SVG, PNG, dan clipboard pada browser target.
8. Perbarui README dan Guide sesuai implementasi yang benar-benar tersedia.
9. Deploy ke static hosting.
10. Uji URL deployment, refresh, dan seluruh aset.
11. Catat batasan yang belum selesai.
12. Jangan melakukan release, commit, push, atau deployment production tanpa persetujuan pengguna.

**Hasil:** MVP publik dapat didemonstrasikan dengan tiga skenario utama dan memiliki dokumentasi keterbatasan.

### Milestone 11 — Diagram Family Expansion (Future)

**Tujuan:** memperluas produk tanpa mengubah Universal IR.

Kandidat:
- Sitemap dan Organization Chart yang lebih lengkap.
- Concept Map dengan relationship labels.
- ERD/database schema.
- Timeline/Gantt.
- UML Class, Sequence, Component.

**Hasil:** satu atau beberapa parser tambahan hanya setelah grammar dan test plan disetujui.

## 17. Acceptance Criteria

MVP dianggap memenuhi kebutuhan jika:

1. Aplikasi berjalan sebagai web app statis.
2. Tidak ada AI API atau backend pemrosesan.
3. Pengguna dapat paste dan mengetik Plain Text.
4. Pengguna dapat menggunakan Structured Syntax yang didokumentasikan.
5. Auto Mode menjadi default.
6. Auto Detector dapat memilih salah satu keluarga diagram inti untuk test fixture yang didukung.
7. UI menampilkan jenis diagram yang dipilih.
8. Pengguna dapat mengganti diagram type bila deteksi tidak sesuai.
9. Input normalization mempertahankan source mapping.
10. Flow/System Flow parser mendukung arrow chain dan hierarchy.
11. Decision heuristic tidak otomatis memberi label Ya/Tidak tanpa aturan eksplisit.
12. Hierarchy/Concept parser mempertahankan relasi parent-child.
13. Network parser mengenali node perangkat dan metadata IP/VLAN dasar.
14. Koneksi jaringan inferred dibedakan dari koneksi eksplisit.
15. Universal IR memiliki node, edge, type, provenance, dan diagnostics.
16. Graph validator mendeteksi invalid endpoint dan ID duplikat.
17. Cycle diperiksa sesuai diagram family, bukan dianggap error universal.
18. Diagram dirender dengan node dan edge yang sesuai.
19. Pengguna dapat zoom, pan, fit-to-view, dan memindahkan node.
20. Perpindahan node tidak mengubah relasi semantik.
21. Contoh RPL, TKJ, dan Smart Trash Bin dapat dimuat.
22. Diagram dapat diubah temanya tanpa perubahan semantik.
23. SVG dapat diunduh dengan seluruh node dan edge.
24. PNG dapat diunduh tanpa pemotongan pada skenario uji yang didukung.
25. Copy Image bekerja pada browser yang mendukung atau memberi fallback yang jelas.
26. Input dan graph tidak dikirim ke server atau layanan eksternal.
27. Input dan graph tidak disimpan otomatis ke browser storage.
28. Error dan diagnostic tidak menampilkan konten input secara berlebihan.
29. UI responsif dan memiliki kontrol keyboard/focus dasar.
30. Aplikasi dapat dibuka melalui URL deployment publik.
31. README/Guide tidak mengklaim diagram family atau fitur yang belum diimplementasikan.

## 18. Skenario Uji Minimum

### Skenario A — RPL User Flow

Input:

```text
- /login -> Cek akun?
  - Dashboard Kasir
    - Input Pesanan -> Hitung Total -> Bayar QRIS
    - Riwayat Transaksi
  - Pesan Error
```

Ekspektasi:
- Kandidat Flow/User Flow terdeteksi.
- `/login` dapat menjadi page node.
- `Cek akun?` menjadi candidate decision.
- Rantai proses dipisahkan menjadi node dan edge.
- Anak dari decision menjadi branch target.
- Jika label branch tidak eksplisit, gunakan label netral dan diagnostic; jangan otomatis mengarang Ya/Tidak.
- Relasi `Dashboard Kasir` ke bagian di bawahnya tidak boleh salah diperlakukan sebagai urutan sekuensial tanpa aturan.

### Skenario B — TKJ Network Topology

Input:

```text
ISP Modem (192.168.1.1)
  Router MikroTik Utama
    Switch Lab RPL (VLAN 10) -> PC Siswa
    Switch Lab TKJ (VLAN 20) -> Server Lokal
    Access Point Asrama
```

Ekspektasi:
- Network Topology menjadi kandidat yang kuat.
- Node perangkat dan metadata IP/VLAN dapat dikenali.
- Panah eksplisit menghasilkan koneksi.
- Parent-child dari indentasi ditandai sebagai inferred/provisional connection atau hierarchy, bukan koneksi fisik terverifikasi.
- Tidak ada port, gateway, subnet mask, atau konfigurasi tambahan yang dikarang.

### Skenario C — IoT Smart Trash Bin

Input:

```text
Smart Trash Bin
  Sensor Ultrasonik
    Deteksi jarak tangan?
      Servo Terbuka
      Tetap Tertutup
  Sensor Penuh
    Kirim Notifikasi Telegram
```

Ekspektasi:
- System Flow menjadi kandidat utama.
- Root, sensor, decision candidate, action, dan event/notification dapat direpresentasikan.
- Dua anak decision menjadi branch target.
- Label Ya/Tidak tidak diasumsikan.
- Tidak ada threshold jarak, durasi servo, atau kondisi penuh yang ditambahkan.

### Skenario D — Arrow Sequence Sederhana

Input:

```text
Mulai -> Login -> Dashboard -> Selesai
```

Ekspektasi: menghasilkan flow berurutan dengan node dan edge yang sesuai urutan input.

### Skenario E — Multiple Roots

Input:

```text
Sensor Suhu
  Kirim Data
Sensor Kelembapan
  Kirim Data
```

Ekspektasi: dua root atau dua kelompok dapat ditampilkan; node dengan label sama tetap memiliki ID berbeda.

### Skenario F — Ambiguous Network

Input:

```text
Router
Switch
Server
```

Ekspektasi: sistem tidak mengarang koneksi. Gunakan struktur generik/hierarchy atau tampilkan diagnostic bahwa hubungan perangkat belum dijelaskan.

### Skenario G — Explicit Branch Labels

Input:

```text
{Akun valid?}
  --Ya--> [page] Dashboard
  --Tidak--> [process] Pesan error
```

Ekspektasi: label Ya dan Tidak dipertahankan sebagai label edge.

### Skenario H — Syntax Error

Input mengandung bracket tidak ditutup, arrow tanpa target, atau metadata malformed.

Ekspektasi: diagnostic menyebut kategori dan baris; bagian valid tetap dapat diproses jika aman; input asli tetap tersedia.

### Skenario I — Duplicate Labels

Input memiliki dua node bernama `Dashboard`.

Ekspektasi: kedua node memiliki ID berbeda dan tidak digabung otomatis.

### Skenario J — Empty dan Whitespace Input

Ekspektasi: empty state ditampilkan tanpa error runtime dan tanpa graph palsu.

### Skenario K — Export

Uji diagram bercabang, label panjang, multiple roots, dan custom nodes.

Ekspektasi:
- SVG dan PNG mencakup seluruh bounding box.
- Edge dan label tidak terpotong.
- Copy Image sukses atau fallback bekerja.
- Ekspor tidak mengubah graph atau input.

## 19. Ukuran Keberhasilan

Keberhasilan MVP diukur melalui:

- Ketiga skenario utama RPL, TKJ, dan IoT dapat diproses menjadi diagram.
- Pengguna dapat memahami diagram yang dihasilkan tanpa perlu membaca penjelasan teknis panjang.
- Auto Detection memilih parser yang sesuai pada fixture utama.
- Kasus ambigu diberi diagnostic alih-alih relasi yang dikarang.
- Tidak ada false claim bahwa inferred network connection adalah fakta.
- Export SVG/PNG dapat digunakan dalam proposal atau slide.
- Aplikasi tetap responsif pada input dalam batas benchmark.
- Tidak ada input pengguna yang dikirim ke layanan eksternal.
- Link deployment publik dapat dibuka dan didemonstrasikan.

Jangan menggunakan metrik performa, persentase akurasi, atau klaim kepuasan pengguna tanpa test yang mendukungnya.

## 20. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Plain text ambigu | Diagram salah secara semantik | Conservative fallback, diagnostics, explicit/inferred labels |
| Auto detection salah | Diagram family tidak sesuai | Manual override dan alasan deteksi |
| Indentasi tidak konsisten | Hierarchy rusak | Normalization dan indentation warning |
| Network relation ditebak | Topologi menyesatkan | Pisahkan koneksi eksplisit dan inferred |
| Terlalu banyak diagram type | Scope meledak | Batasi MVP pada tiga keluarga inti |
| Node/edge bertumpuk | Diagram sulit dibaca | Layout per keluarga dan fit-to-view |
| Export terpotong | Output tidak dapat dipakai | Bounding box seluruh graph dan test export |
| Canvas terlalu berat | UI lambat | Batas input, benchmark, debounce, feedback |
| Dependency export tidak kompatibel | PNG/SVG gagal | Uji versi package dan native SVG fallback |
| Sintaks terlalu rumit | Pengguna enggan mencoba | Plain Text sebagai jalur utama, Structured Syntax sebagai jalur presisi |
| Klaim AI/semantik berlebihan | Kepercayaan hilang | Dokumentasikan algoritma deterministik dan batas inferensi |
| Deadline lomba | Aplikasi belum ter-deploy | Deploy awal, feature freeze, dan prioritas demo end-to-end |

## 21. Roadmap Pengembangan Setelah MVP

### 21.1 Tujuan roadmap

Setelah tiga keluarga diagram inti stabil, produk dapat diperluas dengan parser dan renderer khusus. Universal IR harus dipertahankan sebagai kontrak internal agar fitur baru tidak memaksa rewrite seluruh aplikasi.

### 21.2 Urutan ekspansi yang disarankan

1. Sitemap dan Organization Chart.
2. Concept Map dengan relasi berlabel.
3. ERD dan Database Schema.
4. Timeline dan Gantt.
5. UML Class Diagram.
6. UML Sequence Diagram.
7. UML Component Diagram.
8. Import/export format eksternal jika kebutuhan terbukti.

Setiap pengembangan harus melewati design, grammar, parser, validator, layout, UI, export test, dan dokumentasi.

### 21.3 Fitur editor lanjutan

Fitur yang dapat dieksplorasi:
- Editing label node/edge.
- Menambah/menghapus node dan edge.
- Sinkronisasi diagram ke structured source.
- Save/load project file lokal.
- Undo/redo.
- Template gallery.
- Diagram comparison/versioning.
- Accessibility outline untuk graph besar.

Jangan menambahkan fitur tersebut sebelum alur inti dan ekspor stabil.

## 22. Jalur Masa Depan: Format dan Integrasi Eksternal

Integrasi dengan Mermaid, draw.io, Graphviz, atau format lain dapat dipertimbangkan pada tahap terpisah.

Sebelum implementasi:
1. Tentukan use case import/export yang paling dibutuhkan.
2. Periksa lisensi dan dependency.
3. Tentukan semantic mapping yang dapat dipertahankan.
4. Uji round-trip dan kehilangan informasi.
5. Jangan mengklaim kompatibilitas penuh jika hanya subset yang didukung.

Tidak ada integrasi eksternal yang boleh menambahkan upload input secara default.

## 23. Status Produk dan Definisi Versi

- **MVP 0.1:** target awal tiga keluarga diagram inti: Flow/System Flow, Hierarchy/Concept, dan Network Topology.
- **Auto Mode:** perilaku default untuk deteksi format, pemilihan parser, dan rendering.
- **Plain Text + Structured Syntax:** dua bentuk input yang didukung.
- **Future Expansion:** ERD, Timeline/Gantt, UML, dan format eksternal belum termasuk MVP.
- **No AI API:** prinsip produk inti dan tidak boleh berubah tanpa keputusan eksplisit pengguna.
- Versi rilis ditentukan setelah implementasi dan acceptance criteria diverifikasi.

**Prinsip produk:** satu workspace dan satu arsitektur graph universal; parser yang terspesialisasi; otomatisasi yang transparan; diagram yang berguna tanpa mengarang informasi.
