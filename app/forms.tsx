import { useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import {
  attachmentLimit,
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

export function RequestForm({
  view,
  item,
  send,
  pending,
  cancel,
}: Props & { item?: Item; cancel: () => void }) {
  const [version] = useState(
    () => view.versions.find((v) => v.num === item?.version) ?? view.versions[0],
  );
  const [amount, setAmount] = useState(item?.data.amount || '');
  const [keep, setKeep] = useState(item?.data.files ?? []);
  const [warning, setWarning] = useState('');
  const { config } = version;
  const oldDraft = item?.status === 'draft' && version.num !== view.versions[0].num;
  return (
    <form
      className="panel inset stack form"
      onSubmit={(e) => {
        e.preventDefault();
        const input = new FormData(e.currentTarget);
        const op =
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'draft'
            ? 'draft'
            : 'submit';
        const title = String(input.get('title')).trim();
        if (!title) {
          setWarning('Isi nama barang terlebih dahulu.');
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
            rev: item?.rev ?? 0,
            data: {
              title,
              amount: Number(amount),
              quantity: Number(input.get('quantity')),
              reason: String(input.get('reason')),
              extra: config.fields.map((_, i) => String(input.get(`extra${i}`) ?? '')),
              files: keep,
            },
          },
          files,
        );
      }}
    >
      <h2>Rincian barang · v{version.num}</h2>
      {oldDraft && <p role="alert">Formulir berubah. Buat pengajuan baru dengan versi terbaru.</p>}
      <label>
        Nama barang *<input name="title" required maxLength={120} defaultValue={item?.data.title} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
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
      {config.fields.map((f, i) => (
        <Field key={i} index={i} field={f} value={item?.data.extra[i]} />
      ))}
      <label>
        Alasan pembelian *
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
      <div className="preview">
        <b>{money(Number(amount))}</b>
        <p>
          Supervisor → Manajer {Number(amount) > config.limit ? '→ Direktur ' : ''}→ Notifikasi
          Finance
        </p>
      </div>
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
    </form>
  );
}

export function Builder({ view, admin, send, pending }: Props & { admin: boolean }) {
  const current = view.versions[0];
  const choices = view.members.filter((m) => m.active && stages.includes(m.role));
  const { register, control, handleSubmit } = useForm<Config>({
    defaultValues: current?.config ?? {
      limit: 10000000,
      fields: [],
      steps: stages.map((role, i) => ({
        hours: (i + 1) * 24,
        user: i === 0 ? 'direct' : (choices.find((m) => m.role === role)?.id ?? ''),
      })),
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'fields' });
  const types = useWatch({ control, name: 'fields' });
  const limit = useWatch({ control, name: 'limit' });
  return (
    <form
      className="split builder"
      onSubmit={handleSubmit((data) => send({ op: 'publish', data, rev: current?.num ?? 0 }))}
    >
      <section className="panel inset stack">
        <h2>Persetujuan bertingkat</h2>
        <fieldset disabled={!admin || pending} className="stack">
          {stages.map((stage, i) => (
            <div className="step" key={stage}>
              <label>
                {stage}
                <select required {...register(`steps.${i}.user`)}>
                  {i === 0 && <option value="direct">Atasan langsung</option>}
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
          ))}
          <label>
            Libatkan direktur untuk total di atas (Rp)
            <input
              type="number"
              required
              min={1}
              max={99999999999999}
              {...register('limit', { valueAsNumber: true })}
            />
          </label>
          <h2>Kolom tambahan</h2>
          {fields.map((f, i) => (
            <div className="stack preview" key={f.id}>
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
                  <input required maxLength={500} {...register(`fields.${i}.options`)} />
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
              <button className="primary">Terbitkan versi {(current?.num ?? 0) + 1}</button>
            </>
          )}
        </fieldset>
      </section>
      <section className="panel inset stack">
        <h2>Pratinjau aturan</h2>
        <p>
          Supervisor → Manajer → Direktur jika total melebihi {money(limit || 0)} → Notifikasi
          Finance
        </p>
        <p>
          {admin
            ? 'Perubahan hanya berlaku untuk pengajuan baru.'
            : 'Hanya Admin yang dapat menerbitkan aturan baru.'}
        </p>
        <h3>Riwayat versi</h3>
        {view.versions.map((v) => (
          <div key={v.num} className="between">
            <b>
              v{v.num} · {money(v.config.limit)}
            </b>
            <small>{date(view, v.created_at)}</small>
          </div>
        ))}
      </section>
    </form>
  );
}
