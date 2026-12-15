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
  name: z.string().trim().min(1).max(60),
  billable: z.boolean(),
  finance: z.boolean(),
  conditional: z.boolean(),
  limit: amount.positive(),
  steps: z
    .array(
      z.object({
        user: z.union([z.uuid(), z.enum(['direct', 'Manajer', 'Direktur'])]),
        hours: z.int().min(1).max(999),
      }),
    )
    .min(1)
    .max(12),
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
const flow = z.string().regex(/^[a-z0-9-]{1,48}$/);
export const command = z.discriminatedUnion('op', [
  z.object({
    op: z.enum(['submit', 'draft']),
    id: z.uuid(),
    rev: revision,
    version: z.int(),
    flow,
    data: purchase,
  }),
  z.object({
    op: z.enum(['approve', 'reject', 'revise', 'cancel', 'reassign']),
    id: z.uuid(),
    rev: revision,
    note: z.string().trim().max(1000),
    target: z.uuid().optional(),
  }),
  z.object({ op: z.literal('publish'), rev: revision, flow, data: config }),
  z.object({ op: z.literal('read'), id: z.uuid().optional() }),
]);
export type Command = z.infer<typeof command>;
export type Purchase = z.infer<typeof purchase>;
export type Version = {
  flow: string;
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
  mail: boolean;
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
  invites: { email: string; name: string; role: string; expires: string; code?: string }[];
  durations: { request: string; step: number; hours: number; open: boolean }[];
  now: string;
  me: Member;
  members: Member[];
  spaces: { id: string; name: string; zone: string }[];
  versions: Version[];
  requests: Item[];
  notices: { id: string; request: string; seen: boolean; at: string; message: string }[];
};
export function latest(view: View) {
  return view.versions
    .filter((v, i, all) => all.findIndex((x) => x.flow === v.flow) === i)
    .sort((a, b) =>
      a.flow === 'purchase'
        ? -1
        : b.flow === 'purchase'
          ? 1
          : a.config.name.localeCompare(b.config.name, 'id'),
    );
}
export function route(view: View, c: Version['config'], amount: number) {
  const steps = c.conditional && amount <= c.limit ? c.steps.slice(0, -1) : c.steps;
  return steps
    .map((s) =>
      s.user === 'direct'
        ? 'Supervisor'
        : (view.members.find((m) => m.id === s.user)?.role ??
          (stages.includes(s.user) ? s.user : 'Penyetuju')),
    )
    .concat(c.finance ? ['Finance'] : []);
}
export function edition(view: View, v: Version) {
  return view.versions.filter((x) => x.flow === v.flow && x.num <= v.num).length;
}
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
