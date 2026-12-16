import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Client } from 'pg';

const action = process.argv[2];
const test = action === 'test';
const root = resolve(test ? '.alur-pg-test' : '.alur-pg');
const runtime = resolve('.alur-pg/runtime');
const data = `${root}/data`;
const bin = `${runtime}/node_modules/@embedded-postgres/windows-x64/native/bin`;
const port = test ? 55433 : 55432;
const host = '127.0.0.1';
const ctl = (...args) =>
  execFileSync(`${bin}/pg_ctl.exe`, ['-D', data, ...args], { stdio: 'inherit' });
const stop = () => {
  if (existsSync(`${data}/postmaster.pid`)) ctl('stop', '-m', 'fast', '-w');
};
if (action === 'stop') {
  stop();
  process.exit(0);
}
if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('Gunakan Windows x64.');
if (!existsSync(`${bin}/pg_ctl.exe`)) {
  execFileSync(
    process.execPath,
    [
      process.env.npm_execpath,
      'install',
      '--prefix',
      runtime,
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '@embedded-postgres/windows-x64@17.12.0-beta.19',
    ],
    { stdio: 'inherit' },
  );
}
mkdirSync(root, { recursive: true });
function secret(name) {
  const file = `${root}/${name}`;
  if (!existsSync(file)) {
    if (existsSync(`${data}/PG_VERSION`)) throw Error(`Pulihkan ${file} dari cadangan.`);
    writeFileSync(file, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 });
  }
  const value = readFileSync(file, 'utf8');
  if (!/^[a-f0-9]{64}$/.test(value)) throw Error('Konfigurasi PostgreSQL lokal tidak valid.');
  return value;
}
const password = secret('admin.key');
const appKey = secret('app.key');
if (!existsSync(`${data}/PG_VERSION`)) {
  execFileSync(
    `${bin}/initdb.exe`,
    [
      '-D',
      data,
      '-U',
      'postgres',
      '--encoding=UTF8',
      '--locale=C',
      '--auth=scram-sha-256',
      `--pwfile=${root}/admin.key`,
    ],
    { stdio: 'inherit' },
  );
}
if (spawnSync(`${bin}/pg_ctl.exe`, ['-D', data, 'status']).status !== 0) {
  ctl('start', '-l', `${root}/postgres.log`, '-o', `-h ${host} -p ${port}`, '-w');
}
const db = new Client({ host, port, user: 'postgres', database: 'postgres', password });
await db.connect();
try {
  await db.query('begin');
  await db.query('select pg_advisory_xact_lock(3101)');
  if (!(await db.query("select to_regclass('auth.accounts') as initialized")).rows[0].initialized) {
    await db.query(
      `create role authenticated; create role alur_app login password '${appKey}' in role authenticated`,
    );
    for (const name of [
      'scripts/accounts.sql',
      ...['100_alur', '300_workflows', '400_directory'].map(
        (s) => `supabase/migrations/20261215000${s}.sql`,
      ),
      'scripts/local-workspace.sql',
    ]) {
      await db.query(readFileSync(name, 'utf8'));
    }
  }
  await db.query(readFileSync('supabase/migrations/20261215000600_invitations.sql', 'utf8'));
  await db.query('commit');
  console.log(`PostgreSQL lokal siap di ${host}:${port}`);
} finally {
  await db.end();
}
if (action !== 'init') {
  const env = {
    ...process.env,
    ALUR_LOCAL_DB: test ? 'test' : 'local',
    ALUR_LOCAL_KEY: appKey,
    ALUR_TEST: '',
    SUPABASE_URL: '',
    SUPABASE_PUBLISHABLE_KEY: '',
  };
  const args = test
    ? ['node_modules/@playwright/test/cli.js', 'test', 'accounts.spec.ts']
    : ['node_modules/next/dist/bin/next', 'start', '--hostname', host, '--port', '3101'];
  try {
    const result = spawnSync(process.execPath, args, { env, stdio: 'inherit' });
    process.exitCode = result.status ?? 1;
  } finally {
    if (test) stop();
  }
}
