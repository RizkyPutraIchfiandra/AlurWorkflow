import { test, expect } from '@playwright/test';

test('pembelian besar melalui tiga keputusan sampai ke Finance', async ({ page }) => {
  await page.goto('/');
  const actor = page.getByLabel('Akun demo');
  const switchAccount = async (label: string) => {
    await actor.selectOption({ label });
    await expect(page.locator('.account .row')).toContainText(label.split(' · ')[1]);
  };
  await switchAccount('Pemohon · Maya Utami');
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await page.getByLabel('Nama barang').fill('Mesin potong UAT');
  await page.getByLabel('Estimasi total').fill('15000000');
  await page.getByLabel('Kategori').selectOption({ label: 'Produksi' });
  await page.getByLabel('Alasan pembelian').fill('Kebutuhan pabrik');
  await page.getByRole('button', { name: 'Kirim pengajuan' }).click();
  await expect(page.getByRole('heading', { name: 'Mesin potong UAT' })).toBeVisible();
  for (const name of [
    'Supervisor · Andi Wijaya',
    'Manajer · Sari Lestari',
    'Direktur · Hendra Kusuma',
  ]) {
    await switchAccount(name);
    await page.getByRole('button', { name: /Mesin potong UAT/ }).click();
    await expect(page.getByRole('heading', { name: 'Mesin potong UAT' })).toBeVisible();
    await page.getByRole('button', { name: 'Setujui', exact: true }).click();
    await expect(page.getByText('Persetujuan tercatat.')).toBeVisible();
  }
  await switchAccount('Finance · Nisa Putri');
  await expect(page.getByText('Finance diberi tahu')).toBeVisible();
  await expect(page.locator('.track .done')).toHaveCount(3);
  await expect(page.locator('.finance-notice')).toContainText('sudah tercatat');
  await expect(page.getByRole('heading', { name: 'Mesin potong UAT' })).toBeVisible();
});

test('ponsel: pilih pengajuan lalu kembali ke daftar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /ThinkPad/ }).click();
  await expect(page.getByRole('button', { name: 'Setujui', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Daftar pengajuan' }).click();
  await expect(page.getByLabel('Cari pengajuan')).toBeVisible();
});

test('lampiran draf: tolak format yang salah, lalu unduh berkas yang valid', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Akun demo').selectOption({ label: 'Pemohon · Maya Utami' });
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await page.getByLabel('Nama barang').fill('Kamera inspeksi UAT');
  const image = {
    name: 'contoh.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
      'base64',
    ),
  };
  const input = page.getByLabel('Lampiran');
  const save = page.getByRole('button', { name: 'Simpan draf' });
  await input.setInputFiles([image, { ...image, name: 'salah.pdf', mimeType: 'application/pdf' }]);
  await save.click();
  await expect(page.getByText(/Pilih PDF, JPG atau PNG/)).toBeVisible();
  await input.setInputFiles(image);
  await save.click();
  const link = page.getByRole('link', { name: image.name }).first();
  await expect(link).toBeVisible();
  const url = await link.getAttribute('href');
  const download = await page.request.get(url!);
  expect(download.status()).toBe(200);
  expect(await download.body()).toEqual(image.buffer);
});

test('admin menerbitkan kolom wajib dan ambang baru tanpa mengubah versi lama', async ({
  page,
}) => {
  await page.goto('/');
  const actor = page.getByLabel('Akun demo');
  await actor.selectOption({ label: 'Admin · Rina Hartono' });
  await expect(page.locator('.account .row')).toContainText('Rina Hartono');
  await page.getByRole('button', { name: 'Desain alur' }).click();
  await page.getByLabel('Libatkan direktur').fill('5000000');
  await page.getByRole('button', { name: 'Tambah kolom' }).click();
  await page.getByLabel('Nama kolom').last().fill('Nomor anggaran');
  await page.getByLabel('Wajib diisi').last().check();
  await page.getByRole('button', { name: 'Terbitkan versi 2' }).click();
  await expect(page.getByText('Versi baru diterbitkan.')).toBeVisible();
  await actor.selectOption({ label: 'Pemohon · Maya Utami' });
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await expect(page.getByLabel('Nomor anggaran')).toHaveAttribute('required', '');
  await page.getByLabel('Estimasi total').fill('5000000');
  await expect(page.locator('.preview li b')).toHaveText(['Supervisor', 'Manajer']);
  await page.getByLabel('Estimasi total').fill('5000001');
  await expect(page.locator('.preview li b')).toHaveText([
    'Supervisor',
    'Manajer',
    'Direktur',
  ]);
  await expect(page.locator('.preview .finance-notice')).toContainText('setelah persetujuan akhir');
});
