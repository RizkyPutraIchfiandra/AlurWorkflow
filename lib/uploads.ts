import { attachmentLimit, fileInfo, type Command, type View } from './model';

const types = [
  { signature: '255044462d', mime: 'application/pdf', extension: /\.pdf$/i },
  { signature: '89504e470d0a1a0a', mime: 'image/png', extension: /\.png$/i },
  { signature: 'ffd8ff', mime: 'image/jpeg', extension: /\.jpe?g$/i },
];

export async function prepareFiles(
  view: View,
  { id, data }: Extract<Command, { op: 'draft' | 'submit' }>,
  form: FormData,
) {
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
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const prefix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    const valid = types.some(
      (t) => prefix.startsWith(t.signature) && t.mime === file.type && t.extension.test(file.name),
    );
    if (!info.success || !valid) return 'Pilih PDF, JPG atau PNG hingga 10 MB per berkas.';
    batch.push({ file, id: info.data.id, path: `${folder}/${info.data.id}` });
    files.push(info.data);
  }
  return { folder, batch, files };
}
