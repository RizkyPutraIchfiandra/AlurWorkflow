'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { money } from '../../lib/model';
import { defaults, people } from '../../lib/demo';
import { Guide } from './guide';
import { Send, ArrowUpRight, Bell, Clock3 } from 'lucide-react';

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
  const signedIn = mode === 'local';
  const [amount, setAmount] = useState(12000000),
    [active, select] = useState(0);
  const [image, title, description] = gallery[active];
  const far = amount > defaults.limit;
  const route = defaults.steps.slice(0, far ? 3 : 2).map(({ hours }, i) => {
    const [name, role] = people[i + 1];
    return [role, name, `${hours} jam`];
  });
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
        <a href="#tur" className="wide-link">Tur produk</a>
        <a href="#video" className="wide-link">Video</a>
        <a href="#panduan" className="guide-link">Panduan</a>
        <a href="#perusahaan" className="wide-link">Perusahaan</a>
        <Link className="entry" href={signedIn ? '/' : '/login'}>
          {signedIn ? 'Ruang kerja' : 'Login'}
        </Link>
        <Link className="entry demo-entry" href="/dashboard">
          Try Demo <ArrowUpRight size={17} />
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
              <Link className="start" href={accounts ? '/daftar' : '#panduan'}>
                {accounts ? 'Buat akun' : 'Panduan peran'} <ArrowUpRight size={20} />
              </Link>
              {accounts ? (
                <a href="#panduan">Panduan peran</a>
              ) : (
                <a href="#tur">Lihat tur produk</a>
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
                      <Clock3 size={16} />
                      {duration}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="row finance-notice">
                <Bell size={16} />{people[4][0]} (Finance) menerima notifikasi setelah persetujuan akhir.
              </p>
              <p>
                Contoh kebijakan perusahaan: {far
                  ? 'Di atas Rp10 juta, Direktur juga perlu menyetujui.'
                  : 'Sampai Rp10 juta, Manajer memberi persetujuan akhir.'}
              </p>
              <Link className="try-demo" href="/dashboard">
                Coba di dashboard demo <ArrowUpRight size={17} />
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
          <video
            controls
            playsInline
            preload="none"
            poster="/alur-poster.jpg"
            width={1920}
            height={1080}
            aria-label="Video demo Alur: pengajuan monitor dua belas juta rupiah dari diajukan sampai disetujui"
          >
            <source src="/alur.mp4" type="video/mp4" />
            <a href="/alur.mp4">Unduh video demo</a>
          </video>
          <div>
            <h2>Dari meja ke meja</h2>
            <p>
              Ikuti pengajuan monitor Rp12 juta dalam dua menit bervoiceover: formulir, tiga tahap
              persetujuan, revisi, notifikasi Finance, sampai ringkasan yang siap diunduh.
            </p>
            <a href="/alur.mp4" download>
              Unduh video
            </a>
          </div>
        </section>
        <Guide />
        <section id="perusahaan">
          <div>
            <h2>Sudah diundang?</h2>
            <p>Gunakan email yang diundang Admin. Pilih <b>Gabung perusahaan</b> saat pertama masuk atau buka <b>Pengaturan</b> jika sudah punya ruang kerja.</p>
            <Link className="try-demo" href={signedIn ? '/ruang-kerja/pengaturan' : '/login'}>
              {signedIn ? 'Buka pengaturan' : 'Masuk ke akun'} <ArrowUpRight size={17} />
            </Link>
          </div>
          <div>
            <h3>Periksa undangan sebelum bergabung</h3>
            <p>Masukkan kode undangan lokal atau ID ruang kerja cloud dari Admin. Cocokkan perusahaan, ID, peran dan atasan sebelum memilih <b>Terima undangan</b>.</p>
            <h3>Menyiapkan perusahaan baru?</h3>
            <p>Pilih <b>Daftarkan perusahaan baru</b> untuk menjadi Admin dan mengundang tim. Dua perusahaan bernama sama tetap memiliki data terpisah.</p>
          </div>
        </section>
      </main>
      <footer>
        <Link href={signedIn ? '/' : '/login'}>
          {signedIn ? 'Buka ruang kerja' : 'Login ke Alur'} <ArrowUpRight />
        </Link>
        <Link href="/dashboard">Try Demo <ArrowUpRight size={17} /></Link>
        <a href="#simulasi">Ulangi simulasi ↑</a>
      </footer>
    </div>
  );
}
