# Menyiapkan Supabase untuk staging

Panduan ini belum dijalankan pada proyek cloud. Untuk menjalankan demo tanpa akun Supabase, ikuti [README](../README.md).

## 1. Siapkan proyek dan skema

Gunakan proyek staging kosong. Di SQL Editor, jalankan sekali secara berurutan:

1. [Migrasi inti](../supabase/migrations/20261215000100_alur.sql) membuat skema `alur` serta RPC `public.alur_read` dan `public.alur_write`.
2. [Migrasi layanan](../supabase/migrations/20261215000200_services.sql) memasang jadwal `alur-deadlines` setiap lima menit, notifikasi Realtime privat dan bucket privat `request-attachments` beserta kebijakan aksesnya.

Periksa hasil setiap migrasi sebelum melanjutkan. Biarkan skema `alur` internal. Jangan menjalankan seed PGlite di Supabase.

## 2. Buat anggota dan aturan awal

Di **Authentication → Users**, buat enam akun uji dengan email, kata sandi dan email terkonfirmasi. Salin UUID masing-masing. Ganti enam penanda `<...>` di bawah dengan UUID tersebut sebelum menjalankan blok ini sekali di SQL Editor. Nama di bawah adalah contoh.

```sql
do $$
declare
  w uuid;
  supervisor_id uuid := '<supervisor>';
  manager_id uuid := '<manajer>';
  director_id uuid := '<direktur>';
  admin_id uuid := '<admin>';
  config_v1 jsonb;
begin
  insert into alur.workspaces(name) values ('Pilot Staging') returning id into w;
  insert into alur.members(space,id,name,role) values
    (w,supervisor_id,'Andi Wijaya','Supervisor'),
    (w,manager_id,'Sari Lestari','Manajer'),
    (w,director_id,'Hendra Kusuma','Direktur'),
    (w,admin_id,'Rina Hartono','Admin'),
    (w,'<finance>','Nisa Putri','Finance');
  insert into alur.members(space,id,name,role,supervisor)
    values(w,'<pemohon>','Rizky Pratama','Pemohon',supervisor_id);
  config_v1 := jsonb_build_object(
    'limit',10000000,
    'steps',jsonb_build_array(
      jsonb_build_object('user','direct','hours',24),
      jsonb_build_object('user',manager_id,'hours',48),
      jsonb_build_object('user',director_id,'hours',72)),
    'fields','[{"label":"Kategori","type":"select","options":"Peralatan IT, Produksi, Kantor, Logistik","required":true}]'::jsonb);
  insert into alur.versions(space,num,config,author) values(w,1,config_v1,admin_id);
end $$;
```

## 3. Hubungkan aplikasi

Salin `.env.example` menjadi `.env.local`, aktifkan kedua baris dan masukkan URL proyek serta **publishable key**. Aplikasi meneruskan keduanya ke klien Realtime. Jangan gunakan service role atau secret key. Pastikan `ALUR_TEST` tidak diaktifkan. Mulai ulang server, lalu masuk menggunakan akun staging. Pemilih akun demo digantikan tombol **Keluar**.

## 4. Verifikasi sebelum rilis

- Jalankan [UAT](03-uat.md) dengan akun terpisah. Ulangi pengambilan keputusan serentak lewat dua koneksi ke database staging dan pastikan hanya satu keputusan yang tercatat.
- Periksa penerimaan notifikasi di tab pengguna lain, riwayat eksekusi `alur-deadlines` dan pengingat tanpa duplikasi.
- Uji unggah dan unduh dari bucket privat, termasuk berkas mendekati batas aplikasi. Periksa juga batas ukuran permintaan di hosting tujuan.
- Penyimpanan objek cloud dan RPC tidak berada dalam satu transaksi. Unggahan terputus dapat menyisakan objek tanpa referensi. Sebelum membersihkannya, periksa semua snapshot `alur.events` termasuk revisi terdahulu. Pembersihan otomatis belum tersedia.
- Uji pemulihan database dan lampiran sebelum memakai data operasional.
