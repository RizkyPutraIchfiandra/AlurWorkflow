import { useState } from 'react';
import { latest, code, statuses, money, type View } from '../lib/model';

export function Report({ view: v, open }: { view: View; open: (id: string) => void }) {
  const [from, setFrom] = useState(''),
    [to, setTo] = useState(''),
    [flow, setFlow] = useState(''),
    [status, setStatus] = useState('');
  const space = v.spaces.find((s) => s.id === v.me.space)!;
  const format = new Intl.DateTimeFormat('sv-SE', { timeZone: space.zone });
  const rows = v.requests
    .map((r) => {
      const version = v.versions.find((x) => x.num === r.version)!;
      const start = r.events.find((e) => e.action === 'Pengajuan dikirim');
      const hours =
        start && ['approved', 'rejected'].includes(r.status)
          ? (Date.parse(r.updated) - Date.parse(start.at)) / 3600000
          : null;
      return { r, version, day: format.format(new Date(r.updated)), hours };
    })
    .filter(
      ({ r, version, day }) =>
        (!flow || version.flow === flow) &&
        (!from || day >= from) &&
        (!to || day <= to) &&
        (!status || r.status === status),
    );
  const decided = rows.flatMap((x) => (x.hours === null ? [] : [x.hours]));
  const ids = new Set(rows.map((x) => x.r.id));
  const waits = new Map<number, number[]>();
  for (const d of v.durations)
    if (ids.has(d.request)) waits.set(d.step, [...(waits.get(d.step) ?? []), Number(d.hours)]);
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const slow = [...waits]
    .map(([step, values]) => ({ step, hours: mean(values) }))
    .sort((a, b) => b.hours - a.hours);
  const headers = [
    'Nomor',
    'Proses',
    'Judul',
    'Status',
    'Diperbarui',
    'Total (Rp)',
    'Jam hingga putusan',
  ];
  async function excel() {
    const { Workbook } = await import('exceljs');
    const book = new Workbook();
    const sheet = book.addWorksheet('Alur');
    sheet.addRow(headers);
    sheet.getRow(1).font = { bold: true };
    rows.forEach(({ r, version, day, hours }) =>
      sheet.addRow([
        code(r),
        version.config.name,
        r.data.title,
        statuses[r.status],
        day,
        version.config.billable ? r.data.amount : null,
        hours,
      ]),
    );
    sheet.columns.forEach((c) => {
      c.width = 24;
    });
    const url = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Alur.xlsx';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  return (
    <div className="report stack">
      <div className="panel inset row flex-wrap filters">
        <label>
          Diperbarui sejak
          <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          Sampai
          <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </label>
        <label>
          Proses
          <select value={flow} onChange={(e) => setFlow(e.target.value)}>
            <option value="">Semua proses</option>
            {latest(v).map((x) => (
              <option key={x.flow} value={x.flow}>
                {x.config.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Semua status</option>
            {Object.entries(statuses).map(([key, text]) => (
              <option key={key} value={key}>
                {text}
              </option>
            ))}
          </select>
        </label>
        <button className="primary" disabled={!rows.length} onClick={excel}>
          Unduh Excel
        </button>
        <button className="btn" onClick={() => window.print()}>
          Cetak / PDF
        </button>
      </div>
      <h2>
        {space.name} · {rows.length} pengajuan sesuai akses Anda
      </h2>
      <p>
        {from || 'Awal'} — {to || 'Kini'} · {space.zone}. Waktu rata-rata sampai putusan:{' '}
        {decided.length ? mean(decided).toFixed(1) + ' jam' : 'belum ada putusan'}.
      </p>
      {!rows.length ? (
        <section className="panel empty">
          <h2>Tidak ada pengajuan pada pilihan ini.</h2>
          <p>
            {v.requests.length
              ? 'Coba ubah periode, proses, atau status.'
              : 'Ringkasan akan tersedia setelah ada pengajuan.'}
          </p>
        </section>
      ) : (
        <>
          <div className="split">
            <section className="panel inset">
              <h2>Status pengajuan</h2>
              {Object.entries(statuses).map(([key, text]) => {
                const count = rows.filter((x) => x.r.status === key).length;
                return (
                  <div className="line between" key={key}>
                    {text}
                    <progress aria-label={text} max={rows.length || 1} value={count} />
                    <b>{count}</b>
                  </div>
                );
              })}
            </section>
            <section className="panel inset">
              <h2>Rata-rata waktu per tahap</h2>
              <p>Termasuk waktu tunggu tugas yang masih aktif.</p>
              {!slow.length && <p className="empty">Belum ada tugas.</p>}
              {slow.map(({ step, hours }) => (
                <div className="line between" key={step}>
                  Tahap {step + 1}
                  <progress
                    aria-label={`Tahap ${step + 1}`}
                    value={hours}
                    max={slow[0].hours || 1}
                  />
                  <b>{hours.toFixed(1)} jam</b>
                </div>
              ))}
              {slow.length > 0 && <p>Waktu terlama di tahap {slow[0].step + 1}.</p>}
            </section>
          </div>
          <div className="panel inset tablewrap">
            <table>
              <thead>
                <tr>
                  {headers.map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ r, day, version, hours }) => (
                  <tr key={r.id}>
                    <td>
                      <button onClick={() => open(r.id)}>{code(r)}</button>
                    </td>
                    <td>{version.config.name}</td>
                    <td>{r.data.title}</td>
                    <td>{statuses[r.status]}</td>
                    <td>{day}</td>
                    <td>{version.config.billable ? money(r.data.amount) : '—'}</td>
                    <td>{hours?.toFixed(1) ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
