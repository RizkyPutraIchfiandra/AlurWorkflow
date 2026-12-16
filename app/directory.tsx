'use client';
import { useContext, useState, useTransition } from 'react';
import { Demo } from './demo-context';
import { useRouter } from 'next/navigation';
import { manage, previewInvitation, type Invitation } from './account-actions';
import { stages, type View, type Member } from '../lib/model';

function Action({
  op,
  view,
  button,
  children,
}: {
  op: string;
  view?: View;
  button: string;
  children: React.ReactNode;
}) {
  const [message, setMessage] = useState('');
  const [busy, start] = useTransition();
  const router = useRouter();
  const demo = useContext(Demo);
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        data.set('op', op);
        if (view) {
          data.set('actor', view.me.id);
          data.set('space', view.me.space);
        }
        start(async () => {
          setMessage('');
          const error = await (demo?.manage ?? manage)(data);
          setMessage(error || 'Tersimpan.');
          if (!error) {
            if (op === 'demo' || op === 'invite') form.reset();
            if (!demo) router.refresh();
          }
        });
      }}
    >
      {children}
      <button disabled={busy} className="primary">
        {button}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
function Zone({ value = 'Asia/Jakarta' }) {
  return (
    <label>
      Zona waktu
      <select name="zone" defaultValue={value}>
        {['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'].map((z) => (
          <option key={z}>{z}</option>
        ))}
      </select>
    </label>
  );
}
function Join({local}: {local: boolean}) {
  const [ticket, setTicket] = useState('');
  const [preview, setPreview] = useState<Invitation | null>(null);
  const [error, setError] = useState('');
  const [busy, start] = useTransition();
  return <div className="stack">
    <p>Gunakan email yang diundang Admin. Nama perusahaan yang sama tidak otomatis menyatukan ruang kerja.</p>
    <form className="stack" onSubmit={e => {
      e.preventDefault();
      start(async () => {
        setError('');
        try {
          const invite = await previewInvitation(ticket);
          setPreview(invite);
          if (!invite) setError('Undangan tidak tersedia. Periksa email, kode, masa berlaku atau keanggotaan Anda.');
        } catch { setError('Undangan belum dapat diperiksa. Coba lagi.'); }
      });
    }}>
      <label>{local ? 'Kode undangan' : 'ID ruang kerja'}
        <input required disabled={busy} value={ticket} onChange={e=>{setTicket(e.target.value.trim()); setPreview(null); setError('');}} />
      </label>
      {!preview && <button className="primary" disabled={busy}>Periksa undangan</button>}
      {error && <p role="alert" className="danger">{error}</p>}
    </form>
    {preview && <Action op="accept" button="Terima undangan">
      <input type="hidden" name="space" value={ticket} />
      <input type="hidden" name="preview" value={JSON.stringify(preview)} />
      <div className="invite-preview" role="status">
        <h3>{preview.company}</h3>
        <p>ID ruang kerja: {preview.space.slice(0,8)}</p>
        <p>Nama: {preview.name}</p><p>Peran: {preview.role}</p>
        {preview.supervisor && <p>Atasan langsung: {preview.supervisor}</p>}
        <p>Berlaku sampai {new Date(preview.expires).toLocaleString('id-ID')}</p>
      </div>
    </Action>}
  </div>;
}

export function Onboard({ local = false, simulated = false }: { local?: boolean; simulated?: boolean }) {
  return (
    <div className="stack">
      {!simulated && <details open>
        <summary>Gabung perusahaan</summary>
        <Join local={local} />
      </details>}
      <details>
      <summary>Daftarkan perusahaan baru</summary>
      <p>Anda akan menjadi Admin. Buat ruang kerja ini hanya jika perusahaan belum terdaftar.</p>
      <Action op="create" button="Buat ruang kerja">
        <label>
          Nama perusahaan
          <input name="name" maxLength={80} required />
        </label>
        <label>
          Nama admin
          <input name="owner" required maxLength={80} />
        </label>
        <Zone />
      </Action>
      </details>
    </div>
  );
}
export function Avatar({ person }: { person: string }) {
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

export function AccountSettings({ view: v, local, simulated }: { view: View; local: boolean; simulated: boolean }) {
  const space = v.spaces.find((s) => s.id === v.me.space)!;
  return (
    <div className="split">
      <section className="panel inset stack">
        <div className="row profile">
          <Avatar person={v.me.name} />
          <div>
            <h2>Profil saya</h2>
            <p>
              {v.me.role} · {space.name}
            </p>
            <p>ID ruang kerja: {space.id.slice(0,8)}</p>
            {v.me.supervisor && <p>Atasan langsung: {v.members.find(m => m.id === v.me.supervisor)?.name}</p>}
          </div>
        </div>
        <Action op="profile" view={v} button="Simpan profil">
          <label>
            Nama tampilan
            <input name="name" maxLength={80} defaultValue={v.me.name} required />
          </label>
          {!local && !simulated && (
            <label className="row">
              <input name="mail" type="checkbox" defaultChecked={v.me.mail} />
              Notifikasi email (cloud)
            </label>
          )}
        </Action>
        {v.me.role === 'Admin' && (
          <>
            <h2>Profil perusahaan</h2>
            <Action op="company" view={v} button="Simpan perusahaan">
              <label>
                Nama ruang kerja
                <input name="name" required defaultValue={space.name} maxLength={80} />
              </label>
              <Zone value={space.zone} />
            </Action>
          </>
        )}
      </section>
      <section className="panel inset">
        <Onboard local={local} simulated={simulated} />
      </section>
    </div>
  );
}
function Person({ v, m, demo }: { v: View; m?: Member; demo: boolean }) {
  const [role, change] = useState(m?.role ?? 'Pemohon');
  return (
    <Action
      view={v}
      op={m ? 'edit' : demo ? 'demo' : 'invite'}
      button={m ? 'Simpan anggota' : demo ? 'Tambah akun demo' : 'Buat undangan'}
    >
      {m ? (
        <>
          <input type="hidden" name="id" value={m.id} />
          <label className="row">
            <input type="checkbox" name="active" defaultChecked={m.active} />
            Aktif
          </label>
        </>
      ) : (
        !demo && (
          <label>
            Email
            <input name="email" required type="email" />
          </label>
        )
      )}
      <label>
        Nama anggota
        <input name="name" required defaultValue={m?.name} maxLength={80} />
      </label>
      <label>
        Peran
        <select name="role" value={role} onChange={(e) => change(e.target.value)}>
          {['Pemohon', ...stages, 'Finance', 'Admin'].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      {role === 'Pemohon' && (
        <label>
          Atasan langsung
          <select name="supervisor" defaultValue={m?.supervisor ?? ''} required>
            <option value="">Pilih supervisor</option>
            {v.members
              .filter((x) => x.role === 'Supervisor' && x.active && x.id !== m?.id)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
          </select>
        </label>
      )}
    </Action>
  );
}
export function Team({ view: v, demo }: { view: View; demo: boolean }) {
  const admin = v.me.role === 'Admin';
  return (
    <div className={admin ? 'split' : 'split team'}>
      <section className="panel inset stack">
        <h2>Direktori</h2>
        {v.members.map((m) => {
          const label = `${m.name} · ${m.role}${m.active ? '' : ' (nonaktif)'}`;
          return admin && m.id !== v.me.id ? (
            <details key={m.id}>
              <summary>{label}</summary>
              <Person v={v} demo={demo} m={m} />
            </details>
          ) : (
            <div className="row" key={m.id}>
              <Avatar person={m.name} />
              <span>
                {m.name}
                {!m.active && ' (nonaktif)'}
              </span>
              <p className="ml-auto">{m.role}</p>
            </div>
          );
        })}
      </section>
      {!admin && (
        <section className="empty">
          <h2>{v.spaces.find((s) => s.id === v.me.space)?.name}</h2>
          <p>{v.members.filter((m) => m.active).length} anggota aktif</p>
        </section>
      )}
      {admin && (
        <section className="panel inset stack">
          <h2>{demo ? 'Tambah anggota simulasi' : 'Undang anggota'}</h2>
          <Person v={v} demo={demo} />
          {!demo && <p>ID ruang kerja: {v.me.space.slice(0,8)}. Penerima dapat mencocokkan ID ini sebelum bergabung.</p>}
          {v.invites[0]?.code ? (
            <p>
              Bagikan setiap kode hanya kepada penerimanya. Kode berlaku tujuh hari untuk email yang
              tertera.
            </p>
          ) : (
            v.invites.length > 0 && (
              <>
                <p>
                  Bagikan ID ini kepada penerima. Penerima harus masuk ke akun dengan email yang
                  sama dalam tujuh hari.
                </p>
                <b>{v.me.space}</b>
              </>
            )
          )}
          {v.invites.map((i) => (
            <Action key={i.email} op="revoke" view={v} button="Cabut undangan">
              <input type="hidden" name="email" value={i.email} />
              <span>
                {i.email} · {i.role}
              </span>
              {i.code && (
                <label>
                  Kode undangan
                  <input readOnly value={i.code} onFocus={(e) => e.target.select()} />
                </label>
              )}
            </Action>
          ))}
        </section>
      )}
    </div>
  );
}
