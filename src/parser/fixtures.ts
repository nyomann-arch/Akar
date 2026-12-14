export const structuredValid = `[system] Smart Trash Bin
  [sensor] Sensor Ultrasonik
    [decision] Deteksi jarak tangan?
      [action] Servo Terbuka
      [action] Tetap Tertutup
  [sensor] Sensor Penuh
    [action] Kirim Notifikasi Telegram`

export const structuredInvalid = `  --Ya--> [unknown] Target`

export const plainHierarchy = `Smart Trash Bin
  Sensor Ultrasonik
    Deteksi jarak tangan?
      Servo Terbuka
      Tetap Tertutup
  Sensor Penuh
    Kirim Notifikasi Telegram`

export const plainArrowSequence = `Mulai -> Login -> Dashboard -> Selesai`
