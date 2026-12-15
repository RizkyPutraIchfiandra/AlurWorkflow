import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('akun PostgreSQL: undangan, pengajuan cuti, login ulang dan persetujuan', async ({ page }) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(8000);
  const id = randomUUID();
  const password = randomUUID();
  const email = (role: string) => `${role}-${id}@example.org`;
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const logout = async () => {
    await click('Keluar');
    await expect(page.getByRole('link', { name: 'Masuk', exact: true })).toBeVisible();
  };
  async function account(role: string, signup = true) {
    await page.getByRole('link', { name: signup ? 'Buat akun' : 'Masuk', exact: true }).click();
    await page.getByLabel('Email', { exact: true }).fill(email(role));
    await page.getByLabel('Kata sandi').fill(password);
    await click(signup ? 'Daftar' : 'Masuk');
    await expect(page).toHaveURL('/');
    await expect(page.getByLabel('Akun demo')).toHaveCount(0);
  }
  async function invite(role: string) {
    await click('Anggota');
    await page.getByLabel('Email', { exact: true }).fill(email(role));
    await page.getByLabel('Nama anggota').filter({ visible: true }).fill(`Tim ${role}`);
    await page.getByRole('combobox', { name: 'Peran', exact: true }).selectOption(role);
    if (role === 'Pemohon')
      await page.getByLabel('Atasan langsung').selectOption({ label: 'Tim Supervisor' });
    await click('Buat undangan');
    const code = await page.getByLabel('Kode undangan').inputValue();
    await logout();
    await account(role);
    await page.getByText('Punya undangan?').click();
    await page.getByLabel('Kode undangan').fill(code);
    await click('Terima undangan');
    await expect(page.locator('.account .row')).toContainText(`Tim ${role}`);
  }

  await page.goto('/kenalan');
  await account('Admin');
  await page.getByLabel('Nama perusahaan').fill('Uji lokal');
  await page.getByLabel('Nama admin').fill('Admin Uji');
  await click('Buat ruang kerja');
  await invite('Supervisor');
  await logout();
  await account('Admin', false);
  await invite('Pemohon');
  await click('Pengajuan baru');
  await page.getByLabel('Jenis pengajuan').selectOption({ label: 'Cuti' });
  await page.getByLabel('Judul pengajuan').fill('Cuti lokal');
  await page.getByLabel('Tanggal mulai').fill('2027-05-07');
  await page.getByLabel('Tanggal selesai').fill('2027-05-09');
  await page.getByLabel('Alasan pengajuan').fill('Acara keluarga');
  await click('Kirim pengajuan');
  await expect(page.getByText('Pengajuan dikirim.')).toBeVisible();
  await logout();
  await account('Supervisor', false);
  await expect(page.getByRole('heading', { name: 'Cuti lokal' })).toBeVisible();
  await click('Setujui');
  await expect(page.getByText('Persetujuan tercatat.')).toBeVisible();
  await page.reload();
  await click('Ringkasan');
  await expect(page.locator('tbody')).toContainText('Disetujui');
});
