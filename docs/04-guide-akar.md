# Panduan Akar — Text to Diagram

Akar mengubah teks menjadi diagram langsung di browser. Akar bukan AI dan tidak mengirim input ke server pemrosesan; hasil diagram berasal dari parser deterministik, aturan deteksi, graph IR, layout, dan renderer lokal.

## Mulai cepat

1. Buka Akar di browser.
2. Tempel atau ketik teks di panel **Input**.
3. Akar otomatis memilih format, jenis diagram, parser, layout, dan tema default.
4. Periksa badge **Mode**, **Format**, dan **Diagram** di toolbar.
5. Jika hasil kurang tepat, pilih jenis diagram manual dari selector **Otomatis**.
6. Gunakan **Export SVG**, **Export PNG**, atau **Copy** setelah diagram terbentuk.

Tombol contoh menyediakan tiga skenario utama:

- **Contoh RPL:** flow/pengguna aplikasi.
- **Contoh TKJ:** topologi jaringan laboratorium.
- **Contoh IoT:** system flow smart trash bin.

## Format input

### Plain Text

Plain Text adalah jalur paling mudah. Akar memahami pola umum berikut:

- Baris teks menjadi kandidat node.
- Bullet `-`, `*`, `•`, atau daftar bernomor `1.` / `1)` dapat dipakai.
- Indentasi dengan tab atau spasi menyatakan struktur parent-child.
- Panah `->`, `=>`, `→`, `➜`, `⇒`, `⟶`, `➔`, atau `➡` menyatakan urutan.
- Tanda tanya di akhir baris dapat menjadi kandidat keputusan bila memiliki cabang.
- Label cabang eksplisit dapat ditulis sebagai `Label: Target` di bawah keputusan.
- Teks yang diawali `/` dapat dikenali sebagai kandidat halaman/route.

Contoh alur:

```text
Mulai -> Login -> Dashboard -> Selesai
```

Contoh keputusan dengan label cabang:

```text
Akun valid?
  Ya: /dashboard
  Tidak: /login?error
```

Jika cabang keputusan tidak diberi label, Akar memakai nama netral `Cabang 1`, `Cabang 2`, dan seterusnya, lalu menampilkan diagnostic agar pengguna tahu bahwa label tersebut bukan label asli.

### Structured Syntax

Structured Syntax memberi kontrol lebih presisi. Setiap node diawali tipe dalam kurung siku:

```text
[system] Smart Trash Bin
  [sensor] Sensor Ultrasonik
    [decision] Deteksi jarak tangan?
      [action] Servo Terbuka
      [action] Tetap Tertutup
```

Tipe node yang didukung:

```text
system, root, process, decision, input, sensor, action, output, page,
device, router, switch, server, modem, access-point, pc, generic
```

Metadata node dapat ditulis setelah label dengan pemisah `|` dan pasangan `key=value`:

```text
[device] ISP Modem | ip=192.168.1.1
[router] Router Utama | vlan=10, lokasi=Lab
```

Relasi eksplisit dapat ditulis dengan format:

```text
--Label--> [type] Target
```

Contoh:

```text
[device] ISP Modem
  --uplink--> [router] Router Utama
    --link--> [switch] Switch Lab | vlan=10
```

Indentasi pada Structured Syntax menghasilkan relasi inferred, kecuali relasi `--Label-->` yang eksplisit. Jika tidak ada relasi berlabel, parser tetap membuat struktur dari indentasi dan memberi diagnostic info.

## Jenis diagram yang dideteksi

Auto Mode dapat memilih:

- **Flow:** urutan proses/pengguna, panah, keputusan, dan label cabang.
- **System Flow:** sistem, sensor, aksi, perangkat, dan keputusan sistem.
- **Hierarchy:** struktur parent-child dari indentasi atau outline.
- **Concept Map:** outline dengan petunjuk konsep/istilah; relasi tetap konservatif.
- **Network Topology:** perangkat jaringan, alamat IP kandidat, VLAN, dan koneksi.
- **Outline Umum:** fallback konservatif bila informasi masih minim.

Skor deteksi bersifat heuristik dan deterministik. Bila kandidat berdekatan, Akar dapat menandai hasil sebagai ambigu atau memilih outline umum yang lebih aman. Gunakan selector manual bila tafsir perlu diubah.

## Relasi, inferensi, dan diagnostics

Akar membedakan relasi eksplisit dan inferred:

- Panah Plain Text dan `--Label-->` Structured Syntax bersifat eksplisit.
- Indentasi Plain Text dan Structured Syntax bersifat inferred.
- Indentasi yang melibatkan perangkat jaringan dapat menjadi koneksi provisional, bukan bukti koneksi fisik.
- Node dengan label sama tetap menjadi node berbeda; Akar tidak menggabungkannya otomatis.
- Tipe node Plain Text umumnya hasil heuristik dan ditandai inferred.

Diagnostics menjelaskan asumsi atau masalah input, misalnya:

- Indentasi campur.
- Cabang keputusan tanpa label.
- Node keputusan dengan satu cabang atau tanpa cabang.
- Perangkat jaringan tanpa relasi.
- Metadata jaringan yang dikenali.
- Tipe Structured Syntax atau metadata yang tidak dikenal.

## Batasan yang perlu diketahui

- Akar memakai parser deterministik, bukan AI dan bukan verifikasi teknis.
- Diagram yang berhasil dirender tidak otomatis berarti secara teknis benar.
- Alamat IPv4 hanya kandidat metadata; Akar tidak memvalidasi subnet, gateway, port, atau konfigurasi jaringan.
- Akar tidak mengarang port, gateway, subnet mask, durasi, threshold, atau kondisi yang tidak ditulis pengguna.
- Plain Text ambigu dapat menghasilkan fallback konservatif; periksa diagnostics dan override manual bila perlu.
- Input dibatasi 20.000 karakter. Untuk diagram yang lebih besar, bagi menjadi beberapa input agar UI tetap responsif.
- Export memakai posisi hasil layout otomatis, bukan posisi node yang sedang digeser manual di canvas.
- Copy Image bergantung pada dukungan browser; bila tidak tersedia, Akar mencoba fallback unduh PNG.
- Aplikasi adalah web statis: dibutuhkan internet untuk mengunduh aplikasi pada kunjungan pertama. Offline/PWA belum menjadi bagian MVP.

## Privasi

Input dan graph diproses langsung di browser. Akar tidak mengunggah konten ke server pemrosesan, tidak memakai AI API, tidak menambahkan analytics/telemetry, dan tidak menyimpan input atau diagram ke `localStorage`, `sessionStorage`, IndexedDB, cookies, atau cache storage.

Hosting statis tetap memerlukan koneksi internet untuk memuat HTML, CSS, dan JavaScript aplikasi.

## Troubleshooting

| Gejala | Kemungkinan penyebab | Cara memperbaiki |
|---|---|---|
| Diagram salah jenis | Auto detection ambigu | Pilih jenis diagram manual di toolbar |
| Cabang keputusan bernama `Cabang 1` | Label cabang tidak ditulis | Tulis `Ya: Target`, `Tidak: Target`, atau label lain sebelum titik dua |
| Node keputusan tidak menjadi decision | Tidak ada cabang di bawahnya | Tambahkan anak cabang atau hapus tanda tanya |
| Topologi jaringan tidak punya panah | Relasi hanya dari indentasi | Tambahkan `->` atau Structured Syntax `--Label-->` |
| Warning perangkat jaringan | Ada node jaringan tanpa relasi | Tambahkan koneksi eksplisit atau konfirmasi node memang berdiri sendiri |
| Error metadata | Format `key=value` salah | Perbaiki metadata menjadi `key=value` setelah `|` |
| Export gagal | Browser membatasi canvas/clipboard | Coba Export SVG/PNG lain atau periksa pesan error |
| UI terasa berat | Input mendekati batas | Pendekkan input atau bagi menjadi beberapa diagram |

## Deployment statis

Akar dapat dibuild menjadi folder `dist/`:

```bash
npm install
npm run build
npm run preview
```

Folder `dist/` dapat disajikan oleh static hosting seperti Vercel, Netlify, atau GitHub Pages. Pastikan direct URL, refresh, dan path aset diuji setelah deploy.
