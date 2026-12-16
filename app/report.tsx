import { useState } from 'react';
import { latest, code, statuses, money, type View } from '../lib/model';

function duration(hours: number) {
  if (hours < 1 / 60) return '< 1 menit';
  if (hours < 1) return `${Math.round(hours * 60)} menit`;
  return `${hours.toLocaleString('id-ID', { maximumFractionDigits: 1 })} jam`;
}
const shortDate = (value: string) => value.split('-').reverse().join('/');

export function Report({ view: v, open }: { view: View; open: (id: string) => void }) {
  const [from, setFrom] = useState(''),
    [to, setTo] = useState(''),
    [flow, setFlow] = useState(''),
    [status, setStatus] = useState('');
  const space = v.spaces.find((s) => s.id === v.me.space)!;
  const invalid = !!from && !!to && from > to;
  const period = from && to ? `${shortDate(from)} – ${shortDate(to)}`
    : from ? `Sejak ${shortDate(from)}`
    : to ? `Sampai ${shortDate(to)}` : 'Semua tanggal';
  const processes = latest(v);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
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
    'Durasi keputusan',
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
        hours === null ? null : hours / 24,
      ]),
    );
    sheet.columns.forEach((c) => {
      c.width = 24;
    });
    sheet.getColumn(7).numFmt = '[h]:mm:ss';
    sheet.getColumn(6).numFmt = '#,##0';
    sheet.getColumn(3).width = 46;
    for (const index of [2, 3]) sheet.getColumn(index).alignment = { wrapText: true };
    const url = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Alur.xlsx';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  return (
    <div className="report stack">
      <div className="panel inset filters">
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
            {processes.map((x) => (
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
        <button
          className="btn"
          disabled={!from && !to && !flow && !status}
          onClick={() => {
            setFrom('');
            setTo('');
            setStatus('');
            setFlow('');
            setError('');
          }}
        >
          Reset filter
        </button>
      </div>
      <div className="between flex-wrap">
        <div>
          <h2>{space.name}</h2>
          {!invalid && <p>Tanggal pembaruan: {period} · {space.zone}</p>}
          <p>{processes.find(p => p.flow === flow)?.config.name ?? 'Semua proses'} · {statuses[status as keyof typeof statuses] ?? 'Semua status'} · Akses {v.me.role}</p>
        </div>
        <div className="row flex-wrap exports">
          <button className="primary" disabled={!rows.length || exporting} onClick={async ()=>{
            setExporting(true);setError('');
            try {await excel();} catch {setError('Excel gagal dibuat. Coba unduh kembali.');} finally {setExporting(false);}
          }}>{exporting ? 'Menyiapkan…' : 'Unduh Excel'}</button>
          <button className="btn" disabled={!rows.length} onClick={() => window.print()}>Cetak / PDF</button>
        </div>
      </div>
      {error && <p role="alert" className="danger">{error}</p>}
      {invalid ? <p role="alert" className="danger">Tanggal akhir harus sama dengan atau setelah tanggal awal.</p> : !rows.length ? (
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
          <dl className="report-totals panel inset">
            <div><dt>Total pengajuan</dt><dd>{rows.length}</dd></div>
            <div><dt>Menunggu persetujuan</dt><dd>{rows.filter(x=>x.r.status === 'pending').length}</dd></div>
            <div><dt>Disetujui atau ditolak</dt><dd>{decided.length}</dd></div>
            <div><dt>Rata-rata hingga keputusan</dt><dd>{decided.length ? duration(mean(decided)) : 'Belum ada keputusan'}</dd></div>
          </dl>
          <div className="split">
            <section className="panel inset">
              <h2>Status pengajuan</h2>
              {Object.entries(statuses).map(([key, text]) => {
                const count = rows.filter((x) => x.r.status === key).length;
                return (
                  <div className="line report-bar" key={key}>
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
                <div className="line report-bar" key={step}>
                  Tahap {step + 1}
                  <progress
                    aria-label={`Tahap ${step + 1}`}
                    value={hours}
                    max={slow[0].hours || 1}
                  />
                  <b>{duration(hours)}</b>
                </div>
              ))}
              {slow.length > 1 && slow[0].hours > slow[1].hours && <p>Waktu terlama di tahap {slow[0].step + 1}.</p>}
            </section>
          </div>
          <div className="panel inset tablewrap">
            <table>
              <caption>Daftar pengajuan</caption>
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
                    <td data-label={headers[0]}>
                      <button onClick={() => open(r.id)}>{code(r)}</button>
                    </td>
                    <td data-label={headers[1]}>{version.config.name}</td>
                    <td data-label={headers[2]}>{r.data.title}</td>
                    <td data-label={headers[3]}>{statuses[r.status]}</td>
                    <td data-label={headers[4]}>{shortDate(day)}</td>
                    <td data-label={headers[5]}>{version.config.billable ? money(r.data.amount) : '—'}</td>
                    <td data-label={headers[6]}>{hours === null ? '—' : duration(hours)}</td>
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
