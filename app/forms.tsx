import { useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Bell, Plus, Trash2 } from 'lucide-react';
import {
  attachmentLimit,
  latest,
  route,
  edition,
  date,
  fieldTypes,
  money,
  stages,
  type Item,
  type Version,
  type View,
} from '../lib/model';
import type { Send } from './workspace';

type Props = { view: View; send: Send; pending: boolean };
type Config = Version['config'];

function FinanceNotice() {
  return (
    <p className="row finance-notice">
      <Bell size={16} />Finance menerima notifikasi setelah persetujuan akhir.
    </p>
  );
}

function Field({
  field,
  index,
  value,
}: {
  field: Config['fields'][number];
  index: number;
  value?: string;
}) {
  const props = { name: `extra${index}`, required: field.required, defaultValue: value ?? '' };
  const label = field.label + (field.required ? ' *' : '');
  const options = field.options
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (field.type === 'radio')
    return (
      <fieldset>
        <legend>{label}</legend>
        {options.map((o, i) => (
          <label className="row" key={i}>
            <input
              type="radio"
              name={props.name}
              value={o}
              required={props.required}
              defaultChecked={value === o}
            />
            {o}
          </label>
        ))}
      </fieldset>
    );
  if (field.type === 'checkbox')
    return (
      <label className="row">
        <input
          type="checkbox"
          name={props.name}
          value="Ya"
          required={props.required}
          defaultChecked={value === 'Ya'}
        />
        {label}
      </label>
    );
  return (
    <label>
      {label}
      {field.type === 'select' ? (
        <select {...props}>
          <option value="">Pilih…</option>
          {options.map((o, i) => (
            <option key={i}>{o}</option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea {...props} maxLength={1000} />
      ) : (
        <input
          {...props}
          type={field.type === 'currency' ? 'number' : field.type}
          maxLength={1000}
          min={field.type === 'date' ? undefined : 0}
        />
      )}
    </label>
  );
}

export function RequestForm(props: Props & { item?: Item; cancel: () => void }) {
  const list = latest(props.view);
  const [flow, choose] = useState(list[0].flow);
  const version = props.item
    ? props.view.versions.find((v) => v.num === props.item?.version)!
    : list.find((v) => v.flow === flow)!;
  return (
    <div className="stack request">
      {!props.item && (
        <label className="panel inset">
          Jenis pengajuan
          <select value={flow} onChange={(e) => choose(e.target.value)}>
            {list.map((v) => (
              <option key={v.flow} value={v.flow}>
                {v.config.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <Entry {...props} key={version.num} version={version} />
    </div>
  );
}
function Entry({
  version,
  view,
  item,
  send,
  pending,
  cancel,
}: Props & { item?: Item; cancel: () => void; version: Version }) {
  const purchase = version.flow === 'purchase';
  const [amount, setAmount] = useState(item?.data.amount || '');
  const [keep, setKeep] = useState(item?.data.files ?? []);
  const [warning, setWarning] = useState('');
  const { config } = version;
  const path = route(view, config, Number(amount));
  const oldDraft =
    item?.status === 'draft' &&
    version.num !== view.versions.find((v) => v.flow === version.flow)?.num;
  return (
    <form
      className="entry"
      onSubmit={(e) => {
        e.preventDefault();
        const input = new FormData(e.currentTarget);
        const op =
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'draft'
            ? 'draft'
            : 'submit';
        const title = String(input.get('title')).trim();
        if (!title) {
          setWarning(
            purchase ? 'Isi nama barang terlebih dahulu.' : 'Isi judul pengajuan terlebih dahulu.',
          );
          return;
        }
        const files = new FormData();
        const uploads = input
          .getAll('file')
          .filter((f): f is File => typeof f !== 'string' && !!f.name);
        const limit = attachmentLimit([...keep, ...uploads]);
        if (limit) {
          setWarning(limit);
          return;
        }
        for (const value of uploads) files.append('file', value);
        setWarning('');
        send(
          {
            op,
            id: item?.id ?? crypto.randomUUID(),
            version: version.num,
            flow: version.flow,
            rev: item?.rev ?? 0,
            data: {
              title,
              amount: Number(amount),
              quantity: Number(input.get('quantity') ?? 1),
              reason: String(input.get('reason')),
              extra: config.fields.map((_, i) => String(input.get(`extra${i}`) ?? '')),
              files: keep,
            },
          },
          files,
        );
      }}
    >
      <div className="stack fields">
        <h2>
          {config.name} · v{edition(view, version)}
        </h2>
        {version.flow === 'leave' && <p>Cuti tahunan paling sedikit 12 hari kerja setelah 12 bulan bekerja terus-menerus. Konfirmasi saldo dan hari kerja dengan HR. Formulir ini tidak menghitung saldo.</p>}
        {version.flow === 'extra' && <p>Pada hari kerja biasa, batas umum lembur adalah 4 jam sehari dan 18 jam seminggu. HR perlu memeriksa akumulasi jam, hari libur, ketentuan sektor, upah, perintah perusahaan dan persetujuan pekerja secara tertulis atau digital.</p>}
        {oldDraft && (
          <p role="alert">Formulir berubah. Buat pengajuan baru dengan versi terbaru.</p>
        )}
        <label>
          {purchase ? 'Nama barang' : 'Judul pengajuan'} *
          <input name="title" required maxLength={120} defaultValue={item?.data.title} />
        </label>
        {config.billable && (
          <div className="grid gap-4 sm:grid-cols-2">
            {purchase && (
              <label>
                Jumlah unit *
                <input
                  type="number"
                  min={1}
                  max={999999}
                  name="quantity"
                  defaultValue={item?.data.quantity ?? 1}
                  required
                />
              </label>
            )}
            <label>
              Estimasi total (Rp) *
              <input
                type="number"
                required
                min={1}
                max={99999999999999}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
          </div>
        )}
        {config.fields.map((f, i) => (
          <Field key={i} index={i} field={f} value={item?.data.extra[i]} />
        ))}
        <label>
          {purchase ? 'Alasan pembelian' : 'Alasan pengajuan'} *
          <textarea
            required
            rows={3}
            name="reason"
            maxLength={2000}
            defaultValue={item?.data.reason}
          />
        </label>
        {keep.map((f) => (
          <div key={f.id} className="between">
            {f.name}
            <button
              type="button"
              className="btn"
              onClick={() => setKeep(keep.filter((x) => x.id !== f.id))}
            >
              Lepas
            </button>
          </div>
        ))}
        <label>
          Lampiran
          <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" name="file" />
          <small>PDF, JPG, PNG · 5 berkas · 10 MB per berkas · total 25 MB</small>
        </label>
      </div>
      <section className="preview">
        <h2>Jalur persetujuan</h2>
        {config.billable && <p>{amount ? money(Number(amount)) : 'Isi estimasi total'}</p>}
        <ol aria-live="polite">
          {path.map((role, i) => (
            <li className="between" key={i}>
              <b>{role}</b>
              <small>{config.steps[i].hours} jam</small>
            </li>
          ))}
        </ol>
        {config.finance && <FinanceNotice />}
        {config.conditional && (
          <p>Di atas {money(config.limit)}, ada satu tahap persetujuan tambahan.</p>
        )}
      </section>
      <div className="stack actions">
        {warning && (
          <p role="alert" className="danger">
            {warning}
          </p>
        )}
        <div className="row flex-wrap">
          <button className="btn mr-auto" type="button" onClick={cancel}>
            Kembali
          </button>
          <button className="primary" disabled={pending || oldDraft} value="submit">
            Kirim pengajuan
          </button>
          <button className="btn" disabled={pending} formNoValidate value="draft">
            Simpan draf
          </button>
        </div>
      </div>
    </form>
  );
}

type BuilderProps = Props & { admin: boolean };
export function Builder(props: BuilderProps) {
  const list = latest(props.view);
  const [flow, choose] = useState(list[0]?.flow ?? 'purchase');
  const current = list.find((v) => v.flow === flow);
  return (
    <div className="stack">
      <div className="row flex-wrap process-picker">
        <label>
          Proses
          <select value={flow} onChange={(e) => choose(e.target.value)}>
            {list.map((v) => (
              <option value={v.flow} key={v.flow}>
                {v.config.name}
              </option>
            ))}
            {!current && <option value={flow}>Alur baru</option>}
          </select>
        </label>
        {props.admin && (
          <button className="btn" onClick={() => choose(crypto.randomUUID())}>
            <Plus size={16} />
            Buat alur
          </button>
        )}
      </div>
      <Editor {...props} current={current} flow={flow} key={flow + (current?.num ?? 0)} />
    </div>
  );
}
function Editor({
  view,
  admin,
  send,
  pending,
  current,
  flow,
}: BuilderProps & { current?: Version; flow: string }) {
  const choices = view.members.filter((m) => m.active && stages.includes(m.role));
  const { register, control, handleSubmit } = useForm<Config>({
    defaultValues: current?.config ?? {
      limit: 10000000,
      name: '',
      billable: false,
      finance: false,
      conditional: false,
      fields: [],
      steps: [{ hours: 24, user: 'direct' }],
    },
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: 'fields' });
  const nodes = useFieldArray({ control, name: 'steps' });
  const steps = useWatch({ control, name: 'steps' });
  const paid = useWatch({ control, name: 'billable' });
  const finance = useWatch({ control, name: 'finance' });
  const conditional = useWatch({ control, name: 'conditional' }) && paid && steps.length > 1;
  const history = view.versions.filter((v) => v.flow === flow);
  function order(kind: string, i: number, moveRow: typeof move) {
    return {
      draggable: admin && !pending,
      onDragStart: (e: React.DragEvent) => e.dataTransfer.setData(kind, String(i)),
      onDragOver: (e: React.DragEvent) => e.preventDefault(),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        const from = e.dataTransfer.getData(kind);
        if (
          admin &&
          /^\d+$/.test(from) &&
          Number(from) < (kind === 'stage' ? steps.length : fields.length)
        )
          moveRow(Number(from), i);
      },
    };
  }
  function arrows(i: number, count: number, moveRow: typeof move) {
    return (
      <div className="row">
        <button
          className="btn"
          type="button"
          aria-label="Geser naik"
          disabled={!i}
          onClick={() => moveRow(i, i - 1)}
        >
          ↑
        </button>
        <button
          className="btn"
          type="button"
          aria-label="Geser turun"
          disabled={i === count - 1}
          onClick={() => moveRow(i, i + 1)}
        >
          ↓
        </button>
      </div>
    );
  }
  const types = useWatch({ control, name: 'fields' });
  const limit = useWatch({ control, name: 'limit' });
  return (
    <form
      className="split builder"
      onSubmit={handleSubmit((data) =>
        send({
          op: 'publish',
          flow,
          data: { ...data, conditional, limit: conditional ? data.limit : 10000000 },
          rev: current?.num ?? 0,
        }),
      )}
    >
      <section className="panel inset stack">
        <h2>Persetujuan bertingkat</h2>
        <fieldset disabled={!admin || pending} className="stack">
          <label>
            Nama proses
            <input required maxLength={60} {...register('name')} />
          </label>
          <label className="row">
            <input type="checkbox" {...register('billable')} />
            Gunakan nominal rupiah
          </label>
          <label className="row">
            <input type="checkbox" {...register('finance')} />
            Beri tahu Finance
          </label>
          <p>Seret tahap dan kolom atau gunakan tombol panah untuk mengurutkan.</p>
          {nodes.fields.map((stage, i) => (
            <div className="preview stack" key={stage.id} {...order('stage', i, nodes.move)}>
              <div className="between stage-actions">
                <b>⠿ Tahap {i + 1}</b>
                {arrows(i, steps.length, nodes.move)}
                <button
                  className="btn"
                  type="button"
                  disabled={steps.length === 1}
                  onClick={() => nodes.remove(i)}
                >
                  Hapus tahap
                </button>
              </div>
              <div className="step">
                <label>
                  Penyetuju
                  <select required {...register(`steps.${i}.user`)}>
                    <option value="direct">Atasan langsung</option>
                    <option value="Manajer">Manajer (satu aktif)</option>
                    <option value="Direktur">Direktur (satu aktif)</option>
                    {choices.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  SLA (jam)
                  <input
                    type="number"
                    min={1}
                    max={999}
                    required
                    {...register(`steps.${i}.hours`, { valueAsNumber: true })}
                  />
                </label>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn"
            disabled={steps.length >= 12}
            onClick={() => nodes.append({ user: choices[0]?.id ?? 'direct', hours: 24 })}
          >
            Tambah tahap
          </button>
          {paid && steps.length > 1 && (
            <label className="row">
              <input type="checkbox" {...register('conditional')} />
              Tahap terakhir bersyarat
            </label>
          )}
          {conditional && (
            <label>
              Libatkan{' '}
              {(
                choices.find((m) => m.id === steps.at(-1)?.user)?.role ??
                (steps.at(-1)?.user === 'direct' ? 'atasan' : steps.at(-1)?.user)
              )?.toLowerCase()}{' '}
              untuk total di atas (Rp)
              <input
                type="number"
                required
                min={1}
                max={99999999999999}
                {...register('limit', { valueAsNumber: true })}
              />
            </label>
          )}
          <h2>Kolom tambahan</h2>
          {fields.map((f, i) => (
            <div className="stack preview" key={f.id} {...order('column', i, move)}>
              {arrows(i, fields.length, move)}
              <label>
                Nama kolom
                <input required maxLength={80} {...register(`fields.${i}.label`)} />
              </label>
              <label>
                Jenis
                <select {...register(`fields.${i}.type`)}>
                  {Object.entries(fieldTypes).map(([t, title]) => (
                    <option value={t} key={t}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              {['select', 'radio'].includes(types[i]?.type) && (
                <label>
                  Opsi, dipisahkan koma
                  <textarea rows={2} required maxLength={500} {...register(`fields.${i}.options`)} />
                </label>
              )}
              <div className="between">
                <label className="row">
                  <input type="checkbox" {...register(`fields.${i}.required`)} />
                  Wajib diisi
                </label>
                {admin && (
                  <button className="btn" type="button" onClick={() => remove(i)}>
                    <Trash2 size={15} />
                    Hapus
                  </button>
                )}
              </div>
            </div>
          ))}
          {admin && (
            <>
              <button
                type="button"
                className="btn"
                disabled={fields.length >= 12}
                onClick={() => append({ type: 'text', label: '', options: '', required: false })}
              >
                <Plus size={16} />
                Tambah kolom
              </button>
              <button className="primary">Terbitkan versi {history.length + 1}</button>
            </>
          )}
        </fieldset>
      </section>
      <section className="panel inset stack">
        <h2>Pratinjau aturan</h2>
        <ol className="nodes">
          {steps.map((s, i) => (
            <li key={i}>
              <b>
                {choices.find((m) => m.id === s.user)?.name ??
                  (s.user === 'direct' ? 'Atasan langsung' : s.user)}
              </b>{' '}
              · {s.hours || 0} jam
              {conditional && i === steps.length - 1 && (
                <small>Jika total melebihi {money(limit || 0)}</small>
              )}
            </li>
          ))}
        </ol>
        {finance && <FinanceNotice />}
        <h3>Pratinjau formulir</h3>
        {!types.length && <p>Formulir ini hanya memakai kolom standar.</p>}
        <fieldset disabled className="stack">
          {types.map((f, i) => (
            <Field key={i} field={f} index={i} />
          ))}
        </fieldset>
        <p>
          {admin
            ? 'Perubahan hanya berlaku untuk pengajuan baru.'
            : 'Hanya Admin yang dapat menerbitkan aturan baru.'}
        </p>
        <h3>Riwayat versi</h3>
        {!history.length && <p>Versi pertama akan muncul setelah alur diterbitkan.</p>}
        {history.map((v) => (
          <div key={v.num} className="between">
            <b>
              v{edition(view, v)} · {v.config.steps.length} tahap
            </b>
            <small>{date(view, v.created_at)}</small>
          </div>
        ))}
      </section>
    </form>
  );
}
