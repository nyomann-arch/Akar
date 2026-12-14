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
- Pipeline graph model, layout, renderer, dan ekspor sedang disiapkan. Kontrol terkait dinonaktifkan secara eksplisit hingga siap.

## Dokumen acuan

Spesifikasi produk dan aturan pengembangan ada di [`docs/`](docs/):

- `01-agent-rules.md` — aturan agent, arsitektur, keamanan, dan privasi.
- `02-prd-akar.md` — kebutuhan produk, grammar input, milestone, dan acceptance criteria.
- `03-design-systems.md` — identitas visual, design tokens, dan pedoman UI.
