import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/layout/Header';
import FilterBar from '@/components/layout/FilterBar';
import Sidebar from '@/components/layout/Sidebar';
import Footer from '@/components/layout/Footer';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import { ToastProvider } from '@/components/common/Toast';

export const metadata: Metadata = {
  title: 'NAAC Accreditation Portal',
  description: 'Enterprise Academic Management & Accreditation Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-900 dark:text-slate-100 min-h-screen flex flex-col transition-colors">
        <ThemeProvider>
          <ToastProvider>
            <Header />
            <FilterBar />
            <div className="flex flex-1">
              <Sidebar />
              <main className="flex-1 flex flex-col overflow-y-auto max-h-[calc(100vh-108px)] p-4 sm:p-6">
                <div className="flex-1">{children}</div>
                <Footer />
              </main>
            </div>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
