import { client, demoMode, run } from '../lib/server';
import { logout } from './actions';
import { Onboard } from './directory';
import Workspace from './workspace';
import Landing from './kenalan/landing';

export const dynamic = 'force-dynamic';
export default async function Home() {
  const demo = await demoMode();
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!demo) {
    if (!url || !key) return <Landing mode="showcase" />;
    if (!(await (await client()).auth.getUser()).data.user) return <Landing mode="cloud" />;
  }
  const view = await run().catch((e) => {
    console.error('Gagal memuat Alur:', e.message);
    return null;
  });
  if (!view)
    return (
      <main className="login panel stack">
        <h1>Ruang kerja Alur</h1>
        <p>Belum ada ruang kerja yang dapat dimuat.</p>
        <Onboard />
        <form action={logout}>
          <button className="btn">Kembali ke akun awal</button>
        </form>
      </main>
    );
  return (
    <Workspace
      key={view.me.space + view.me.id}
      view={view}
      realtime={url && key ? { url, key } : undefined}
    />
  );
}
