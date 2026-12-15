import { client, demoMode, run } from '../lib/server';
import { login, logout } from './actions';
import Workspace from './workspace';

export const dynamic = 'force-dynamic';
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string }>;
}) {
  const demo = await demoMode();
  if (!demo) {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY)
      return (
        <main className="login panel">
          <h1>Alur</h1>Konfigurasi Supabase diperlukan. Untuk demo lokal gunakan npm run dev.
        </main>
      );
    const { data } = await (await client()).auth.getUser();
    if (!data.user)
      return (
        <main className="login panel">
          <h1>Masuk ke Alur</h1>
          <form action={login} className="stack">
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            <label>
              Kata sandi
              <input name="password" type="password" required />
            </label>
            {(await searchParams).failed && (
              <p role="alert">Login gagal. Periksa email dan kata sandi.</p>
            )}
            <button className="primary">Masuk</button>
          </form>
        </main>
      );
  }
  const view = await run().catch((e) => {
    console.error('Gagal memuat Alur:', e.message);
    return null;
  });
  if (!view)
    return (
      <main className="login panel">
        <h1>Workspace belum tersedia</h1>
        <p>Periksa koneksi database dan keanggotaan akun.</p>
        <form action={logout}>
          <button className="btn">Kembali ke akun awal</button>
        </form>
      </main>
    );
  const realtime = demo
    ? undefined
    : { url: process.env.SUPABASE_URL!, key: process.env.SUPABASE_PUBLISHABLE_KEY! };
  return <Workspace key={view.me.space + view.me.id} view={view} realtime={realtime} />;
}
