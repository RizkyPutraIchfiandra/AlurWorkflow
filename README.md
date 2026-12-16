<p align="center">
  <img src="Asset/brand/alur-readme.png" width="100%" alt="Alur · Lacak tiap pengajuan. Kuri membawa formulir melewati gedung kantor." />
</p>

<p align="center">
  <a href="https://github.com/RizkyPutraIchfiandra/alur-workflow/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/RizkyPutraIchfiandra/alur-workflow/ci.yml?branch=main&amp;label=CI&amp;logo=github&amp;logoColor=white" alt="Status CI di main" /></a>
  <a href="tests/flow.test.ts"><img src="https://img.shields.io/badge/Tests-17_unit_dan_12_e2e-245eb9?logo=checkmarx&amp;logoColor=white" alt="17 unit test dan 12 tes browser lulus" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&amp;logoColor=white" alt="Next.js 16" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/React-19-087ea4?logo=react&amp;logoColor=white" alt="React 19" /></a>
  <a href="tsconfig.json"><img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&amp;logoColor=white" alt="TypeScript 5.9" /></a>
  <a href="docs/04-supabase.md"><img src="https://img.shields.io/badge/Supabase-2.89-3ecf8e?logo=supabase&amp;logoColor=white" alt="Supabase 2.89" /></a>
  <a href="supabase/migrations/"><img src="https://img.shields.io/badge/PostgreSQL-17-336791?logo=postgresql&amp;logoColor=white" alt="PostgreSQL 17" /></a>
</p>

<p align="center">
  <strong>Ajukan, setujui, dan pantau setiap persetujuan di beberapa perusahaan, dari satu ruang kerja.</strong>
</p>

<p align="center">
  <a href="https://alur-workflow.vercel.app/dashboard"><strong>Dashboard demo</strong></a> ·
  <a href="https://alur-workflow.vercel.app/kenalan"><strong>Tur interaktif</strong></a> ·
  <a href="docs/06-panduan.md">Panduan pengguna</a> ·
  <a href="docs/02-sistem.md">Arsitektur</a> ·
  <a href="docs/07-studi-kasus.md">Studi kasus</a>
</p>

## Rp12.000.000 butuh berapa tanda tangan?

<img align="right" src="Asset/illustrations/kuri-mascot.svg" width="124" alt="Kuri membawa formulir pengajuan" />

Maya Utami mengajukan pembelian monitor senilai **Rp12.000.000**. Alur membaca total itu terhadap aturan perusahaan yang berlaku, lalu menyusun tiga tahap: Supervisor, Manajer, dan Direktur.

Setiap penyetuju hanya melihat tugasnya sendiri, lengkap dengan nominal, alasan, lampiran, dan tenggat. Setelah Direktur menyetujui, Finance menerima satu notifikasi tanpa perlu ikut memutuskan.

**Aturan menentukan siapa yang menandatangani. Alur mencatat setiap keputusan beserta versi aturannya.**

[![Kotak masuk dengan tugas aktif, alur persetujuan dan riwayat keputusan](public/inbox.jpg)](public/inbox.jpg)

<details>
<summary><strong>Buka surat perjalanan Kuri · Rp12 juta, tiga tahap, satu versi</strong></summary>

| Tahap | Penyetuju | Tenggat | Setelah disetujui |
| :--- | :--- | ---: | :--- |
| 1 | Andi Wijaya · Supervisor | 24 jam | Lanjut ke Manajer |
| 2 | Sari Lestari · Manajer | 48 jam | Lanjut ke Direktur karena total di atas Rp10.000.000 |
| 3 | Hendra Kusuma · Direktur | 72 jam | Notifikasi Finance |
| **Akhir** | Nisa Putri · Finance | — | Notifikasi dan arsip |

Jika satu tahap terlambat, status tetap Menunggu dan keterlambatan tercatat. Admin dapat mengalihkan tugas dengan alasan; penerima baru memakai tenggat yang sama.

Aturan versi 1 tersimpan bersama pengajuan, sehingga menerbitkan aturan baru tidak mengubah jalur pengajuan yang sudah berjalan.

![Desain alur dengan urutan tahap dan pratinjau aturan](public/editor.jpg)

</details>

<details>
<summary><strong>Kalau totalnya tepat Rp10.000.000?</strong></summary>

| Total pembelian | Tahap | Direktur | Finance |
| :--- | :--- | :---: | :--- |
| Sampai Rp10.000.000 | Supervisor → Manajer | Tidak | Notifikasi setelah Manajer |
| Rp10.000.001 ke atas | Supervisor → Manajer → Direktur | Ya | Notifikasi setelah Direktur |

Satu rupiah membedakan kewenangan keputusan. Admin dapat mengubah ambang, urutan tahap, kolom wajib, dan SLA di **Desain alur**; perubahan hanya berlaku untuk pengajuan baru.

![Formulir pengajuan dengan jalur persetujuan Rp12.000.000](public/form.jpg)

</details>

<details>
<summary><strong>Kalau Manajer minta revisi atau ada tugas terlambat?</strong></summary>

- **Revisi:** Manajer menulis alasan; pengajuan kembali ke Supervisor pada versi aturan yang sama. Alasan, nominal lama, dan nominal baru tercatat di riwayat.
- **Tolak:** alasan wajib diisi; pengajuan berhenti dan Finance tidak menerima notifikasi.
- **Alihkan:** Admin memilih penerima baru dan menulis alasan; tugas berpindah tanpa mengubah tenggat.
- **Laporan:** Ringkasan menghitung rata-rata waktu per tahap, termasuk tugas aktif, lalu dapat diunduh sebagai Excel atau dicetak sebagai PDF A4 mendatar.

![Ringkasan status dan rata-rata waktu per tahap](public/report.jpg)

</details>

## Coba bersama Kuri

Buka [dashboard demo](https://alur-workflow.vercel.app/dashboard) untuk mencoba tanpa login. Dashboard publik memakai PGlite di memori browser: setiap tab mendapat data contoh sendiri, dan pengajuan, lampiran, serta perubahan di sana hilang saat halaman dimuat ulang atau tab ditutup.

Untuk data yang tersimpan lintas sesi, jalankan versi lokal atau akun permanen di Windows.

### Akun permanen di Windows

Di Windows x64 dengan Node.js 24, jalankan dari PowerShell:

```powershell
Set-Location 'D:\My Project\Alur'
npx.cmd --yes pnpm@10.28.2 install --frozen-lockfile
npm.cmd run build
npm.cmd run local
```

Buka [Buat akun](http://127.0.0.1:3101/daftar) atau [Login](http://127.0.0.1:3101/login). Setelah komputer dinyalakan ulang, cukup `npm.cmd run local` dari folder proyek. Setelah mengubah kode, hentikan aplikasi dan jalankan build ulang. [Panduan undangan](docs/06-panduan.md#akun-postgresql-lokal).

Saat pertama dijalankan, `scripts/local.mjs` memasang PostgreSQL 17.12 portabel, membuat database kosong, dan menyimpan konfigurasi dalam `.alur-pg/`. Server web dan database hanya mendengarkan di `127.0.0.1`, masing-masing port 3101 dan 55432. Akun memakai kata sandi minimal 10 karakter dan sesi tujuh hari. Email hanya untuk identitas lokal, tanpa pengiriman email atau pemulihan kata sandi. Tenggat diperiksa saat membaca data. Vercel tidak memakai database ini.

Untuk cadangan, hentikan web dengan `Ctrl+C`, lalu jalankan `npm.cmd run local:stop`. Setelah PostgreSQL berhenti, salin seluruh `.alur-pg/` beserta `data/`, lampiran `files/` (jika ada), dan kedua `.key` ke penyimpanan privat. Jangan membagikan atau memasukkan folder ini ke Git. Jangan campur dengan data demo. `npm.cmd run local:test` memakai database terpisah di `.alur-pg-test/` dan port 55433 serta 3113.

### Menjalankan demo di Windows

Gunakan Node.js 24 dan PowerShell. Untuk instalasi pertama, jalankan perintah berikut dari folder proyek. Jika dependensi sudah terpasang, cukup jalankan perintah terakhir.

```powershell
Set-Location 'D:\My Project\Alur'
npx.cmd --yes pnpm@10.28.2 install --frozen-lockfile
npm.cmd run dev -- --port 3100
```

Buka [http://127.0.0.1:3100](http://127.0.0.1:3100). Demo lokal memakai identitas simulasi tanpa kata sandi. Biarkan `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` kosong untuk demo. Gunakan data contoh saja. Hentikan server dengan `Ctrl+C`.

### Demo lima menit

<img align="right" src="Asset/illustrations/letter-track.svg" width="124" alt="Surat meluncur di rute persetujuan" />

Pada tampilan awal, **Andi Wijaya** memiliki enam tugas contoh di **Nusantara Teknik**. Gunakan pilihan **Akun demo** di bagian bawah navigasi. Di ponsel, buka menu terlebih dahulu. **Lintas Karya** tersedia untuk mencoba alur dari kondisi kosong.

1. Pilih **Pemohon · Maya Utami** → **Pengajuan baru**. Isi nama barang, 1 unit, total `15000000`, kategori, dan alasan. Tambahkan penawaran jika perlu. Klik **Kirim pengajuan** dan catat nomor PR.
2. Pilih **Supervisor · Andi Wijaya**. Buka nomor tadi di **Kotak masuk**, periksa detailnya, lalu klik **Setujui**.
3. Ulangi keputusan dengan **Manajer · Sari Lestari**, lalu **Direktur · Hendra Kusuma**.
4. Pilih **Finance · Nisa Putri**. Periksa notifikasi dan riwayat pengajuan yang disetujui. Finance tidak mengambil keputusan tambahan.
5. Bandingkan dengan total `10000000`. Pada aturan awal, persetujuan Manajer sudah cukup. Direktur baru diperlukan mulai `10000001`.
6. Pilih **Admin · Rina Hartono** → **Desain alur**. Tambahkan kolom wajib atau ubah ambang, terbitkan versi baru, dan buat pengajuan lain untuk melihat perbedaannya.

**Dewi Sari** dan **Bagus Putra** adalah dua pemohon lain. Khusus demo server lokal di `/`, pergantian akun berlaku pada tab yang berbagi cookie. Untuk demonstrasi bersamaan gunakan profil browser yang berbeda.

### Panduan bergambar

Pilih gambar untuk memperbesar. Nomor merah menunjukkan bagian yang perlu diperhatikan. Penjelasan lengkap ada di [panduan pengguna](docs/06-panduan.md).

| [Kotak masuk](Asset/panduan/gambar/kotak-masuk.png) | [Desain alur](Asset/panduan/gambar/desain-alur.png) |
| :--- | :--- |
| [![Cari pengajuan, periksa alur persetujuan lalu pilih Setujui](Asset/panduan/gambar/kotak-masuk.png)](Asset/panduan/gambar/kotak-masuk.png) | [![Pilih proses, urutkan tahap dan periksa pratinjau aturan](Asset/panduan/gambar/desain-alur.png)](Asset/panduan/gambar/desain-alur.png) |
| **1** Cari pengajuan. **2** Periksa alur persetujuan. **3** Pilih **Setujui**, **Tolak**, atau **Minta revisi**. | **1** Pilih proses. **2** Urutkan tahap dengan tombol panah. **3** Periksa pratinjau aturan sebelum diterbitkan. |
| [Formulir](Asset/panduan/gambar/formulir.png) | [Ringkasan](Asset/panduan/gambar/ringkasan.png) |
| [![Pilih jenis pengajuan, periksa jalur persetujuan lalu kirim](Asset/panduan/gambar/formulir.png)](Asset/panduan/gambar/formulir.png) | [![Filter periode, unduh Excel atau cetak PDF dan baca waktu per tahap](Asset/panduan/gambar/ringkasan.png)](Asset/panduan/gambar/ringkasan.png) |
| **1** Pilih jenis pengajuan. **2** Periksa jalur persetujuan dan tenggat. **3** Pilih **Kirim pengajuan** atau **Simpan draf**. | **1** Filter periode, proses, dan status. **2** Pilih **Unduh Excel** atau **Cetak / PDF**. **3** Bandingkan rata-rata waktu tiap tahap. |

## Di balik layar

Alur adalah modular monolith Next.js dengan PostgreSQL sebagai satu sumber aturan. Keputusan disimpan dalam transaksi database, lalu notifikasi dan pengiriman email diproses terpisah.

| Pertanyaan teknis | Tempat mulai membaca |
| :--- | :--- |
| Bagaimana ambang Rp10 juta memilih tahap Direktur? | [`lib/model.ts`](lib/model.ts) dan [`lib/demo.ts`](lib/demo.ts) |
| Bagaimana versi aturan lama tetap dipakai pengajuan? | [Migrasi workflow](supabase/migrations/20261215000300_workflows.sql) dan [analisis sistem](docs/02-sistem.md) |
| Bagaimana dua penyetuju dicegah memutuskan tugas yang sama? | [`tests/flow.test.ts`](tests/flow.test.ts) dan [CI PostgreSQL](tests/postgres.sh) |
| Kapan email notifikasi workflow dikirim? | [Migrasi email](supabase/migrations/20261215000500_mail.sql) dan [konfigurasi Supabase](docs/04-supabase.md) |
| Bagaimana laporan Excel dan PDF disusun? | [`app/report.tsx`](app/report.tsx) dan [panduan laporan](docs/06-panduan.md#membaca-dan-menyimpan-laporan) |

<details>
<summary><strong>Data dan arsitektur</strong></summary>

- `app/`: Next.js App Router, React, TypeScript, dan Tailwind CSS. Formulir pengajuan serta editor menggunakan kontrak di `lib/model.ts`.
- `app/actions.ts`, `app/account-actions.ts`, dan `lib/server.ts`: sesi dan RPC `alur_read`, `alur_write`, `alur_directory`. [Migrasi](supabase/migrations/) berurutan untuk inti, layanan cloud, workflow, direktori, email, dan undangan. Sebelum merilis ke cloud, terapkan `20261215000600_invitations.sql` setelah lima migrasi sebelumnya. PGlite memakai inti, workflow, dan direktori.
- `lib/local.ts`: PGlite satu proses, data di `.alur-data/`. Hanya database yang belum memiliki skema `alur` yang menerima migrasi awal dan contoh. Deadline diproses saat data dibaca; tab aktif memuat ulang data setiap 60 detik.
- `lib/files.ts` dan `app/files/`: PDF, JPG, atau PNG, maksimum 5 lampiran, 10 MB per berkas, dan 25 MB total. Berkas demo berada di `.alur-files/`. Lampiran yang dilepas dari formulir bisa tetap tercatat dalam riwayat.

Untuk mencadangkan demo, hentikan server dan salin `.alur-data/` serta `.alur-files/` (jika ada) sebagai satu paket di luar proyek. Untuk memulihkan, hentikan server, pindahkan kedua folder aktif ke lokasi cadangan lain, lalu salin paket yang dipilih ke akar proyek. Jangan gabungkan folder dari waktu berbeda. Jalankan kembali server dan cocokkan nomor PR, riwayat, dan isi lampiran. Jangan membuka satu database lokal dari beberapa proses aplikasi.

</details>

<details>
<summary><strong>Jalankan pengujian lokal</strong></summary>

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run e2e
```

`tests/flow.test.ts` menguji aturan di database sementara. `tests/pilot.spec.ts` menguji perjalanan pengguna, navigasi ponsel, lampiran, dan editor. Pengujian browser lokal menggunakan Google Chrome, hasil build terbaru, port 3112, database dalam memori, serta `test-results/attachments/`. `ALUR_TEST=1` hanya untuk server uji yang dijalankan Playwright. Konfigurasi CI ada di `.github/workflows/ci.yml`.

`tests/platform.spec.ts` memeriksa enam proses selain pembelian, laporan, editor, aksesibilitas, dan waktu navigasi. `tests/postgres.sh` berjalan di PostgreSQL sementara milik CI. Untuk memperbarui empat JPG di `public/` tanpa merekam video, jalankan `$env:ALUR_CAPTURE='photos'` kemudian `npm.cmd run e2e -- capture.spec.ts` setelah build di sesi PowerShell khusus.

</details>

### Rak dokumentasi

**[Analisis bisnis dan pengujian](docs/07-studi-kasus.md)** · Telusuri keputusan Rp12 juta dari aturan perusahaan sampai bukti penerimaan pengguna.

| Analisis dan rancangan | Pengujian dan penerimaan |
| :--- | :--- |
| [BRD dan proses](docs/01-produk.md) · [SRS, ERD, dan sequence](docs/02-sistem.md) | [UAT pilot pembelian](docs/03-uat.md) · [Matriks ketertelusuran](docs/05-analisis.md) |
| [Panduan pengguna](docs/06-panduan.md) · [Studi kasus](docs/07-studi-kasus.md) | [Batas penerapan aturan Indonesia](docs/08-ketentuan.md) |

- **Pengguna:** [Panduan pengguna](docs/06-panduan.md) · [Galeri layar](Asset/panduan/gambar/) · [Dashboard demo](https://alur-workflow.vercel.app/dashboard)
- **Pengembang:** [Analisis sistem](docs/02-sistem.md) · [Studi kasus teknis](docs/07-studi-kasus.md) · [Konfigurasi Supabase](docs/04-supabase.md) · [Panduan undangan](docs/06-panduan.md#akun-postgresql-lokal)
- **Pengelola:** [Konfigurasi staging](docs/04-supabase.md) · [Cadangan lokal](docs/06-panduan.md) · [Batas penerapan aturan](docs/08-ketentuan.md)

Alur dirancang untuk satu perusahaan dengan beberapa ruang kerja dan volume data kecil. Baca [batas penerapan aturan Indonesia](docs/08-ketentuan.md) sebelum memakai data nyata.

---

<p align="center">
  <img src="Asset/illustrations/kuri-mascot.svg" width="88" alt="Kuri melambaikan tangan" /><br>
  <strong>Pengajuan selesai. Kuri mengantar hasilnya, riwayatnya tetap bisa dibuka.</strong><br>
  <a href="https://github.com/RizkyPutraIchfiandra">Rizky Putra Ichfiandra</a> · <a href="Asset/illustrations/">Kenalan dengan Kuri</a>
</p>
