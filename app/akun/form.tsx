import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '../account-actions';
import { login } from '../actions';
import { localAccounts } from '../../lib/postgres';
const authErrors: Record<string, string> = {
  email_address_not_authorized:
    'Email verifikasi tidak dapat dikirim ke alamat ini. Gunakan email anggota tim Supabase atau atur SMTP khusus di Supabase.',
  over_email_send_rate_limit:
    'Batas pengiriman email Supabase tercapai. Tunggu beberapa saat atau atur SMTP khusus di Supabase.',
  email_address_invalid: 'Alamat email tidak didukung. Gunakan alamat email aktif yang lain.',
  weak_password: 'Kata sandi terlalu lemah. Gunakan kata sandi yang lebih kuat.',
  user_already_exists: 'Email sudah terdaftar. Silakan masuk.',
  email_exists: 'Email sudah terdaftar. Silakan masuk.',
  signup_disabled: 'Pendaftaran akun sedang dinonaktifkan.',
  email_provider_disabled: 'Pendaftaran dengan email sedang dinonaktifkan.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  email_not_confirmed: 'Email belum diverifikasi. Buka tautan verifikasi di kotak masukmu.',
  invalid_credentials: 'Email atau kata sandi tidak cocok.',
  unexpected_failure: 'Layanan akun sedang mengalami gangguan. Coba lagi beberapa saat.',
};
const labels = {
  login: 'Masuk',
  signup: 'Daftar',
  forgot: 'Kirim tautan pemulihan',
  update: 'Simpan kata sandi baru',
};
export type AccountProps = {searchParams: Promise<{error?: string; sent?: string}>};
export default async function Account({searchParams, op}: AccountProps & {op: keyof typeof labels}) {
  const { error, sent } = await searchParams;
  const local = localAccounts();
  const ready = local || (process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
  if ((local || !ready) && (op === 'forgot' || op === 'update')) redirect('/login');
  const signup = op === 'signup';
  return (
    <div className="account-sky">
    <main className="gate">
      <Image width={720} height={540} alt="" src={signup ? '/kurir.svg' : '/pesawat.svg'} />
      <div className="panel inset stack">
        <Link href="/kenalan">← Tentang Alur</Link>
        <h1>{signup ? 'Buat akun' : ready ? labels[op] : 'Login akun lokal'}</h1>
        {signup && ready && <p>Sudah punya perusahaan? Daftar dengan email undangan. Admin menentukan peran dan atasanmu. Untuk perusahaan baru, kamu bisa menjadi Admin setelah mendaftar.</p>}
        {local && (
          <p>
            {signup ? 'Simpan kata sandimu. Pemulihan lewat email belum tersedia.' : 'Masuk dengan email yang terdaftar di komputer ini.'}
          </p>
        )}
        {!ready ? (
          <>
            <p>Login online belum tersedia. Akun tersimpan di komputer tempat Alur dipasang.</p>
            <p>Di komputer tersebut, jalankan <code>npm.cmd run local</code> dari folder Alur, lalu buka halaman login.</p>
            <a className="primary" href="http://127.0.0.1:3101/login">Buka login lokal</a>
            <a href="http://127.0.0.1:3101/daftar">Buat akun lokal</a>
          </>
        ) : (
          <>
            <form action={op === 'login' ? login : auth} className="stack">
              <input type="hidden" name="op" value={op} />
              {op !== 'update' && (
                <label>
                  Email
                  <input type="email" name="email" autoComplete="email" maxLength={254} required />
                </label>
              )}
              {op !== 'forgot' && (
                <label>
                  Kata sandi {op !== 'login' && '(minimal 10 karakter)'}
                  <input
                    type="password"
                    autoComplete={op === 'login' ? 'current-password' : 'new-password'}
                    name="password"
                    maxLength={local ? 256 : undefined}
                    required
                    minLength={op === 'login' ? 1 : 10}
                  />
                </label>
              )}
              {error && (
                <p role="alert" className="danger">
                  {authErrors[error] ??
                    (op === 'signup'
                      ? error !== '1'
                        ? `Pendaftaran gagal (kode: ${error}). Periksa email atau masuk jika sudah terdaftar.`
                        : 'Pendaftaran gagal. Periksa email atau masuk jika sudah terdaftar.'
                      : op === 'login'
                        ? 'Email atau kata sandi tidak cocok.'
                        : 'Periksa data atau minta tautan baru.')}
                </p>
              )}
              {!local && sent && (
                <p role="status">
                  Periksa email untuk melanjutkan jika alamat tersebut memenuhi syarat.
                </p>
              )}
              <button className="primary">{labels[op]}</button>
            </form>
            <div className="between flex-wrap">
              <Link href={op === 'login' ? '/daftar' : '/login'}>
                {op === 'login' ? 'Buat akun' : 'Masuk'}
              </Link>
              {!local && op === 'login' && <Link href="/lupa-kata-sandi">Lupa kata sandi?</Link>}
            </div>
          </>
        )}
        {signup && ready && <p className="privacy">Email, profil dan aktivitas dipakai untuk mengelola akses dan pengajuan. Hubungi admin perusahaan untuk koreksi atau penghapusan data.</p>}
        <Link className="btn" href="/dashboard">Try Demo</Link>
      </div>
    </main>
    </div>
  );
}
