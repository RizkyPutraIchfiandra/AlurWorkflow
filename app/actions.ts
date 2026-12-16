'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { client, demoMode, run } from '../lib/server';
import { command, type Command } from '../lib/model';
import { savePurchase } from '../lib/files';
import { localAccounts, signInLocal, signOutLocal, spaceCookie } from '../lib/postgres';

export async function save(actor: string, space: string, input: Command, files?: FormData) {
  const parsed = command.safeParse(input);
  if (!parsed.success) return 'Periksa kolom formulir, angka dan pilihan yang diisi.';
  try {
    const view = await run();
    if (actor !== view.me.id || space !== view.me.space) return 'Akun berubah. Muat ulang halaman.';
    const cmd = parsed.data;
    if (cmd.op === 'submit' || cmd.op === 'draft') {
      return await savePurchase(view, cmd, files ?? new FormData());
    }
    await run(cmd, view.me.space);
    return '';
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && e.code === 'P0001' && 'message' in e)
      return String(e.message);
    return 'Perubahan gagal. Periksa data atau muat ulang halaman.';
  }
}
export async function switchTo(kind: 'actor' | 'space', id: string) {
  if (!z.uuid().safeParse(id).success || !['actor', 'space'].includes(kind)) return;
  const current = await run();
  if (
    kind === 'actor' &&
    (!(await demoMode()) || !current.members.some((m) => m.id === id && m.active))
  )
    return;
  if (kind === 'space' && !current.spaces.some((w) => w.id === id)) return;
  (await cookies()).set(kind === 'space' ? spaceCookie : kind, id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
  redirect('/');
}
export async function login(data: FormData) {
  if (localAccounts()) redirect((await signInLocal(data, false)) ? '/' : '/login?error=1');
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) redirect('/login');
  const db = await client();
  const { error } = await db.auth.signInWithPassword({
    email: String(data.get('email')),
    password: String(data.get('password')),
  });
  (await cookies()).delete('space');
  redirect(error ? `/login?error=${encodeURIComponent(error.code ?? '1')}` : '/');
}
export async function logout() {
  const jar = await cookies();
  jar.delete(spaceCookie);
  if (await demoMode()) jar.delete('actor');
  if (localAccounts()) await signOutLocal();
  else if (!(await demoMode()) && process.env.SUPABASE_URL) await (await client()).auth.signOut();
  redirect('/');
}
