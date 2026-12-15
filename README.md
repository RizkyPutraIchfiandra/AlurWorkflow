# Alur — Business Workflow Automation

Pilot pengajuan pembelian untuk beberapa perusahaan. Pemohon dapat mengikuti proses dari draf sampai keputusan akhir. Admin dapat mengubah penyetuju, tenggat, ambang nominal dan kolom formulir tanpa mengubah kode.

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

1. Pilih **Pemohon · Rizky Pratama** → **Pengajuan baru**. Isi nama barang, 1 unit, total `15000000`, kategori dan alasan. Tambahkan penawaran jika perlu. Klik **Kirim pengajuan** dan catat nomor PR.
2. Pilih **Supervisor · Andi Wijaya**. Buka nomor tadi di **Kotak masuk**, periksa detailnya lalu klik **Setujui**.
3. Ulangi keputusan dengan **Manajer · Sari Lestari**, lalu **Direktur · Hendra Kusuma**.
4. Pilih **Finance · Nisa Putri**. Periksa notifikasi dan riwayat pengajuan yang disetujui. Finance tidak mengambil keputusan tambahan.
5. Bandingkan dengan total `10000000`. Pada aturan awal, persetujuan Manajer sudah cukup. Direktur baru diperlukan mulai `10000001`.
6. Pilih **Admin · Rina Hartono** → **Aturan pembelian**. Tambahkan kolom wajib atau ubah ambang, terbitkan versi baru dan buat pengajuan lain untuk melihat perbedaannya.

**Dewi Sari** dan **Bagus Putra** adalah dua pemohon lain. Pergantian akun berlaku pada tab yang berbagi cookie. Untuk demonstrasi bersamaan gunakan profil browser yang berbeda.

## Data dan arsitektur

- `app/`: Next.js App Router, React, TypeScript dan Tailwind CSS. Formulir pengajuan serta editor menggunakan kontrak di `lib/model.ts`.
- `app/actions.ts` dan `lib/server.ts`: validasi, pemilihan workspace dan pemanggilan `alur_read` / `alur_write`. Mesin persetujuan, versi, tugas, audit dan notifikasi berada di [migrasi inti](supabase/migrations/20261215000100_alur.sql).
- `lib/local.ts`: PGlite satu proses, data di `.alur-data/`. Hanya database yang belum memiliki skema `alur` yang menerima migrasi awal dan contoh. Deadline diproses saat data dibaca; tab aktif memuat ulang data setiap 60 detik.
- `lib/files.ts` dan `app/files/`: PDF, JPG atau PNG, maksimum 5 lampiran, 10 MB per berkas dan 25 MB total. Berkas demo berada di `.alur-files/`. Lampiran yang dilepas dari formulir bisa tetap tercatat dalam riwayat.

Untuk memulai ulang dengan data contoh baru, hentikan server dan pindahkan **kedua** folder data ke satu lokasi cadangan di luar proyek. Jalankan kembali server. Jangan membuka satu database lokal dari beberapa proses aplikasi.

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

Pilot saat ini berfokus pada pembelian dengan tiga tahap. Daftar anggota belum mencakup undangan. Kanvas visual, alur paralel dan integrasi lanjutan masuk roadmap. Verifikasi cloud dan persetujuan UAT masih diperlukan sebelum rilis produksi.
