import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { client, demoMode, run } from '../../../../lib/server';
import { localFiles } from '../../../../lib/files';
import { localAccounts } from '../../../../lib/postgres';

export async function GET(
  _: Request,
  { params }: { params: Promise<{ request: string; file: string }> },
) {
  const { request, file } = await params;
  const missing = () => new Response('Lampiran tidak tersedia.', { status: 404 });
  if (!z.uuid().safeParse(request).success || !z.uuid().safeParse(file).success) return missing();
  try {
    const view = await run();
    const item = view.requests.find((r) => r.id === request);
    const info =
      item?.data.files.find((f) => f.id === file) ??
      item?.events.flatMap((e) => e.snapshot?.files ?? []).find((f) => f.id === file);
    if (!info) return missing();
    const path = `${view.me.space}/${request}/${file}`;
    if (!localAccounts() && !(await demoMode())) {
      const db = await client();
      const { data } = await db.storage
        .from('request-attachments')
        .createSignedUrl(path, 300, { download: info.name });
      return data ? Response.redirect(data.signedUrl) : missing();
    }
    return new Response(new Uint8Array(await readFile(`${localFiles}/${path}`)), {
      headers: {
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(info.name)}`,
        'Content-Type': 'application/octet-stream',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return missing();
  }
}
