import { test, expect } from '@playwright/test';
import { source } from 'axe-core';
import { Workbook } from 'exceljs';
import { people } from '../lib/demo';

test('lima proses lain: tugas berikutnya dan pemberitahuan Finance sesuai jalur', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/dashboard');
  const switchTo = async (index: number) => {
    const [name, role] = people[index];
    await page.getByLabel('Akun demo').selectOption({ label: `${role} · ${name}` });
    await expect(page.locator('.account .row')).toContainText(name);
  };
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const cases = [
    ['Lembur', 'Tanggal lembur', '2027-02-03', 'Durasi (jam)', '2', false],
    ['Aset', 'Jenis aset', 'Monitor', 'Lokasi penempatan', 'Studio', false],
    ['Reimbursement', 'Tanggal transaksi', '2027-02-01', 'Merchant', 'Toko Contoh', true],
    ['Perjalanan dinas', 'Kota tujuan', 'Solo', 'Keberangkatan', '2027-02-05', true],
    ['Anggaran', 'Pusat biaya', 'Desain', 'Periode anggaran', 'Februari 2027', true],
  ] as const;
  await switchTo(0);
  for (const [flow, first, a, second, b, paid] of cases) {
    await click('Pengajuan baru');
    await page.getByLabel('Jenis pengajuan').selectOption({ label: flow });
    await page.getByLabel('Judul pengajuan').fill(`Uji ${flow}`);
    await page.getByLabel(first).fill(a);
    await page.getByLabel(second).fill(b);
    if (paid) await page.getByLabel('Estimasi total').fill('12000000');
    await page.getByLabel('Alasan pengajuan').fill('Kebutuhan tim desain');
    await expect(page.locator('.preview li b')).toHaveText(
      paid ? ['Supervisor', 'Manajer'] : ['Supervisor'],
    );
    await expect(page.locator('.preview .finance-notice')).toHaveCount(paid ? 1 : 0);
    await click('Kirim pengajuan');
    await expect(page.locator('.detail h2')).toHaveText(`Uji ${flow}`);
  }
  const row = (flow: string) => page.locator('.record').filter({ hasText: `Uji ${flow}` });
  for (const index of [1, 2]) {
    await switchTo(index);
    for (const [flow, , , , , paid] of cases) {
      if (index === 2 && !paid) {
        await expect(row(flow)).toHaveCount(0);
        continue;
      }
      await row(flow).click();
      await expect(page.locator('.detail h2')).toHaveText(`Uji ${flow}`);
      await click('Setujui');
      await expect(row(flow)).toHaveCount(0);
    }
    if (index === 1) {
      await switchTo(4);
      await expect(page.locator('.record').filter({ hasText: 'Uji ' })).toHaveCount(0);
    }
  }
  await switchTo(4);
  await page.getByRole('button', { name: /Notifikasi/ }).click();
  for (const [flow, , , , , paid] of cases) {
    const notice = page.locator('button.line').filter({ hasText: `Uji ${flow}` });
    await expect(notice).toHaveCount(paid ? 1 : 0);
    if (paid) await expect(notice).toContainText(`${flow} disetujui`);
  }
  await switchTo(0);
  for (const [flow] of cases) await expect(row(flow)).toContainText('Disetujui');
});

test('laporan membedakan periode terbalik, hasil kosong dan reset', async ({ page }) => {
  await page.goto('/dashboard/ringkasan');
  const from = page.getByLabel('Diperbarui sejak');
  const to = page.getByLabel('Sampai', { exact: true });
  const excel = page.getByText('Unduh Excel');
  const print = page.getByText('Cetak / PDF');
  await from.fill('2099-01-02');
  await expect(page.getByText('Tidak ada pengajuan pada pilihan ini.')).toBeVisible();
  await expect(page.getByText(/Sejak 02\/01\/2099/)).toBeVisible();
  await expect(excel).toBeDisabled();
  await expect(print).toBeDisabled();
  await to.fill('2099-01-01');
  await expect(page.locator('.report [role=alert]')).toContainText('Tanggal akhir');
  await expect(excel).toBeDisabled();
  await expect(print).toBeDisabled();
  await page.getByText('Reset filter').click();
  await expect(from).toHaveValue('');
  await expect(to).toHaveValue('');
  await expect(page.locator('tbody')).toContainText('Lenovo ThinkPad');
  await expect(excel).toBeEnabled();
  await expect(print).toBeEnabled();
});

test('pengajuan cuti tidak memerlukan nominal dan berakhir di supervisor', async ({ page }) => {
  await page.goto('/');
  const actor = page.getByLabel('Akun demo');
  await actor.selectOption({ label: 'Pemohon · Maya Utami' });
  await expect(page.locator('.account .row')).toContainText('Maya Utami');
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await page.getByLabel('Jenis pengajuan').selectOption({ label: 'Cuti' });
  await page.getByLabel('Judul pengajuan').fill('Cuti tahunan UAT');
  await page.getByLabel('Tanggal mulai').fill('2027-05-07');
  await page.getByLabel('Tanggal selesai').fill('2027-05-06');
  await page.getByLabel('Alasan pengajuan').fill('Acara keluarga');
  await page.getByText('Kirim pengajuan').click();
  await expect(page.getByText('Tanggal selesai mendahului tanggal mulai.')).toBeVisible();
  await page.getByLabel('Tanggal selesai').fill('2027-05-09');
  await page.getByText('Kirim pengajuan').click();
  await expect(page.getByText('Pengajuan dikirim.')).toBeVisible();
  await actor.selectOption({ label: 'Supervisor · Andi Wijaya' });
  await expect(page.locator('.account .row')).toContainText('Andi Wijaya');
  await page.getByRole('button', { name: /Cuti tahunan UAT/ }).click();
  await expect(page.getByRole('heading', { name: 'Cuti tahunan UAT' })).toBeVisible();
  await page.getByRole('button', { name: 'Setujui', exact: true }).click();
  await expect(page.getByText('Persetujuan tercatat.')).toBeVisible();
  await page.getByRole('button', { name: 'Ringkasan' }).click();
  await page.getByRole('combobox', { name: 'Proses', exact: true }).selectOption({ label: 'Cuti' });
  await expect(page.locator('tbody')).toContainText('Disetujui');
  const start = page.waitForEvent('download');
  await page.getByText('Unduh Excel').click();
  const book = new Workbook();
  await book.xlsx.readFile(await (await start).path());
  expect(book.worksheets[0].getCell('C2').value).toBe('Cuti tahunan UAT');
  expect(book.worksheets[0].rowCount).toBe(2);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.filters')).toBeHidden();
  await expect(page.locator('tbody')).toContainText('Cuti tahunan UAT');
  const pdf = await page.pdf({ format: 'A4', landscape: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
});

test('admin mengurutkan tahap dengan drag, menerbitkan dan menjalankan formulir baru', async ({
  page,
}) => {
  await page.goto('/');
  const actor = page.getByLabel('Akun demo');
  await actor.selectOption({ label: 'Admin · Rina Hartono' });
  await expect(page.locator('.account .row')).toContainText('Rina Hartono');
  await page.getByText('Desain alur').click();
  await expect(page.locator('.nodes li')).toHaveCount(3);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole('button', { name: 'Geser turun' }).first().press('Enter');
  await expect(page.locator('.nodes li').first()).toContainText('Sari Lestari');
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator('.finance-notice')).toContainText('setelah persetujuan akhir');
  await page.getByLabel('Beri tahu Finance').uncheck();
  await expect(page.locator('.finance-notice')).toHaveCount(0);
  await page.getByText('Buat alur').click();
  await page.getByLabel('Nama proses').fill('Kelas tim');
  await page.getByText('Tambah tahap').click();
  await page
    .getByRole('combobox', { name: 'Penyetuju', exact: true })
    .last()
    .selectOption({ label: 'Sari Lestari' });
  const cards = page.locator('[draggable=true]');
  await cards.last().dragTo(cards.first());
  await expect(page.locator('.nodes li').first()).toContainText('Sari Lestari');
  await page.getByText('Tambah kolom').click();
  await page.getByLabel('Nama kolom').fill('Topik');
  await page.getByText('Terbitkan versi 1').click();
  await expect(page.getByText('Versi baru diterbitkan.')).toBeVisible();
  await actor.selectOption({ label: 'Pemohon · Maya Utami' });
  await expect(page.locator('.account .row')).toContainText('Maya Utami');
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await page.getByLabel('Jenis pengajuan').selectOption({ label: 'Kelas tim' });
  await expect(page.getByLabel('Topik')).toBeVisible();
  await expect(page.locator('.preview li b')).toHaveText(['Manajer', 'Supervisor']);
});

test('aksesibilitas halaman publik dan kotak masuk, simulasi batas, waktu muat lokal', async ({
  page,
}) => {
  for (const path of ['/', '/login', '/daftar', '/kenalan']) {
    await page.goto(path);
    await page.addScriptTag({ content: source });
    const violations = await page.evaluate(async () => {
      const result = await (window as unknown as { axe: typeof import('axe-core') }).axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
    });
    console.log(path, 'axe:', JSON.stringify(violations));
    expect.soft(violations).toEqual([]);
  }
  await page.getByRole('slider').press('Home');
  await expect(page.locator('#simulasi li')).toHaveCount(2);
  await expect(page.locator('#simulasi ol')).not.toContainText('Direktur');
  await page.getByRole('slider').press('End');
  await expect(page.locator('#simulasi li')).toHaveCount(3);
  await expect(page.locator('#simulasi .finance-notice')).toContainText('Finance');
  await expect(page.locator('#simulasi ol')).toContainText('Direktur');
  const timings = [];
  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Kotak masuk' })).toBeVisible();
    timings.push(Date.now() - start);
  }
  console.log('Navigasi kotak masuk (ms)', timings);
});
