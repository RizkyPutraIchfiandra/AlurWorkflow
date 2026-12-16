# Uji penerimaan pengguna — pilot pembelian

**Status: menunggu pelaksanaan bersama pengguna.** Hasil otomatis di `tests/` adalah bukti teknis, bukan persetujuan bisnis.

Mulai dari aturan versi 1, batas Rp10.000.000 dan SLA 24/48/72 jam. Gunakan [panduan pergantian akun](../README.md#demo-lima-menit). Buat pengajuan baru untuk setiap skenario keputusan dan catat nomor PR. Jalankan perubahan konfigurasi terakhir.

| ID | Langkah | Hasil yang diharapkan |
|---|---|---|
| U01 · BR01 | Ajukan Rp10.000.000 lalu setujui sebagai Supervisor dan Manajer. | Status Disetujui. Finance mendapat satu notifikasi, tanpa tugas Direktur. |
| U02 · BR01 | Ulangi dengan Rp10.000.001. | Setelah Manajer, status masih Menunggu. Finance menerima hasil hanya setelah Direktur menyetujui. |
| U03 · BR02 | Sebagai Admin, alihkan tugas dengan alasan. Bandingkan tenggat sebelum dan sesudah. | Penerima baru memperoleh tugas dengan tenggat yang sama. Penerima lama tidak dapat memutuskan lagi. |
| U04 · BR03 | Manajer meminta revisi dengan alasan. Pemohon memperbaiki total dan mengirim ulang. | Proses kembali ke Supervisor. Alasan, nominal lama dan nominal baru dapat ditelusuri. |
| U05 · BR03 | Coba tolak tanpa alasan, lalu berikan alasan dan tolak. | Alasan wajib diisi. Pengajuan yang ditolak tidak diteruskan ke Finance. |
| U06 · BR03 | Pemohon membatalkan pengajuan yang masih menunggu. | Status Dibatalkan dan tugas aktif ditutup. |
| U07 · BR04 | Di PostgreSQL lokal atau staging, buka tugas yang sama pada dua tab dengan akun penyetuju yang sama. Putuskan di tab pertama, lalu coba putuskan di tab kedua. | Hanya satu keputusan tercatat. Tab kedua menampilkan data baru atau menolak tindakan usang. Demo `/dashboard` memiliki data terpisah per tab sehingga tidak cocok untuk uji ini. |
| U08 · BR04 | Buat PR di Nusantara Teknik. Pindah ke Lintas Karya. Kembali ke Nusantara Teknik sebagai pemohon lain. | PR tidak muncul pada kedua tampilan tersebut. |
| U09 · BR05 | Buka tugas contoh yang sudah terlambat. Periksa notifikasi dan muat ulang dua kali. | Tugas tetap menunggu; pemberitahuan keterlambatan tidak berulang untuk tugas yang sama. |
| U10 · Lampiran | Simpan draf dengan gambar valid, buka kembali, unduh, lalu coba berkas dengan format keliru. | Hasil unduhan sama dengan aslinya. Berkas yang salah ditolak dengan pesan yang jelas. |
| U11 · BR04 | Minta revisi PR versi 1 senilai Rp7 juta. Terbitkan versi 2 dengan batas Rp5 juta serta kolom wajib baru. Kirim ulang PR lama dan buat PR baru senilai sama. | Revisi memakai versi 1 tanpa Direktur. PR baru memerlukan kolom baru dan Direktur. |

## Skenario perluasan

| ID | Langkah | Hasil yang diharapkan |
|---|---|---|
| U12 · BR06 | Di cloud, daftar, verifikasi email, pulihkan kata sandi dan masuk kembali. Buat perusahaan, undang Supervisor dan periksa undangan pada akun kedua sebelum menerima. | Pratinjau menampilkan perusahaan, ID dan peran yang benar. Supervisor bergabung dan undangan terpakai hilang. |
| U13 · BR07 | Kirim cuti dengan tanggal terbalik, perbaiki lalu minta Supervisor menyetujui. | Tanggal terbalik ditolak. Cuti valid selesai tanpa nominal atau Finance. |
| U14 · BR07 | Kirim lembur, aset, reimbursement, perjalanan dinas dan anggaran. | Dua proses pertama selesai di Supervisor, tiga lainnya di Manajer dan memberi tahu Finance. |
| U15 · BR07 | Buat proses dengan kolom Topik. Geser Manajer sebelum Supervisor dan terbitkan. | Formulir baru memuat Topik dan urutan sesuai pratinjau. |
| U16 · BR08 | Filter Cuti di Ringkasan. Unduh Excel dan simpan cetakan PDF. | Hanya data sesuai filter yang tampil. Periksa judul, tanggal, status dan tata letak. |
| U17 · BR09 | Aktifkan email pada akun Supervisor, kirim pengajuan dari sesi lain. Nonaktifkan dan ulangi dengan pengajuan baru. | Notifikasi aplikasi muncul untuk keduanya, email hanya untuk yang pertama. Catat waktu masuk dan cek status penyedia. |

Lihat [hasil teknis per kebutuhan](05-analisis.md). Gunakan perusahaan uji berbeda untuk skenario konfigurasi agar perubahan ambang U11 tidak memengaruhi kelompok lain.

## Catatan pelaksanaan

Catat lingkungan, versi aplikasi, tanggal, nama penguji dan peran. Isi satu baris per skenario. Untuk kegagalan, sertakan langkah reproduksi dan bukti uji ulang.

| ID / PR | Hasil aktual | Lulus / gagal / terblokir | Bukti atau isu | Penguji / tanggal |
|---|---|---|---|---|
| | | | | |

Keputusan rilis dicatat oleh pemilik proses setelah perwakilan peran meninjau hasil. Uji dua tab belum membuktikan perilaku dua transaksi PostgreSQL yang benar-benar serentak; lakukan pengujian tersebut di staging.
