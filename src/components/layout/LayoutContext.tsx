'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LayoutContextProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  isFilterOpen: boolean;
  toggleFilter: () => void;
  quickActionOpen: boolean;
  activeQuickAction: string | null;
  openQuickAction: (id: string) => void;
  closeQuickAction: () => void;
}

const LayoutContext = createContext<LayoutContextProps | undefined>(undefined);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeQuickAction, setActiveQuickAction] = useState<string | null>(null);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleFilter = () => setIsFilterOpen((prev) => !prev);
  const openQuickAction = (id: string) => setActiveQuickAction(id);
  const closeQuickAction = () => setActiveQuickAction(null);
  const quickActionOpen = activeQuickAction !== null;

  return (
    <LayoutContext.Provider value={{ 
      isSidebarOpen, toggleSidebar, closeSidebar, 
      isFilterOpen, toggleFilter,
      quickActionOpen, activeQuickAction, openQuickAction, closeQuickAction
    }}>
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayoutState() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayoutState must be used within a LayoutProvider');
  }
  return context;
}
