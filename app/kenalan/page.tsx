import { demoMode } from '../../lib/server';
import { localAccounts, localUser } from '../../lib/postgres';
import Landing from './landing';
export default async function Intro() {
  if (localAccounts()) return <Landing mode={(await localUser()) ? 'local' : 'postgres'} />;
  return (
    <Landing
      mode={
        (await demoMode())
          ? 'local'
          : process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY
            ? 'cloud'
            : 'showcase'
      }
    />
  );
}
