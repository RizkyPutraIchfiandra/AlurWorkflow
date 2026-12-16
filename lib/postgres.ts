import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { Pool, type PoolClient } from 'pg';
import { z } from 'zod';
import type { Command, View } from './model';

const shared = globalThis as typeof globalThis & { localPool?: Pool };
const cookieName = 'alur-local';
const hash = (value: string) => createHash('sha256').update(value).digest();
export function localAccounts() {
  return (
    !process.env.VERCEL &&
    !!process.env.ALUR_LOCAL_KEY &&
    ['local', 'test'].includes(process.env.ALUR_LOCAL_DB ?? '')
  );
}

// Cookies are shared across loopback ports, including the pilot on 3100.
export const spaceCookie = localAccounts() ? 'alur-local-space' : 'space';

function pool() {
  if (!localAccounts()) throw Error('Akun lokal tidak aktif.');
  return (shared.localPool ??= new Pool({
    host: '127.0.0.1',
    port: process.env.ALUR_LOCAL_DB === 'test' ? 55433 : 55432,
    user: 'alur_app',
    database: 'postgres',
    password: process.env.ALUR_LOCAL_KEY,
    connectionTimeoutMillis: 4000,
    max: 6,
  }).on('error', () => console.error('Koneksi PostgreSQL lokal terputus.')));
}

async function transaction<T>(work: (db: PoolClient) => Promise<T>) {
  const db = await pool().connect();
  try {
    await db.query('begin');
    const result = await work(db);
    await db.query('commit');
    return result;
  } catch (error) {
    await db.query('rollback');
    throw error;
  } finally {
    db.release();
  }
}

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 ** 2 }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(10).max(256),
});

export async function signInLocal(form: FormData, signup: boolean) {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return false;
  const { email, password } = parsed.data;
  const jar = await cookies();
  const token = randomBytes(32).toString('hex');
  const previous = jar.get(cookieName)?.value;
  const account = signup
    ? null
    : (
        await pool().query<{ id: string; salt: Buffer; digest: Buffer }>(
          'select id,salt,digest from auth.accounts where email=$1',
          [email],
        )
      ).rows[0];
  const salt = account?.salt ?? randomBytes(16);
  const digest = await derive(password, salt);
  if (!signup && (!account || !timingSafeEqual(account.digest, digest))) return false;
  const success = await transaction(async (db) => {
    const id = signup
      ? (
          await db.query(
            'insert into auth.accounts(email,salt,digest) values($1,$2,$3) on conflict do nothing returning id',
            [email, salt, digest],
          )
        ).rows[0]?.id
      : account?.id;
    if (!id) return false;
    await db.query('delete from auth.sessions where expires<=now() or hash=$1', [
      previous ? hash(previous) : null,
    ]);
    await db.query('insert into auth.sessions(hash,account) values($1,$2)', [hash(token), id]);
    return true;
  });
  if (success) {
    jar.delete(spaceCookie);
    jar.set(cookieName, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 604800 });
  }
  return success;
}

export async function signOutLocal() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await pool().query('delete from auth.sessions where hash=$1', [hash(token)]);
  jar.delete(cookieName);
}

export async function localUser(db: Pool | PoolClient = pool()) {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const result = await db.query<{ id: string; email: string }>(
    `select a.id,a.email from auth.sessions s join auth.accounts a on a.id=s.account
     where s.hash=$1 and s.expires>now()`,
    [hash(token)],
  );
  return result.rows[0] ?? null;
}

function asMember<T>(work: (db: PoolClient) => Promise<T>) {
  return transaction(async (db) => {
    const user = await localUser(db);
    if (!user) throw Error('Silakan masuk kembali.');
    await db.query("select set_config('alur.actor',$1,true),set_config('alur.email',$2,true)", [
      user.id,
      user.email,
    ]);
    return work(db);
  });
}

export function pgPreview(ticket: string) {
  return asMember(async (db) => {
    const result = await db.query('select public.alur_preview_invite($1) as preview', [ticket]);
    return result.rows[0].preview;
  });
}

export function pgDirectory(space: string | null, cmd: Record<string, unknown>) {
  return asMember(async (db) => {
    if (cmd.op === 'accept') {
      const result = await db.query<{ id: string }>('select public.alur_join($1,$2) as id', [space, cmd.preview]);
      return result.rows[0].id;
    }
    const result = await db.query<{ id: string }>('select public.local_directory($1,$2) as id', [
      space,
      cmd,
    ]);
    return result.rows[0].id;
  });
}

export function pgWorkspace(space: string | null, cmd?: Command) {
  return asMember(async (db) => {
    if (cmd) await db.query('select public.alur_write($1,$2)', [space, cmd]);
    else await db.query('select public.local_deadlines()');
    const result = await db.query<{ view: View }>('select public.alur_read($1) as view', [space]);
    return result.rows[0].view;
  });
}
