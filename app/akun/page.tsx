import Image from 'next/image';
import Link from 'next/link';
import { auth } from '../account-actions';
import { login } from '../actions';
import { demoMode } from '../../lib/server';
const labels = {
  login: 'Masuk',
  signup: 'Daftar',
  forgot: 'Kirim tautan pemulihan',
  update: 'Simpan kata sandi baru',
};
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string; sent?: string }>;
}) {
  const { mode, error, sent } = await searchParams;
  const op = mode === 'signup' || mode === 'forgot' || mode === 'update' ? mode : 'login';
  const ready = process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY;
  return (
    <main className="gate">
      <Image width={720} height={540} alt="" src="/pesawat.svg" />
      <div className="panel inset stack">
        <Link href="/kenalan">← Tentang Alur</Link>
        <h1>{labels[op]}</h1>
        {!ready ? (
          (await demoMode()) ? (
            <Link href="/">Buka akun demo lokal</Link>
          ) : (
            <Link href="/dashboard">Buka dashboard demo tanpa akun</Link>
          )
        ) : (
          <>
            <form action={op === 'login' ? login : auth} className="stack">
              <input type="hidden" name="op" value={op} />
              {op !== 'update' && (
                <label>
                  Email
                  <input type="email" name="email" autoComplete="email" required />
                </label>
              )}
              {op !== 'forgot' && (
                <label>
                  Kata sandi {op !== 'login' && '(minimal 10 karakter)'}
                  <input
                    type="password"
                    autoComplete={op === 'login' ? 'current-password' : 'new-password'}
                    name="password"
                    required
                    minLength={op === 'login' ? 1 : 10}
                  />
                </label>
              )}
              {error && <p role="alert">Tidak berhasil. Periksa data atau minta tautan baru.</p>}
              {sent && (
                <p role="status">
                  Periksa email untuk melanjutkan jika alamat tersebut memenuhi syarat.
                </p>
              )}
              <button className="primary">{labels[op]}</button>
            </form>
            <div className="between">
              <Link href={op === 'login' ? '/akun?mode=signup' : '/akun'}>
                {op === 'login' ? 'Buat akun' : 'Masuk'}
              </Link>
              <Link href="/akun?mode=forgot">Lupa kata sandi?</Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
