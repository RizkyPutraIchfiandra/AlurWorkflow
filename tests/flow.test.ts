import { afterAll, beforeAll, expect, it } from 'vitest';
import { defaults, key, localCall, openLocal, localDirectory } from '../lib/local';

let db: Awaited<ReturnType<typeof openLocal>>;
beforeAll(async () => {
  db = await openLocal();
}, 30000);
afterAll(async () => {
  await db?.close();
});

it('U05: tolak dengan alasan, tanpa notifikasi Finance', async () => {
  const id = crypto.randomUUID();
  await call(1, submit(id, 500));
  const result = await call(2, { op: 'reject', id, rev: 1, note: 'Tidak sesuai' });
  expect(result.requests.find((x) => x.id === id)?.status).toBe('rejected');
  expect((await call(5)).notices.some((n) => n.request === id)).toBe(false);
});
it('empat tahap berurutan dan versi alur lain tetap independen', async () => {
  const flow = 'contract';
  const id = crypto.randomUUID();
  const config = {
    ...defaults,
    name: 'Kontrak',
    finance: false,
    billable: false,
    conditional: false,
    steps: [...defaults.steps, { user: key(3), hours: 3 }],
  };
  const view = await call(6, { op: 'publish', rev: 0, flow, data: config });
  await call(1, { ...submit(id, 0), version: view.versions[0].num, flow });
  for (const [i, actor] of [2, 3, 4, 3].entries()) {
    const result = await call(actor, { op: 'approve', id, rev: i + 1 });
    expect(result.requests.find((r) => r.id === id)?.status).toBe(i === 3 ? 'approved' : 'pending');
  }
  expect((await call(5)).requests.some((x) => x.id === id)).toBe(false);
});
it('direktori: perusahaan baru, tambah dan nonaktifkan anggota', async () => {
  const w = await localDirectory(db, key(6), null, {
    op: 'create',
    name: 'Tim baru',
    zone: 'Asia/Jakarta',
  });
  const user = { name: 'Nina', role: 'Supervisor' };
  await localDirectory(db, key(6), w, { op: 'demo', ...user });
  const view = await localCall(db, key(6), w);
  expect(view.versions).toHaveLength(7);
  const id = view.members.find((x) => x.name === 'Nina')!.id;
  await localDirectory(db, key(6), w, { op: 'edit', ...user, id, active: false });
  expect((await localCall(db, key(6), w)).members.find((x) => x.id === id)?.active).toBe(false);
});
const call = (user: number, cmd?: unknown, space = 101) =>
  localCall(db, key(user), key(space), cmd);
const data = {
  title: 'Suku cadang',
  quantity: 1,
  amount: 5000000,
  reason: 'Produksi',
  extra: ['Produksi'],
  files: [],
};
const submit = (id: string, amount: number, rev = 0) => ({
  op: 'submit',
  id,
  version: 1,
  rev,
  data: { ...data, amount },
});

it('perusahaan baru mengikuti batas pembelian awal dan memerlukan penyetuju yang jelas', async () => {
  const w = await localDirectory(db, key(6), null, {
    op: 'create',
    name: 'Unit Mandiri',
    zone: 'Asia/Makassar',
  });
  const add = (role: string, supervisor?: string) =>
    localDirectory(db, key(6), w, { op: 'demo', name: role, role, supervisor });
  for (const role of ['Supervisor', 'Manajer', 'Finance']) await add(role);
  const member = async (role: string) =>
    (await localCall(db, key(6), w)).members.find((m) => m.role === role)!.id;
  const supervisor = await member('Supervisor');
  await add('Pemohon', supervisor);
  const owner = await member('Pemohon');
  const id = crypto.randomUUID();
  await expect(localCall(db, owner, w, submit(id, 10000001))).rejects.toThrow(/Direktur/);
  await add('Direktur');
  await localCall(db, owner, w, submit(id, 10000001));
  for (const [i, role] of ['Supervisor', 'Manajer', 'Direktur'].entries())
    await localCall(db, await member(role), w, { op: 'approve', id, rev: i + 1 });
  expect((await localCall(db, await member('Finance'), w)).notices).toHaveLength(1);
});

it.each([
  ['extra', '2027-01-01', '2'],
  ['claim', '2027-01-02', 'Toko'],
  ['travel', 'Bogor', '2027-01-03'],
  ['asset', 'Laptop', 'Gudang'],
  ['budget', 'TI', '2027'],
])('menyelesaikan templat %s', async (flow, first, last) => {
  const version = (await call(1)).versions.find((v) => v.flow === flow)!;
  const id = crypto.randomUUID();
  await call(1, {
    ...submit(id, 1000),
    flow,
    version: version.num,
    data: { ...data, extra: [first, last] },
  });
  await call(2, { op: 'approve', id, rev: 1 });
  if (version.config.billable) await call(3, { op: 'approve', id, rev: 2 });
  const item = (await call(1)).requests.find((r) => r.id === id)!;
  expect(item.status).toBe('approved');
  expect(item.data.amount).toBe(version.config.billable ? data.amount : 0);
  expect((await call(5)).notices.some((n) => n.request === id)).toBe(version.config.finance);
});

it.each([5000000, 10000000, 10000001])('jalur Rp%i dan satu notifikasi Finance', async (amount) => {
  const id = crypto.randomUUID();
  await call(1, submit(id, amount));
  await call(2, { op: 'approve', id, rev: 1 });
  const view = await call(3, { op: 'approve', id, rev: 2 });
  expect(view.requests.find((r) => r.id === id)?.status).toBe(
    amount > 10000000 ? 'pending' : 'approved',
  );
  if (amount > 10000000) await call(4, { op: 'approve', id, rev: 3 });
  expect((await call(5)).notices.filter((n) => n.request === id)).toHaveLength(1);
});
it('membatasi anggota dan menolak keputusan usang', async () => {
  const id = crypto.randomUUID();
  await call(1, submit(id, 500));
  expect((await call(1, undefined, 102)).requests).toHaveLength(0);
  expect((await call(7)).requests.some((r) => r.id === id)).toBe(false);
  for (const actor of [1, 3])
    await expect(call(actor, { op: 'approve', id, rev: 1 })).rejects.toThrow(/berhak/);
  await expect(call(2, { op: 'reject', id, rev: 1, note: ' ' })).rejects.toThrow(/alasan/);
  await call(2, { op: 'approve', id, rev: 1 });
  await expect(call(2, { op: 'approve', id, rev: 1 })).rejects.toThrow(/berubah/);
  await expect(call(1, { op: 'cancel', id, rev: 1 })).rejects.toThrow(/berubah/);
  await call(1, { op: 'cancel', id, rev: 2 });
  expect((await call(3)).requests.find((r) => r.id === id)?.task).toBeNull();
});
it('mempertahankan SLA ketika dialihkan dan mencatat keterlambatan sekali', async () => {
  const id = key(500);
  const before = (await call(2)).requests.find((r) => r.id === id)!;
  const result = await call(6, { id, op: 'reassign', rev: 1, note: 'Cuti', target: key(3) });
  expect(result.requests.find((r) => r.id === id)?.task?.due).toBe(before.task?.due);
  await expect(call(2, { id, op: 'approve', rev: 2 })).rejects.toThrow(/berhak/);
  const next = await call(3);
  expect(
    next.notices.filter((n) => n.request === id && n.message === 'Tenggat terlewati'),
  ).toHaveLength(1);
  await call(3, { id, op: 'reject', rev: 2, note: 'Duplikat' });
});
it('revisi kembali ke supervisor dan tetap memakai ambang versi lama', async () => {
  const id = crypto.randomUUID();
  await call(1, submit(id, 900));
  await call(2, { op: 'approve', id, rev: 1 });
  await call(3, { op: 'revise', id, rev: 2, note: 'Perbaiki harga' });
  await call(6, { op: 'publish', rev: 1, data: { ...defaults, limit: 100 } });
  const result = await call(1, submit(id, 700, 3));
  expect(result.requests.find((r) => r.id === id)?.task?.assignee).toBe(key(2));
  await call(2, { op: 'approve', id, rev: 4 });
  const approved = await call(3, { op: 'approve', id, rev: 5 });
  expect(approved.requests.find((r) => r.id === id)?.status).toBe('approved');
});
