# Alur · Setiap pengajuan punya alurnya.

## Project charter dan BRD — pilot pembelian

**Masalah.** Di perusahaan manufaktur, persetujuan lewat chat dan spreadsheet memisahkan nilai pembelian, alasan revisi, penanggung jawab dan waktu keputusan. Finance sulit mengetahui penawaran mana yang disetujui. Ini hipotesis untuk divalidasi bersama pengguna pilot, bukan temuan riset lapangan.

**Tujuan.** Pemohon mengetahui siapa yang harus bertindak. Atasan bisa memutuskan dari satu tempat. Finance menerima hasil akhir satu kali. Admin mengatur aturan tanpa deploy. Ukur waktu sejak kirim pertama hingga putusan, persentase revisi dan tugas selesai tepat waktu. Catat baseline sebelum mengklaim perbaikan.

**Stakeholder.** Karyawan mengajukan dan memperbaiki; supervisor memeriksa kebutuhan; manajer memeriksa anggaran; direktur mengesahkan nominal besar; finance membaca hasil; admin mengelola aturan dan penugasan. Pemilik perusahaan menentukan batas dan SLA. UAT perlu persetujuan wakil setiap kelompok.

## Proses saat ini dan sasaran (notasi ringkas BPMN)

AS-IS: pemohon mengirim pesan → supervisor meneruskan → manajer memeriksa Excel → bila perlu, meminta direktur → finance mencari ulang bukti. Masalah: keputusan bisa ganda, riwayat hilang, tidak ada tenggat yang jelas.

```mermaid
flowchart TD
  S((Mulai)) --> D[Pemohon: isi dan kirim]
  D --> A[Supervisor: tinjau]
  A -->|setuju| M[Manajer: tinjau]
  M -->|setuju| X{Total lebih dari batas?}
  X -->|ya| C[Direktur: tinjau]
  X -->|tidak| F[Beritahu Finance]
  C -->|setuju| F
  F --> E((Disetujui))
  A & M & C -->|revisi dengan alasan| D
  A & M & C -->|tolak dengan alasan| R((Ditolak))
```

## Batas dan penerimaan

- BR01: nominal berupa total rupiah bulat positif. Rp10.000.000 masuk jalur biasa, Rp10.000.001 masuk direktur pada konfigurasi awal. Finance bukan approver.
- BR02: hanya penerima tugas aktif dapat memutuskan. Pemohon tidak boleh memutuskan pengajuan sendiri. Ganti penanggung jawab harus beralasan dan tidak memundurkan tenggat.
- BR03: penolakan dan revisi wajib beralasan. Revisi memakai versi semula, menyimpan data lama dan mengulang dari supervisor. Pemohon dapat membatalkan sebelum putusan final.
- BR04: satu tugas satu keputusan. Perubahan template berlaku untuk pengajuan baru, riwayat tidak dapat diedit pengguna. Tidak ada perpindahan data lintas perusahaan.
- BR05: SLA awal 24/48/72 jam kalender per tahap, pengingat 4/8/12 jam sebelum tenggat. Keterlambatan memicu pemberitahuan, bukan persetujuan otomatis.
- Pilot diterima jika jalur biasa, besar, tolak, revisi, pembatalan, tampilan Finance, batas hak dan bukti riwayat dapat diperagakan ulang. Tidak ada transaksi bank atau pembelian otomatis.

## Urutan rilis

1. Fase 0–1: charter, BRD, skenario, arsitektur, model data, rancangan layar. Validasi pengguna dilakukan terpisah.
2. Fase 2–6: fondasi, workspace, template, mesin alur dan kotak masuk. Demonstrasikan dua nominal terlebih dahulu.
3. Fase 7–10: lampiran privat, audit, notifikasi, SLA, ringkasan, uji integrasi, UAT, pemulihan dan rilis.
4. V1.1: kanvas visual, kalender kerja, analisis hambatan, email. V2: proses paralel, integrasi, subalur. Estimasi awal MVP 13–17 minggu @12–15 jam/minggu, perlu diukur ulang setelah pilot.
