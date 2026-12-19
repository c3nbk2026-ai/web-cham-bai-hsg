"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Mode = 'DAI_TRA' | 'DOI_TUYEN' | 'LUYEN_DE';

interface ModeContextType {
  mode: Mode;
  setMode: (mode: Mode) => void;
  studentName: string | null;
  authChecked: boolean;
  setStudentName: (name: string | null) => void;
  logout: () => Promise<void>;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>('DAI_TRA');
  const [studentName, setStudentName] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    try {
      const savedMode = localStorage.getItem('app_mode') as Mode;
      if (savedMode && (savedMode === 'DAI_TRA' || savedMode === 'DOI_TUYEN' || savedMode === 'LUYEN_DE')) {
        setModeState(savedMode);
      }
    } catch {}

    fetch('/api/login', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d?.name) setStudentName(String(d.name));
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  const setMode = useCallback((newMode: Mode) => {
    setModeState(newMode);
    try {
      localStorage.setItem('app_mode', newMode);
    } catch {}
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/login', { method: 'DELETE' });
    } catch {}
    setStudentName(null);
  }, []);

  const themeClass =
    mode === 'DOI_TUYEN'
      ? 'theme-doituyen'
      : mode === 'LUYEN_DE'
      ? 'theme-luyende'
      : 'theme-daitra';

  return (
    <ModeContext.Provider value={{ mode, setMode, studentName, authChecked, setStudentName, logout }}>
      <div className={themeClass}>{children}</div>
    </ModeContext.Provider>
  );
}

export function useMode() {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
}
