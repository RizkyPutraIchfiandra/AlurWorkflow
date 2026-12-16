# Panduan pengguna Alur

Untuk mencoba tanpa login, buka [dashboard demo](https://alur-workflow.vercel.app/dashboard). Data dan lampiran hanya ada di tab tersebut sampai halaman dimuat ulang atau tab ditutup. Untuk menyimpan data latihan lintas sesi, jalankan [demo lokal](../README.md#menjalankan-demo-di-windows). Langkah akun cloud berlaku setelah [konfigurasi staging](04-supabase.md).

## Akun PostgreSQL lokal

1. [Jalankan aplikasi lokal](../README.md#akun-permanen-di-windows), lalu pilih **Buat akun** di [Alur](http://127.0.0.1:3101/). Gunakan email dan kata sandi minimal 10 karakter. Simpan kata sandi karena tidak ada pemulihan via email di mode ini.
2. Hanya Admin pertama yang memilih **Daftarkan perusahaan baru**, mengisi nama perusahaan, nama admin dan zona waktu, lalu menekan **Buat ruang kerja**. Ruang kerja baru tidak berisi transaksi contoh. Nama sama tidak menyatukan dua perusahaan.
3. Di menu **Anggota**, admin mengisi email, nama dan peran. Tekan **Buat undangan**, lalu salin **Kode undangan** dan bagikan langsung hanya kepada pemilik email tersebut. Kode berlaku tujuh hari dan hanya bisa dipakai sekali.
4. Pada komputer yang sama, penerima [mendaftar](http://127.0.0.1:3101/daftar) atau [masuk](http://127.0.0.1:3101/login) sesuai email undangan. Di **Gabung perusahaan**, masukkan kode dan pilih **Periksa undangan**. Cocokkan nama perusahaan, awalan ID ruang kerja, nama anggota, peran dan atasan dengan Admin. Pilih **Terima undangan** jika sesuai. Jika sudah menjadi anggota perusahaan lain, buka **Pengaturan** untuk bergabung atau melihat detail keanggotaan.
5. Untuk mencoba beberapa akun bersamaan, gunakan profil browser terpisah. Tab dalam satu profil memakai sesi login yang sama. Tab aktif memeriksa perubahan setiap empat detik dan saat kembali terlihat. Di demo publik, ganti peran dalam tab yang sama melalui **Akun demo**.

## Masuk dan pilih perusahaan

1. **Demo publik dan lokal:** pilih perusahaan dan **Akun demo**. Pastikan nama dan peran di navigasi sudah berubah sebelum bertindak. Di ponsel, buka menu untuk melihat pilihan tersebut.
2. **Cloud:** daftar di `/daftar` dengan kata sandi minimal 10 karakter. Verifikasi melalui email. Bila lupa kata sandi, gunakan `/lupa-kata-sandi` lalu ikuti tautan pemulihan menuju `/atur-kata-sandi`.
3. Jika diundang, masuk dengan email pada undangan. Buka **Gabung perusahaan** saat pertama masuk atau dari **Pengaturan**. Masukkan ID ruang kerja dari admin, pilih **Periksa undangan**, cocokkan data, lalu pilih **Terima undangan**.
4. Untuk membuat perusahaan, isi **Daftarkan perusahaan baru**. Pembuat menjadi Admin. Pilih zona waktu perusahaan dan periksa nama ruang kerja di navigasi.

Lihat [panduan enam peran](https://alur-workflow.vercel.app/kenalan#panduan) dan [batas penerapan aturan Indonesia](08-ketentuan.md).

## Admin: siapkan anggota

Di **Anggota**, tambahkan Supervisor sebelum Pemohon karena setiap Pemohon memerlukan atasan langsung. Untuk pembelian bawaan, siapkan juga Manajer, Direktur dan Finance. Jika beberapa orang memegang peran Manajer atau Direktur, pilih nama penyetuju di **Desain alur** sebelum pengajuan dibuat.

Di cloud, pilih **Buat undangan** dan bagikan ID ruang kerja kepada penerima secara terpisah. Undangan berlaku tujuh hari. Gunakan **Cabut undangan** bila alamat salah. Di demo, gunakan **Tambah akun demo** untuk langsung membuat anggota simulasi.

Untuk menonaktifkan anggota lain, buka namanya di direktori, hapus centang **Aktif** dan simpan. Jika ditolak, periksa penugasan aktif, alur yang masih memakai namanya, pengajuan miliknya dan hubungan atasan. Selesaikan atau alihkan ketergantungan tersebut lebih dahulu.

## Pemohon: kirim dan pantau

![Contoh formulir pengajuan dengan rute persetujuan](../public/form.jpg)

1. Pilih **Pengajuan baru** lalu **Jenis pengajuan**. Isi kolom bertanda wajib. Untuk pembelian, masukkan estimasi **total**, bukan harga satuan. Cuti memerlukan tanggal selesai yang tidak mendahului tanggal mulai.
2. Lampirkan PDF, JPG atau PNG bila diperlukan. Batas aplikasi: 5 berkas, masing-masing hingga 10 MB, total hingga 25 MB. Hosting cloud dapat membatasi ukuran lebih lanjut.
3. Periksa **Jalur persetujuan**. Nomor tahap dan tenggat hanya berlaku untuk penyetuju. Jika notifikasi Finance aktif, keterangannya muncul terpisah di bawah tahap terakhir. Pilih **Simpan draf** untuk melanjutkan nanti atau **Kirim pengajuan**. Catat nomor PR dan buka **Pengajuan saya** untuk melihat status, penanggung jawab dan riwayat.
4. Jika status **Perlu revisi**, baca catatan, perbaiki data dan kirim ulang. Alur dimulai lagi dari tahap pertama pada versi yang sama. Jika draf belum pernah dikirim dan versinya usang, buat pengajuan baru.
5. Batalkan jika permintaan belum final dan tidak lagi diperlukan. Melepas lampiran dari formulir tidak menghapus salinan yang tercatat dalam riwayat sebelumnya.

## Penyetuju dan Finance

| Proses bawaan | Urutan persetujuan | Notifikasi Finance setelah disetujui |
|---|---|---|
| Cuti, lembur, aset | Supervisor | Tidak |
| Reimbursement, perjalanan dinas, anggaran | Supervisor → Manajer | Ya |
| Pembelian sampai Rp10 juta | Supervisor → Manajer | Ya |
| Pembelian di atas Rp10 juta | Supervisor → Manajer → Direktur | Ya |

Admin dapat mengubah aturan untuk pengajuan baru. Gunakan versi yang tercantum pada detail pengajuan saat memeriksa keputusan.

![Kotak masuk dan detail pengajuan](../public/inbox.jpg)

Buka **Kotak masuk**, cari nomor PR atau judul lalu pilih barisnya. Cocokkan nomor, pemohon, nominal, bukti dan tenggat. Gunakan **Setujui**, **Tolak** atau **Minta revisi**. Dua tindakan terakhir memerlukan alasan. Di ponsel, **Daftar pengajuan** membawa Anda kembali ke daftar.

Jika data telah berubah, muat ulang dan periksa riwayat sebelum mencoba lagi. Tugas terlambat tetap memerlukan keputusan. Admin dapat memilih **Alihkan kepada**, mengisi alasan dan menekan **Alihkan tugas**. Tenggat tidak berubah.

Finance membuka **Notifikasi** lalu memilih pengajuan yang telah disetujui. Notifikasi tersebut tidak memerlukan persetujuan tambahan. Untuk ikut menerima email saat layanan aktif, centang **Notifikasi email (cloud)** di **Pengaturan** dan simpan profil.

## Admin: ubah aturan tanpa kode

![Editor alur dengan urutan dan pratinjau](../public/editor.jpg)

1. Buka **Desain alur**, pilih proses yang ada atau **Buat alur**. Beri nama yang membedakan proses tersebut dari proses lain.
2. Tentukan 1–12 tahap, penyetuju dan tenggat tiap tahap (1–999 jam kalender). Geser kartu atau gunakan tombol pengurutan. Periksa urutan di pratinjau.
3. Untuk proses dengan nominal dan minimal dua tahap, tahap terakhir dapat dijalankan hanya jika nilai **lebih besar** dari batas. Atur pemberitahuan Finance sesuai kebutuhan.
4. Pilih **Tambah kolom** hingga 12 kali. Untuk pilihan dan radio, pisahkan opsi dengan koma. Tentukan kolom wajib lalu periksa pratinjau. Untuk validasi rentang cuti bawaan, pertahankan kolom tanggal bernama **Tanggal mulai** dan **Tanggal selesai**.
5. Pilih **Terbitkan versi**. Coba formulir sebagai Pemohon dengan nilai tepat di batas dan satu rupiah di atasnya sebelum digunakan tim.

## Membaca dan menyimpan laporan

![Ringkasan status dan durasi per tahap](../public/report.jpg)

Di **Ringkasan**, pilih periode **pembaruan**, proses dan status. Laporan hanya berisi pengajuan yang dapat Anda lihat. Rata-rata waktu sampai putusan dihitung dari pengiriman pertama hingga disetujui atau ditolak, termasuk waktu revisi. Rata-rata per tahap juga memasukkan tugas aktif yang masih menunggu. Filter satu proses terlebih dahulu agar nomor tahap mudah dibandingkan.

Gunakan **Unduh Excel** untuk menyimpan `Alur.xlsx`. Untuk PDF, pilih **Cetak / PDF**, lalu pilih tujuan simpan sebagai PDF di browser. Laporan memakai kertas A4 mendatar. Periksa ukuran kertas, grafik dan tujuh kolom pada pratinjau cetak jika browser memakai pengaturan sendiri.
