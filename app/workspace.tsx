'use client';
import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  GitBranch,
  Inbox,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
  Search,
  UsersRound,
  X,
} from 'lucide-react';
import {
  code,
  date,
  money,
  statuses,
  stages,
  type Command,
  type Item,
  type View,
} from '../lib/model';
import { save, switchTo, logout } from './actions';
import { Builder, RequestForm } from './forms';

export type Send = (cmd: Command, files?: FormData) => void;
const screens = {
  queue: 'Kotak masuk',
  mine: 'Pengajuan saya',
  all: 'Pengajuan',
  summary: 'Ringkasan',
  notifications: 'Notifikasi',
  settings: 'Aturan pembelian',
  team: 'Anggota',
  form: 'Pengajuan pembelian',
};
type Screen = keyof typeof screens;
const name = (v: View, id: string | null) => v.members.find((m) => m.id === id)?.name ?? 'Sistem';
const overdue = (v: View, r: Item) => !!r.task && Date.parse(r.task.due) <= Date.parse(v.now);
function Avatar({ person }: { person: string }) {
  return (
    <span className="avatar" data-tint={person.charCodeAt(0) % 4} aria-hidden>
      {person
        .split(' ')
        .map((s) => s[0])
        .slice(0, 2)
        .join('')}
    </span>
  );
}
function Logo() {
  return (
    <div className="logo">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <path d="M3 26 14 5a2.3 2.3 0 0 1 4 0l11 21h-7l-6-12-6 12z" fill="currentColor" />
        <path d="M13 26l3-6 3 6z" fill="#2563eb" />
      </svg>
      Alur
    </div>
  );
}

type Connection = { url: string; key: string };
export default function Workspace({ view: v, realtime }: { view: View; realtime?: Connection }) {
  const { me, requests, notices, versions } = v;
  const requester = me.role === 'Pemohon',
    admin = me.role === 'Admin';
  const home = requester ? 'mine' : stages.includes(me.role) ? 'queue' : 'all';
  const [screen, setScreen] = useState<Screen>(home);
  const [selected, select] = useState('');
  const [menu, setMenu] = useState(false);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [pending, start] = useTransition();
  const router = useRouter();
  const active = requests.filter((r) => r.task?.assignee === me.id);
  const queue = screen === 'queue';
  const pool = queue
    ? active.slice().sort((a, b) => Date.parse(a.task!.due) - Date.parse(b.task!.due))
    : requests;
  const rows = pool.filter(
    (r) =>
      (!filter || r.status === filter || (filter === 'late' && overdue(v, r))) &&
      `${code(r)} ${r.data.title} ${name(v, r.owner)}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const item = rows.find((r) => r.id === selected) ?? rows[0];
  const editing = requests.find((r) => r.id === selected);
  const unread = notices.filter((n) => !n.seen).length;
  const late = pool.filter((r) => overdue(v, r)).length;
  const list = screen === 'mine' || queue || screen === 'all';
  const url = realtime?.url,
    publicKey = realtime?.key;
  useEffect(() => {
    if (!url || !publicKey) return;
    let cancelled = false;
    let close: (() => void) | undefined;
    async function listen(endpoint: string, key: string) {
      const { createBrowserClient } = await import('@supabase/ssr');
      const db = createBrowserClient(endpoint, key);
      await db.realtime.setAuth();
      if (cancelled) return;
      const channel = db
        .channel(`alur:${me.id}`, { config: { private: true } })
        .on('broadcast', { event: 'refresh' }, () => router.refresh())
        .subscribe();
      close = () => {
        void db.removeChannel(channel);
      };
    }
    void listen(url, publicKey).catch(() =>
      console.warn('Realtime tidak tersedia. Pembaruan berkala tetap aktif.'),
    );
    return () => {
      cancelled = true;
      close?.();
    };
  }, [url, publicKey, me.id, router]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 60000);
    return () => clearInterval(timer);
  }, [router]);
  function go(page: Screen, id = '') {
    setScreen(page);
    select(id);
    setFilter('');
    setQuery('');
    setError('');
    setFeedback('');
    setMenu(false);
  }
  const send: Send = (cmd, files) =>
    start(async () => {
      setError('');
      setFeedback('');
      try {
        const failure = await save(me.id, me.space, cmd, files);
        if (failure) {
          setError(failure);
          return;
        }
        if (cmd.op === 'submit' || cmd.op === 'draft') go('mine', cmd.id);
        else if (cmd.op !== 'read' && cmd.op !== 'publish') select('');
        setFeedback(
          {
            approve: 'Persetujuan tercatat.',
            reject: 'Pengajuan ditolak.',
            revise: 'Permintaan revisi dikirim.',
            reassign: 'Tugas dialihkan.',
            submit: 'Pengajuan dikirim.',
            draft: 'Draf disimpan.',
            cancel: 'Pengajuan dibatalkan.',
            publish: 'Versi baru diterbitkan.',
            read: '',
          }[cmd.op],
        );
        router.refresh();
      } catch {
        setError('Tidak dapat terhubung. Muat ulang untuk memeriksa status terakhir.');
      }
    });
  const nav = (page: Screen, icon: React.ReactNode, count = 0) => (
    <button aria-current={page === screen ? 'page' : undefined} onClick={() => go(page)}>
      {icon}
      {screens[page]}
      {count > 0 && <span className="count">{count}</span>}
    </button>
  );
  return (
    <div className="shell">
      <div className="mobile">
        <Logo />
        <button aria-label="Buka navigasi" onClick={() => setMenu(true)}>
          <Menu />
        </button>
      </div>
      <aside className={menu ? 'open' : ''}>
        <div className="between">
          <Logo />
          <button className="back" aria-label="Tutup navigasi" onClick={() => setMenu(false)}>
            <X />
          </button>
        </div>
        <div className="switch">
          <Building2 size={17} />
          <select
            aria-label="Workspace"
            value={me.space}
            onChange={(e) => start(() => switchTo('space', e.target.value))}
          >
            {v.spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </div>
        <nav>
          <small>Ruang kerja</small>
          {home === 'queue' && nav('queue', <Inbox />, active.length)}
          {nav(requester ? 'mine' : 'all', <FileText />)}
          {nav('notifications', <Bell />, unread)}
          {nav('summary', <LayoutDashboard />)}
          <small>Perusahaan</small>
          {nav('settings', <GitBranch />)}
          {nav('team', <UsersRound />)}
        </nav>
        <div className="account">
          {!realtime ? (
            <label>
              Akun demo
              <select
                value={me.id}
                onChange={(e) => start(() => switchTo('actor', e.target.value))}
              >
                {v.members
                  .filter((m) => m.active)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.role} · {m.name}
                    </option>
                  ))}
              </select>
            </label>
          ) : (
            <form action={logout}>
              <button className="btn">Keluar</button>
            </form>
          )}
          <div className="row">
            <Avatar person={me.name} />
            <div>
              {me.name}
              <small>{me.role}</small>
            </div>
          </div>
        </div>
      </aside>
      <main aria-busy={pending}>
        <header className="between">
          <div>
            <h1>{screens[screen]}</h1>
            {list && (
              <p>
                {queue
                  ? `${active.length} tugas menunggu keputusan Anda`
                  : `${requests.length} pengajuan yang dapat Anda lihat`}
                {late > 0 && <span className="danger"> · {late} terlambat</span>}
              </p>
            )}
          </div>
          <div className="row">
            {requester && list && versions.length > 0 && (
              <button className="primary" onClick={() => go('form')}>
                <Plus size={16} />
                Pengajuan baru
              </button>
            )}
            <button
              className="btn"
              aria-label="Muat ulang"
              title="Muat ulang"
              disabled={pending}
              onClick={() => {
                setError('');
                start(() => router.refresh());
              }}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>
        {error && (
          <p role="alert" className="message danger">
            {error}
          </p>
        )}
        {(feedback || pending) && (
          <p role="status" className="message">
            {pending ? 'Memproses…' : feedback}
          </p>
        )}
        {list && (
          <div className={`split ${selected && item ? 'showDetail' : ''}`}>
            <section className="panel queue">
              <div className="tools">
                <div className="search">
                  <Search size={16} />
                  <input
                    type="search"
                    placeholder="Cari pengajuan"
                    aria-label="Cari pengajuan"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      select('');
                    }}
                  />
                </div>
                <select
                  aria-label="Filter status"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    select('');
                  }}
                >
                  <option value="">Semua</option>
                  <option value="late">Terlambat</option>
                  {!queue &&
                    Object.entries(statuses).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                </select>
              </div>
              {rows.map((r) => (
                <button
                  key={r.id}
                  className="record"
                  aria-pressed={r.id === item?.id}
                  onClick={() => {
                    select(r.id);
                    setFeedback('');
                    setError('');
                  }}
                >
                  <span className="between">
                    <small>{code(r)}</small>
                    <small className={overdue(v, r) ? 'danger' : ''}>
                      {queue && r.task ? (
                        <>
                          <Clock3 size={13} />
                          {overdue(v, r) ? 'Terlambat · ' : ''}
                          {date(v, r.task.due)}
                        </>
                      ) : (
                        statuses[r.status]
                      )}
                    </small>
                  </span>
                  <strong>{r.data.title}</strong>
                  <span className="between">
                    <span>{name(v, r.owner)}</span>
                    <b>{money(r.data.amount)}</b>
                  </span>
                </button>
              ))}
              {!rows.length && (
                <p className="empty">
                  {query || filter
                    ? 'Tidak ada hasil yang cocok.'
                    : queue
                      ? 'Semua tugas sudah ditangani.'
                      : 'Belum ada pengajuan.'}
                </p>
              )}
            </section>
            {item && (
              <Detail
                key={item.id + item.rev}
                {...{ v, item, send, pending }}
                back={() => select('')}
                edit={() => go('form', item.id)}
              />
            )}
          </div>
        )}
        {screen === 'form' && requester && (
          <RequestForm
            view={v}
            item={editing}
            send={send}
            pending={pending}
            cancel={() => go('mine', selected)}
          />
        )}
        {screen === 'settings' && (
          <Builder key={versions[0]?.num} view={v} admin={admin} send={send} pending={pending} />
        )}
        {screen === 'notifications' && (
          <section className="panel inset">
            <div className="between">
              <h2>{unread} belum dibaca</h2>
              <button
                className="btn"
                disabled={!unread || pending}
                onClick={() => send({ op: 'read' })}
              >
                Tandai semua dibaca
              </button>
            </div>
            {notices.map((n) => {
              const r = requests.find((x) => x.id === n.request);
              return (
                <button
                  key={n.id}
                  className="line between"
                  onClick={() => {
                    if (r) go(requester ? 'mine' : 'all', r.id);
                    if (!n.seen) send({ op: 'read', id: n.id });
                  }}
                >
                  <span className={n.seen ? '' : 'font-semibold'}>
                    {n.message}
                    <small>
                      {r ? `${code(r)} · ${r.data.title}` : 'Tugas tidak lagi tersedia'}
                    </small>
                  </span>
                  <small>{date(v, n.at)}</small>
                </button>
              );
            })}
            {!notices.length && <p className="empty">Belum ada pemberitahuan.</p>}
          </section>
        )}
        {screen === 'team' && (
          <section className="panel inset">
            {v.members.map((m) => (
              <div key={m.id} className="line between">
                <div className="row">
                  <Avatar person={m.name} />
                  {m.name}
                </div>
                <span>
                  {m.role}
                  {!m.active ? ' (nonaktif)' : ''}
                </span>
              </div>
            ))}
          </section>
        )}
        {screen === 'summary' && (
          <section className="panel inset">
            <h2>Pengajuan berdasarkan status</h2>
            <p>
              {requests.length} pengajuan sesuai akses Anda, {late} tugas terlambat.
            </p>
            {Object.entries(statuses).map(([id, label]) => {
              const count = requests.filter((r) => r.status === id).length;
              return (
                <button
                  className="line between"
                  key={id}
                  onClick={() => {
                    go(requester ? 'mine' : 'all');
                    setFilter(id);
                  }}
                >
                  <span>{label}</span>
                  <progress max={requests.length || 1} value={count} />
                  <b>{count}</b>
                </button>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

function Detail({
  v,
  item: r,
  send,
  pending,
  back,
  edit,
}: {
  v: View;
  item: Item;
  send: Send;
  pending: boolean;
  back: () => void;
  edit: () => void;
}) {
  const [note, setNote] = useState('');
  const [target, setTarget] = useState('');
  const { data, task } = r;
  const cfg = v.versions.find((ver) => ver.num === r.version)!.config;
  const steps = stages.slice(0, data.amount > cfg.limit ? 3 : 2);
  const active = task?.assignee === v.me.id;
  const owner = v.me.id === r.owner && ['pending', 'revision', 'draft'].includes(r.status);
  const admin = v.me.role === 'Admin' && task;
  const decide = (op: 'approve' | 'reject' | 'revise' | 'cancel' | 'reassign') => {
    if (op === 'cancel' && !confirm(`Batalkan ${code(r)}?`)) return;
    send({ op, id: r.id, rev: r.rev, note, target: target || undefined });
  };
  return (
    <article className="panel detail">
      <button className="back row" onClick={back}>
        <ArrowLeft size={16} />
        Daftar pengajuan
      </button>
      <div className="between">
        <small>
          {code(r)} · Pembelian · v{r.version}
        </small>
        <span className={`badge ${r.status}`}>{statuses[r.status]}</span>
      </div>
      <h2>{data.title}</h2>
      <div className="row">
        <Avatar person={name(v, r.owner)} />
        {name(v, r.owner)}
        <small> · {date(v, r.updated)}</small>
      </div>
      <div className="facts">
        <div>
          <small>Estimasi total</small>
          <strong>{money(data.amount)}</strong>
        </div>
        <div>
          <small>Jumlah</small>
          {data.quantity} unit
        </div>
        {cfg.fields.map((field, i) => (
          <div key={i}>
            <small>{field.label}</small>
            {data.extra[i] || '—'}
          </div>
        ))}
      </div>
      <h3>Alasan pembelian</h3>
      <p>{data.reason || '—'}</p>
      {data.files.map((f) => (
        <a key={f.id} href={`/files/${r.id}/${f.id}`}>
          {f.name}
        </a>
      ))}
      <h3>Alur persetujuan</h3>
      <ol className="track">
        {[...steps, 'Finance'].map((s, i) => {
          const done = r.status === 'approved' || (task && task.step > i);
          return (
            <li key={s} className={done ? 'done' : task?.step === i ? 'current' : ''}>
              <span>{done ? <Check size={14} /> : i + 1}</span>
              {s}
            </li>
          );
        })}
      </ol>
      {task && (
        <p className={overdue(v, r) ? 'danger' : ''}>
          {name(v, task.assignee)} · {overdue(v, r) ? 'Terlambat sejak' : 'Tenggat'}{' '}
          {date(v, task.due)}
        </p>
      )}
      {(active || admin) && (
        <div className="decide">
          {admin && (
            <label>
              Alihkan kepada
              <select value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">Pilih penyetuju</option>
                {v.members
                  .filter(
                    (m) =>
                      m.active &&
                      stages.includes(m.role) &&
                      m.id !== task.assignee &&
                      m.id !== r.owner,
                  )
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <label>
            Catatan
            <textarea
              rows={2}
              placeholder={admin ? 'Alasan pengalihan' : 'Wajib untuk penolakan atau revisi'}
              value={note}
              maxLength={1000}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <div className="row flex-wrap justify-end">
            {admin ? (
              <button
                className="primary"
                disabled={!target || !note.trim() || pending}
                onClick={() => decide('reassign')}
              >
                Alihkan tugas
              </button>
            ) : (
              <>
                <button
                  className="btn danger"
                  disabled={!note.trim() || pending}
                  onClick={() => decide('reject')}
                >
                  Tolak
                </button>
                <button
                  className="btn"
                  disabled={!note.trim() || pending}
                  onClick={() => decide('revise')}
                >
                  Minta revisi
                </button>
                <button className="primary" disabled={pending} onClick={() => decide('approve')}>
                  <Check size={16} />
                  Setujui
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {owner && (
        <div className="row my-5 flex-wrap">
          <button className="btn danger" disabled={pending} onClick={() => decide('cancel')}>
            Batalkan pengajuan
          </button>
          {!task && (
            <button className="primary" onClick={edit}>
              Ubah pengajuan
            </button>
          )}
        </div>
      )}
      <h3>Riwayat aktivitas</h3>
      {r.events.map((e) => (
        <div className="event" key={e.id}>
          <div className="between">
            <b>{e.action}</b>
            <small>{date(v, e.at)}</small>
          </div>
          <p>
            {name(v, e.actor)}
            {e.note && ' · ' + e.note}
          </p>
          {e.snapshot && (
            <details>
              <summary>Data saat itu</summary>
              {e.snapshot.title} · {e.snapshot.quantity} unit · {money(e.snapshot.amount)}
              <p>{e.snapshot.reason}</p>
              {e.snapshot.extra.join(' · ')}
              {e.snapshot.files.map((f) => (
                <a key={f.id} href={`/files/${r.id}/${f.id}`}>
                  {f.name}
                </a>
              ))}
            </details>
          )}
        </div>
      ))}
    </article>
  );
}
