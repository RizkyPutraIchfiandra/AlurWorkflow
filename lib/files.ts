import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { attachmentLimit, fileInfo, type Command, type View } from './model';
import { client, demoMode, run } from './server';

export const localFiles =
  process.env.ALUR_TEST === '1' ? 'test-results/attachments' : '.alur-files';
const types = [
  { signature: '255044462d', mime: 'application/pdf', extension: /\.pdf$/i },
  { signature: '89504e470d0a1a0a', mime: 'image/png', extension: /\.png$/i },
  { signature: 'ffd8ff', mime: 'image/jpeg', extension: /\.jpe?g$/i },
];
type PurchaseCommand = Extract<Command, { op: 'draft' | 'submit' }>;
export async function savePurchase(view: View, cmd: PurchaseCommand, form: FormData) {
  const { id, data } = cmd;
  const { me } = view;
  const previous = view.requests.find(
    (r) => r.id === id && r.owner === me.id && ['draft', 'revision'].includes(r.status),
  );
  if (me.role !== 'Pemohon' || (view.requests.some((r) => r.id === id) && !previous)) throw Error();
  const keep = new Set(data.files.map((f) => f.id));
  const files = previous?.data.files.filter((f) => keep.has(f.id)) ?? [];
  const uploads = form.getAll('file').filter((f): f is File => typeof f !== 'string');
  const limit = attachmentLimit([...files, ...uploads]);
  if (limit) return limit;
  const folder = `${me.space}/${id}`;
  const batch = [];
  for (const file of uploads) {
    const info = fileInfo.safeParse({ id: crypto.randomUUID(), name: file.name, size: file.size });
    const prefix = Buffer.from(await file.slice(0, 8).arrayBuffer()).toString('hex');
    const valid = types.some(
      (t) => prefix.startsWith(t.signature) && t.mime === file.type && t.extension.test(file.name),
    );
    if (!info.success || !valid) return 'Pilih PDF, JPG atau PNG hingga 10 MB per berkas.';
    batch.push({ file, path: `${folder}/${info.data.id}` });
    files.push(info.data);
  }
  const written: string[] = [];
  try {
    if (batch.length && (await demoMode())) {
      await mkdir(`${localFiles}/${folder}`, { recursive: true });
      for (const { file, path } of batch) {
        const target = `${localFiles}/${path}`;
        await writeFile(target, Buffer.from(await file.arrayBuffer()), { flag: 'wx' });
        written.push(target);
      }
    } else if (batch.length) {
      const bucket = (await client()).storage.from('request-attachments');
      for (const { file, path } of batch) {
        const { error } = await bucket.upload(path, file);
        if (error) return 'Unggahan gagal. Periksa koneksi dan coba lagi.';
      }
    }
    await run({ ...cmd, data: { ...data, files } }, me.space);
    return '';
  } catch (error) {
    // Hanya hapus berkas baru jika transaksi lokal gagal. Hasil RPC cloud bisa belum diketahui.
    await Promise.allSettled(written.map((path) => unlink(path)));
    throw error;
  }
}
