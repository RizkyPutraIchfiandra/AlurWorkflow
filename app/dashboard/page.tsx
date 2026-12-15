import { demoScripts } from '../../lib/local';
import Dashboard from './dashboard';

export const metadata = { title: 'Dashboard demo · Alur' };

export default async function Page() {
  return <Dashboard scripts={await demoScripts()} />;
}
