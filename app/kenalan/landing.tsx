'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { money } from '../../lib/model';
import { Send, ArrowUpRight, Bell, Clock3, Play } from 'lucide-react';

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
export default function Landing({ mode }: { mode: 'local' | 'cloud' | 'postgres' | 'showcase' }) {
  const accounts = mode === 'cloud' || mode === 'postgres';
  const [amount, setAmount] = useState(12000000),
    [active, select] = useState(0);
  const [image, title, description] = gallery[active];
  const far = amount > 10000000;
  const route = [
    ['Supervisor', 'Andi Wijaya', '24 jam'],
    ['Manajer', 'Sari Lestari', '48 jam'],
    ...(far ? [['Direktur', 'Hendra Kusuma', '72 jam']] : []),
    ['Finance', 'Nisa Putri', 'Notifikasi'],
  ];
  return (
    <div className="intro">
      <header>
        <Link href="/kenalan" className="word">
          <Send />
          Alur
        </Link>
        <a href="#simulasi" className="wide-link">
          Simulasi
        </a>
        <a href="#tur">Tur produk</a>
        <a href="#video" className="wide-link">
          Video
        </a>
        <Link className="entry" href={accounts ? '/akun' : mode === 'local' ? '/' : '/dashboard'}>
          {accounts ? 'Masuk' : mode === 'local' ? 'Buka aplikasi' : 'Dashboard'}{' '}
          <ArrowUpRight size={18} />
        </Link>
      </header>
      <main>
        <section className="cover">
          <div className="pitch">
            <h1>
              Lacak tiap
              <br />
              pengajuan.
            </h1>
            <p>
              Alur membantu tim mengajukan cuti dan pembelian, melihat siapa yang perlu menyetujui,
              dan memantau tenggatnya.
            </p>
            <div className="pitch-actions">
              <Link className="start" href={accounts ? '/akun?mode=signup' : '/dashboard'}>
                {accounts ? 'Buat akun' : 'Buka dashboard demo'} <ArrowUpRight size={20} />
              </Link>
              {accounts ? (
                <Link href="/dashboard">Coba demo</Link>
              ) : (
                <a href="#video">
                  <Play size={16} /> Lihat video
                </a>
              )}
            </div>
          </div>
          <section id="simulasi" data-ui="simulasi" aria-label="Simulasi pembelian">
            <Image
              className="courier"
              src="/kurir.svg"
              width={216}
              height={132}
              alt=""
              unoptimized
            />
            <div className="ticket-top">
              <h2>Monitor untuk tim</h2>
              <label>
                Geser nominal pembelian
                <b>{money(amount)}</b>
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
            <div className="ticket-route" aria-live="polite">
              <ol>
                {route.map(([role, name, duration]) => (
                  <li key={role}>
                    <span className="initials" aria-hidden>
                      {name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </span>
                    <div>
                      <b>{name}</b>
                      <span>{role}</span>
                    </div>
                    <span className="duration">
                      {role === 'Finance' ? <Bell size={16} /> : <Clock3 size={16} />}
                      {duration}
                    </span>
                  </li>
                ))}
              </ol>
              <p>
                {far
                  ? 'Di atas Rp10 juta, Direktur juga perlu menyetujui.'
                  : 'Sampai Rp10 juta, Manajer memberi persetujuan akhir.'}
              </p>
              <Link className="try-demo" href="/dashboard">
                Coba di dashboard <ArrowUpRight size={17} />
              </Link>
            </div>
          </section>
        </section>
        <section id="tur">
          <div>
            <h2>Tur ruang kerja</h2>
            <div className="tour-options">
              {gallery.map(([, label], i) => (
                <button key={label} aria-pressed={active === i} onClick={() => select(i)}>
                  {label} {active === i && <ArrowUpRight size={20} />}
                </button>
              ))}
            </div>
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
          <div>
            <h2>Dari Rizky ke Finance</h2>
            <p>
              Ikuti pengajuan monitor Rp12 juta dalam 26 detik. Lihat tiga persetujuan,
              pemberitahuan untuk Finance, dan hasilnya di Ringkasan.
            </p>
            <a href="/alur.mp4" download>
              Unduh video
            </a>
          </div>
          <video
            controls
            muted
            playsInline
            preload="none"
            poster="/form.jpg"
            width={1440}
            height={960}
            aria-label="Tur tanpa suara: pengajuan monitor senilai dua belas juta rupiah"
            src="/alur.mp4"
          >
            <a href="/alur.mp4">Unduh video demo</a>
          </video>
        </section>
      </main>
      <footer>
        <Link href={accounts ? '/akun' : mode === 'local' ? '/' : '/dashboard'}>
          {accounts ? 'Masuk ke Alur' : 'Buka Alur'} <ArrowUpRight />
        </Link>
        <a href="#simulasi">Ulangi simulasi ↑</a>
      </footer>
    </div>
  );
}
