'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { client, directory, run } from '../lib/server';
import { localAccounts, pgPreview, signInLocal, spaceCookie } from '../lib/postgres';

export type Invitation = {
  company: string; space: string; name: string; role: string; supervisor: string | null; expires: string;
};

export async function previewInvitation(ticket: string): Promise<Invitation | null> {
  if (!z.uuid().safeParse(ticket).success) return null;
  if (localAccounts()) return pgPreview(ticket);
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) return null;
  const {data, error} = await (await client()).rpc('alur_preview_invite', {ticket});
  if (error) throw error;
  return data;
}

export async function manage(form: FormData) {
  const { space, actor, ...cmd } = Object.fromEntries(form);
  if (space && !z.uuid().safeParse(space).success) return 'Periksa ID ruang kerja.';
  const w = space ? String(space) : null;
  let id: string;
  try {
    if (cmd.op !== 'create' && cmd.op !== 'accept') {
      const view = await run();
      if (view.me.id !== actor || view.me.space !== w) return 'Akun berubah. Muat ulang halaman.';
    }
    id = await directory(w, {
      ...cmd,
      active: cmd.op !== 'edit' || cmd.active === 'on',
      mail: cmd.mail === 'on',
    });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && e.code === 'P0001' && 'message' in e)
      return String(e.message);
    return 'Tidak dapat menyimpan perubahan. Periksa data dan keanggotaan.';
  }
  if (cmd.op === 'create' || cmd.op === 'accept') {
    (await cookies()).set(spaceCookie, id, { httpOnly: true, sameSite: 'lax', path: '/' });
    redirect('/');
  }
  return '';
}

const failure = (error: { code?: string } | null) =>
  error?.code && /^[a-z0-9_]+$/i.test(error.code) ? error.code : '1';

export async function auth(form: FormData) {
  if (localAccounts()) {
    if (form.get('op') !== 'signup') redirect('/login');
    redirect((await signInLocal(form, true)) ? '/' : '/daftar?error=1');
  }
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) redirect('/');
  const db = await client();
  const op = form.get('op');
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (op === 'forgot') {
    await db.auth.resetPasswordForEmail(email);
  } else if (password.length >= 10 && op === 'signup') {
    const { data, error } = await db.auth.signUp({ email, password });
    if (error) redirect(`/daftar?error=${encodeURIComponent(failure(error))}`);
    if (data.session) redirect('/');
  } else if (password.length >= 10 && op === 'update') {
    const { error } = await db.auth.updateUser({ password });
    redirect(error ? `/atur-kata-sandi?error=${encodeURIComponent(failure(error))}` : '/');
  } else redirect('/login?error=1');
  redirect('/login?sent=1');
}
