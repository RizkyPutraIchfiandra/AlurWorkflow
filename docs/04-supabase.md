# Menyiapkan Supabase untuk staging

Panduan ini belum dijalankan pada proyek cloud. Untuk menjalankan demo tanpa akun Supabase, ikuti [README](../README.md).

## 1. Siapkan proyek dan skema

Gunakan proyek staging kosong. Di SQL Editor, jalankan sekali secara berurutan:

1. [Migrasi inti](../supabase/migrations/20261215000100_alur.sql) membuat skema `alur` serta RPC `public.alur_read` dan `public.alur_write`.
2. [Migrasi layanan](../supabase/migrations/20261215000200_services.sql) memasang jadwal `alur-deadlines` setiap lima menit, notifikasi Realtime privat dan bucket privat `request-attachments` beserta kebijakan aksesnya.
3. [Mesin workflow](../supabase/migrations/20261215000300_workflows.sql) menambahkan proses, tahap fleksibel dan penomoran versi.
4. [Direktori](../supabase/migrations/20261215000400_directory.sql) menambahkan onboarding dan pengaturan anggota.
5. [Antrean email](../supabase/migrations/20261215000500_mail.sql) membutuhkan Vault, pg_net dan Cron. Periksa ketersediaan layanan sebelum memasang.
6. [Pratinjau undangan](../supabase/migrations/20261215000600_invitations.sql) menampilkan perusahaan, peran dan atasan untuk email penerima, kemudian memeriksa ulang saat bergabung.

Periksa hasil setiap migrasi sebelum melanjutkan. Biarkan skema `alur` internal. Jangan menjalankan seed PGlite di Supabase.

## 2. Aktifkan akun dan onboarding

Aktifkan konfirmasi email dan tetapkan Site URL ke alamat HTTPS lingkungan yang diuji. Sesuaikan tautan di templat **Confirm signup** dan **Reset password** dengan handler `app/auth/confirm/route.ts`, masing-masing:

```text
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
```

Sesudah langkah 3, daftar di `/daftar`, verifikasi lalu buat ruang kerja. Ikuti [panduan anggota](06-panduan.md). Tes pemulihan dengan email penguji dan kata sandi baru. Undangan keanggotaan memakai ID perusahaan yang dibagikan admin secara terpisah.

## 3. Hubungkan aplikasi

Tambahkan `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` sesuai `.env.example` ke `.env.local` tanpa menimpa entri yang ada. Pasang juga di lingkungan staging Vercel, lalu deploy ulang. Keduanya diteruskan ke klien Realtime. Jangan gunakan service role atau secret key. Biarkan `ALUR_TEST` tidak disetel. Mulai ulang server lalu masuk sebagai penguji.

Di Vault, konfigurasi `alur_resend_key`, `alur_sender` (pengirim domain terverifikasi) dan `alur_site` (URL HTTPS aplikasi). Aktifkan **Pengaturan → Notifikasi email** untuk akun uji. Satu notifikasi menyimpan satu entri antrean. `alur-email` berjalan tiap menit, mengambil maksimal dua per siklus dan mencoba hingga empat kali dengan jarak lima menit selama usia notifikasi kurang dari 23 jam. `accepted_at` menandai penerimaan API, bukan bukti email masuk. Cocokkan dengan status penyedia dan kotak masuk. Periksa penumpukan sebelum menambah pengguna. Email verifikasi dan pemulihan dikelola Supabase Auth secara terpisah.

## 4. Verifikasi sebelum rilis

- Jalankan [UAT](03-uat.md) dengan akun terpisah. Ulangi pengambilan keputusan serentak lewat dua koneksi ke database staging dan pastikan hanya satu keputusan yang tercatat.
- Periksa penerimaan notifikasi di tab pengguna lain, riwayat eksekusi `alur-deadlines` dan pengingat tanpa duplikasi.
- Uji unggah dan unduh dari bucket privat, termasuk berkas mendekati batas aplikasi. Periksa juga batas ukuran permintaan di hosting tujuan.
- Penyimpanan objek cloud dan RPC tidak berada dalam satu transaksi. Unggahan terputus dapat menyisakan objek tanpa referensi. Sebelum membersihkannya, periksa semua snapshot `alur.events` termasuk revisi terdahulu. Pembersihan otomatis belum tersedia.
- Uji pemulihan database dan lampiran sebelum memakai data operasional.

## 5. Latihan pemulihan

1. Tetapkan sasaran kehilangan data dan waktu pemulihan bersama pemilik proses. Catat waktu, versi skema, jumlah pengajuan, tugas terbuka dan peristiwa. Buat backup database serta salinan terpisah objek privat dengan nama jalur, ukuran dan hash. Simpan di luar repositori, dengan akses terbatas.
2. Pulihkan ke proyek **terisolasi**. Matikan pengiriman email dan jadwal sebelum menghubungkan aplikasi. Pastikan ID akun Auth cocok dengan anggota. Pulihkan bucket dan objek pada jalur yang sama. Jangan menghubungkan hasil restore uji ke produksi.
3. Bandingkan jumlah baris, status, satu tugas aktif per pengajuan pending, hash lampiran saat ini dan snapshot lama. Jalankan U01, U07, U08 dan U10. Catat selisih waktu dan hasil sebelum penanggung jawab mengizinkan perpindahan.
4. CI menguji `pg_dump` dan `pg_restore` pada kontainer PostgreSQL sementara dengan identitas simulasi. Auth, Storage, Cron, Realtime dan Vault tetap memerlukan latihan tersendiri di staging.
