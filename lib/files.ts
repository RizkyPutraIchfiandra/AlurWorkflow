import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { type Command, type View } from './model';
import { prepareFiles } from './uploads';
import { client, demoMode, run } from './server';
import { localAccounts } from './postgres';

export const localFiles = localAccounts()
  ? process.env.ALUR_LOCAL_DB === 'test'
    ? '.alur-pg-test/files'
    : '.alur-pg/files'
  : process.env.ALUR_TEST === '1'
    ? 'test-results/attachments'
    : '.alur-files';
type PurchaseCommand = Extract<Command, { op: 'draft' | 'submit' }>;
export async function savePurchase(view: View, cmd: PurchaseCommand, form: FormData) {
  const { data } = cmd;
  const { me } = view;
  const prepared = await prepareFiles(view, cmd, form);
  if (typeof prepared === 'string') return prepared;
  const { files, folder, batch } = prepared;
  const written: string[] = [];
  try {
    if (batch.length && (localAccounts() || (await demoMode()))) {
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
