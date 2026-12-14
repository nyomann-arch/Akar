# Akar — Text to Diagram

**Dari teks jadi struktur.**

Akar adalah workspace web statis untuk mengubah teks, catatan, dan struktur informasi menjadi diagram visual. Seluruh parsing, deteksi, layout, rendering, dan ekspor berjalan di browser pengguna — tanpa AI API dan tanpa backend pemrosesan.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

## Build untuk deployment statis

```bash
npm run build
npm run preview
```

Hasil build berada di `dist/` dan dapat disajikan oleh static hosting mana pun (Vercel, Netlify, GitHub Pages).

## Status

- **Milestone 1 — Project Foundation dan Studio Shell:** kerangka Vite + React + TypeScript, navbar, toolbar, editor input, canvas dengan empty state, dan design tokens sudah aktif.
- **Milestone 2 — Input Normalization dan Structured Syntax Foundation:** normalisasi input, deteksi format, parser dasar Plain Text/Structured Syntax, draft graph, provenance, dan diagnostics sudah tersedia.
- **Milestone 3 — Universal Graph Model dan Validator:** `GraphDocument` IR (node, edge, relation type `contains`/`sequence`/`branch`/`connection`/`association`, provenance, explicit/inferred origin) dan validator graph integrity sudah tersedia di `src/graph/`, beserta adapter dari parser draft. Renderer, layout, dan ekspor tetap aktif pada milestone berikutnya.
- **Milestone 4 — Flow dan System Flow Parser:** parser Plain Text mendukung arrow chain, indentasi hierarchy, decision heuristic, branch label eksplisit (`Ya: Target`), label cabang netral (`Cabang N`), dan klasifikasi node page/process/decision/input/action/output/generic. Structured Syntax juga memakai label cabang netral untuk child `[decision]` tanpa label. Fixture RPL (Rafi), Smart Trash Bin, dan varian ambigu tersedia di `src/parser/fixtures.ts`.
- **Milestone 5 — Hierarchy/Concept dan Network Topology Parser:** outline plain text tanpa panah/keputusan diproses sebagai hierarchy conservatif, node jaringan dikenali sebagai router/switch/server/PC/access point/modem, serta kandidat IP dan VLAN disimpan sebagai metadata tanpa mengarang port, subnet, gateway, atau koneksi fisik.
- **Milestone 6 — Auto Detection dan Parser Registry:** `src/parser/detection.ts` memilih kandidat diagram (`flow`, `system-flow`, `hierarchy`, `concept`, `network-topology`, `generic-outline`) memakai feature scoring yang deterministik; `src/parser/registry.ts` memetakan format input dan pola struktur ke parser yang sesuai. Toolbar menampilkan diagram family beserta alasan singkat dan menyediakan override manual. Kandidat yang berdekatan memakai fallback konservatif `generic-outline` bila tidak ada relasi eksplisit.
- **Milestone 7 — Layout Engine dan Diagram Renderer:** `GraphDocument` diubah menjadi posisi node lewat layout tree untuk hierarchy `contains` dan Dagre untuk flow/system/network; React Flow merender custom node per tipe, edge berarah dengan label serta gaya explicit/inferred, dan mendukung zoom, pan, fit-to-view, serta drag node.
- **Milestone 8 — Studio UX, Themes, dan Example Templates:** input editor dengan debounce, diagnostics, contoh template, theme switcher, override jenis diagram, reset layout, fit-to-view, dan empty/error states sudah tersedia.
- **Milestone 9 — SVG/PNG Export dan Clipboard:** toolbar menyediakan Export SVG, Export PNG, dan Copy Image. SVG digenerate dari `GraphDocument` + layout dengan palet tema yang sama seperti canvas; PNG dirasterisasi via canvas; Copy Image memakai `ClipboardItem` dengan fallback unduh PNG bila browser tidak mendukung.
- **Milestone 10 — Integrasi, QA, Dokumentasi, dan Deployment:** regression parser/auto detection, graph/layout, dan export SVG untuk tiga skenario utama sudah diuji (`npm test` dan `npm run build` lulus). Panduan penggunaan dan batasan tersedia di [`docs/04-guide-akar.md`](docs/04-guide-akar.md). Static preview `dist/` sudah diverifikasi untuk root, aset JS/CSS, dan refresh path; deployment produksi belum dilakukan dan menunggu target hosting serta persetujuan eksplisit.

Catatan: ekspor memakai posisi hasil layout otomatis, bukan posisi node yang sedang digeser manual di canvas.

## Auto detection

Prioritas fitur yang digunakan detector:

1. Structured Syntax yang valid atau eksplisit.
2. Relasi eksplisit dan label cabang.
3. Arrow sequence serta kandidat keputusan.
4. Indentasi hierarchy dan daftar poin.
5. Petunjuk domain jaringan seperti perangkat, IP, VLAN, dan label koneksi.
6. `generic-outline` sebagai fallback konservatif.

Skor internal hanya dipakai untuk ranking kandidat dan tidak ditampilkan sebagai probabilitas kebenaran. Jika margin antara kandidat teratas kecil, detector menandai hasil sebagai ambigu; tanpa sintaks relasi eksplisit, fallback `generic-outline` dipilih agar tidak menambahkan semantik. Override manual tersedia melalui selector jenis diagram di toolbar.

## Dokumen acuan

Spesifikasi produk dan aturan pengembangan ada di [`docs/`](docs/):

- `01-agent-rules.md` — aturan agent, arsitektur, keamanan, dan privasi.
- `02-prd-akar.md` — kebutuhan produk, grammar input, milestone, dan acceptance criteria.
- `03-design-systems.md` — identitas visual, design tokens, dan pedoman UI.
- `04-guide-akar.md` — panduan penggunaan, grammar ringkas, contoh, diagnostics, dan batasan.
