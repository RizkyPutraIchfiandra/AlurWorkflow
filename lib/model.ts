import { z } from 'zod';

const amount = z.int().min(0).max(99_999_999_999_999);
export const fileInfo = z.object({
  id: z.uuid(),
  name: z.string().max(180),
  size: z.int().positive().max(10485760),
});
export function attachmentLimit(files: { size: number }[]) {
  if (files.length > 5 || files.reduce((sum, file) => sum + file.size, 0) > 25 * 1024 ** 2)
    return 'Maksimal 5 berkas dengan total 25 MB.';
  if (files.some((file) => file.size > 10 * 1024 ** 2 || file.size === 0))
    return 'Pilih berkas yang tidak kosong hingga 10 MB per berkas.';
}
export const purchase = z.object({
  title: z.string().trim().min(1).max(120),
  quantity: z.int().min(1).max(999999),
  amount,
  reason: z.string().trim().max(2000),
  extra: z.array(z.string().max(1000)).max(12),
  files: z.array(fileInfo).max(5),
});
export const fieldTypes = {
  text: 'Teks',
  textarea: 'Paragraf',
  number: 'Angka',
  currency: 'Rupiah',
  date: 'Tanggal',
  select: 'Pilihan',
  radio: 'Radio',
  checkbox: 'Centang',
};
const config = z.object({
  limit: amount.positive(),
  steps: z
    .array(
      z.object({ user: z.union([z.uuid(), z.literal('direct')]), hours: z.int().min(1).max(999) }),
    )
    .length(3),
  fields: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        type: z.enum(Object.keys(fieldTypes) as (keyof typeof fieldTypes)[]),
        required: z.boolean(),
        options: z.string().max(500),
      }),
    )
    .max(12),
});
const revision = z.int().min(0);
export const command = z.discriminatedUnion('op', [
  z.object({
    op: z.enum(['submit', 'draft']),
    id: z.uuid(),
    rev: revision,
    version: z.int(),
    data: purchase,
  }),
  z.object({
    op: z.enum(['approve', 'reject', 'revise', 'cancel', 'reassign']),
    id: z.uuid(),
    rev: revision,
    note: z.string().trim().max(1000),
    target: z.uuid().optional(),
  }),
  z.object({ op: z.literal('publish'), rev: revision, data: config }),
  z.object({ op: z.literal('read'), id: z.uuid().optional() }),
]);
export type Command = z.infer<typeof command>;
export type Purchase = z.infer<typeof purchase>;
export type Version = {
  num: number;
  config: z.infer<typeof config>;
  author: string;
  created_at: string;
};
export type Member = {
  id: string;
  space: string;
  name: string;
  role: string;
  active: boolean;
  supervisor: string | null;
};
export const stages = ['Supervisor', 'Manajer', 'Direktur'];
export const statuses = {
  draft: 'Draf',
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  revision: 'Perlu revisi',
  cancelled: 'Dibatalkan',
};
export type Item = {
  id: string;
  number: number;
  owner: string;
  version: number;
  rev: number;
  data: Purchase;
  updated: string;
  status: keyof typeof statuses;
  task: null | { id: string; step: number; assignee: string; due: string };
  events: {
    id: number;
    actor: string | null;
    action: string;
    note: string | null;
    at: string;
    snapshot: Purchase | null;
  }[];
};
export type View = {
  now: string;
  me: Member;
  members: Member[];
  spaces: { id: string; name: string; zone: string }[];
  versions: Version[];
  requests: Item[];
  notices: { id: string; request: string; seen: boolean; at: string; message: string }[];
};
export const money = (value: number) => 'Rp' + value.toLocaleString('id-ID');
export const code = (item: Item) => 'PR-' + String(item.number).padStart(4, '0');
export const date = (view: View, value: string) =>
  new Date(value).toLocaleString('id-ID', {
    timeZone: view.spaces.find((s) => s.id === view.me.space)?.zone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
