import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/akun') {
    const target = request.nextUrl.clone();
    const mode = target.searchParams.get('mode');
    target.pathname = mode === 'signup' ? '/daftar' : mode === 'forgot' ? '/lupa-kata-sandi' : mode === 'update' ? '/atur-kata-sandi' : '/login';
    target.searchParams.delete('mode');
    return NextResponse.redirect(target);
  }
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();
  let response = NextResponse.next({ request });
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of values) response.cookies.set(name, value, options);
      },
    },
  });
  await client.auth.getClaims();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export const config = { matcher: ['/', '/akun','/kenalan','/login','/daftar','/lupa-kata-sandi','/atur-kata-sandi','/ruang-kerja/:path*', '/files/:path*'] };
