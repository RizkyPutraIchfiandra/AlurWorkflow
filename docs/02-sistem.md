# SRS dan keputusan arsitektur

## Kontrak

Next.js App Router → Server Actions (sesi, validasi Zod) → RPC PostgreSQL. Modular monolith, satu sumber aturan di PostgreSQL. Mode pengembangan lokal menggunakan PGlite satu proses dan identitas simulasi. Supabase menggunakan Auth dan identitas sesi. Jangan memublikasikan mode demo.

```mermaid
erDiagram
  WORKSPACES ||--o{ MEMBERS : memuat
  WORKSPACES ||--o{ INVITES : mengundang
  WORKSPACES ||--o{ VERSIONS : menerbitkan
  VERSIONS ||--o{ REQUESTS : mengikat
  MEMBERS ||--o{ REQUESTS : mengajukan
  REQUESTS ||--o{ TASKS : menugaskan
  MEMBERS ||--o{ TASKS : memutuskan
  REQUESTS ||--o{ EVENTS : merekam
  REQUESTS ||--o{ NOTICES : memicu
  MEMBERS ||--o{ NOTICES : menerima
  NOTICES ||--o| OUTBOX : mengantrekan
```

| Kondisi | Perintah | Hasil |
|---|---|---|
| Baru | simpan/kirim | draft atau pending + tugas tahap pertama |
| Draft/revisi | kirim | pending, mulai dari tahap pertama |
| Pending | setuju | tugas berikutnya atau approved + pemberitahuan Finance bila diaktifkan |
| Pending | revisi/tolak | revision/rejected + alasan |
| Belum final | batalkan | cancelled, tanpa tugas aktif |
| Pending | alihkan | penanggung jawab baru, tenggat tetap |

```mermaid
sequenceDiagram
  actor A as Approver
  participant N as Next.js
  participant P as PostgreSQL
  A->>N: Putuskan (id, revisi data, keputusan, catatan)
  N->>P: RPC dengan identitas sesi
  P->>P: Kunci pengajuan, cek versi, anggota, tugas
  alt sah
    P->>P: Tutup tugas, evaluasi cabang, audit dan notifikasi
    P-->>N: Commit
  else usang atau izin salah
    P-->>N: Rollback
  end
  N-->>A: Muat data baru atau tampilkan kesalahan
```

## Rancangan layar

```text
Alur / perusahaan  | Kotak masuk                 Akun demo
Kotak masuk        | Menunggu · Riwayat   [Cari pengajuan]
Pengajuan saya     | Pilihan            | Barang / total Rp
Notifikasi         | Pemohon · ID       | Jejak tahap aktif
Desain alur        | Harga · tenggat    | Alasan dan riwayat
Akun               |                    | Revisi / Tolak / Setujui
```

Pertanyaan utama: keputusan mana yang perlu saya ambil sekarang? Urutkan tenggat, tunjukkan keterlambatan. Detail menjawab siapa berikutnya melalui jejak persetujuan biru yang berubah sesuai nominal. Formulir menampilkan total rupiah dan rute sebelum kirim. Editor memperlihatkan dampak perubahan versi. Ponsel membuka satu panel setiap kali. Inter, latar biru-abu, angka tabular. Nama dan nilai contoh adalah simulasi.

## Identitas proses dan versi

`versions.flow` mengelompokkan versi proses dalam satu perusahaan. `versions.num` bertambah untuk seluruh perusahaan agar referensi `(space, version)` pada pengajuan tetap stabil. Nomor versi yang terlihat di editor menghitung urutan terbit dalam satu proses. `requests.rev` berubah pada setiap tindakan dan digunakan untuk menolak keputusan usang.

Contoh: admin menerbitkan Cuti lalu mengubah Pembelian. Formulir Cuti yang masih aktif tidak ikut kedaluwarsa. Draf Pembelian lama harus dibuat ulang; pengajuan Pembelian yang diminta revisi tetap memakai aturan saat diajukan. Rute menyimpan pilihan nama atau peran; atasan langsung dan peran dinamis ditentukan saat penugasan, sehingga perubahan anggota tetap bisa memengaruhi pengajuan berjalan.

## Kriteria operasi

- Waktu disimpan sebagai timestamptz, tampil menurut zona workspace. Hanya data perusahaan aktif dengan izin terkait. Pengguna aplikasi tidak menulis tabel internal secara langsung.
- Pengiriman ulang aksi usang harus gagal tanpa efek samping. Simpan peristiwa dan notifikasi dalam transaksi yang sama. Batasi satu tugas aktif dengan indeks parsial.
- Sebelum produksi: validasi hak di Supabase staging, uji dua sesi paralel, backup dan uji restore, pantau kegagalan Cron, uji aksesibilitas dan UAT. Rollback aplikasi hanya setelah memastikan kompatibilitas skema.
