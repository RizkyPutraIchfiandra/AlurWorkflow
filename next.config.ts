import type { NextConfig } from 'next';
const config: NextConfig = {
  devIndicators: false,
  async rewrites() {
    const screen = ':screen(kotak-masuk|pengajuan-saya|pengajuan|ringkasan|notifikasi|desain-alur|pengaturan|anggota|pengajuan-baru)';
    return [
      { source: `/dashboard/${screen}`, destination: '/dashboard' },
      { source: `/ruang-kerja/${screen}`, destination: '/' },
    ];
  },
  serverExternalPackages: ['@electric-sql/pglite'],
  experimental: { serverActions: { bodySizeLimit: '27mb' } },
};
export default config;
