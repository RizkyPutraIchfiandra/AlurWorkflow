import { test, expect } from '@playwright/test';
import { source } from 'axe-core';
import { Workbook } from 'exceljs';

test('pengajuan cuti tidak memerlukan nominal dan berakhir di supervisor', async ({ page }) => {
  await page.goto('/');
  const actor = page.getByLabel('Akun demo');
  await actor.selectOption({ label: 'Pemohon · Rizky Pratama' });
  await expect(page.locator('.account .row')).toContainText('Rizky Pratama');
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
  await actor.selectOption({ label: 'Pemohon · Rizky Pratama' });
  await expect(page.locator('.account .row')).toContainText('Rizky Pratama');
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await page.getByLabel('Jenis pengajuan').selectOption({ label: 'Kelas tim' });
  await expect(page.getByLabel('Topik')).toBeVisible();
  await expect(page.locator('.preview li b')).toHaveText(['Manajer', 'Supervisor']);
});

test('aksesibilitas halaman publik dan kotak masuk, simulasi batas, waktu muat lokal', async ({
  page,
}) => {
  for (const path of ['/', '/akun', '/kenalan']) {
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
  await expect(page.locator('#simulasi ol')).not.toContainText('Direktur');
  await page.getByRole('slider').press('End');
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
