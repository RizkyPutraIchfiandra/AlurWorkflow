# Alur — Business Workflow Automation

[Buka dashboard demo](https://alur-workflow.vercel.app/dashboard) · [Tur interaktif](https://alur-workflow.vercel.app/kenalan) · [Panduan peran](https://alur-workflow.vercel.app/kenalan#panduan) · [Studi kasus](docs/07-studi-kasus.md)

Alur mengelola pengajuan pembelian, cuti, lembur, reimbursement, perjalanan dinas, aset dan anggaran di beberapa perusahaan. Admin menyusun tahap dan kolom formulir tanpa kode. Pengajuan menyimpan versi proses saat dibuat.

![Kotak masuk dengan tugas aktif dan riwayat keputusan](public/inbox.jpg)

Dashboard publik `/dashboard` memakai PGlite di memori browser. Setiap tab mendapat data contoh sendiri tanpa login. Pengajuan, lampiran dan perubahan di sini hilang saat halaman dimuat ulang atau tab ditutup. `npm run dev` dan `npm run build` menyiapkan aset browser dari paket terpasang. Aktivasi ruang kerja bersama memerlukan [Supabase dan konfigurasi email](docs/04-supabase.md).

## Akun permanen di Windows

Di Windows x64 dengan Node.js 24, jalankan dari PowerShell:

```powershell
Set-Location 'D:\My Project\Alur'
npx.cmd --yes pnpm@10.28.2 install --frozen-lockfile
npm.cmd run build
npm.cmd run local
```

Buka [Buat akun](http://127.0.0.1:3101/daftar) atau [Login](http://127.0.0.1:3101/login). Setelah komputer dinyalakan ulang, cukup `npm.cmd run local` dari folder proyek. Setelah mengubah kode, hentikan aplikasi dan jalankan build ulang. [Panduan undangan](docs/06-panduan.md#akun-postgresql-lokal).

Saat pertama dijalankan, `scripts/local.mjs` memasang PostgreSQL 17.12 portabel, membuat database kosong dan menyimpan konfigurasi dalam `.alur-pg/`. Server web dan database hanya mendengarkan di `127.0.0.1`, masing-masing port 3101 dan 55432. Akun memakai kata sandi minimal 10 karakter dan sesi tujuh hari. Email hanya untuk identitas lokal, tanpa pengiriman email atau pemulihan kata sandi. Tenggat diperiksa saat membaca data. Vercel tidak memakai database ini.

Untuk cadangan, hentikan web dengan `Ctrl+C`, lalu jalankan `npm.cmd run local:stop`. Setelah PostgreSQL berhenti, salin seluruh `.alur-pg/` beserta `data/`, lampiran `files/` (jika ada) dan kedua `.key` ke penyimpanan privat. Jangan membagikan atau memasukkan folder ini ke Git. Jangan campur dengan data demo. `npm.cmd run local:test` memakai database terpisah di `.alur-pg-test/` dan port 55433 serta 3113.

## Menjalankan demo di Windows

Gunakan Node.js 24 dan PowerShell. Untuk instalasi pertama, jalankan perintah berikut dari folder proyek. Jika dependensi sudah terpasang, cukup jalankan perintah terakhir.

```powershell
Set-Location 'D:\My Project\Alur'
npx.cmd --yes pnpm@10.28.2 install --frozen-lockfile
npm.cmd run dev -- --port 3100
```

Buka [http://127.0.0.1:3100](http://127.0.0.1:3100). Demo lokal memakai identitas simulasi tanpa kata sandi. Biarkan `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` kosong untuk demo. Gunakan data contoh saja. Hentikan server dengan `Ctrl+C`.

## Demo lima menit

Pada tampilan awal, **Andi Wijaya** memiliki enam tugas contoh di **Nusantara Teknik**. Gunakan pilihan **Akun demo** di bagian bawah navigasi. Di ponsel, buka menu terlebih dahulu. **Lintas Karya** tersedia untuk mencoba alur dari kondisi kosong.

1. Pilih **Pemohon · Maya Utami** → **Pengajuan baru**. Isi nama barang, 1 unit, total `15000000`, kategori dan alasan. Tambahkan penawaran jika perlu. Klik **Kirim pengajuan** dan catat nomor PR.
2. Pilih **Supervisor · Andi Wijaya**. Buka nomor tadi di **Kotak masuk**, periksa detailnya lalu klik **Setujui**.
3. Ulangi keputusan dengan **Manajer · Sari Lestari**, lalu **Direktur · Hendra Kusuma**.
4. Pilih **Finance · Nisa Putri**. Periksa notifikasi dan riwayat pengajuan yang disetujui. Finance tidak mengambil keputusan tambahan.
5. Bandingkan dengan total `10000000`. Pada aturan awal, persetujuan Manajer sudah cukup. Direktur baru diperlukan mulai `10000001`.
6. Pilih **Admin · Rina Hartono** → **Desain alur**. Tambahkan kolom wajib atau ubah ambang, terbitkan versi baru dan buat pengajuan lain untuk melihat perbedaannya.

**Dewi Sari** dan **Bagus Putra** adalah dua pemohon lain. Khusus demo server lokal di `/`, pergantian akun berlaku pada tab yang berbagi cookie. Untuk demonstrasi bersamaan gunakan profil browser yang berbeda.

## Data dan arsitektur

- `app/`: Next.js App Router, React, TypeScript dan Tailwind CSS. Formulir pengajuan serta editor menggunakan kontrak di `lib/model.ts`.
- `app/actions.ts`, `app/account-actions.ts` dan `lib/server.ts`: sesi dan RPC `alur_read`, `alur_write`, `alur_directory`. [Migrasi](supabase/migrations/) berurutan untuk inti, layanan cloud, workflow, direktori, email dan undangan. Sebelum merilis ke cloud, terapkan `20261215000600_invitations.sql` setelah lima migrasi sebelumnya. PGlite memakai inti, workflow dan direktori.
- `lib/local.ts`: PGlite satu proses, data di `.alur-data/`. Hanya database yang belum memiliki skema `alur` yang menerima migrasi awal dan contoh. Deadline diproses saat data dibaca; tab aktif memuat ulang data setiap 60 detik.
- `lib/files.ts` dan `app/files/`: PDF, JPG atau PNG, maksimum 5 lampiran, 10 MB per berkas dan 25 MB total. Berkas demo berada di `.alur-files/`. Lampiran yang dilepas dari formulir bisa tetap tercatat dalam riwayat.

Untuk mencadangkan demo, hentikan server dan salin `.alur-data/` serta `.alur-files/` (jika ada) sebagai satu paket di luar proyek. Untuk memulihkan, hentikan server, pindahkan kedua folder aktif ke lokasi cadangan lain, lalu salin paket yang dipilih ke akar proyek. Jangan gabungkan folder dari waktu berbeda. Jalankan kembali server dan cocokkan nomor PR, riwayat dan isi lampiran. Jangan membuka satu database lokal dari beberapa proses aplikasi.

## Pemeriksaan

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run e2e
```

`tests/flow.test.ts` menguji aturan di database sementara. `tests/pilot.spec.ts` menguji perjalanan pengguna, navigasi ponsel, lampiran dan editor. Pengujian browser lokal menggunakan Google Chrome, hasil build terbaru, port 3112, database dalam memori, serta `test-results/attachments/`. `ALUR_TEST=1` hanya untuk server uji yang dijalankan Playwright. Konfigurasi CI ada di `.github/workflows/ci.yml`.

## Dokumentasi portofolio

- [Analisis bisnis: charter, BRD, proses dan aturan](docs/01-produk.md)
- [Analisis sistem: SRS, ERD, urutan keputusan dan rancangan layar](docs/02-sistem.md)
- [Skenario dan catatan penerimaan pengguna](docs/03-uat.md)
- [Konfigurasi Supabase untuk staging](docs/04-supabase.md)
- [Use case, aktivitas dan matriks ketertelusuran](docs/05-analisis.md)
- [Panduan pengguna](docs/06-panduan.md)
- [Studi kasus dan bukti pengujian](docs/07-studi-kasus.md)
- [Batas penerapan aturan Indonesia](docs/08-ketentuan.md)

`tests/platform.spec.ts` memeriksa enam proses selain pembelian, laporan, editor, aksesibilitas dan waktu navigasi. `tests/postgres.sh` berjalan di PostgreSQL sementara milik CI. Untuk memperbarui empat JPG di `public/` tanpa merekam video, jalankan `$env:ALUR_CAPTURE='photos'` kemudian `npm.cmd run e2e -- capture.spec.ts` setelah build di sesi PowerShell khusus.
