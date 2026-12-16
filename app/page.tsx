import { client, demoMode, run } from '../lib/server';
import { localAccounts, localUser } from '../lib/postgres';
import { logout } from './actions';
import { Onboard } from './directory';
import Workspace from './workspace';
import Landing from './kenalan/landing';

export const dynamic = 'force-dynamic';
export default async function Home() {
  const demo = await demoMode();
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const local = localAccounts();
  if (local) {
    if (!(await localUser())) return <Landing mode="postgres" />;
  } else if (!demo) {
    if (!url || !key) return <Landing mode="showcase" />;
    if (!(await (await client()).auth.getUser()).data.user) return <Landing mode="cloud" />;
  }
  const view = await run().catch((e) => {
    if (local && e.message !== 'Keanggotaan tidak aktif.') throw e;
    if (local) return null;
    console.error('Gagal memuat Alur:', e.message);
    return null;
  });
  if (!view)
    return (
      <main className="login panel stack">
        <h1>Ruang kerja Alur</h1>
        <p>Belum ada ruang kerja yang dapat dimuat.</p>
        <Onboard local={local} simulated={demo} />
        <form action={logout}>
          <button className="btn">{demo ? 'Kembali ke akun awal' : 'Keluar'}</button>
        </form>
      </main>
    );
  return (
    <Workspace
      key={view.me.space + view.me.id + view.me.role}
      view={view}
      local={local}
      realtime={!local && url && key ? { url, key } : undefined}
    />
  );
}
