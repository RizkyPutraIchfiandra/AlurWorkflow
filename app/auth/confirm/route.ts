import { redirect } from 'next/navigation';
import { client } from '../../../lib/server';
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const type = params.get('type'),
    token_hash = params.get('token_hash');
  if (process.env.SUPABASE_URL && token_hash && (type === 'email' || type === 'recovery')) {
    const { error } = await (await client()).auth.verifyOtp({ token_hash, type });
    if (!error) redirect(type === 'recovery' ? '/akun?mode=update' : '/');
  }
  redirect('/akun?error=1');
}
