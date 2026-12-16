import { test, expect, type Page } from '@playwright/test';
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
    await expect(page.getByRole('link', { name: 'Login', exact: true })).toBeVisible();
  };
  async function account(role: string, signup = true) {
    await page.getByRole('link', { name: signup ? 'Buat akun' : 'Login', exact: true }).click();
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
    await page.getByLabel('Kode undangan').fill(code);
    await click('Periksa undangan');
    await expect(page.locator('.invite-preview')).toContainText('Uji lokal');
    await expect(page.locator('.invite-preview')).toContainText(`Peran: ${role}`);
    if (role === 'Pemohon') await expect(page.locator('.invite-preview')).toContainText('Atasan langsung: Tim Supervisor');
    await click('Terima undangan');
    await expect(page.locator('.account .row')).toContainText(`Tim ${role}`);
  }

  await page.goto('/kenalan');
  await account('Admin');
  await page.getByText('Daftarkan perusahaan baru').click();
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

test('enam akun aktif: keputusan berpindah otomatis hanya di perusahaan yang diundang', async ({browser, baseURL}) => {
  test.setTimeout(150000);
  const id = randomUUID();
  const company = 'PT Ruang Contoh Nusantara (Simulasi)';
  const pages: Page[] = [];
  const button = (p:Page, name:string) => p.getByRole('button',{name,exact:true});
  const email = (role:string) => `${role}-${id}@example.org`;
  async function signup(role:string) {
    const p = await browser.newPage({baseURL});
    pages.push(p);
    p.setDefaultTimeout(10000);
    await p.goto('/daftar');
    await p.getByLabel('Email',{exact:true}).fill(email(role));
    await p.getByLabel('Kata sandi').fill(randomUUID());
    await button(p,'Daftar').click();
    await expect(p.getByText('Gabung perusahaan')).toBeVisible();
    return p;
  }
  async function create(p:Page) {
    await p.getByText('Daftarkan perusahaan baru').click();
    await p.getByLabel('Nama perusahaan').fill(company);
    await p.getByLabel('Nama admin').fill('Admin pusat');
    await button(p,'Buat ruang kerja').click();
    await expect(p.locator('.account .row')).toContainText('Admin pusat');
  }
  const within = {timeout:12000};
  try {
    const [admin, other] = await Promise.all([signup('Admin'),signup('Other')]);
    await create(admin);
    await button(admin,'Anggota').click();
    async function join(role:string) {
      const p = await signup(role);
      await admin.getByLabel('Email',{exact:true}).fill(email(role));
      await admin.getByLabel('Nama anggota').filter({visible:true}).fill(`Tim ${role}`);
      await admin.getByRole('combobox',{name:'Peran',exact:true}).selectOption(role);
      if (role === 'Pemohon') await admin.getByLabel('Atasan langsung').selectOption({label:'Tim Supervisor'});
      await button(admin,'Buat undangan').click();
      const code = await admin.getByLabel('Kode undangan').inputValue();
      if (role === 'Supervisor') {
        await other.getByLabel('Kode undangan').fill(code);
        await button(other,'Periksa undangan').click();
        await expect(other.locator('main').getByRole('alert')).toContainText('tidak tersedia');
        await expect(other.locator('.invite-preview')).toHaveCount(0);
        await create(other);
      }
      await p.getByLabel('Kode undangan').fill(code);
      await button(p,'Periksa undangan').click();
      await expect(p.locator('.invite-preview')).toContainText(company);
      await button(p,'Terima undangan').click();
      await expect(p.locator('.account .row')).toContainText(`Tim ${role}`);
      await expect(admin.getByLabel('Kode undangan')).toHaveCount(0,within);
      return p;
    }
    const supervisor = await join('Supervisor');
    const manager = await join('Manajer');
    const director = await join('Direktur');
    const finance = await join('Finance');
    const owner = await join('Pemohon');
    const title = 'Monitor kantor pusat';
    await button(owner,'Pengajuan baru').click();
    await owner.getByLabel('Nama barang').fill(title);
    await owner.getByLabel('Estimasi total').fill('12000000');
    await owner.getByLabel('Kategori').selectOption({label:'Peralatan IT'});
    await owner.getByLabel('Alasan pembelian').fill('Pekerjaan desain');
    await button(owner,'Kirim pengajuan').click();
    for(const [i,p] of [supervisor,manager,director].entries()) {
      await expect(p.locator('.detail h2')).toHaveText(title,within);
      await expect(finance.locator('.record')).toHaveCount(0);
      await p.getByLabel('Catatan').fill(`Sesuai tahap ${i+1}`);
      await button(p,'Setujui').click();
      await expect(p.locator('.record')).toHaveCount(0,within);
      await expect(owner.locator('.detail')).toContainText(`Sesuai tahap ${i+1}`,within);
    }
    await expect(finance.locator('.detail .badge')).toHaveText('Disetujui',within);
    await expect(finance.locator('.event').filter({hasText:'Finance diberi tahu'})).toHaveCount(1);
    await expect(other.locator('.record')).toHaveCount(0);
    await button(other,'Anggota').click();
    await expect(other.getByText('Tim Pemohon',{exact:false})).toHaveCount(0);
  } finally {
    await Promise.all(pages.map(p=>p.close()));
  }
});
