import { connection } from 'next/server';
import { client } from '../../lib/server';
import { localAccounts, localUser } from '../../lib/postgres';
import Landing from './landing';
export default async function Intro() {
  await connection();
  if (localAccounts()) return <Landing mode={(await localUser()) ? 'local' : 'postgres'} />;
  if (process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY)
    return <Landing mode={(await (await client()).auth.getUser()).data.user ? 'local' : 'cloud'} />;
  return <Landing mode="showcase" />;
}
