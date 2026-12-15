import { expect, test } from '@playwright/test';

test('tur membuka dashboard mandiri, keputusan dan profil terpisah dari tab lain', async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url());
  });
  await page.goto('/kenalan#simulasi');
  await page.getByRole('link', { name: 'Coba di dashboard' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const title = 'Lenovo ThinkPad T14';
  await expect(page.getByRole('heading', { name: title })).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Setujui', exact: true }).click();
  await expect(page.getByText('Persetujuan tercatat.')).toBeVisible();
  await page.getByLabel('Akun demo').selectOption({ label: 'Manajer · Sari Lestari' });
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.getByLabel('Nama tampilan').fill('Sari Demo');
  await page.getByText('Simpan profil').click();
  await expect(page.locator('.account .row')).toContainText('Sari Demo');
  expect(writes).toEqual([]);

  const other = await context.newPage();
  await other.setViewportSize({ width: 390, height: 844 });
  await other.goto('/dashboard');
  await expect(other.getByRole('button', { name: /Lenovo ThinkPad/ })).toBeVisible({ timeout: 20000 });
  await other.getByRole('button', { name: 'Buka navigasi' }).click();
  await expect(other.getByLabel('Akun demo')).toContainText('Sari Lestari');
});
