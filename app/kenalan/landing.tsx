'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { money } from '../../lib/model';
import { Send, ArrowUpRight } from 'lucide-react';

const gallery = [
  [
    'inbox',
    'Kotak masuk',
    'Buka satu tugas untuk melihat alasan, penanggung jawab, dan tenggatnya.',
  ],
  [
    'editor',
    'Desain alur',
    'Geser urutan penyetuju dan tentukan kapan direktur perlu ikut meninjau.',
  ],
  ['form', 'Formulir', 'Pilih proses dan lihat siapa yang akan menerima pengajuanmu.'],
  ['report', 'Ringkasan', 'Bandingkan waktu tunggu setiap tahap dan unduh hasilnya.'],
];
export default function Landing({ mode }: { mode: 'local' | 'cloud' | 'showcase' }) {
  const [amount, setAmount] = useState(15000000),
    [active, select] = useState(0);
  const [image, title, description] = gallery[active];
  const far = amount > 10000000;
  return (
    <div className="intro">
      <header>
        <Link href="/kenalan" className="word">
          <Send />
          Alur
        </Link>
        <a href="#tur">Tur produk</a>
        {mode === 'showcase' ? (
          <Link href="/dashboard">Dashboard ↗</Link>
        ) : (
          <Link href={mode === 'local' ? '/' : '/akun'}>
            {mode === 'local' ? 'Buka aplikasi' : 'Masuk'} ↗
          </Link>
        )}
      </header>
      <main>
        <section className="cover">
          <div>
            <h1>
              Pengajuanmu
              <br />
              sampai mana?
            </h1>
            <p>
              Dari cuti sampai belanja tim, Alur menunjukkan siapa yang perlu menyetujui dan kapan
              keputusannya ditunggu.
            </p>
            <div className="row flex-wrap gap-6">
              <Link className="start" href="/dashboard">
                Buka dashboard demo <ArrowUpRight />
              </Link>
              <a href="#simulasi">Simulasi nominal ↓</a>
            </div>
          </div>
          <Image
            src="/pesawat.svg"
            alt="Pesawat kertas melintasi pabrik dan lembar persetujuan"
            width={720}
            height={540}
            unoptimized
          />
        </section>
        <section id="simulasi" data-ui="simulasi">
          <div>
            <h2>Siapa yang menyetujui?</h2>
            <label>
              Contoh pembelian <b>{money(amount)}</b>
              <input
                type="range"
                aria-label="Total pembelian"
                aria-valuetext={money(amount)}
                min={1000000}
                max={20000000}
                step={1000000}
                value={amount}
                onChange={(e) => setAmount(+e.target.value)}
              />
            </label>
          </div>
          <div aria-live="polite">
            <ol>
              {['Supervisor', 'Manajer', ...(far ? ['Direktur'] : []), 'Finance'].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p>
              {far
                ? 'Di atas Rp10 juta, Direktur juga perlu menyetujui.'
                : 'Sampai Rp10 juta, Manajer memberi persetujuan akhir.'}{' '}
              Finance menerima pemberitahuan.
            </p>
            <Link className="try-demo" href="/dashboard">
              Coba di dashboard →
            </Link>
          </div>
        </section>
        <section id="tur">
          <div>
            <h2>Di dalam Alur</h2>
            {gallery.map(([, label], i) => (
              <button key={label} aria-pressed={active === i} onClick={() => select(i)}>
                {label}
              </button>
            ))}
            <p aria-live="polite">{description}</p>
          </div>
          <div className="tour-gallery">
            <a href={`/${image}.jpg`} aria-label={`Perbesar layar ${title}`}>
              <Image
                key={image}
                src={`/${image}.jpg`}
                alt={`Contoh layar ${title} pada data simulasi`}
                width={1440}
                height={960}
                unoptimized
              />
            </a>
            <div className="thumbnails" aria-label="Pratinjau layar">
              {gallery.map(([src, label], i) => (
                <button
                  key={src}
                  aria-label={`Tampilkan ${label}`}
                  aria-pressed={active === i}
                  onClick={() => select(i)}
                >
                  <Image src={`/${src}.jpg`} alt="" width={180} height={120} />
                </button>
              ))}
            </div>
          </div>
        </section>
        <section id="video">
          <h2>Dari meja ke meja</h2>
          <video
            controls
            muted
            playsInline
            preload="none"
            poster="/inbox.jpg"
            width={1440}
            height={960}
            aria-label="Tur tanpa suara: pengajuan monitor senilai dua belas juta rupiah"
            src="/alur.mp4"
          >
            <a href="/alur.mp4">Unduh video demo</a>
          </video>
          <p>
            Rizky mengajukan monitor seharga Rp12 juta. Setelah Supervisor, Manajer, dan Direktur
            menyetujui, Finance menerima notifikasi. Admin melihat hasilnya di Ringkasan.
          </p>
        </section>
      </main>
      <footer>
        <b>Alur</b>
        <a href="#simulasi">Ulangi simulasi ↑</a>
      </footer>
    </div>
  );
}
