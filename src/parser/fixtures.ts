export const structuredValid = `[system] Smart Trash Bin
  [sensor] Sensor Ultrasonik
    [decision] Deteksi jarak tangan?
      [action] Servo Terbuka
      [action] Tetap Tertutup
  [sensor] Sensor Penuh
    [action] Kirim Notifikasi Telegram`

export const structuredInvalid = `  --Ya--> [unknown] Target`

export const structuredDecisionUnlabeled = `[decision] Akun valid?
  [page] Dashboard
  [process] Tampilkan error`

export const plainSystemFlowSmartTrash = `Smart Trash Bin
  Sensor Ultrasonik
    Deteksi jarak tangan?
      Servo Terbuka
      Tetap Tertutup
  Sensor Penuh
    Kirim Notifikasi Telegram`

export const plainHierarchy = plainSystemFlowSmartTrash

export const plainArrowSequence = `Mulai -> Login -> Dashboard -> Selesai`

export const plainFlowRafi = `Rafi membuka aplikasi
  /login
    Masukkan email
    Masukkan password
  Akun valid?
    Ya: /dashboard
    Tidak: /login?error
  /dashboard
    Lihat nilai
    Unduh rekap nilai
    Nilai semester`

export const plainFlowSingleBranch = `Login page
  Akun valid?
    Dashboard`

export const plainFlowQuestionOnly = `Apa yang terjadi?`

export const plainArrowMissingTarget = `Mulai -> -> Selesai`

export const plainColonOutsideDecision = `Catatan: periksa login
  Detail proses`

export const plainHierarchyDimas = `Rencana Semester Dimas
  Akademik
    Matematika
    Basis Data
  Non-akademik
    Pramuka
    Basket
  Target
    Nilai rata-rata 85
    Lulus PKL`

export const plainConceptOutline = `Sistem Akar
  Input
    Plain text
    Structured syntax
  Inti
    Parser
    Graph IR
  Output
    Canvas
    Export`

export const plainNetworkTopologyTkj = `ISP Modem (192.168.1.1)
  Router MikroTik Utama
    Switch Lab RPL (VLAN 10) -> PC Siswa
    Switch Lab TKJ (VLAN 20) -> Server Lokal
    Access Point Asrama`

export const plainNetworkAmbiguous = `Router
Switch
Server`
