import { PGlite, type Transaction } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import type { View } from './model';

export const key = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const people = [
  ['Rizky Pratama', 'Pemohon'],
  ['Andi Wijaya', 'Supervisor'],
  ['Sari Lestari', 'Manajer'],
  ['Hendra Kusuma', 'Direktur'],
  ['Nisa Putri', 'Finance'],
  ['Rina Hartono', 'Admin'],
  ['Dewi Sari', 'Pemohon'],
  ['Bagus Putra', 'Pemohon'],
];
export const defaults = {
  limit: 10000000,
  steps: [
    { user: 'direct', hours: 24 },
    { user: key(3), hours: 48 },
    { user: key(4), hours: 72 },
  ],
  fields: [
    {
      label: 'Kategori',
      type: 'select',
      options: 'Peralatan IT, Produksi, Kantor, Logistik',
      required: true,
    },
  ],
};

async function asUser(tx: Transaction, id: string) {
  await tx.query("select set_config('alur.actor',$1,true)", [id]);
}

async function seed(tx: Transaction) {
  for (const [n, name] of [
    [101, 'Nusantara Teknik'],
    [102, 'Lintas Karya'],
  ] as const) {
    await tx.query('insert into alur.workspaces(id,name) values($1,$2)', [key(n), name]);
    for (const [i, [person, role]] of people.entries()) {
      await tx.query('insert into alur.members(space,id,name,role) values($1,$2,$3,$4)', [
        key(n),
        key(i + 1),
        person,
        role,
      ]);
    }
    await tx.query("update alur.members set supervisor=$1 where space=$2 and role='Pemohon'", [
      key(2),
      key(n),
    ]);
    await asUser(tx, key(6));
    await tx.query('select public.alur_write($1::uuid,$2::jsonb)', [
      key(n),
      { op: 'publish', rev: 0, data: defaults },
    ]);
  }
  const samples = [
    [
      'Lenovo ThinkPad T14',
      15000000,
      1,
      'Peralatan IT',
      'Mengganti laptop tim desain yang sering mati saat menjalankan CAD.',
      26,
    ],
    [
      'Printer label gudang',
      4700000,
      7,
      'Logistik',
      'Mencetak label pengiriman untuk gudang baru.',
      21,
    ],
    ['Kursi ergonomis', 8500000, 8, 'Kantor', 'Melengkapi ruang kerja tim pembelian.', 16],
    [
      'Monitor Dell 27 inci',
      6250000,
      1,
      'Peralatan IT',
      'Monitor tambahan untuk pemeriksaan gambar teknik.',
      10,
    ],
    [
      'Rak penyimpanan baja',
      12400000,
      7,
      'Produksi',
      'Menata suku cadang pada lini perakitan kedua.',
      6,
    ],
    ['Pemindai barcode', 3200000, 8, 'Logistik', 'Mendukung stok opname bulanan.', 1],
  ] as const;
  for (const [i, [title, amount, person, category, reason, age]] of samples.entries()) {
    const id = key(500 + i);
    await asUser(tx, key(person));
    const data = { title, amount, quantity: i === 2 ? 5 : 1, reason, extra: [category], files: [] };
    await tx.query('select public.alur_write($1::uuid,$2::jsonb)', [
      key(101),
      { id, op: 'submit', rev: 0, version: 1, data },
    ]);
    const params = [id, `${age} hours`];
    await tx.query(
      'update alur.tasks set started=started-$2::interval,due=due-$2::interval where request=$1',
      params,
    );
    await tx.query('update alur.events set at=at-$2::interval where request=$1', params);
    await tx.query('update alur.notices set at=at-$2::interval where request=$1', params);
    await tx.query('update alur.requests set updated=updated-$2::interval where id=$1', params);
  }
}

export async function openLocal(path = 'memory://') {
  const pg = new PGlite(path);
  const migration = await readFile('supabase/migrations/20261215000100_alur.sql', 'utf8');
  const workflows = await readFile('supabase/migrations/20261215000300_workflows.sql', 'utf8');
  const directory = await readFile('supabase/migrations/20261215000400_directory.sql', 'utf8');
  await pg.transaction(async (tx) => {
    const result = await tx.query("select 1 from pg_namespace where nspname='alur'");
    if (!result.rows.length) {
      await tx.exec(`create role authenticated; create schema auth;
      create function auth.uid() returns uuid language sql as $$ select current_setting('alur.actor')::uuid $$;`);
      await tx.exec(migration);
      await seed(tx);
    }
    await tx.exec(workflows);
    await tx.exec(directory);
  });
  return pg;
}

export async function localDirectory(
  pg: PGlite,
  actor: string,
  space: string | null,
  cmd: unknown,
) {
  return pg.transaction(async (tx) => {
    await asUser(tx, actor);
    await tx.exec("set local alur.demo='yes'");
    const result = await tx.query<{ id: string }>(
      'select public.alur_directory($1::uuid,$2::jsonb) as id',
      [space, cmd],
    );
    return result.rows[0].id;
  });
}

export function localCall(pg: PGlite, actor: string, space: string | null, cmd?: unknown) {
  return pg.transaction(async (tx) => {
    await asUser(tx, actor);
    if (cmd) await tx.query('select public.alur_write($1::uuid,$2::jsonb)', [space, cmd]);
    else await tx.exec('select alur.process_deadlines()');
    const result = await tx.query<{ view: View }>('select public.alur_read($1::uuid) as view', [
      space,
    ]);
    return result.rows[0].view;
  });
}
