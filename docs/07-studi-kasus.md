# Studi kasus: siapa yang harus menyetujui pembelian ini?

[Simulasi nominal](https://alur-workflow.vercel.app/#simulasi) · [Video 26,36 detik](https://alur-workflow.vercel.app/alur.mp4) · [Empat layar aplikasi](06-panduan.md)

Rizky meminta monitor senilai Rp12 juta. Supervisor memeriksa kebutuhan, Manajer memeriksa anggaran, lalu Direktur memutuskan karena total melebihi Rp10 juta. Finance menerima hasil akhir. Jika nilainya tepat Rp10 juta, proses berakhir setelah Manajer menyetujui. Skenario dan perusahaan ini fiktif.

## IT Business Analyst — memperjelas batas keputusan

Hipotesis awal: ketika permintaan tersebar di chat dan spreadsheet, pemohon kesulitan mencari penanggung jawab dan Finance kesulitan mencocokkan bukti dengan keputusan. Pertanyaan kunci untuk pemilik proses: apakah nilai tepat di ambang ikut naik ke Direktur? Siapa yang berhak meminta revisi? Apakah keterlambatan memindahkan kewenangan?

[BRD dan proses sasaran](01-produk.md) menerjemahkan jawaban contoh menjadi aturan yang bisa diuji. [Matriks ketertelusuran](05-analisis.md) menghubungkan setiap aturan ke skenario penerimaan dan bukti implementasi. Kasus batas Rp10.000.000 dan Rp10.000.001 menunjukkan dampak satu rupiah terhadap kewenangan keputusan.

## System Analyst — menjaga konsistensi saat aturan berubah

Misalkan Manajer meminta revisi sebelum admin menurunkan ambang dari Rp10 juta ke Rp5 juta. Revisi Rp7 juta tetap selesai di Manajer; pengajuan baru senilai sama menuju Direktur. Untuk membedakan kedua kasus, desain menyimpan versi proses pada pengajuan dan nomor revisi data pada setiap perubahan. Kunci transaksi dan batas satu tugas aktif mencegah dua putusan untuk tugas yang sama.

Pilihan desain: tahap berurutan dengan satu syarat nominal terakhir membuat aturan mudah dijelaskan dan diuji. Kebutuhan persetujuan paralel memerlukan model lain. Lihat [ERD, transisi status dan sequence diagram](02-sistem.md).

## Full-Stack Developer — membuktikan proses dari awal sampai akhir

Editor menyusun tahap dan kolom secara visual. Formulir dan pratinjau membaca versi yang sama. Keputusan, tugas berikutnya, riwayat dan notifikasi disimpan dalam transaksi database. Pengiriman email diproses terpisah. Mode lokal menggunakan data simulasi agar pengujian bisa diulang tanpa layanan cloud.

Satu temuan saat uji regresi: pengalihan tugas yang sudah terlambat menghasilkan dua catatan keterlambatan. Aturan diperjelas menjadi satu peristiwa per tugas, sementara penerima baru tetap diingatkan. Tes membaca ulang data setelah pengalihan dan memeriksa jumlah peristiwa serta status Menunggu.

## Bukti verifikasi teknis — 15 Desember 2026

| Pemeriksaan | Hasil dan batas interpretasi |
|---|---|
| `npm.cmd test` | 17 tes lulus. Termasuk ketujuh templat bersama tes browser, versi, hak keputusan, pengalihan, antrean email simulasi dan pemulihan lokal. |
| `npm.cmd run e2e` | 8 tes browser lulus, termasuk akses dashboard dari tur, isolasi antartab, navigasi 390 px, lampiran, editor, isi XLSX dan pembuatan PDF. Satu skenario perekaman dijalankan terpisah. |
| Aksesibilitas otomatis | axe menemukan 0 pelanggaran untuk tag `wcag2a`, `wcag2aa`, `wcag21aa` pada `/`, `/akun` dalam mode demo dan `/kenalan`. Audit manual pembaca layar belum dilakukan. |
| Waktu navigasi | Lima pengukuran lokal hingga judul kotak masuk terlihat setelah pembaruan visual: 244, 202, 215, 216, 203 ms. Median 215 ms. Sampel kecil, satu browser, data simulasi; belum mengukur beban serentak produksi. |
| [CI PostgreSQL](https://github.com/RizkyPutraIchfiandra/alur-workflow/actions/runs/49498400635) | Pada `f9e0bd5` dua koneksi mencoba memutuskan pengajuan yang sama. Basis awal dan hasil restore masing-masing memuat satu persetujuan, revisi 2, tanpa tugas terbuka atau undangan tersisa. |
| Pemulihan lokal | Tes membuat database sementara dan JPG, menutup database, menyalin keduanya, lalu membuka hasil pemulihan di lokasi berbeda. Penanggung jawab, referensi riwayat dan isi lampiran sesuai. |
| Tur produk | Empat tangkapan layar diperbarui. Rekaman baru memperlihatkan pembelian Rp12 juta sampai pemberitahuan Finance dan Ringkasan. Hasil `ffprobe`: H.264, 1440 × 960, 659 frame. |

## Cara menilai dampak bisnis

Sebelum pilot, ukur proses manual dan gunakan kelompok proses serta rentang nominal yang setara setelah implementasi. Hitung median durasi kirim–keputusan, persentase pengajuan yang pernah direvisi dan persentase tugas selesai tepat waktu. Catat jumlah sampel dan pisahkan pembatalan. Belum ada data lapangan untuk menyimpulkan penurunan biaya atau waktu.

Syarat penggunaan operasional: [uji integrasi cloud dan pemulihan Storage](04-supabase.md), pemeriksaan aksesibilitas manual, uji beban yang mencerminkan volume perusahaan dan [persetujuan UAT](03-uat.md).
