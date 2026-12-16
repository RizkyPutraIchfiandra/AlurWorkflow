import { expect, test } from '@playwright/test';
import { key, people } from '../lib/demo';

test('panduan enam peran, URL, revisi Manajer, kirim ulang dan penolakan', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/akun?mode=signup');
  await expect(page).toHaveURL(/\/daftar$/);
  await page.goto('/kenalan');
  await page.locator('header').getByText('Login').click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goBack();
  for(const [name,role] of people.slice(0,6)) {
    await page.locator('#panduan').getByRole('button',{name:role,exact:true}).click();
    await expect(page.locator('#panduan h3')).toHaveText(`${role} · ${name}`);
  }
  await page.locator('header').getByText('Try Demo').click();
  const switchTo = async (index:number) => {
    const [name,role] = people[index];
    await page.getByLabel('Akun demo').selectOption({label:`${role} · ${name}`});
    await expect(page.locator('.account .row')).toContainText(name);
  };
  const click = (name:string) => page.getByRole('button',{name,exact:true}).click();
  const title = 'Lenovo ThinkPad T14';
  const row = page.locator('.record').filter({hasText:title});
  await expect(row).toBeVisible({timeout:20000});
  await row.click();
  await click('Setujui');
  await expect(row).toHaveCount(0);
  await switchTo(2);
  await row.click();
  await page.getByLabel('Catatan').fill('Lengkapi spesifikasi layar');
  await click('Minta revisi');
  await expect(row).toHaveCount(0);
  await switchTo(0);
  await expect(row).toContainText('Perlu revisi');
  await page.getByRole('button',{name:/Notifikasi/}).click();
  await expect(page).toHaveURL(/\/dashboard\/notifikasi$/);
  await page.locator('.line').filter({hasText:'Perlu revisi'}).filter({hasText:title}).click();
  await expect(page.locator('.detail')).toContainText('Lengkapi spesifikasi layar');
  await click('Ubah pengajuan');
  await page.getByLabel('Alasan pembelian').fill('Layar 14 inci untuk desain');
  await click('Kirim pengajuan');
  await expect(row).toContainText('Menunggu');
  await switchTo(1);
  await row.click();
  await expect(page.locator('.detail')).toContainText('Layar 14 inci untuk desain');
  await page.getByLabel('Catatan').fill('Stok masih tersedia');
  await click('Tolak');
  await expect(row).toHaveCount(0);
  for(const index of [2,3,4]) {
    await switchTo(index);
    await expect(row).toHaveCount(0);
  }
  await switchTo(0);
  await expect(row).toContainText('Ditolak');
  await row.click();
  await expect(page.locator('.detail')).toContainText('Stok masih tersedia');
  await expect(page.locator('.finance-notice')).toContainText('Tidak ada notifikasi');
  await expect(page.getByText('Ubah pengajuan')).toHaveCount(0);
  await click('Ringkasan');
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Pengajuan saya');
});

test('workspace dropdown, riwayat browser, dan navigasi seluler berfungsi', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard');
  const menu = page.getByRole('button', { name: 'Buka navigasi' });
  const close = page.getByRole('button', { name: 'Tutup navigasi' });
  const task = page.getByRole('button', { name: /Lenovo ThinkPad/ });
  await expect(task).toBeVisible({ timeout: 20000 });
  await menu.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Workspace')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByLabel('Workspace').selectOption({ label: 'Lintas Karya' });
  await expect(page.getByText('Semua tugas sudah ditangani.')).toBeVisible();
  await expect(task).toHaveCount(0);
  await menu.click();
  await expect(page.getByLabel('Workspace')).toHaveValue(key(102));
  await page.getByRole('button', { name: 'Ringkasan' }).click();
  await expect(page).toHaveURL(/\/dashboard\/ringkasan$/);
  await expect(page.getByRole('heading', { name: 'Lintas Karya' })).toBeVisible();
  await expect(page.getByText('Ringkasan akan tersedia setelah ada pengajuan.')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator('h1')).toHaveText('Kotak masuk');
  await page.goForward();
  await expect(page.locator('h1')).toHaveText('Ringkasan');
  await menu.click();
  await page.getByLabel('Workspace').selectOption({ label: 'Nusantara Teknik' });
  await expect(task).toBeVisible();
  await menu.click();
  await page.getByRole('button', { name: 'Ringkasan' }).click();
  await expect(page.locator('tbody')).toContainText('Lenovo ThinkPad');
  for (const width of [320, 390, 768, 1101, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `Ringkasan ${width}px`).toBe(true);
  }
});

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
