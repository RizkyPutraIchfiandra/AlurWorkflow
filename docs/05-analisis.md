# Analisis kebutuhan dan ketertelusuran

Dasar keputusan: [BRD](01-produk.md) · [SRS, ERD dan urutan transaksi](02-sistem.md) · [Skenario penerimaan](03-uat.md).

## Use Case Diagram

```mermaid
flowchart LR
  P[Pemohon]
  A[Supervisor, Manajer atau Direktur]
  F[Finance]
  D[Admin]
  M[Semua anggota aktif]
  subgraph Alur
    U1([Buat draf, lampirkan bukti dan ajukan])
    U2([Perbaiki atau batalkan])
    U3([Setujui, tolak atau minta revisi])
    U4([Lihat hasil akhir yang ditujukan ke Finance])
    U5([Terbitkan versi proses dan formulir])
    U6([Kelola perusahaan dan anggota])
    U7([Alihkan tugas dengan alasan])
    U8([Baca notifikasi dan riwayat yang diizinkan])
    U9([Filter dan ekspor ringkasan])
    U10([Atur profil dan preferensi email])
  end
  P --- U1
  P --- U2
  A --- U3
  F --- U4
  D --- U5
  D --- U6
  D --- U7
  M --- U8
  M --- U9
  M --- U10
```

Peran berlaku di perusahaan yang dipilih. Keputusan memerlukan tugas aktif milik penyetuju. Admin dapat mengalihkan tugas; Finance menerima hasil jika konfigurasi mengaktifkannya.

## Activity Diagram — satu siklus pengajuan

```mermaid
flowchart TD
  S((Mulai)) --> B[Pilih proses dan isi formulir]
  B --> C{Tindakan pemohon}
  C -->|Simpan| D[Draf]
  D --> B
  C -->|Kirim| V{Data dan versi valid?}
  V -->|Tidak| E[Perbaiki data atau buat ulang draf usang]
  E --> B
  V -->|Ya| T[Buat tugas pertama dan hitung tenggat]
  T --> W{Tugas aktif}
  W -->|Terlambat| L[Catat sekali dan beri tahu penerima eskalasi]
  L --> W
  W -->|Dialihkan| H[Ganti penerima tanpa mengubah tenggat]
  H --> W
  W -->|Pemohon membatalkan| X((Dibatalkan))
  W -->|Penyetuju menolak| R[Catat alasan penolakan] --> Y((Ditolak))
  W -->|Minta revisi| Q[Catat alasan dan perbaiki pada versi yang sama] --> V
  W -->|Setuju| N{Masih ada tahap yang berlaku?}
  N -->|Ya| A[Buat tugas berikutnya] --> W
  N -->|Tidak| Z[Catat persetujuan akhir dan beri tahu pemohon]
  Z --> F{Notifikasi Finance aktif?}
  F -->|Ya| G[Beri tahu Finance] --> K((Selesai))
  F -->|Tidak| K
```

Syarat nominal dievaluasi terhadap total rupiah, tanpa mengalikan lagi dengan jumlah barang. Saat tenggat terlewati, status tetap Menunggu. Penerima eskalasi mengikuti peran penanggung jawab: Supervisor → Manajer, Manajer → Direktur, Direktur → Admin. Pengalihan setelah terlambat tetap memberi tahu penerima baru tanpa menduplikasi peristiwa keterlambatan.

## Requirement Traceability Matrix

Kolom bukti menunjukkan jangkauan pengujian teknis, bukan keputusan UAT. [DB](../tests/flow.test.ts) memakai PGlite, [Pilot](../tests/pilot.spec.ts) dan [Platform](../tests/platform.spec.ts) memakai browser, [PG](../tests/postgres.sh) memakai dua koneksi PostgreSQL sementara.

| Aturan | Kriteria penerimaan | Implementasi utama | UAT | Bukti teknis |
|---|---|---|---|---|
| BR01 | Tepat Rp10 juta selesai di Manajer, satu rupiah di atasnya ke Direktur | `alur_write`, `assign_step` | U01–02 | DB: kedua batas, satu notifikasi Finance; Pilot: tiga persetujuan |
| BR02 | Tenggat tetap dan hak keputusan berpindah | `reassign`, `tasks` | U03 | DB: bandingkan tenggat, keputusan penerima lama ditolak |
| BR03 | Revisi mulai dari tahap pertama dan menyimpan bukti | `events.snapshot`, `requests.version` | U04 | DB: alasan dan dua nominal dapat ditemukan kembali |
| BR03 | Tolak wajib alasan; pembatalan menutup tugas | `alur_write` | U05–06 | DB: status, tugas dan notifikasi |
| BR04 | Hanya satu putusan sah untuk revisi data yang sama | `requests.rev`, kunci baris, `one_active` | U07 | DB dan PG: aksi usang ditolak; satu putusan pada hasil restore |
| BR04 | Pengajuan tidak terlihat di perusahaan lain atau pemohon lain | `visible`, `alur_read` | U08 | DB: dua perusahaan, dua pemohon |
| BR05 | Tugas terlambat tidak otomatis disetujui | `process_deadlines` | U09 | DB: baca berulang dan alihkan, satu peristiwa; Cron menunggu cloud |
| Lampiran | Format valid dan isi unduhan sama | `lib/files.ts`, `app/files/` | U10 | Pilot: byte PNG dan penolakan format; DB: restore JPG lokal |
| BR04 | Aturan baru tidak mengganti aturan revisi | `versions`, `app/forms.tsx` | U11 | DB: Rp7 juta, dua ambang; Pilot: kolom wajib |
| BR06 | Perusahaan memiliki anggota dan proses sendiri | `alur_directory`, `app/account-actions.ts` | U12 | DB: onboarding dan nonaktifkan anggota; PG: terima undangan. Auth asli tertunda |
| BR07 | Tujuh templat dan urutan yang bisa diubah | `starter_flows`, `check_config`, `app/forms.tsx` | U13–15 | DB: lima templat lanjutan dan empat tahap; Platform: cuti dan drag-and-drop |
| BR08 | Isi ekspor konsisten dengan filter | `app/report.tsx` | U16 | Platform: baca sel dan jumlah baris XLSX, cek tampilan cetak serta header PDF |
| BR09 | Email hanya untuk anggota yang memilihnya | `queue_mail`, `send_mail` | U17 | DB: respons 202 simulasi dan deduplikasi. Pengiriman nyata tertunda |
