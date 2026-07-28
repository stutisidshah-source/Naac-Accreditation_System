import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/layout/Header';
import FilterBar from '@/components/layout/FilterBar';
import Sidebar from '@/components/layout/Sidebar';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Apex Institute of Technology & Engineering — ERP & NAAC Portal',
  description: 'Enterprise Academic Management & Accreditation Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 font-sans antialiased text-slate-900 min-h-screen flex flex-col">
        <Header />
        <FilterBar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 flex flex-col overflow-y-auto max-h-[calc(100vh-108px)] p-6">
            <div className="flex-1">{children}</div>
            <Footer />
          </main>
        </div>
      </body>
    </html>
  );
}
