import '@fontsource-variable/inter';
import './globals.css';
export const metadata = {
  title: 'Alur · Persetujuan pembelian',
  description: 'Setiap pengajuan punya alurnya.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
