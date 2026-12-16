'use client';
import { useContext, useEffect, useRef, useState, useTransition } from 'react';
import { Demo } from './demo-context';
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
  route,
  edition,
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
import { AccountSettings, Avatar, Team } from './directory';
import { Report } from './report';
import Link from 'next/link';
import Image from 'next/image';

export type Send = (cmd: Command, files?: FormData) => void;
const screens = {
  queue: 'Kotak masuk',
  mine: 'Pengajuan saya',
  all: 'Pengajuan',
  summary: 'Ringkasan',
  notifications: 'Notifikasi',
  settings: 'Desain alur',
  account: 'Pengaturan',
  team: 'Anggota',
  form: 'Formulir pengajuan',
};
type Screen = keyof typeof screens;
const slugs: Record<Screen,string> = {
  queue: 'kotak-masuk', mine: 'pengajuan-saya', all: 'pengajuan', summary: 'ringkasan',
  notifications: 'notifikasi', settings: 'desain-alur', account: 'pengaturan', team: 'anggota', form: 'pengajuan-baru',
};
const name = (v: View, id: string | null) => v.members.find((m) => m.id === id)?.name ?? 'Sistem';
const overdue = (v: View, r: Item) => !!r.task && Date.parse(r.task.due) <= Date.parse(v.now);
function Logo() {
  return (
    <div className="logo">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <path d="M3 26 14 5a2.3 2.3 0 0 1 4 0l11 21h-7l-6-12-6 12z" fill="currentColor" />
        <path d="M13 26l3-6 3 6z" fill="var(--blue)" />
      </svg>
      Alur
    </div>
  );
}

type Connection = { url: string; key: string };
export default function Workspace({
  view: v,
  realtime,
  local = false,
}: {
  view: View;
  realtime?: Connection;
  local?: boolean;
}) {
  const simulated = !local && !realtime;
  const { me, requests, notices, versions } = v;
  const requester = me.role === 'Pemohon',
    admin = me.role === 'Admin';
  const home = requester ? 'mine' : stages.includes(me.role) ? 'queue' : 'all';
  const [screen, setScreen] = useState<Screen>(home);
  const [selected, select] = useState('');
  const [menu, setMenu] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    const trigger = menuTrigger.current;
    const desktop = window.matchMedia('(min-width: 1101px)');
    const dismiss = () => setMenu(false);
    menuClose.current?.focus();
    desktop.addEventListener('change', dismiss);
    return () => {
      desktop.removeEventListener('change', dismiss);
      trigger?.focus({ preventScroll: true });
    };
  }, [menu]);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [pending, start] = useTransition();
  const router = useRouter();
  const demo = useContext(Demo);
  const change = demo?.switchTo ?? switchTo;
  const active = requests.filter((r) => r.task?.assignee === me.id);
  const queue = screen === 'queue';
  const pool = queue
    ? active.slice().sort((a, b) => Date.parse(a.task!.due) - Date.parse(b.task!.due))
    : requests;
  const rows = pool.filter(
    (r) =>
      (!filter || r.status === filter || (filter === 'late' && overdue(v, r))) &&
      `${code(r)} ${r.data.title} ${name(v, r.owner)} ${versions.find((x) => x.num === r.version)?.config.name}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const item = selected ? rows.find((r) => r.id === selected) : rows[0];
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
    function refresh() {
      if (document.hidden || pending) return;
      if (demo) void demo.refresh();
      else router.refresh();
    }
    const timer = setInterval(refresh, local ? 4000 : 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [demo, router, local, pending]);
  const root = demo ? '/dashboard' : '/ruang-kerja';
  function display(page: Screen, id = '') {
    setScreen(page);
    select(id);
    setFilter('');
    setQuery('');
    setError('');
    setFeedback('');
    setMenu(false);
  }
  useEffect(() => {
    function restore() {
      const path = location.pathname;
      const page = (Object.keys(slugs) as Screen[]).find(k => `${root}/${slugs[k]}` === path);
      const allowed = page && (page !== 'queue' || home === 'queue') &&
        (!['mine','form'].includes(page) || requester) && (page !== 'all' || !requester);
      display(allowed ? page : home);
      if (page && !allowed) history.replaceState(null, '', `${root}/${slugs[home]}`);
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [root, home, requester]);
  function go(page: Screen, id = '') {
    const path = `${root}/${slugs[page]}`;
    if (location.pathname !== path) history.pushState(null, '', path);
    display(page,id);
    window.scrollTo(0, 0);
  }
  function switchView(kind: 'actor'|'space', id: string) {
    if (demo) history.replaceState(null, '', root);
    start(() => change(kind,id));
  }
  const send: Send = (cmd, files) =>
    start(async () => {
      setError('');
      setFeedback('');
      try {
        const failure = demo
          ? await demo.save(cmd, files)
          : await save(me.id, me.space, cmd, files);
        if (failure) {
          setError(failure);
          return;
        }
        if (cmd.op === 'submit' || cmd.op === 'draft') go('mine', cmd.id);
        else if (cmd.op !== 'read' && cmd.op !== 'publish' && queue) select('');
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
        if (!demo) router.refresh();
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
      <div className="mobile" inert={menu}>
        <Logo />
        <button ref={menuTrigger} aria-label="Buka navigasi" aria-controls="workspace-menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <Menu />
        </button>
      </div>
      <aside
        id="workspace-menu"
        className={menu ? 'open' : ''}
        aria-label="Navigasi ruang kerja"
        onKeyDown={(e) => {
          if (menu && e.key === 'Escape' && !e.defaultPrevented) setMenu(false);
        }}
      >
        <div className="between">
          <Logo />
          <button ref={menuClose} className="back" aria-label="Tutup navigasi" onClick={() => setMenu(false)}>
            <X />
          </button>
        </div>
        <div className="switch">
          <Building2 size={17} />
          <select
            aria-label="Workspace"
            value={me.space}
            disabled={pending}
            onChange={(e) => switchView('space', e.target.value)}
          >
            {v.spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}{v.spaces.some(other => other.id !== s.id && other.name === s.name) && ` · ${s.id.slice(0,8)}`}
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
          {nav('account', <Building2 />)}
          <Link href="/kenalan" className="about-link">
            Kenali Alur ↗
          </Link>
        </nav>
        <div className="skyline" aria-hidden="true" />
        <div className="account">
          {simulated ? (
            <label>
              Akun demo
              <select disabled={pending} value={me.id} onChange={(e) => switchView('actor', e.target.value)}>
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
      <main aria-busy={pending} inert={menu}>
        {demo && (
          <p className="demo-note">
            <b>Dashboard demo</b> · Ganti peran lewat menu Akun demo. Data dan lampiran hanya di tab
            ini, kembali ke awal saat halaman dimuat ulang. Gunakan data fiktif.
          </p>
        )}
        <header className={`between ${list ? 'inbox-banner' : ''}`}>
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
            {list && (
              <Image className="flight" src="/pesawat.svg" alt="" width={155} height={115} />
            )}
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
                start(() => (demo ? demo.refresh() : router.refresh()));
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
              {selected && !item && <p className="message" role="status">Pengajuan ini tidak lagi ada di daftar. Pilih pengajuan lain.</p>}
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
                    <b>
                      {r.data.amount
                        ? money(r.data.amount)
                        : versions.find((x) => x.num === r.version)?.config.name}
                    </b>
                  </span>
                </button>
              ))}
              {!rows.length && (
                <div className="empty">
                  {query || filter ? (
                    <>
                      <h2>Tidak ada hasil yang cocok.</h2>
                      <button className="btn" onClick={() => go(screen)}>
                        Hapus pencarian dan filter
                      </button>
                    </>
                  ) : queue ? (
                    <>
                      <h2>Semua tugas sudah ditangani.</h2>
                      <p>Tugas baru akan muncul di sini saat giliran Anda meninjau.</p>
                    </>
                  ) : (
                    <>
                      <h2>Belum ada pengajuan.</h2>
                      <p>
                        {requester && versions.length > 0
                          ? 'Pilih “Pengajuan baru” untuk mengisi formulir pertama Anda.'
                          : 'Pengajuan yang dapat Anda lihat akan muncul di sini.'}
                      </p>
                    </>
                  )}
                </div>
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
        {screen === 'form' && requester && versions.length === 0 && (
          <p className="message" role="status">Belum ada proses. Minta Admin menerbitkan alur terlebih dahulu.</p>
        )}
        {screen === 'form' && requester && versions.length > 0 && (
          <RequestForm
            view={v}
            item={editing}
            send={send}
            pending={pending}
            cancel={() => go('mine', selected)}
          />
        )}
        {screen === 'settings' && <Builder view={v} admin={admin} send={send} pending={pending} />}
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
                  disabled={!r && n.seen}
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
            {!notices.length && (
              <div className="empty">
                <h2>Belum ada pemberitahuan.</h2>
                <p>Kabar tentang tugas dan pengajuan Anda akan muncul di sini.</p>
              </div>
            )}
          </section>
        )}
        {screen === 'account' && <AccountSettings view={v} local={local} simulated={simulated} />}
        {screen === 'team' && <Team view={v} demo={simulated} />}
        {screen === 'summary' && (
          <Report
            view={v}
            open={(id) => {
              go(requester ? 'mine' : 'all', id);
            }}
          />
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
  const demo = useContext(Demo);
  const attachment = (f: Item['data']['files'][number]) => (
    <a
      key={f.id}
      href={demo ? demo.files.get(f.id) : `/files/${r.id}/${f.id}`}
      download={demo ? f.name : undefined}
    >
      {f.name}
    </a>
  );
  const [target, setTarget] = useState('');
  const { data, task } = r;
  const version = v.versions.find((ver) => ver.num === r.version)!;
  const cfg = version.config;
  const steps = route(v, cfg, data.amount);
  const notified = r.events.some((event) => event.action === 'Finance diberi tahu');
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
          {code(r)} · {cfg.name} · v{edition(v, version)}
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
        {cfg.billable && (
          <div>
            <small>Estimasi total</small>
            <strong>{money(data.amount)}</strong>
          </div>
        )}
        {cfg.billable && version.flow === 'purchase' && (
          <div>
            <small>Jumlah</small>
            {data.quantity} unit
          </div>
        )}
        {cfg.fields.map((field, i) => (
          <div key={i}>
            <small>{field.label}</small>
            {data.extra[i] || '—'}
          </div>
        ))}
      </div>
      <h3>Alasan pengajuan</h3>
      <p>{data.reason || '—'}</p>
      {data.files.map(attachment)}
      <h3>Alur persetujuan</h3>
      <ol className="track">
        {steps.map((s, i) => {
          const done = r.status === 'approved' || (task && task.step > i);
          return (
            <li key={i} aria-current={task?.step === i ? 'step' : undefined} className={done ? 'done' : task?.step === i ? 'current' : ''}>
              <span>{done ? <Check size={14} aria-label="Disetujui" /> : i + 1}</span>
              {task?.step === i ? v.members.find(m=>m.id === task.assignee)?.role ?? s : s}
            </li>
          );
        })}
      </ol>
      {cfg.finance && (
        <p className="row finance-notice">
          <Bell size={16} />
          {notified ? 'Notifikasi untuk Finance sudah tercatat.'
            : ['rejected', 'cancelled', 'approved'].includes(r.status)
              ? 'Tidak ada notifikasi untuk Finance dalam riwayat.'
              : 'Finance menerima notifikasi setelah persetujuan akhir.'}
        </p>
      )}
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
              {e.snapshot.title} {cfg.billable && money(e.snapshot.amount)}
              <p>{e.snapshot.reason}</p>
              {e.snapshot.extra.join(' · ')}
              {e.snapshot.files.map(attachment)}
            </details>
          )}
        </div>
      ))}
    </article>
  );
}
