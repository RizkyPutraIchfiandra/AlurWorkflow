'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { client, directory, run } from '../lib/server';

export async function manage(form: FormData) {
  const { space, actor, ...cmd } = Object.fromEntries(form);
  if (space && !z.uuid().safeParse(space).success) return 'Periksa ID ruang kerja.';
  const w = space ? String(space) : null;
  if (cmd.op !== 'create' && cmd.op !== 'accept') {
    const view = await run();
    if (view.me.id !== actor || view.me.space !== w) return 'Akun berubah. Muat ulang halaman.';
  }
  let id: string;
  try {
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
    (await cookies()).set('space', id, { httpOnly: true, sameSite: 'lax', path: '/' });
    redirect('/');
  }
  return '';
}

export async function auth(form: FormData) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) redirect('/');
  const db = await client();
  const op = form.get('op');
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (op === 'forgot') {
    await db.auth.resetPasswordForEmail(email);
  } else if (password.length >= 10 && op === 'signup') {
    const { error } = await db.auth.signUp({ email, password });
    if (error) redirect('/akun?mode=signup&error=1');
  } else if (password.length >= 10 && op === 'update') {
    const { error } = await db.auth.updateUser({ password });
    redirect(error ? '/akun?mode=update&error=1' : '/');
  } else redirect('/akun?error=1');
  redirect('/akun?sent=1');
}
