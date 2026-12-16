import { useState } from 'react';
import Link from 'next/link';
import { people } from '../../lib/demo';

const review = 'Buka Kotak masuk, pilih pengajuan, lalu periksa alasan, nominal dan lampiran.';
const decisions = 'Pilih Setujui untuk meneruskan. Untuk Minta revisi atau Tolak, isi Catatan dahulu. Revisi kembali ke Pemohon, sedangkan penolakan mengakhiri proses.';
const instructions = {
  Pemohon: [
    'Di Pengajuan saya, pilih Pengajuan baru, lalu Pembelian. Isi nama barang, jumlah, estimasi total, kategori dan alasan. Coba monitor senilai Rp12 juta.',
    'Periksa Jalur persetujuan. Pilih Simpan draf untuk melanjutkan nanti atau Kirim pengajuan agar Supervisor menerima tugas.',
    'Buka Notifikasi untuk melihat hasil. Jika perlu revisi, baca catatan di Riwayat aktivitas, pilih Ubah pengajuan, perbaiki lalu kirim ulang. Proses dimulai lagi dari Supervisor.',
  ],
  Supervisor: [review, decisions, 'Dalam alur bawaan, cuti, lembur dan aset selesai di Supervisor. Pembelian, reimbursement, perjalanan dinas dan anggaran berlanjut ke Manajer.'],
  Manajer: [review, decisions, 'Pembelian di atas Rp10 juta diteruskan ke Direktur. Untuk pembelian sampai Rp10 juta, reimbursement, perjalanan dinas dan anggaran, persetujuanmu mengakhiri alur bawaan dan memberi tahu Finance.'],
  Direktur: [review, decisions, 'Pada pembelian bawaan di atas Rp10 juta, persetujuanmu adalah keputusan akhir. Pemohon dan Finance menerima notifikasi.'],
  Finance: [
    'Buka Notifikasi setelah persetujuan terakhir. Pilih pemberitahuan sesuai proses, misalnya Pembelian disetujui.',
    'Periksa nominal, lampiran dan Riwayat aktivitas di Pengajuan. Finance menerima pemberitahuan tanpa perlu menyetujui lagi.',
    'Buka Ringkasan, pilih periode dan proses, lalu pilih Unduh Excel atau cetak laporan untuk disimpan sebagai PDF.',
  ],
  Admin: [
    'Buka Anggota. Tambahkan Supervisor sebelum Pemohon, lalu lengkapi Manajer, Direktur dan Finance. Gunakan Tambah akun demo untuk simulasi atau Buat undangan untuk akun asli.',
    'Di Desain alur, pilih proses. Atur penyetuju, urutan tahap, tenggat dan kolom, lalu terbitkan versi baru untuk pengajuan berikutnya.',
    'Untuk memindahkan tugas aktif, buka Pengajuan, pilih Alihkan kepada, isi Catatan dan tekan Alihkan tugas. Tenggat tetap sama. Pantau hasilnya di Ringkasan.',
  ],
};

export function Guide() {
  const [selected, setSelected] = useState(0);
  const [name, role] = people[selected];
  return (
    <section id="panduan">
      <div>
        <h2>Panduan peran</h2>
        <p>Di dashboard demo, buka menu <b>Akun demo</b> dan pilih nama berikut. Ganti peran di tab yang sama tanpa memuat ulang agar pengajuan tetap ada.</p>
        <div className="roles" role="group" aria-label="Pilih peran">
          {people.slice(0, 6).map(([, title], i) => (
            <button key={title} aria-pressed={i === selected} onClick={() => setSelected(i)}>{title}</button>
          ))}
        </div>
      </div>
      <div className="instructions" aria-live="polite">
        <h3>{role} · {name}</h3>
        <ol>{instructions[role].map(step => <li key={step}>{step}</li>)}</ol>
        <Link className="try-demo" href="/dashboard">Buka dashboard demo →</Link>
      </div>
    </section>
  );
}
