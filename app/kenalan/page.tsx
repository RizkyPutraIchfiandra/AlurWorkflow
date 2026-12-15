import { demoMode } from '../../lib/server';
import Landing from './landing';
export default async function Intro() {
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
