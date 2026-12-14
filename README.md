# Akar — Text to Diagram

**Dari teks jadi struktur.**

Akar adalah workspace web statis untuk mengubah teks, catatan, dan struktur informasi menjadi diagram visual. Seluruh parsing, deteksi format dan jenis diagram, graph IR, layout, rendering, serta ekspor berjalan langsung di browser pengguna — tanpa AI API, backend pemrosesan, atau pengiriman input ke server.

## Fitur

- **Plain Text dan Structured Syntax** — pengguna dapat paste teks bebas atau menulis sintaks terstruktur yang lebih presisi.
- **Auto Mode** — deteksi format input, jenis diagram, parser, dan alasan deteksi secara deterministik.
- **Manual override** — pengguna dapat mengganti jenis diagram jika hasil deteksi kurang tepat.
- **Tiga keluarga diagram inti** — Flow/System Flow, Hierarchy/Concept, dan Network Topology, dengan fallback Outline Umum.
- **Canvas interaktif** — zoom, pan, fit-to-view, drag node, reset layout, dan edge berarah.
- **Diagnostics yang jujur** — peringatan untuk indentasi campur, cabang ambigu, perangkat jaringan tanpa relasi, dan metadata yang perlu diperiksa.
- **Explicit vs inferred** — relasi dari panah atau sintaks eksplisit dibedakan dari relasi hasil indentasi.
- **Tema diagram** — variasi visual tanpa mengubah struktur graph.
- **Export lokal** — SVG, PNG, dan Copy Image dengan fallback unduh PNG bila clipboard tidak didukung.
- **Privasi-first** — input tidak diunggah, tidak disimpan otomatis, dan tidak dikirim ke layanan eksternal.

## Quick start

Pastikan Node.js dan npm tersedia, lalu jalankan:

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite, tempel atau ketik teks di panel **Input**, lalu periksa hasil diagram di canvas.

Contoh cepat:

```text
Mulai -> Login -> Dashboard -> Selesai
```

Untuk contoh yang lebih lengkap, gunakan tombol **Contoh RPL**, **Contoh TKJ**, atau **Contoh IoT** di editor.

## Format input singkat

### Plain Text

Gunakan baris teks, bullet, penomoran, indentasi, panah, dan label cabang:

```text
Akun valid?
  Ya: /dashboard
  Tidak: /login?error
```

Panah yang didukung antara lain `->`, `=>`, `→`, `➜`, `⇒`, `⟶`, `➔`, dan `➡`. Tanda tanya di akhir baris dapat menjadi kandidat keputusan bila memiliki cabang.

### Structured Syntax

Deklarasikan node dengan tipe dan gunakan relasi berlabel:

```text
[system] Smart Trash Bin
  [sensor] Sensor Ultrasonik
    [decision] Deteksi jarak tangan?
      [action] Servo Terbuka
      [action] Tetap Tertutup
```

Relasi eksplisit dapat ditulis sebagai:

```text
--Label--> [type] Target
```

Panduan lengkap mengenai grammar, diagnostics, contoh, dan batasan tersedia di [`docs/04-guide-akar.md`](docs/04-guide-akar.md).

## Jenis diagram

| Jenis | Kegunaan |
|---|---|
| Flow | Alur pengguna/proses dengan panah, keputusan, dan label cabang. |
| System Flow | Sistem, sensor, aksi, perangkat, dan keputusan sistem. |
| Hierarchy | Struktur parent-child dari indentasi atau outline. |
| Concept Map | Outline konsep/istilah dengan relasi yang tetap konservatif. |
| Network Topology | Perangkat jaringan, kandidat IP/VLAN, dan koneksi. |
| Outline Umum | Fallback konservatif untuk struktur teks yang masih minim. |

Auto detection memakai feature scoring deterministik. Jika kandidat saling berdekatan, Akar dapat menandai hasil sebagai ambigu atau memilih outline umum agar tidak mengarang relasi.

## Tech stack

- **Vite** — development server dan build tool.
- **React + TypeScript** — UI dan model data.
- **`@xyflow/react`** — canvas, node, edge, zoom, pan, dan interaksi diagram.
- **`@dagrejs/dagre`** — layered layout untuk flow/system/network.
- **Lucide React** — ikon UI.
- **Vitest** — unit/regression test.

Tidak ada runtime dependency dari CDN dan tidak ada service worker/PWA pada MVP.

## Scripts

| Command | Fungsi |
|---|---|
| `npm run dev` | Menjalankan development server. |
| `npm run build` | Typecheck TypeScript lalu build produksi ke `dist/`. |
| `npm test` | Menjalankan seluruh Vitest suite. |
| `npm run preview` | Menyajikan hasil build `dist/` secara lokal. |

## Testing dan QA

Test suite mencakup:

- Normalisasi input dan deteksi format.
- Parser fixtures Plain Text dan Structured Syntax.
- Regression Auto Detection dan manual override.
- Graph IR, validator, provenance, dan explicit/inferred relation.
- Layout tree/Dagre untuk diagram bercabang, multiple roots, label panjang, dan graph besar.
- Export SVG untuk tiga skenario utama: RPL flow, TKJ network topology, dan IoT system flow.

Verifikasi lokal terakhir:

- `npm test` — lulus.
- `npm run build` — lulus.
- `npm run preview` — root, aset JS/CSS, dan refresh/path statis merespons dengan benar.

Untuk rilis publik, ulangi pengecekan browser console, Network, responsivitas desktop/tablet/mobile, serta export SVG/PNG/clipboard pada browser target.

## Deployment

Akar menghasilkan static site di `dist/`:

```bash
npm install
npm run build
npm run preview
```

Folder `dist/` dapat disajikan oleh static hosting mana pun. Untuk Vercel, Netlify, atau GitHub Pages umumnya cukup menggunakan:

- **Install command:** `npm install`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** tidak diperlukan

Setelah deploy, verifikasi direct URL, refresh, path aset, dan seluruh contoh utama. Deployment produksi saat ini memakai Vercel.

## Privasi dan keamanan

- Input dan graph diproses langsung di browser.
- Tidak ada AI API atau backend pemrosesan.
- Tidak ada pengiriman teks input, node, edge, metadata, atau hasil diagram ke layanan eksternal.
- Tidak ada analytics, telemetry, session replay, atau error reporting eksternal.
- Input dan graph tidak disimpan otomatis ke `localStorage`, `sessionStorage`, IndexedDB, cookies, atau cache storage.
- Teks input diperlakukan sebagai teks biasa dan tidak dirender sebagai HTML.

Static hosting tetap memerlukan koneksi internet untuk mengunduh HTML, CSS, dan JavaScript aplikasi.

## Batasan yang diketahui

- Akar adalah parser deterministik, bukan AI dan bukan verifikasi teknis.
- Diagram yang berhasil dirender tidak otomatis berarti secara teknis benar.
- Alamat IP hanya kandidat metadata; subnet, gateway, port, dan konfigurasi jaringan tidak divalidasi.
- Akar tidak mengarang threshold, durasi, port, gateway, atau kondisi yang tidak ditulis pengguna.
- Plain Text ambigu dapat menghasilkan fallback konservatif atau diagnostics.
- Input dibatasi 20.000 karakter; diagram yang lebih besar sebaiknya dibagi menjadi beberapa input.
- Export memakai posisi hasil layout otomatis, bukan posisi node yang sedang digeser manual.
- Copy Image bergantung pada dukungan browser; fallback yang tersedia adalah unduh PNG.
- Offline/PWA, penyimpanan proyek cloud, kolaborasi real-time, dan import/export format eksternal belum termasuk MVP.

## Struktur project

```text
src/
  app/           React shell, state, dan debounce preview
  components/    Navbar, toolbar, editor, canvas, diagnostics
  parser/        Normalisasi, deteksi, parser, fixtures, dan tests
  graph/         GraphDocument IR, adapter, validator, dan tests
  layout/        Layout tree/Dagre dan tests
  export/        SVG, PNG rasterization, clipboard, dan tests
  styles/        Design tokens dan CSS komponen
  examples.ts    Contoh input RPL, TKJ, dan IoT
docs/
  01-agent-rules.md       Aturan agent dan batasan proyek
  02-prd-akar.md          PRD, grammar, milestone, dan acceptance criteria
  03-design-systems.md    Design system dan pedoman UI
  04-guide-akar.md        Panduan pengguna, grammar, dan troubleshooting
```

## Dokumentasi

- [`docs/01-agent-rules.md`](docs/01-agent-rules.md) — aturan agent, arsitektur, keamanan, dan privasi.
- [`docs/02-prd-akar.md`](docs/02-prd-akar.md) — kebutuhan produk, grammar input, milestone, dan acceptance criteria.
- [`docs/03-design-systems.md`](docs/03-design-systems.md) — identitas visual, design tokens, dan pedoman UI.
- [`docs/04-guide-akar.md`](docs/04-guide-akar.md) — panduan penggunaan, grammar ringkas, diagnostics, dan batasan.
