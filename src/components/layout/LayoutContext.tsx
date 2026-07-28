'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LayoutContextProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  isFilterOpen: boolean;
  toggleFilter: () => void;
  quickActionOpen: boolean;
  toggleQuickAction: () => void;
  closeQuickAction: () => void;
}

const LayoutContext = createContext<LayoutContextProps | undefined>(undefined);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [quickActionOpen, setQuickActionOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleFilter = () => setIsFilterOpen((prev) => !prev);
  const toggleQuickAction = () => setQuickActionOpen((prev) => !prev);
  const closeQuickAction = () => setQuickActionOpen(false);

  return (
    <LayoutContext.Provider value={{ 
      isSidebarOpen, toggleSidebar, closeSidebar, 
      isFilterOpen, toggleFilter,
      quickActionOpen, toggleQuickAction, closeQuickAction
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
