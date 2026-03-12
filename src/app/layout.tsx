import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Delta Global · Instagram Dashboard',
  description: 'Dashboard de métricas orgânicas do Instagram — Delta Global',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
