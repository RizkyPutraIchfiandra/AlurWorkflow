'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { key, localCall, localDirectory, prepareDemo } from '../../lib/demo';
import { command, type Command, type View } from '../../lib/model';
import { prepareFiles } from '../../lib/uploads';
import { Demo } from '../demo-context';
import Workspace from '../workspace';

async function open(scripts: string[]) {
  const entry = '/pglite/index.js';
  const { PGlite }: typeof import('@electric-sql/pglite') = await import(
    /* webpackIgnore: true */ entry
  );
  const pg = await prepareDemo(new PGlite(), scripts);
  return { pg, view: await localCall(pg, key(2), key(101)), files: new Map<string, string>() };
}

// One in-memory database per browser document, including client-side trips to the tour.
let session: ReturnType<typeof open> | undefined;

function message(error: unknown) {
  if (error instanceof Error && 'code' in error && error.code === 'P0001') return error.message;
  return 'Perubahan gagal. Periksa isian dan coba lagi.';
}

export default function Dashboard({ scripts }: { scripts: string[] }) {
  const [db, setDb] = useState<Awaited<ReturnType<typeof open>>>();
  const [failure, setFailure] = useState('');
  useEffect(() => {
    let active = true;
    session ??= open(scripts);
    session
      .then((value) => {
        if (active) setDb({ ...value });
      })
      .catch((error) => {
        console.error('Dashboard demo:', error);
        if (active) setFailure('Dashboard belum bisa dimuat. Periksa koneksi lalu coba lagi.');
      });
    return () => {
      active = false;
    };
  }, [scripts]);

  if (!db)
    return (
      <main className="panel login stack">
        <Image src="/kurir.svg" width={200} height={122} alt="" />
        <h1>Dashboard demo</h1>
        <p role="status">{failure || 'Menyiapkan kotak masuk dan akun contoh di browser…'}</p>
        {failure && (
          <button className="primary" onClick={() => location.reload()}>
            Coba lagi
          </button>
        )}
        <Link href="/kenalan">Kembali ke tur</Link>
      </main>
    );

  const { pg, view, files } = db;
  const { me } = view;
  async function show(next: View) {
    const current = await session!;
    current.view = next;
    setDb({ ...current });
    setFailure('');
  }
  async function load(actor = me.id, space = me.space) {
    try {
      await show(await localCall(pg, actor, space));
    } catch {
      setFailure('Gagal membuka akun atau ruang kerja demo. Coba muat ulang.');
    }
  }
  async function save(input: Command, form = new FormData()) {
    const parsed = command.safeParse(input);
    if (!parsed.success) return 'Periksa kolom formulir, angka dan pilihan yang diisi.';
    const cmd = parsed.data;
    try {
      const batch = [];
      if (cmd.op === 'submit' || cmd.op === 'draft') {
        const result = await prepareFiles(view, cmd, form);
        if (typeof result === 'string') return result;
        cmd.data.files = result.files;
        batch.push(...result.batch);
      }
      const next = await localCall(pg, me.id, me.space, cmd);
      for (const { id, file } of batch) files.set(id, URL.createObjectURL(file));
      await show(next);
      return '';
    } catch (error) {
      return message(error);
    }
  }
  async function manage(form: FormData) {
    const { actor, space, ...cmd } = Object.fromEntries(form);
    if (cmd.op === 'accept') return 'Undangan email hanya tersedia di ruang kerja cloud.';
    if (cmd.op !== 'create' && (actor !== me.id || space !== me.space)) return 'Akun berubah.';
    try {
      const id = await localDirectory(pg, me.id, space ? String(space) : null, {
        ...cmd,
        active: cmd.op !== 'edit' || cmd.active === 'on',
        mail: cmd.mail === 'on',
      });
      await load(me.id, id);
      return '';
    } catch (error) {
      return message(error);
    }
  }
  return (
    <Demo.Provider
      value={{
        save,
        manage,
        files,
        refresh: () => load(),
        switchTo: (kind, id) => (kind === 'actor' ? load(id) : load(me.id, id)),
      }}
    >
      {failure && (
        <p role="alert" className="message danger">
          {failure}
        </p>
      )}
      <Workspace key={me.space + me.id} view={view} />
    </Demo.Provider>
  );
}
