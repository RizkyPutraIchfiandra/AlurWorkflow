import { afterAll, beforeAll, expect, it } from 'vitest';
import { defaults, key, localCall, openLocal } from '../lib/local';

let db: Awaited<ReturnType<typeof openLocal>>;
beforeAll(async () => {
  db = await openLocal();
}, 30000);
afterAll(async () => {
  await db?.close();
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
