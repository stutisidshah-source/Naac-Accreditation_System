'use client';

import React, { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/layout/Header';
import FilterBar from '@/components/layout/FilterBar';
import Sidebar from '@/components/layout/Sidebar';
import Footer from '@/components/layout/Footer';
import QuickActionDrawer from '@/components/layout/QuickActionDrawer';
import { LayoutProvider } from '@/components/layout/LayoutContext';

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  
  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <LayoutProvider>
      <Header />
      <Sidebar />
      <main className="flex-1 flex flex-col w-full h-[calc(100vh-60px)] overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <div className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1">
          {children}
        </div>
        <Footer />
      </main>
      <FilterBar />
      <QuickActionDrawer />
    </LayoutProvider>
  );
}
