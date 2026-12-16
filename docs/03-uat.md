# Uji penerimaan pengguna — pilot pembelian

**Status: pengujian teknis selesai; persetujuan UAT bisnis menunggu pemilik proses.** Hasil otomatis di `tests/` adalah bukti teknis, bukan persetujuan bisnis.

Pelaksanaan: 2026-12-16, commit `5b8fc1a`, production cloud `https://alur-workflow.vercel.app` serta suite lokal PGlite/Playwright dan CI PostgreSQL. Penguji: Rizky Putra Ichfiandra.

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
| U01 · BR01 | Batas Rp10.000.000 berakhir Disetujui setelah Supervisor dan Manajer, dengan satu notifikasi Finance dan tanpa tugas Direktur. Uji production dengan nominal yang sama juga Disetujui. | Lulus (otomatis) | `tests/flow.test.ts`, `tests/pilot.spec.ts`, uji production 2026-12-16 | Rizky Putra Ichfiandra / 2026-12-16 |
| U02 · BR01 | Rp10.000.001 tetap Menunggu setelah Manajer; pengajuan production Rp12.000.000 menunggu Direktur lalu Disetujui dan Finance diberi tahu setelah keputusan akhir. | Lulus (otomatis) | `tests/flow.test.ts`, uji production 2026-12-16 | Rizky Putra Ichfiandra / 2026-12-16 |
| U03 · BR02 | Pengalihan tugas dengan alasan mempertahankan tenggat; penerima baru bisa memutuskan, penerima lama ditolak saat mencoba memutuskan. | Lulus (otomatis) | `tests/flow.test.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U04 · BR03 | Revisi Manajer mengembalikan pengajuan ke Supervisor; alasan, nominal lama dan nominal baru tercatat. | Lulus (otomatis) | `tests/dashboard.spec.ts`, `tests/flow.test.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U05 · BR03 | Penolakan tanpa alasan ditolak validasi; penolakan beralasan menghentikan alur dan Finance tidak menerima notifikasi. | Lulus (otomatis) | `tests/dashboard.spec.ts`, `tests/flow.test.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U06 · BR03 | Pembatalan pengajuan yang masih menunggu menghasilkan status Dibatalkan dan menutup tugas aktif. | Lulus (otomatis) | `tests/flow.test.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U07 · BR04 | Dua koneksi mencoba keputusan yang sama: hanya satu tercatat dan keputusan usang ditolak; hasil `pg_dump` dan `pg_restore` konsisten (`approved`, rev 2, 1 persetujuan, 0 tugas aktif, 0 undangan). | Lulus (otomatis) | CI job PostgreSQL `tests/postgres.sh` pada commit `5b8fc1a`, `tests/flow.test.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U08 · BR04 | Pengajuan tidak terlihat di ruang kerja lain atau oleh pemohon lain saat berpindah workspace/akun. | Lulus (otomatis) | `tests/flow.test.ts`, `tests/dashboard.spec.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U09 · BR05 | Tugas terlambat tetap Menunggu; pembacaan ulang tidak menggandakan pengingat dan pengalihan tidak menduplikasi peristiwa keterlambatan. | Lulus (otomatis) | `tests/flow.test.ts`; jadwal Cron cloud belum dipantau manual | Rizky Putra Ichfiandra / 2026-12-16 |
| U10 · Lampiran | Berkas format keliru ditolak dengan pesan jelas; PNG valid tersimpan dan isi unduhan identik byte-per-byte; restore JPG lokal lulus. | Lulus (otomatis) | `tests/pilot.spec.ts`, `tests/flow.test.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U11 · BR04 | Revisi pengajuan lama tetap memakai versi 1 dan ambang lama; pengajuan baru memakai versi 2, kolom wajib baru, dan ambang baru. | Lulus (otomatis) | `tests/flow.test.ts`, `tests/pilot.spec.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U12 · BR06 | Daftar, membuat ruang kerja, mengundang Supervisor, pratinjau undangan, dan menerima undangan berhasil di production; verifikasi email dan pemulihan kata sandi belum dapat diuji. | Terblokir (sebagian) | Uji production 2026-12-16 (akun uji sudah dinonaktifkan, data uji sudah dibersihkan); email belum aktif karena belum ada domain terverifikasi | Rizky Putra Ichfiandra / 2026-12-16 |
| U13 · BR07 | Tanggal cuti terbalik ditolak; cuti valid berakhir di Supervisor tanpa nominal dan tanpa notifikasi Finance. | Lulus (otomatis) | `tests/platform.spec.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U14 · BR07 | Lembur dan aset selesai di Supervisor; reimbursement, perjalanan dinas, dan anggaran memerlukan Manajer dan memberi tahu Finance. | Lulus (otomatis) | `tests/platform.spec.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U15 · BR07 | Proses baru dengan kolom Topik dan urutan Manajer sebelum Supervisor berhasil diterbitkan dan muncul di formulir pengajuan. | Lulus (otomatis) | `tests/platform.spec.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U16 · BR08 | Filter Cuti membatasi data dan ekspor; sel Excel, jumlah baris, tampilan cetak, dan header PDF sesuai. | Lulus (otomatis) | `tests/platform.spec.ts` | Rizky Putra Ichfiandra / 2026-12-16 |
| U17 · BR09 | Notifikasi dalam aplikasi muncul sesuai peran; pengiriman email nyata belum dapat diuji karena pengirim email belum aktif. | Terblokir | `tests/platform.spec.ts` dan `tests/flow.test.ts` (simulasi); `Confirm email` dimatikan dan SMTP belum aktif karena belum ada domain terverifikasi | Rizky Putra Ichfiandra / 2026-12-16 |

Keputusan rilis dicatat oleh pemilik proses setelah perwakilan peran meninjau hasil. Uji dua tab belum membuktikan perilaku dua transaksi PostgreSQL yang benar-benar serentak; lakukan pengujian tersebut di staging.
