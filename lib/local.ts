import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { prepareDemo } from './demo';

export { defaults, key, localCall, localDirectory } from './demo';

export function demoScripts() {
  return Promise.all([
    readFile('supabase/migrations/20261215000100_alur.sql', 'utf8'),
    readFile('supabase/migrations/20261215000300_workflows.sql', 'utf8'),
    readFile('supabase/migrations/20261215000400_directory.sql', 'utf8'),
  ]);
}

export async function openLocal(path = 'memory://') {
  return prepareDemo(new PGlite(path), await demoScripts());
}
