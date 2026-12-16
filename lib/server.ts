import { cookies, headers } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { Command, View } from './model';
import type { openLocal } from './local';
import { localAccounts, pgDirectory, pgWorkspace, spaceCookie } from './postgres';

const shared = globalThis as typeof globalThis & { alurDb?: ReturnType<typeof openLocal> };
export async function demoMode() {
  if (localAccounts() || process.env.SUPABASE_URL || process.env.SUPABASE_PUBLISHABLE_KEY)
    return false;
  const host = (await headers()).get('host') ?? '';
  return (
    (process.env.NODE_ENV === 'development' || process.env.ALUR_TEST === '1') &&
    /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)
  );
}
export async function client() {
  const jar = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values) jar.set(name, value, options);
        } catch {
          /* Server Components tidak menulis cookie; proxy menangani refresh. */
        }
      },
    },
  });
}
export async function directory(w: string | null, cmd: Record<string, unknown>): Promise<string> {
  if (localAccounts()) return pgDirectory(w, cmd);
  if (await demoMode()) {
    const { key, openLocal, localDirectory } = await import('./local');
    shared.alurDb ??= openLocal(process.env.ALUR_TEST === '1' ? 'memory://' : '.alur-data');
    return localDirectory(
      await shared.alurDb,
      (await cookies()).get('actor')?.value ?? key(2),
      w,
      cmd,
    );
  }
  const db = await client();
  const { data, error } = cmd.op === 'accept'
    ? await db.rpc('alur_join', {ticket: w, preview: JSON.parse(String(cmd.preview))})
    : await db.rpc('alur_directory', { w, cmd });
  if (error) throw error;
  return data;
}
export async function run(cmd?: Command, activeSpace?: string): Promise<View> {
  const jar = await cookies();
  const w = activeSpace ?? jar.get(spaceCookie)?.value ?? null;
  if (localAccounts()) return pgWorkspace(w, cmd);
  if (await demoMode()) {
    const { key, openLocal, localCall } = await import('./local');
    shared.alurDb ??= openLocal(process.env.ALUR_TEST === '1' ? 'memory://' : '.alur-data');
    return localCall(await shared.alurDb, jar.get('actor')?.value ?? key(2), w, cmd);
  }
  const db = await client();
  if (cmd) {
    const { error } = await db.rpc('alur_write', { w, cmd });
    if (error) throw error;
  }
  const { data, error } = await db.rpc('alur_read', { w });
  if (error) throw error;
  return data;
}
