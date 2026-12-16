import { test, expect } from '@playwright/test';

const size = { width: 1440, height: 960 };
test.use({
  viewport: size,
  video: process.env.ALUR_CAPTURE === '1' ? { mode: 'on', size } : 'off',
});

test('rekam tur dari database simulasi baru', async ({ page }) => {
  const photos = process.env.ALUR_CAPTURE === 'photos';
  test.skip(!photos && process.env.ALUR_CAPTURE !== '1', 'Hanya untuk regenerasi media.');
  test.setTimeout(60000);
  const show = async () => {
    if (!photos) await page.waitForTimeout(1900); // Durasi baca tiap adegan rekaman.
  };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const shot = async (name: string) => {
    await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.screenshot({ path: `public/${name}.jpg`, quality: 93 });
  };
  await expect(page.getByRole('heading', { name: 'Lenovo ThinkPad T14' })).toBeVisible();
  await shot('inbox');
  await show();
  const switchAccount = async (label: string) => {
    await page.getByLabel('Akun demo').selectOption({ label });
    await expect(page.locator('.account .row')).toContainText(label.split(' · ')[1]);
    await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false');
  };
  await switchAccount('Admin · Rina Hartono');
  await page.getByText('Desain alur').click();
  await page.getByText('Buat alur').waitFor();
  await shot('editor');
  await show();
  await switchAccount('Pemohon · Maya Utami');
  await page.getByRole('button', { name: 'Pengajuan baru' }).click();
  await page.getByLabel('Nama barang').pressSequentially('Monitor untuk tim desain', { delay: 65 });
  await page.getByLabel('Estimasi total').pressSequentially('12000000', { delay: 150 });
  await page.getByLabel('Kategori').selectOption({ label: 'Peralatan IT' });
  await page.getByLabel('Alasan pembelian').fill('Meninjau gambar teknik sebelum proses produksi.');
  await page.getByRole('heading').first().click();
  await shot('form');
  await show();
  await page.getByText('Kirim pengajuan').click();
  await expect(page.getByText('Pengajuan dikirim.')).toBeVisible();
  await show();
  for (const actor of [
    'Supervisor · Andi Wijaya',
    'Manajer · Sari Lestari',
    'Direktur · Hendra Kusuma',
  ]) {
    await switchAccount(actor);
    await page.getByRole('button', { name: /Monitor untuk tim desain/ }).click();
    await expect(page.getByRole('heading', { name: 'Monitor untuk tim desain' })).toBeVisible();
    await show();
    await page.getByRole('button', { name: 'Setujui', exact: true }).click();
    await expect(page.getByText('Persetujuan tercatat.')).toBeVisible();
  }
  await switchAccount('Finance · Nisa Putri');
  await expect(page.getByText('Finance diberi tahu')).toBeVisible();
  await show();
  await switchAccount('Admin · Rina Hartono');
  await page.getByText('Ringkasan').click();
  await page.getByText('Unduh Excel').waitFor();
  await shot('report');
  await show();
});
